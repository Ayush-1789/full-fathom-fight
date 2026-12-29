import { isUnder } from '../core/dive';
import { STREAK } from '../core/combat';
import type { GameEvent } from '../core/types';
import type { World } from '../core/world';
import { ROSTER } from '../data';
import LINES from '../data/voices.json';
import type { Frame } from '../session/localSession';
import { isCaptain } from '../ui/names';

export type Line = keyof typeof LINES;
export interface Spoken { who: string; text: string; seconds: number }

/** Decides what is said over the radio, so two voices never talk at once and nobody repeats themselves. */
export class Radio {
  private freeAt = 0;
  private weight = 0;
  private now = 0;
  private readonly saidAt = new Map<string, number>();
  private readonly waiting: { at: number; line: Line; weight: number; rest: number }[] = [];
  private warnedLow = false;

  /** `say` plays a clip, or stops the one that is playing. */
  constructor(private readonly world: World, public me: number, private readonly say: (line: Line, spoken: Spoken) => void) {}

  reset(): void {
    this.freeAt = this.weight = 0;
    this.saidAt.clear();
    this.waiting.length = 0;
    this.warnedLow = false;
  }

  /**
   * A heavier line cuts off a lighter one. Everything else is dropped, because old news is no news.
   * `rest` is how many seconds lines of the same kind stay quiet after this one.
   */
  call(line: Line, weight: number, rest = 12, kind: string = line): boolean {
    if (this.now < this.freeAt + (weight > 3 ? 0 : 1.5) && weight <= this.weight) return false;
    if (this.now - (this.saidAt.get(kind) ?? -99) < rest) return false;
    const [, seconds, text] = LINES[line] as [number, number, string];
    this.saidAt.set(kind, this.now);
    this.freeAt = this.now + seconds;
    this.weight = weight;
    const who = line.split('.')[0]!;
    this.say(line, { who: who === 'crew' ? 'Crew' : who, text, seconds });
    return true;
  }

  private later(wait: number, line: Line, weight: number, rest = 0): void {
    this.waiting.push({ at: this.now + wait, line, weight, rest });
  }

  private captain(id: number, what: 'taunt' | 'sunk'): Line | null {
    // People speak for themselves.
    if (!isCaptain(id)) return null;
    const line = `${ROSTER[id]?.name}.${what}`;
    return line in LINES ? (line as Line) : null;
  }

  onEvent(e: GameEvent, frame: Frame): void {
    const me = frame.boats.find((b) => b.id === this.me);
    if (!me) return;
    const gap = Math.hypot(e.x - me.x, e.z - me.z), foe = this.world.boats.some((b) => b.id === e.boat && b.team !== me.team);
    const either = (a: Line, b: Line) => (Math.random() < 0.5 ? a : b);
    switch (e.type) {
      case 'seaWarning': this.call(e.kind === 'gates' ? 'crew.gates' : e.kind === 'wave' ? 'crew.wave' : 'crew.whirlpool', 5); break;
      case 'seaEnd': if (e.kind === 'gates') this.call('crew.village', 4); break;
      case 'tideFalling': this.call('crew.tide', 4); break;
      case 'rush': this.call('crew.rush', 5); break;
      case 'supplyComes': this.call('crew.supply', 4); break;
      case 'supplySunk': this.call('crew.supplySunk', 4); break;
      case 'gunsTaken': if (e.boat === this.me) this.call('crew.gunsOurs', 4, 5); else if (foe) this.call('crew.gunsTheirs', 3, 5); break;
      case 'fuse':
        if (e.kind === 'rig' && gap < 60) this.call('crew.rig', 5, 4);
        if (e.kind === 'pier' && gap < 45) this.call('crew.pier', 5, 4);
        break;
      case 'mineDrop': if (foe && gap < 30) this.call('crew.mines', 2, 30); break;
      case 'harpoonHit': if (e.boat === this.me) this.call('crew.hooked', 4, 6); break;
      case 'zoneTaken': if (e.team === me.team) this.call('crew.zone', 2, 20); break;
      case 'zoneLost': if (e.team === me.team) this.call('crew.zoneLost', 2, 20); break;
      case 'streak':
        if (e.boat === this.me && e.count === STREAK) this.later(0.5, 'crew.streak', 4);
        if (e.boat === this.me && e.count === STREAK + 2) this.later(0.5, 'crew.streak2', 4);
        break;
      case 'sink': {
        if (e.boat === this.me) {
          this.waiting.length = 0;
          const line = e.by >= 0 && e.by !== this.me ? this.captain(e.by, 'taunt') : null;
          if (line) this.later(0.9, line, 5);
        } else if (e.by === this.me) {
          const line = e.cause === 'dam' ? 'crew.over' : this.captain(e.boat, 'sunk');
          if (line && Math.random() < 0.5) this.later(0.4, line, 3);
          else if (Math.random() < 0.6) this.later(0.4, either('crew.hit', 'crew.hit2'), 2, 8);
        }
        break;
      }
    }
  }

  /** `torpedo` is how close an incoming torpedo is, or null. */
  update(frame: Frame, dt: number, torpedo: number | null): void {
    this.now += dt;
    for (let i = this.waiting.length - 1; i >= 0; i--) {
      const w = this.waiting[i]!;
      if (this.now >= w.at) { this.waiting.splice(i, 1); this.call(w.line, w.weight, w.rest); }
    }
    const b = frame.boats.find((o) => o.id === this.me);
    if (!b || b.sunk) { this.warnedLow = false; return; }
    if (torpedo !== null && torpedo < 60) this.call(Math.random() < 0.7 ? 'crew.torpedo' : 'crew.torpedo2', 4, 9, 'torpedo');
    if (!isUnder(b) && frame.strikes.some((s) => this.world.foe(s.by, b) && s.left < s.delay - 0.15 && Math.hypot(s.x - b.x, s.z - b.z) < s.radius + 2)) this.call('crew.incoming', 3, 14);
    const low = b.health / this.world.config.boats[b.type].health < 0.3;
    if (low && !this.warnedLow) this.warnedLow = this.call(Math.random() < 0.5 ? 'crew.low' : 'crew.low2', 4, 15, 'low');
  }
}
