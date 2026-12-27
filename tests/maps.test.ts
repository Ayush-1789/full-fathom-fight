import { describe, expect, it } from 'vitest';
import { hitsObstacle } from '../src/core/collide';
import { waterDepth } from '../src/core/terrain';
import { IDLE_INPUT, type BoatInput, type GameEvent } from '../src/core/types';
import { STEP, World } from '../src/core/world';
import { loadGameConfig, MAPS, type MapId } from '../src/data';

const IDS = Object.keys(MAPS) as MapId[];
const start = (id: MapId, weather: 'day' | 'storm' = 'day') => {
  const w = new World(loadGameConfig(), 3);
  w.setPlace(MAPS[id], weather);
  w.startMatch();
  return w;
};
const run = (w: World, seconds: number, inputs: Record<number, Partial<BoatInput>> = {}) => {
  const events: GameEvent[] = [];
  for (let i = 0; i < Math.round(seconds / STEP); i++) events.push(...w.step(new Map(w.boats.map((b) => [b.id, { ...IDLE_INPUT, ...inputs[b.id] }]))));
  return events;
};
const piece = (w: World, id: string) => w.pieces.find((p) => p.id === id)!;

describe.each(IDS)('map %s', (id) => {
  it('has enough open spawns and 12 open crates, also at low tide', () => {
    const w = start(id), { map, dive } = w.config;
    expect(map.crates).toHaveLength(12);
    expect(map.spawns.length).toBeGreaterThanOrEqual(8);
    const low = w.config.match.tide.drop;
    for (const p of map.spawns) {
      expect(waterDepth(map, p.x, p.z), JSON.stringify(p)).toBeGreaterThan(dive.minDepth);
      expect(hitsObstacle(map, p.x, p.z, 8, 'boats'), JSON.stringify(p)).toBe(false);
    }
    for (const p of [...map.spawns, ...map.crates]) {
      expect(waterDepth(map, p.x, p.z) - low, JSON.stringify(p)).toBeGreaterThan(1.1);
      expect(hitsObstacle(map, p.x, p.z, 3.5, 'boats'), JSON.stringify(p)).toBe(false);
      expect(Math.hypot(p.x, p.z)).toBeLessThan(map.radius);
    }
  });

  it('has an open whirlpool and three zones boats can sit in', () => {
    const w = start(id), { map } = w.config, low = w.config.match.tide.drop;
    expect(waterDepth(map, map.whirlpool.x, map.whirlpool.z) - low).toBeGreaterThan(5);
    for (const o of map.obstacles) expect(Math.hypot(o.x - map.whirlpool.x, o.z - map.whirlpool.z), o.id).toBeGreaterThan(24);
    expect(map.zones).toHaveLength(3);
    for (const z of map.zones) {
      let open = 0, all = 0;
      for (let x = -z.radius; x <= z.radius; x += 2) for (let y = -z.radius; y <= z.radius; y += 2) {
        if (Math.hypot(x, y) > z.radius) continue;
        all++;
        if (waterDepth(map, z.x + x, z.z + y) - low > 1.1 && !hitsObstacle(map, z.x + x, z.z + y, 2, 'boats')) open++;
      }
      expect(open / all, z.id).toBeGreaterThan(0.6);
    }
  });
});

describe('ice', () => {
  it('stops a slow boat, breaks under a fast one and freezes over again', () => {
    const go = (v: number) => {
      const w = start('ice');
      const f = piece(w, 'f15');
      const b = w.addBoat(0, 'balanced', { x: f.o.x, z: f.o.z - 14, heading: 0 });
      b.vz = v;
      return { w, f, b, events: run(w, 1, { 0: { throttle: v > 12 ? 1 : 0 } }) };
    };
    expect(go(7).f.state).toBe('whole');
    const fast = go(20);
    expect(fast.events.some((e) => e.type === 'break')).toBe(true);
    expect(fast.f.state).toBe('broken');
    expect(fast.b.health).toBe(100);
    fast.b.x = 120; fast.b.z = -90;
    run(fast.w, 41);
    expect(fast.f.state).toBe('whole');
    expect(hitsObstacle(fast.w.config.map, fast.f.o.x, fast.f.o.z, 0, 'boats')).toBe(true);
  });

  it('never closes on top of a boat', () => {
    const w = start('ice'), f = piece(w, 'f15');
    const b = w.addBoat(0, 'balanced', { x: f.o.x, z: f.o.z - 14, heading: 0 });
    b.vz = 20;
    run(w, 1, { 0: { throttle: 1 } });
    for (let i = 0; i < 45; i++) { run(w, 1); if (!b.sunk) { b.x = f.o.x; b.z = f.o.z; } }
    expect(f.state).toBe('broken');
  });
});

