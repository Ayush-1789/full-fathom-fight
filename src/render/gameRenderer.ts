import * as THREE from 'three';
import { clamp } from '../core/math';
import { detail } from './detail';
import { isUnder } from '../core/dive';
import type { BoatState, GameEvent } from '../core/types';
import type { World } from '../core/world';
import { BoatView } from './boatView';
import { CameraRig, type View } from './cameraRig';
import { lookItem, readLook } from '../data/looks';
import { captainColor, colorOf, lookOf } from '../ui/names';
import type { Frame } from '../session/localSession';
import { Arsenal } from './arsenal';
import { AutoQuality } from './autoQuality';
import { Effects } from './effects';
import { FoamField } from './foamField';
import { Finish } from './finish';
import { Bay } from './bay';
import { dry, focus } from './materials';
import { loadSky, makeHills, skyTime } from './sky';
import { SupplyShip } from './supplyShip';
import { OilFilm } from './oilFilm';
import { WakeTint } from './wakeTint';
import { FIELD_HALF, Water } from './water';
import { Weather } from './weather';

export type Graphics = 'auto' | 'high' | 'medium' | 'low';

/** Quality steps, best first. On automatic, the game moves between them by itself. */
const QUALITY = [
  { name: 'high', ratio: 1.5, grid: 'high', particles: 1, rich: true, reach: 2.4 },
  { name: 'medium', ratio: 1, grid: 'high', particles: 0.7, rich: true, reach: 1.6 },
  { name: 'medium, 85% size', ratio: 0.85, grid: 'high', particles: 0.7, rich: true, reach: 1.3 },
  { name: 'low', ratio: 0.75, grid: 'low', particles: 0.5, rich: true, reach: 1 },
  { name: 'lowest', ratio: 0.6, grid: 'low', particles: 0.4, rich: false, reach: 0.7 },
] as const;

/** Phones have small, sharp screens and less power for detail. Lower steps save on smoke and far detail first, because a blurry picture is the first thing you notice. */
const PHONE_QUALITY = [
  { name: 'phone high', ratio: 1.75, grid: 'low', particles: 0.6, rich: true, reach: 1 },
  { name: 'phone medium', ratio: 1.5, grid: 'low', particles: 0.5, rich: true, reach: 0.8 },
  { name: 'phone low', ratio: 1.25, grid: 'low', particles: 0.35, rich: true, reach: 0.5 },
  { name: 'phone lowest', ratio: 1, grid: 'low', particles: 0.3, rich: false, reach: 0.4 },
] as const;
/** The step for Low. Only automatic goes below it. */
const LOW = { desktop: 3, phone: 2 };

/** Draws the core's state. It reads from the world and never changes it. */
export class GameRenderer {
  readonly rig = new CameraRig();
  /** Hides the player's own outline, to judge a dive the way an enemy would. */
  enemyView = false;
  private readonly auto: AutoQuality;
  private graphics: Graphics = 'auto';
  /** How long a picture takes, smoothed. */
  private ms = 16;
  /** What was drawn last, to draw it again when the size changes behind the pause menu. */
  private shown: [Frame, View] | null = null;
  /** The boat to look over the shoulder of in a replay. */
  killer = -1;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly foam: FoamField;
  private readonly film = new OilFilm(FIELD_HALF);
  private readonly boatAt = new THREE.Vector3();
  private readonly tint: WakeTint;
  private readonly levels: typeof QUALITY | typeof PHONE_QUALITY;
  private readonly water: Water;
  /** One for each map that has been shown. */
  private readonly bays = new Map<string, Bay>();
  private bay!: Bay;
  readonly weather: Weather;
  private readonly finish: Finish;
  private readonly boats = new Map<number, BoatView>();
  private readonly arsenal: Arsenal;
  private readonly supply: SupplyShip;
  private readonly spot = new THREE.Vector3();
  /** The window's size. Asking the browser each time makes it lay out the whole page. */
  readonly size = { width: 1, height: 1 };
  private readonly effects: Effects;
  /** Shadows of fixed things are drawn once, and again when textures have arrived. */
  private shadowsDue = 0;
  /** When a sinking rig is gone and must lose its shadow. */
  private shadowsAt = Infinity;

