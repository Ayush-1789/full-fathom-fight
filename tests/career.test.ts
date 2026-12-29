import { describe, expect, it } from 'vitest';
import type { GameEvent } from '../src/core/types';
import { MAPS } from '../src/data';
import { CAREER, LOOK_KINDS, packLook, readLook } from '../src/data/looks';
import { Career, challengesOf, type MatchEnd } from '../src/session/career';
import { Tally } from '../src/session/tally';

const shelf = (start: Record<string, string> = {}) => { const all = new Map(Object.entries(start)); return { all, getItem: (k: string) => all.get(k) ?? null, setItem: (k: string, v: string) => void all.set(k, v) }; };
const at = { x: 0, z: 0 };
const sink = (boat: number, by: number, cause: 'cannon' | 'ram' = 'cannon'): GameEvent => ({ ...at, type: 'sink', boat, by, cause });
const hit = (boat: number, by: number, amount: number, cause: 'cannon' | 'ram' | 'surfacing' = 'cannon'): GameEvent => ({ ...at, type: 'hit', boat, by, amount, cause, y: 0 });
const names = (id: number) => ['', 'Viper', 'Kraken'][id] || null;
const end = (o: Partial<MatchEnd> = {}): MatchEnd => ({ won: false, map: 'harbour', weather: 'day', mode: 'solo', boat: 'light', sinks: 0, ...o });
/** A day without goals that these tests would reach by accident. */
const make = (store = shelf(), day = '2026-12-29') => new Career(store, () => day);

describe('saved progress', () => {
  it('keeps wins, sinks, the longest run and the best match on each map and boat', () => {
    const store = shelf(), c = make(store);
    c.begin();
    c.onEvent(sink(1, 0), 0, names);
    c.onEvent({ ...at, type: 'streak', boat: 0, count: 4 }, 0, names);
    c.onEvent(sink(2, 1), 0, names);
    expect(c.finish(end({ won: true, sinks: 4 })).best).toBe(true);
    expect(c.finish(end({ sinks: 3 })).best).toBe(false);
    expect(c.finish(end({ sinks: 1, boat: 'heavy' })).best).toBe(true);
    expect(make(store).data).toMatchObject({ matches: 3, wins: 1, sinks: 1, streak: 4, best: { 'harbour light': { sinks: 4, wins: 1 }, 'harbour heavy': { sinks: 1, wins: 0 } } });
  });

  it('survives a broken file and a browser that saves nothing', () => {
    for (const text of ['', '{', 'null', '[]', '{"sinks":"9","foes":3,"best":{"a":null},"day":{"date":1}}', '{"points":-5,"look":7}']) {
      const c = make(shelf({ 'full-fathom-fight-career': text }));
      expect([c.data.sinks, c.data.points, c.rank, c.rival, c.look.paint]).toEqual([0, 0, 0, null, 'grey']);
      expect(c.goals).toHaveLength(3);
    }
    const none = new Career(null, () => 'x');
    none.onEvent(sink(1, 0), 0, names);
    expect(none.data.sinks).toBe(1);
  });
});

describe('the rival', () => {
  it('is whoever sank the player most, from the third time on, and can be forgiven', () => {
    const store = shelf(), c = make(store);
    for (const by of [1, 2, 1, 2]) c.onEvent(sink(0, by), 0, names);
    expect(c.rival).toBeNull();
    c.onEvent(sink(0, 2), 0, names);
    c.onEvent(sink(2, 0), 0, names);
    expect(make(store).rival).toEqual({ name: 'Kraken', by: 3, on: 1 });
    c.forgive();
    expect([c.rival, make(store).rival]).toEqual([null, null]);
  });

  it('is never a person or the sea', () => {
    const c = make();
    for (let i = 0; i < 5; i++) { c.onEvent(sink(0, 7), 0, names); c.onEvent(sink(0, -1), 0, names); }
    expect(c.rival).toBeNull();
    expect(c.data.losses).toBe(10);
  });
});

describe('ranks and looks', () => {
  it('unlock looks that can only be worn from their rank on', () => {
    const c = make();
    c.begin();
    c.wear('paint', 'deep');
    expect(c.look.paint).toBe('grey');
    for (let i = 0; i < 8; i++) c.onEvent(sink(1, 0), 0, names);
    const news = c.finish(end());
    expect(news.rankUp).not.toBeNull();
    expect(news.unlocked.map((o) => o.id)).toContain('deep');
    c.wear('paint', 'deep');
    expect(c.look.paint).toBe('deep');
    expect(c.finish(end()).unlocked).toEqual([]);
    const cheat = make(shelf({ 'full-fathom-fight-career': JSON.stringify({ look: 'gold.crown.violet' }) }));
    expect(packLook(cheat.look)).toBe('grey.none.white');
  });

  it('give something new at every rank', () => {
    CAREER.ranks.slice(1).forEach(([name], i) => expect([name, LOOK_KINDS.some((k) => CAREER[k].some((o) => o.rank === i + 1))]).toEqual([name, true]));
    expect(new Set(LOOK_KINDS.flatMap((k) => CAREER[k].map((o) => o.id))).size).toBe(LOOK_KINDS.reduce((n, k) => n + CAREER[k].length, 0));
  });

  it('read only known looks from other devices', () => {
    for (const odd of [null, 5, {}, 'x', 'gold', '<b>.none.white', 'toString.__proto__.constructor']) expect(packLook(readLook(odd))).toBe(odd === 'gold' ? 'gold.none.white' : 'grey.none.white');
    expect(readLook('dazzle.skull.amber')).toEqual({ paint: 'dazzle', flag: 'skull', wake: 'amber' });
  });
});

