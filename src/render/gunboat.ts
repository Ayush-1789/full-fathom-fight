import * as THREE from 'three';
import type { BoatType } from '../core/types';
import { readLook } from '../data/looks';
import { paintHull } from './livery';
import { glow, texture } from './materials';
import { Builder, frustum, join, loft } from './shapes';

export interface Gunboat { model: THREE.Group; jets: THREE.MeshStandardMaterial   /** Painted parts, which burn black as the boat takes damage. */
  paint: THREE.MeshStandardMaterial[];
}

/** Materials that look the same on every boat. */
let common: ReturnType<typeof makeCommon> | null = null;
function makeCommon() {
  return {
    dark: new THREE.MeshStandardMaterial({ color: '#15181c', metalness: 0.5, roughness: 0.55 }),
    deck: new THREE.MeshStandardMaterial({ color: '#23272c', metalness: 0.1, roughness: 0.95, normalMap: texture('metal_plate_nor', false), normalScale: new THREE.Vector2(0.5, 0.5) }),
    glass: new THREE.MeshStandardMaterial({ color: '#05080c', metalness: 0.9, roughness: 0.06, envMapIntensity: 1.6 }),
    steel: new THREE.MeshStandardMaterial({ color: '#5d656c', metalness: 0.9, roughness: 0.4 }),
    white2: new THREE.MeshStandardMaterial({ color: '#c9c5ba', roughness: 0.5 }),
    white: glow('#fff0d0', 5),
    red: glow('#ff1d1d', 5),
    green: glow('#1dff5a', 4),
  };
}

type Paint = 'hull' | 'dark' | 'deck' | 'glass' | 'accent' | 'steel' | 'jet' | 'white' | 'white2' | 'deck2' | 'red' | 'green';
type Parts = Builder<Paint>;

/** Size against the balanced boat. Collisions are the same for all three. */
const SIZE: Record<BoatType, readonly [number, number, number]> = { light: [0.84, 0.88, 0.97], balanced: [1, 1, 1], heavy: [1.17, 1.1, 1.05] };

