import { describe, expect, it } from 'vitest';
import { BotController } from '../src/controllers/bot';
import { hurt } from '../src/core/combat';
import { IDLE_INPUT, type BoatInput, type GameEvent, type MatchMode } from '../src/core/types';
import { STEP, World } from '../src/core/world';
import { loadBotSettings, loadGameConfig, ROSTER } from '../src/data';
import { openWater } from './helpers';

/** Two boats per team on flat, open water. */
function match(mode: MatchMode) {
  const g = openWater((c) => { c.map.radius = 500; c.match.event.kinds = ['whirlpool']; });
  g.world.startMatch(mode);
  const w = g.world;
  const [a, mate, foe, foe2] = [0, 1, 2, 3].map((id) => w.addBoat(id, 'balanced', { x: 200 + id * 30, z: 200, heading: 0 }, id < 2 ? 0 : 1)) as [ReturnType<World['addBoat']>, ReturnType<World['addBoat']>, ReturnType<World['addBoat']>, ReturnType<World['addBoat']>];
  const events: GameEvent[] = [];
  const run = (seconds: number, inputs: Record<number, Partial<BoatInput>> = {}) => {
    for (let i = 0; i < Math.round(seconds / STEP); i++) events.push(...w.step(new Map(Object.entries(inputs).map(([id, v]) => [Number(id), { ...IDLE_INPUT, ...v }]))));
  };
  return { w, a, mate, foe, foe2, events, run };
}

describe('team matches', () => {
  it('nothing hurts a team mate, and shots go past them to the enemy behind', () => {
    const m = match('teams');
    Object.assign(m.mate, { x: 200, z: 215 });
    Object.assign(m.foe, { x: 200, z: 230 });
    m.run(1, { 0: { fire: true } });
    expect(m.mate.health).toBe(100);
    expect(m.foe.health).toBeLessThan(100);
    for (const item of ['mortar', 'shockwave', 'harpoon', 'torpedo', 'mines'] as const) {
      const n = match('teams');
      Object.assign(n.mate, { x: 200, z: item === 'mines' ? 190 : 210 });
      n.a.item = item;
      n.run(4, { 0: { item: true } });
      expect(n.mate.health, item).toBe(100);
    }
  });

  it('ramming a team mate only pushes', () => {
    const m = match('teams');
    Object.assign(m.a, { x: 200, z: 180, vz: 24 });
    Object.assign(m.mate, { x: 200, z: 195, heading: Math.PI / 2 });
    m.run(1.5, { 0: { throttle: 1 } });
    expect(m.events.some((e) => e.type === 'ram')).toBe(true);
    expect([m.a.health, m.mate.health]).toEqual([100, 100]);
    expect(m.mate.z).toBeGreaterThan(196);
  });

  it('counts sinks for the team, breaks a tie by losses, and keeps the team after coming back', () => {
    const m = match('teams');
    hurt(m.w, m.foe, 200, 0, 'cannon', m.events);
    expect(m.w.teamScore).toEqual([1, 0]);
    expect(m.w.leader()).toBe(0);
    m.run(3.2);
    expect(m.w.boats.find((b) => b.id === 2)).toMatchObject({ team: 1, sunk: false, deaths: 1 });
    hurt(m.w, m.a, 200, 3, 'cannon', m.events);
    expect(m.w.leader()).toBe(-1);
    // Sunk by the sea with no enemy to thank: one more loss, no point.
    hurt(m.w, m.mate, 200, -1, 'whirlpool', m.events);
    expect(m.w.teamScore).toEqual([1, 1]);
    expect(m.w.leader()).toBe(1);
  });
});

describe('capture', () => {
  const zoneAt = (w: World) => w.zones[0]!;
  it('one boat takes a zone in 4 s, two are faster, and it scores while held', () => {
    const m = match('zones'), z = zoneAt(m.w);
    Object.assign(m.a, { x: z.x, z: z.z });
    m.run(3.8);
    expect(z.owner).toBe(-1);
    m.run(0.4);
    expect(z.owner).toBe(0);
    m.run(10);
    expect(m.w.teamScore[0]).toBeCloseTo(5, 0);
    const fast = match('zones'), f = zoneAt(fast.w);
    Object.assign(fast.a, { x: f.x - 5, z: f.z });
    Object.assign(fast.mate, { x: f.x + 5, z: f.z });
    fast.run(2.8);
    expect(f.owner).toBe(0);
  });

  it('stops while both teams are there, ignores divers, and can be taken away', () => {
    const m = match('zones'), z = zoneAt(m.w);
    Object.assign(m.a, { x: z.x - 6, z: z.z });
    Object.assign(m.foe, { x: z.x + 6, z: z.z });
    m.run(5);
    expect(z).toMatchObject({ owner: -1, contested: true });
    Object.assign(m.foe, { divePhase: 'under', submerge: 1, underTime: -20, diveHeld: true, diveArmed: false });
    m.run(4.2, { 2: { dive: true } });
    expect(z.owner).toBe(0);
    m.a.x += 100;
    Object.assign(m.foe, { divePhase: 'surface', submerge: 0 });
    m.run(4.1);
    expect(z.owner).toBe(-1);
    m.run(4.2);
    expect(z.owner).toBe(1);
    expect(m.events.filter((e) => e.type === 'zoneTaken').map((e) => e.type === 'zoneTaken' && e.team)).toEqual([0, 1]);
  });

  it('every zone stays deep enough for boats at low tide', () => {
    const w = new World(loadGameConfig(), 1);
    w.startMatch('zones');
    w.tick += Math.round(120 / STEP);
    for (const z of w.zones) {
      let wet = 0;
      for (let i = 0; i < 60; i++) { const r = z.radius * Math.sqrt((i + 0.5) / 60), t = i * 2.4; if (w.depthAt(z.x + Math.cos(t) * r, z.z + Math.sin(t) * r) > 1.1) wet++; }
      expect(wet / 60, z.name).toBeGreaterThan(0.84);
    }
  });
});

