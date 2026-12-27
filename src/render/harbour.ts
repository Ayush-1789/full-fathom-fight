import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { seededRandom, smoothstep } from '../core/math';
import { waterDepth } from '../core/terrain';
import type { IslandConfig, MapConfig, ObstacleConfig } from '../core/types';
import type { World } from '../core/world';
import { glow, outdoor, scanned, texture, tide, underwater } from './materials';
import { Builder, frustum, loft, type Section } from './shapes';
import { makeHills } from './sky';

const hash = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x: number, y: number): number {
  const ix = Math.floor(x), iy = Math.floor(y), tx = smoothstep(0, 1, x - ix), ty = smoothstep(0, 1, y - iy);
  const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
  return (a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty;
}

/** Ground height. Follows the core's depth exactly up to the shore, then adds rough detail inland. */
function groundHeight(map: MapConfig, x: number, z: number): number {
  const h = -waterDepth(map, x, z);
  const inland = smoothstep(0.6, 3, h);
  // Sea rocks rise straight out of deep water inside their collision circle.
  let stack = -99;
  for (const o of map.obstacles) {
    if (o.kind !== 'circle') continue;
    const d = Math.hypot(x - o.x, z - o.z) / o.r;
    if (d < 1.6) stack = Math.max(stack, d < 0.7 ? (1 - (d / 0.7) ** 2) * o.r * 0.42 + (Math.abs(noise(x / 2.3, z / 2.3) - 0.5) * 6 - 1.2) * Math.min(1, (0.7 - d) * 3) : -(d - 0.7) * o.r * 2.6);
  }
  const rough = Math.abs(noise(x / 9, z / 9) - 0.5) * 5 + (noise(x / 3.4, z / 3.4) - 0.5) * 1.7;
  return Math.max(h + inland * rough, stack);
}

/**
 * Lowers a rock until its rim meets the ground. The scans are open underneath, so a gap
 * would show. Small overhangs are fine. Returns false if a clear gap would remain.
 */
function seat(geometry: THREE.BufferGeometry, place: THREE.Matrix4, ground: (x: number, z: number) => number): boolean {
  const p = geometry.getAttribute('position');
  const v = new THREE.Vector3(), box = new THREE.Box3();
  const points: THREE.Vector3[] = [];
  for (let i = 0; i < p.count; i += 2) points.push(v.fromBufferAttribute(p, i).applyMatrix4(place).clone());
  box.setFromPoints(points);
  const mid = box.getCenter(new THREE.Vector3());
  const SECTORS = 10;
  const sector = (q: THREE.Vector3) => Math.min(SECTORS - 1, Math.floor(((Math.atan2(q.x - mid.x, q.z - mid.z) / Math.PI + 1) / 2) * SECTORS));
  const reach = new Array<number>(SECTORS).fill(0);
  for (const q of points) { const k = sector(q); reach[k] = Math.max(reach[k]!, Math.hypot(q.x - mid.x, q.z - mid.z)); }
  const rim: (THREE.Vector3 | undefined)[] = new Array(SECTORS).fill(undefined);
  for (const q of points) {
    const k = sector(q);
    if (Math.hypot(q.x - mid.x, q.z - mid.z) > reach[k]! * 0.6 && (!rim[k] || q.y < rim[k]!.y)) rim[k] = q;
  }
  // In the sea it only has to reach below the deepest wave trough.
  const gaps = rim.map((q) => (q ? q.y - Math.max(ground(q.x, q.z), -2.6) + 0.1 : 0)).sort((a, b) => b - a);
  const height = box.max.y - box.min.y;
  const drop = Math.max(0, Math.min(gaps[2]!, height * 0.5));
  if (gaps[2]! - drop > height * 0.15) return false;
  place.elements[13]! -= drop;
  return true;
}

function makeTerrain(map: MapConfig): THREE.Mesh {
  const step = 1.35, half = map.radius + 8, n = Math.ceil((half * 2) / step);
  const pos = new Float32Array((n + 1) ** 2 * 3);
  const index: number[] = [];
  for (let j = 0, o = 0; j <= n; j++) {
    for (let i = 0; i <= n; i++, o += 3) {
      const x = i * step - half, z = j * step - half;
      pos[o] = x; pos[o + 1] = groundHeight(map, x, z); pos[o + 2] = z;
      if (i === n || j === n) continue;
      const a = j * (n + 1) + i;
      if (pos[o + 1]! > -map.deepDepth + 0.5) index.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();

  const m = new THREE.MeshStandardMaterial({ roughness: 0.95 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uTide = tide;
    s.uniforms.uRock = { value: texture('cliff_side_diff', true) };
    s.uniforms.uGrass = { value: texture('aerial_grass_rock_diff', true) };
    s.uniforms.uSand = { value: texture('coast_sand_rocks_02_diff', true) };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;')
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvWp = position; vWn = normal;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vWp; varying vec3 vWn; uniform sampler2D uRock, uGrass, uSand; uniform float uTide;
        vec3 sides(sampler2D t, vec3 p, vec3 w){ return texture2D(t, p.zy).rgb * w.x + texture2D(t, p.xz).rgb * w.y + texture2D(t, p.xy).rgb * w.z; }`)
      .replace('#include <map_fragment>', `
        vec3 wn = normalize(vWn);
        vec3 w = pow(abs(wn), vec3(5.)); w /= w.x + w.y + w.z;
        vec3 rock = sides(uRock, vWp / 7., w) * .62 + sides(uRock, vWp / 23., w) * .38;
        rock *= vec3(.80, .80, .84);
        rock = mix(vec3(dot(rock, vec3(.33))), rock, .5);
        vec3 grass = texture2D(uGrass, vWp.xz / 9.).rgb * vec3(.60, .70, .46);
        vec3 sand = texture2D(uSand, vWp.xz / 5.).rgb * .85;
        float flatness = smoothstep(.62, .84, wn.y + (rock.g - .3) * .35);
        vec3 ground = mix(rock, grass, flatness * smoothstep(1.7, 2.9, vWp.y + rock.r * 2.));
        ground = mix(sand, ground, smoothstep(.5, 1.7, vWp.y + (rock.r - .3) * 3.));
        float wet = 1. - smoothstep(.45, 1.25, vWp.y + (sand.r - .4));
        // Water swallows the light, so the seabed gets darker with depth.
        diffuseColor.rgb = ground * mix(1., .46, wet) * exp(min(vWp.y + .3 - uTide, 0.) * .55);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.95, .55, wet);')
      .replace('#include <fog_fragment>', underwater('vWp'))
      .replace('#include <normal_fragment_maps>', `
        // Bumps taken from the brightness of the ground. They fade out before the
        // texture gets finer than the pixels, which would show as blocky speckle.
        float grain = length(fwidth(vWp));
        float lum = dot(ground, vec3(.5)) * .55;
        vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition);
        vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx);
        float det = dot(dpx, r1);
        vec3 grad = sign(det) * (dFdx(lum) * r1 + dFdy(lum) * r2);
        normal = normalize(abs(det) * normal - grad * (1. - smoothstep(.012, .055, grain)));`);
  };
  const mesh = new THREE.Mesh(g, m);
  mesh.receiveShadow = mesh.castShadow = true;
  return mesh;
}

type ShipMaterial = 'hull' | 'red' | 'deck' | 'white' | 'dark' | 'glass' | 'lamp' | 'boxA' | 'boxB' | 'boxC' | 'boxD';

const shipMaterials = (): Record<ShipMaterial, THREE.Material> => {
  const box = (color: string) => scanned('container_side', { color, metalness: 0.2 });
  return {
    hull: scanned('painted_steel', { color: '#2f4356', metalness: 0.25 }),
    red: scanned('painted_steel', { color: '#74281d', metalness: 0.25 }),
    deck: scanned('painted_steel', { color: '#6a4434', metalness: 0.25 }),
    white: scanned('painted_steel', { color: '#bdb7a8', metalness: 0.1 }),
    dark: outdoor(new THREE.MeshStandardMaterial({ color: '#1b1e22', metalness: 0.4, roughness: 0.6 })),
    glass: outdoor(new THREE.MeshStandardMaterial({ color: '#070b10', metalness: 0.9, roughness: 0.12 })),
    lamp: outdoor(glow('#ffc27a', 7)),
    boxA: box('#93432a'), boxB: box('#34536e'), boxC: box('#8e908c'), boxD: box('#4b6251'),
  };
};

/** A cargo ship 62 m long, facing +z. Waterline at y = 0. */
function makeFreighter(wreck = false): THREE.Group {
  const paint = shipMaterials();
  // The wreck has lost most of its paint.
  if (wreck) for (const [m, c] of [[paint.hull, '#2c363d'], [paint.white, '#7c766a'], [paint.deck, '#3d2c24']] as const) (m as THREE.MeshStandardMaterial).color.set(c);
  const b = new Builder<ShipMaterial>(6);
  const slice = (z: number, half: number, deck: number, flare: number, y0: number, y1: number): Section => ({
    z, points: [[half * flare, y0], [half * (flare + (1 - flare) * 0.6), (y0 + y1) / 2], [half, y1]].map(([x, y]) => [x!, Math.min(y!, deck)] as const),
  });
  const plan: [number, number, number, number][] = [[-31, 3.7, 6.6, 0.8], [-27, 4.9, 6.4, 0.94], [-10, 5.2, 6, 0.98], [12, 5.2, 6, 0.98], [21, 4.4, 6.5, 0.8], [27, 2.4, 7.4, 0.5], [31.5, 0.12, 8.2, 0.3]];
  const upper = loft(plan.map(([z, half, deck, flare]) => slice(z, half, deck, flare, 1, deck)));
  b.add('hull', upper.hull).add('deck', upper.deck);
  b.add('red', loft(plan.map(([z, half, , flare]) => slice(z - (z > 25 ? 1.2 : 0), half * flare, 9, 0.86, -3.4, 1.02))).hull);

  // Bridge at the stern
  const levels = wreck ? 2 : 4;
  for (let i = 0; i < levels; i++) {
    b.box('white', [8.8 - i * 0.5, 2.5, 8 - i * 0.8], { at: [0, 7.7 + i * 2.6, -22.5 - i * 0.2] });
    b.box('glass', [8.9 - i * 0.5, i === levels - 1 ? 1.1 : 0.65, 7 - i * 0.8], { at: [0, 8 + i * 2.6, -22.4 - i * 0.2] });
    b.box('glass', [7 - i * 0.4, i === levels - 1 ? 1.1 : 0.65, 8.1 - i * 0.8], { at: [0, 8 + i * 2.6, -22.5 - i * 0.2] });
  }
  if (!wreck) {
    b.box('white', [11, 0.3, 4], { at: [0, 16.7, -22] });
    b.add('hull', frustum({ x: 1.4, z0: -1.8, z1: 1.8, y: 0 }, { x: 1.1, z0: -1.7, z1: 1, y: 5 }), { at: [0, 14.5, -27.4] });
    b.tube('dark', 0.35, 1.4, { at: [0, 20, -27.6] });
    b.tube('dark', 0.13, 8, { at: [0, 21.5, -22.5] }, 8);
    b.box('dark', [4, 0.16, 0.16], { at: [0, 23, -22.5] });
    b.box('lamp', [0.3, 0.3, 0.3], { at: [0, 25.6, -22.5] });
    for (const s of [-1, 1]) for (const z of [-19, -9, 4, 16]) b.box('lamp', [0.25, 0.25, 0.25], { at: [s * 4.9, 7.2, z] });
    // Containers
    const random = seededRandom(33);
    const kinds: ShipMaterial[] = ['boxA', 'boxB', 'boxC', 'boxD'];
    for (const z of [-13.5, -6.9, 7.3, 13.9]) {
      for (let col = -1; col <= 1; col++) {
        const high = 1 + Math.floor(random() * 3);
        for (let k = 0; k < high; k++) b.box(kinds[Math.floor(random() * 4)]!, [2.44, 2.6, 6.1], { at: [col * 2.7, 7.5 + k * 2.65, z] });
      }
    }
  }
  // Deck cranes
  for (const z of wreck ? [2] : [0.4, 19.5]) {
    b.tube('white', 0.75, 7, { at: [0, 9.6, z] }, 14, 0.6);
    b.box('white', [2, 1.8, 2.2], { at: [0, 13.6, z] });
    for (const s of [-0.45, 0.45]) b.box('dark', [0.22, 0.34, 11], { at: [s, 15.2, z + (z > 10 ? -5.4 : 5.4)], turn: [(z > 10 ? 1 : -1) * 0.2, 0, 0] });
  }
  for (const s of [-1, 1]) b.box('hull', [0.12, 1.1, 42], { at: [s * 5.1, 6.6, -4] });
  return b.build(paint);
}

type StoneMaterial = 'stone' | 'dark' | 'lamp' | 'steel' | 'red' | 'white' | 'boxA' | 'boxB' | 'boxC';
const stoneMaterials = (): Record<StoneMaterial, THREE.Material> => ({
  stone: scanned('concrete_wall_008', { color: '#a29b8d', metalness: 0 }),
  dark: outdoor(new THREE.MeshStandardMaterial({ color: '#0d0f12', roughness: 0.8 })),
  steel: outdoor(new THREE.MeshStandardMaterial({ color: '#6b6f70', metalness: 0.35, roughness: 0.6 })),
  red: scanned('concrete_wall_008', { color: '#8c2f22', metalness: 0 }),
  white: scanned('concrete_wall_008', { color: '#cbc4b4', metalness: 0 }),
  lamp: outdoor(glow('#ffb765', 9)),
  boxA: scanned('container_side', { color: '#93432a', metalness: 0.2 }),
  boxB: scanned('container_side', { color: '#34536e', metalness: 0.2 }),
  boxC: scanned('container_side', { color: '#8e908c', metalness: 0.2 }),
});

function makeLighthouse(): { tower: THREE.Group; beam: THREE.Group } {
  const b = new Builder<StoneMaterial>(5);
  const height = 19, bands = 5;
  for (let i = 0; i < bands; i++) {
    const r0 = 2.7 - (i / bands) * 1.05, r1 = 2.7 - ((i + 1) / bands) * 1.05;
    b.tube(i % 2 ? 'red' : 'white', r0, height / bands, { at: [0, (i + 0.5) * (height / bands), 0] }, 28, r1);
  }
  b.tube('stone', 4, 1.6, { at: [0, 0.1, 0] }, 24, 3.6);
  b.tube('steel', 2.5, 0.3, { at: [0, height + 0.1, 0] }, 24);
  for (let i = 0; i < 14; i++) b.tube('steel', 0.035, 1.1, { at: [Math.cos(i * 0.4488) * 2.35, height + 0.75, Math.sin(i * 0.4488) * 2.35] }, 5);
  b.add('steel', new THREE.TorusGeometry(2.35, 0.045, 6, 32), { at: [0, height + 1.3, 0], turn: [Math.PI / 2, 0, 0] }, true);
  b.tube('lamp', 0.62, 1.5, { at: [0, height + 1.4, 0] }, 16);
  for (let i = 0; i < 8; i++) b.tube('dark', 0.05, 2.2, { at: [Math.cos(i * 0.7854) * 1.35, height + 1.3, Math.sin(i * 0.7854) * 1.35] }, 5);
  b.tube('red', 1.65, 1.3, { at: [0, height + 3, 0] }, 20, 0.15);
  b.box('stone', [6, 3.2, 5], { at: [5.4, 1.4, 0.4] });
  b.add('red', frustum({ x: 3.3, z0: -2.8, z1: 2.8, y: 0 }, { x: 3.1, z0: -0.1, z1: 0.1, y: 1.9 }), { at: [5.4, 3, 0.4] });
  b.box('lamp', [0.8, 0.9, 0.05], { at: [4.2, 1.7, 2.92] }).box('dark', [1, 2, 0.06], { at: [6.4, 1, 2.92] });
  const tower = b.build(stoneMaterials());

  const beam = new THREE.Group();
  beam.position.y = height + 1.4;
  const cone = new THREE.CylinderGeometry(7, 0.5, 95, 24, 1, true).translate(0, 47.5, 0).rotateX(Math.PI / 2);
  const light = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `varying float vZ; varying vec3 vN; varying vec3 vV; void main(){ vZ = position.z / 95.; vec4 v = modelViewMatrix * vec4(position, 1.); vV = -v.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * v; }`,
    fragmentShader: `varying float vZ; varying vec3 vN; varying vec3 vV;
      void main(){ float edge = pow(clamp(abs(dot(normalize(vN), normalize(vV))), 0., 1.), 2.2); gl_FragColor = vec4(vec3(1., .82, .52) * edge * pow(max(1. - vZ, 0.), 1.8) * .30, 1.); }`,
  });
  for (const turn of [0, Math.PI]) { const m = new THREE.Mesh(cone, light); m.rotation.y = turn; m.renderOrder = 6; beam.add(m); }
  return { tower, beam };
}

/** Coastal battery: bunkers, two gun positions and a radar tower. Front faces -x, towards the bay. */
function makeFort(): { fort: THREE.Group; dish: THREE.Group } {
  const b = new Builder<StoneMaterial>(5);
  const bunker = (x: number, z: number, w: number, d: number, h: number) => {
    b.add('stone', frustum({ x: w / 2 + 0.7, z0: -d / 2 - 0.7, z1: d / 2 + 0.7, y: -4 }, { x: w / 2, z0: -d / 2, z1: d / 2, y: h }), { at: [x, 0, z] });
    b.box('stone', [w + 1.2, 0.7, d + 1.2], { at: [x, h + 0.2, z] });
    b.box('dark', [0.5, 0.7, d * 0.72], { at: [x - w / 2 - 0.1, h * 0.62, z] });
  };
  bunker(0, 0, 9, 15, 4.6);
  bunker(1.5, -1, 6, 8, 7.6);
  bunker(5, 14, 7, 8, 3.8);
  for (const z of [-15, 11.5]) {
    b.tube('stone', 5, 5, { at: [-3, -0.6, z] }, 24, 4.4);
    b.tube('steel', 1.7, 0.5, { at: [-3, 2.1, z] }, 20);
    b.add('steel', frustum({ x: 1.5, z0: -1.4, z1: 1.4, y: 0 }, { x: 1, z0: -1, z1: 1, y: 1.9 }), { at: [-3, 2.3, z] });
    b.tube('steel', 0.2, 6.5, { at: [-7, 3.9, z], turn: [0, 0, Math.PI / 2 - 0.12] }, 12, 0.26);
    b.tube('dark', 0.28, 0.7, { at: [-10, 4.25, z], turn: [0, 0, Math.PI / 2 - 0.12] }, 12);
  }
  // Radar tower
  const legs = 14;
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) b.box('steel', [0.18, legs, 0.18], { at: [7 + x * 1.15, legs / 2, -9 + z * 1.15], turn: [-z * 0.05, 0, x * 0.05] });
  }
  for (let i = 0; i < 6; i++) {
    const y = 1.2 + i * 2.2, r = 1.45 - i * 0.12;
    for (const s of [-1, 1]) {
      b.box('steel', [0.08, 0.08, r * 3.1], { at: [7 + s * r, y + 1, -9], turn: [i % 2 ? 0.72 : -0.72, 0, 0] });
      b.box('steel', [r * 3.1, 0.08, 0.08], { at: [7, y + 1, -9 + s * r], turn: [0, 0, i % 2 ? 0.72 : -0.72] });
    }
  }
  b.box('steel', [2.8, 0.2, 2.8], { at: [7, legs, -9] });
  for (const [x, y, z] of [[-4.8, 3.6, -6], [-4.8, 3.6, 6], [2, 8.5, -5.4]] as const) b.box('lamp', [0.3, 0.3, 0.5], { at: [x, y, z] });
  const fort = b.build(stoneMaterials());

  const d = new Builder<StoneMaterial>(5);
  d.box('steel', [5.6, 1.7, 0.16], { at: [0, 1.6, 0.4], turn: [-0.15, 0, 0] });
  for (let i = -2; i <= 2; i++) d.box('dark', [0.08, 1.8, 0.3], { at: [i * 1.2, 1.6, 0.3], turn: [-0.15, 0, 0] });
  d.tube('steel', 0.16, 1.5, { at: [0, 0.7, 0] });
  const dish = d.build(stoneMaterials());
  dish.position.set(7, legs, -9);
  fort.add(dish);
  return { fort, dish };
}