/** Balanced: closed cabin, radar mast, single deck gun and torpedo tubes. */
function armedCabin(b: Parts): void {
  // Cabin
  b.add('hull', frustum({ x: 0.84, z0: -1.75, z1: 1.55, y: 0.8 }, { x: 0.76, z0: -1.6, z1: 1.05, y: 1.36 }));
  b.add('glass', frustum({ x: 0.75, z0: -1.58, z1: 1.02, y: 1.36 }, { x: 0.58, z0: -1.25, z1: 0.38, y: 1.8 }));
  b.add('hull', frustum({ x: 0.64, z0: -1.4, z1: 0.52, y: 1.79 }, { x: 0.54, z0: -1.2, z1: 0.3, y: 1.93 }));
  for (const side of [-1, 1]) {
    for (const [z, lean] of [[-0.55, 0], [0.25, 0]] as const) b.box('hull', [0.05, 0.5, 0.13], { at: [side * 0.675, 1.58, z], turn: [lean, 0, side * 0.37] });
    b.box('hull', [0.09, 0.8, 0.09], { at: [side * 0.665, 1.59, 0.72], turn: [-0.95, 0, side * 0.3] });
    b.box('hull', [0.1, 0.5, 0.3], { at: [side * 0.66, 1.57, -1.42], turn: [0.55, 0, side * 0.36] });
  }
  b.box('hull', [0.05, 0.78, 0.06], { at: [0, 1.6, 0.72], turn: [-0.95, 0, 0] });

  // Radar mast
  for (const side of [-1, 1]) b.box('dark', [0.07, 1.05, 0.12], { at: [side * 0.42, 2.12, -1.4], turn: [-0.25, 0, side * 0.2] });
  b.box('dark', [0.86, 0.07, 0.24], { at: [0, 2.6, -1.52] });
  b.box('steel', [0.95, 0.12, 0.1], { at: [0, 2.77, -1.52], turn: [0, 0.5, 0] });
  b.tube('dark', 0.05, 0.14, { at: [0, 2.68, -1.52] }, 8);
  b.tube('dark', 0.011, 1.5, { at: [0.36, 3.3, -1.58], turn: [-0.08, 0, 0] }, 5);
  b.tube('dark', 0.011, 1.15, { at: [-0.36, 3.15, -1.58], turn: [-0.08, 0, 0] }, 5);
  b.box('white', [0.1, 0.05, 0.05], { at: [0, 2.68, -1.38] });
  b.box('red', [0.05, 0.06, 0.14], { at: [0.68, 1.86, -0.2] });
  b.box('green', [0.05, 0.06, 0.14], { at: [-0.68, 1.86, -0.2] });
  for (const x of [-0.22, 0.22]) b.tube('white', 0.07, 0.05, { at: [x, 2.01, 0.3], turn: [Math.PI / 2, 0, 0] }, 10);
  b.box('dark', [0.62, 0.17, 0.12], { at: [0, 2, 0.23] });

  // Deck gun
  b.tube('dark', 0.42, 0.12, { at: [0, 1.17, 2.15], turn: [0.07, 0, 0] }, 20);
  b.add('hull', frustum({ x: 0.34, z0: -0.42, z1: 0.36, y: 0 }, { x: 0.2, z0: -0.3, z1: 0.1, y: 0.4 }), { at: [0, 1.2, 2.1] });
  b.tube('steel', 0.065, 1.35, { at: [0, 1.44, 2.95], turn: [Math.PI / 2 - 0.05, 0, 0] }, 12, 0.055);
  b.tube('dark', 0.095, 0.26, { at: [0, 1.475, 3.62], turn: [Math.PI / 2 - 0.05, 0, 0] }, 12);
  b.tube('dark', 0.1, 0.34, { at: [0, 1.41, 2.45], turn: [Math.PI / 2 - 0.05, 0, 0] }, 12);

  // Rear deck: vented engine hatch, rafts, lockers and a tow frame
  b.add('hull', frustum({ x: 0.5, z0: -0.72, z1: 0.6, y: 0 }, { x: 0.42, z0: -0.6, z1: 0.55, y: 0.3 }), { at: [0, 0.82, -2.45] });
  for (let i = 0; i < 6; i++) b.box('dark', [0.62, 0.05, 0.09], { at: [0, 1.13, -2.92 + i * 0.17], turn: [0.5, 0, 0] });
  for (const side of [-1, 1]) {
    b.tube('white2', 0.17, 0.72, { at: [side * 0.84, 1.06, -2.25], turn: [Math.PI / 2, 0, 0] }, 14);
    for (const z of [-2.48, -2.02]) b.tube('dark', 0.178, 0.05, { at: [side * 0.84, 1.06, z], turn: [Math.PI / 2, 0, 0] }, 14);
    b.box('dark', [0.09, 0.62, 0.09], { at: [side * 0.98, 1.1, -3.55], turn: [0.12, 0, side * -0.05] });
    b.box('accent', [0.3, 0.1, 0.05], { at: [side * 0.98, 0.56, -3.755] });
    b.box('red', [0.16, 0.05, 0.04], { at: [side * 0.98, 1.43, -3.56] });
    for (let i = 0; i < 4; i++) b.box('dark', [0.44, 0.035, 0.07], { at: [side * 0.62, 1.19, -3.38 + i * 0.13] });
  }
  b.box('dark', [2.05, 0.08, 0.1], { at: [0, 1.4, -3.52] });
  b.box('deck2', [0.72, 0.012, 1.3], { at: [0, 1.945, -0.45] });
  b.box('deck2', [1.5, 0.012, 0.42], { at: [0, 1.075, 1.75], turn: [-0.085, 0, 0] });
  // Hatch, ladder rungs and cleats
  b.tube('dark', 0.24, 0.05, { at: [0, 1.95, -0.85] }, 18);
}

/** Navigation lights on a mast or arch. */
function lights(b: Parts, x: number, y: number, z: number): void {
  b.box('red', [0.05, 0.06, 0.14], { at: [x, y, z] }).box('green', [0.05, 0.06, 0.14], { at: [-x, y, z] });
}

