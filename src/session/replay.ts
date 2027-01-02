import { lerp } from '../core/math';
import type { GameEvent } from '../core/types';
import { blend, type Frame, type LocalSession } from './localSession';

/** Seconds of the real fight that are shown, before and after the sinking. */
const BEFORE = 1.35, AFTER = 0.4;

/** Shows how the player was sunk, in slow motion, while the match goes on. */
export class Replay {
  /** The boat that did it, or -1. */
  killer = -1;
  private tape: { frame: Frame; events: GameEvent[] }[] = [];
  private shown = 0;
  private length = 1;
  private from = 0;
  private to = 0;
  private at = 0;

  get running(): boolean {
    return this.tape.length > 1 && this.shown < this.length;
  }

  /** `length` is how long the replay may take. */
  start(session: Pick<LocalSession, 'tape'>, sunkAt: number, killer: number, length: number): void {
    this.tape = session.tape.filter((t) => t.frame.time >= sunkAt - BEFORE - 0.1 && t.frame.time <= sunkAt + AFTER + 0.1);
    if (this.tape.length < 10) { this.stop(); return; }
    this.killer = killer;
    this.shown = 0;
    this.length = length;
    this.from = this.at = Math.max(this.tape[0]!.frame.time, sunkAt - BEFORE);
    this.to = Math.min(this.tape.at(-1)!.frame.time, sunkAt + AFTER);
  }

  stop(): void {
    this.tape = [];
  }

  /** The next picture, what happened since the last one, and how much replay time passed. */
  next(dt: number): { frame: Frame; events: GameEvent[]; dt: number } {
    this.shown = Math.min(this.length, this.shown + dt);
    // Slows down towards the end, where the hit is.
    const u = this.shown / this.length;
    const time = lerp(this.from, this.to, 1 - (1 - u) ** 1.45);
    const events = this.tape.filter((t) => t.frame.time > this.at && t.frame.time <= time).flatMap((t) => t.events);
    const passed = time - this.at;
    this.at = time;
    const found = this.tape.findIndex((t) => t.frame.time >= time);
    // Rounding can put the end just behind the last picture.
    const i = found < 0 ? this.tape.length - 1 : Math.max(1, found);
    const a = this.tape[i - 1]!.frame, b = this.tape[i]!.frame;
    const k = Math.min(1, Math.max(0, (time - a.time) / Math.max(1e-6, b.time - a.time)));
    const slide = <T extends { id: number; x: number; z: number; y?: number }>(from: T[], to: T[]) => from.map((s) => {
      const t = to.find((o) => o.id === s.id);
      return t ? { ...s, x: lerp(s.x, t.x, k), z: lerp(s.z, t.z, k), ...(s.y === undefined ? {} : { y: lerp(s.y, t.y!, k) }) } : s;
    });
    return {
      frame: { ...a, time, boats: b.boats.map((n) => blend(a.boats.find((o) => o.id === n.id), n, k)), shots: slide(a.shots, b.shots), torpedoes: slide(a.torpedoes, b.torpedoes), harpoons: slide(a.harpoons, b.harpoons), strikes: a.strikes.map((s) => ({ ...s, left: s.left - k / 30 })), supply: a.supply && b.supply ? { ...b.supply, x: lerp(a.supply.x, b.supply.x, k), z: lerp(a.supply.z, b.supply.z, k) } : b.supply },
      events,
      dt: passed,
    };
  }
}
