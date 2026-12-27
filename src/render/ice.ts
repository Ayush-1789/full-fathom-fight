import * as THREE from 'three';
import { clamp, seededRandom } from '../core/math';
import type { Piece } from '../core/scenery';
import type { MapConfig, ObstacleConfig } from '../core/types';
import type { PieceView } from './bay';
import { stoneMaterials } from './buildings';
import { groundHeight } from './ground';
import { outdoor } from './materials';
import { Builder } from './shapes';

const iceMaterial = () => outdoor(new THREE.MeshStandardMaterial({ roughness: 0.5 }), 0, 0, 'ice');
const shared: { ice?: THREE.MeshStandardMaterial } = {};
const ice = () => (shared.ice ??= iceMaterial());

/** A block of ice cut by flat breaks. About `r` wide at the waterline, with its top at `top`. */
function berg(r: number, top: number, seed: number, stretch = 1): THREE.BufferGeometry {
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
  const g = new THREE.IcosahedronGeometry(1, 9);
  const p = g.getAttribute('position'), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    let reach = Infinity;
    for (const { n, d } of cuts) { const k = v.dot(n); if (k > 0.01) reach = Math.min(reach, d / k); }
    v.multiplyScalar(reach);
    // Rough faces. The same point always moves the same way, so the skin stays closed.
    const wobble = Math.sin(v.x * 1.9 + v.y * 1.3 + seed) * Math.sin(v.z * 2.1 - v.y * 0.9) * 0.2 + Math.sin(v.x * 5.1 + v.z * 4.3 + v.y * 6.1) * 0.07;
    v.x += wobble * (v.x / r); v.z += wobble * (v.z / r); v.y += wobble * 0.7;
    p.setXYZ(i, v.x * stretch, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

export function makeBerg(o: Extract<ObstacleConfig, { kind: 'circle' }>): THREE.Group {
  const g = new THREE.Group(), seed = Math.abs(Math.round(o.x * 7 + o.z * 13));
  const add = (geometry: THREE.BufferGeometry, x: number, z: number) => {
    const m = new THREE.Mesh(geometry, ice());
    m.position.set(x, 0, z);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  };
  add(berg(o.r * 0.98, o.r * 1.15, seed), 0, 0);
  add(berg(o.r * 0.55, o.r * 1.75, seed + 3), o.r * 0.2, -o.r * 0.24);
  add(berg(o.r * 0.42, o.r * 0.5, seed + 5), -o.r * 0.5, o.r * 0.42);
  return g;
}

/** Sheer walls of ice along the shore of the glacier. */
export function makeGlacier(map: MapConfig): THREE.Group {
  const g = new THREE.Group(), isle = map.islands.find((i) => i.id === 'glacier');
  if (!isle) return g;
  const random = seededRandom(17), count = 24;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    let r = 70;
    while (r > 4 && groundHeight(map, isle.x + Math.sin(a) * r, isle.z + Math.cos(a) * r) < 0.2) r -= 0.4;
    for (const [back, wide, tall] of [[5.5, 6.4, 6 + random() * 5], [13, 7.5, 10 + random() * 6]] as const) {
      const m = new THREE.Mesh(berg(wide, tall, i * 11 + back, 1.15), ice());
      m.position.set(isle.x + Math.sin(a) * (r - back), 0, isle.z + Math.cos(a) * (r - back));
      m.rotation.y = a + (random() - 0.5) * 0.5;
      m.castShadow = m.receiveShadow = true;
      g.add(m);
    }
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
  for (let i = 0; i < 15; i++) { const a = (i / 15) * Math.PI * 2, r = o.r * (0.88 + random() * 0.18); rim.push([Math.sin(a) * r, Math.cos(a) * r]); }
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

