import { makeDam, makeForest, makeTunnels, makeVillage, type DamView } from './dam';
import { waterDepth } from '../core/terrain';
import * as THREE from 'three';
import type { Piece } from '../core/scenery';
import { clamp, wrap } from '../core/math';
import type { DamConfig, GameEvent, MapConfig, ObstacleConfig } from '../core/types';
import type { World } from '../core/world';
import { makeBeam, makeFort, makeFortGun, makeFreighter, makeLighthouse, makeMast } from './buildings';
import { Crowd, pick, simpler } from './detail';
import { addRocks, groundHeight, makeTerrain, model } from './ground';
import { makeBerg, makeFloe, makeGlacier, makeStation, makeWall } from './ice';
import { glow } from './materials';
import { makeBarge, makeBridge, makeRig, makeTanks } from './oil';
import { makeContainer, makePierHalf } from './scrap';

/** `ease` is how much it follows the waves. Something aground does not follow the tide either. */
interface Floater { object: THREE.Object3D; x: number; z: number; y: number; ease: number; heading: number; pitch: number; roll: number; buoy?: boolean }

/** The picture of something that can break. `ease` and `y` are as for a floater. */
export interface PieceView {
  object: THREE.Object3D;
  ease: number;
  y: number;
  /** Where it floats, for things that move from one place to another. */
  x?: number;
  z?: number;
  update(p: Piece, dt: number, time: number): void;
}

/** Everything fixed or floating on one map. Looks only: collisions come from the core's map data. */
export class Bay {
  readonly group = new THREE.Group();
  private readonly floaters: Floater[] = [];
  private readonly pieces = new Map<string, { view: PieceView; float: Floater }>();
  private beam: THREE.Group | null = null;
  private dish: THREE.Group | null = null;
  private readonly guns: { turret: THREE.Group; barrel: THREE.Group; kick: number; heading: number }[] = [];
  /** The point the fort fired at last. */
  private shotAt: { x: number; z: number; time: number } | null = null;
  private dam: DamView | null = null;
  /** Rocks and buoys. */
  private readonly crowds: Crowd[] = [];
  /** Meshes with a simpler shape for the distance. */
  private readonly fading: THREE.Mesh[] = [];
  private readonly sight = new THREE.Frustum();
  private readonly lens = new THREE.Matrix4();
  private readonly beacons = glow('#ff2a1a', 6);
  readonly ready: Promise<unknown>;

  constructor(private readonly world: World, private readonly map: MapConfig) {
    const snow = map.id === 'ice';
    this.group.add(makeTerrain(map, snow));
    if (map.id === 'harbour') this.harbour();
    if (map.id === 'ice') this.ice();
    if (map.id === 'oil') this.oil();
    if (map.dam) this.lake(map.dam);
    for (const o of map.obstacles) if (o.breaks) this.piece(o);
    this.ready = Promise.all([addRocks(this.group, map, snow).then((c) => { this.crowds.push(...c); }), this.addBuoys()]).then(() => {
      this.group.traverse((o) => { if (o instanceof THREE.Mesh && o.userData.fades) this.fading.push(o); });
    });
  }

  private stand(object: THREE.Object3D, x: number, y: number, z: number): void {
    object.position.set(x, y, z);
    this.group.add(object);
  }

  private harbour(): void {
    const { map } = this;
    const { tower, beam } = makeLighthouse();
    const { x, z } = map.lamp;
    this.stand(tower, x, groundHeight(map, x, z) - 0.7, z);
    tower.add(beam);
    this.beam = beam;
    const { fort, dish } = makeFort();
    const f = map.islands.find((i) => i.id === 'fort')!;
    this.stand(fort, f.x - 3, 6.2, f.z);
    this.dish = dish;
    for (const { x: gx, z: gz } of map.guns?.barrels ?? []) {
      const gun = { ...makeFortGun(), kick: 0, heading: -Math.PI / 2 };
      this.guns.push(gun);
      this.stand(gun.turret, gx, 8.5, gz);
    }
    for (const o of map.obstacles) {
      if (o.kind !== 'box') continue;
      if (o.id === 'ship') this.float(makeFreighter(), o.x, o.z, -0.4, 0.16, o.rot, 0, 0.02);
      if (o.id === 'wreck') {
        const wreck = makeFreighter('wreck');
        wreck.scale.setScalar((o.hz * 2) / 56);
        this.float(wreck, o.x, o.z, -0.9, 0.05, o.rot, -0.2, 0.3);
      }
    }
  }

