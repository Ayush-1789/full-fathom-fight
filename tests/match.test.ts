import { describe, expect, it } from 'vitest';
import { hitsObstacle } from '../src/core/collide';
import { planSea, seaState, tideLevel } from '../src/core/match';
import { IDLE_INPUT, type BoatInput, type GameEvent } from '../src/core/types';
import { STEP, World } from '../src/core/world';
import { loadGameConfig } from '../src/data';
import { openWater } from './helpers';

/** A match on open water with one sea event, moved to a moment on the clock. */
function match(kind: 'whirlpool' | 'wave', at: number) {
  const g = openWater((c) => { c.match.event.kinds = [kind]; c.map.radius = 160; });
  g.world.startMatch();
  const a = g.world.addBoat(0, 'balanced', { x: 0, z: 0, heading: 0 });
  g.world.tick += Math.round(at / STEP);
  const events: (GameEvent & { at: number })[] = [];
  const run = (seconds: number, input: Partial<BoatInput> = {}) => {
    for (let i = 0; i < Math.round(seconds / STEP); i++) for (const e of g.world.step(new Map([[0, { ...IDLE_INPUT, ...input }]]))) events.push({ ...e, at: g.world.matchTime });
  };
  return { world: g.world, a, events, run, types: () => events.map((e) => e.type) };
}

describe('the match clock', () => {
  it('announces everything at the times in the plan and ends after 3 minutes', () => {
    const m = match('whirlpool', 0);
    m.a.x = 120;
    m.run(185);
    const when = Object.fromEntries(m.events.filter((e) => e.boat === -1).map((e) => [e.type, Math.round(e.at * 10) / 10]));
    expect(when).toEqual({ seaWarning: 55, seaStart: 60, seaEnd: 80, tideFalling: 90, rush: 150, matchEnd: 180 });
    expect(m.world.over).toBe(true);
    expect(m.world.timeLeft).toBe(0);
  });

  it('stops damage and controls after the end', () => {
    const m = match('whirlpool', 179.9);
    const enemy = m.world.addBoat(1, 'balanced', { x: 0, z: 25, heading: 0 });
    m.run(3, { fire: true, throttle: 1 });
    expect(enemy.health).toBe(100);
    expect(m.types().filter((t) => t === 'fire').length).toBeLessThanOrEqual(1);
  });

  it('starts a rematch at full time, on the same waves', () => {
    const m = match('whirlpool', 200);
    m.run(0.1);
    m.world.startMatch();
    expect(m.world.timeLeft).toBeCloseTo(180, 5);
    expect(m.world.over).toBe(false);
    expect(m.world.boats).toHaveLength(0);
  });

  it('gives crates back twice as fast in the final rush', () => {
    for (const [at, wait] of [[10, 8], [155, 4]] as const) {
      const m = match('whirlpool', at);
      m.world.crates = [{ id: 0, x: 0, z: 0, item: 'mines', returnsIn: 0, taken: 0 }];
      m.run(9);
      const [took, back] = [m.events.find((e) => e.type === 'pickup')!, m.events.find((e) => e.type === 'crateBack')!];
      expect(back.at - took.at, String(at)).toBeCloseTo(wait, 0);
    }
  });

  it('has no clock in free play', () => {
    const g = openWater();
    g.run(200);
    expect(g.events.filter((e) => e.boat === -1 && e.type !== 'crateBack')).toHaveLength(0);
    expect(g.world.sea().level).toBe(0);
  });
});

describe('the tide', () => {
  const c = loadGameConfig();
  it('falls between 1:30 and 1:45', () => {
    expect(tideLevel(c.match, 89)).toBeCloseTo(0, 10);
    expect(tideLevel(c.match, 97.5)).toBeCloseTo(-c.match.tide.drop / 2, 2);
    expect(tideLevel(c.match, 120)).toBeCloseTo(-c.match.tide.drop, 10);
  });

  it('turns sandbars into land and pushes boats off them', () => {
    const w = new World(loadGameConfig(), 4);
    w.startMatch();
    const bar = w.config.map.islands.find((i) => i.top < 0)!;
    expect(w.depthAt(bar.x, bar.z)).toBeGreaterThan(w.config.handling.draft);
    w.tick += Math.round(88 / STEP);
    const b = w.addBoat(0, 'balanced', { x: bar.x, z: bar.z, heading: 1 });
    for (let i = 0; i < 30 * 22; i++) w.step(new Map());
    expect(w.depthAt(bar.x, bar.z)).toBeLessThan(0);
    expect(w.depthAt(b.x, b.z)).toBeGreaterThan(0.5);
  });

  it('leaves less room to dive, and brings up a diver in water that got too shallow', () => {
    const g = openWater((k) => { k.map.deepDepth = 5; });
    g.world.startMatch();
    const b = g.world.addBoat(0, 'balanced');
    g.world.tick += Math.round(110 / STEP);
    const events: GameEvent[] = [];
    for (let i = 0; i < 30; i++) events.push(...g.world.step(new Map([[0, { ...IDLE_INPUT, dive: true }]])));
    expect(b.divePhase).toBe('surface');
    expect(events.some((e) => e.type === 'diveDenied' && e.reason === 'shallow')).toBe(true);
  });
});

