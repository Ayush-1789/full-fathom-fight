import * as THREE from 'three';
import { seededRandom } from '../core/math';
import type { Piece } from '../core/scenery';
import type { MapConfig, ObstacleConfig } from '../core/types';
import type { PieceView } from './bay';
import { stoneMaterials } from './buildings';
import { groundHeight } from './ground';
import { glow, outdoor, scanned } from './materials';
import { Builder } from './shapes';

type OilMaterial = 'yellow' | 'white' | 'grey' | 'rust' | 'red' | 'dark' | 'glass' | 'lamp' | 'alarm' | 'flame';

/** Things that float never look wet by height, so `wet` is 0 for them. */
const paints = (wet: number): Record<OilMaterial, THREE.MeshStandardMaterial> => {
  const steel = (color: string) => { const m = scanned('painted_steel', { color, metalness: 0.2 }); return wet ? m : outdoor(m, 0, 1); };
  return {
    yellow: steel('#a8761c'), white: steel('#b4b0a5'), grey: steel('#53595c'), rust: steel('#6b3a26'), red: steel('#8d2b1d'),
    dark: outdoor(new THREE.MeshStandardMaterial({ color: '#191c1f', metalness: 0.4, roughness: 0.65 }), wet),
    glass: outdoor(new THREE.MeshStandardMaterial({ color: '#070b10', metalness: 0.9, roughness: 0.12 }), wet),
    lamp: outdoor(glow('#ffd092', 8), wet), alarm: glow('#ff2412', 0.8), flame: glow('#ff8a2a', 11),
  };
};

