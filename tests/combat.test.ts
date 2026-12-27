import { describe, expect, it } from 'vitest';
import { aimTarget } from '../src/core/combat';
import { waterDepth } from '../src/core/terrain';
import { hitsObstacle } from '../src/core/collide';
import { IDLE_INPUT, type BoatInput, type BoatState, type GameEvent } from '../src/core/types';
import { STEP, World } from '../src/core/world';
import { loadGameConfig } from '../src/data';
import { openWater } from './helpers';

/** Two boats on flat water. Boat 0 faces +z towards boat 1. */
function duel(gap = 25, facing = 0) {
  const g = openWater();
  const enemy = g.world.addBoat(1, 'balanced', { x: 0, z: g.boat.z + gap, heading: facing });
  const events: (GameEvent & { at: number })[] = [];
  const run = (seconds: number, mine: Partial<BoatInput> = {}, theirs: Partial<BoatInput> = {}) => {
    for (let i = 0; i < Math.round(seconds / STEP); i++) {
      const inputs = new Map([[0, { ...IDLE_INPUT, ...mine }], [1, { ...IDLE_INPUT, ...theirs }]]);
      for (const e of g.world.step(inputs)) events.push({ ...e, at: g.world.time });
    }
  };
  const find = <T extends GameEvent['type']>(type: T) => events.filter((e): e is Extract<GameEvent, { type: T }> & { at: number } => e.type === type);
  const now = (id: number) => g.world.boats.find((b) => b.id === id)!;
  return { world: g.world, me: g.boat, enemy, run, find, now };
}
const under = (b: BoatState) => Object.assign(b, { divePhase: 'under', submerge: 1, diveHeld: true, diveArmed: false });

describe('cannon', () => {
  it('does 15 damage, fires every 0.65 s and sinks a balanced boat in 7 hits', () => {
    const d = duel();
    d.run(5.5, { fire: true });
    const hits = d.find('hit');
    expect(hits[0]!.amount).toBe(15);
    expect(d.find('fire')[1]!.at - d.find('fire')[0]!.at).toBeCloseTo(0.65, 1);
    expect(d.find('sink')).toHaveLength(1);
    expect(hits).toHaveLength(7);
    expect(d.me.sinks).toBe(1);
  });

  it('reaches 45 m but not further', () => {
    const near = duel(44); near.run(1.5, { fire: true });
    const far = duel(58); far.run(1.5, { fire: true });
    expect(near.find('hit').length).toBeGreaterThan(0);
    expect(far.find('hit')).toHaveLength(0);
    expect(far.find('shotSplash').length).toBeGreaterThan(0);
  });

  it('bends a little towards a target near the bow, and not to one at the side', () => {
    const d = duel();
    d.me.heading = 0.12;
    expect(aimTarget(d.world, d.me)?.boat.id).toBe(1);
    d.run(0.7, { fire: true });
    expect(d.find('hit')).toHaveLength(1);
    d.me.heading = 0.5;
    expect(aimTarget(d.world, d.me)).toBeNull();
  });

  it('passes over divers, and divers cannot fire', () => {
    const d = duel();
    under(d.enemy);
    d.run(2, { fire: true }, { dive: true, fire: true });
    expect(d.find('hit')).toHaveLength(0);
    expect(d.find('fire').every((e) => e.boat === 0)).toBe(true);
  });

  it('can be jumped over', () => {
    const d = duel();
    Object.assign(d.enemy, { y: 4, vy: 6, airborne: true });
    d.run(0.4, { fire: true });
    expect(d.find('hit')).toHaveLength(0);
  });
});

describe('ramming', () => {
  const ram = (speed: number, change?: (d: ReturnType<typeof duel>) => void, dive = false) => {
    const d = duel(14, Math.PI / 2);
    d.me.vz = speed;
    change?.(d);
    d.run(1.2, { throttle: speed / 24.5 }, { dive });
    return d;
  };

  it('does 10 to 35 damage at 12 m/s or more, and a quarter comes back', () => {
    const [victim, rammer] = [ram(24.5).find('hit')[0]!, ram(24.5).find('hit')[1]!];
    expect(victim).toMatchObject({ boat: 1, by: 0, cause: 'ram' });
    expect(victim.amount).toBeGreaterThan(18);
    expect(victim.amount).toBeLessThanOrEqual(35);
    expect(rammer.boat).toBe(0);
    expect(rammer.amount / victim.amount).toBeCloseTo(0.25, 1);
  });

  it('does nothing when slow', () => {
    const d = ram(8);
    expect(d.find('ram').length).toBeGreaterThan(0);
    expect(d.find('hit')).toHaveLength(0);
  });

  it('hurts both fully in a head-on crash', () => {
    const d = duel(20, Math.PI);
    d.me.vz = 20; d.enemy.vz = -20;
    d.run(1, { throttle: 1 }, { throttle: 1 });
    expect(d.find('hit').slice(0, 2).map((h) => h.amount)).toEqual([35, 35]);
  });

  it('passes over divers', () => {
    const d = ram(24.5, (x) => under(x.enemy), true);
    expect(d.find('ram')).toHaveLength(0);
    expect(d.me.z).toBeGreaterThan(d.enemy.z + 4);
  });
});

describe('surfacing', () => {
  it('under an enemy does 10 damage and throws them aside', () => {
    const d = duel(1);
    under(d.me);
    d.run(1);
    expect(d.find('hit')[0]).toMatchObject({ boat: 1, by: 0, amount: 10, cause: 'surfacing' });
    expect(d.find('hit')).toHaveLength(1);
    expect(Math.hypot(d.enemy.x - d.me.x, d.enemy.z - d.me.z)).toBeGreaterThan(3);
  });

  it('next to nobody does nothing', () => {
    const d = duel(12);
    under(d.me);
    d.run(1);
    expect(d.find('hit')).toHaveLength(0);
  });
});