/** Light: a low open cockpit behind a raked windscreen, a big engine cover and a tail arch. */
function openCockpit(b: Parts): void {
  // Long nose with an air scoop and racing stripes
  b.add('hull', frustum({ x: 0.72, z0: -0.2, z1: 2.1, y: 0.9 }, { x: 0.5, z0: 0.1, z1: 1.5, y: 1.2 }));
  for (const side of [-1, 1]) b.box('deck2', [0.16, 0.014, 1.35], { at: [side * 0.24, 1.215, 0.8] });
  b.add('dark', frustum({ x: 0.2, z0: -0.34, z1: 0.3, y: 0 }, { x: 0.15, z0: -0.3, z1: 0.12, y: 0.14 }), { at: [0, 1.2, 0.42] });
  // Windscreen, dashboard, two seats
  for (const [x, turn] of [[0, 0], [-0.62, 0.62], [0.62, -0.62]] as const) b.box('glass', [x ? 0.46 : 0.9, 0.36, 0.035], { at: [x, 1.34, x ? -0.12 : 0.04], turn: [-0.72, turn, 0] }).box('hull', [x ? 0.48 : 0.92, 0.05, 0.06], { at: [x * 0.97, 1.475, x ? -0.2 : -0.08], turn: [-0.72, turn, 0] });
  b.box('dark', [1.3, 0.16, 0.3], { at: [0, 1.18, -0.26] });
  b.box('dark', [1.36, 0.05, 1.7], { at: [0, 0.9, -1.05] });
  for (const side of [-1, 1]) {
    b.box('hull', [0.1, 0.42, 1.9], { at: [side * 0.78, 1.06, -0.98], turn: [0, 0, side * 0.12] });
    b.box('dark', [0.42, 0.14, 0.44], { at: [side * 0.34, 1.06, -1] }).box('dark', [0.42, 0.56, 0.12], { at: [side * 0.34, 1.32, -1.26], turn: [0.16, 0, 0] });
    b.box('accent', [0.44, 0.07, 0.13], { at: [side * 0.34, 1.62, -1.31], turn: [0.16, 0, 0] });
    // Tail arch with a wing
    b.box('hull', [0.09, 1.15, 0.34], { at: [side * 0.86, 1.36, -2.5], turn: [-0.42, 0, side * 0.1] });
    b.tube('dark', 0.17, 1.6, { at: [side * 0.5, 1.02, -2.7], turn: [Math.PI / 2, 0, 0] }, 14, 0.13);
    b.tube('steel', 0.13, 0.16, { at: [side * 0.5, 1.02, -3.56], turn: [Math.PI / 2, 0, 0] }, 14);
    for (const z of [-2.2, -2.6, -3]) b.tube('steel', 0.182, 0.04, { at: [side * 0.5, 1.02, z], turn: [Math.PI / 2, 0, 0] }, 14);
  }
  b.box('hull', [1.86, 0.07, 0.46], { at: [0, 1.92, -2.78], turn: [0.08, 0, 0] }).box('accent', [1.86, 0.075, 0.07], { at: [0, 1.95, -3], turn: [0.08, 0, 0] });
  b.add('hull', frustum({ x: 0.26, z0: -0.85, z1: 0.6, y: 0 }, { x: 0.18, z0: -0.7, z1: 0.4, y: 0.4 }), { at: [0, 0.86, -2.5] });
  b.tube('dark', 0.011, 1.3, { at: [0.7, 2.55, -2.8], turn: [-0.16, 0, 0] }, 5);
  b.tube('dark', 0.1, 0.1, { at: [0, 2.01, -2.76] }, 14);
  lights(b, 0.95, 1.84, -2.7);
  for (const x of [-0.42, 0.42]) b.tube('white', 0.06, 0.05, { at: [x, 1.16, 1.72], turn: [Math.PI / 2, 0, 0] }, 10);
  // Slim automatic gun on a low ring
  b.tube('dark', 0.3, 0.1, { at: [0, 1.17, 2.35], turn: [0.07, 0, 0] }, 18);
  b.box('hull', [0.34, 0.26, 0.5], { at: [0, 1.34, 2.32] });
  b.tube('steel', 0.045, 1.35, { at: [0, 1.4, 3.05], turn: [Math.PI / 2 - 0.05, 0, 0] }, 10);
  for (let i = 0; i < 4; i++) b.tube('dark', 0.068, 0.05, { at: [0, 1.4 + i * 0.006, 2.7 + i * 0.13], turn: [Math.PI / 2 - 0.05, 0, 0] }, 10);
  b.tube('dark', 0.07, 0.2, { at: [0, 1.44, 3.66], turn: [Math.PI / 2 - 0.05, 0, 0] }, 10);
}