describe('a match alone', () => {
  it('is a draw when the best two have the same sinks and losses', () => {
    const m = match('solo');
    expect(m.w.leader()).toBe(-1);
    hurt(m.w, m.foe, 200, 0, 'cannon', m.events);
    expect(m.w.leader()).toBe(0);
    hurt(m.w, m.foe2, 200, m.mate.id, 'cannon', m.events);
    expect(m.w.leader()).toBe(-1);
    // Then the one that lost fewer boats is ahead.
    hurt(m.w, m.a, 200, -1, 'whirlpool', m.events);
    expect(m.w.leader()).toBe(m.mate.team);
  });
});

describe('streaks', () => {
  it('count sinks in a row and end when the boat is sunk', () => {
    const m = match('solo');
    for (const b of [m.w.addBoat(1, 'balanced', undefined, 1), m.foe, m.foe2]) hurt(m.w, b, 200, 0, 'cannon', m.events);
    expect(m.events.filter((e) => e.type === 'streak').map((e) => e.type === 'streak' && e.count)).toEqual([2, 3]);
    m.run(3.2);
    hurt(m.w, m.w.boats.find((b) => b.id === 0)!, 200, 1, 'cannon', m.events);
    expect(m.events.find((e) => e.type === 'streakEnd')).toMatchObject({ boat: 0, by: 1, count: 3 });
    expect(m.w.boats.find((b) => b.id === 0)!.streak).toBe(0);
  });
});

describe('damage', () => {
  it('makes a boat turn and run a little worse, but never by more than a quarter', () => {
    const lap = (health: number) => {
      const g = openWater();
      g.boat.health = health;
      g.run(6);
      const speed = g.speed();
      const before = g.boat.heading;
      g.run(1, { steer: 1 });
      return { speed, turn: Math.abs(g.boat.heading - before) };
    };
    const [fine, half, wreck] = [lap(100), lap(51), lap(5)];
    expect(half).toEqual(fine);
    for (const k of ['speed', 'turn'] as const) {
      expect(wreck[k]).toBeLessThan(fine[k] * 0.95);
      expect(wreck[k]).toBeGreaterThan(fine[k] * 0.75);
    }
  });
});

describe('captains', () => {
  function brawl(mode: MatchMode, seed: number) {
    const w = new World(loadGameConfig(), seed);
    w.startMatch(mode);
    const bots = Array.from({ length: 8 }, (_, i) => {
      const s = w.config.map.spawns[i]!, c = ROSTER[i]!;
      w.addBoat(i, c.boat ?? 'balanced', { ...s, heading: Math.atan2(-s.x, -s.z) }, mode === 'solo' ? i : s.x < -20 ? 0 : 1);
      return new BotController(i, w, loadBotSettings(), c.style ?? 'chaser', seed, c.habits);
    });
    const events: GameEvent[] = [];
    for (let i = 0; i < 181 * 30; i++) events.push(...w.step(new Map(bots.map((b) => [b.boatId, b.read()]))));
    return { w, events };
  }

  it('finish whole matches in every mode, never sink a friend, and take zones', () => {
    for (const mode of ['teams', 'zones'] as const) {
      const { w, events } = brawl(mode, 5);
      expect(w.over).toBe(true);
      const team = (id: number) => w.boats.find((b) => b.id === id)!.team;
      const sinks = events.filter((e) => e.type === 'sink');
      expect(sinks.length).toBeGreaterThan(8);
      for (const e of sinks) if (e.by >= 0) expect(team(e.by)).not.toBe(team(e.boat));
      if (mode === 'zones') expect(events.filter((e) => e.type === 'zoneTaken').length).toBeGreaterThan(3);
      expect(w.teamScore[0] + w.teamScore[1]).toBeGreaterThan(8);
    }
  }, 20000);
});
