import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { seededRandom, smoothstep } from '../core/math';
import { insideLake, waterDepth } from '../core/terrain';
import type { IslandConfig, MapConfig, ObstacleConfig } from '../core/types';
import { Crowd, simpler, tiles } from './detail';
import { dry, NOISE_GLSL, noiseMap, outdoor, texture, tide, underwater } from './materials';
import { skyUniforms } from './sky';

const hash = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x: number, y: number): number {
  const ix = Math.floor(x), iy = Math.floor(y), tx = smoothstep(0, 1, x - ix), ty = smoothstep(0, 1, y - iy);
  const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
  return (a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty;
}

/** Sea stacks. Icebergs, floes and barges are circles too, but they float. */
const isRock = (o: ObstacleConfig) => o.kind === 'circle' && !o.breaks && !o.id.startsWith('berg') && o.id !== 'tower';

/** Sharp ridges, from 0 to 1. */
const ridge = (x: number, z: number) => 1 - Math.abs(noise(x, z) * 2 - 1);

const shores = new WeakMap<MapConfig, Float64Array>();
/** The shoreline of the upper lake, as points along both banks. */
function shoreline(map: MapConfig): Float64Array {
  let line = shores.get(map);
  if (line) return line;
  const left: number[] = [], right: number[] = [], first = map.basin!.shore[0]![0], { bend } = map.basin!;
  for (let z = first + 0.2; z < 24; z += 3) {
    const middle = bend * Math.sin(z / 58);
    if (insideLake(map, middle, z) <= 0 || insideLake(map, middle - 0.01, z) <= 0) continue;
    const bank = (way: number) => { let a = 0, b = 260; for (let k = 0; k < 24; k++) { const m = (a + b) / 2; if (insideLake(map, middle + way * (m + 0.01), z) > 0) a = m; else b = m; } return middle + way * a; };
    left.unshift(bank(-1), z); right.push(bank(1), z);
  }
  shores.set(map, (line = Float64Array.from([...left, ...right])));
  return line;
}

/**
 * How far a point is inside the lake, negative on land. The rules only need to know where the water
 * ends, and their number jumps behind the upper end of the lake. The mountains need a true distance.
 */
export function intoLake(map: MapConfig, x: number, z: number): number {
  const d = insideLake(map, x, z), part = smoothstep(-60, -110, z);
  if (part === 0 || (d > 0 && z > map.basin!.shore[0]![0])) return d;
  const p = shoreline(map);
  let least = Infinity;
  for (let i = 0; i + 3 < p.length; i += 2) {
    const ax = p[i]!, az = p[i + 1]!, bx = p[i + 2]! - ax, bz = p[i + 3]! - az, t = Math.max(0, Math.min(1, ((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz || 1)));
    const ex = ax + bx * t - x, ez = az + bz * t - z;
    least = Math.min(least, ex * ex + ez * ez);
  }
  return d + (-Math.sqrt(least) - d) * part;
}

/** Mountains around the lake, and the gorge behind the dam. */
function alpine(map: MapConfig, x: number, z: number): number {
  const wall = map.dam!.z + 3, gorge = z > wall, { rise } = map.basin!;
  // The gorge winds away from the dam.
  const px = gorge ? x - (55 + smoothstep(200, 600, z - wall) * 150) * Math.sin((z - wall) / 170) * smoothstep(40, 260, z - wall) : x;
  // Far away the mountains close it off.
  const d = Math.min(intoLake(map, px, z), 60 - Math.max(0, z - wall - 420) * 0.55), far = Math.max(0, -d);
  let h = d <= 0 ? far * rise : gorge ? 0 : -waterDepth(map, x, z);
  if (gorge && d > 0) {
    const crag = (ridge(x / 17, z / 23) - 0.5) * 9 * smoothstep(0, 8, d) * smoothstep(40, 24, d);
    h = -76 * smoothstep(0, 30, d + crag * 0.4) + crag + (noise(x / 8, z / 8) - 0.5) * 3 * smoothstep(20, 40, d);
  }
  if (far > 60) h = 60 * rise + 260 * (1 - Math.exp(-(far - 60) / 420)) + (h > far * rise + 1 ? h - far * rise : 0);
  if (far > 18) {
    const high = smoothstep(18, 320, far);
    h += high * ((ridge(x / 230 + 7, z / 230) - 0.45) * 190 + (ridge(x / 97, z / 97 + 3) - 0.5) * 85) + smoothstep(18, 90, far) * ((ridge(x / 41, z / 41) - 0.5) * 17 + (ridge(x / 17, z / 17) - 0.5) * 6);
    // Gullies and broken edges on the high peaks. Without them they are smooth pyramids.
    const cut = smoothstep(90, 260, far);
    if (cut > 0) h += cut * ((ridge(x / 58 + h / 210, z / 58 + 2) - 0.55) * 42 + (ridge(x / 27 + 4, z / 27 - h / 130) - 0.5) * 17);
  }
  return h;
}

/** Ground height. Follows the core's depth exactly up to the shore, then adds rough detail inland. */
export function groundHeight(map: MapConfig, x: number, z: number): number {
  const h = map.basin ? alpine(map, x, z) : -waterDepth(map, x, z);
  if (map.dam && z > map.dam.z + 3) return h;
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

/** Everything beyond the detailed ground, with cells that grow towards the horizon. */
function makeMountains(map: MapConfig, half: number): THREE.BufferGeometry {
  const inner = 28, outer = 62, reach = 1500;
  const line = [...Array.from({ length: outer }, (_, i) => -half + 3 - (reach - half) * (1 - i / outer) ** 1.7), ...Array.from({ length: inner + 1 }, (_, i) => (half - 3) * ((i / inner) * 2 - 1)), ...Array.from({ length: outer }, (_, i) => half - 3 + (reach - half) * ((i + 1) / outer) ** 1.7)];
  const pos: number[] = [], index: number[] = [], n = line.length;
  // The rim lies a little below the detailed ground, so no gap shows between them.
  for (const z of line) for (const x of line) pos.push(x, groundHeight(map, x, z) - (Math.max(Math.abs(x), Math.abs(z)) < half ? 2.5 : 0), z);
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
    if (i >= outer && i < outer + inner && j >= outer && j < outer + inner) continue;
    const a = j * n + i;
    index.push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
  }
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  // Measured on the real slope. The lowered rim would bend the light along the seam into a dark line.
  const nor: number[] = [], v = new THREE.Vector3();
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = line[i]!, z = line[j]!, ex = Math.max(2, (line[Math.min(n - 1, i + 1)]! - line[Math.max(0, i - 1)]!) / 2), ez = Math.max(2, (line[Math.min(n - 1, j + 1)]! - line[Math.max(0, j - 1)]!) / 2);
    v.set((groundHeight(map, x - ex, z) - groundHeight(map, x + ex, z)) / (2 * ex), 1, (groundHeight(map, x, z - ez) - groundHeight(map, x, z + ez)) / (2 * ez)).normalize();
    nor.push(v.x, v.y, v.z);
  }
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
}

export function makeTerrain(map: MapConfig, snow = false): THREE.Group {
  const step = map.basin ? 1.9 : 1.35, half = map.radius + 12, n = Math.ceil((half * 2) / step);
  const pos = new Float32Array((n + 1) ** 2 * 3);
  const index: number[] = [];
  for (let j = 0, o = 0; j <= n; j++) {
    for (let i = 0; i <= n; i++, o += 3) {
      const x = i * step - half, z = j * step - half;
      pos[o] = x; pos[o + 1] = groundHeight(map, x, z); pos[o + 2] = z;
      if (i === n || j === n) continue;
      const a = j * (n + 1) + i;
      if (pos[o + 1]! > -map.deepDepth + 0.5 || (map.dam && z > map.dam.z)) index.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2);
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
    s.uniforms.uAlp = { value: map.basin ? 1 : 0 };
    s.uniforms.uDry = dry;
    s.uniforms.uNoise = noiseMap;
    s.uniforms.uRock = { value: texture('cliff_side_diff', true) };
    s.uniforms.uGrass = { value: texture('aerial_grass_rock_diff', true) };
    s.uniforms.uSand = { value: texture('coast_sand_rocks_02_diff', true) };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;')
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvWp = position; vWn = normal;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vWp; varying vec3 vWn; uniform sampler2D uRock, uGrass, uSand; uniform float uTide, uNight, uSnow, uAlp, uDry;
        vec3 sides(sampler2D t, vec3 p, vec3 w){ return texture2D(t, p.zy).rgb * w.x + texture2D(t, p.xz).rgb * w.y + texture2D(t, p.xy).rgb * w.z; }
        ${NOISE_GLSL}
        #define tn gn`)
      .replace('#include <map_fragment>', `
        // The gorge behind the dam is far below the water, but dry.
        float gy = vWp.z > uDry ? max(vWp.y, 0.) + 4. : vWp.y;
        vec3 wn = normalize(vWn);
        vec3 w = pow(abs(wn), vec3(5.)); w /= w.x + w.y + w.z;
        vec3 rock;
        if (uAlp > .5) {
          // Mountains show the picture many times above each other. Folded layers, and a second look at another size, hide that.
          vec3 rp = vWp + (vec3(tn(vWp.zx / 67.), tn(vWp.xz / 59. + 5.), tn(vWp.xz / 71. + 9.)) - .5) * vec3(40., 54., 40.);
          rock = sides(uRock, rp / 9., w) * .36 + sides(uRock, rp.zyx / 31. + .37, w.zyx) * .30 + sides(uRock, rp / 97., w) * .34;
        } else rock = sides(uRock, vWp / 7., w) * .62 + sides(uRock, vWp / 23., w) * .38;
        rock *= vec3(.80, .80, .84);
        rock = mix(vec3(dot(rock, vec3(.33))), rock, .5);
        if (uAlp > .5) rock = mix(vec3(dot(rock, vec3(.33))), rock, .45) * vec3(.80, .84, .88) * (.72 + .5 * tn(vWp.xy / 19. + vWp.z / 23.));
        vec3 grass = texture2D(uGrass, vWp.xz / 9.).rgb * vec3(.60, .70, .46);
        vec3 sand = texture2D(uSand, vWp.xz / 5.).rgb * .85;
        float flatness = smoothstep(.62, .84, wn.y + (rock.g - .3) * .35);
        if (vWp.z > uDry) flatness *= smoothstep(-22., 4., vWp.y);
        vec3 ground = mix(rock, grass, flatness * smoothstep(1.7, 2.9, gy + rock.r * 2.));
        ground = mix(sand, ground, smoothstep(.5, 1.7, gy + (rock.r - .3) * 3.));
        if (uSnow > .5) {
          // Snow lies on everything that is not steep, deeper in the hollows.
          rock = mix(vec3(dot(rock, vec3(.33))), rock, .35) * vec3(.62, .70, .80);
          float drift = texture2D(uSand, vWp.xz / 31.).g + texture2D(uRock, vWp.xz / 13.).g * .5;
          float lies = smoothstep(.50, .74, wn.y + (drift - .45) * .35) * smoothstep(.5, 1.5, gy + drift);
          vec3 white = vec3(.74, .80, .87) * (.84 + .3 * drift);
          ground = mix(mix(sand * vec3(.55, .62, .70), rock, smoothstep(.4, 1.5, gy)), white, lies);
        }
        if (uAlp > .5) {
          // Woods on the slopes, bare rock where it is steep, snow on the peaks.
          float big = tn(vWp.xz / 41.) * .6 + tn(vWp.xz / 12.) * .4, leaves = tn(vWp.xz / 2.7) * tn(vWp.xz / 6.3 + 3.);
          float wood = smoothstep(.42, .62, wn.y) * smoothstep(3., 12., gy) * smoothstep(165., 115., vWp.y + big * 60.);
          ground = mix(ground * vec3(.92, .95, 1.), mix(vec3(.010, .017, .011), vec3(.040, .056, .026), leaves * 1.7), wood * (.55 + .45 * big));
          ground = mix(ground, vec3(.70, .77, .85), smoothstep(118., 158., vWp.y + big * 70. - 35.) * smoothstep(.36, .60, wn.y + (rock.r - .3) * .5));
        }
        float wet = 1. - smoothstep(.45, 1.25, gy + (sand.r - .4));
        // The strip that falls dry at low tide: rippled sand, weed, stones and water left behind.
        float bed = 1. - smoothstep(-.1, .7, gy + (rock.r - .3) * 1.5), puddle = 0., relief = 0.;
        if (bed > 0.) {
          vec2 q = vWp.xz;
          float broad = tn(q / 9.) * .65 + tn(q / 4.1 + 7.) * .35, mid = tn(q / 1.9 + 3.) * .6 + tn(q / .8) * .4;
          float fine = clamp(dot(sand, vec3(1.3)), 0., 1.);
          float ripple = sin(dot(q, vec2(2.1, 1.3)) + broad * 9. + mid * 1.6);
          vec3 bare = mix(vec3(.205, .160, .100), vec3(.060, .050, .036), smoothstep(.30, .70, broad + (mid - .5) * .5));
          bare *= (.62 + .8 * fine) * (1. + .16 * ripple);
          // Weed hangs thickest along the old waterline and grows in patches further down.
          float line = smoothstep(-.95, -.25, gy) * smoothstep(.75, .1, gy);
          float weed = smoothstep(.56, .72, mid * .55 + broad * .45 + line * .24);
          bare = mix(bare, mix(vec3(.008, .011, .004), vec3(.040, .044, .010), fine), weed * .92);
          float stones = smoothstep(.56, .78, tn(q * 2.6 + 11.) * .35 + tn(q * 1.1) * .25 + tn(q / 6. + 5.) * .4) * (1. - weed);
          bare = mix(bare, rock * .75, stones * .85);
          puddle = smoothstep(.33, .27, broad * .75 + mid * .25) * smoothstep(.80, .93, wn.y) * (1. - weed) * smoothstep(uTide + .1, uTide + .5, gy);
          bare = mix(bare, vec3(.030, .036, .036), puddle * .8);
          // It dries slowly from the top down.
          bare *= mix(1.35, .8, smoothstep(1.5, .1, gy - uTide));
          if (uSnow > .5) bare = mix(vec3(dot(bare, vec3(.33))), bare, .45) * vec3(.82, .92, 1.02);
          ground = mix(ground * mix(1., .46, wet), bare, bed);
          relief = (ripple * .035 * (1. - weed) + weed * fine * .10 + stones * .06) * bed * (1. - puddle);
        } else ground *= mix(1., .46, wet);
        if (uSnow > .5) {
          // Spray freezes along the shore into a rim of ice.
          float rim = tn(vWp.xz / 2.3) * .6 + tn(vWp.xz * 1.3) * .4;
          ground = mix(ground, mix(vec3(.20, .36, .43), vec3(.60, .68, .74), smoothstep(-.9, .5, gy + rim * .7)) * (.8 + .35 * rim), smoothstep(-1.5, -.7, gy + (rim - .5) * .9) * smoothstep(2.4, 1.1, gy));
        }
        // Water swallows the light, so the seabed gets darker with depth.
        diffuseColor.rgb = ground * exp(min(gy + .3 - uTide, 0.) * .55);`)
      // Rough, because a smooth shore mirrors the sky at a low angle and looks like fog.
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(.95, .80, wet), .10, puddle);')
      // Dry ground does not shine either: far ridges got a pale blue edge from the sky.
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularF90 = mix(.12, 1., max(wet, puddle));')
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
  const group = new THREE.Group();
  for (const part of tiles(g, 100, half)) {
    const mesh = new THREE.Mesh(part, m);
    mesh.receiveShadow = mesh.castShadow = true;
    group.add(mesh);
  }
  if (map.basin) for (const part of tiles(makeMountains(map, half), 520, 1500)) group.add(new THREE.Mesh(part, m));
  return group;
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

export async function addRocks(group: THREE.Group, map: MapConfig, snow = false): Promise<Crowd[]> {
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
  if (map.basin) for (const side of [-1, 1]) for (let z = -158; z < map.dam!.z - 12; z += 5 + random() * 3) {
    // Rocks along the shore of the lake, facing the water.
    let x = 0;
    while (Math.abs(x) < 200 && (ground(x, z) < 0.7 || waterDepth(map, x, z) > -0.4 || insideLake(map, x, z) > 0)) x += side * 0.5;
    const a = -side * 1.571 + (random() - 0.5) * 0.5, s = 0.8 + random() * 1.1;
    if (random() < 0.5) put('namaqualand_cliff_01', x + side * 1.8, -0.6, z, a, 0.7 + random() * 0.6, -0.1);
    else if (random() < 0.4) put('namaqualand_cliff_02', x + side * 2.6, -0.8, z, a, 0.7 + random() * 0.4, -0.1);
    else put('namaqualand_boulder_02', x + side * s * 0.6, ground(x, z) - 0.32 * s, z, random() * 6.3, s);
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
  const crowds = await Promise.all(names.map(async (name) => {
    const m = await model(name);
    if (!m || !places[name]!.length) return null;
    // Sea rocks are already placed below the deepest trough.
    const atSea = (p: THREE.Matrix4) => map.obstacles.some((o) => o.kind === 'circle' && isRock(o) && Math.hypot(p.elements[12]! - o.x, p.elements[14]! - o.z) < o.r);
    const seated = places[name]!.filter((p) => atSea(p) || seat(m.geometry, p, ground));
    const material = outdoor(m.material.clone(), 1.4, 0, snow ? 'snow' : 'plain');
    material.color.set(snow ? '#9aa6b4' : '#b5b2b0');
    // Most rocks are far away and only a few pixels tall.
    const crowd = new Crowd([m.geometry, await simpler(m.geometry, 0.35), await simpler(m.geometry, 0.1)], material, seated, [38, 95]);
    group.add(crowd.group);
    return crowd;
  }));
  return crowds.filter((c) => c !== null);
}