function makePier(o: Extract<ObstacleConfig, { kind: 'box' }>): THREE.Group {
  const b = new Builder<StoneMaterial>(5);
  const long = o.hx * 2, wide = o.hz * 2;
  b.box('stone', [long + 4, 0.9, wide], { at: [-2, 3.1, 0] });
  b.box('stone', [long + 4, 0.5, 0.5], { at: [-2, 3.75, wide / 2 - 0.25] }).box('stone', [long + 4, 0.5, 0.5], { at: [-2, 3.75, -wide / 2 + 0.25] });
  for (let x = -o.hx + 1.2; x <= o.hx; x += 5.6) {
    b.box('stone', [1, 0.9, wide - 0.3], { at: [x, 2.3, 0] });
    for (const s of [-1, 1]) b.tube('steel', 0.42, 14, { at: [x, -4.6, s * (o.hz - 0.8)] }, 12);
  }
  for (let x = -o.hx + 4; x <= o.hx; x += 11.2) {
    b.tube('steel', 0.09, 4.6, { at: [x, 5.8, o.hz - 0.4] }, 8);
    b.box('steel', [0.1, 0.1, 1.5], { at: [x, 8.05, o.hz - 1] }).box('lamp', [0.24, 0.1, 0.6], { at: [x, 7.95, o.hz - 1.5] });
  }
  // Containers stay at the shore end, away from where divers pass.
  b.box('boxA', [6.1, 2.6, 2.44], { at: [-15, 4.85, 1] }).box('boxC', [6.1, 2.6, 2.44], { at: [-14.6, 7.5, 0.9], turn: [0, 0.06, 0] }).box('boxB', [6.1, 2.6, 2.44], { at: [-15.4, 4.85, -1.6], turn: [0, 0.03, 0] });
  b.box('lamp', [0.35, 0.35, 0.35], { at: [o.hx - 0.4, 4.3, 0] });
  const pier = b.build(stoneMaterials());
  pier.position.set(o.x, 0, o.z);
  pier.rotation.y = o.rot;
  return pier;
}