describe('challenges', () => {
  it('are three a day, the same for everyone, and all of them come up', () => {
    const seen = new Set<string>();
    for (let d = 0; d < 200; d++) { const list = challengesOf(`day ${d}`); expect(list).toHaveLength(3); for (const c of list) seen.add(c.id); }
    expect(seen.size).toBe(CAREER.challenges.flat().length);
    expect(challengesOf('2027-01-01')).toEqual(challengesOf('2027-01-01'));
  });

  it('can each be reached by playing, count once and start again the next day', () => {
    const own = { ...at, boat: 0 };
    const act: Record<string, (c: Career) => void> = {
      sink: (c) => { for (const cause of ['cannon', 'ram', 'surfacing', 'torpedo', 'dam'] as const) c.onEvent({ ...at, type: 'sink', boat: 1, by: 0, cause }, 0, names); },
      hit: (c) => { for (const cause of ['cannon', 'mine', 'mortar', 'icefall'] as const) c.onEvent({ ...at, type: 'hit', boat: 1, by: 0, amount: 1, cause, y: 0 }, 0, names); },
      damage: (c) => { c.onEvent(hit(1, 0, 50, 'ram'), 0, names); },
      streak: (c) => { c.onEvent({ ...own, type: 'streak', count: 3 }, 0, names); },
      under: (c) => { c.dived(5); },
      pickup: (c) => { c.onEvent({ ...own, type: 'pickup', item: 'mines' }, 0, names); },
      supplySunk: (c) => { c.onEvent({ ...own, type: 'supplySunk' }, 0, names); },
      gunsTaken: (c) => { c.onEvent({ ...own, type: 'gunsTaken' }, 0, names); },
      ignite: (c) => { c.onEvent({ ...own, type: 'ignite' }, 0, names); },
      break: (c) => { c.onEvent({ ...own, type: 'break', piece: 'rigA', kind: 'rig' }, 0, names); },
      match: (c) => { c.finish(end({ weather: 'storm' })); },
      win: (c) => { c.finish(end({ won: true, mode: 'zones' })); },
    };
    for (const goal of CAREER.challenges.flat()) {
      let day = '';
      for (let d = 0; !day; d++) if (challengesOf(`day ${d}`).some((c) => c.id === goal.id)) day = `day ${d}`;
      let today = day;
      const c = new Career(shelf(), () => today), left = () => c.goals.find((g) => g.goal.id === goal.id)!;
      for (let i = 0; i < 40; i++) act[goal.on]!(c);
      expect([goal.id, left().done]).toEqual([goal.id, goal.need]);
      today = day + 'x';
      expect(c.goals.every((g) => g.done === 0)).toBe(true);
    }
  });

  it('name maps that exist', () => {
    const maps = Object.values(MAPS).map((m) => m.name.toLowerCase());
    for (const { text } of CAREER.challenges.flat()) if (text.includes(':')) expect(maps.some((m) => text.toLowerCase().startsWith(m) || m.includes(text.toLowerCase().split(':')[0]!)), text).toBe(true);
  });
});

describe('the match tally', () => {
  it('counts damage, accuracy and the favourite weapon', () => {
    const t = new Tally();
    for (let i = 0; i < 4; i++) t.onEvent({ ...at, type: 'fire', boat: 0, y: 0, heading: 0 });
    t.onEvent(hit(1, 0, 15));
    t.onEvent(hit(1, 0, 30, 'ram'));
    t.onEvent(hit(0, 0, 99));
    t.onEvent(hit(0, -1, 99));
    expect([t.of(0).damage, t.accuracy(0), t.favourite(0), t.favourite(3), t.accuracy(3)]).toEqual([45, 0.25, 'ram', null, 0]);
  });

  it('spreads the awards over the captains', () => {
    const t = new Tally();
    for (let i = 0; i < 5; i++) t.onEvent(hit(3, 1, 30, 'ram'));
    t.onEvent(hit(3, 2, 10, 'surfacing'));
    expect(t.awards([0, 1, 2, 3])).toEqual([
      { name: 'Deepest hunter', boat: 2, value: '1 from below' }, { name: 'Most rams', boat: 1, value: '5 rams' }, { name: 'Most damage', boat: 1, value: '150 damage' },
    ]);
    // Someone who left gets none.
    expect(t.awards([0, 1, 3]).map((a) => a.name)).toEqual(['Most rams', 'Most damage']);
    t.reset();
    expect(t.awards([0, 1])).toEqual([]);
  });
});
