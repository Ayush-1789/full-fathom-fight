import { describe, expect, it } from 'vitest';
import { hitsObstacle } from '../src/core/collide';
import { damagePieces } from '../src/core/scenery';
import { waterDepth } from '../src/core/terrain';
import { IDLE_INPUT, type BoatInput, type GameEvent, type ItemType } from '../src/core/types';
import { STEP, World } from '../src/core/world';
import { loadGameConfig, MAPS, type MapId } from '../src/data';

const start = (id: MapId = 'harbour', seed = 3) => {
  const w = new World(loadGameConfig(), seed);
  w.setPlace(MAPS[id], 'day');
  w.startMatch();
  return w;
};
const run = (w: World, seconds: number, inputs: Record<number, Partial<BoatInput>> = {}) => {
  const events: GameEvent[] = [];
  for (let i = 0; i < Math.round(seconds / STEP); i++) events.push(...w.step(new Map(w.boats.map((b) => [b.id, { ...IDLE_INPUT, ...inputs[b.id] }]))));
  return events;
};
const types = (e: GameEvent[]) => e.map((o) => o.type);
const boat = (w: World, id: number, x: number, z: number, heading = 0) => {
  const b = w.addBoat(id, 'balanced', { x, z, heading });
  b.safeFor = 0;
  return b;
};
const jump = (w: World, to: number) => { w.tick += Math.round((to - w.matchTime) / STEP) - 1; };

describe('the pier', () => {
  it('lets most shots through, but its legs stop some', () => {
    let through = 0, stopped = 0;
    for (let i = 0; i < 30; i++) {
      const w = start();
      w.boats.length = 0;
      w.shots.push({ id: 1, by: 0, x: -43 + i * 1.3, y: 1.6, z: 25, vx: 0, vy: 0.8, vz: 85, left: 40, damage: 15 });
      if (types(run(w, 0.3)).includes('shotBlocked')) stopped++; else through++;
    }
    expect(stopped).toBeGreaterThan(2);
    expect(through).toBeGreaterThan(stopped);
  });

  it('comes down after enough damage and hits divers under it', () => {
    const w = start(), events: GameEvent[] = [];
    const diver = boat(w, 1, -14, 36);
    diver.divePhase = 'under';
    damagePieces(w, -14, 36, 2, 60, 0, events);
    expect(types(events)).toContain('fuse');
    expect(diver.health).toBe(100);
    run(w, 1.3, { 1: { dive: true } });
    expect(diver.health).toBe(55);
    expect(hitsObstacle(w.config.map, -14, 36, 0, 'boats')).toBe(false);
    expect(hitsObstacle(w.config.map, -36, 36, 0, 'boats')).toBe(true);
    // It stays down until the next match.
    run(w, 60);
    expect(hitsObstacle(w.config.map, -14, 36, 0, 'boats')).toBe(false);
    w.startMatch();
    expect(hitsObstacle(w.config.map, -14, 36, 0, 'boats')).toBe(true);
  });
});

describe('the freighter', () => {
  it('loses the nearest container, which floats for a while and then sinks', () => {
    const w = start(), box = w.pieces.find((p) => p.id === 'box1')!;
    const at = box.o, under = boat(w, 1, at.x, at.z);
    expect(hitsObstacle(w.config.map, at.x, at.z, 0, 'boats')).toBe(false);
    const events: GameEvent[] = [];
    damagePieces(w, at.x, at.z, 6, 45, 0, events);
    expect(events.find((e) => e.type === 'fuse')).toMatchObject({ piece: 'box1' });
    const down = run(w, 1.1);
    expect(types(down)).toContain('crash');
    expect(under.health).toBeLessThan(100);
    expect(hitsObstacle(w.config.map, at.x, at.z, 0, 'boats')).toBe(true);
    under.x = 0; under.z = -118;
    run(w, 29);
    expect(hitsObstacle(w.config.map, at.x, at.z, 0, 'boats')).toBe(false);
  });

  it('has six containers to lose, and no more', () => {
    const w = start(), ship = w.pieces.find((p) => p.id === 'ship')!, events: GameEvent[] = [];
    for (let i = 0; i < 10; i++) damagePieces(w, ship.o.x, ship.o.z, 0, 45, 0, events);
    expect(types(events).filter((t) => t === 'fuse')).toHaveLength(6);
    expect(ship.state).toBe('whole');
  });
});