describe('sea events', () => {
  it('are the same for everyone with the same seed, and both kinds happen', () => {
    const { match: c } = loadGameConfig();
    expect(planSea(c, 7, 3)).toEqual(planSea(c, 7, 3));
    expect(new Set([...Array(12).keys()].map((r) => planSea(c, 7, r).kind)).size).toBe(2);
  });

  it('the whirlpool pulls boats in, hurts in the middle, and a boost breaks free', () => {
    const drift = (boost: boolean) => {
      const m = match('whirlpool', 64);
      const { whirlpool: at } = m.world.config.map;
      Object.assign(m.a, { x: at.x + 20, z: at.z, heading: Math.PI / 2, vx: 6 });
      if (boost) Object.assign(m.a, { boostTime: 1.5, boostPower: 0.4 });
      m.run(1.5, boost ? { throttle: 1 } : {});
      return Math.hypot(m.a.x - at.x, m.a.z - at.z);
    };
    expect(drift(false)).toBeLessThan(16);
    expect(drift(true)).toBeGreaterThan(38);
    const m = match('whirlpool', 64);
    Object.assign(m.a, m.world.config.map.whirlpool);
    m.run(3);
    expect(m.events.filter((e) => e.type === 'hit' && e.cause === 'whirlpool').length).toBeGreaterThan(3);
  });

  it('a normal boat at full speed can still leave the outer half', () => {
    const m = match('whirlpool', 64);
    const { whirlpool: at } = m.world.config.map;
    Object.assign(m.a, { x: at.x + 24, z: at.z, heading: Math.PI / 2, vx: 24 });
    m.run(3, { throttle: 1 });
    expect(Math.hypot(m.a.x - at.x, m.a.z - at.z)).toBeGreaterThan(m.world.config.match.whirlpool.radius);
  });

  it('the giant wave throws boats lying across it and lifts boats facing it', () => {
    const meet = (turn: number, dive = false, throttle = 0) => {
      const m = match('wave', 60);
      const { angle, offset } = m.world.plan;
      // In the middle of the marked path.
      Object.assign(m.a, { x: Math.cos(angle) * offset, z: -Math.sin(angle) * offset, heading: angle + turn });
      if (dive) Object.assign(m.a, { divePhase: 'under', submerge: 1, underTime: -20, diveHeld: true, diveArmed: false });
      m.run(20, { dive, throttle });
      return m;
    };
    const side = meet(Math.PI / 2);
    expect(side.types().filter((t) => t === 'thrown')).toHaveLength(1);
    expect(side.a.health).toBe(100 - side.world.config.match.wave.damage);
    const facing = meet(Math.PI, false, 1);
    expect(facing.types()).not.toContain('thrown');
    expect(facing.types()).toContain('launch');
    expect(facing.a.health).toBe(100);
    expect(meet(Math.PI / 2, true).types()).not.toContain('thrown');
  });

  it('the wave crosses the whole bay in its 20 seconds', () => {
    const c = loadGameConfig();
    const at = (t: number) => seaState(c.match, { kind: 'wave', angle: 0, offset: 0 }, { x: 0, z: 0 }, c.map.radius, t).front;
    expect(at(60)).toBeLessThan(-c.map.radius);
    expect(at(80)).toBeGreaterThan(c.map.radius);
  });

  it('gives the point to the last attacker when the sea finishes a boat', () => {
    const m = match('whirlpool', 64);
    const { whirlpool: at } = m.world.config.map;
    const other = m.world.addBoat(1, 'balanced', { x: 140, z: 0, heading: 0 });
    Object.assign(m.a, { x: at.x, z: at.z, health: 5, lastHitBy: 1, lastHitAge: 3 });
    m.run(1);
    expect(m.events.find((e) => e.type === 'sink')).toMatchObject({ boat: 0, by: 1, cause: 'whirlpool' });
    expect(other.sinks).toBe(1);
  });
});

