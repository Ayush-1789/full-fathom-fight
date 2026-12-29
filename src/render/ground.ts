import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { seededRandom, smoothstep } from '../core/math';
import { waterDepth } from '../core/terrain';
import type { IslandConfig, MapConfig, ObstacleConfig } from '../core/types';
import { outdoor, texture, tide, underwater } from './materials';
import { skyUniforms } from './sky';

const hash = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x: number, y: number): number {
  const ix = Math.floor(x), iy = Math.floor(y), tx = smoothstep(0, 1, x - ix), ty = smoothstep(0, 1, y - iy);
  const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
  return (a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty;
}

/** Sea stacks. Icebergs, floes and barges are circles too, but they float. */
const isRock = (o: ObstacleConfig) => o.kind === 'circle' && !o.breaks && !o.id.startsWith('berg');

/** Ground height. Follows the core's depth exactly up to the shore, then adds rough detail inland. */
export function groundHeight(map: MapConfig, x: number, z: number): number {
  const h = -waterDepth(map, x, z);
  const inland = smoothstep(0.6, 3, h);
  // Sea rocks rise straight out of deep water inside their collision circle.
  let stack = -99;
  for (const o of map.obstacles) {
    if (o.kind !== 'circle' || !isRock(o)) continue;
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

export function makeTerrain(map: MapConfig, snow = false): THREE.Mesh {
  const step = 1.35, half = map.radius + 12, n = Math.ceil((half * 2) / step);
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
    s.uniforms.uNight = skyUniforms.uNight;
    s.uniforms.uSnow = { value: snow ? 1 : 0 };
    s.uniforms.uRock = { value: texture('cliff_side_diff', true) };
    s.uniforms.uGrass = { value: texture('aerial_grass_rock_diff', true) };
    s.uniforms.uSand = { value: texture('coast_sand_rocks_02_diff', true) };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;')
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvWp = position; vWn = normal;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vWp; varying vec3 vWn; uniform sampler2D uRock, uGrass, uSand; uniform float uTide, uNight, uSnow;
        vec3 sides(sampler2D t, vec3 p, vec3 w){ return texture2D(t, p.zy).rgb * w.x + texture2D(t, p.xz).rgb * w.y + texture2D(t, p.xy).rgb * w.z; }
        float th(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float tn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(th(i), th(i + vec2(1., 0.)), f.x), mix(th(i + vec2(0., 1.)), th(i + vec2(1., 1.)), f.x), f.y); }`)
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
        if (uSnow > .5) {
          // Snow lies on everything that is not steep, deeper in the hollows.
          rock = mix(vec3(dot(rock, vec3(.33))), rock, .35) * vec3(.62, .70, .80);
          float drift = texture2D(uSand, vWp.xz / 31.).g + texture2D(uRock, vWp.xz / 13.).g * .5;
          float lies = smoothstep(.50, .74, wn.y + (drift - .45) * .35) * smoothstep(.5, 1.5, vWp.y + drift);
          vec3 white = vec3(.74, .80, .87) * (.84 + .3 * drift);
          ground = mix(mix(sand * vec3(.55, .62, .70), rock, smoothstep(.4, 1.5, vWp.y)), white, lies);
        }
        float wet = 1. - smoothstep(.45, 1.25, vWp.y + (sand.r - .4));
        // The strip that falls dry at low tide: rippled sand, weed, stones and water left behind.
        float bed = 1. - smoothstep(-.1, .7, vWp.y + (rock.r - .3) * 1.5), puddle = 0., relief = 0.;
        if (bed > 0.) {
          vec2 q = vWp.xz;
          float broad = tn(q / 9.) * .65 + tn(q / 4.1 + 7.) * .35, mid = tn(q / 1.9 + 3.) * .6 + tn(q / .8) * .4;
          float fine = clamp(dot(sand, vec3(1.3)), 0., 1.);
          float ripple = sin(dot(q, vec2(2.1, 1.3)) + broad * 9. + mid * 1.6);
          vec3 bare = mix(vec3(.205, .160, .100), vec3(.060, .050, .036), smoothstep(.30, .70, broad + (mid - .5) * .5));
          bare *= (.62 + .8 * fine) * (1. + .16 * ripple);
          // Weed hangs thickest along the old waterline and grows in patches further down.
          float line = smoothstep(-.95, -.25, vWp.y) * smoothstep(.75, .1, vWp.y);
          float weed = smoothstep(.56, .72, mid * .55 + broad * .45 + line * .24);
          bare = mix(bare, mix(vec3(.008, .011, .004), vec3(.040, .044, .010), fine), weed * .92);
          float stones = smoothstep(.56, .78, tn(q * 2.6 + 11.) * .35 + tn(q * 1.1) * .25 + tn(q / 6. + 5.) * .4) * (1. - weed);
          bare = mix(bare, rock * .75, stones * .85);
          puddle = smoothstep(.33, .27, broad * .75 + mid * .25) * smoothstep(.80, .93, wn.y) * (1. - weed) * smoothstep(uTide + .1, uTide + .5, vWp.y);
          bare = mix(bare, vec3(.030, .036, .036), puddle * .8);
          // It dries slowly from the top down.
          bare *= mix(1.35, .8, smoothstep(1.5, .1, vWp.y - uTide));
          if (uSnow > .5) bare = mix(vec3(dot(bare, vec3(.33))), bare, .45) * vec3(.82, .92, 1.02);
          ground = mix(ground * mix(1., .46, wet), bare, bed);
          relief = (ripple * .035 * (1. - weed) + weed * fine * .10 + stones * .06) * bed * (1. - puddle);
        } else ground *= mix(1., .46, wet);
        // Water swallows the light, so the seabed gets darker with depth.
        diffuseColor.rgb = ground * exp(min(vWp.y + .3 - uTide, 0.) * .55);`)
      // Rough, because a smooth shore mirrors the sky at a low angle and looks like fog.
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(.95, .80, wet), .10, puddle);')
      .replace('#include <fog_fragment>', underwater('vWp'))
      .replace('#include <normal_fragment_maps>', `
        // Bumps taken from the brightness of the ground. They fade out before the
        // texture gets finer than the pixels, which would show as blocky speckle.
        float grain = length(fwidth(vWp));
        float lum = dot(ground, vec3(.5)) * .55 * (1. - puddle) + relief;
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

interface Model { geometry: THREE.BufferGeometry; material: THREE.MeshStandardMaterial }
const models = new Map<string, Promise<Model | null>>();
/** Loads a scan once, however many maps use it. */
export const model = (name: string): Promise<Model | null> => {
  if (!models.has(name)) models.set(name, loadModel(name));
  return models.get(name)!;
};

async function loadModel(name: string): Promise<Model | null> {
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

export async function addRocks(group: THREE.Group, map: MapConfig, snow = false): Promise<void> {
  const ground = (x: number, z: number) => groundHeight(map, x, z);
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
    if (isle.top < 0 || isle.id.startsWith('glacier')) continue;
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
  // Stones on the ground that falls dry. At high tide they lie well under the boats.
  const chance = seededRandom(11);
  for (const isle of map.islands) {
    if (isle.id.startsWith('glacier')) continue;
    for (let i = 0; i < (isle.rx + isle.rz) * 0.4; i++) {
      const a = chance() * 6.283, r = reach(isle, a, -0.9 - chance()), s = 0.3 + chance() ** 2 * 0.55;
      const x = isle.x + Math.sin(a) * r, z = isle.z + Math.cos(a) * r;
      if (r > 0) put(chance() < 0.5 ? 'rock_moss_set_01' : 'namaqualand_boulder_02', x, ground(x, z) - 0.35 * s, z, chance() * 6.3, s);
    }
  }
  for (const o of map.obstacles) {
    if (o.kind !== 'circle' || !isRock(o)) continue;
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
    const m = await model(name);
    if (!m || !places[name]!.length) return;
    // Sea rocks are already placed below the deepest trough.
    const atSea = (p: THREE.Matrix4) => map.obstacles.some((o) => o.kind === 'circle' && isRock(o) && Math.hypot(p.elements[12]! - o.x, p.elements[14]! - o.z) < o.r);
    const seated = places[name]!.filter((p) => atSea(p) || seat(m.geometry, p, ground));
    // One mesh for each part of the bay, so rocks behind the camera are skipped.
    const parts = new Map<string, THREE.Matrix4[]>();
    for (const p of seated) {
      const key = `${Math.floor(p.elements[12]! / 55)},${Math.floor(p.elements[14]! / 55)}`;
      parts.set(key, [...(parts.get(key) ?? []), p]);
    }
    const material = outdoor(m.material.clone(), 1.4, 0, snow ? 'snow' : 'plain');
    material.color.set(snow ? '#9aa6b4' : '#b5b2b0');
    for (const [key, part] of parts) {
      const mesh = new THREE.InstancedMesh(m.geometry, material, part.length);
      mesh.name = `${name} ${key}`;
      part.forEach((p, i) => mesh.setMatrixAt(i, p));
      mesh.computeBoundingSphere();
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
    }
  }));
}