/** `ease` is how much it follows the waves. Something aground does not follow the tide either. */
interface Floater { object: THREE.Object3D; x: number; z: number; y: number; ease: number; heading: number; pitch: number; roll: number }

/** Islands, structures and everything that floats. Looks only: collisions come from the core's map data. */
export class Harbour {
  readonly group = new THREE.Group();
  private readonly floaters: Floater[] = [];
  private beam: THREE.Group | null = null;
  private dish: THREE.Group | null = null;
  private readonly beacons = glow('#ff2a1a', 6);

  constructor(private readonly world: World) {
    this.group.add(makeTerrain(world.config.map), makeHills());
  }

  async load(): Promise<void> {
    const { map } = this.world.config;
    const island = (id: string) => map.islands.find((i) => i.id === id)!;
    const ground = (x: number, z: number) => groundHeight(map, x, z);

    const { tower, beam } = makeLighthouse();
    const l = island('lighthouse');
    tower.position.set(l.x + 3, ground(l.x + 3, l.z) - 0.7, l.z);
    tower.add(beam);
    this.beam = beam;

    const { fort, dish } = makeFort();
    const f = island('fort');
    fort.position.set(f.x - 3, 6.2, f.z);
    this.dish = dish;
    this.group.add(tower, fort);

    for (const o of map.obstacles) {
      if (o.kind !== 'box') continue;
      if (o.id === 'pier') this.group.add(makePier(o));
      if (o.id === 'ship') this.float(makeFreighter(), o.x, o.z, -0.4, 0.16, o.rot, 0, 0.02);
      if (o.id === 'wreck') {
        const wreck = makeFreighter(true);
        wreck.scale.setScalar((o.hz * 2) / 56);
        this.float(wreck, o.x, o.z, -0.9, 0.05, o.rot, -0.2, 0.3);
      }
    }
    await Promise.all([this.addRocks(map, ground), this.addBuoys(map)]);
  }

