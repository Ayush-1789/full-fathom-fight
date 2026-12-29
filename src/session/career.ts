import type { BoatType, GameEvent, MatchMode, Weather } from '../core/types';
import { CAREER, LOOK_KINDS, lookItem, packLook, readLook, type Challenge, type Look, type LookItem, type LookKind } from '../data/looks';

const STORE = 'full-fathom-fight-career';
interface Best { sinks: number; wins: number }
interface Foe { /** How often they sank the player. */ by: number; /** How often the player sank them. */ on: number }
interface Saved {
  matches: number; wins: number; sinks: number; losses: number; streak: number; points: number;
  /** Best match on each map in each boat, as `harbour light`. */
  best: Record<string, Best>;
  foes: Record<string, Foe>;
  look: string;
  day: { date: string; done: number[] };
}
const EMPTY = (): Saved => ({ matches: 0, wins: 0, sinks: 0, losses: 0, streak: 0, points: 0, best: {}, foes: {}, look: '', day: { date: '', done: [] } });

export interface MatchEnd { won: boolean; map: string; weather: Weather; mode: MatchMode; boat: BoatType; sinks: number }
export interface MatchNews { best: boolean; unlocked: LookItem[]; rankUp: string | null; done: Challenge[] }

const count = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
const table = <T>(v: unknown, read: (o: Record<string, unknown>) => T): Record<string, T> =>
  Object.fromEntries(Object.entries(v && typeof v === 'object' ? v : {}).slice(0, 60).flatMap(([k, o]) => (o && typeof o === 'object' ? [[k, read(o as Record<string, unknown>)]] : [])));

/** The three small goals of a day. Everybody gets the same ones. */
export function challengesOf(date: string): Challenge[] {
  let h = 2166136261;
  for (let i = 0; i < date.length; i++) h = Math.imul(h ^ date.charCodeAt(i), 16777619) >>> 0;
  return CAREER.challenges.map((list) => {
    h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
    h = (h ^ (h >>> 13)) >>> 0;
    return list[h % list.length]!;
  });
}

/** Everything that is kept between matches on this device. It changes nothing in a match except how a boat looks and whom a rival prefers. */
export class Career {
  readonly data: Saved = EMPTY();
  private fresh: Challenge[] = [];
  private pointsBefore = 0;

  constructor(private readonly store: Pick<Storage, 'getItem' | 'setItem'> | null, private readonly today: () => string) {
    try {
      const o = JSON.parse(store?.getItem(STORE) ?? '{}') as Record<string, unknown>;
      for (const k of ['matches', 'wins', 'sinks', 'losses', 'streak', 'points'] as const) this.data[k] = count(o[k]);
      this.data.best = table(o.best, (b) => ({ sinks: count(b.sinks), wins: count(b.wins) }));
      this.data.foes = table(o.foes, (f) => ({ by: count(f.by), on: count(f.on) }));
      this.data.look = typeof o.look === 'string' ? o.look : '';
      const day = o.day as { date?: unknown; done?: unknown } | undefined;
      if (typeof day?.date === 'string' && Array.isArray(day.done)) this.data.day = { date: day.date, done: day.done.map(count) };
    } catch { /* Starts from nothing. */ }
    this.pointsBefore = this.data.points;
  }

  private save(): void { try { this.store?.setItem(STORE, JSON.stringify(this.data)); } catch { /* Not saved. */ } }

  // Ranks and looks
  rankAt(points: number): number { return CAREER.ranks.filter(([, at]) => points >= at).length - 1; }
  get rank(): number { return this.rankAt(this.data.points); }
  get rankName(): string { return CAREER.ranks[this.rank]![0]; }
  /** How far it is to the next rank. Null at the top. */
  get next(): { name: string; missing: number; share: number } | null {
    const to = CAREER.ranks[this.rank + 1], from = CAREER.ranks[this.rank]![1];
    return to ? { name: to[0], missing: to[1] - this.data.points, share: (this.data.points - from) / (to[1] - from) } : null;
  }
  /** Only what the rank allows, also when the saved file says something else. */
  get look(): Look {
    const look = readLook(this.data.look);
    for (const k of LOOK_KINDS) if (lookItem(k, look[k]).rank > this.rank) look[k] = CAREER[k][0]!.id;
    return look;
  }
  wear(kind: LookKind, id: string): void {
    if (lookItem(kind, id).rank > this.rank) return;
    this.data.look = packLook({ ...this.look, [kind]: id });
    this.save();
  }

