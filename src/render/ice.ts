import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp, seededRandom } from '../core/math';
import type { Piece } from '../core/scenery';
import { waterDepth } from '../core/terrain';
import type { MapConfig, ObstacleConfig } from '../core/types';
import breaks from '../data/breaks.json';
import type { PieceView } from './bay';
import { stoneMaterials } from './buildings';
import { fades } from './detail';
import { groundHeight } from './ground';
import { outdoor } from './materials';
import { Builder } from './shapes';

const iceMaterial = () => outdoor(new THREE.MeshStandardMaterial({ roughness: 0.5 }), 0, 0, 'ice');
const shared: { ice?: THREE.MeshStandardMaterial } = {};
const ice = () => (shared.ice ??= iceMaterial());

const balls = new Map<number, THREE.BufferGeometry>();
/** A ball whose triangles share their corners, so light runs smoothly over what is made from it. */
function ball(detail: number): THREE.BufferGeometry {
  let b = balls.get(detail);
  if (!b) {
    const g = new THREE.IcosahedronGeometry(1, detail);
    g.deleteAttribute('uv');
    g.deleteAttribute('normal');
    balls.set(detail, (b = mergeVertices(g, 1e-4)));
  }
  return b.clone();
}

const dice = (x: number, y: number, z: number) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
/** Soft random lumps, one per metre, from 0 to 1. */
function lumps(x: number, y: number, z: number): number {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), ease = (t: number) => t * t * (3 - 2 * t), a = ease(x - i), b = ease(y - j), c = ease(z - k);
  const edge = (m: number, n: number) => dice(i, j + m, k + n) * (1 - a) + dice(i + 1, j + m, k + n) * a;
  return (edge(0, 0) * (1 - b) + edge(1, 0) * b) * (1 - c) + (edge(0, 1) * (1 - b) + edge(1, 1) * b) * c;
}

