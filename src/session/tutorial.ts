import { hitsObstacle } from '../core/collide';
import { isUnder } from '../core/dive';
import { IDLE_INPUT, type BoatState, type GameEvent } from '../core/types';
import type { World } from '../core/world';
import type { Controller, LocalSession } from './localSession';

export type StepId = 'drive' | 'drift' | 'fire' | 'dive' | 'surface' | 'ram' | 'crate' | 'torpedo';
export const TUTORIAL_STEPS: readonly StepId[] = ['drive', 'drift', 'fire', 'dive', 'surface', 'ram', 'crate', 'torpedo'];

const TARGET = 1;
/** Seconds to enjoy a finished step before the next one starts. */
const REST = 1.5;

/**
 * Teaches one thing at a time in the real bay, with the real rules and a target that
 * does not fight back. It has no graphics. The coach on screen reads it.
 */
export class Tutorial {
  index = 0;
  /** 0 to 1 for the current step. */
  progress = 0;
  finished = false;
  /** True at the moment to come up under the target. */
  letGo = false;
  private rest = 0;
  private turned = 0;
  private lastHeading = 0;
  private wait = 0;

  constructor(private readonly world: World, private readonly session: LocalSession, private readonly player: Controller) {}

  get step(): StepId | null {
    return this.finished ? null : TUTORIAL_STEPS[this.index]!;
  }

  /** The step is done and the next one is about to start. */
  get resting(): boolean {
    return this.rest > 0;
  }

  start(): void {
    this.world.clear();
    this.world.crates = [];
    this.world.addBoat(this.player.boatId, 'balanced');
    this.session.controllers = [this.player, { boatId: TARGET, read: () => IDLE_INPUT }];
    this.session.reset();
    this.index = 0;
    this.finished = false;
    this.begin();
  }

  /** Where to go, or null when this step has no place. */
  guide(): { x: number; z: number } | null {
    if (this.finished || this.rest > 0) return null;
    if (this.step === 'crate') return this.world.crates[0] ?? null;
    const t = this.target;
    return t && !t.sunk ? t : null;
  }

  skip(): void {
    if (!this.finished) this.next();
  }

  private get me(): BoatState {
    return this.world.boats.find((b) => b.id === this.player.boatId)!;
  }

  private get target(): BoatState | undefined {
    return this.world.boats.find((b) => b.id === TARGET);
  }

  private next(): void {
    this.index++;
    this.rest = 0;
    this.finished = this.index >= TUTORIAL_STEPS.length;
    this.begin();
  }

  private begin(): void {
    const { world, me } = this;
    this.progress = this.turned = this.wait = this.rest = 0;
    this.letGo = false;
    this.lastHeading = me.heading;
    world.removeBoat(TARGET);
    world.crates = [];
    me.item = null;
    const step = this.step;
    if (step === 'fire') this.putTarget(32, 3 * world.config.combat.cannon.damage);
    if (step === 'surface') this.putTarget(60);
    if (step === 'ram') this.putTarget(50);
    if (step === 'torpedo') { this.putTarget(45); me.item = 'torpedo'; }
    if (step === 'crate') world.crates = [{ id: 0, ...this.openWater(45), item: 'torpedo', returnsIn: 0, taken: 0 }];
  }

  private putTarget(distance: number, health?: number): void {
    const place = this.openWater(distance);
    // Side on, which is the easiest to hit.
    const b = this.world.addBoat(TARGET, 'balanced', { ...place, heading: Math.atan2(place.x - this.me.x, place.z - this.me.z) + Math.PI / 2 });
    if (health) b.health = health;
  }

