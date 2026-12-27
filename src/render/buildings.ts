import * as THREE from 'three';
import { seededRandom } from '../core/math';
import type { ObstacleConfig } from '../core/types';
import { glow, outdoor, scanned } from './materials';
import { skyUniforms } from './sky';
import { Builder, frustum, loft, type Section } from './shapes';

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

type Ship = 'cargo' | 'wreck' | 'tanker' | 'icebreaker';

/** A ship 62 m long, facing +z. Waterline at y = 0. */
export function makeFreighter(kind: Ship = 'cargo'): THREE.Group {
  const paint = shipMaterials(), wreck = kind === 'wreck';
  if (kind === 'tanker') for (const [m, c] of [[paint.hull, '#23262b'], [paint.deck, '#7c3323']] as const) (m as THREE.MeshStandardMaterial).color.set(c);
  if (kind === 'icebreaker') for (const [m, c] of [[paint.hull, '#96301f'], [paint.red, '#1c2126'], [paint.deck, '#4f5b56'], [paint.white, '#c9c4b6']] as const) (m as THREE.MeshStandardMaterial).color.set(c);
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
  }
  if (kind === 'cargo') {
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
  if (kind === 'tanker') {
    // Pipes along the deck, valves and hatches instead of cargo.
    for (const x of [-1.1, -0.35, 0.4, 1.15]) b.tube(x === 0.4 ? 'red' : 'white', 0.2, 44, { at: [x, 7.5, 1], turn: [Math.PI / 2, 0, 0] }, 8);
    for (let z = -14; z <= 22; z += 6) {
      b.box('dark', [3.4, 0.25, 0.3], { at: [0, 7.1, z] });
      for (const s of [-1, 1]) b.tube('dark', 0.7, 1, { at: [s * 3.2, 6.9, z + 2.6] }, 14).box('white', [0.12, 1.1, 0.12], { at: [s * 4.6, 7.2, z] });
    }
    for (const x of [-4.4, -2.6, 2.6, 4.4]) b.tube('red', 0.24, 1.6, { at: [x, 7.8, 8] }, 8);
    b.box('white', [9.6, 0.35, 1.4], { at: [0, 8.4, 8] });
  }
  if (kind === 'icebreaker') {
    b.box('white', [7.4, 3.6, 13], { at: [0, 8.2, -10] }).box('glass', [7.5, 0.7, 11.6], { at: [0, 8.7, -10] });
    b.tube('white', 5, 0.3, { at: [0, 8, 20] }, 28).tube('dark', 5.1, 0.12, { at: [0, 7.9, 20] }, 28);
    b.tube('white', 0.18, 13, { at: [0, 16.4, -8] }, 8, 0.1);
    b.add('white', new THREE.SphereGeometry(1.7, 16, 10), { at: [2, 11.4, -13] }, true);
  }
  // Deck cranes
  for (const z of kind === 'cargo' ? [0.4, 19.5] : kind === 'tanker' ? [] : kind === 'icebreaker' ? [7] : [2]) {
    b.tube('white', 0.75, 7, { at: [0, 9.6, z] }, 14, 0.6);
    b.box('white', [2, 1.8, 2.2], { at: [0, 13.6, z] });
    for (const s of [-0.45, 0.45]) b.box('dark', [0.22, 0.34, 11], { at: [s, 15.2, z + (z > 10 ? -5.4 : 5.4)], turn: [(z > 10 ? 1 : -1) * 0.2, 0, 0] });
  }
  for (const s of [-1, 1]) b.box('hull', [0.12, 1.1, 42], { at: [s * 5.1, 6.6, -4] });
  return b.build(paint);
}

type StoneMaterial = 'stone' | 'dark' | 'lamp' | 'steel' | 'red' | 'white' | 'boxA' | 'boxB' | 'boxC';
export const stoneMaterials = (): Record<StoneMaterial, THREE.Material> => ({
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

export function makeLighthouse(): { tower: THREE.Group; beam: THREE.Group } {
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

  return { tower, beam: makeBeam(height + 1.4) };
}

/** Two beams of light that point away from each other. In a storm they are brighter and wider. */
export function makeBeam(height: number): THREE.Group {
  const beam = new THREE.Group();
  beam.position.y = height;
  const cone = new THREE.CylinderGeometry(7, 0.5, 95, 24, 1, true).translate(0, 47.5, 0).rotateX(Math.PI / 2);
  const light = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `varying float vZ; varying vec3 vN; varying vec3 vV; void main(){ vZ = position.z / 95.; vec4 v = modelViewMatrix * vec4(position, 1.); vV = -v.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * v; }`,
    uniforms: { uNight: skyUniforms.uNight },
    fragmentShader: `varying float vZ; varying vec3 vN; varying vec3 vV; uniform float uNight;
      void main(){ float edge = pow(clamp(abs(dot(normalize(vN), normalize(vV))), 0., 1.), 2.2); gl_FragColor = vec4(vec3(1., .82, .52) * edge * pow(max(1. - vZ, 0.), 1.8 - uNight * .5) * (.30 + uNight * .10), 1.); }`,
  });
  for (const turn of [0, Math.PI]) {
    const m = new THREE.Mesh(cone, light), way = new THREE.Group();
    m.renderOrder = 6;
    way.rotation.y = turn;
    way.add(m);
    beam.add(way);
  }
  return beam;
}

/** Coastal battery: bunkers, two gun positions and a radar tower. Front faces -x, towards the bay. */
export function makeFort(): { fort: THREE.Group; dish: THREE.Group } {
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

export function makePier(o: Extract<ObstacleConfig, { kind: 'box' }>): THREE.Group {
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

/** A steel mast with a searchlight, for bays without a lighthouse. */
export function makeMast(height: number): THREE.Group {
  const b = new Builder<StoneMaterial>(5);
  const steps = Math.round(height / 2.2), at = (i: number) => 1.5 - (i / steps) * 0.8;
  for (let i = 0; i < steps; i++) {
    const y0 = (i / steps) * height, y1 = ((i + 1) / steps) * height, r0 = at(i), r1 = at(i + 1);
    for (const [sx, sz, ex, ez] of [[1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1], [-1, 1, 1, 1]] as const) {
      b.strut(i % 4 < 2 ? 'red' : 'white', [sx * r0, y0, sz * r0], [sx * r1, y1, sz * r1], 0.11);
      b.strut('steel', [sx * r0, y0, sz * r0], [ex * r1, y1, ez * r1], 0.05, 5);
      b.strut('steel', [sx * r1, y1, sz * r1], [ex * r1, y1, ez * r1], 0.05, 5);
    }
  }
  b.box('stone', [4.6, 3, 4.6], { at: [0, -1, 0] });
  b.box('steel', [2.6, 0.2, 2.6], { at: [0, height + 0.05, 0] }).tube('lamp', 0.55, 1, { at: [0, height + 0.8, 0] }, 14).tube('dark', 0.8, 0.25, { at: [0, height + 1.45, 0] }, 14);
  return b.build(stoneMaterials());
}
