import * as THREE from 'three';
import type { World } from '../core/world';
import type { ItemType } from '../core/types';
import type { Frame } from '../session/localSession';
import { glow, texture } from './materials';
import { Builder } from './shapes';

const MAX_MINES = 90;
const MAX_SHELLS = 40;

/** Small line pictures for crates, drawn once on a canvas. The HUD uses the same paths. */
export const ITEM_ICONS: Record<ItemType, string> = {
  torpedo: 'M5 12c0-2 1.5-3 4-3h8c2.5 0 4.5 1.5 4.5 3s-2 3-4.5 3H9c-2.5 0-4-1-4-3zM5 12 2.5 8.500v7zM16.5 9v6',
  mines: 'M12 6.500a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11M12 6.500V3M12 21v-3.500M6.5 12H3M21 12h-3.500M8.1 8.1 5.6 5.600M18.4 18.400l-2.5-2.500M15.9 8.100l2.5-2.500M5.6 18.400l2.5-2.5',
};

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

function makeCrate(): THREE.Group {
  const b = new Builder<'body' | 'frame' | 'strap' | 'float' | 'lamp'>(2);
  b.box('body', [1.5, 1, 1.5], { at: [0, 0.35, 0] });
  for (const x of [-0.76, 0.76]) for (const z of [-0.76, 0.76]) b.box('frame', [0.12, 1.12, 0.12], { at: [x, 0.35, z] });
  for (const y of [-0.16, 0.86]) for (const s of [-0.76, 0.76]) b.box('frame', [1.6, 0.1, 0.1], { at: [0, y, s] }).box('frame', [0.1, 0.1, 1.6], { at: [s, y, 0] });
  b.box('strap', [1.54, 0.16, 1.54], { at: [0, 0.36, 0] });
  for (const s of [-1, 1]) b.tube('float', 0.27, 2, { at: [s * 0.9, -0.12, 0], turn: [Math.PI / 2, 0, 0] }, 12);
  b.tube('frame', 0.03, 0.7, { at: [0.6, 1.2, 0.6] }, 6).box('lamp', [0.14, 0.14, 0.14], { at: [0.6, 1.6, 0.6] });
  return b.build({
    body: new THREE.MeshStandardMaterial({ color: '#4d5a45', roughness: 0.7, map: texture('container_side_diff', true), normalMap: texture('container_side_nor', false) }),
    frame: new THREE.MeshStandardMaterial({ color: '#1a1e21', roughness: 0.6, metalness: 0.4 }),
    strap: new THREE.MeshStandardMaterial({ color: '#d98a1c', roughness: 0.7 }),
    float: new THREE.MeshStandardMaterial({ color: '#22262a', roughness: 0.85 }),
    lamp: glow('#ffb545', 9),
  });
}

/** Draws shells, torpedoes, mines and floating supply crates. */
export class Arsenal {
  readonly group = new THREE.Group();
  private readonly shells = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.075, 1.5, 3, 8).rotateX(Math.PI / 2), glow('#ff9a3a', 14), MAX_SHELLS);
  private readonly mines = new THREE.InstancedMesh(mineGeometry(), new THREE.MeshStandardMaterial({ color: '#23282d', metalness: 0.55, roughness: 0.45 }), MAX_MINES);
  private readonly mineLamps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), MAX_MINES);
  private readonly torpedoes = Array.from({ length: 10 }, () => makeTorpedo());
  private readonly crates: { body: THREE.Group; icon: THREE.Sprite; shown: number }[] = [];
  private readonly icons = { torpedo: iconTexture('torpedo'), mines: iconTexture('mines') };
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly v = new THREE.Vector3();
  private readonly one = new THREE.Vector3(1, 1, 1);
  private readonly hot = new THREE.Color();

  constructor(private readonly world: World) {
    for (const mesh of [this.shells, this.mines, this.mineLamps]) { mesh.frustumCulled = false; this.group.add(mesh); }
    this.group.add(...this.torpedoes);
    const crate = makeCrate();
    for (let i = 0; i < world.crates.length; i++) {
      const body = crate.clone();
      const icon = new THREE.Sprite(new THREE.SpriteMaterial({ color: new THREE.Color('#ffd9a0').multiplyScalar(1.6), transparent: true, depthWrite: false, fog: false }));
      icon.renderOrder = 6;
      this.group.add(body, icon);
      this.crates.push({ body, icon, shown: 1 });
    }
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
      c.body.scale.setScalar(c.shown);
      const d = Math.hypot(camera.position.x - s.x, camera.position.z - s.z);
      c.icon.position.set(s.x, y + 3 + Math.sin(f.time * 2 + i) * 0.12, s.z);
      c.icon.scale.setScalar(Math.max(1.5, d * 0.032) * c.shown);
      c.icon.material.map = this.icons[s.item];
      c.icon.material.opacity = Math.min(1, Math.max(0, (d - 5) / 8)) * Math.min(1, Math.max(0.0, (150 - d) / 40));
    });
  }
}