/** Heavy: a tall wheelhouse far back, a twin turret, a ram on the bow and armour skirts. */
function fortress(b: Parts): void {
  // Ram: a steel wedge around the bow
  b.add('steel', frustum({ x: 0.34, z0: -0.7, z1: 0.42, y: 0 }, { x: 0.42, z0: -0.75, z1: 0.12, y: 0.62 }), { at: [0, 0.34, 3.78] });
  for (const side of [-1, 1]) {
    b.box('steel', [0.12, 0.5, 1.5], { at: [side * 0.62, 0.72, 3.02], turn: [-0.1, side * -0.42, side * 0.3] });
    // Bolted armour plates along the sides
    for (const [z, y] of [[-2.7, 0.55], [-1.45, 0.58], [-0.2, 0.62], [1.05, 0.7]] as const) {
      b.box('hull', [0.1, 0.62, 1.12], { at: [side * 1.4, y, z], turn: [-0.04, 0, side * 0.12] });
      for (const [dy, dz] of [[0.2, 0.42], [0.2, -0.42], [-0.2, 0.42], [-0.2, -0.42]] as const) b.box('dark', [0.13, 0.06, 0.06], { at: [side * 1.405, y + dy, z + dz], turn: [0, 0, side * 0.12] });
    }
    b.box('accent', [0.115, 0.1, 4.9], { at: [side * 1.415, 0.9, -0.8], turn: [-0.04, 0, side * 0.12] });
    // Funnels and depth racks beside the wheelhouse
    b.tube('dark', 0.2, 1.1, { at: [side * 0.86, 1.45, -2.75], turn: [-0.16, 0, 0] }, 14, 0.16);
    b.tube('accent', 0.205, 0.12, { at: [side * 0.86, 1.72, -2.79], turn: [-0.16, 0, 0] }, 14, 0.195);
    for (const z of [-3.2, -2.88]) b.tube('steel', 0.15, 0.5, { at: [side * 0.86, 0.98, z - 0.05], turn: [0, 0, Math.PI / 2] }, 12);
  }
  // Wheelhouse: two armoured blocks with slit windows
  b.add('hull', frustum({ x: 0.98, z0: -2.5, z1: 0.35, y: 0.8 }, { x: 0.86, z0: -2.35, z1: 0.05, y: 1.62 }));
  b.add('glass', frustum({ x: 0.82, z0: -2, z1: -0.12, y: 1.62 }, { x: 0.8, z0: -1.95, z1: -0.24, y: 1.86 }));
  b.add('hull', frustum({ x: 0.92, z0: -2.12, z1: -0.02, y: 1.85 }, { x: 0.72, z0: -1.9, z1: -0.4, y: 2.16 }));
  for (const x of [-0.45, 0, 0.45]) b.box('hull', [0.07, 0.3, 0.07], { at: [x, 1.74, -0.17], turn: [-0.4, 0, 0] });
  for (const side of [-1, 1]) for (const z of [-1.6, -0.9]) b.box('hull', [0.05, 0.28, 0.12], { at: [side * 0.815, 1.74, z] });
  b.box('deck2', [0.9, 0.014, 0.95], { at: [0, 2.168, -1.12] });
  for (const side of [-1, 1]) b.box('hull', [0.05, 0.22, 1.5], { at: [side * 0.7, 2.26, -1.2] });
  // Lattice mast with a searchlight and two radars
  for (const side of [-1, 1]) for (const z of [-1.95, -1.6]) b.box('dark', [0.06, 1.15, 0.06], { at: [side * 0.2, 2.66, z], turn: [0, 0, side * 0.09] });
  for (const y of [2.45, 2.8, 3.1]) b.box('dark', [0.42, 0.045, 0.42], { at: [0, y, -1.77] });
  b.box('steel', [1.25, 0.13, 0.1], { at: [0, 3.32, -1.77], turn: [0, -0.4, 0] }).box('steel', [0.6, 0.3, 0.07], { at: [0, 2.62, -1.5] });
  for (const side of [-1, 1]) b.tube('dark', 0.012, 1.5, { at: [side * 0.6, 2.95, -2.15], turn: [-0.08, 0, 0] }, 5);
  b.tube('white', 0.13, 0.08, { at: [0.45, 2.34, -0.42], turn: [Math.PI / 2, 0, 0] }, 14).tube('dark', 0.16, 0.2, { at: [0.45, 2.34, -0.54], turn: [Math.PI / 2, 0, 0] }, 14);
  lights(b, 0.9, 1.98, -0.9);
  // Twin turret
  b.tube('dark', 0.6, 0.14, { at: [0, 1.12, 1.55], turn: [0.07, 0, 0] }, 24);
  b.add('hull', frustum({ x: 0.56, z0: -0.62, z1: 0.58, y: 0 }, { x: 0.38, z0: -0.5, z1: 0.14, y: 0.54 }), { at: [0, 1.16, 1.5] });
  b.box('accent', [0.5, 0.05, 0.3], { at: [0, 1.715, 1.32] });
  for (const side of [-1, 1]) {
    b.tube('steel', 0.085, 1.7, { at: [side * 0.19, 1.45, 2.75], turn: [Math.PI / 2 - 0.05, 0, 0] }, 12, 0.07);
    b.tube('dark', 0.13, 0.5, { at: [side * 0.19, 1.41, 2.2], turn: [Math.PI / 2 - 0.05, 0, 0] }, 12);
    b.tube('dark', 0.115, 0.28, { at: [side * 0.19, 1.49, 3.55], turn: [Math.PI / 2 - 0.05, 0, 0] }, 12);
  }
  // Rear deck: engine vents
  for (let i = 0; i < 5; i++) b.box('dark', [0.95, 0.06, 0.1], { at: [0, 0.95, -3.4 + i * 0.18], turn: [0.5, 0, 0] });
}

