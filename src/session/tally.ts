import type { BoatState, Cause, GameEvent } from '../core/types';
import { isUnder } from '../core/dive';

export interface Score { damage: number; by: Partial<Record<Cause, number>>; hits: Partial<Record<Cause, number>>; shots: number; streak: number; under: number }
export interface Award { name: string; boat: number; value: string }

const sum = (from: Partial<Record<Cause, number>>, causes: readonly Cause[]) => causes.reduce((n, c) => n + (from[c] ?? 0), 0);
const accuracy = (s: Score) => (s.shots ? Math.min(1, (s.hits.cannon ?? 0) / s.shots) : 0);

/** What a captain can be praised for, the rarest first: the number, how much is needed, and how to say it. */
const AWARDS: readonly [string, (s: Score) => number, number, (n: number) => string][] = [
  ['Deepest hunter', (s) => sum(s.hits, ['surfacing']), 1, (n) => `${n} from below`],
  ['Fire starter', (s) => sum(s.by, ['fire', 'blast']), 40, (n) => `${n} damage`],
  ['Ice breaker', (s) => sum(s.by, ['icefall']), 30, (n) => `${n} damage`],
  ['Most rams', (s) => sum(s.hits, ['ram']), 3, (n) => `${n} rams`],
  ['Longest run', (s) => s.streak, 3, (n) => `${n} in a row`],
  ['Mine layer', (s) => sum(s.by, ['mine']), 70, (n) => `${n} damage`],
  ['Sharpshooter', (s) => (s.shots >= 15 ? Math.round(accuracy(s) * 100) : 0), 25, (n) => `${n}% hits`],
  ['Most damage', (s) => s.damage, 60, (n) => `${n} damage`],
];

/** Counts what every captain does in a match, from the events that everybody gets. */
export class Tally {
  private readonly scores = new Map<number, Score>();

  reset(): void { this.scores.clear(); }

  of(id: number): Score {
    let s = this.scores.get(id);
    if (!s) this.scores.set(id, (s = { damage: 0, by: {}, hits: {}, shots: 0, streak: 0, under: 0 }));
    return s;
  }

  onEvent(e: GameEvent): void {
    if (e.type === 'fire') this.of(e.boat).shots++;
    if (e.type === 'sink' && e.by >= 0) this.of(e.by).streak = Math.max(1, this.of(e.by).streak);
    if (e.type === 'streak') this.of(e.boat).streak = Math.max(e.count, this.of(e.boat).streak);
    if (e.type !== 'hit' || e.by < 0 || e.by === e.boat) return;
    const s = this.of(e.by);
    s.damage += e.amount;
    s.by[e.cause] = (s.by[e.cause] ?? 0) + e.amount;
    s.hits[e.cause] = (s.hits[e.cause] ?? 0) + 1;
  }

  update(boats: readonly BoatState[], dt: number): void {
    for (const b of boats) if (!b.sunk && isUnder(b)) this.of(b.id).under += dt;
  }

  accuracy(id: number): number { return accuracy(this.of(id)); }

  /** What did the most damage. */
  favourite(id: number): Cause | null {
    const all = Object.entries(this.of(id).by) as [Cause, number][];
    return all.sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  }

  /** One award for each captain first, so they are spread out. `ids` are the boats that finished. */
  awards(ids: readonly number[], most = 4): Award[] {
    const all = AWARDS.flatMap(([name, count, least, say]) => {
      const best = ids.map((id) => ({ id, n: count(this.of(id)) })).sort((a, b) => b.n - a.n)[0];
      return best && best.n >= least ? [{ name, boat: best.id, value: say(Math.round(best.n)) }] : [];
    });
    const first = all.filter((a, i) => all.findIndex((o) => o.boat === a.boat) === i);
    return [...first, ...all.filter((a) => !first.includes(a))].slice(0, most);
  }
}