  constructor(container: HTMLElement, private readonly world: World, private me = 0, private readonly phone = false) {
    if (phone) detail.slant = 4;
    this.levels = phone ? PHONE_QUALITY : QUALITY;
    this.auto = new AutoQuality(this.levels.length - 1);
    this.foam = new FoamField(FIELD_HALF, phone ? 1024 : 2048, phone ? 1 / 40 : 0);
    this.tint = new WakeTint(FIELD_HALF, phone ? 512 : 1024);
    this.renderer = new THREE.WebGLRenderer({ antialias: false, depth: false, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.autoUpdate = false;
    container.append(this.renderer.domElement);

    this.weather = new Weather(world, this.scene, phone ? 2048 : 4096, phone ? 0.7 : 1);

    this.water = new Water(world.config.map, world.config.sea, world.config.match, world.phases);
    this.arsenal = new Arsenal(world);
    this.supply = new SupplyShip(world);
    this.effects = new Effects(world, this.foam, this.water, this.tint);
    const dyes = new Map<string, THREE.Color | null>();
    this.effects.dye = (id) => {
      const look = lookOf(id);
      if (!look) return null;
      if (!dyes.has(look)) { const { color } = lookItem('wake', readLook(look).wake); dyes.set(look, color ? new THREE.Color(color) : null); }
      return dyes.get(look)!;
    };
    this.effects.paint = (id) => { const v = this.boats.get(id); return v ? new THREE.Color(v.color) : null; };
    this.scene.add(this.weather.group, makeHills(), this.water.group, this.arsenal.group, this.supply.group, this.effects.particles.mesh, this.effects.light);

    this.finish = new Finish(this.renderer, this.scene, this.rig.camera, phone);

    this.setPlace();
    this.applyQuality();
    addEventListener('resize', () => { this.applyQuality(); this.redraw(); });
  }

  async load(): Promise<void> {
    const [sky] = await Promise.all([loadSky(this.renderer, this.scene), this.bay.ready]);
    this.scene.add(sky);
    // The sky photo sets its own brightness when it arrives.
    this.weather.set();
    this.shadowsDue = 2;
  }

  /** Shows the map and weather the world has now. */
  setPlace(): void {
    const map = this.world.place;
    let bay = this.bays.get(map.id);
    if (!bay) {
      this.bays.set(map.id, (bay = new Bay(this.world, map)));
      this.scene.add(bay.group);
      void bay.ready.then(() => { this.shadowsDue = 2; });
    }
    for (const b of this.bays.values()) b.group.visible = b === bay;
    this.bay = bay;
    this.water.setMap(map);
    dry.value = map.dam ? map.dam.z + 3 : 1e6;
    this.weather.set();
    this.shadowsDue = 2;
  }

  get frameMs(): number {
    return this.ms;
  }

  get quality(): number {
    return { auto: this.auto.level, high: 0, medium: 1, low: LOW[this.phone ? 'phone' : 'desktop'] }[this.graphics];
  }

  get qualityName(): string {
    return this.levels[this.quality]!.name;
  }

  /** Size of the picture, in dots. */
  get drawn(): string {
    return this.finish.drawn;
  }

  /** Called when automatic picks another step. */
  onLevel: (level: number) => void = () => {};

  /** Where automatic begins. */
  startAt(level: number): void {
    this.auto.level = Math.max(0, Math.min(this.levels.length - 1, Math.floor(level) || 0));
    this.applyQuality();
  }

  /** The player's choice. Automatic follows the speed of the device. */
  setGraphics(to: Graphics): void {
    if (to === this.graphics) return;
    this.graphics = to;
    this.applyQuality();
    this.redraw();
  }

  /** A new size empties the picture, and behind the pause menu nothing else would fill it. */
  private redraw(): void {
    if (this.shown) this.render(this.shown[0], 0.001, this.shown[1], 0);
  }

  private applyQuality(): void {
    const q = this.levels[this.quality]!;
    const ratio = Math.min(devicePixelRatio, q.ratio);
    // The sea and boats are drawn at one size, and the last step fills a finer screen and sharpens it.
    const screen = Math.min(devicePixelRatio, Math.max(ratio, this.phone ? 2 : 1));
    this.renderer.setPixelRatio(screen);
    const width = this.size.width = innerWidth, height = this.size.height = innerHeight;
    this.renderer.setSize(width, height);
    this.finish.resize(width, height, ratio, q.rich, this.phone || screen > ratio * 1.05 ? 0.35 : 0);
    detail.reach = q.reach;
    this.water.setQuality(q.grid);
    this.effects.particles.density = q.particles;
    this.rig.camera.aspect = width / height;
    this.rig.camera.updateProjectionMatrix();
  }

  /** Takes a boat away for good, and gives its memory on the graphics chip back. */
  private scrap(v: BoatView): void {
    this.scene.remove(v.group);
    v.group.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      o.geometry.dispose();
      for (const m of [o.material].flat() as THREE.Material[]) m.dispose();
    });
  }