  // Captains
  private foe(name: string): Foe { return (this.data.foes[name] ??= { by: 0, on: 0 }); }
  /** Whoever sank the player most often, once it is often enough. */
  get rival(): { name: string } & Foe | null {
    const [name, f] = Object.entries(this.data.foes).sort((a, b) => b[1].by - a[1].by || a[1].on - b[1].on)[0] ?? [];
    return name && f && f.by >= CAREER.rivalFrom ? { name, ...f } : null;
  }
  forgive(): void { this.data.foes = {}; this.save(); }

  // Challenges
  /** Today's goals and how far the player is. */
  get goals(): { goal: Challenge; done: number }[] {
    const date = this.today();
    if (this.data.day.date !== date) this.data.day = { date, done: [0, 0, 0] };
    return challengesOf(date).map((goal, i) => ({ goal, done: Math.min(goal.need, this.data.day.done[i] ?? 0) }));
  }
  /** Returns the goals that this finished. */
  private progress(on: string, amount: number, fits: (c: Challenge) => boolean = () => true, atLeast = false): Challenge[] {
    const now: Challenge[] = [];
    this.goals.forEach(({ goal, done }, i) => {
      if (goal.on !== on || done >= goal.need || !fits(goal)) return;
      const next = atLeast ? Math.max(done, amount) : done + amount;
      this.data.day.done[i] = next;
      if (next >= goal.need) { now.push(goal); this.data.points += CAREER.challengePoints; }
    });
    this.fresh.push(...now);
    return now;
  }

  /** Call at the start of a match. */
  begin(): void { this.fresh = []; this.pointsBefore = this.data.points; }

  /** `me` is the player's boat, `nameOf` names computer captains only. Returns goals that were just reached. */
  onEvent(e: GameEvent, me: number, nameOf: (id: number) => string | null): Challenge[] {
    const { data } = this, done: Challenge[] = [];
    if (e.type === 'hit' && e.by === me && e.boat !== me) {
      done.push(...this.progress('damage', e.amount), ...this.progress('hit', 1, (c) => !!c.cause?.includes(e.cause)));
    } else if (e.type === 'sink' && e.boat === me) {
      data.losses++;
      const name = e.by >= 0 ? nameOf(e.by) : null;
      if (name) this.foe(name).by++;
      this.save();
    } else if (e.type === 'sink' && e.by === me) {
      data.sinks++;
      data.points++;
      data.streak = Math.max(1, data.streak);
      const name = nameOf(e.boat);
      if (name) this.foe(name).on++;
      done.push(...this.progress('sink', 1, (c) => !c.cause || c.cause.includes(e.cause)));
      this.save();
    } else if (e.boat !== me) return done;
    else if (e.type === 'streak') { data.streak = Math.max(e.count, data.streak); done.push(...this.progress('streak', e.count, undefined, true)); }
    else if (e.type === 'break') done.push(...this.progress('break', 1, (c) => c.kind === e.kind));
    else if (e.type === 'pickup' || e.type === 'supplySunk' || e.type === 'gunsTaken' || e.type === 'ignite') done.push(...this.progress(e.type, 1));
    if (done.length) this.save();
    return done;
  }

  /** Seconds under water since the last call. */
  dived(seconds: number): Challenge[] {
    const done = this.progress('under', seconds);
    if (done.length) this.save();
    return done;
  }

  finish(end: MatchEnd): MatchNews {
    const { data } = this, key = `${end.map} ${end.boat}`, best = (data.best[key] ??= { sinks: 0, wins: 0 });
    data.matches++;
    if (end.won) { data.wins++; best.wins++; data.points += CAREER.winPoints; }
    const record = end.sinks > best.sinks;
    best.sinks = Math.max(best.sinks, end.sinks);
    this.progress('match', 1, (c) => c.weather === end.weather);
    if (end.won) this.progress('win', 1, (c) => !c.mode || c.mode === end.mode);
    this.save();
    const before = this.rankAt(this.pointsBefore), now = this.rank;
    this.pointsBefore = data.points;
    return {
      best: record, done: this.fresh, rankUp: now > before ? this.rankName : null,
      unlocked: LOOK_KINDS.flatMap((k) => CAREER[k].filter((o) => o.rank > before && o.rank <= now)),
    };
  }
}
