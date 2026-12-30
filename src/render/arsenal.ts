import * as THREE from 'three';
import type { World } from '../core/world';
import type { ItemType, Strike } from '../core/types';
import type { Frame } from '../session/localSession';
import { glow, texture } from './materials';
import { Crowd } from './detail';
import { Builder, join } from './shapes';

const MAX_MINES = 90;
const MAX_SHELLS = 60;
/** Crates of the supply ship, beside the ones that are always there. */
const RARE_CRATES = 6;

/** Small line pictures for crates, drawn once on a canvas. The HUD uses the same paths. */
export const ITEM_ICONS: Record<ItemType, string> = {
  torpedo: 'M5 12c0-2 1.5-3 4-3h8c2.5 0 4.5 1.5 4.5 3s-2 3-4.5 3H9c-2.5 0-4-1-4-3zM5 12 2.5 8.500v7zM16.5 9v6',
  mines: 'M12 6.500a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11M12 6.500V3M12 21v-3.500M6.5 12H3M21 12h-3.500M8.1 8.1 5.6 5.600M18.4 18.400l-2.5-2.500M15.9 8.100l2.5-2.500M5.6 18.400l2.5-2.5',
  harpoon: 'M3 21 17 7M21 3l-7.5 2 5.500 5.500zM3 21c-1-3.500 3-3 2-6.500M8 21c1-2 0-3-1-4',
  shield: 'M12 2.500 20 5.500v6c0 5-3.400 8.400-8 10-4.600-1.600-8-5-8-10v-6zM12 7v9M8.500 11h7',
  shockwave: 'M12 10.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3M7.800 7.800a6 6 0 0 0 0 8.400M16.200 7.800a6 6 0 0 1 0 8.400M4.600 4.600a10.500 10.500 0 0 0 0 14.800M19.400 4.600a10.500 10.500 0 0 1 0 14.800',
  salvo: 'M4 5.500h11c2.500 0 4 1 4 1.500s-1.500 1.500-4 1.500H4zM4 10.500h13c2.500 0 4 1 4 1.500s-1.500 1.500-4 1.500H4zM4 15.500h11c2.500 0 4 1 4 1.500s-1.500 1.500-4 1.500H4z',
  barrage: 'M4 20 9 11M4 20l1.500-3.800M4 20l3.300-2.300M10 21l5-9M10 21l1.500-3.800M10 21l3.300-2.300M9 11c.2-2.500 1.200-4 3-5 .5 2 0 3.800-1.500 5.800zM15 12c.2-2.500 1.200-4 3-5 .5 2 0 3.800-1.500 5.800zM16.500 21l1.700-3',
  rapid: 'M3 9.500h7v5H3zM10 10.700h11M10 13.300h11M21 10v4M5 14.500 4 19.500M8 14.500l1 5M14 7V4.500M17.500 7V4.500M10.500 7V4.500',
  mortar: 'M4 20.500h9M6 20l3.500-9.500 4 1.500L10.500 20M12 8.500C13.500 4 18 3.500 20 8.500M20 8.500l-2.300-1M20 8.500l.8-2.400M20 13.500v.1M17.500 16.500h5',
};

/** Where a fort shell or rocket is on its way. Null before it is fired. Mortar shells are only seen on their last part down. */
export function strikeAt(s: Strike, flight: number, ground: number): { x: number; y: number; z: number } | null {
  if (s.cause === 'mortar') return s.left < 0.55 ? { x: s.x, y: ground + s.left * 95, z: s.z } : null;
  if (s.left > flight) return null;
  const t = 1 - s.left / flight, from = s.cause === 'gun' ? 10 : 2.4;
  return { x: s.fromX + (s.x - s.fromX) * t, y: from + (ground - from) * t + (s.cause === 'gun' ? 34 : 78) * t * (1 - t), z: s.fromZ + (s.z - s.fromZ) * t };
}