  private view({ id, type }: BoatState): BoatView {
    let v = this.boats.get(id);
    // The player's own boat keeps its colours in a team.
    const color = id === this.me ? captainColor(id) : colorOf(this.world, id);
    const look = lookOf(id);
    if (v && (v.type !== type || v.color !== color || v.look !== look)) {
      this.scrap(v);
      v = undefined;
    }
    if (!v) {
      v = new BoatView(this.world, color, id === this.me, type, look);
      this.boats.set(id, v);
      this.scene.add(v.group);
    }
    return v;
  }

  onEvent(e: GameEvent, frame: Frame): void {
    const b = frame.boats.find((o) => o.id === e.boat);
    this.effects.onEvent(e, b);
    this.bay.onEvent(e, frame.time);
    const view = this.boats.get(e.boat);
    const own = e.boat === this.me;
    const me = frame.boats.find((o) => o.id === this.me);
    const near = me ? clamp(1 - Math.hypot(e.x - me.x, e.z - me.z) / 45, 0, 1) : 0;
    let kick = 0;
    if (e.type === 'land') { view?.bounce(clamp(e.impact * 0.12, 0.2, 1)); kick = clamp((e.impact - 4) / 14, 0, 0.6); }
    if (e.type === 'bump') { view?.bounce(0.8); kick = clamp(e.impact / 20, 0.2, 0.8); }
    if (e.type === 'surfaced') { view?.bounce(-1); kick = 0.4; }
    if (e.type === 'boost') view?.bounce(-0.5 * e.level);
    if (e.type === 'fire') { view?.bounce(b && b.rapid > 0 ? 0.12 : 0.35); kick = b && b.rapid > 0 ? 0.08 : 0.22; }
    if (e.type === 'hit') { view?.bounce(0.7); view?.hit(clamp(e.amount / 11, 0.5, 1.3)); kick = clamp(e.amount / 35, 0.35, 0.9);
      if (e.by === this.me && !own) this.rig.kick(clamp(e.amount / 90, 0.07, 0.3));
      const from = frame.boats.find((o) => o.id === e.by);
      if (from && b && from !== b) {
        const dx = from.x - b.x, dz = from.z - b.z, d = Math.max(1, Math.hypot(dx, dz)), s = Math.sin(b.heading), c = Math.cos(b.heading), push = clamp(e.amount / 12, 0.5, 1.7);
        view?.shove(((dx * s + dz * c) / d) * push * 1.1, ((dx * c - dz * s) / d) * push * 1.9);
      }
    }
    if (e.type === 'ram') { view?.bounce(0.9); view?.hit(0.4); kick = clamp(e.impact / 30, 0.2, 0.8); }
    if (e.type === 'ram' && e.other === this.me) this.rig.kick(kick);
    if (own) this.rig.kick(kick);
    // Blasts shake everyone close by.
    if (e.type === 'explode' || e.type === 'sink' || e.type === 'supplySunk' || e.type === 'crash') this.rig.kick(near * 0.75);
    if (e.type === 'break' && e.kind !== 'floe') { this.rig.kick(near * (e.kind === 'rig' ? 1.4 : 0.8)); }
    if (e.type === 'break' && e.kind === 'pier') this.shadowsAt = frame.time + 2.5;
    if (e.type === 'break' && (e.kind === 'berg' || e.kind === 'wall')) this.shadowsAt = frame.time + 1.8;
    if (e.type === 'mend' && e.piece.startsWith('wall')) this.shadowsAt = frame.time;
    if (e.type === 'break' && e.kind === 'rig') this.shadowsAt = frame.time + 5.2;
    if (own && e.type === 'respawn') this.rig.snap();
  }

  /** Another boat is the player's now, as in a match on another device. */
  setMe(id: number): void {
    if (id === this.me) return;
    this.me = id;
    for (const v of this.boats.values()) this.scrap(v);
    this.boats.clear();
  }

  /** Call when a new fight starts. */
  reset(): void {
    this.effects.reset();
    this.shadowsAt = Infinity;
    this.shadowsDue = 1;
    this.rig.snap();
  }

  /** Where a point in the bay is on screen, in pixels. Null when behind the camera. */
  project(x: number, y: number, z: number): { x: number; y: number } | null {
    const p = this.spot.set(x, y, z).project(this.rig.camera);
    return p.z > 1 || p.z < -1 ? null : { x: (p.x * 0.5 + 0.5) * this.size.width, y: (0.5 - p.y * 0.5) * this.size.height };
  }

