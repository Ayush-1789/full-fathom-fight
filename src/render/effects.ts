import * as THREE from 'three';
import { isUnder, showsBubbles } from '../core/dive';
import { clamp, lerp } from '../core/math';
import type { BoatState, GameEvent } from '../core/types';
import type { World } from '../core/world';
import type { Frame } from '../session/localSession';
import type { FoamField } from './foamField';
import { Look, Particles, type ParticleOptions } from './particles';
import { strikeAt } from './arsenal';
import type { WakeTint } from './wakeTint';
import type { Water } from './water';

const HOT = [9, 5, 1.6] as const;
const LAMP = [1, 0.69, 0.36] as const;
const PLATE = [0.14, 0.15, 0.17] as const;
const STEAM = [0.5, 0.52, 0.54] as const;
const COLD = [0.8, 3.6, 9] as const;
const FLASH = [1.5, 1.5, 1.5] as const;
const FIRE = [1, 1, 1] as const;
const DARK = [0.045, 0.045, 0.05] as const;
const GREY = [0.26, 0.27, 0.29] as const;
const SIGNAL = [0.42, 0.11, 0.02] as const;
const ICE = [0.72, 0.9, 1.02] as const;
const rnd = (a = 1) => (Math.random() * 2 - 1) * a;

/** A bit of foam pushed outwards by the hull. Many together make the V of a wake. */
interface Ripple { x: number; z: number; vx: number; vz: number; age: number; strength: number }
const RIPPLE_LIFE = 1.5;

interface Ring { x: number; z: number; age: number; life: number; from: number; to: number; strength: number }
/** A burning piece in the air, with smoke behind it. */
interface Chunk { x: number; y: number; z: number; vx: number; vy: number; vz: number; left: number; due: number; size: number; hot: boolean }
interface Trail { x: number; z: number; carry: number; spray: number }

/** Turns boat movement and core events into foam, rings, fire and spray. */
export class Effects {
  readonly particles = new Particles();
  /** One light that jumps to the newest flash, so explosions light up nearby boats. */
  readonly light = new THREE.PointLight('#ff9b4a', 0, 60, 1.6);
  private readonly rings: Ring[] = [];
  private readonly ripples: Ripple[] = [];
  private readonly chunks: Chunk[] = [];
  private readonly trails = new Map<number, Trail>();
  /** The wake colour of a boat, for those who have one. */
  dye: (id: number) => THREE.Color | null = () => null;
  /** The paint of a boat, for pieces that fly off it. */
  paint: (id: number) => THREE.Color | null = () => null;
  /** Later parts of a big explosion. */
  /** Holes from shells. They smoke for a moment, and move along with the boat. */
  private readonly wounds: { boat: number; ahead: number; side: number; left: number; due: number }[] = [];
  private readonly later: { left: number; act: () => void }[] = [];

  constructor(private readonly world: World, private readonly foam: FoamField, private readonly water: Water, private readonly tint: WakeTint) {}

  /** Forgets where boats were, so a new fight draws no wake across the bay. */
  reset(): void {
    this.particles.clear();
    this.trails.clear();
    this.ripples.length = this.rings.length = this.later.length = this.chunks.length = this.wounds.length = 0;
  }

  private flash(x: number, y: number, z: number, power: number): void {
    if (power < this.light.intensity) return;
    this.light.position.set(x, y + 1.2, z);
    this.light.intensity = power;
  }

  /** A splash: heavy drops that fall back and mist that hangs in the air. */
  private burst(x: number, z: number, power: number, out: number, up: number, vx = 0, vz = 0, from = 1.4): void {
    const y = this.world.seaHeightAt(x, z);
    for (let i = 0; i < 34 * power; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = out * (0.3 + Math.random() * 0.9);
      const thrown = i % 3 === 0, k = thrown ? 0.55 : 1;
      this.particles.spawn({
        look: thrown ? Look.Jet : Look.Spray, x: x + Math.sin(a) * from, y: y + 0.1, z: z + Math.cos(a) * from,
        vx: Math.sin(a) * r * k + vx, vy: up * (0.35 + Math.random() * 0.8) * (thrown ? 1.25 : 1), vz: Math.cos(a) * r * k + vz,
        size: 0.35 + Math.random() * 0.5 * Math.min(1.5, power), grow: 0.9, life: 0.8 + Math.random() * 0.7, alpha: 0.9, floor: y,
      });
    }
    for (let i = 0; i < 14 * power; i++) {
      const a = Math.random() * Math.PI * 2;
      this.particles.spawn({
        look: Look.Mist, x: x + Math.sin(a) * 1.5, y: y + 0.6, z: z + Math.cos(a) * 1.5,
        vx: Math.sin(a) * out * 0.5 + vx * 0.7, vy: up * (0.15 + Math.random() * 0.35), vz: Math.cos(a) * out * 0.5 + vz * 0.7,
        size: 1 + Math.random(), grow: 2.2, life: 1 + Math.random() * 0.8, alpha: 0.3, gravity: 3, drag: 1.4,
      });
    }
  }

  private sparks(x: number, y: number, z: number, count: number, speed: number, size = 0.05): void {
    for (let i = 0; i < count; i++) {
      this.particles.spawn({ look: Look.Spark, x, y, z, vx: rnd(speed), vy: Math.random() * speed * 0.9, vz: rnd(speed), size, life: 0.4 + Math.random() * 0.6, color: HOT });
    }
  }

  /** Sparks thrown one way, as from a hit on steel. */
  private spit(x: number, y: number, z: number, way: readonly [number, number, number], count: number, speed: number, floor: number, size = 0.045): void {
    for (let i = 0; i < count; i++) {
      const k = speed * (0.25 + Math.random());
      this.particles.spawn({ look: Look.Spark, x, y, z, vx: way[0] * k + rnd(speed * 0.34), vy: way[1] * k + rnd(speed * 0.27) + speed * 0.3 * Math.random(), vz: way[2] * k + rnd(speed * 0.34), size: size * (0.7 + Math.random() * 0.6), life: 0.3 + Math.random() * 0.55, gravity: 11, drag: 1.1, floor, color: HOT });
    }
  }