function iconTexture(item: ItemType): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  g.scale(128 / 24, 128 / 24);
  g.lineWidth = 1.7;
  g.lineCap = g.lineJoin = 'round';
  g.strokeStyle = '#fff';
  g.stroke(new Path2D(ITEM_ICONS[item]));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeTorpedo(): THREE.Group {
  const b = new Builder<'steel' | 'nose' | 'dark'>(1);
  const along = [Math.PI / 2, 0, 0] as const;
  b.tube('steel', 0.24, 2, { turn: along }, 14).tube('nose', 0.24, 0.42, { at: [0, 0, 1.2], turn: along }, 14, 0.1);
  b.tube('dark', 0.22, 0.4, { at: [0, 0, -1.15], turn: [-Math.PI / 2, 0, 0] }, 12, 0.08);
  for (const a of [0, Math.PI / 2]) b.box('dark', [0.9, 0.04, 0.3], { at: [0, 0, -1.1], turn: [0, 0, a] });
  return b.build({
    steel: new THREE.MeshStandardMaterial({ color: '#4b545c', metalness: 0.7, roughness: 0.4 }),
    nose: new THREE.MeshStandardMaterial({ color: '#c02318', emissive: '#ff2a12', emissiveIntensity: 1.4, roughness: 0.5 }),
    dark: new THREE.MeshStandardMaterial({ color: '#15181c', roughness: 0.6 }),
  });
}

function makeHarpoon(): THREE.Group {
  const b = new Builder<'steel' | 'dark'>(1);
  const along = [Math.PI / 2, 0, 0] as const;
  b.tube('steel', 0.05, 1.7, { turn: along }, 8).tube('steel', 0.13, 0.4, { at: [0, 0, 1], turn: along }, 8, 0.005);
  for (const s of [-1, 1]) b.box('steel', [0.04, 0.05, 0.36], { at: [s * 0.13, 0, 0.78], turn: [0, -s * 0.5, 0] });
  b.tube('dark', 0.09, 0.2, { at: [0, 0, -0.8], turn: along }, 8);
  return b.build({
    steel: new THREE.MeshStandardMaterial({ color: '#aeb8c0', metalness: 0.8, roughness: 0.3, emissive: '#5a6a78', emissiveIntensity: 0.6 }),
    dark: new THREE.MeshStandardMaterial({ color: '#15181c', roughness: 0.6 }),
  });
}

/** A skin of light around a boat, with a hexagon pattern that shows at the edges. */
function makeShield(): THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPower: { value: 0 } },
    vertexShader: `varying vec3 vN, vV, vP; void main(){ vP = position; vec4 v = modelViewMatrix * vec4(position, 1.); vV = -v.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * v; }`,
    fragmentShader: `varying vec3 vN, vV, vP; uniform float uTime, uPower;
      float hex(vec2 p){ p *= vec2(1.1547, 1.); p.y += mod(floor(p.x), 2.) * .5; p = abs(fract(p) - .5); return abs(max(p.x * 1.5 + p.y, p.y * 2.) - 1.); }
      void main(){
        float edge = pow(1. - abs(dot(normalize(vN), normalize(vV))), 2.2);
        float line = smoothstep(.10, .02, hex(vec2(atan(vP.x, vP.z) * 3.2, vP.y * 4.5)));
        float sweep = smoothstep(.12, .0, abs(fract(vP.y * .5 - uTime * .6) - .5));
        gl_FragColor = vec4(vec3(.16, .62, 1.5) * (edge * .85 + line * (.05 + edge * .6) + sweep * .05) * uPower, 1.);
      }`,
  }));
  m.renderOrder = 6;
  m.visible = false;
  return m;
}

function mineGeometry(): THREE.BufferGeometry {
  const b = new Builder<'m'>(1);
  b.add('m', new THREE.IcosahedronGeometry(0.62, 3), {}, true).tube('m', 0.66, 0.09, {}, 24);
  for (let i = 0; i < 11; i++) {
    const v = new THREE.Vector3().setFromSphericalCoords(1, Math.acos(1 - (2 * (i + 0.5)) / 11), i * 2.4);
    const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v));
    b.tube('m', 0.075, 0.24, { at: [v.x * 0.7, v.y * 0.7, v.z * 0.7], turn: [e.x, e.y, e.z] }, 7, 0.05);
  }
  return (b.build({ m: new THREE.Material() }).children[0] as THREE.Mesh).geometry;
}