  private mast(): void {
    const { x, z, height } = this.map.lamp, y = groundHeight(this.map, x, z), tall = height - y - 0.8;
    const mast = makeMast(tall);
    this.stand(mast, x, y, z);
    this.beam = makeBeam(tall + 0.8);
    mast.add(this.beam);
  }

  private ice(): void {
    this.mast();
    this.group.add(makeGlacier(this.map), makeStation(this.map));
    for (const o of this.map.obstacles) {
      if (o.kind === 'box' && o.id === 'ship') this.float(makeFreighter('icebreaker'), o.x, o.z, -0.4, 0.1, o.rot, 0, 0.05);
    }
  }

  private oil(): void {
    this.mast();
    this.group.add(makeTanks(this.map), makeBridge(this.map));
    for (const o of this.map.obstacles) if (o.kind === 'box' && o.id === 'ship') this.float(makeFreighter('tanker'), o.x, o.z, -1.2, 0.12, o.rot, 0, 0);
  }

  private lake(dam: DamConfig): void {
    this.dam = makeDam(dam);
    this.group.add(this.dam.group, makeVillage(this.map), makeTunnels(this.map), makeForest(this.map));
    const { x, z, height } = this.map.lamp;
    this.beam = makeBeam(0);
    this.stand(this.beam, x, height, z);
  }

  private piece(o: ObstacleConfig): void {
    const { obstacles } = this.map;
    if (o.kind === 'box' && o.breaks === 'pier') {
      const view = makePierHalf(o, o.id === 'pierA');
      this.group.add(view.object);
      this.pieces.set(o.id, { view, float: null! });
      return;
    }
    if (o.kind === 'circle' && (o.breaks === 'berg' || o.breaks === 'wall')) {
      const view = o.breaks === 'berg' ? makeBerg(o) : makeWall(o);
      this.pieces.set(o.id, { view, float: this.float(view.object, o.x, o.z, 0, view.ease, 0, 0, 0) });
      return;
    }
    // The freighter itself is drawn with the harbour.
    if (o.breaks === 'cargo') return;
    const ship = obstacles.find((s) => s.breaks === 'cargo');
    const view = o.kind === 'box' && o.breaks === 'container' && ship?.kind === 'box' ? makeContainer(o, ship, obstacles.indexOf(o)) : o.breaks === 'floe' && o.kind === 'circle' ? makeFloe(o) : o.breaks === 'rig' && o.kind === 'box' ? makeRig(o) : makeBarge();
    if (o.breaks === 'rig') { this.stand(view.object, o.x, 0, o.z); this.pieces.set(o.id, { view, float: null! }); return; }
    this.pieces.set(o.id, { view, float: this.float(view.object, o.x, o.z, view.y, view.ease, o.kind === 'box' ? o.rot : o.x, 0, 0) });
  }

