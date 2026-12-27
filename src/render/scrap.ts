import * as THREE from 'three';
import type { Piece } from '../core/scenery';
import type { ObstacleConfig } from '../core/types';
import type { PieceView } from './bay';
import { stoneMaterials } from './buildings';
import { outdoor, scanned } from './materials';
import { Builder } from './shapes';

type Box = Extract<ObstacleConfig, { kind: 'box' }>;
type Stone = keyof ReturnType<typeof stoneMaterials>;

/** Metres of pier around each row of legs, from the end of the half to the next cut. */
const CUTS = [-10.5, -6.5, -0.9, 4.7, 10.5];
const LEGS = [-9.3, -3.7, 1.9, 7.5];

function pierPart(b: Builder<Stone>, i: number, o: Box, loaded: boolean): void {
  const from = CUTS[i]!, to = CUTS[i + 1]!, mid = (from + to) / 2, long = to - from, wide = o.hz * 2;
  b.box('stone', [long, 0.9, wide], { at: [mid, 3.1, 0] });
  for (const s of [-1, 1]) {
    b.box('stone', [long, 0.5, 0.5], { at: [mid, 3.75, s * (wide / 2 - 0.25)] });
    b.tube('steel', 0.42, 14, { at: [LEGS[i]!, -4.6, s * (o.hz - 0.8)] }, 12);
  }
  b.box('stone', [1, 0.9, wide - 0.3], { at: [LEGS[i]!, 2.3, 0] });
  if (i % 2) {
    b.tube('steel', 0.09, 4.6, { at: [mid, 5.8, o.hz - 0.4] }, 8);
    b.box('steel', [0.1, 0.1, 1.5], { at: [mid, 8.05, o.hz - 1] }).box('lamp', [0.24, 0.1, 0.6], { at: [mid, 7.95, o.hz - 1.5] });
  }
  // Containers stay at the shore end, away from where divers pass.
  if (loaded && i === 1) b.box('boxA', [6.1, 2.6, 2.44], { at: [-4.5, 4.85, 1] }).box('boxC', [6.1, 2.6, 2.44], { at: [-4.1, 7.5, 0.9], turn: [0, 0.06, 0] }).box('boxB', [6.1, 2.6, 2.44], { at: [-4.9, 4.85, -1.6], turn: [0, 0.03, 0] });
  if (!loaded && i === 3) b.box('lamp', [0.35, 0.35, 0.35], { at: [10.1, 4.3, 0] });
}

/** Half of the pier. It shakes first, then falls into the sea one part after another. */
export function makePierHalf(o: Box, shore: boolean): PieceView {
  const paint = stoneMaterials(), object = new THREE.Group(), all = new Builder<Stone>(5);
  const parts = LEGS.map((_, i) => {
    pierPart(all, i, o, shore);
    const b = new Builder<Stone>(5);
    pierPart(b, i, o, shore);
    const g = b.build(paint), mid = (CUTS[i]! + CUTS[i + 1]!) / 2;
    // Turns about its own middle.
    for (const m of g.children) m.position.set(-mid, -3, 0);
    g.position.set(mid, 3, 0);
    return { g, mid, wait: ((i * 2 + 1) % 4) * 0.13, tip: i % 2 ? 1 : -1 };
  });
  const whole = all.build(paint);
  object.position.set(o.x, 0, o.z);
  object.rotation.y = o.rot;
  object.add(whole, ...parts.map((p) => p.g));
  if (shore) object.add(new Builder<Stone>(5).box('stone', [6, 0.9, o.hz * 2], { at: [-13.5, 3.1, 0] }).box('stone', [1.4, 5, o.hz * 2], { at: [-11.4, 0.4, 0] }).build(paint));
  let t = 0;
  return {
    object, ease: 0, y: 0,
    update(p: Piece, dt: number, time: number) {
      whole.visible = p.state !== 'broken';
      whole.position.set(p.state === 'fuse' ? Math.sin(time * 61) * 0.09 : 0, p.state === 'fuse' ? -0.16 + Math.sin(time * 47) * 0.07 : 0, 0);
      whole.rotation.z = p.state === 'fuse' ? Math.sin(time * 9) * 0.006 : 0;
      t = p.state === 'broken' ? t + dt : 0;
      for (const { g, mid, wait, tip } of parts) {
        const s = Math.max(0, t - wait);
        g.visible = p.state === 'broken' && s < 5;
        // Falls freely, then the water slows it down.
        const fall = s < 0.75 ? 5.2 * s * s : 2.9 + (s - 0.75) * 2.6;
        g.position.set(mid, 3 - fall, 0);
        g.rotation.set(tip * Math.min(0.5, s * 0.35), 0, -tip * Math.min(0.42, s * 0.4));
      }
    },
  };
}

const COLORS = ['#b4872c', '#3f7196', '#5f8068', '#c0682f', '#a3a59f', '#3c8a86'];

/** A container that waits on the deck of the freighter, falls overboard, floats and at last sinks. */
export function makeContainer(o: Box, ship: Box, index: number): PieceView {
  const b = new Builder<'side' | 'edge'>(6);
  b.box('side', [2.44, 2.6, 6.1]);
  for (const x of [-1.22, 1.22]) for (const y of [-1.3, 1.3]) b.box('edge', [0.16, 0.16, 6.16], { at: [x, y, 0] });
  for (const x of [-1.22, 1.22]) for (const z of [-3.05, 3.05]) b.box('edge', [0.18, 2.66, 0.18], { at: [x, 0, z] });
  const color = COLORS[index % COLORS.length]!;
  const box = b.build({
    side: outdoor(scanned('container_side', { color, metalness: 0.2 }), 0, 1),
    edge: outdoor(new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(0.55), metalness: 0.3, roughness: 0.7 }), 0),
  });
  box.traverse((m) => { m.castShadow = false; });
  const object = new THREE.Group();
  object.add(box);
  const c = Math.cos(ship.rot), s = Math.sin(ship.rot), dx = o.x - ship.x, dz = o.z - ship.z;
  const across = dx * c - dz * s, along = dx * s + dz * c, side = Math.sign(across);
  let sink = 0;
  const view: PieceView = {
    object, ease: 0.16, y: 0, x: ship.x, z: ship.z,
    update(p: Piece, dt: number, time: number) {
      const afloat = p.spent && p.state !== 'fuse';
      // It moves with the ship until it is in the water.
      view.x = afloat ? o.x : ship.x;
      view.z = afloat ? o.z : ship.z;
      view.ease = afloat ? 1 : 0.16;
      if (!afloat) {
        sink = 0;
        object.visible = true;
        view.y = -0.4;
        const t = p.state === 'fuse' ? 1 - p.left : 0, out = Math.min(1, t * 1.35), drop = Math.max(0, t - 0.32) / 0.68;
        box.position.set(side * (2.7 + (Math.abs(across) - 2.7) * out), 10.15 - 9.9 * drop * drop, along);
        box.rotation.set(0, 0, -side * Math.min(1, t * 1.2) * 1.45);
        return;
      }
      const going = p.state === 'broken' || p.left < 2.5;
      sink += going ? dt : 0;
      object.visible = sink < 5;
      view.y = 0.3 - sink * sink * 0.35;
      box.position.set(0, 0, 0);
      box.rotation.set(0.05 + Math.sin(time * 0.7 + index) * 0.05 + sink * 0.12, 0, -side * 1.45 + Math.sin(time * 0.9 + index * 2) * 0.07);
    },
  };
  return view;
}