describe('oil rigs', () => {
  it('sound an alarm, then blow up, hurt boats close by and leave burning oil', () => {
    const w = start('oil'), rig = piece(w, 'rigSouth');
    const near = w.addBoat(0, 'balanced', { x: rig.o.x, z: rig.o.z - 20, heading: 0 });
    const far = w.addBoat(1, 'balanced', { x: rig.o.x, z: rig.o.z - 55, heading: 0 });
    near.safeFor = far.safeFor = 0;
    rig.health = 1;
    const shell = () => w.torpedoes.push({ id: 900, by: 1, x: rig.o.x, z: rig.o.z, heading: 0, left: 0, target: -1 } as never);
    shell();
    const events = run(w, 0.1);
    expect(events.map((e) => e.type)).toContain('fuse');
    expect(near.health).toBe(100);
    const later = run(w, 2.6);
    expect(later.map((e) => e.type)).toContain('break');
    expect(near.health).toBeLessThan(75);
    expect(far.health).toBe(100);
    expect(w.fires.length).toBeGreaterThan(0);
    expect(hitsObstacle(w.config.map, rig.o.x, rig.o.z, 0, 'boats')).toBe(false);
  });

  it('burning oil hurts boats on top but not divers', () => {
    const w = start('oil');
    const b = w.addBoat(0, 'balanced', { x: 0, z: 4, heading: 0 });
    b.safeFor = 0;
    w.fires.push({ id: 1, x: 0, z: 4, radius: 30, left: 60, by: -1 });
    run(w, 1);
    expect(b.health).toBeLessThan(100);
    b.divePhase = 'under';
    const h = b.health;
    run(w, 1, { 0: { dive: true } });
    expect(b.health).toBe(h);
  });

  it('stand again in the next match', () => {
    const w = start('oil');
    piece(w, 'rigSouth').state = 'broken';
    w.refreshObstacles();
    expect(w.config.map.obstacles).toHaveLength(MAPS.oil.obstacles.length - 1);
    w.startMatch();
    expect(w.config.map.obstacles).toHaveLength(MAPS.oil.obstacles.length);
    w.setPlace(MAPS.harbour, 'day');
    w.startMatch();
    // Without the six containers that have not fallen yet.
    expect(w.config.map.obstacles).toHaveLength(MAPS.harbour.obstacles.length - 6);
  });
});

describe('the night storm', () => {
  it('raises the waves, and a day match puts them back', () => {
    const w = start('harbour', 'storm'), day = loadGameConfig().sea.amplitude;
    expect(w.config.sea.amplitude).toBeCloseTo(day * w.config.match.storm.waves);
    w.setPlace(MAPS.harbour, 'day');
    expect(w.config.sea.amplitude).toBe(day);
  });

  it('hides far boats until they fire or the searchlight passes over them', () => {
    const w = start('harbour', 'storm'), { lamp } = w.config.map;
    const b = w.addBoat(1, 'balanced', { x: lamp.x + 60, z: lamp.z, heading: 0 });
    const from = { x: b.x + 100, z: b.z };
    let seen = 0, dark = 0;
    for (let t = 0; t < 12; t += 0.1) if (w.dark(from, b, t)) dark++; else seen++;
    expect(seen).toBeGreaterThan(3);
    expect(dark).toBeGreaterThan(seen * 3);
    b.reload = 0.5;
    for (let t = 0; t < 12; t += 0.5) expect(w.dark(from, b, t)).toBe(false);
    b.reload = 0;
    expect(w.dark({ x: b.x + 30, z: b.z }, b, 0)).toBe(false);
    w.setPlace(MAPS.harbour, 'day');
    expect(w.dark(from, b, 0)).toBe(false);
  });
});