describe('the fort guns', () => {
  const post = MAPS.harbour.guns!;
  it('answer to the boat that stays at the post for 3 seconds, for 25 seconds', () => {
    const w = start(), b = boat(w, 0, post.x, post.z, 3);
    expect(types(run(w, 2.8))).not.toContain('gunsTaken');
    expect(types(run(w, 0.4))).toContain('gunsTaken');
    expect(w.guns!.owner).toBe(0);
    b.x = 0; b.z = -118;
    expect(types(run(w, 24))).not.toContain('gunsLost');
    expect(types(run(w, 1.5))).toContain('gunsLost');
  });

  it('cannot be taken while an enemy is there too', () => {
    const w = start();
    boat(w, 0, post.x, post.z - 3);
    boat(w, 1, post.x, post.z + 5);
    run(w, 5);
    expect(w.guns!.owner).toBe(-1);
  });

  it('fire along with their commander and hit the target', () => {
    const w = start();
    boat(w, 0, 0, -20);
    const enemy = boat(w, 1, 0, 25);
    Object.assign(w.guns!, { owner: 0, left: 25 });
    w.config.combat.cannon.damage = 0;
    const events = run(w, 2, { 0: { fire: true } });
    expect(types(events)).toContain('gunFire');
    expect(events.some((e) => e.type === 'hit' && e.cause === 'gun')).toBe(true);
    expect(enemy.health).toBe(74);
  });

  it('go quiet when their commander sinks', () => {
    const w = start(), b = boat(w, 0, 0, -118);
    Object.assign(w.guns!, { owner: 0, left: 25 });
    b.sunk = true;
    b.respawnIn = 3;
    expect(types(run(w, 0.1))).toContain('gunsLost');
  });
});