function makeCrate(): THREE.Mesh<THREE.BufferGeometry, THREE.Material>[] {
  const b = new Builder<'body' | 'frame' | 'strap' | 'float' | 'lamp'>(2);
  b.box('body', [1.5, 1, 1.5], { at: [0, 0.35, 0] });
  for (const x of [-0.76, 0.76]) for (const z of [-0.76, 0.76]) b.box('frame', [0.12, 1.12, 0.12], { at: [x, 0.35, z] });
  for (const y of [-0.16, 0.86]) for (const s of [-0.76, 0.76]) b.box('frame', [1.6, 0.1, 0.1], { at: [0, y, s] }).box('frame', [0.1, 0.1, 1.6], { at: [s, y, 0] });
  b.box('strap', [1.54, 0.16, 1.54], { at: [0, 0.36, 0] });
  for (const s of [-1, 1]) b.tube('float', 0.27, 2, { at: [s * 0.9, -0.12, 0], turn: [Math.PI / 2, 0, 0] }, 12);
  b.tube('frame', 0.03, 0.7, { at: [0.6, 1.2, 0.6] }, 6).box('lamp', [0.14, 0.14, 0.14], { at: [0.6, 1.6, 0.6] });
  const crate = b.build({
    body: new THREE.MeshStandardMaterial({ color: '#4d5a45', roughness: 0.7, map: texture('container_side_diff', true), normalMap: texture('container_side_nor', false) }),
    frame: new THREE.MeshStandardMaterial({ color: '#1a1e21', roughness: 0.6, metalness: 0.4 }),
    strap: new THREE.MeshStandardMaterial({ color: '#d98a1c', roughness: 0.7 }),
    float: new THREE.MeshStandardMaterial({ color: '#22262a', roughness: 0.85 }),
    lamp: glow('#ffb545', 9),
  });
  join(crate, ['frame', 'strap', 'float', 'lamp']);
  return crate.children as THREE.Mesh<THREE.BufferGeometry, THREE.Material>[];
}