  /** Torn pieces of plating. The first few burn and leave smoke behind them. */
  private fling(x: number, y: number, z: number, count: number, speed: number, size: number, burning: number, floor: number, paint: THREE.Color | null = null, vx = 0, vz = 0): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * 6.283, r = speed * (0.3 + Math.random() * 0.8), s = size * (0.5 + Math.random() * 0.8);
      const c = { x, y, z, vx: Math.sin(a) * r + vx, vy: speed * (0.55 + Math.random() * 0.75), vz: Math.cos(a) * r + vz };
      this.particles.spawn({ look: Look.Shard, ...c, size: s, life: 2.4, gravity: 14, drag: 0.12, floor, color: i % 3 === 1 && paint ? [lerp(PLATE[0], paint.r, 0.14), lerp(PLATE[1], paint.g, 0.14), lerp(PLATE[2], paint.b, 0.14)] : PLATE });
      if (i < burning && this.chunks.length < 40) this.chunks.push({ ...c, left: 2.4, due: 0, size: s, hot: Math.random() < 0.7 });
    }
  }

  private flyChunks(dt: number): void {
    for (let i = this.chunks.length - 1; i >= 0; i--) {
      // Flies exactly as the piece itself does.
      const c = this.chunks[i]!, keep = Math.exp(-0.12 * dt);
      c.left -= dt;
      c.vy -= 14 * dt;
      c.vx *= keep; c.vy *= keep; c.vz *= keep;
      c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt;
      if (c.left < 0 || c.y < this.world.seaHeightAt(c.x, c.z)) {
        this.chunks.splice(i, 1);
        if (c.left > 0) {
          for (let k = 0; k < 5; k++) this.particles.spawn({ look: Look.Jet, x: c.x, y: c.y, z: c.z, vx: rnd(1), vy: 2.5 + Math.random() * 3, vz: rnd(1), size: 0.16 + Math.random() * 0.14, grow: 0.5, life: 0.5 + Math.random() * 0.2, alpha: 0.8, floor: c.y });
          this.addRing(c.x, c.z, 0.2, 1.8, 0.5, 0.6);
        }
        continue;
      }
      for (c.due += dt; c.due > 0.03; c.due -= 0.03) {
        const x = c.x - c.vx * c.due, y = c.y - c.vy * c.due, z = c.z - c.vz * c.due;
        this.particles.spawn({ look: Look.Smoke, x, y, z, vx: c.vx * 0.08 + rnd(0.3), vy: c.vy * 0.08 + 0.4, vz: c.vz * 0.08 + rnd(0.3), size: c.size * 0.8, grow: 1.1, life: 0.5 + Math.random() * 0.5, alpha: 0.5, color: DARK, gravity: -0.5, drag: 1.5 });
        if (c.hot && c.left > 1.3) this.particles.spawn({ look: Look.Fire, x, y, z, vx: c.vx * 0.3, vy: c.vy * 0.3, vz: c.vz * 0.3, size: c.size * 0.9, grow: 0.3, life: 0.13 + Math.random() * 0.1, color: FIRE, gravity: 0, drag: 1 });
      }
    }
  }

  private glow(x: number, y: number, z: number, size: number, life: number, vx = 0, vz = 0): void {
    this.particles.spawn({ look: Look.Glow, x, y, z, vx, vy: 0, vz, size, life, color: LAMP, gravity: 0, drag: 0 });
  }

  /** A flash, a ball of fire that turns into rolling smoke, sparks, and pieces that fly. */
  private explosion(x: number, y: number, z: number, size: number, paint: THREE.Color | null = null): void {
    const { particles } = this, root = Math.sqrt(size), sea = this.world.seaHeightAt(x, z), h = y + size * 1.15, big = size > 0.85;
    const ball = (px: number, py: number, pz: number, q: number, film: number) => particles.spawn({ look: Look.Blast, x: px, y: py, z: pz, vx: rnd(0.3), vy: 0.9 * root, vz: rnd(0.3), size: 4.1 * q, grow: 0.45 * q, life: 0.75 + 0.7 * root, color: FIRE, gravity: -0.4, drag: 1, film });
    this.glow(x, h, z, 7 * root, 0.17);
    ball(x, h, z, size, big ? 0 : 1);
    // A large one goes off in a few places, one just after the other.
    for (let i = 0; big && i < (size > 2.4 ? 4 : 2); i++) {
      const a = Math.random() * 6.283, q = size * (0.45 + Math.random() * 0.28), up = h + (0.2 + rnd(0.5)) * size;
      this.later.push({ left: 0.05 + i * 0.07, act: () => ball(x + Math.sin(a) * 1.5 * size, up, z + Math.cos(a) * 1.5 * size, q, i % 2 ? 0 : 1) });
    }
    for (let i = 0; i < 18 * size; i++) {
      const a = Math.random() * 6.283, up = 0.1 + Math.random() * 0.9, out = Math.sqrt(1 - up * up), v = (9 + 9 * root) * (0.35 + Math.random()), dx = Math.sin(a) * out, dz = Math.cos(a) * out;
      particles.spawn({ look: Look.Spark, x: x + dx * size * 0.6, y: h + up * size * 0.6, z: z + dz * size * 0.6, vx: dx * v, vy: up * v, vz: dz * v, size: 0.04 + Math.random() * 0.035 * root, life: 0.45 + Math.random() * 0.8, color: HOT, gravity: 10, drag: 1, floor: sea });
    }
    this.fling(x, h, z, Math.round(3 + 6 * size), 6 + 4.5 * root, 0.13 + 0.1 * root, big ? 2 + Math.floor(size * 2) : 0, sea, paint);
    // Air pushed out flat over the water
    if (big && y < sea + 6) for (let i = 0; i < 12 * root; i++) {
      const a = Math.random() * 6.283, r = (11 + Math.random() * 6) * root;
      particles.spawn({ look: Look.Mist, x: x + Math.sin(a) * size, y: sea + 0.5, z: z + Math.cos(a) * size, vx: Math.sin(a) * r, vy: 0.5 + Math.random(), vz: Math.cos(a) * r, size: 0.9 * root, grow: 3, life: 0.6 + Math.random() * 0.5, alpha: 0.3, color: STEAM, gravity: 0, drag: 2.6 });
    }
    this.flash(x, y, z, 1100 * size);
  }

  private addRing(x: number, z: number, from: number, to: number, life: number, strength = 1): void {
    this.rings.push({ x, z, age: 0, life, from, to, strength });
  }

  /** Splinters of ice and a burst of water. */
  private crack(x: number, z: number): void {
    const y = this.world.seaHeightAt(x, z);
    this.burst(x, z, 1.1, 7, 6);
    this.addRing(x, z, 2, 9, 0.7, 0.9);
    this.foam.stamp(x, z, 6, 0.6);
    for (let i = 0; i < 46; i++) {
      const a = Math.random() * 6.283, r = 4 + Math.random() * 11;
      this.particles.spawn({ look: Look.Spray, x: x + Math.sin(a) * 3, y: y + 0.6, z: z + Math.cos(a) * 3, vx: Math.sin(a) * r, vy: 3 + Math.random() * 8, vz: Math.cos(a) * r, size: 0.12 + Math.random() * 0.3, life: 0.9 + Math.random() * 0.6, color: ICE, drag: 0.3, floor: y });
    }
  }

  /** Small ice breaks loose high up, before the tower follows. */
  private crumbs(p: { x: number; z: number }, count: number): void {
    for (let i = 0; i < count; i++) this.particles.spawn({ look: i % 3 ? Look.Spray : Look.Mist, x: p.x + rnd(4.5), y: 9 + rnd(5), z: p.z + rnd(4.5), vx: rnd(4), vy: rnd(2), vz: rnd(4), size: i % 3 ? 0.15 + Math.random() * 0.4 : 1.2, grow: i % 3 ? 0 : 1.6, life: 1.2 + Math.random() * 0.7, alpha: i % 3 ? 1 : 0.35, color: ICE, gravity: i % 3 ? 12 : 3, floor: 0 });
  }

  /** The tower hits the water. A wall of spray runs out with the wave. */
  private icefall(x: number, z: number, kind: string): void {
    const { radius, wave } = this.world.config.breaks[kind]!.calve!;
    this.burst(x, z, 4.2, 9, 22, 0, 0, 6);
    this.burst(x, z, 2.4, 15, 10, 0, 0, 7);
    this.crack(x, z);
    this.foam.stamp(x, z, radius + 3, 0.95);
    for (const [late, strength] of [[0, 1], [0.05, 0.95], [0.1, 0.8]] as const) this.addRing(x, z, -late * wave.speed, wave.radius, wave.radius / wave.speed, strength);
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * 6.283, s = Math.sin(a), c = Math.cos(a), v = wave.speed * (0.92 + Math.random() * 0.16);
      this.particles.spawn({ look: Look.Spray, x: x + s * 5, y: 0.6, z: z + c * 5, vx: s * v, vy: 3.5 + Math.random() * 3.5, vz: c * v, size: 0.7 + Math.random() * 0.8, grow: 2.2, life: 0.85 + Math.random() * 0.25, alpha: 0.85, drag: 0.25, gravity: 8, floor: 0 });
    }
    for (let i = 0; i < 5; i++) this.later.push({ left: 0.2 + i * 0.16, act: () => { const px = x + rnd(radius * 0.7), pz = z + rnd(radius * 0.7); this.burst(px, pz, 1.4, 5, 9); this.foam.stamp(px, pz, 4, 0.9); } });
  }

  /** One great blast, then smaller ones run through the falling rig. */
  private blowRig(x: number, z: number): void {
    this.explosion(x, 9, z, 4.6);
    this.burst(x, z, 3.4, 13, 15, 0, 0, 7);
    this.addRing(x, z, 4, this.world.config.breaks.rig!.blast!.radius, 0.9);
    this.addRing(x, z, 2, 18, 1.2, 0.8);
    this.foam.stamp(x, z, 12, 0.8);
    this.flash(x, 14, z, 7000);
    for (let i = 0; i < 9; i++) {
      this.later.push({ left: 0.16 + i * 0.27 + Math.random() * 0.2, act: () => {
        const px = x + rnd(8), pz = z + rnd(8), y = Math.max(1, 15 - i * 1.6 + rnd(3));
        this.explosion(px, y, pz, 1.5 + Math.random() * 1.6);
        if (i > 4) this.burst(px, pz, 1.8, 6, 12);
      } });
    }
    this.fling(x, 11, z, 34, 15, 0.5, 9, 0, new THREE.Color(0.42, 0.24, 0.02));
  }

  /** The deck falls part by part, with water and dust thrown up. */
  private dropPier(x: number, z: number): void {
    this.addRing(x, z, 3, 16, 1.1, 0.8);
    for (let i = 0; i < 4; i++) {
      this.later.push({ left: 0.5 + ((i * 2 + 1) % 4) * 0.13, act: () => {
        const px = x + (i - 1.5) * 5.3;
        this.burst(px, z, 1.9, 6, 12, 0, 0, 2.4);
        this.foam.stamp(px, z, 5, 0.85);
      } });
    }
    this.dust(x, 3, z, 9, 26);
  }

  private dust(x: number, y: number, z: number, wide: number, count: number): void {
    for (let i = 0; i < count; i++) this.particles.spawn({ look: Look.Smoke, x: x + rnd(wide), y: y + rnd(0.6), z: z + rnd(2.6), vx: rnd(2), vy: 0.5 + Math.random() * 1.5, vz: rnd(3), size: 0.8 + Math.random(), grow: 1.6, life: 1.1 + Math.random() * 1.2, alpha: 0.4, color: GREY, gravity: 0.4, drag: 1.6 });
  }

  /** Wake, funnel smoke and fire of the supply ship. */
  private supply(f: Frame, dt: number): void {
    const s = f.supply;
    if (!s) return;
    const sin = Math.sin(s.heading), cos = Math.cos(s.heading), at = (d: number, side = 0) => [s.x + sin * d + cos * side, s.z + cos * d - sin * side] as const;
    if (s.down < 0) {
      for (const side of [-2.2, 2.2]) { const [x, z] = at(9, side); this.foam.stamp(x, z, 1.5, 1.5 * dt); }
      const [x, z] = at(-14);
      this.foam.stamp(x, z, 2.6, 3 * dt);
      const [bx, bz] = at(13);
      if (Math.random() < dt * 40) for (const side of [-1, 1]) this.particles.spawn({ look: Look.Spray, x: bx, y: 0.5, z: bz, vx: sin * 7 + cos * side * 4, vy: 2 + Math.random() * 2, vz: cos * 7 - sin * side * 4, size: 0.5, grow: 1.2, life: 0.7, alpha: 0.7 });
      const [fx, fz] = at(-12);
      if (Math.random() < dt * 9) this.particles.spawn({ look: Look.Smoke, x: fx, y: 8.6, z: fz, vx: rnd(0.4), vy: 2, vz: rnd(0.4), size: 0.6, grow: 1.3, life: 2.2, alpha: 0.28, color: GREY, gravity: -0.4, drag: 0.5 });
    }
    const hurt = s.down >= 0 ? 1 : 1 - s.health / this.world.config.match.supply.health;
    if (hurt < 0.2) return;
    for (let n = dt * hurt * 46; n > Math.random(); n--) {
      const [x, z] = at(rnd(7) - 2, rnd(1.4)), y = 3.6 + Math.random();
      if (Math.random() < 0.4) this.particles.spawn({ look: Look.Flame, x, y: y - 0.5, z, vx: rnd(0.4), vy: 0.6 + Math.random(), vz: rnd(0.4), size: 1.4 + Math.random() * 1.3, grow: 0.8, life: 0.6 + Math.random() * 0.5, alpha: 0.9, color: FIRE, gravity: -1, drag: 0.8 });
      else this.particles.spawn({ look: Look.Smoke, x, y: y + 1, z, vx: 1 + rnd(0.8), vy: 3 + Math.random() * 2, vz: 0.6 + rnd(0.8), size: 1.1, grow: 2, life: 2 + Math.random() * 1.4, alpha: 0.4, color: DARK, gravity: -0.6, drag: 0.6 });
    }
  }

  /** Smoke behind rockets, and an orange signal over crates of the supply ship. */
  private trailsOf(f: Frame, dt: number): void {
    for (const s of f.strikes) {
      if (s.cause !== 'rocket') continue;
      const p = strikeAt(s, this.world.config.combat.barrage.delay, 0);
      if (!p) continue;
      for (let n = dt * 70; n > Math.random(); n--) this.particles.spawn({ look: Look.Smoke, x: p.x + rnd(0.15), y: p.y, z: p.z + rnd(0.15), vx: rnd(0.4), vy: rnd(0.4), vz: rnd(0.4), size: 0.35, grow: 1, life: 0.7 + Math.random() * 0.4, alpha: 0.4, color: GREY, gravity: -0.2, drag: 1 });
      this.particles.spawn({ look: Look.Spark, x: p.x, y: p.y, z: p.z, vx: rnd(1), vy: rnd(1), vz: rnd(1), size: 0.16, life: 0.12, color: HOT, gravity: 0 });
    }
    for (const c of f.crates) {
      if (c.left === undefined || Math.random() > dt * 12) continue;
      this.particles.spawn({ look: Look.Smoke, x: c.x, y: this.world.seaHeightAt(c.x, c.z) + 1.4, z: c.z, vx: 2.2 + rnd(0.3), vy: 1.9 + Math.random() * 0.6, vz: 1.1 + rnd(0.3), size: 0.35, grow: 0.9, life: 2.4, alpha: 0.42, color: SIGNAL, gravity: -0.3, drag: 0.4 });
    }
  }

  /** Flames and black smoke over burning oil, on damaged rigs and before one blows up. */
  private blaze(dt: number, eye: THREE.Vector3): void {
    const flame = (x: number, y: number, z: number, wide: number, size: number, rate: number) => {
      const far = Math.hypot(x - eye.x, z - eye.z);
      if (far > 260) return;
      for (let n = dt * rate * clamp(1.3 - far / 200, 0.3, 1); n > Math.random(); n--) {
        const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * wide, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r;
        if (Math.random() < 0.5) this.particles.spawn({ look: Look.Flame, x: px, y: y - 0.2, z: pz, vx: 0.5 + rnd(0.4), vy: 0.7 + Math.random(), vz: 0.3 + rnd(0.4), size: size * (1.5 + Math.random() * 1.5), grow: 0.8, life: 0.6 + Math.random() * 0.6, alpha: 0.9, color: FIRE, gravity: -1, drag: 0.8 });
        else this.particles.spawn({ look: Look.Smoke, x: px, y: y + 2 + Math.random() * 2, z: pz, vx: 1.5 + rnd(1), vy: 4 + Math.random() * 3, vz: 0.8 + rnd(1), size: size * 1.3, grow: 2.4, life: 2.4 + Math.random() * 1.8, alpha: 0.42, color: DARK, gravity: -0.6, drag: 0.5 });
      }
    };
    // Many patches of burning oil share the same number of sparks, so phones keep up.
    const { fires } = this.world, share = Math.min(1, 9 / Math.max(1, fires.length));
    for (const f of fires) {
      const small = f.radius < 5;
      flame(f.x, this.world.seaHeightAt(f.x, f.z), f.z, f.radius * 0.8, small ? 1 : 1.15, Math.min(1, f.left / 2) * (small ? 24 * Math.max(share, 0.45) : 14 + f.radius * 4));
    }
    for (const p of this.world.pieces) {
      if (p.kind !== 'rig') continue;
      // A wreck keeps smoking.
      if (p.state === 'broken') { flame(p.o.x, 2.5, p.o.z, 3, 1, 5); continue; }
      const hurt = 1 - p.health / this.world.config.breaks.rig!.health;
      if (p.state === 'fuse') flame(p.o.x, 9.5, p.o.z, 8, 1.7, 75);
      else if (hurt > 0.2) flame(p.o.x + 4, 10.8, p.o.z + 2, 2.2, 1.1, hurt * 26);
    }
  }

  onEvent(e: GameEvent, b: BoatState | undefined): void {
    const { x, z } = e;
    const vx = (b?.vx ?? 0) * 0.45, vz = (b?.vz ?? 0) * 0.45;
    const y = b?.y ?? 0;
    const sea = () => this.world.seaHeightAt(x, z);
    switch (e.type) {
      case 'launch':
        this.burst(x, z, 0.45, 3, 5, vx, vz);
        break;
      case 'land': {
        const k = Math.min(1.6, e.impact / 7);
        this.burst(x, z, 0.5 + 0.9 * k, 4 + 4 * k, 5 + 4 * k, vx, vz);
        this.addRing(x, z, 1.5, 6 + 3 * k, 0.7, 0.9);
        this.foam.stamp(x, z, 3 + 2 * k, 0.7);
        break;
      }
      case 'bump':
        this.burst(x, z, 0.7, 5, 6);
        this.spit(x, y + 0.8, z, [0, 0.5, 0], 30, 11, sea());
        this.glow(x, y + 0.9, z, 2.2, 0.12);
        break;
      case 'diveStart':
        this.burst(x, z, 1.1, 5, 8, vx, vz);
        this.addRing(x, z, 1, 6, 0.8);
        this.foam.stamp(x, z, 4.5, 0.75);
        break;
      case 'surfaced':
        this.burst(x, z, 1.9, 7, 10, vx * 1.6, vz * 1.6, 2.8);
        this.addRing(x, z, 2, 10, 0.8);
        this.foam.stamp(x, z, 6, 0.95);
        break;
      case 'boost': {
        // The jets light with a bang: a flash, a ball of fire that stays behind, and a cone of sparks.
        const s = Math.sin(b?.heading ?? 0), c = Math.cos(b?.heading ?? 0), k = e.level === 2 ? 1 : 0.72, tx = x - s * 4.6, tz = z - c * 4.6;
        this.addRing(x, z, 1, e.level * 3 + 2, 0.45, 0.8);
        this.glow(tx, y + 0.5, tz, 3.6 * k, 0.2, vx * 2, vz * 2);
        for (const side of [-0.7, 0.7]) this.particles.spawn({ look: Look.Blast, x: tx + c * side - s * 0.8, y: y + 0.5, z: tz - s * side - c * 0.8, vx: vx * 1.3, vy: 1, vz: vz * 1.3, size: 1.7 * k, grow: 1.2, life: 0.55, alpha: 0.9, color: FIRE, gravity: 0, drag: 1, film: 1 });
        this.spit(tx, y + 0.5, tz, [-s, 0, -c], 26 * k, 13, sea(), 0.04);
        for (let i = 0; i < 8; i++) { const v = 3 + Math.random() * 5; this.particles.spawn({ look: Look.Mist, x: tx, y: y + 0.7, z: tz, vx: vx - s * v + rnd(4), vy: 1 + Math.random() * 2, vz: vz - c * v + rnd(4), size: 0.8, grow: 3, life: 0.6 + Math.random() * 0.4, alpha: 0.3, color: STEAM, gravity: 1, drag: 2 }); }
        this.flash(tx, y + 0.5, tz, 420 * k);
        break;
      }
      case 'fire': {
        const s = Math.sin(e.heading), c = Math.cos(e.heading);
        for (let i = 0; i < 5; i++) {
          this.particles.spawn({ look: Look.Fire, x: x + s * i * 0.25, y: e.y, z: z + c * i * 0.25, vx: vx * 2 + s * (4 + i * 4) + rnd(1), vy: rnd(0.8), vz: vz * 2 + c * (4 + i * 4) + rnd(1), size: 0.55 - i * 0.05, grow: 1.6, life: 0.12 + Math.random() * 0.1, color: FLASH, gravity: 0, drag: 4 });
          this.particles.spawn({ look: Look.Smoke, x, y: e.y, z, vx: vx + s * (2 + i * 2.2) + rnd(1), vy: 0.7 + rnd(0.5), vz: vz + c * (2 + i * 2.2) + rnd(1), size: 0.35, grow: 1.5, life: 0.7 + Math.random() * 0.5, alpha: 0.32, color: GREY, gravity: -0.4, drag: 2.4 });
        }
        this.glow(x + s * 0.6, e.y, z + c * 0.6, 1.7, 0.09, vx * 2, vz * 2);
        this.spit(x + s * 0.5, e.y, z + c * 0.5, [s, 0, c], 7, 20, sea(), 0.03);
        this.flash(x, e.y, z, 200);
        break;
      }
      case 'shotSplash':
        this.burst(x, z, 0.55, 1.6, 10, 0, 0, 0.2);
        for (let i = 0; i < 9; i++) this.particles.spawn({ look: Look.Jet, x: x + rnd(0.25), y: sea(), z: z + rnd(0.25), vx: rnd(0.7), vy: 7 + Math.random() * 7, vz: rnd(0.7), size: 0.45 + Math.random() * 0.35, grow: 0.7, life: 0.9 + Math.random() * 0.3, alpha: 0.9, floor: sea() });
        this.addRing(x, z, 0.3, 3, 0.6, 0.8);
        this.foam.stamp(x, z, 1.6, 0.6);
        break;
      case 'shotBlocked':
        this.explosion(x, e.y - 0.4, z, 0.45);
        // Chips fly off ice, so a hit shows from far away.
        if (this.world.pieces.some((p) => (p.kind === 'berg' || p.kind === 'wall') && Math.hypot(p.o.x - x, p.o.z - z) < (p.o.kind === 'circle' ? p.o.r : 0) + 2)) {
          for (let i = 0; i < 26; i++) this.particles.spawn({ look: i % 4 ? Look.Spray : Look.Mist, x, y: e.y, z, vx: rnd(8), vy: 1 + Math.random() * 7, vz: rnd(8), size: i % 4 ? 0.2 + Math.random() * 0.4 : 1.4, grow: i % 4 ? 0 : 2, life: 1 + Math.random() * 0.5, alpha: i % 4 ? 1 : 0.45, color: ICE, gravity: i % 4 ? 11 : 2, floor: 0 });
        }
        break;
      case 'hit': {
        // Steel answers a shell on the side it came from.
        const by = this.world.boats.find((o) => o.id === e.by && o.id !== e.boat), dx = (by?.x ?? x) - x, dz = (by?.z ?? z) - z, d = Math.hypot(dx, dz) || 1, bx = dx / d, bz = dz / d, px = x + bx * 1.1, pz = z + bz * 1.1, paint = this.paint(e.boat);
        if (e.cause === 'cannon') { this.explosion(px, e.y + 0.35, pz, 0.62, paint); this.spit(px, e.y + 1, pz, [bx * 0.86, 0.5, bz * 0.86], 34, 19, sea()); if (by && b && this.wounds.length < 12) { const s = Math.sin(b.heading), c = Math.cos(b.heading); this.wounds.push({ boat: b.id, ahead: (bx * s + bz * c) * 2.2, side: (bx * c - bz * s) * 0.9, left: 1.5, due: 0 }); } }
        else if (e.cause === 'ram' || e.cause === 'surfacing') { this.spit(px, e.y + 1, pz, [bx * 0.4, 0.92, bz * 0.4], 34, 14, sea()); this.fling(px, e.y + 1, pz, 7, 7, 0.2, 1, sea(), paint); }
        break;
      }
      case 'protected':
        for (let i = 0; i < 14; i++) this.particles.spawn({ look: Look.Spark, x, y: e.y + 1, z, vx: rnd(8), vy: rnd(8), vz: rnd(8), size: 0.05, life: 0.3, color: COLD, gravity: 0 });
        break;
      case 'ram':
        this.burst(x, z, 0.4 + Math.min(1, e.impact / 25), 5, 6);
        this.spit(x, sea() + 0.9, z, [0, 0.6, 0], clamp(e.impact * 2, 8, 60), 8 + e.impact * 0.35, sea());
        this.glow(x, sea() + 1, z, 1.5 + e.impact * 0.07, 0.13, vx, vz);
        for (let i = 0; i < e.impact * 0.3; i++) this.particles.spawn({ look: Look.Smoke, x: x + rnd(1), y: sea() + 1, z: z + rnd(1), vx: vx + rnd(2), vy: 1 + Math.random(), vz: vz + rnd(2), size: 0.5, grow: 1.6, life: 0.8 + Math.random() * 0.6, alpha: 0.3, color: GREY, gravity: -0.4, drag: 1.5 });
        break;
      case 'explode': {
        const size = e.kind === 'torpedo' ? 1.35 : e.kind === 'mortar' ? (e.small ? 1.1 : 1.8) : 1.15;
        const h = sea();
        this.burst(x, z, 1.6, 6, 15, 0, 0, 1.6);
        this.explosion(x, h, z, size);
        this.addRing(x, z, 1, 11, 0.7);
        this.addRing(x, z, 0.5, 6, 0.9, 0.9);
        this.foam.stamp(x, z, 6, 0.95);
        break;
      }
      case 'break':
        if (e.kind === 'floe') this.crack(x, z);
        else if (e.kind === 'berg' || e.kind === 'wall') this.icefall(x, z, e.kind);
        else if (e.kind === 'barge') {
          this.burst(x, z, 2.4, 7, 15);
          this.explosion(x, sea() + 0.6, z, 2.2);
          this.addRing(x, z, 1, this.world.config.breaks.barge!.blast!.radius, 0.7);
          this.foam.stamp(x, z, 6, 0.7);
        } else if (e.kind === 'pier') this.dropPier(x, z);
        else if (e.kind === 'container') { this.burst(x, z, 0.7, 3, 5); this.addRing(x, z, 1, 6, 0.9, 0.6); }
        else this.blowRig(x, z);
        break;
      case 'fuse':
        if (e.kind === 'berg' || e.kind === 'wall') {
          const { o } = this.world.pieces.find((p) => p.id === e.piece)!;
          for (let i = 0; i < 6; i++) this.later.push({ left: i * 0.14, act: () => this.crumbs(o, 14) });
        }
        if (e.kind === 'pier') { this.dust(x, 2.6, z, 9, 22); this.addRing(x, z, 4, 11, 0.8, 0.5); }
        break;
      case 'leak':
        this.burst(x, z, 0.5, 2, 4);
        break;
      case 'ignite':
        for (let i = 0; i < 22; i++) this.particles.spawn({ look: Look.Fire, x: x + rnd(1.5), y: sea() + 0.4, z: z + rnd(1.5), vx: rnd(4), vy: 3 + Math.random() * 6, vz: rnd(4), size: 1.1, grow: 1.6, life: 0.4 + Math.random() * 0.4, color: FIRE, gravity: -2, drag: 1.4 });
        this.flash(x, sea() + 2, z, 700);
        break;
      case 'crash':
        this.burst(x, z, 2.2, 7, 12, 0, 0, 2.4);
        this.addRing(x, z, 2, 10, 0.8);
        this.foam.stamp(x, z, 5, 0.9);
        break;
      case 'gunFire': {
        const a = Math.atan2(e.toX - x, e.toZ - z), px = x + Math.sin(a) * 7.8, pz = z + Math.cos(a) * 7.8;
        for (let i = 0; i < 12; i++) this.particles.spawn({ look: i < 6 ? Look.Fire : Look.Smoke, x: px, y: 10.6, z: pz, vx: Math.sin(a) * (4 + i * 2) + rnd(1.5), vy: 1 + rnd(1), vz: Math.cos(a) * (4 + i * 2) + rnd(1.5), size: i < 6 ? 1.1 : 0.9, grow: 2.6, life: i < 6 ? 0.18 : 1.3, alpha: i < 6 ? 1 : 0.45, color: i < 6 ? FLASH : GREY, gravity: -0.3, drag: 2.4 });
        this.flash(px, 10, pz, 1400);
        break;
      }
      case 'supplyDrop':
        this.burst(x, z, 1.2, 4, 8);
        this.addRing(x, z, 1, 7, 0.8, 0.9);
        break;
      case 'supplySunk':
        this.explosion(x, 4, z, 3);
        this.addRing(x, z, 2, 18, 1);
        for (let i = 0; i < 5; i++) this.later.push({ left: 0.4 + i * 0.6, act: () => { const px = x + rnd(6), pz = z + rnd(6); this.explosion(px, 3, pz, 1.4 + Math.random()); this.burst(px, pz, 1.2, 5, 9); } });
        break;
      case 'barrage':
        for (let i = 0; i < 7; i++) this.later.push({ left: i * 0.18, act: () => { for (let k = 0; k < 4; k++) this.particles.spawn({ look: k ? Look.Smoke : Look.Fire, x: x + rnd(0.6), y: y + 2, z: z + rnd(0.6), vx: rnd(2), vy: k ? 1 : 6, vz: rnd(2), size: 0.7, grow: 2, life: k ? 1 : 0.2, alpha: k ? 0.4 : 1, color: k ? GREY : FLASH, gravity: 0, drag: 2 }); this.flash(x, y + 2, z, 240); } });
        break;
      case 'mend':
        this.addRing(x, z, 1, 6, 0.9, 0.6);
        break;
      case 'harpoonFire':
        for (let i = 0; i < 6; i++) this.particles.spawn({ look: Look.Smoke, x, y: y + 1.3, z, vx: vx + Math.sin(e.heading) * (3 + i) + rnd(1), vy: 0.6 + rnd(0.4), vz: vz + Math.cos(e.heading) * (3 + i) + rnd(1), size: 0.25, grow: 1.1, life: 0.6, alpha: 0.35, color: GREY, gravity: -0.4, drag: 2.5 });
        break;
      case 'harpoonHit':
      case 'harpoonSnap':
        this.sparks(x, y + 1, z, 18, 9);
        break;
      case 'shieldUp':
        this.addRing(x, z, 1.5, 6, 0.5, 0.8);
        for (let i = 0; i < 26; i++) { const a = Math.random() * 6.283; this.particles.spawn({ look: Look.Spark, x: x + Math.sin(a) * 2.6, y: y + Math.random() * 2, z: z + Math.cos(a) * 2.6, vx, vy: 2 + Math.random() * 5, vz, size: 0.05, life: 0.5, color: COLD, gravity: 0 }); }
        break;
      case 'shockwave': {
        const r = this.world.config.combat.shockwave.radius;
        for (const [from, life, k] of [[1, 0.5, 1], [0.5, 0.7, 0.9], [0.2, 0.95, 0.6]] as const) this.addRing(x, z, from, r, life, k);
        for (let i = 0; i < 90; i++) {
          const a = (i / 90) * 6.283, s = Math.sin(a), c = Math.cos(a);
          this.particles.spawn({ look: Look.Spray, x: x + s * 2, y: sea() + 0.2, z: z + c * 2, vx: s * (24 + rnd(4)), vy: 4 + Math.random() * 4, vz: c * (24 + rnd(4)), size: 0.5 + Math.random() * 0.5, grow: 2, life: 0.6 + Math.random() * 0.2, alpha: 0.85, drag: 1.2, floor: sea() });
          if (i % 3 === 0) this.particles.spawn({ look: Look.Spark, x, y: y + 1, z, vx: s * 34, vy: 1 + Math.random() * 3, vz: c * 34, size: 0.07, life: 0.4, color: COLD, gravity: 2 });
        }
        this.foam.stamp(x, z, r * 0.8, 0.6);
        break;
      }
      case 'mortarFire':
        for (let i = 0; i < 8; i++) this.particles.spawn({ look: i < 3 ? Look.Fire : Look.Smoke, x, y: y + 2, z, vx: vx + rnd(1.5), vy: 7 + i * 2, vz: vz + rnd(1.5), size: 0.5, grow: 2, life: i < 3 ? 0.2 : 0.9, alpha: i < 3 ? 1 : 0.4, color: i < 3 ? FLASH : GREY, gravity: 0, drag: 2.6 });
        this.flash(x, y + 2, z, 260);
        break;
      case 'thrown':
        this.burst(x, z, 2.4, 9, 13, vx, vz);
        this.foam.stamp(x, z, 6, 0.95);
        break;
      case 'sink':
        if (e.cause === 'dam') {
          // No blast: a last splash on the edge, and spray that goes down with the boat.
          this.burst(x, z, 1.4, 6, 9);
          for (let i = 0; i < 40; i++) this.particles.spawn({ look: Look.Smoke, x: x + rnd(3), y: y + Math.random() * 2, z: z + rnd(1), vx: rnd(2.5), vy: 3 + Math.random() * 3, vz: 7 + Math.random() * 7, size: 0.5 + Math.random() * 0.7, grow: 1.6, life: 2.6, color: GREY, alpha: 0.45, gravity: 14, drag: 0.05 });
          break;
        }
        this.explosion(x, y + 0.4, z, 1.9, this.paint(e.boat));
        this.burst(x, z, 1.6, 7, 11);
        this.addRing(x, z, 1.5, 13, 0.9);
        this.foam.stamp(x, z, 7, 0.9);
        this.fling(x, y + 1, z, 9, 11, 0.3, 4, sea(), this.paint(e.boat), vx, vz);
        for (const [left, k] of [[0.35, 0.9], [0.8, 0.7]] as const) this.later.push({ left, act: () => this.explosion(x + rnd(1.5), this.world.seaHeightAt(x, z) + 0.3, z + rnd(1.5), k) });
        break;
      case 'respawn':
        this.trails.delete(e.boat);
        this.burst(x, z, 0.8, 4, 6);
        this.addRing(x, z, 1, 7, 0.8);
        break;
      case 'pickup':
        this.burst(x, z, 0.5, 4, 5, vx, vz);
        this.addRing(x, z, 0.8, 4.5, 0.4, 0.8);
        break;
      case 'crateBack':
        this.burst(x, z, 0.5, 2.5, 6);
        this.addRing(x, z, 0.5, 4, 0.7, 0.8);
        break;
      case 'torpedoFire':
        this.burst(x, z, 0.7, 2.5, 5, Math.sin(e.heading) * 10, Math.cos(e.heading) * 10, 0.5);
        break;
      case 'mineDrop':
        this.burst(x, z, 0.35, 1.5, 5, 0, 0, 0.4);
        this.addRing(x, z, 0.4, 2.5, 0.5, 0.7);
        break;
    }
  }

  private wake(b: BoatState, last: Trail, fwd: number, dt: number, detail: number): void {
    const dx = b.x - last.x, dz = b.z - last.z;
    const moved = Math.hypot(dx, dz);
    last.x = b.x; last.z = b.z;
    if (b.airborne || isUnder(b) || moved > 12) return;

    const sin = Math.sin(b.heading), cos = Math.cos(b.heading);
    const speed = Math.min(1.3, Math.abs(fwd) / 24.5);
    // Far boats get a coarser wake.
    const spacing = detail > 0.6 ? 0.6 : 1.2, thick = spacing / 0.6;
    const dye = this.dye(b.id);
    if (dye && moved > 0.01) this.tint.stamp(b.x - sin * 3.4, b.z - cos * 3.4, 3.1, Math.min(0.9, 9 * dt), dye);
    let d = spacing - last.carry;
    for (; d <= moved; d += spacing) {
      // Step back along the path so fast frames leave no gaps.
      const back = moved - d;
      const cx = b.x - (dx / moved) * back, cz = b.z - (dz / moved) * back;
      const put = (f: number, s: number, r: number, k: number) => this.foam.stamp(cx + sin * f + cos * s, cz + cos * f - sin * s, r, k * thick);
      put(-3.7, 0, 1.25, 0.13 * speed + (b.boostTime > 0 ? 0.14 : 0));
      const wide = b.drifting ? 1.7 : 1.35;
      const edge = (0.05 + 0.15 * speed) * (b.drifting ? 1.8 : 1);
      put(-1.2, wide, 0.7, edge);
      put(-1.2, -wide, 0.7, edge);
      if (speed < 0.2 || detail < 0.45 || this.ripples.length > 520) continue;
      for (const side of [-1, 1]) {
        const out = side * (1.6 + 1.6 * speed);
        this.ripples.push({ x: cx + sin * 0.6 + cos * side * 1.3, z: cz + cos * 0.6 - sin * side * 1.3, vx: cos * out, vz: -sin * out, age: 0, strength: speed * thick });
      }
    }
    last.carry = moved - (d - spacing);

    // A thin skirt of foam keeps the hull sitting in the water.
    for (const [f, s] of [[3, 0], [1.2, 1.3], [1.2, -1.3], [-1.8, 1.4], [-1.8, -1.4], [-3.6, 0]] as const) {
      this.foam.stamp(b.x + sin * f + cos * s, b.z + cos * f - sin * s, 0.8, 0.45 * dt);
    }
  }

  update(f: Frame, me: number, dt: number, camera: THREE.Camera): void {
    const { dive } = this.world.config;
    const own = f.boats.find((b) => b.id === me);

    // Foam warnings first: there must always be a free ring for them.
    for (const b of f.boats) {
      if (b.sunk || b.divePhase !== 'surfacing') continue;
      const t = dive.foamWarningTime > 0 ? b.phaseTime / dive.foamWarningTime : 1;
      this.water.ring(b.x, b.z, 4.2 - t * 1.4, 1);
      this.water.ring(b.x, b.z, 2 * t + 0.4, 0.95);
    }

    for (const b of f.boats) {
      const detail = b.id === me || !own ? 1 : clamp(1.35 - Math.hypot(b.x - own.x, b.z - own.z) / 90, 0.12, 1);
      if (!this.trails.has(b.id)) this.trails.set(b.id, { x: b.x, z: b.z, carry: 0, spray: Math.random() });
      const trail = this.trails.get(b.id)!;
      const sin = Math.sin(b.heading), cos = Math.cos(b.heading);
      const fwd = b.vx * sin + b.vz * cos;
      if (!b.sunk) this.wake(b, trail, fwd, dt, detail);
      trail.spray += dt * 60 * detail;
      while (trail.spray >= 1) {
        trail.spray -= 1;
        if (b.sunk) { if (!this.world.overDam(b.z)) this.burn(b, 1); }
        else this.sprayTick(b, fwd, sin, cos, detail);
      }
    }

    this.smokeWounds(f, dt);

    for (const t of f.torpedoes) {
      const s = Math.sin(t.heading), c = Math.cos(t.heading), y = this.world.seaHeightAt(t.x, t.z);
      this.foam.stamp(t.x - s * 1.6, t.z - c * 1.6, 0.85, 7 * dt);
      if (Math.random() < dt * 50) this.particles.spawn({ look: Look.Spray, x: t.x - s * 1.4, y, z: t.z - c * 1.4, vx: rnd(1.2), vy: 1 + Math.random() * 2, vz: rnd(1.2), size: 0.25, grow: 0.9, life: 0.4, alpha: 0.8, floor: y });
    }

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i]!;
      r.age += dt;
      if (r.age > RIPPLE_LIFE) { this.ripples[i] = this.ripples[this.ripples.length - 1]!; this.ripples.pop(); continue; }
      r.x += r.vx * dt;
      r.z += r.vz * dt;
      this.foam.stamp(r.x, r.z, 0.75, 2.4 * dt * r.strength * (1 - r.age / RIPPLE_LIFE));
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i]!;
      r.age += dt;
      const t = r.age / r.life;
      if (t >= 1) { this.rings.splice(i, 1); continue; }
      const ease = 1 - (1 - t) * (1 - t);
      this.water.ring(r.x, r.z, r.from + (r.to - r.from) * ease, r.strength * (1 - t));
    }
    if (own) this.seaSpray(f.time, own, dt);
    for (let i = this.later.length - 1; i >= 0; i--) if ((this.later[i]!.left -= dt) <= 0) this.later.splice(i, 1)[0]!.act();
    this.flyChunks(dt);
    this.blaze(dt, camera.position);
    this.supply(f, dt);
    this.trailsOf(f, dt);
    this.light.intensity *= Math.exp(-7 * dt);
    this.particles.update(dt, camera);
  }

  /** Spray torn off the giant wave near the player, and mist over the whirlpool. */
  private seaSpray(time: number, me: BoatState, dt: number): void {
    const s = this.world.sea(time), { wave, whirlpool: w } = this.world.config.match;
    if (s.giant > 0.3) {
      const mine = me.x * s.dirZ - me.z * s.dirX;
      for (let n = dt * 190 * (0.6 + Math.random() * 0.8); n > Math.random(); n--) {
        const across = mine + rnd(70);
        if (Math.abs(across - s.offset) > wave.band * 0.85) continue;
        const x = s.dirX * s.front + s.dirZ * across, z = s.dirZ * s.front - s.dirX * across;
        if (Math.hypot(x - me.x, z - me.z) > 110) continue;
        const y = this.world.seaHeightAt(x, z, time);
        this.particles.spawn({ look: Math.random() < 0.6 ? Look.Spray : Look.Mist, x: x + rnd(1.5), y: y + 0.2, z: z + rnd(1.5), vx: s.dirX * (16 + rnd(5)), vy: 3 + Math.random() * 5, vz: s.dirZ * (16 + rnd(5)), size: 0.7 + Math.random() * 1.1, grow: 2.2, life: 0.8 + Math.random() * 0.6, alpha: 0.65, gravity: 11, floor: y - 3 });
      }
    }
    if (s.whirl > 0.2 && Math.hypot(s.whirlX - me.x, s.whirlZ - me.z) < 130) {
      for (let n = dt * 70 * s.whirl; n > Math.random(); n--) {
        const a = Math.random() * 6.283, r = 3 + Math.random() * w.radius * 0.6;
        const x = s.whirlX + Math.sin(a) * r, z = s.whirlZ + Math.cos(a) * r, v = 9 + 60 / r;
        this.particles.spawn({ look: Math.random() < 0.5 ? Look.Spray : Look.Mist, x, y: this.world.seaHeightAt(x, z, time) + 0.2, z, vx: Math.cos(a) * -v, vy: 1.5 + Math.random() * 2.5, vz: Math.sin(a) * v, size: 0.5 + Math.random() * 0.8, grow: 1.6, life: 0.8, alpha: 0.4, gravity: 5 });
      }
    }
  }

  private smokeWounds(f: Frame, dt: number): void {
    for (let i = this.wounds.length - 1; i >= 0; i--) {
      const q = this.wounds[i]!, b = f.boats.find((o) => o.id === q.boat);
      q.left -= dt;
      if (q.left <= 0 || !b || b.sunk || b.submerge > 0.3) { this.wounds.splice(i, 1); continue; }
      const s = Math.sin(b.heading), c = Math.cos(b.heading), x = b.x + s * q.ahead + c * q.side, z = b.z + c * q.ahead - s * q.side, k = q.left / 1.5;
      for (q.due += dt; q.due > 0.035; q.due -= 0.035) {
        this.particles.spawn({ look: Look.Smoke, x, y: b.y + 1.1, z, vx: b.vx * 0.35 + rnd(0.4), vy: 1.6 + Math.random(), vz: b.vz * 0.35 + rnd(0.4), size: 0.28 + Math.random() * 0.22, grow: 1.3, life: 0.7 + Math.random() * 0.5, alpha: 0.5 * k, color: DARK, gravity: -0.5, drag: 1.2 });
        if (k > 0.55 && Math.random() < 0.5) this.particles.spawn({ look: Look.Flame, x, y: b.y + 0.6, z, vx: b.vx * 0.9, vy: 0.5, vz: b.vz * 0.9, size: 0.5 + Math.random() * 0.35, grow: 0.5, life: 0.25 + Math.random() * 0.2, alpha: 0.9, color: FIRE, gravity: -1, drag: 0.6 });
      }
    }
  }

  /** Smoke and flames from a damaged or sinking boat. */
  private burn(b: BoatState, amount: number): void {
    const sin = Math.sin(b.heading), cos = Math.cos(b.heading);
    const x = b.x - sin * 2 + rnd(0.5), z = b.z - cos * 2 + rnd(0.5), y = (b.sunk ? this.world.seaHeightAt(x, z) : b.y) + 1.1;
    if (Math.random() < amount * 0.32) {
      this.particles.spawn({ look: Look.Smoke, x, y, z, vx: b.sunk ? rnd(0.5) : b.vx * 0.3, vy: 2 + Math.random() * 1.6, vz: b.sunk ? rnd(0.5) : b.vz * 0.3, size: 0.4 + Math.random() * 0.4, grow: 1.3, life: 1.4 + Math.random(), alpha: 0.3 + 0.3 * amount, color: DARK, gravity: -0.6, drag: 1 });
    }
    if (Math.random() < (amount - 0.5) * 0.5) {
      this.particles.spawn({ look: Look.Flame, x: x + cos * rnd(0.4), y: y - 0.5, z: z - sin * rnd(0.4), vx: b.sunk ? 0 : b.vx * 0.9, vy: 0.5 + Math.random() * 0.5, vz: b.sunk ? 0 : b.vz * 0.9, size: 0.75 + Math.random() * 0.55, grow: 0.5, life: 0.35 + Math.random() * 0.3, alpha: 0.9, color: FIRE, gravity: -1, drag: 0.6 });
    }
  }

  /** Runs 60 times a second for a near boat, whatever the frame rate, and less often far away. */
  private sprayTick(b: BoatState, fwd: number, sin: number, cos: number, detail: number): void {
    const { handling, dive, boats } = this.world.config;
    // Fewer but larger sprites far away.
    const scale = 1 + (1 - detail) * 0.7;
    const emit = (look: Look, f: number, s: number, y: number, side: number, up: number, keep: number, size: number, life: number, more: Partial<ParticleOptions> = {}) =>
      this.particles.spawn({
        look, x: b.x + sin * f + cos * s, y: b.y + y, z: b.z + cos * f - sin * s,
        vx: b.vx * keep + cos * side + rnd(0.7), vy: up, vz: b.vz * keep - sin * side + rnd(0.7),
        size: size * scale, life, floor: b.y, ...more,
      });

    if (isUnder(b)) {
      if (showsBubbles(b, dive)) {
        emit(Look.Spray, rnd(2.4), rnd(1.1), 0, rnd(0.4), 0.8 + Math.random(), 0.1, 0.22 + Math.random() * 0.25, 0.5, { gravity: 3 });
        this.foam.stamp(b.x + rnd(1.5), b.z + rnd(1.5), 1, 0.13 / detail);
      } else if (b.divePhase === 'surfacing') {
        const a = Math.random() * 6.28;
        this.foam.stamp(b.x + Math.sin(a) * 2.6, b.z + Math.cos(a) * 2.6, 1, 0.16 / detail);
        emit(Look.Spray, Math.cos(a) * 2.4, Math.sin(a) * 2.4, 0, 0, 1.5 + Math.random() * 2, 0.2, 0.3, 0.45);
      }
      return;
    }

    const hurt = 1 - b.health / boats[b.type].health;
    if (hurt > 0.5) this.burn(b, (hurt - 0.4) / 0.6);
    // Broken cables spark now and then.
    if (hurt > 0.55 && Math.random() < (hurt - 0.5) * 0.035) for (let i = 0; i < 7; i++) emit(Look.Spark, -1 + rnd(1.5), rnd(0.7), 1.3, rnd(4), 2 + Math.random() * 3, 0.8, 0.04, 0.4, { color: HOT });

    const flame = b.boostTime > 0;
    const color = b.driftCharge >= handling.driftLargeCharge ? HOT : COLD;
    if (flame && !b.airborne) {
      // The power shows in the water: two jets that shoot back and rise into a tail behind the boat, and higher sheets at the bow.
      const k = b.boostPower > handling.boostSmall ? 1.25 : 1;
      for (const s of [-1, 1]) {
        emit(Look.Spray, -5.4 - Math.random() * 0.8, s * (0.62 + rnd(0.12)), 0.15, s * (0.5 + rnd(0.5)), (2.2 + Math.random() * 2.4) * k, 0.34, 0.26 + Math.random() * 0.22, 0.55 + Math.random() * 0.2, { alpha: 0.85, grow: 2 });
        if (Math.random() < 0.6) emit(Look.Spray, 1.9 + rnd(0.5), s * 1.1, 0, s * (5 + Math.random() * 4.5), (2.4 + Math.random() * 3) * k, 0.6, 0.3 + Math.random() * 0.3, 0.6 + Math.random() * 0.25, { alpha: 0.85, grow: 1.2 });
      }
      for (let i = 0; i < 2; i++) emit(Look.Spray, -7.2 - Math.random() * 1.5, rnd(0.6), 0.1, rnd(1.3), (5.5 + Math.random() * 4.5) * k, 0.22, 0.32 + Math.random() * 0.42, 0.8 + Math.random() * 0.35, { alpha: 0.7, grow: 1.6 });
      if (Math.random() < 0.7) emit(Look.Mist, -8.5, rnd(0.8), 1, rnd(1.2), (3 + Math.random() * 2.5) * k, 0.3, 1, 1.2, { alpha: 0.24, grow: 2.6, gravity: 2, drag: 1.2 });
      if (Math.random() < 0.25) emit(Look.Spark, -5.5, rnd(0.7), 0.5, rnd(3), 1 + Math.random() * 4, 0.35, 0.035, 0.5 + Math.random() * 0.4, { color: HOT, drag: 1.2 });
    }
    if (b.airborne) {
      if (Math.random() < 0.7) emit(Look.Spray, rnd(3), rnd(1), -0.4, rnd(1), -1, 0.6, 0.18, 0.5);
      return;
    }

    const speed = Math.abs(fwd) / 24.5;
    // Bow wave: sheets of water thrown to each side
    for (const side of [-1, 1]) {
      if (Math.random() < speed * speed * 0.95) emit(Look.Spray, 1.6 + rnd(0.6), side * 1.15, 0, side * (3 + Math.random() * 3.5), 1.6 + Math.random() * 2.8 * speed, 0.62, 0.24 + Math.random() * 0.3, 0.55 + Math.random() * 0.25, { grow: 1.1, alpha: 0.75 });
      if (Math.random() < speed * speed * 0.3) emit(Look.Mist, 0, side * 1.5, 0.2, side * 3, 1.2, 0.45, 0.6, 0.9, { grow: 1.8, alpha: 0.16, gravity: 2, drag: 1.3 });
    }
    // Jet wash: a low plume behind the stern
    if (speed > 0.3 && !flame) {
      emit(Look.Spray, -4, rnd(0.8), 0.05, rnd(0.9), 1.6 + Math.random() * 2, 0.2, 0.3 + Math.random() * 0.35, 0.55, { grow: 1.2, alpha: 0.6 * speed });
      if (Math.random() < 0.4) emit(Look.Mist, -4.5, rnd(0.8), 0.3, rnd(1), 1.4, 0.25, 0.8, 1.1, { grow: 2, alpha: 0.16 * speed, gravity: 1.5, drag: 1.2 });
    }
    if (b.drifting) {
      // Water sheets off the outside of the turn.
      const out = b.driftDir;
      for (let i = 0; i < 3; i++) emit(Look.Spray, rnd(3), out * 1.35, 0, out * (5 + Math.random() * 6), 2.2 + Math.random() * 4.2, 0.5, 0.32 + Math.random() * 0.45, 0.7, { grow: 1.5, alpha: 0.85 });
      if (Math.random() < 0.6) emit(Look.Mist, rnd(2.5), out * 1.8, 0.3, out * 6, 2.4, 0.4, 0.9, 1.1, { grow: 2.4, alpha: 0.2, gravity: 2, drag: 1.4 });
      if (b.driftCharge >= handling.driftSmallCharge) for (const s of [-0.62, 0.62]) emit(Look.Spark, -4, s, 0.35, rnd(2.5), 1 + Math.random() * 3, 0.45, 0.045, 0.35, { color });
    }
  }
}