  /** A deep place about this far away, as straight ahead as possible, with a clear way there. */
  private openWater(distance: number): { x: number; z: number } {
    const { world, me } = this;
    const { map, dive } = world.config;
    let best = { x: me.x, z: me.z }, bestScore = -Infinity;
    for (let i = 0; i < 24; i++) {
      const off = Math.ceil(i / 2) * (i % 2 ? 1 : -1) * 0.262;
      for (const d of [distance, distance * 0.75]) {
        const at = (r: number) => ({ x: me.x + Math.sin(me.heading + off) * r, z: me.z + Math.cos(me.heading + off) * r });
        let clear = 0;
        for (let r = 6; r <= d + 12; r += 4) {
          const p = at(r);
          const deep = world.depthAt(p.x, p.z) > dive.minDepth + 0.8 && !hitsObstacle(map, p.x, p.z, 7, 'boats') && Math.hypot(p.x, p.z) < map.radius - 14;
          if (deep) clear++; else if (r > d - 8) clear -= 6; else clear--;
        }
        const score = (clear * 4) / (d + 12) - Math.abs(off) * 0.12 - (d < distance ? 0.05 : 0);
        if (score > bestScore) { bestScore = score; best = at(d); }
      }
    }
    return best;
  }

  /** Call once a frame with everything that happened. Returns true when a step was just finished. */
  update(events: readonly GameEvent[], dt: number): boolean {
    const { world, me } = this;
    if (this.finished) return false;
    // Practice is safe, and nobody has to wait long for the next dive.
    if (!me.sunk) me.health = Math.max(me.health, 60);
    me.diveCooldown = Math.min(me.diveCooldown, 2);
    // At anchor. Otherwise waves carry it out of the aim of somebody who holds still.
    if (this.step === 'fire' && this.target) this.target.vx = this.target.vz = 0;
    if (this.rest > 0) {
      this.rest -= dt;
      if (this.rest <= 0) this.next();
      return false;
    }

    const mine = (e: GameEvent) => e.boat === me.id;
    const struck = (cause: string) => events.some((e) => e.type === 'hit' && e.boat === TARGET && e.by === me.id && e.cause === cause);
    const target = this.target;
    this.letGo = false;
    switch (this.step) {
      case 'drive': {
        const turn = me.heading - this.lastHeading;
        this.turned += Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn)));
        this.lastHeading = me.heading;
        this.wait += Math.hypot(me.vx, me.vz) * dt;
        this.progress = (Math.min(1, this.wait / 70) + Math.min(1, this.turned / 1.4)) / 2;
        break;
      }
      case 'drift':
        this.progress = me.drifting ? Math.min(0.9, me.driftCharge / world.config.handling.driftSmallCharge) : 0;
        if (events.some((e) => mine(e) && e.type === 'boost')) this.progress = 1;
        break;
      case 'fire':
        if (target) this.progress = 1 - Math.max(0, target.health) / (3 * world.config.combat.cannon.damage);
        if (events.some((e) => e.type === 'sink' && e.boat === TARGET)) this.progress = 1;
        break;
      case 'dive':
        if (me.divePhase === 'under') this.wait += dt;
        this.progress = Math.min(1, this.wait / 1.5);
        break;
      case 'surface':
        if (target && isUnder(me) && me.divePhase !== 'surfacing') {
          const t = world.config.dive.foamWarningTime;
          this.letGo = Math.hypot(me.x + me.vx * t - target.x, me.z + me.vz * t - target.z) < 5;
        }
        if (struck('surfacing')) this.progress = 1;
        break;
      case 'ram':
        if (struck('ram')) this.progress = 1;
        break;
      case 'crate':
        if (events.some((e) => mine(e) && e.type === 'pickup')) this.progress = 1;
        break;
      case 'torpedo':
        if (struck('torpedo')) this.progress = 1;
        else if (!me.item && !world.torpedoes.length) {
          // Missed. Have another one.
          this.wait += dt;
          if (this.wait > 1) { me.item = 'torpedo'; this.wait = 0; }
        }
        break;
    }
    if (this.progress >= 1) {
      this.progress = 1;
      this.rest = REST;
      return true;
    }
    // Bring the target back if it was sunk another way or left far behind.
    const needs = this.step === 'fire' || this.step === 'surface' || this.step === 'ram' || this.step === 'torpedo';
    if (needs && (!target || target.sunk || Math.hypot(target.x - me.x, target.z - me.z) > 130) && !isUnder(me)) {
      this.putTarget(45, this.step === 'fire' ? 3 * world.config.combat.cannon.damage : undefined);
    }
    return false;
  }
}