/** Draws shells, torpedoes, mines and floating supply crates. */
export class Arsenal {
  readonly group = new THREE.Group();
  private readonly shells = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.075, 1.5, 3, 8).rotateX(Math.PI / 2), glow('#ff9a3a', 14), MAX_SHELLS);
  private readonly mines = new THREE.InstancedMesh(mineGeometry(), new THREE.MeshStandardMaterial({ color: '#23282d', metalness: 0.55, roughness: 0.45 }), MAX_MINES);
  private readonly mineLamps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), MAX_MINES);
  private readonly torpedoes = Array.from({ length: 14 }, () => makeTorpedo());
  private readonly gold = new THREE.Color('#ffb52a').multiplyScalar(2.2);
  private readonly plain = new THREE.Color('#ffd9a0').multiplyScalar(1.6);
  private readonly last = new THREE.Vector3();
  private readonly crates: { body: THREE.Object3D; icon: THREE.Sprite; shown: number }[] = [];
  private readonly boxes: Crowd[];
  private readonly sight = new THREE.Frustum();
  private readonly icons = Object.fromEntries((Object.keys(ITEM_ICONS) as ItemType[]).map((i) => [i, iconTexture(i)])) as Record<ItemType, THREE.Texture>;
  private readonly harpoons = Array.from({ length: 4 }, () => makeHarpoon());
  private readonly bombs = Array.from({ length: 16 }, () => new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.7, 4, 10), glow('#ff5a24', 7)));
  private readonly ropes = Array.from({ length: 6 }, () => new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 5).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#b9a582', roughness: 0.9, emissive: '#4a3a20' })));
  private readonly shields = Array.from({ length: 8 }, () => makeShield());
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly v = new THREE.Vector3();
  private readonly one = new THREE.Vector3(1, 1, 1);
  private readonly hot = new THREE.Color();

  constructor(private readonly world: World) {
    for (const mesh of [this.shells, this.mines, this.mineLamps]) { mesh.frustumCulled = false; this.group.add(mesh); }
    this.group.add(...this.torpedoes, ...this.harpoons, ...this.bombs, ...this.ropes, ...this.shields);
    for (let i = 0; i < world.config.map.crates.length + RARE_CRATES; i++) {
      const body = new THREE.Object3D();
      const icon = new THREE.Sprite(new THREE.SpriteMaterial({ color: new THREE.Color('#ffd9a0').multiplyScalar(1.6), transparent: true, depthWrite: false, fog: false }));
      icon.renderOrder = 6;
      this.group.add(icon);
      this.crates.push({ body, icon, shown: 1 });
    }
    const all = this.crates.map((c) => c.body);
    this.boxes = makeCrate().map((part) => new Crowd([part.geometry], part.material, all));
    this.group.add(...this.boxes.map((c) => c.group));
    this.group.traverse((o) => { o.castShadow = false; });
  }

  update(f: Frame, me: number, dt: number, camera: THREE.Camera): void {
    const { world, m, q, v } = this;
    const sea = (x: number, z: number) => world.seaHeightAt(x, z, f.time);

    this.shells.count = Math.min(MAX_SHELLS, f.shots.length);
    for (let i = 0; i < this.shells.count; i++) {
      const s = f.shots[i]!;
      q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), v.set(s.vx, s.vy, s.vz).normalize());
      this.shells.setMatrixAt(i, m.compose(v.set(s.x, s.y, s.z), q, this.one));
    }
    this.shells.instanceMatrix.needsUpdate = true;

    this.torpedoes.forEach((g, i) => {
      const t = f.torpedoes[i];
      g.visible = !!t;
      if (!t) return;
      g.position.set(t.x, sea(t.x, t.z) - 0.12, t.z);
      g.rotation.set(0, t.heading, 0);
    });

    this.harpoons.forEach((g, i) => {
      const s = f.harpoons[i];
      g.visible = !!s;
      if (s) { g.position.set(s.x, s.y, s.z); g.rotation.set(0, s.heading, 0); }
    });
    // Ropes, first of flying harpoons and then between hooked boats.
    const ends: [number, number, number, number, number, number][] = [];
    const from = (id: number) => f.boats.find((b) => b.id === id);
    for (const s of f.harpoons) { const b = from(s.by); if (b) ends.push([b.x + Math.sin(b.heading) * 3, b.y + 1.4, b.z + Math.cos(b.heading) * 3, s.x, s.y, s.z]); }
    for (const t of f.tethers) { const a = from(t.by), b = from(t.to); if (a && b && b.submerge < 0.3) ends.push([a.x + Math.sin(a.heading) * 3, a.y + 1.4, a.z + Math.cos(a.heading) * 3, b.x, b.y + 1, b.z]); }
    this.ropes.forEach((r, i) => {
      const e = ends[i];
      r.visible = !!e;
      if (!e) return;
      r.position.set((e[0] + e[3]) / 2, (e[1] + e[4]) / 2, (e[2] + e[5]) / 2);
      v.set(e[3] - e[0], e[4] - e[1], e[5] - e[2]);
      r.scale.set(1, 1, v.length());
      r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), v.normalize());
    });
    this.bombs.forEach((g, i) => {
      const s = f.strikes[i];
      const ground = s ? sea(s.x, s.z) : 0, flight = s?.cause === 'rocket' ? world.config.combat.barrage.delay : s?.delay ?? 1;
      const at = s && strikeAt(s, flight, ground);
      g.visible = !!at;
      if (!s || !at) return;
      g.position.set(at.x, at.y, at.z);
      const before = s.cause === 'mortar' ? null : strikeAt({ ...s, left: Math.min(flight, s.left + 0.02) }, flight, ground);
      if (before) g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.copy(g.position).sub(this.last.set(before.x, before.y, before.z)).normalize()); else g.quaternion.identity();
      g.scale.setScalar(s.cause === 'rocket' ? 0.7 : 1);
    });
    this.shields.forEach((g, i) => {
      const b = f.boats[i];
      const { uTime, uPower } = g.material.uniforms;
      const on = b && !b.sunk && b.shield > 0 && b.submerge < 0.5 ? Math.min(1, b.shield * 3) * (b.shield < 1 ? 0.6 + 0.4 * Math.sin(f.time * 30) : 1) : 0;
      uPower!.value += (on - uPower!.value) * (1 - Math.exp(-14 * dt));
      uTime!.value = f.time;
      g.visible = !!b && uPower!.value > 0.02;
      if (!b) return;
      g.position.set(b.x, b.y + 1, b.z);
      g.rotation.y = b.heading;
      g.scale.set(2.7, 2.6, 5.2).multiplyScalar(0.7 + 0.3 * Math.min(1, uPower!.value));
    });

    const { armTime } = world.config.combat.mines;
    this.mines.count = this.mineLamps.count = Math.min(MAX_MINES, f.mines.length);
    for (let i = 0; i < this.mines.count; i++) {
      const o = f.mines[i]!;
      const y = sea(o.x, o.z) + 0.12;
      const tilt = Math.sin(f.time * 1.6 + o.id * 2) * 0.16;
      q.setFromEuler(new THREE.Euler(tilt, o.id * 1.3, tilt * 0.7));
      this.mines.setMatrixAt(i, m.compose(v.set(o.x, y, o.z), q, this.one));
      this.mineLamps.setMatrixAt(i, m.compose(v.set(o.x, y + 0.8, o.z), q, this.one));
      // Red is dangerous. Your own mines blink blue.
      const on = o.age < armTime ? 0.3 : Math.sin(f.time * 9 + o.id) > 0 ? 16 : 1.4;
      this.hot.set(o.by === me ? '#2f9dff' : '#ff2413').multiplyScalar(on);
      this.mineLamps.setColorAt(i, this.hot);
    }
    this.mines.instanceMatrix.needsUpdate = this.mineLamps.instanceMatrix.needsUpdate = true;
    if (this.mineLamps.instanceColor) this.mineLamps.instanceColor.needsUpdate = true;

    this.crates.forEach((c, i) => {
      const s = f.crates[i];
      const there = !!s && s.returnsIn <= 0;
      c.shown += ((there ? 1 : 0) - c.shown) * (1 - Math.exp(-(there ? 7 : 30) * dt));
      c.body.visible = c.icon.visible = !!s && c.shown > 0.03;
      if (!s || !c.body.visible) return;
      const y = sea(s.x, s.z), e = 1.2;
      c.body.position.set(s.x, y + 0.1, s.z);
      c.body.rotation.set(-(sea(s.x, s.z + e) - y) / e, i * 1.1 + f.time * 0.12, (sea(s.x + e, s.z) - y) / e);
      // Blinks and settles before it goes under.
      const rare = s.left !== undefined, going = rare && s.left! < 7;
      if (rare) c.body.position.y -= Math.max(0, 1.5 - s.left!) * 1.3;
      c.body.scale.setScalar(c.shown * (rare ? 1.3 : 1));
      const d = Math.hypot(camera.position.x - s.x, camera.position.z - s.z);
      c.icon.position.set(s.x, y + 3 + Math.sin(f.time * 2 + i) * 0.12, s.z);
      c.icon.scale.setScalar(Math.max(1.5, d * 0.032) * c.shown * (rare ? 1.45 : 1));
      c.icon.material.color.copy(rare ? this.gold : this.plain);
      c.icon.material.map = this.icons[s.item];
      c.icon.material.opacity = Math.min(1, Math.max(0, (d - 5) / 8)) * Math.min(1, Math.max(0.0, ((rare ? 260 : 150) - d) / 40)) * (going && (f.time * 3) % 1 < 0.4 ? 0.25 : 1);
    });
    this.sight.setFromProjectionMatrix(m.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    for (const c of this.boxes) c.update(camera.position, this.sight, false);
  }
}