describe('new items', () => {
  const duel = (gap: number, item: 'harpoon' | 'shield' | 'shockwave' | 'mortar', facing = 0) => {
    const g = openWater();
    const enemy = g.world.addBoat(1, 'balanced', { x: 0, z: g.boat.z + gap, heading: facing });
    g.boat.item = item;
    const events: GameEvent[] = [];
    const run = (seconds: number, mine: Partial<BoatInput> = {}, theirs: Partial<BoatInput> = {}) => {
      for (let i = 0; i < Math.round(seconds / STEP); i++) events.push(...g.world.step(new Map([[0, { ...IDLE_INPUT, ...mine }], [1, { ...IDLE_INPUT, ...theirs }]])));
    };
    return { world: g.world, me: g.boat, enemy, events, run, hits: () => events.filter((e) => e.type === 'hit') };
  };

  it('a harpoon does 10 damage and pulls the target closer', () => {
    const d = duel(26, 'harpoon');
    d.run(2.2, { item: true });
    expect(d.hits()[0]).toMatchObject({ boat: 1, amount: 10, cause: 'harpoon' });
    expect(d.enemy.z - d.me.z).toBeLessThan(15);
    const far = duel(45, 'harpoon');
    far.run(2, { item: true });
    expect(far.hits()).toHaveLength(0);
  });

  it('a boost or a dive tears the rope', () => {
    for (const how of ['boost', 'dive'] as const) {
      const d = duel(24, 'harpoon');
      d.run(0.6, { item: true });
      expect(d.world.tethers).toHaveLength(1);
      if (how === 'boost') d.enemy.boostTime = 1;
      d.run(0.6, {}, { throttle: 1, dive: how === 'dive' });
      expect(d.world.tethers, how).toHaveLength(0);
      expect(d.events.some((e) => e.type === 'harpoonSnap'), how).toBe(true);
    }
  });

  it('a shield blocks all damage for 4 seconds', () => {
    const d = duel(25, 'shield');
    d.run(3.7, { item: true }, {});
    d.world.torpedoes.push({ id: 9, by: 1, x: d.me.x, z: d.me.z + 2, heading: Math.PI, left: 10 });
    d.run(0.2);
    expect(d.me.health).toBe(100);
    d.run(0.4);
    d.world.torpedoes.push({ id: 10, by: 1, x: d.me.x, z: d.me.z + 2, heading: Math.PI, left: 10 });
    d.run(0.2);
    expect(d.me.health).toBe(55);
  });

  it('a shockwave does 15 damage and a push within 14 m, and forces divers up', () => {
    const d = duel(12, 'shockwave');
    Object.assign(d.enemy, { divePhase: 'under', submerge: 1, diveHeld: true, diveArmed: false });
    d.run(0.6, { item: true }, { dive: true });
    expect(d.enemy.health).toBe(85);
    expect(d.enemy.divePhase).toBe('surface');
    expect(d.enemy.z - d.me.z).toBeGreaterThan(16);
    const far = duel(16, 'shockwave');
    far.run(0.6, { item: true });
    expect(far.enemy.health).toBe(100);
  });

  it('a mortar lands after 1.5 s for 40 damage, and diving avoids it', () => {
    const d = duel(50, 'mortar');
    d.run(1.4, { item: true });
    expect(d.hits()).toHaveLength(0);
    d.run(0.2);
    expect(d.hits()[0]).toMatchObject({ boat: 1, amount: 40, cause: 'mortar' });
    const under = duel(50, 'mortar');
    under.run(2, { item: true }, { dive: true });
    expect(under.enemy.health).toBe(100);
  });
});

describe('boats', () => {
  it('the three types differ in speed, health and dive time the way the plan says', () => {
    const { boats: b } = loadGameConfig();
    expect([b.light.health, b.balanced.health, b.heavy.health]).toEqual([80, 100, 130]);
    expect(b.light.topSpeed).toBeGreaterThan(b.balanced.topSpeed);
    expect(b.heavy.topSpeed).toBeLessThan(b.balanced.topSpeed);
    expect(b.light.maxDiveTime).toBeGreaterThan(b.heavy.maxDiveTime);
  });
});

describe('the map at low tide', () => {
  it('keeps every spawn and crate reachable', () => {
    const w = new World(loadGameConfig(), 1);
    w.startMatch();
    w.tick += Math.round(120 / STEP);
    const { map } = w.config;
    for (const p of [...map.spawns, ...map.crates]) {
      expect(w.depthAt(p.x, p.z), JSON.stringify(p)).toBeGreaterThan(1.1);
      expect(hitsObstacle(map, p.x, p.z, 3, 'boats')).toBe(false);
    }
    expect(w.depthAt(map.whirlpool.x, map.whirlpool.z)).toBeGreaterThan(5);
  });
});