/** A drilling rig on four legs. Its deck stands 10 m above the water, clear of every wave. */
function rigModel(): { model: THREE.Group; alarm: THREE.MeshStandardMaterial } {
  const b = new Builder<OilMaterial>(4), paint = paints(1.4);
  const corner = [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const;
  const leg = (y: number) => 7.7 + (9 - y) * 0.075;
  for (const [i, [x, z]] of corner.entries()) {
    const [nx, nz] = corner[(i + 1) % 4]!;
    b.strut('yellow', [x * leg(-16), -16, z * leg(-16)], [x * leg(9.4), 9.4, z * leg(9.4)], 0.85, 14);
    b.strut('grey', [x * leg(1.6), 1.6, z * leg(1.6)], [nx * leg(1.6), 1.6, nz * leg(1.6)], 0.38, 10);
    b.strut('yellow', [x * leg(1.8), 1.8, z * leg(1.8)], [nx * leg(7), 7, nz * leg(7)], 0.34, 10);
    b.strut('yellow', [x * leg(7), 7, z * leg(7)], [nx * leg(1.8), 1.8, nz * leg(1.8)], 0.34, 10);
    b.strut('yellow', [x * leg(-1), -1, z * leg(-1)], [nx * leg(-9), -9, nz * leg(-9)], 0.34, 8);
  }
  // Well pipes and a low working deck fill the middle, so shots clearly hit something.
  for (let x = -2; x <= 2; x++) for (let z = -1; z <= 1; z++) b.tube('rust', 0.36, 26, { at: [x * 1.7, -3, z * 2.1] }, 10);
  b.box('grey', [13.6, 0.35, 11], { at: [0, 3.1, 0] });
  b.box('white', [3.4, 2.2, 3], { at: [-4.4, 4.4, -2.6] }).box('red', [2.4, 1.8, 4], { at: [4.8, 4.2, 1.8] }).tube('white', 1, 4.4, { at: [3.6, 4.5, -3.4], turn: [0, 0, Math.PI / 2] }, 16);
  for (let i = -6; i <= 6; i += 1.5) for (const s of [-5.4, 5.4]) b.box('yellow', [0.07, 1.1, 0.07], { at: [i, 3.8, s] });
  for (const s of [-5.4, 5.4]) b.box('yellow', [13.6, 0.08, 0.08], { at: [0, 4.35, s] });

  // Decks
  b.box('grey', [18.6, 0.8, 18.6], { at: [0, 7.6, 0] }).box('yellow', [20.4, 1, 20.4], { at: [0, 10.2, 0] }).box('dark', [20.6, 0.22, 20.6], { at: [0, 10.75, 0] });
  for (let i = -8; i <= 8; i += 4) for (const s of [-1, 1]) b.box('grey', [0.4, 2, 0.4], { at: [i, 9, s * 8.6] }).box('grey', [0.4, 2, 0.4], { at: [s * 8.6, 9, i] });
  b.box('white', [5, 1.9, 6], { at: [5.4, 9, 4] }).box('rust', [6, 1.8, 3.4], { at: [-4, 9, 5.6] }).box('red', [3.2, 1.7, 5], { at: [-6, 9, -4.6] });
  for (let i = -10; i <= 10; i += 2) for (const s of [-10.1, 10.1]) b.box('yellow', [0.08, 1.2, 0.08], { at: [i, 11.4, s] }).box('yellow', [0.08, 1.2, 0.08], { at: [s, 11.4, i] });
  for (const s of [-10.1, 10.1]) for (const y of [11.4, 12]) b.box('yellow', [20.2, 0.08, 0.08], { at: [0, y, s] }).box('yellow', [0.08, 0.08, 20.2], { at: [s, y, 0] });

  // Living quarters with a helicopter deck
  for (let i = 0; i < 3; i++) {
    b.box('white', [6.4, 2.6, 7.4], { at: [-6, 12.2 + i * 2.65, 5.6] });
    b.box('glass', [6.5, 0.7, 6], { at: [-6, 12.5 + i * 2.65, 5.6] }).box('glass', [5, 0.7, 7.5], { at: [-6, 12.5 + i * 2.65, 5.6] });
  }
  b.tube('dark', 5.4, 0.35, { at: [-8, 19.6, 7.4] }, 8).tube('grey', 5.6, 0.16, { at: [-8, 19.4, 7.4] }, 8);
  b.add('yellow', new THREE.RingGeometry(3, 3.35, 28), { at: [-8, 19.8, 7.4], turn: [-Math.PI / 2, 0, 0] });
  b.box('white', [0.4, 0.05, 2.6], { at: [-8.8, 19.8, 7.4] }).box('white', [0.4, 0.05, 2.6], { at: [-7.2, 19.8, 7.4] }).box('white', [1.6, 0.05, 0.4], { at: [-8, 19.8, 7.4] });

  // Drilling tower
  const wide = (y: number) => 2.9 - ((y - 11) / 21) * 1.9;
  for (let i = 0; i < 7; i++) {
    const y0 = 11 + i * 3, y1 = y0 + 3, r0 = wide(y0), r1 = wide(y1), paintOf = i % 2 ? 'white' : 'red';
    for (const [k, [x, z]] of corner.entries()) {
      const [nx, nz] = corner[(k + 1) % 4]!, c = [3.4, -2.6] as const;
      b.strut(paintOf, [c[0] + x * r0, y0, c[1] + z * r0], [c[0] + x * r1, y1, c[1] + z * r1], 0.17, 6);
      b.strut(paintOf, [c[0] + x * r0, y0, c[1] + z * r0], [c[0] + nx * r1, y1, c[1] + nz * r1], 0.09, 5);
      b.strut(paintOf, [c[0] + x * r1, y1, c[1] + z * r1], [c[0] + nx * r1, y1, c[1] + nz * r1], 0.09, 5);
    }
  }
  b.box('dark', [2.6, 1, 2.6], { at: [3.4, 32.4, -2.6] }).tube('grey', 0.22, 20, { at: [3.4, 21, -2.6] }, 8);
  // Crane
  b.tube('yellow', 0.9, 6, { at: [8, 13.6, 8] }, 14).box('yellow', [2.2, 2, 2.6], { at: [8, 17.4, 8] }).box('glass', [1.2, 0.9, 0.2], { at: [8, 17.6, 9.32] });
  b.strut('yellow', [8, 17.8, 8.4], [15.5, 25, 13], 0.24, 6).strut('dark', [15.5, 25, 13], [15.5, 14, 13], 0.05, 4).strut('dark', [8, 19.8, 7.6], [15.5, 25, 13], 0.05, 4);
  // Flare boom, burning day and night
  for (const s of [-0.7, 0.7]) b.strut('red', [-9.5, 11.6, -8 + s], [-19, 20.4, -13 + s * 0.4], 0.14, 6);
  b.strut('red', [-9.5, 13.4, -8], [-19, 20.8, -13], 0.14, 6).tube('dark', 0.3, 2, { at: [-19, 21.3, -13] }, 10);
  b.add('flame', new THREE.ConeGeometry(0.55, 2.6, 10), { at: [-19, 23.4, -13] }, true);
  // Tanks, lamps
  for (const x of [-1.4, 1.2]) b.tube('white', 1.1, 3.4, { at: [x, 12.6, 8] }, 18);
  for (const [x, y, z] of [[10.2, 11.2, 0], [-10.2, 11.2, -4], [0, 11.2, 10.2], [3, 11.2, -10.2], [-10, 7.2, 8], [9.2, 7.2, -9], [-6, 16, 9.5], [8.6, 7.2, 8.8]] as const) b.box('lamp', [0.42, 0.42, 0.42], { at: [x, y, z] });
  for (const [x, y, z] of [[3.4, 33.4, -2.6], [10.2, 12.6, 10.2], [-10.2, 12.6, -10.2], [10.2, 12.6, -10.2], [15.5, 25.4, 13], [-8, 20.2, 12.6]] as const) b.add('alarm', new THREE.SphereGeometry(0.24, 10, 8), { at: [x, y, z] }, true);
  const model = b.build(paint);
  return { model, alarm: paint.alarm };
}

/** Stands, sounds its alarm, then tips over. Its deck and tower stay above the water as a wreck. */
export function makeRig(o: ObstacleConfig & { rot: number }): PieceView {
  const { model, alarm } = rigModel();
  const object = new THREE.Group();
  object.add(model);
  model.rotation.y = o.rot;
  const lean = seededRandom(Math.abs(Math.round(o.x)))() * 6.283, axis = new THREE.Vector3(Math.cos(lean), 0, Math.sin(lean));
  let t = 0;
  return {
    object, ease: 0, y: 0,
    update(p: Piece, dt: number, time: number) {
      alarm.emissiveIntensity = p.state === 'fuse' ? (time * 6) % 1 < 0.5 ? 30 : 0.5 : Math.sin(time * 2.2) > 0.4 ? 5 : 0.6;
      if (p.state !== 'broken') { t = 0; object.visible = true; object.quaternion.identity(); object.position.y = 0; return; }
      t += dt;
      const k = Math.min(1, t / 3), down = Math.min(1, Math.max(0, t - 0.35) / 2.7);
      // It hits the seabed, rocks back a little and lies still.
      const rock = t > 3 ? Math.sin((t - 3) * 5) * 0.045 * Math.exp(-(t - 3) * 1.6) : 0;
      object.quaternion.setFromAxisAngle(axis, k * k * 0.5 + rock);
      object.position.y = -down * down * 9;
      alarm.emissiveIntensity = t < 3 ? alarm.emissiveIntensity : 0;
    },
  };
}

/** A raft with two fuel tanks. */
export function makeBarge(): PieceView {
  const b = new Builder<OilMaterial>(3), paint = paints(0);
  b.box('rust', [5.2, 1.1, 5.2], { at: [0, 0.1, 0] }).box('dark', [5.4, 0.18, 5.4], { at: [0, 0.68, 0] });
  for (const s of [-1.25, 1.25]) {
    b.tube('red', 1.12, 4.2, { at: [s, 1.85, 0], turn: [Math.PI / 2, 0, 0] }, 20);
    for (const z of [-1.3, 1.3]) b.tube('white', 1.15, 0.34, { at: [s, 1.85, z], turn: [Math.PI / 2, 0, 0] }, 20);
    b.box('dark', [0.5, 0.35, 0.5], { at: [s, 3, 0] });
  }
  for (const x of [-2.5, 2.5]) for (const z of [-2.5, 2.5]) b.box('yellow', [0.14, 1.2, 0.14], { at: [x, 1.3, z] });
  b.tube('dark', 0.07, 2.2, { at: [0, 3.2, 0] }, 6).add('alarm', new THREE.SphereGeometry(0.24, 10, 8), { at: [0, 4.4, 0] }, true);
  const object = b.build(paint);
  object.traverse((m) => { m.castShadow = false; });
  let up = 0;
  return {
    object, ease: 1, y: -0.1,
    update(p: Piece, dt: number, time: number) {
      paint.alarm.emissiveIntensity = Math.sin(time * 4) > 0.2 ? 9 : 0.8;
      // A new one comes up out of the water.
      up = p.state === 'broken' ? 0 : Math.min(1, up + dt * 0.9);
      object.visible = up > 0;
      this.y = -0.1 - (1 - up) ** 2 * 4;
    },
  };
}

/** Storage tanks on the islands. */
export function makeTanks(map: MapConfig): THREE.Group {
  const g = new THREE.Group();
  for (const isle of map.islands) {
    if (isle.top < 0) continue;
    const b = new Builder<keyof ReturnType<typeof stoneMaterials>>(5);
    const big = Math.min(isle.rx, isle.rz), c = Math.cos(isle.rot), s = Math.sin(isle.rot);
    const spots: [number, number, number][] = isle.rz > 34 ? [[-7, -27, 5], [7, -21, 4.4], [-9, -12, 4.4], [9, -6, 4.8], [-9, 11, 5], [7, 14, 4.4], [-1, 27, 5.2]] : big > 20 ? [[-10, -6, 5.2], [3, -9, 4.4], [-3, 7, 5.6], [12, 5, 4]] : big > 12 ? [[-6, 0, 4], [5, 2, 3.6]] : [[-10, 0, 2.8], [0, 0.4, 3.2], [10, 0, 2.6]];
    for (const [lx, lz, r] of spots) {
      const x = lx * c + lz * s, z = -lx * s + lz * c, y = groundHeight(map, isle.x + x, isle.z + z) - 1, h = r * 1.25;
      b.tube('stone', r + 0.7, 1.8, { at: [x, y, z] }, 32).tube('white', r, h, { at: [x, y + h / 2 + 0.6, z] }, 36);
      b.tube('white', r, 0.7, { at: [x, y + h + 0.95, z] }, 36, r * 0.25).tube('red', r + 0.04, 0.5, { at: [x, y + h * 0.72, z] }, 36);
      b.add('steel', new THREE.TorusGeometry(r, 0.06, 5, 40), { at: [x, y + h + 1.3, z], turn: [Math.PI / 2, 0, 0] }, true);
      // Stairs up the side
      for (let i = 0; i < 14; i++) { const a = i * 0.13 + lx; b.box('steel', [0.9, 0.1, 0.4], { at: [x + Math.sin(a) * (r + 0.4), y + 0.9 + (i / 14) * h, z + Math.cos(a) * (r + 0.4)], turn: [0, a, 0] }); }
      b.box('lamp', [0.35, 0.35, 0.35], { at: [x, y + h + 1.7, z] });
    }
    for (let i = 1; i < spots.length; i++) {
      const at = ([lx, lz]: [number, number, number]): [number, number, number] => { const x = lx * c + lz * s, z = -lx * s + lz * c; return [x, groundHeight(map, isle.x + x, isle.z + z) + 0.8, z]; };
      b.strut('steel', at(spots[i - 1]!), at(spots[i]!), 0.28, 10);
    }
    const part = b.build(stoneMaterials());
    part.position.set(isle.x, 0, isle.z);
    g.add(part);
  }
  return g;
}

/** Pipes and a walkway high over the canal, from one island to the other. Every boat passes below. */
export function makeBridge(map: MapConfig): THREE.Group {
  const [a, b] = ['tanksW', 'tanksE'].map((id) => map.islands.find((i) => i.id === id)!) as [MapConfig['islands'][number], MapConfig['islands'][number]];
  const dx = b.x - a.x, dz = b.z - a.z, gap = Math.hypot(dx, dz), turn = Math.atan2(dx, dz), half = gap / 2 - 17, y = 15;
  const m = new Builder<OilMaterial>(4);
  for (const s of [-1, 1]) {
    // A tower on each shore
    for (const x of [-1.9, 1.9]) for (const z of [-1.9, 1.9]) m.strut('yellow', [x * 1.35, -4, s * half + z * 1.35], [x, y + 3, s * half + z], 0.3, 8);
    for (let h = 2; h < y; h += 4) for (const x of [-2.2, 2.2]) m.strut('yellow', [x, h, s * half - 2], [x, h + 4, s * half + 2], 0.12, 5).strut('yellow', [x, h, s * half + 2], [x, h + 4, s * half - 2], 0.12, 5);
    // Pipes come down to the tanks.
    for (const x of [-1.1, 0, 1.1]) m.strut('white', [x, y + 0.9, s * half], [x * 2, 3, s * (half + 9)], 0.34, 10);
    m.add('alarm', new THREE.SphereGeometry(0.3, 10, 8), { at: [0, y + 4.6, s * half] }, true).box('lamp', [0.5, 0.4, 0.5], { at: [0, y - 0.7, s * (half - 2.5)] });
  }
  for (const x of [-1.9, 1.9]) for (const h of [y, y + 2.8]) m.box('yellow', [0.24, 0.24, half * 2], { at: [x, h, 0] });
  const n = Math.round((half * 2) / 3.4), step = (half * 2) / n;
  for (let i = 0; i < n; i++) {
    const z0 = -half + i * step, z1 = z0 + step, up = i % 2;
    for (const x of [-1.9, 1.9]) m.strut('yellow', [x, up ? y + 2.8 : y, z0], [x, up ? y : y + 2.8, z1], 0.1, 5);
    m.box('yellow', [3.8, 0.16, 0.16], { at: [0, y, z0] });
  }
  for (const x of [-1.1, 0, 1.1]) m.tube(x ? 'white' : 'red', 0.42, half * 2, { at: [x, y + 0.7, 0], turn: [Math.PI / 2, 0, 0] }, 14);
  m.box('dark', [3.4, 0.1, half * 2], { at: [0, y + 0.12, 0] });
  const g = m.build(paints(1.4));
  g.position.set((a.x + b.x) / 2, 0, (a.z + b.z) / 2);
  g.rotation.y = turn;
  return g;
}