  private async addBuoys(): Promise<void> {
    const m = await model('ocean_buoy');
    if (!m) return;
    const lamp = new THREE.SphereGeometry(0.1, 8, 6), far = await simpler(m.geometry, 0.15);
    const buoys: THREE.Object3D[] = [];
    const count = 22, { radius, dam } = this.map;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      // On the lake they mark the line in front of the gates.
      const at = dam ? { x: (i - 10.5) * 13, z: dam.z - 27 } : { x: Math.sin(a) * (radius + 6), z: Math.cos(a) * (radius + 6) };
      if (dam && waterDepth(this.map, at.x, at.z) < 5) continue;
      const buoy = new THREE.Object3D();
      buoy.scale.setScalar(2);
      buoys.push(buoy);
      const mark = this.float(buoy, at.x, at.z, -0.1, 1, a, 0, 0);
      mark.buoy = true;
    }
    lamp.translate(0, 1.82, 0);
    const crowds = [new Crowd([m.geometry, far], m.material, buoys, [32]), new Crowd([lamp], this.beacons, buoys)];
    this.crowds.push(...crowds);
    this.group.add(...crowds.map((c) => c.group));
  }

  private float(object: THREE.Object3D, x: number, z: number, y: number, ease: number, heading: number, pitch: number, roll: number): Floater {
    object.rotation.order = 'YXZ';
    this.group.add(object);
    const f = { object, x, z, y, ease, heading, pitch, roll };
    this.floaters.push(f);
    return f;
  }

  onEvent(e: GameEvent, time: number): void {
    if (e.type !== 'gunFire' || !this.guns.length) return;
    this.shotAt = { x: e.toX, z: e.toZ, time };
    const gun = this.guns[e.barrel]!;
    gun.kick = 1;
    gun.heading = Math.atan2(e.toX - e.x, e.toZ - e.z);
  }

  /** The guns look where they fired last, or where their commander is heading. */
  private aimGuns(time: number, dt: number): void {
    const g = this.world.guns, owner = g && this.world.boats.find((b) => b.id === g.owner);
    const at = !owner ? null : this.shotAt && time - this.shotAt.time < 2 && time >= this.shotAt.time ? this.shotAt : { x: owner.x + Math.sin(owner.heading) * 50, z: owner.z + Math.cos(owner.heading) * 50 };
    for (const gun of this.guns) {
      const { x, z } = gun.turret.position;
      const want = at ? Math.atan2(at.x - x, at.z - z) : -Math.PI / 2;
      gun.heading += clamp(wrap(want - gun.heading), -2.6 * dt, 2.6 * dt);
      gun.kick *= Math.exp(-5 * dt);
      gun.turret.rotation.y = gun.heading;
      gun.barrel.position.z = -gun.kick * 1.3;
    }
  }

  /** `all` shows everything in full detail, for the picture that shadows are made from. */
  update(time: number, dt: number, camera: THREE.Camera, all: boolean): void {
    const eye = camera.position;
    this.sight.setFromProjectionMatrix(this.lens.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    for (const m of this.fading) pick(m, eye, all);
    // The rules know this angle too: in a storm the beam shows hidden boats.
    if (this.beam) this.beam.rotation.y = this.world.beamAngle(time);
    if (this.dish) this.dish.rotation.y = time * 1.4;
    this.beacons.emissiveIntensity = Math.sin(time * 2.6) > 0.55 ? 14 : 0.6;
    for (const f of this.floaters) {
      // A buoy right in front of the camera would hide the boat.
      if (f.buoy) f.object.visible = Math.hypot(f.x - eye.x, f.z - eye.z) > 13;
      const h = this.world.seaHeightAt(f.x, f.z, time);
      // Nobody sees small things tilt from far away.
      const e = 1.5, still = f.ease < 0.1 || Math.abs(f.x - eye.x) + Math.abs(f.z - eye.z) > 160;
      const sx = still ? 0 : (this.world.seaHeightAt(f.x + e, f.z, time) - h) / e;
      const sz = still ? 0 : (this.world.seaHeightAt(f.x, f.z + e, time) - h) / e;
      const s = Math.sin(f.heading), c = Math.cos(f.heading);
      const { level } = this.world.sea(time);
      f.object.position.set(f.x, f.y + (f.ease < 0.1 ? 0 : level) + (h - level) * f.ease, f.z);
      f.object.rotation.set(f.pitch - (sx * s + sz * c) * f.ease, f.heading, f.roll + (sx * c - sz * s) * f.ease);
    }
    for (const p of this.world.pieces) {
      const mine = this.pieces.get(p.id);
      if (!mine) continue;
      mine.view.update(p, dt, time);
      if (mine.float) Object.assign(mine.float, { y: mine.view.y, ease: mine.view.ease, x: mine.view.x ?? mine.float.x, z: mine.view.z ?? mine.float.z });
    }
    for (const c of this.crowds) c.update(eye, this.sight, all);
    this.aimGuns(time, dt);
    this.dam?.update(this.world.sea(time), time, dt);
  }
}
