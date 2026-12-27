import { lerp } from '../core/math';
import { STEP, type World } from '../core/world';
import type { Supply } from '../core/supply';
import type { BoatInput, BoatState, Crate, GameEvent, Harpoon, Mine, Shot, Strike, Tether, Torpedo } from '../core/types';

/** Anything that can drive a boat: keyboard and bots now, online players later. */
export interface Controller {
  readonly boatId: number;
  /** Called once per game step. */
  read(): BoatInput;
}

/** Everything needed to draw one moment. */
export interface Frame {
  time: number;
  boats: BoatState[];
  shots: Shot[];
  torpedoes: Torpedo[];
  mines: Mine[];
  crates: Crate[];
  harpoons: Harpoon[];
  tethers: Tether[];
  strikes: Strike[];
  supply: Supply | null;
}

const MAX_LAG_STEPS = 15;
/** Steps kept for the replay. */
const TAPE_STEPS = 90;

/** Blends two steps. A boat that came back somewhere else jumps instead of sliding there. */
export function blend(old: BoatState | undefined, now: BoatState, t: number): BoatState {
  if (!old || Math.hypot(old.x - now.x, old.z - now.z) > 6) return now;
  const mix = (k: 'x' | 'y' | 'z' | 'heading' | 'yawRate' | 'submerge') => lerp(old[k], now[k], t);
  return { ...now, x: mix('x'), y: mix('y'), z: mix('z'), heading: mix('heading'), yawRate: mix('yawRate'), submerge: mix('submerge') };
}

/** Runs the core at a fixed 30 steps a second, whatever the screen does. */
export class LocalSession {
  /**
   * Fake internet delay. Enemies and their shots are shown this long in the past,
   * like online, while the player's own boat stays direct.
   */
  lagMs = 0;
  /** The last seconds of the match, for the replay. */
  readonly tape: { frame: Frame; events: GameEvent[] }[] = [];
  private leftover = 0;
  private history: Frame[] = [];
  private late: { at: number; event: GameEvent }[] = [];

  constructor(readonly world: World, public controllers: Controller[], private readonly me = 0) {
    this.remember();
  }

  private remember(): void {
    const w = this.world;
    this.history.push({
      time: w.time,
      boats: w.boats.map((b) => ({ ...b })),
      shots: w.shots.map((s) => ({ ...s })),
      torpedoes: w.torpedoes.map((t) => ({ ...t })),
      mines: w.mines.map((m) => ({ ...m })),
      crates: w.crates.map((c) => ({ ...c })),
      harpoons: w.harpoons.map((h) => ({ ...h })),
      tethers: w.tethers.map((t) => ({ ...t })),
      strikes: w.strikes.map((s) => ({ ...s })),
      supply: w.supply && { ...w.supply },
    });
    if (this.history.length > MAX_LAG_STEPS + 2) this.history.shift();
  }

  /** Runs the steps that are due and returns everything to react to now. */
  advance(seconds: number): GameEvent[] {
    const events: GameEvent[] = [];
    // After a long pause, such as a hidden tab, continue instead of catching up.
    this.leftover += Math.min(seconds, 0.25);
    while (this.leftover >= STEP) {
      this.leftover -= STEP;
      const stepped = this.world.step(new Map(this.controllers.map((c) => [c.boatId, c.read()])));
      for (const e of stepped) {
        if (this.lagMs > 0 && e.boat !== this.me && e.boat >= 0) this.late.push({ at: this.world.time + this.lagMs / 1000, event: e });
        else events.push(e);
      }
      this.remember();
      this.tape.push({ frame: this.history.at(-1)!, events: stepped });
      if (this.tape.length > TAPE_STEPS) this.tape.shift();
    }
    while (this.late.length && this.late[0]!.at <= this.world.time) events.push(this.late.shift()!.event);
    return events;
  }

  /** Forgets old positions, for a new fight or a restart. */
  reset(): void {
    this.leftover = 0;
    this.history = [];
    this.tape.length = 0;
    this.late = [];
    this.remember();
  }

  /** The match clock at the moment being drawn, just behind the newest step. */
  get viewTime(): number {
    return this.world.time - STEP + this.leftover;
  }

  /** The world smoothed between two steps, with enemies delayed by the fake lag. */
  frame(): Frame {
    const t = this.leftover / STEP;
    const last = this.history.length - 1;
    const at = (i: number) => this.history[Math.max(0, i)]!;
    const lag = Math.min(MAX_LAG_STEPS, Math.round(this.lagMs / 1000 / STEP));
    const now = at(last), then = at(last - lag);
    const boats = (f: Frame, before: Frame, mine: boolean) =>
      f.boats.filter((b) => (b.id === this.me) === mine).map((b) => blend(before.boats.find((o) => o.id === b.id), b, t));
    const back = STEP * (1 - t);
    const speed = this.world.config.combat.torpedo.speed;
    const sail = this.world.config.match.supply.speed;
    const reach = this.world.config.combat.harpoon.speed;
    const pick = <T extends { by: number }>(key: 'shots' | 'torpedoes' | 'harpoons' | 'strikes') =>
      [...now[key].filter((s) => s.by === this.me), ...then[key].filter((s) => s.by !== this.me)] as unknown as T[];
    return {
      time: this.viewTime,
      boats: [...boats(now, at(last - 1), true), ...boats(then, at(last - lag - 1), false)],
      shots: pick<Shot>('shots').map((s) => ({ ...s, x: s.x - s.vx * back, y: s.y - s.vy * back, z: s.z - s.vz * back })),
      torpedoes: pick<Torpedo>('torpedoes').map((s) => ({ ...s, x: s.x - Math.sin(s.heading) * speed * back, z: s.z - Math.cos(s.heading) * speed * back })),
      mines: then.mines,
      crates: now.crates,
      harpoons: pick<Harpoon>('harpoons').map((s) => ({ ...s, x: s.x - Math.sin(s.heading) * reach * back, z: s.z - Math.cos(s.heading) * reach * back })),
      tethers: now.tethers,
      strikes: pick<Strike>('strikes').map((s) => ({ ...s, left: s.left + back })),
      supply: now.supply && { ...now.supply, ...(now.supply.down < 0 && { x: now.supply.x - Math.sin(now.supply.heading) * sail * back, z: now.supply.z - Math.cos(now.supply.heading) * sail * back }) },
    };
  }
}
