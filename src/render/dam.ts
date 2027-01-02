import * as THREE from 'three';
import { seededRandom, smoothstep } from '../core/math';
import { waterDepth } from '../core/terrain';
import type { DamConfig, MapConfig, ObstacleConfig, SeaState } from '../core/types';
import { stoneMaterials } from './buildings';
import { groundHeight, intoLake } from './ground';
import { glass, glow, mood, NOISE_GLSL, noiseMap, outdoor } from './materials';
import { Builder, frustum } from './shapes';

type Box = Extract<ObstacleConfig, { kind: 'box' }>;
type Stone = keyof ReturnType<typeof stoneMaterials>;

/** Height of the road on the wall, and of the bridge over the gates. */
const CREST = 6.5, BRIDGE = 17;
/** The sill of the gates lies below the lowest water. */
const SILL = -6.5;
/** The bottom of the gorge behind the wall, and how far the wall reaches out there. */
export const GORGE = -76;
const FOOT = 41;

/** Where a boat is `t` seconds after it went over the edge, measured from the edge. */
export const plunge = (t: number) => ({ down: 8 * t * t, out: 11 * t });

export interface DamView {
  group: THREE.Group;
  update(sea: SeaState, time: number, dt: number): void;
}

/** The wall with its gates, and the water that runs down behind it. */
export function makeDam(dam: DamConfig): DamView {
  const group = new THREE.Group(), b = new Builder<Stone>(6);
  const front = dam.z, back = dam.z + 6, foot = dam.z + FOOT, { half, gates } = dam;
  const block = (x0: number, x1: number, top: number) => {
    b.box('stone', [x1 - x0, top + 22, 6], { at: [(x0 + x1) / 2, (top - 22) / 2, front + 3] });
    // It gets thicker towards the bottom, on the side of the gorge.
    b.add('stone', frustum({ x: (x1 - x0) / 2, z0: front + 1, z1: foot, y: GORGE - 6 }, { x: (x1 - x0) / 2, z0: front + 1, z1: back + (CREST - top) * 0.45, y: Math.min(top, CREST - 3) }), { at: [(x0 + x1) / 2, 0, 0] });
  };
  const ends = [-112, ...gates.flatMap((g) => [g - half, g + half]), 112];
  for (let i = 0; i < ends.length; i += 2) {
    const [x0, x1] = [ends[i]!, ends[i + 1]!], mid = (x0 + x1) / 2, wide = x1 - x0;
    block(x0, x1, CREST);
    for (const z of [front + 0.25, back - 0.25]) b.box('stone', [wide, 1.1, 0.5], { at: [mid, CREST + 0.5, z] });
    b.box('stone', [wide, 0.7, 0.9], { at: [mid, CREST - 0.9, front - 0.2] });
    // Joints between the blocks it was poured in, and buttresses on the front.
    for (let x = x0 + 6; x < x1 - 3; x += 12) {
      b.box('dark', [0.14, 30, 0.1], { at: [x, CREST - 15, front - 0.02] });
      b.box('stone', [1.5, 22, 1.1], { at: [x + 3, CREST - 12.4, front - 0.4] });
    }
    for (let x = x0 + 4; x < x1; x += 14) {
      b.tube('steel', 0.09, 5, { at: [x, CREST + 2.5, back - 0.7] }, 6).box('lamp', [0.5, 0.14, 0.3], { at: [x, CREST + 5, back - 0.9] });
    }
  }
  const leaves: THREE.Group[] = [], alarms = glow('#ff2a14', 0.4);
  for (const g of gates) {
    block(g - half, g + half, SILL);
    for (const s of [-1, 1]) {
      const x = g + s * (half + 1.6);
      b.box('stone', [3.2, BRIDGE + 14, 7.4], { at: [x, (BRIDGE - 14) / 2, front + 3] });
      // Rounded towards the current, with a scale for the level of the lake.
      b.tube('stone', 1.6, BRIDGE + 12, { at: [x, (BRIDGE - 12) / 2, front - 0.6] }, 14);
      for (let y = -5; y < 5; y++) b.box(y % 2 ? 'white' : 'dark', [0.7, 1, 0.12], { at: [x, y + 0.5, front - 2.2] });
      b.box('steel', [0.5, BRIDGE + 8, 0.7], { at: [g + s * (half - 0.2), (BRIDGE - 8) / 2, front + 2.4] });
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 8), alarms);
      lamp.position.set(x, BRIDGE - 1.4, front - 2.4);
      group.add(lamp);
      b.box('steel', [1.5, 0.3, 1.2], { at: [x, BRIDGE - 2.1, front - 2.2] });
    }
    // The bridge with the winches that lift the gate.
    b.box('stone', [half * 2 + 7, 1.5, 7.4], { at: [g, BRIDGE + 0.7, front + 3] });
    for (const z of [front - 0.6, back + 0.6]) {
      b.box('steel', [half * 2 + 7, 0.1, 0.1], { at: [g, BRIDGE + 2.6, z] });
      for (let x = -half - 3; x <= half + 3; x += 3) b.box('steel', [0.1, 1.2, 0.1], { at: [g + x, BRIDGE + 2, z] });
    }
    for (const x of [-7, 7]) b.box('steel', [3, 2, 2.6], { at: [g + x, BRIDGE + 2.4, front + 3] }).tube('dark', 0.8, 3.4, { at: [g + x, BRIDGE + 2.6, front + 1.4], turn: [0, 0, Math.PI / 2] }, 14);
    const leaf = new Builder<Stone>(5), tall = CREST - 1.5 - SILL;
    leaf.box('boxC', [half * 2 - 0.6, tall, 0.5], { at: [0, SILL + tall / 2, 0] });
    for (let y = SILL + 1; y < CREST - 1.5; y += 2.2) leaf.box('steel', [half * 2 - 0.6, 0.45, 0.8], { at: [0, y, -0.5] });
    for (let x = -half + 2; x < half; x += 4) leaf.box('steel', [0.4, tall, 0.6], { at: [x, SILL + tall / 2, -0.4] });
    for (const x of [-7, 7]) leaf.tube('dark', 0.12, 13, { at: [x, CREST + 4.6, 0] }, 6);
    const mesh = leaf.build(stoneMaterials());
    mesh.position.set(g, 0, front + 2.4);
    mesh.traverse((o) => { o.castShadow = false; });
    leaves.push(mesh);
    group.add(mesh);
  }
  // The control house, which carries the searchlight.
  b.box('white', [9, 6, 6], { at: [21, BRIDGE - 6, front + 3] }).box('glass' as Stone, [9.2, 1.6, 5], { at: [21, BRIDGE - 5, front + 3] }).box('glass' as Stone, [8, 1.6, 6.2], { at: [21, BRIDGE - 5, front + 3] });
  b.box('stone', [6, 8, 5], { at: [21, CREST + 3, front + 3] }).box('stone', [10, 0.6, 7], { at: [21, BRIDGE - 2.7, front + 3] }).tube('steel', 0.7, 6, { at: [21, BRIDGE, front + 6] }, 10);
  // Power house at the foot.
  b.box('white', [60, 12, 12], { at: [0, GORGE + 5, foot + 12] });
  for (let x = -26; x <= 26; x += 6.5) b.box('lamp', [2.6, 3, 0.2], { at: [x, GORGE + 6, foot + 18.1] });
  const paint = { ...stoneMaterials(), glass: glass() };
  group.add(b.build(paint as Record<Stone, THREE.Material>));

  const falls = makeFalls(dam);
  group.add(falls.group);
  let open = 0;
  return {
    group,
    update(sea, time, dt) {
      open += (sea.gates - open) * (1 - Math.exp(-6 * dt));
      for (const l of leaves) l.position.y = open * (BRIDGE - CREST + 1.2);
      alarms.emissiveIntensity = sea.marked ? (Math.sin(time * 9) > 0 ? 16 : 0.5) : 0.3;
      falls.update(open, sea.level, time);
    },
  };
}