  /** `real` is the time since the last picture, when the frame itself runs slower. */
  render(frame: Frame, dt: number, view: View, real = dt): void {
    if (real > 0) this.ms += (real * 1000 - this.ms) * 0.05;
    // It only judges the pictures it chose itself.
    if (real > 0 && this.graphics === 'auto' && this.auto.update(real)) { this.applyQuality(); this.onLevel(this.auto.level); }
    this.shown = [frame, view];
    const { time } = frame;
    const b = frame.boats.find((o) => o.id === this.me)!;
    this.water.syncSea(this.world.config.sea);
    this.water.syncEvent(this.world.sea(time));
    const { guns, config: { match } } = this.world;
    // The post for the fort guns looks like a zone. Blue is ours, red is not.
    const side = (id: number) => (id === this.me || !this.world.boats.some((o) => o.id === id && o.team !== b.team) ? 0 : 1);
    const post = !guns || !this.world.timed ? [] : [{ ...guns, owner: guns.owner < 0 ? -1 : side(guns.owner), hold: guns.owner >= 0 ? (guns.left / match.guns.time) * (side(guns.owner) ? -1 : 1) : guns.hold * (side(guns.by) ? -1 : 1) }];
    this.water.zones([...this.world.zones, ...post]);
    const fuses = this.world.pieces.filter((p) => p.state === 'fuse').flatMap((p) => {
      const { blast, fuse, calve } = this.world.config.breaks[p.kind]!, progress = 1 - p.left / fuse!;
      // A half of the pier is long, so it gets two rings.
      return (p.kind === 'pier' ? [-5.2, 5.2] : [0]).map((d) => ({ x: p.atX + d, z: p.atZ, radius: blast?.radius ?? calve?.radius ?? (p.kind === 'pier' ? 5.4 : 3.8), progress, own: false }));
    });
    this.water.marks([...fuses, ...[...frame.strikes].sort((p, q) => Math.hypot(p.x - b.x, p.z - b.z) - Math.hypot(q.x - b.x, q.z - b.z))
      .map((s) => ({ x: s.x, z: s.z, radius: s.radius, progress: 1 - s.left / s.delay, own: s.by === this.me }))]);
    for (const [id, v] of this.boats) v.group.visible = frame.boats.some((o) => o.id === id);
    for (const o of frame.boats) this.view(o).update(o, time, dt, o.id === this.me ? !this.enemyView : this.world.lit(o, time), o.id !== this.me && this.world.dark(b, o, time));
    if (view === 'replay') this.rig.film(b, frame.boats.find((o) => o.id === this.killer), this.world, time, dt);
    else this.rig.update(b, this.world, time, dt, view);
    this.rig.camera.updateMatrixWorld();
    this.arsenal.update(frame, this.me, dt, this.rig.camera);
    this.effects.update(frame, this.me, dt, this.rig.camera);
    this.supply.update(frame);
    if (time > this.shadowsAt) { this.shadowsAt = Infinity; this.shadowsDue = 1; }
    this.bay.update(time, dt, this.rig.camera, this.shadowsDue > 0);
    this.weather.update(time, dt, this.rig.camera);
    skyTime.value = time;
    const { lamp } = this.world.config.map, { storm } = this.world.config.match;
    this.water.beam(lamp.x, lamp.z, this.world.beamAngle(time), this.weather.storm ? 1 : 0, storm.beamWidth, storm.beamReach);
    this.film.update(dt, this.world.slicks, this.world.fires);
    this.water.film(this.film);
    focus.value.set(b.x, b.y + 0.5, b.z);
    if (this.shadowsDue > 0) { this.shadowsDue--; this.renderer.shadowMap.needsUpdate = true; }
    this.foam.update(this.renderer, dt);
    this.tint.update(this.renderer, dt);
    this.water.tint(this.tint);

    const shadows = frame.boats.filter((o) => !o.sunk && o.submerge < 0.95)
      .sort((p, q) => Math.hypot(p.x - b.x, p.z - b.z) - Math.hypot(q.x - b.x, q.z - b.z)).slice(0, 4)
      .map((o) => {
        const gap = Math.max(0, o.y - this.world.seaHeightAt(o.x, o.z, time));
        return { x: o.x, z: o.z, heading: o.heading, size: 1 + gap * 0.06, strength: (1 - o.submerge) * clamp(0.6 - gap * 0.05, 0.25, 0.6) };
      });
    this.water.update(time, this.foam.texture, shadows);
    const on = this.boatAt.set(b.x, b.y + 1, b.z).project(this.rig.camera);
    this.finish.sharpAt(on.x / 2 + 0.5, on.y / 2 + 0.5);
    this.finish.render(time, dt, b.boostTime > 0 && !b.sunk ? (b.boostPower > this.world.config.handling.boostSmall ? 1 : 0.75) : 0, isUnder(b) && !b.sunk ? 1 : 0);
  }
}