/** A fast attack boat, about 7.8 m long, facing +z. Modelled in code, with a different top for each type. */
export function makeGunboat(accent: string, own: boolean, type: BoatType, look = ''): Gunboat {
  const b: Parts = new Builder<Paint>(2.4);

  const { hull, deck } = loft([
    { z: -3.75, points: [[0, -0.42], [1.02, -0.26], [1.3, 0.18], [1.2, 0.74]] },
    { z: -1.6, points: [[0, -0.55], [1.12, -0.32], [1.42, 0.2], [1.3, 0.82]] },
    { z: 0.9, points: [[0, -0.55], [1.04, -0.2], [1.36, 0.32], [1.22, 0.96]] },
    { z: 2.5, points: [[0, -0.4], [0.66, 0.06], [0.98, 0.52], [0.88, 1.12]] },
    { z: 3.5, points: [[0, -0.04], [0.26, 0.36], [0.44, 0.74], [0.42, 1.24]] },
    { z: 4.05, points: [[0, 0.62], [0.03, 0.8], [0.05, 1], [0.05, 1.3]] },
  ]);
  b.add('hull', hull).add('deck', deck);

  // Rub rail along the hull's widest line, in the player's colour
  const rail: [number, number, number][] = [[1.32, 0.2, -3.75], [1.44, 0.22, -1.6], [1.38, 0.34, 0.9], [1, 0.54, 2.5], [0.46, 0.76, 3.5]];
  for (const side of [-1, 1]) {
    for (let i = 0; i < rail.length - 1; i++) {
      const p = new THREE.Vector3(...rail[i]!), q = new THREE.Vector3(...rail[i + 1]!);
      p.x *= side; q.x *= side;
      const d = q.clone().sub(p), m = p.clone().add(q).multiplyScalar(0.5);
      b.box(i === 1 || i === 2 ? 'accent' : 'dark', [0.09, 0.13, d.length() + 0.04], { at: [m.x, m.y, m.z], turn: [-Math.asin(d.y / d.length()), Math.atan2(d.x, d.z), 0] });
    }
    // Low armour along the deck edge
    b.box('hull', [0.07, 0.2, 2.3], { at: [side * 1.2, 0.93, -2.55], turn: [-0.03, side * 0.045, side * 0.18] });
    b.box('hull', [0.07, 0.2, 2.4], { at: [side * 1.2, 1.04, -0.3], turn: [-0.05, -side * 0.03, side * 0.18] });
    // Torpedo tubes
    if (type === 'balanced') {
    b.tube('dark', 0.19, 2.3, { at: [side * 0.98, 1.16, -0.75], turn: [Math.PI / 2 - 0.05, 0, 0] }, 14);
    b.tube('steel', 0.21, 0.12, { at: [side * 0.98, 1.21, 0.36], turn: [Math.PI / 2 - 0.05, 0, 0] }, 14);
    b.tube('steel', 0.21, 0.1, { at: [side * 0.98, 1.13, -1.5], turn: [Math.PI / 2 - 0.05, 0, 0] }, 14);
    b.tube('accent', 0.13, 0.1, { at: [side * 0.98, 1.215, 0.41], turn: [Math.PI / 2 - 0.05, 0, 0] }, 12, 0.05);
    }
    // Waterjets
    b.add('dark', frustum({ x: 0.34, z0: -0.5, z1: 0.45, y: 0 }, { x: 0.26, z0: -0.34, z1: 0.4, y: 0.42 }), { at: [side * 0.62, 0.76, -3.15] });
    b.tube('steel', 0.27, 0.36, { at: [side * 0.62, 0.3, -3.86], turn: [Math.PI / 2, 0, 0] }, 16, 0.24);
    b.tube('jet', 0.19, 0.03, { at: [side * 0.62, 0.3, -4.05], turn: [Math.PI / 2, 0, 0] }, 16);
    // Bow handrail
    b.tube('steel', 0.02, 1.5, { at: [side * 0.72, 1.42, 2.65], turn: [Math.PI / 2 - 0.09, 0, side * -0.38] }, 6);
    for (const z of [2, 2.65, 3.3]) b.tube('steel', 0.016, 0.34, { at: [side * (0.96 - (z - 2) * 0.38), 1.24 + (z - 2) * 0.07, z] }, 5);
  }

  ({ light: openCockpit, balanced: armedCabin, heavy: fortress })[type](b);
  b.box('dark', [2.3, 0.1, 0.18], { at: [0, 0.76, -3.74] });
  for (const side of [-1, 1]) for (const z of [-2.9, 1.5]) b.box('steel', [0.06, 0.07, 0.24], { at: [side * 1.08, z > 0 ? 1.06 : 0.84, z] });

  const jets = glow('#ff7a2a', 1);
  common ??= makeCommon();
  // The player's boat is navy grey. Enemies mix in a dark shade of their own colour.
  const tone = new THREE.Color(accent).getHSL({ h: 0, s: 0, l: 0 });
  const paint = own ? new THREE.Color('#59666f')
    : new THREE.Color('#3f4a53').lerp(new THREE.Color().setHSL(tone.h, tone.s * 0.72, 0.13 + tone.l * 0.17), 0.62);
  const skin = {
    hull: new THREE.MeshStandardMaterial({
      color: paint, metalness: 0.15, roughness: 0.6, map: texture('painted_steel_diff', true),
      normalMap: texture('painted_steel_nor', false), normalScale: new THREE.Vector2(0.6, 0.6),
    }),
    accent: new THREE.MeshStandardMaterial({ color: accent, metalness: 0.1, roughness: 0.45, emissive: accent, emissiveIntensity: 0.3 }),
    deck2: new THREE.MeshStandardMaterial({ color: accent, roughness: 0.7 }),
  };
  paintHull(skin.hull, readLook(look), own ? null : accent);
  const model = b.build({ ...common, ...skin, jet: jets });
  join(model, ['dark', 'glass', 'steel', 'white', 'white2', 'red', 'green']);
  model.scale.set(...SIZE[type]);
  return { model, jets, paint: ['hull', 'accent', 'deck2'].map((k) => skin[k as 'hull' | 'accent' | 'deck2']) };
}