describe('the supply ship', () => {
  it.each(Object.keys(MAPS) as MapId[])('crosses %s twice in deep, open water', (id) => {
    const w = start(id, 4);
    boat(w, 0, 0, -118).safeFor = 999;
    const events: GameEvent[] = [];
    let nearest = 999, sailed = 0, inTunnel = 0;
    for (let i = 0; i < 175 / STEP; i++) {
      events.push(...w.step(new Map()));
      const s = w.supply;
      if (!s) continue;
      sailed++;
      nearest = Math.min(nearest, Math.hypot(s.x, s.z));
      if (Math.hypot(s.x, s.z) > MAPS[id].radius + 5) continue;
      for (const k of [-1, 0, 1]) {
        const x = s.x + Math.sin(s.heading) * 13 * k, z = s.z + Math.cos(s.heading) * 13 * k;
        // At the dam it comes out of a tunnel and leaves through another.
        if (MAPS[id].obstacles.some((o) => o.id.startsWith('tunnel') && hitsObstacle({ ...MAPS[id], obstacles: [o] }, x, z, 15, 'boats'))) { inTunnel++; continue; }
        expect(waterDepth(MAPS[id], x, z) - 2.3, `${id} ${x.toFixed(0)} ${z.toFixed(0)}`).toBeGreaterThan(1.5);
        for (const o of w.config.map.obstacles) {
          if (o === s.block || o.breaks === 'floe') continue;
          expect(hitsObstacle({ ...w.config.map, obstacles: [o] }, x, z, 2.5, 'boats'), `${id} ${o.id} ${x.toFixed(0)} ${z.toFixed(0)}`).toBe(false);
        }
      }
    }
    expect(types(events).filter((t) => t === 'supplyComes')).toHaveLength(2);
    expect(nearest).toBeLessThan(id === 'dam' ? 95 : 35);
    expect(inTunnel / 3 / sailed).toBeLessThan(0.35);
    expect((sailed * STEP) / 2).toBeLessThan(62);
    expect(w.supply).toBeNull();
  });

  it('loses three different rare weapons on its way down', () => {
    const w = start();
    jump(w, 18);
    run(w, 12);
    const s = w.supply!, events: GameEvent[] = [];
    for (let i = 0; i < 8; i++) damagePieces(w, s.x, s.z, 1, 15, 0, events);
    expect(types(events)).toEqual(['supplyDrop', 'supplyDrop', 'supplyDrop', 'supplySunk']);
    const rare = w.crates.filter((c) => c.left !== undefined);
    expect(rare.map((c) => c.item).sort()).toEqual(['barrage', 'rapid', 'salvo']);
    const b = boat(w, 0, rare[0]!.x, rare[0]!.z);
    run(w, 0.1);
    expect(b.item).toBe(rare[0]!.item);
    run(w, 41);
    expect(w.crates).toHaveLength(12);
    expect(w.supply).toBeNull();
  });

  it('pushes boats out of its way instead of trapping them', () => {
    const w = start();
    jump(w, 18);
    run(w, 10);
    const s = w.supply!;
    const b = boat(w, 0, s.x + Math.sin(s.heading) * 20, s.z + Math.cos(s.heading) * 20);
    let inside = 0, longest = 0;
    for (let i = 0; i < 240; i++) {
      w.step(new Map());
      if (w.supply && hitsObstacle({ ...w.config.map, obstacles: [w.supply.block] }, b.x, b.z, 0.5, 'boats')) inside++;
      else inside = 0;
      longest = Math.max(longest, inside);
    }
    // Half a second at most, and free at the end.
    expect(longest).toBeLessThan(15);
    expect(inside).toBe(0);
    expect(b.sunk).toBe(false);
  });

  it('is hit by torpedoes, although freighters let them pass below', () => {
    const w = start();
    jump(w, 18);
    run(w, 14);
    const s = w.supply!;
    w.torpedoes.push({ id: 5, by: 0, x: s.x + Math.cos(s.heading) * 12, z: s.z - Math.sin(s.heading) * 12, heading: s.heading - Math.PI / 2, left: 60 });
    run(w, 0.6);
    expect(s.health).toBe(75);
    expect(s.dropped).toBe(1);
  });
});

describe('rare weapons', () => {
  const use = (item: ItemType, more: Partial<BoatInput> = {}, seconds = 3) => {
    const w = start('harbour');
    const b = boat(w, 0, 0, -118), enemy = boat(w, 1, 0, -88);
    b.item = item;
    const events = run(w, STEP, { 0: { item: true, ...more } });
    events.push(...run(w, seconds, { 0: more }));
    return { w, b, enemy, events };
  };
  it('the salvo fires three torpedoes in a fan', () => {
    const { events } = use('salvo');
    const h = events.flatMap((e) => (e.type === 'torpedoFire' ? [e.heading] : []));
    expect(h).toHaveLength(3);
    expect(h[2]! - h[0]!).toBeCloseTo((18 * Math.PI) / 180, 5);
  });
  it('the barrage lands seven rockets one after another, the first on target', () => {
    const { events, enemy } = use('barrage');
    expect(types(events).filter((t) => t === 'explode')).toHaveLength(7);
    expect(events.some((e) => e.type === 'hit' && e.cause === 'rocket')).toBe(true);
    expect(enemy.health).toBeLessThan(80);
  });
  it('the autocannon fires much faster for six seconds', () => {
    const shots = (item: ItemType) => types(use(item, { fire: true }, 5.5).events).filter((t) => t === 'fire').length;
    const fast = shots('rapid'), slow = shots('shield');
    expect(fast).toBeGreaterThan(slow * 3);
  });
});