describe('items', () => {
  it('a torpedo runs straight, does 45 damage and hits divers', () => {
    for (const dive of [false, true]) {
      const d = duel(40, Math.PI / 2);
      d.me.item = 'torpedo';
      if (dive) under(d.enemy);
      d.run(1.6, { item: true }, { dive });
      expect(d.find('hit')[0], String(dive)).toMatchObject({ boat: 1, amount: 45, cause: 'torpedo' });
      expect(d.me.item).toBeNull();
    }
  });

  it('drops 3 mines behind that do 35 damage, hit divers and spare their owner', () => {
    for (const dive of [false, true]) {
      const d = duel(-40);
      d.me.item = 'mines';
      d.run(1, { item: true });
      expect(d.world.mines).toHaveLength(3);
      expect(d.world.mines.every((m) => m.z < d.me.z)).toBe(true);
      if (dive) under(d.enemy);
      d.run(3, {}, { throttle: 1, dive });
      expect(d.find('hit')[0], String(dive)).toMatchObject({ boat: 1, by: 0, amount: 35, cause: 'mine' });
      expect(d.find('hit').filter((h) => h.boat === 0 && h.cause === 'mine')).toHaveLength(0);
    }
  });

  it('mines can be shot', () => {
    const d = duel(200);
    d.world.mines.push({ id: 99, by: 1, x: 0, z: d.me.z + 20, age: 5 });
    d.run(1, { fire: true });
    expect(d.find('explode')).toHaveLength(1);
    expect(d.world.mines).toHaveLength(0);
    expect(d.me.health).toBe(100);
  });

  it('crates give one item at a time and return after 8 s', () => {
    const g = openWater((c) => (c.map.crates = [{ x: 0, z: -100 }, { x: 0, z: -80 }]));
    g.run(3);
    expect(g.find('pickup')).toHaveLength(1);
    g.run(8);
    expect(g.find('crateBack')[0]!.at - g.find('pickup')[0]!.at).toBeCloseTo(8, 1);
  });

  it('cannot be picked up or used underwater', () => {
    const g = openWater((c) => (c.map.crates = [{ x: 0, z: -100 }]));
    g.run(0.8);
    g.boat.z = -112;
    under(g.boat);
    g.run(1.5, { dive: true });
    expect(g.find('pickup')).toHaveLength(0);
    g.boat.item = 'torpedo';
    g.run(0.3, { dive: true, item: true });
    expect(g.boat.item).toBe('torpedo');
  });
});

describe('sinking and coming back', () => {
  it('returns after 3 s with full health and 2 s of protection', () => {
    const d = duel();
    d.enemy.health = 15;
    d.enemy.item = 'mines';
    d.run(4, { throttle: 0 });
    d.run(0.5, { fire: true });
    const sunk = d.find('sink')[0]!;
    d.run(3.2);
    expect(d.find('respawn')[0]!.at - sunk.at).toBeCloseTo(3, 1);
    expect(d.now(1)).toMatchObject({ health: 100, item: null, deaths: 1, sunk: false });
    expect(d.now(1).safeFor).toBeGreaterThan(1.5);
  });

  it('protection blocks damage and ends on firing', () => {
    const d = duel();
    d.enemy.safeFor = 2;
    d.run(0.5, { fire: true });
    expect(d.find('protected')).toHaveLength(1);
    expect(d.enemy.health).toBe(100);
    d.run(0.1, {}, { fire: true });
    expect(d.enemy.safeFor).toBe(0);
  });

  it('gives the point to the last attacker of the past 8 s', () => {
    for (const [age, points] of [[7, 1], [9, 0]] as const) {
      const d = duel(30);
      Object.assign(d.enemy, { health: 1, lastHitBy: 0, lastHitAge: age });
      // Boat 1 loses its last health to a mine that belongs to nobody.
      d.world.mines.push({ id: 99, by: -1, x: d.enemy.x, z: d.enemy.z, age: 5 });
      d.run(0.1);
      expect(d.find('sink')).toHaveLength(1);
      expect(d.me.sinks).toBe(points);
    }
  });

  it('comes back at the place furthest from enemies', () => {
    const d = duel(20);
    d.world.config.map.spawns = [{ x: 0, z: -120 }, { x: 300, z: 0 }, { x: 40, z: 0 }];
    Object.assign(d.enemy, { sunk: true, respawnIn: 0.05 });
    d.run(0.1);
    expect(d.now(1).x).toBeCloseTo(300, 0);
  });
});

describe('the map', () => {
  it('has 12 crates and 8 or more spawns, all in open water', () => {
    const { map, dive } = loadGameConfig();
    expect(map.crates).toHaveLength(12);
    expect(map.spawns.length).toBeGreaterThanOrEqual(8);
    for (const p of map.spawns) {
      expect(waterDepth(map, p.x, p.z), JSON.stringify(p)).toBeGreaterThan(dive.minDepth);
      expect(hitsObstacle(map, p.x, p.z, 8, 'boats'), JSON.stringify(p)).toBe(false);
    }
    for (const p of map.crates) {
      expect(waterDepth(map, p.x, p.z), JSON.stringify(p)).toBeGreaterThan(1.1);
      expect(hitsObstacle(map, p.x, p.z, 3.5, 'boats'), JSON.stringify(p)).toBe(false);
    }
  });

  it('gives the same crates for the same seed', () => {
    const items = (seed: number) => new World(loadGameConfig(), seed).crates.map((c) => c.item).join();
    expect(items(5)).toBe(items(5));
    expect(new Set([1, 2, 3, 4].map(items)).size).toBeGreaterThan(1);
  });
});