/** White water down the back of the wall, and spray that rises out of the gorge. */
function makeFalls(dam: DamConfig): { group: THREE.Group; update(open: number, level: number, time: number): void } {
  const group = new THREE.Group();
  const uniforms = { uTime: { value: 0 }, uOpen: { value: 0 }, uLevel: { value: 0 }, uDip: { value: dam.dip }, uNoise: noiseMap, uNight: mood.uNight, uFlash: mood.uFlash };
  const sheet = new THREE.PlaneGeometry(1, 1, 14, 40).translate(0.5, 0.5, 0);
  const water = new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `uniform float uTime, uOpen, uLevel, uDip; varying vec2 vUv; varying float vFar;
      void main(){
        // First over the sill, then down the slope, then out over the bed of the gorge.
        float t = uv.y, x = uv.x - .5;
        float fall = smoothstep(0., .12, t), y0 = uLevel - uDip;
        vec3 p = vec3(x * ${(dam.half * 2 - 0.5).toFixed(1)}, y0, ${(dam.z + 1).toFixed(1)} + t * 11. / .12);
        if (t > .12) {
          float s = min((t - .12) / .76, 1.);
          p.z = ${(dam.z + 12).toFixed(1)} + s * ${(FOOT - 9).toFixed(1)};
          p.y = mix(${(SILL + 1.2).toFixed(1)}, ${(GORGE + 1).toFixed(1)}, s) + 2.6 * sin(s * 3.14);
          p.x *= 1. + s * .5;
        } else p.y = mix(y0, ${(SILL + 1.2).toFixed(1)}, fall * fall);
        if (t > .88) { p.z += (t - .88) * 330.; p.x *= 1. + (t - .88) * 6.; }
        p.y += sin(uv.x * 21. + t * 60. - uTime * 14.) * .35 * fall;
        vUv = uv;
        vec4 w = modelMatrix * vec4(p, 1.);
        vFar = length(w.xyz - cameraPosition);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: `uniform float uTime, uOpen, uNight; uniform vec4 uFlash; varying vec2 vUv; varying float vFar;
      ${NOISE_GLSL}
      #define n gn
      void main(){
        float run = vUv.y * 22. - uTime * 5.;
        float s = n(vec2(vUv.x * 26., run * .8)) * .5 + n(vec2(vUv.x * 61., run * 1.9)) * .3 + n(vec2(vUv.x * 9., run * .5 + 4.)) * .2;
        float white = smoothstep(.0, .13, vUv.y);
        vec3 c = mix(vec3(.03, .12, .13), vec3(.74, .80, .84) * (.55 + .7 * s), clamp(white * (.25 + 1.1 * s), 0., 1.));
        float side = smoothstep(0., .05, vUv.x) * smoothstep(1., .95, vUv.x);
        float a = side * mix(.96, smoothstep(.28, .62, s + .1), smoothstep(.45, .95, vUv.y) * .7) * smoothstep(1., .9, vUv.y);
        c *= mix(1., .25 + uFlash.w * .6, uNight);
        c = mix(c, vec3(.52, .58, .66) * mix(1., .16, uNight), 1. - exp(-vFar * .0016));
        // It thins out while the gate comes down.
        gl_FragColor = vec4(c, a * smoothstep(1. - uOpen * 1.6, 1.3 - uOpen * 1.6, s + .05));
      }`,
  });
  for (const g of dam.gates) {
    const m = new THREE.Mesh(sheet, water);
    m.position.x = g;
    m.frustumCulled = false;
    m.renderOrder = 2;
    group.add(m);
  }
  const size = 64, soft = new Uint8Array(size * size * 4);
  for (let j = 0, o = 0; j < size; j++) for (let i = 0; i < size; i++, o += 4) {
    const d = Math.hypot(i - 31.5, j - 31.5) / 32, lump = 0.8 + 0.2 * Math.sin(i * 0.5) * Math.cos(j * 0.42);
    soft.set([255, 255, 255, 255 * smoothstep(1, 0.1, d) * lump], o);
  }
  const puff = new THREE.DataTexture(soft, size, size);
  puff.magFilter = puff.minFilter = THREE.LinearFilter;
  puff.needsUpdate = true;
  const mist = dam.gates.flatMap((g, k) => Array.from({ length: 7 }, (_, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: 0 }));
    s.renderOrder = 6;
    group.add(s);
    return { s, g, phase: (i + k / 3) / 7, sway: Math.sin(i * 5.1 + k) * 9 };
  }));
  return {
    group,
    update(open, level, time) {
      group.visible = open > 0.01;
      if (!group.visible) return;
      uniforms.uTime.value = time % 1000;
      uniforms.uOpen.value = open;
      uniforms.uLevel.value = level;
      const light = 0.12 + 0.88 * (1 - mood.uNight.value);
      for (const { s, g, phase, sway } of mist) {
        const t = (time * 0.11 + phase) % 1;
        s.position.set(g + sway * (0.4 + t), GORGE + 8 + t * 104, dam.z + FOOT + 6 - t * 15);
        s.scale.setScalar(22 + t * 26);
        (s.material as THREE.SpriteMaterial).opacity = open * 0.42 * smoothstep(0, 0.15, t) * smoothstep(1, 0.45, t);
        (s.material as THREE.SpriteMaterial).color.setRGB(0.62 * light, 0.68 * light, 0.74 * light);
      }
    },
  };
}

/** The drowned village. Its walls stand where the rules say, and come up as the lake falls. */
export function makeVillage(map: MapConfig): THREE.Group {
  const group = new THREE.Group();
  const paint = {
    wall: stoneMaterials().stone, plaster: stoneMaterials().white, dark: stoneMaterials().dark,
    slate: outdoor(new THREE.MeshStandardMaterial({ color: '#2b2f33', roughness: 0.75 }), 1.4, 0.35),
    wood: outdoor(new THREE.MeshStandardMaterial({ color: '#2e241b', roughness: 0.9 })),
  };
  (paint.wall as THREE.MeshStandardMaterial).color.set('#7d7768');
  (paint.plaster as THREE.MeshStandardMaterial).color.set('#8f8a78');
  type M = keyof typeof paint;
  const random = seededRandom(23);
  const put = (b: Builder<M>, o: { x: number; z: number }, rot = 0) => {
    const g = b.build(paint);
    g.position.set(o.x, 0, o.z);
    g.rotation.y = rot;
    group.add(g);
  };
  /** A wall with a crumbled top, made of short pieces of different height. */
  const ruin = (b: Builder<M>, m: M, from: [number, number], to: [number, number], top: number, low: number) => {
    const long = Math.hypot(to[0] - from[0], to[1] - from[1]), n = Math.round(long / 1.1), turn = Math.atan2(-(to[1] - from[1]), to[0] - from[0]);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, end = Math.abs(t - 0.5) > 0.38 ? 0.35 : 0, h = top - 0.55 + end + random() * 0.55;
      b.box(m, [long / n + 0.03, h - low, 0.7], { at: [from[0] + (to[0] - from[0]) * t, (h + low) / 2, from[1] + (to[1] - from[1]) * t], turn: [0, turn, 0] });
    }
    // Window holes.
    for (let i = 1; i < Math.floor(long / 3); i++) {
      const t = i / Math.floor(long / 3);
      b.box('dark', [0.9, 1.25, 0.76], { at: [from[0] + (to[0] - from[0]) * t, top - 1.65, from[1] + (to[1] - from[1]) * t], turn: [0, turn, 0] });
    }
  };
  for (const o of map.obstacles) {
    if (o.kind === 'circle' && o.id === 'tower') {
      const b = new Builder<M>(4), low = -9;
      b.box('wall', [5.6, 17 + 0.6, 5.6], { at: [0, (8.6 + low) / 2, 0] });
      for (const y of [1.6, 5.2, 8.7]) b.box('plaster', [6, 0.35, 6], { at: [0, y, 0] });
      for (const [x, z] of [[-2.6, -2.6], [2.6, -2.6], [-2.6, 2.6], [2.6, 2.6]] as const) b.box('plaster', [0.9, 17.4, 0.9], { at: [x, (8.4 + low) / 2, z] });
      for (const s of [-1, 1]) {
        for (const x of [-1, 1]) {
          b.box('dark', [1.1, 2.1, 0.12], { at: [x, 6.9, s * 2.82] }).box('dark', [0.12, 2.1, 1.1], { at: [s * 2.82, 6.9, x] });
          b.tube('dark', 0.55, 0.12, { at: [x, 7.95, s * 2.82], turn: [Math.PI / 2, 0, 0] }, 14).tube('dark', 0.55, 0.12, { at: [s * 2.82, 7.95, x], turn: [0, 0, Math.PI / 2] }, 14);
        }
        // The clock has stopped.
        b.tube('plaster', 0.95, 0.12, { at: [0, 3.5, s * 2.84], turn: [Math.PI / 2, 0, 0] }, 24);
        b.box('dark', [0.1, 0.75, 0.06], { at: [0, 3.85, s * 2.93] }).box('dark', [0.5, 0.1, 0.06], { at: [0.22, 3.5, s * 2.93] });
        b.box('dark', [0.7, 1.2, 0.1], { at: [0, 0.2, s * 2.82] });
      }
      b.add('slate', new THREE.ConeGeometry(4.4, 7.6, 4).rotateY(Math.PI / 4), { at: [0, 12.6, 0] });
      b.box('dark', [0.1, 2, 0.1], { at: [0, 17.2, 0] }).box('dark', [0.9, 0.1, 0.1], { at: [0, 17.5, 0] });
      put(b, o);
    }
    if (o.kind !== 'box' || o.top === undefined) continue;
    const b = new Builder<M>(4), { hx, hz, top } = o as Box & { top: number }, low = top - 8;
    if (o.id === 'bridge') {
      // Two arches of an old stone bridge.
      const shape = new THREE.Shape([new THREE.Vector2(-hz, -12), new THREE.Vector2(-hz, 0), new THREE.Vector2(hz, 0), new THREE.Vector2(hz, -12)]);
      for (const z of [-hz / 2, hz / 2]) shape.holes.push(new THREE.Path().moveTo(z - 4.6, -11.9).lineTo(z - 4.6, -5.4).absarc(z, -5.4, 4.5, Math.PI, 0, true).lineTo(z + 4.6, -11.9));
      b.add('wall', new THREE.ExtrudeGeometry(shape, { depth: hx * 2, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, -hx).rotateY(Math.PI / 2), { at: [0, top, 0] });
      for (const s of [-1, 1]) for (let z = -hz + 0.7; z < hz; z += 1.3) if (random() > 0.22) b.box('plaster', [0.45, 0.5 + random() * 0.35, 1.25], { at: [s * (hx - 0.25), top + 0.15, z] });
      put(b, o, o.rot);
      continue;
    }
    const m: M = o.id === 'nave' || o.id === 'houseC' ? 'wall' : 'plaster', x = hx - 0.35, z = hz - 0.35;
    const roofed = o.id === 'houseA' || o.id === 'houseB', wall = roofed ? top - 0.7 : top + 0.15;
    ruin(b, m, [-x, -z], [x, -z], wall, low); ruin(b, m, [-x, z], [x, z], wall, low);
    ruin(b, m, [-x, -z], [-x, z], wall, low); ruin(b, m, [x, -z], [x, z], wall, low);
    if (roofed) {
      // A low roof that has lost some of its slates.
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
        const l = (hz * 2) / 6, gone = random() < 0.25;
        b.box(gone ? 'wood' : 'slate', [hx * 1.03, gone ? 0.12 : 0.22, l * (gone ? 0.16 : 1)], { at: [s * hx * 0.5, top - 0.32 - (gone ? 0.1 : 0), -hz + l * (i + 0.5)], turn: [0, 0, -s * 0.2] });
      }
      b.box('wall', [1.1, 2.4, 1.1], { at: [hx * 0.4, top - 0.3, -hz * 0.55] });
    } else for (let i = -z + 1.4; i < z; i += 2.3) if (random() > 0.3) b.box('wood', [hx * 2 - 0.8, 0.28, 0.28], { at: [0, top - 0.75, i], turn: [0, 0, (random() - 0.5) * 0.3] });
    put(b, o, o.rot);
  }
  return group;
}

const tunnels = (map: MapConfig) => map.obstacles.filter((o): o is Box => o.kind === 'box' && o.id.startsWith('tunnel'));

/** Tunnels in the mountains that the supply ship comes out of and disappears into. */
export function makeTunnels(map: MapConfig): THREE.Group {
  const b = new Builder<Stone>(6);
  for (const o of tunnels(map)) {
    const turn = o.rot, s = Math.sin(turn), c = Math.cos(turn), p = { x: o.x + s * 10, z: o.z + c * 10 };
    const at = (side: number, y: number, out: number): [number, number, number] => [p.x + c * side + s * out, y, p.z - s * side + c * out];
    const box = (m: Stone, size: [number, number, number], side: number, y: number, out: number) => b.box(m, size, { at: at(side, y, out), turn: [0, turn, 0] });
    for (const k of [-1, 1]) {
      box('stone', [3, 30, 26], k * 8.5, 0, -10);
      box('steel', [0.5, 14, 0.5], k * 6.6, 5, 3.2);
      box('lamp', [0.5, 0.5, 0.2], k * 8.5, 9, 3.15);
    }
    for (const k of [-1, 1]) {
      // Ribs, a ledge and a plinth, so the long sides are not one bare wall.
      for (const out of [-20.5, -14, -7.5, -1]) box('stone', [0.9, 27, 1.5], k * 10.3, 1.2, out);
      box('stone', [0.8, 0.7, 26.4], k * 10.3, 15.1, -10);
      box('stone', [1.3, 5.2, 26.6], k * 10.3, 0, -10);
      for (const out of [-17.2, -10.7, -4.3]) {
        box('dark', [0.3, 2.2, 3.4], k * 10.02, 10.2, out);
        for (let i = -1; i <= 1; i++) box('steel', [0.45, 0.16, 3.6], k * 10.05, 10.2 + i * 0.72, out);
      }
      box('steel', [0.3, 4.2, 2.2], k * 10.05, 4.7, -10.7);
      box('lamp', [0.35, 0.3, 0.9], k * 10.1, 7.3, -10.7);
      box('steel', [0.16, 0.16, 26], k * 9.7, 18.1, -10);
      for (let out = -22; out <= 2; out += 4) box('steel', [0.14, 1.1, 0.14], k * 9.7, 17.6, out);
    }
    box('stone', [20, 4, 26], 0, 15, -10);
    box('stone', [22, 1, 1.4], 0, 17.2, 2.7);
    box('dark', [14, 28, 0.4], 0, -1, -1.5);
    for (let k = -5; k <= 5; k += 2.5) box(k % 5 ? 'white' : 'red', [2.4, 1, 0.2], k, 13.8, 3.15);
  }
  return b.build(stoneMaterials());
}

/** Strokes for one drooping branch, or for a whole tree seen from the side. */
function paintPine(whole: boolean): THREE.Texture {
  const w = 256, h = whole ? 512 : 256, canvas = document.createElement('canvas'), random = seededRandom(whole ? 3 : 8);
  canvas.width = w; canvas.height = h;
  const g = canvas.getContext('2d')!;
  const needles = (x0: number, y0: number, x1: number, y1: number, long: number, dark: number) => {
    const n = Math.max(8, Math.hypot(x1 - x0, y1 - y0) * (whole ? 0.9 : 1.6)), way = Math.atan2(y1 - y0, x1 - x0);
    for (let i = 0; i < n; i++) {
      const t = random(), x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, side = random() < 0.5 ? -1 : 1;
      const a = way + side * (0.5 + random() * 0.8), l = long * (1 - t * 0.55) * (0.6 + random() * 0.6), v = dark * (0.6 + random() * 0.8);
      g.strokeStyle = `rgb(${50 * v},${64 * v},${30 * v})`;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l + l * 0.25); g.stroke();
    }
  };
  if (whole) {
    g.fillStyle = '#2c2118';
    g.beginPath(); g.moveTo(122, h); g.lineTo(127, 20); g.lineTo(129, 20); g.lineTo(134, h); g.fill();
    g.lineWidth = 1.7;
    for (let y = 12; y < h - 34; y += 13) {
      const t = y / h, reach = 6 + 112 * t ** 0.85;
      for (const s of [-1, 1]) for (let k = 0; k < 2; k++) {
        const r = reach * (0.55 + random() * 0.5);
        needles(128, y + random() * 6, 128 + s * r, y + 6 + r * 0.42 + random() * 6, 7 + 8 * t, 0.5 + 0.9 * random());
      }
    }
  } else {
    g.lineWidth = 2.6;
    g.strokeStyle = '#35281b'; g.beginPath(); g.moveTo(0, 128); g.lineTo(240, 128); g.stroke();
    for (let x = 20; x < 235; x += 11) for (const s of [-1, 1]) needles(x, 128, x + 34 + random() * 16, 128 + s * (100 - x * 0.34) * (0.7 + random() * 0.4), 17, 0.7 + 0.6 * random());
    needles(120, 128, 250, 128, 20, 1);
  }
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Cards that are lit like the round shape they stand for. Each one is there twice, to be seen from both sides. */
function cards(list: { corners: THREE.Vector3[]; light: (p: THREE.Vector3) => THREE.Vector3 }[]): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [];
  const UV = [[0, 0], [1, 0], [1, 1], [0, 1]] as const;
  for (const { corners, light } of list) for (const order of [[0, 1, 2, 0, 2, 3], [2, 1, 0, 3, 2, 0]]) for (const i of order) {
    pos.push(...corners[i]!.toArray()); nor.push(...light(corners[i]!).normalize().toArray()); uv.push(...UV[i]!);
  }
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)).setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
}

/** Pines on every slope around the lake. Close to the shore they have real branches. */
export function makeForest(map: MapConfig): THREE.Group {
  const group = new THREE.Group(), random = seededRandom(41), V = THREE.Vector3;
  const branches: Parameters<typeof cards>[0] = [];
  for (let i = 0; i < 46; i++) {
    // One unit tall. The lowest branches are the longest.
    const t = i / 45, y = 0.12 + t * 0.84, a = i * 2.4 + random() * 0.4, r = 0.235 * (1 - t) ** 0.8 + 0.02, droop = r * (0.5 - t * 0.35);
    const out = new V(Math.sin(a), 0, Math.cos(a)), side = new V(out.z, 0, -out.x).multiplyScalar(r * 0.52);
    const root = new V(0, y, 0), tip = out.clone().multiplyScalar(r).setY(y - droop);
    branches.push({ corners: [root.clone().sub(side), tip.clone().sub(side), tip.clone().add(side), root.clone().add(side)], light: (p) => new V(p.x * 3 + out.x * 0.3, 0.55, p.z * 3 + out.z * 0.3) });
  }
  const flat = [0, Math.PI / 2].map((a) => {
    const c = Math.cos(a) * 0.25, s = Math.sin(a) * 0.25;
    return { corners: [new V(-c, 0, -s), new V(c, 0, s), new V(c, 1, s), new V(-c, 1, -s)], light: (p: THREE.Vector3) => new V(p.x * 3, 0.6, p.z * 3) };
  });
  const leaf = (whole: boolean) => outdoor(new THREE.MeshStandardMaterial({ map: paintPine(whole), alphaTest: 0.34, roughness: 1 }), 0, 0, 'leaf');
  const kinds = [
    { geometry: cards(branches), material: leaf(false), at: new Map<string, THREE.Matrix4[]>() },
    { geometry: cards(flat), material: leaf(true), at: new Map<string, THREE.Matrix4[]>() },
  ];
  const trunk = { geometry: new THREE.CylinderGeometry(0.003, 0.014, 1, 6).translate(0, 0.5, 0), material: outdoor(new THREE.MeshStandardMaterial({ color: '#3a2d22', roughness: 1 }), 0), at: kinds[0]!.at };
  const doors = tunnels(map);
  const { z: wall } = map.dam!;
  const plant = (x: number, z: number, near: boolean) => {
    const y = groundHeight(map, x, z), e = 1.5;
    if (y < 1.9 || y > 118 || Math.hypot(groundHeight(map, x + e, z) - y, groundHeight(map, x, z + e) - y) > 2.6) return;
    if (z > wall - 6 && z < wall + 12 && Math.abs(x) < 116) return;
    if (doors.some((d) => Math.hypot(d.x - x, d.z - z) < 26 && y < 22)) return;
    const tall = (near ? 7 : 9) + random() ** 1.5 * 9, m = new THREE.Matrix4().compose(new V(x, y - 0.3, z), new THREE.Quaternion().setFromEuler(new THREE.Euler((random() - 0.5) * 0.06, random() * 6.3, (random() - 0.5) * 0.06)), new V(tall, tall, tall).multiply(new V(1 + random() * 0.35, 1, 1 + random() * 0.35)));
    const { at } = kinds[near ? 0 : 1]!, key = `${Math.floor(x / 80)},${Math.floor(z / 80)}`;
    at.set(key, [...(at.get(key) ?? []), m]);
  };
  for (let i = 0; i < 15000; i++) {
    const x = (random() - 0.5) * 620, z = -330 + random() * 680, far = -intoLake(map, x, z);
    if (far < 2 || far > 150) continue;
    // Clearings, and thinner woods higher up.
    if (Math.sin(x / 23 + 1) * Math.sin(z / 19) + Math.sin(x / 9) * 0.3 > 0.62 + random() * 0.3) continue;
    plant(x, z, far < 20 && random() < 0.75);
  }
  for (const isle of map.islands) {
    if (isle.top < 0) continue;
    for (let i = 0; i < isle.rx * isle.rz * 0.34; i++) {
      const a = random() * 6.283, r = Math.sqrt(random()), lx = Math.sin(a) * r * isle.rx, lz = Math.cos(a) * r * isle.rz, c = Math.cos(isle.rot), s = Math.sin(isle.rot);
      const x = isle.x + lx * c + lz * s, z = isle.z - lx * s + lz * c;
      if (waterDepth(map, x, z) < -1.6) plant(x, z, true);
    }
  }
  const tint = new THREE.Color();
  for (const k of [...kinds, trunk]) for (const [key, list] of k.at) {
    const mesh = new THREE.InstancedMesh(k.geometry, k.material, list.length), shade = seededRandom(7);
    list.forEach((m, i) => { mesh.setMatrixAt(i, m); if (k !== trunk) mesh.setColorAt(i, tint.setHSL(0.19 + shade() * 0.09, 0.16 + shade() * 0.16, 0.40 + shade() * 0.26)); });
    mesh.name = `pines ${key}`;
    mesh.computeBoundingSphere();
    mesh.castShadow = k === kinds[0] || k === kinds[1];
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  return group;
}