/** A block of ice cut by flat breaks. About `r` wide at the waterline, with its top at `top`. */
function berg(r: number, top: number, seed: number, stretch = 1, detail = 9): THREE.BufferGeometry {
  const random = seededRandom(seed);
  const cuts: { n: THREE.Vector3; d: number }[] = [];
  // Walls all around, then a few tilted faces for the top.
  const walls = 8;
  for (let i = 0; i < walls; i++) {
    const a = ((i + random() * 0.7) / walls) * Math.PI * 2;
    cuts.push({ n: new THREE.Vector3(Math.sin(a), 0.02 + random() * 0.34, Math.cos(a)).normalize(), d: r * (0.86 + random() * 0.16) });
  }
  for (let i = 0; i < 4; i++) {
    const a = random() * 6.283, tilt = i === 0 ? 0.12 : 0.35 + random() * 0.5;
    cuts.push({ n: new THREE.Vector3(Math.sin(a) * tilt, 1, Math.cos(a) * tilt).normalize(), d: top * (i === 0 ? 1 : 0.86 + random() * 0.3) });
  }
  cuts.push({ n: new THREE.Vector3(0, -1, 0), d: 4 });
  const g = ball(detail), p = g.getAttribute('position'), v = new THREE.Vector3();
  const rough = (x: number, y: number, z: number) => lumps(x + seed * 3.7, y, z - seed * 1.9) - 0.5;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    let reach = Infinity;
    for (const { n, d } of cuts) { const k = v.dot(n); if (k > 0.01) reach = Math.min(reach, d / k); }
    v.multiplyScalar(reach);
    // Melted and broken: wide hollows, channels where water ran down, and a ragged top.
    const { x, y, z } = v, flat = Math.hypot(x, z) || 1, side = Math.min(1, flat / (r * 0.5));
    const channels = rough(x * 0.62, y * 0.1, z * 0.62), hollows = rough(x * 0.24, y * 0.2, z * 0.24), chips = rough(x * 1.3, y * 1.1, z * 1.3);
    // The sea eats a groove into it at the waterline, and leaves a foot below.
    const groove = Math.exp(-(((y - 0.9) / 0.8) ** 2)) * 0.45 - Math.exp(-(((y + 1.3) / 0.9) ** 2)) * 0.5;
    const out = (hollows * r * 0.3 + channels * 1.5 + chips * 0.55 - groove) * side;
    v.x += (x / flat) * out;
    v.z += (z / flat) * out;
    if (y > 0) v.y += (hollows * 2.2 + chips * 0.9 + channels * 0.8) * Math.min(1, y / (top * 0.6)) * Math.min(1.3, top / 9);
    p.setXYZ(i, v.x * stretch, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

/** Roundness of ice in the distance. */
const FAR = 3;

/** Blocks of ice as one mesh. */
const block = (geometry: THREE.BufferGeometry, x = 0, z = 0, far?: THREE.BufferGeometry): THREE.Mesh => {
  const m = new THREE.Mesh(geometry, ice());
  if (far) fades(m, far, 60);
  m.position.set(x, 0, z);
  m.castShadow = m.receiveShadow = true;
  return m;
};

const AXIS = new THREE.Vector3();
const FUSE = breaks.berg.fuse;

/** Moves a tower of ice that shakes, tips over and goes under. `dir` is where it falls, `far` how far its middle goes. */
function topple(tower: THREE.Object3D, home: { x: number; z: number }, t: number, fuse: number, dir: number, far: number, tall: number): void {
  const k = clamp((t - 0.4) / (fuse - 0.4), 0, 1), after = Math.max(0, t - fuse);
  const shake = t > 0 && t < 0.5 ? Math.sin(t * 90) * 0.12 : 0;
  // Its foot slides out while the top swings over, so it lands flat with its middle on the mark.
  const lean = k ** 2.2 * 1.45 + Math.min(after, 1) * 0.25, out = k ** 1.6 * Math.max(0, far - tall * 0.42);
  tower.rotation.set(0, 0, 0);
  tower.quaternion.setFromAxisAngle(AXIS.set(Math.cos(dir), 0, -Math.sin(dir)), lean);
  tower.position.set(home.x + Math.sin(dir) * out + shake, k * 1.5 - k ** 3 * 2.5 - after * 1.2 - after ** 2 * 3.2, home.z + Math.cos(dir) * out + shake);
  tower.visible = after < 1.7;
}

/** An iceberg. Its highest part can break off. */
export function makeBerg(o: Extract<ObstacleConfig, { kind: 'circle' }>): PieceView {
  const object = new THREE.Group(), seed = Math.abs(Math.round(o.x * 7 + o.z * 13));
  const home = { x: o.r * 0.2, z: -o.r * 0.24 }, tall = o.r * 1.8;
  const part = (r: number, top: number, n: number, x = 0, z = 0) => block(berg(r, top, n), x, z, berg(r, top, n, 1, FAR));
  const tower = part(o.r * 0.56, tall, seed + 3, home.x, home.z);
  object.add(part(o.r * 0.98, o.r * 1.02, seed), part(o.r * 0.42, o.r * 0.5, seed + 5, -o.r * 0.5, o.r * 0.42), tower);
  let t = 0;
  return {
    // Icebergs reach deep, so waves hardly move them.
    object, ease: 0.06, y: 0,
    update(p: Piece, dt: number) {
      t = p.state === 'whole' ? 0 : t + dt;
      topple(tower, home, t, FUSE, Math.atan2(p.atX - o.x, p.atZ - o.z), Math.hypot(p.atX - o.x, p.atZ - o.z), tall);
    },
  };
}

/** The part of the glacier that falls. Another block slides forward in its place later. */
export function makeWall(o: Extract<ObstacleConfig, { kind: 'circle' }>): PieceView {
  const object = new THREE.Group(), seed = Math.abs(Math.round(o.x * 5 + o.z * 11));
  const face = o.face ?? 0, tall = 17 + (seed % 5), home = { x: 0, z: 0 };
  const tower = block(berg(o.r * 0.98, tall, seed, 1.05), 0, 0, berg(o.r * 0.98, tall, seed, 1.05, FAR));
  object.add(tower);
  let t = 0;
  return {
    object, ease: 0, y: 0,
    update(p: Piece, dt: number) {
      const back = p.state === 'broken' ? clamp(1 - p.left / 5, 0, 1) : 0;
      if (back > 0) {
        // Out of the ice behind it.
        const k = (1 - back) ** 2 * 11;
        tower.quaternion.identity();
        tower.position.set(-Math.sin(face) * k, -k * 0.5, -Math.cos(face) * k);
        tower.visible = true;
        return;
      }
      t = p.state === 'whole' ? 0 : t + dt;
      topple(tower, home, t, FUSE, face, Math.hypot(p.atX - o.x, p.atZ - o.z), tall);
    },
  };
}

/** Sheer walls of ice along every shore of the glacier that faces the bay. */
export function makeGlacier(map: MapConfig): THREE.Group {
  const g = new THREE.Group(), random = seededRandom(17);
  const falls = map.obstacles.filter((o) => o.breaks === 'wall');
  for (const isle of map.islands) {
    if (!isle.id.startsWith('glacier')) continue;
    const parts: THREE.BufferGeometry[] = [], plain: THREE.BufferGeometry[] = [];
    const flush = () => { if (parts.length) g.add(block(mergeGeometries(parts.splice(0)), 0, 0, mergeGeometries(plain.splice(0)))); };
    let lastX = 1e9, lastZ = 1e9;
    for (let i = 0; i < 360; i++) {
      const a = (i / 360) * Math.PI * 2, sin = Math.sin(a), cos = Math.cos(a);
      // From the middle outwards, so a neighbour behind a cove does not hide this shore.
      let r = 4;
      while (r < 130 && groundHeight(map, isle.x + sin * r, isle.z + cos * r) > 0.2) r += 0.4;
      const x = isle.x + sin * r, z = isle.z + cos * r;
      // Evenly along the shore. Not where two parts of the glacier meet, and not behind it.
      if (Math.hypot(x - lastX, z - lastZ) < 8.6 || Math.hypot(x, z) > map.radius + 3) continue;
      const e = 1.5, sx = waterDepth(map, x + e, z) - waterDepth(map, x - e, z), sz = waterDepth(map, x, z + e) - waterDepth(map, x, z - e), slope = Math.hypot(sx, sz) || 1;
      if (waterDepth(map, x + (sx / slope) * 6, z + (sz / slope) * 6) < 0.8) continue;
      lastX = x; lastZ = z;
      const turn = Math.atan2(sx, sz) + (random() - 0.5) * 0.5;
      for (const [back, wide, tall] of [[4.2, 6.4, 9 + random() * 6], [13, 8, 15 + random() * 6]] as const) {
        const px = x - (sx / slope) * back, pz = z - (sz / slope) * back;
        if (back < 10 && falls.some((o) => Math.hypot(o.x - px, o.z - pz) < 6.5)) continue;
        for (const [list, detail] of [[parts, 7], [plain, FAR]] as const) list.push(berg(wide, tall, i * 11 + back, 1.15, detail).rotateY(turn).translate(px, 0, pz));
      }
      if (parts.length > 9) flush();
    }
    flush();
  }
  return g;
}

/** Red research huts on stilts, a radar dome and fuel. */
export function makeStation(map: MapConfig): THREE.Group {
  const b = new Builder<keyof ReturnType<typeof stoneMaterials>>(5);
  const isle = map.islands.find((i) => i.id === 'station')!;
  const y = (x: number, z: number) => groundHeight(map, isle.x + x, isle.z + z);
  for (const [x, z, long, turn] of [[-3, 4, 13, 0.3], [2, -6, 10, 0.3], [-9, -5, 7, 1.87]] as const) {
    const h = y(x, z) + 2, at = (dx: number, dy: number, dz: number): [number, number, number] => [x + dx * Math.cos(turn) + dz * Math.sin(turn), h + dy, z - dx * Math.sin(turn) + dz * Math.cos(turn)];
    b.box('red', [long, 3, 4.4], { at: at(0, 1.5, 0), turn: [0, turn, 0] }).box('white', [long + 0.5, 0.35, 5], { at: at(0, 3.1, 0), turn: [0, turn, 0] }).box('steel', [long + 0.3, 0.3, 4.6], { at: at(0, -0.1, 0), turn: [0, turn, 0] });
    for (let i = -long / 2 + 1.4; i < long / 2; i += 2.6) for (const s of [-1, 1]) b.box('lamp', [0.9, 0.7, 0.08], { at: at(i, 1.8, s * 2.2), turn: [0, turn, 0] });
    for (let i = -long / 2 + 0.8; i <= long / 2; i += (long - 1.6) / 2) for (const s of [-1.7, 1.7]) b.tube('steel', 0.14, 5, { at: at(i, -2.4, s) }, 8);
  }
  b.add('white', new THREE.SphereGeometry(3.1, 24, 14), { at: [-11, y(-11, 6) + 3.6, 6] }, true).tube('steel', 1.7, 3, { at: [-11, y(-11, 6) + 0.8, 6] }, 16);
  for (let i = 0; i < 3; i++) b.tube('boxA', 1.1, 5, { at: [6 + i * 0.3, y(6, 5) + 0.9, 4 + i * 2.6], turn: [0, 0.2, Math.PI / 2] }, 14);
  const g = b.build(stoneMaterials());
  g.position.set(isle.x, 0, isle.z);
  return g;
}

type P2 = [number, number];
/** The part of a polygon that is nearer to `a` than to `b`. */
function nearer(poly: P2[], a: P2, b: P2): P2[] {
  const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, nx = b[0] - a[0], nz = b[1] - a[1];
  const side = (p: P2) => (p[0] - mx) * nx + (p[1] - mz) * nz;
  const out: P2[] = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length]!, sp = side(p), sq = side(q);
    if (sp <= 0) out.push(p);
    if (sp <= 0 !== sq <= 0) { const t = sp / (sp - sq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  });
  return out;
}

/** A plate of sea ice. When it breaks, its shards drift apart and go under. */
export function makeFloe(o: Extract<ObstacleConfig, { kind: 'circle' }>): PieceView {
  const random = seededRandom(Math.abs(Math.round(o.x * 31 + o.z * 17)));
  const rim: P2[] = [];
  // A broken edge: wide bays and capes, with small bites out of them.
  const turn = random() * 6.283;
  for (let i = 0; i < 34; i++) { const a = ((i + random() * 0.5) / 34) * Math.PI * 2, r = o.r * (0.93 + 0.06 * Math.sin(a * 3 + turn) + 0.045 * Math.sin(a * 5 - turn * 2) + (random() - 0.5) * 0.085); rim.push([Math.sin(a) * r, Math.cos(a) * r]); }
  const seeds: P2[] = Array.from({ length: 7 }, (_, i) => { const a = i * 0.9 + random() * 0.6, r = i === 0 ? 0 : o.r * (0.45 + random() * 0.4); return [Math.sin(a) * r, Math.cos(a) * r]; });

  const object = new THREE.Group();
  const shards = seeds.map((s) => {
    let cell = rim;
    for (const other of seeds) if (other !== s) cell = nearer(cell, s, other);
    const c: P2 = [cell.reduce((a, p) => a + p[0], 0) / cell.length, cell.reduce((a, p) => a + p[1], 0) / cell.length];
    const pos: number[] = [], top = 0.62 + random() * 0.24;
    // Four rings from the top down, each a little narrower or wider than the one before.
    const rings = [[0.9, top], [0.985, top - 0.16], [0.97, 0.1], [0.86, -1.1]] as const;
    const at = (p: P2, k: number, y: number): [number, number, number] => [(p[0] - c[0]) * k, y, (p[1] - c[1]) * k];
    cell.forEach((p, i) => {
      const q = cell[(i + 1) % cell.length]!;
      pos.push(0, top + 0.05, 0, ...at(p, rings[0][0], top), ...at(q, rings[0][0], top));
      for (let k = 0; k < rings.length - 1; k++) {
        const [k0, y0] = rings[k]!, [k1, y1] = rings[k + 1]!;
        pos.push(...at(p, k0, y0), ...at(p, k1, y1), ...at(q, k0, y0), ...at(q, k0, y0), ...at(p, k1, y1), ...at(q, k1, y1));
      }
    });
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, ice());
    mesh.receiveShadow = true;
    mesh.position.set(c[0], 0, c[1]);
    object.add(mesh);
    const far = Math.hypot(...c) || 1;
    return { mesh, home: c, way: [c[0] / far, c[1] / far] as P2, push: 2.5 + random() * 4.5, tilt: random() - 0.5, roll: random() - 0.5, late: random() * 2.5 };
  });
  /** Seconds since it broke. */
  let broken = 0;
  return {
    object, ease: 0.45, y: 0,
    update(p: Piece, dt: number) {
      if (p.state !== 'broken') {
        if (broken) for (const s of shards) { s.mesh.position.set(s.home[0], 0, s.home[1]); s.mesh.rotation.set(0, 0, 0); s.mesh.visible = true; }
        broken = 0;
        return;
      }
      broken += dt;
      // In the last seconds new ice rises, so nobody is surprised by it.
      const back = clamp(1 - p.left / 4, 0, 1);
      for (const s of shards) {
        const out = back > 0 ? (1 - back) ** 2 * 2 : (1 - Math.exp(-broken * 0.8)) * s.push;
        const down = back > 0 ? (1 - back) ** 2 * 2.4 : Math.max(0, broken - 3 - s.late) ** 1.4 * 0.32;
        const rock = back > 0 ? (1 - back) * 0.3 : Math.min(1, broken * 1.5);
        s.mesh.position.set(s.home[0] + s.way[0] * out, -down - 0.35 * rock, s.home[1] + s.way[1] * out);
        s.mesh.rotation.set(s.tilt * rock * 0.4 + Math.sin(broken * 1.4 + s.late) * 0.06 * rock, 0, s.roll * rock * 0.4);
        s.mesh.visible = down < 3;
      }
    },
  };
}