  private async model(name: string): Promise<{ geometry: THREE.BufferGeometry; material: THREE.MeshStandardMaterial } | null> {
    try {
      const gltf = await new GLTFLoader().loadAsync(`./models/${name}.glb`);
      let found: THREE.Mesh | null = null;
      gltf.scene.updateMatrixWorld(true);
      gltf.scene.traverse((o) => { if (o instanceof THREE.Mesh) found ??= o; });
      const mesh = found as THREE.Mesh | null;
      if (!mesh) return null;
      // Unpack compressed positions, so instances can be placed in metres.
      const geometry = mesh.geometry.clone();
      const p = geometry.getAttribute('position');
      const plain = new Float32Array(p.count * 3);
      const v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) v.fromBufferAttribute(p, i).applyMatrix4(mesh.matrixWorld).toArray(plain, i * 3);
      geometry.setAttribute('position', new THREE.BufferAttribute(plain, 3));
      geometry.computeBoundingSphere();
      const material = mesh.material as THREE.MeshStandardMaterial;
      material.side = THREE.DoubleSide;
      return { geometry, material };
    } catch (err) {
      console.warn(`Using a plain rock for ${name}`, err);
      return { geometry: new THREE.DodecahedronGeometry(1.5, 1), material: new THREE.MeshStandardMaterial({ color: '#5a544c' }) };
    }
  }

  private async addRocks(map: MapConfig, ground: (x: number, z: number) => number): Promise<void> {
    const names = ['namaqualand_cliff_02', 'namaqualand_cliff_01', 'namaqualand_boulder_02', 'rock_moss_set_01'] as const;
    const places: Record<string, THREE.Matrix4[]> = Object.fromEntries(names.map((n) => [n, []]));
    const random = seededRandom(5);
    const put = (name: (typeof names)[number], x: number, y: number, z: number, turn: number, scale: number, tilt = 0) =>
      places[name]!.push(new THREE.Matrix4().compose(
        new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, turn, 0, 'YXZ')), new THREE.Vector3(scale, scale, scale)));

    /** Distance from the island's middle to where the ground reaches a height, in one direction. */
    const reach = (isle: IslandConfig, a: number, height: number) => {
      for (let r = 60; r > 0; r -= 0.4) if (ground(isle.x + Math.sin(a) * r, isle.z + Math.cos(a) * r) > height) return r;
      return 0;
    };
    for (const isle of map.islands) {
      if (isle.top < 0) continue;
      const size = Math.min(isle.rx, isle.rz);
      const around = Math.round((isle.rx + isle.rz) * 0.42);
      for (let i = 0; i < around; i++) {
        const a = ((i + random() * 0.7) / around) * Math.PI * 2;
        const pick = random();
        // Rocks stand just inland of where boats stop, so the shore you hit is the shore you see.
        const r = reach(isle, a, 0.7);
        const x = isle.x + Math.sin(a) * r, z = isle.z + Math.cos(a) * r;
        if (pick < 0.34 && size > 12) {
          const back = 2.6;
          put('namaqualand_cliff_02', x - Math.sin(a) * back, -0.7, z - Math.cos(a) * back, a, 0.62 + random() * 0.35, -0.1);
        } else if (pick < 0.6) put('namaqualand_cliff_01', x - Math.sin(a) * 1.8, -0.5, z - Math.cos(a) * 1.8, a, 0.55 + random() * 0.45, -0.1);
        else {
          const s = 1.1 + random() * 1.1;
          put('namaqualand_boulder_02', x - Math.sin(a) * s, ground(x, z) - 0.32 * s, z - Math.cos(a) * s, random() * 6.3, s);
        }
      }
      for (let i = 0; i < size * 0.7; i++) {
        const a = random() * 6.283, r = reach(isle, a, 1.6) * Math.sqrt(random());
        const x = isle.x + Math.sin(a) * r, z = isle.z + Math.cos(a) * r;
        const s = 0.5 + random() * 0.7;
        put(random() < 0.65 ? 'rock_moss_set_01' : 'namaqualand_boulder_02', x, ground(x, z) - 0.42 * s, z, random() * 6.3, s);
      }
    }
    for (const o of map.obstacles) {
      if (o.kind !== 'circle') continue;
      const k = o.r / 6;
      for (let i = 0; i < 4; i++) {
        const a = i * 1.571 + o.x;
        put('namaqualand_cliff_01', o.x + Math.sin(a) * o.r * 0.5, -1.3 * k, o.z + Math.cos(a) * o.r * 0.5, a + 0.3 * (i % 2), (1 + (i % 2) * 0.3) * k, -0.2);
      }
      for (let i = 0; i < 9; i++) {
        const a = i * 0.698 + o.z;
        const s = (2 + random() * 1.1) * k;
        put('namaqualand_boulder_02', o.x + Math.sin(a) * o.r * 0.74, -1.25 * s, o.z + Math.cos(a) * o.r * 0.74, random() * 6.3, s);
      }
    }
    await Promise.all(names.map(async (name) => {
      const m = await this.model(name);
      if (!m || !places[name]!.length) return;
      m.material.color.set('#b5b2b0');
      // Sea rocks are already placed below the deepest trough.
      const atSea = (p: THREE.Matrix4) => map.obstacles.some((o) => o.kind === 'circle' && Math.hypot(p.elements[12]! - o.x, p.elements[14]! - o.z) < o.r);
      const seated = places[name]!.filter((p) => atSea(p) || seat(m.geometry, p, ground));
      // One mesh for each part of the bay, so rocks behind the camera are skipped.
      const parts = new Map<string, THREE.Matrix4[]>();
      for (const p of seated) {
        const key = `${Math.floor(p.elements[12]! / 55)},${Math.floor(p.elements[14]! / 55)}`;
        parts.set(key, [...(parts.get(key) ?? []), p]);
      }
      const material = outdoor(m.material);
      for (const [key, part] of parts) {
        const mesh = new THREE.InstancedMesh(m.geometry, material, part.length);
        mesh.name = `${name} ${key}`;
        part.forEach((p, i) => mesh.setMatrixAt(i, p));
        mesh.computeBoundingSphere();
        mesh.castShadow = mesh.receiveShadow = true;
        this.group.add(mesh);
      }
    }));
  }

  private async addBuoys(map: MapConfig): Promise<void> {
    const m = await this.model('ocean_buoy');
    if (!m) return;
    const lamp = new THREE.SphereGeometry(0.1, 8, 6);
    const count = 22;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const buoy = new THREE.Group();
      const body = new THREE.Mesh(m.geometry, m.material);
      const light = new THREE.Mesh(lamp, this.beacons);
      light.position.y = 1.82;
      buoy.add(body, light);
      buoy.scale.setScalar(2);
      this.float(buoy, Math.sin(a) * (map.radius + 6), Math.cos(a) * (map.radius + 6), -0.1, 1, a, 0, 0);
    }
  }

  private float(object: THREE.Object3D, x: number, z: number, y: number, ease: number, heading: number, pitch: number, roll: number): void {
    object.rotation.order = 'YXZ';
    this.group.add(object);
    this.floaters.push({ object, x, z, y, ease, heading, pitch, roll });
  }

  update(time: number, eye: THREE.Vector3): void {
    if (this.beam) this.beam.rotation.y = time * 0.55;
    if (this.dish) this.dish.rotation.y = time * 1.4;
    this.beacons.emissiveIntensity = Math.sin(time * 2.6) > 0.55 ? 14 : 0.6;
    for (const f of this.floaters) {
      // A buoy right in front of the camera would hide the boat.
      if (Math.hypot(f.x, f.z) > this.world.config.map.radius) f.object.visible = Math.hypot(f.x - eye.x, f.z - eye.z) > 13;
      const h = this.world.seaHeightAt(f.x, f.z, time);
      const e = 1.5;
      const sx = (this.world.seaHeightAt(f.x + e, f.z, time) - h) / e;
      const sz = (this.world.seaHeightAt(f.x, f.z + e, time) - h) / e;
      const s = Math.sin(f.heading), c = Math.cos(f.heading);
      const { level } = this.world.sea(time);
      f.object.position.set(f.x, f.y + (f.ease < 0.1 ? 0 : level) + (h - level) * f.ease, f.z);
      f.object.rotation.set(f.pitch - (sx * s + sz * c) * f.ease, f.heading, f.roll + (sx * c - sz * s) * f.ease);
    }
  }
}
