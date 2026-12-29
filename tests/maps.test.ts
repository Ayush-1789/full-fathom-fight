import { describe, expect, it } from 'vitest';
import { hitsObstacle } from '../src/core/collide';
import { aimTall } from '../src/core/combat';
import { ignite } from '../src/core/oil';
import { damagePieces } from '../src/core/scenery';
import { lowest } from '../src/core/match';
import { waterDepth } from '../src/core/terrain';
import { IDLE_INPUT, type BoatInput, type GameEvent } from '../src/core/types';
import { STEP, World } from '../src/core/world';
import { BotController } from '../src/controllers/bot';
import { loadBotSettings, loadGameConfig, MAPS, type MapId } from '../src/data';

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
    const low = -lowest(w.config.match, map);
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
    const w = start(id), { map } = w.config, low = -lowest(w.config.match, map);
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

  it('leaves room to sail: every crate can be reached from every spawn without touching ice', () => {
    const w = start(id), { map } = w.config, low = -lowest(w.config.match, map), step = 2, n = Math.ceil((map.radius * 2) / step) + 1;
    const cell = (p: { x: number; z: number }) => Math.round((p.z + map.radius) / step) * n + Math.round((p.x + map.radius) / step);
    const open = Array.from({ length: n * n }, (_, i) => {
      const x = (i % n) * step - map.radius, z = Math.floor(i / n) * step - map.radius;
      // Wide enough for two boats side by side.
      return Math.hypot(x, z) < map.radius && waterDepth(map, x, z) - low > 1 && !hitsObstacle(map, x, z, 5, 'boats');
    });
    const seen = new Set([cell(map.spawns[0]!)]);
    for (const i of seen) for (const j of [i - 1, i + 1, i - n, i + n]) if (open[j]) seen.add(j);
    for (const p of map.spawns) expect(seen.has(cell(p)), JSON.stringify(p)).toBe(true);
    for (const p of map.crates) expect(seen.has(cell(p)), JSON.stringify(p)).toBe(true);
  });
});

it('no two maps have the same shape', () => {
  const land = (id: MapId, x: number, z: number) => waterDepth(MAPS[id], x, z) < 1;
  for (const [a, b] of [['harbour', 'ice'], ['harbour', 'oil'], ['ice', 'oil'], ['harbour', 'dam'], ['ice', 'dam'], ['oil', 'dam']] as const) {
    let both = 0, either = 0;
    for (let x = -160; x <= 160; x += 4) for (let z = -160; z <= 160; z += 4) {
      const p = land(a, x, z), q = land(b, x, z);
      if (p && q) both++;
      if (p || q) either++;
    }
    expect(both / either, `${a} ${b}`).toBeLessThan(0.3);
  }
});

describe('falling ice', () => {
  const hit = (w: World, id: string, x: number, z: number) => {
    const events: GameEvent[] = [];
    damagePieces(w, x, z, 1, 45, 0, events);
    expect(events.find((e) => e.type === 'fuse'), id).toMatchObject({ piece: id });
    return events[0]!;
  };
  const boat = (w: World, id: number, x: number, z: number) => {
    const b = w.addBoat(id, 'balanced', { x, z, heading: 0 });
    b.safeFor = 0;
    return b;
  };

  it('lands on the side that was hit, on divers too, and the wave throws others', () => {
    const w = start('ice'), { o } = piece(w, 'bergE'), r = o.kind === 'circle' ? o.r : 0;
    const under = boat(w, 1, o.x, o.z - r - 7), beside = boat(w, 2, o.x + 24, o.z - r - 7), away = boat(w, 3, o.x + 60, o.z - r - 7), diver = boat(w, 4, o.x - 22, o.z - r - 7);
    under.divePhase = diver.divePhase = 'under';
    const at = hit(w, 'bergE', o.x, o.z - r);
    expect(at.z).toBeCloseTo(o.z - r - 7);
    run(w, 1.3, { 1: { dive: true }, 4: { dive: true } });
    expect(under.health).toBe(100);
    const events = run(w, 1.4, { 1: { dive: true }, 4: { dive: true } });
    expect(under.health).toBe(55);
    expect(events.filter((e) => e.type === 'thrown').map((e) => e.boat)).toEqual([2]);
    expect([beside.health, away.health, diver.health]).toEqual([100, 100, 100]);
    expect(beside.x).toBeGreaterThan(o.x + 27);
    // The rest of the iceberg stays, and nothing more falls from it.
    expect(hitsObstacle(w.config.map, o.x, o.z, 0, 'boats')).toBe(true);
    const more: GameEvent[] = [];
    damagePieces(w, o.x, o.z - r, 1, 90, 0, more);
    expect(more).toEqual([]);
  });

  it('gives the boat that shot it the sink', () => {
    const w = start('ice'), { o } = piece(w, 'bergE'), me = boat(w, 0, 6, -150), enemy = boat(w, 1, o.x, o.z - 18);
    enemy.health = 20;
    hit(w, 'bergE', o.x, o.z - 11);
    run(w, 1.5);
    expect(me.sinks).toBe(1);
  });

  it('comes off the glacier towards the sea, again and again', () => {
    const w = start('ice');
    for (const p of w.pieces.filter((q) => q.kind === 'wall')) {
      const at = hit(w, p.id, p.o.x, p.o.z);
      expect(waterDepth(w.config.map, at.x, at.z), p.id).toBeGreaterThan(4);
    }
    run(w, 1.5);
    expect(piece(w, 'wall1').state).toBe('broken');
    run(w, 41);
    expect(piece(w, 'wall1').state).toBe('whole');
  });

  it('breaks the floes it lands on', () => {
    const w = start('ice'), f = piece(w, 'f10');
    hit(w, 'wall5', piece(w, 'wall5').o.x, piece(w, 'wall5').o.z);
    run(w, 1.5);
    expect(f.state).toBe('broken');
  });

  it('can be shot down from 90 m, at full speed, without being under it', () => {
    for (const v of [0, 24]) {
      const w = start('ice'), p = piece(w, 'bergE'), { o } = p, b = boat(w, 0, o.x + 100, o.z);
      Object.assign(b, { heading: -Math.PI / 2, vx: -v });
      const events: GameEvent[] = [];
      let gap = 0;
      for (let i = 0; i < 180 && p.state === 'whole'; i++) { events.push(...run(w, STEP, { 0: { fire: true, throttle: v ? 1 : 0 } })); gap = Math.hypot(b.x - p.atX, b.z - p.atZ); }
      expect(p.state).toBe('fuse');
      expect(events.filter((e) => e.type === 'fire').length).toBeLessThanOrEqual(4);
      expect(gap).toBeGreaterThan(38);
    }
  });

  it('is only aimed at when no enemy is in front, and never through land', () => {
    const w = start('ice'), { o } = piece(w, 'bergE'), me = boat(w, 0, o.x + 70, o.z);
    me.heading = -Math.PI / 2;
    expect(aimTall(w, me)?.piece.id).toBe('bergE');
    me.heading = 0;
    expect(aimTall(w, me)).toBeNull();
    // The rest of the glacier is behind this part of it.
    Object.assign(me, { x: 0, z: 108, heading: -Math.PI / 2 });
    expect(aimTall(w, me)?.piece.id).toBe('wall3');
    piece(w, 'wall3').state = 'broken';
    expect(aimTall(w, me)?.piece.id).not.toBe('wall6');
    // A normal shot into the water still ends at 45 m.
    expect(w.config.combat.cannon.range).toBe(45);
  });

  it('is brought down by two cannon hits', () => {
    const w = start('ice'), { o } = piece(w, 'bergG');
    boat(w, 0, o.x, o.z - 38);
    const events = run(w, 3, { 0: { fire: true } });
    expect(events.filter((e) => e.type === 'shotBlocked').length).toBeGreaterThanOrEqual(2);
    expect(events.some((e) => e.type === 'fuse')).toBe(true);
  });
});

describe('ice', () => {
  it('costs a heavy boat less than a light one, and can sink a wreck', () => {
    const left = (type: 'light' | 'heavy', health: number) => {
      const w = start('ice'), f = piece(w, 'f13'), b = w.addBoat(0, type, { x: f.o.x, z: f.o.z - 12, heading: 0 });
      Object.assign(b, { health, safeFor: 0, vz: 20 });
      run(w, 0.6, { 0: { throttle: 1 } });
      return b;
    };
    expect(80 - left('light', 80).health).toBeGreaterThan(130 - left('heavy', 130).health);
    expect(left('light', 3).sunk).toBe(true);
  });

  it('stops a slow boat, breaks under a fast one and freezes over again', () => {
    const go = (v: number) => {
      const w = start('ice');
      const f = piece(w, 'f13');
      const b = w.addBoat(0, 'balanced', { x: f.o.x, z: f.o.z - 14, heading: 0 });
      b.vz = v;
      return { w, f, b, events: run(w, 1, { 0: { throttle: v > 12 ? 1 : 0 } }) };
    };
    expect(go(7).f.state).toBe('whole');
    const fast = go(20);
    // It costs the hull a little, and the speed too.
    expect(fast.events.some((e) => e.type === 'break')).toBe(true);
    expect(fast.f.state).toBe('broken');
    expect(fast.b.health).toBe(94);
    expect(go(7).b.health).toBe(100);
    fast.b.x = 6; fast.b.z = -150;
    run(fast.w, 41);
    expect(fast.f.state).toBe('whole');
    expect(hitsObstacle(fast.w.config.map, fast.f.o.x, fast.f.o.z, 0, 'boats')).toBe(true);
  });

  it('never closes on top of a boat', () => {
    const w = start('ice'), f = piece(w, 'f13');
    const b = w.addBoat(0, 'balanced', { x: f.o.x, z: f.o.z - 14, heading: 0 });
    b.vz = 20;
    run(w, 1, { 0: { throttle: 1 } });
    for (let i = 0; i < 45; i++) { run(w, 1); if (!b.sunk) { b.x = f.o.x; b.z = f.o.z; } }
    expect(f.state).toBe('broken');
  });
});

describe('oil rigs', () => {
  it('sound an alarm, then blow up, hurt boats close by and leave burning oil', () => {
    const w = start('oil'), rig = piece(w, 'rigC');
    const near = w.addBoat(0, 'balanced', { x: rig.o.x, z: rig.o.z - 20, heading: 0 });
    const far = w.addBoat(1, 'balanced', { x: rig.o.x, z: rig.o.z - 55, heading: 0 });
    near.safeFor = far.safeFor = 0;
    rig.health = 1;
    const shell = () => w.torpedoes.push({ id: 900, by: 1, x: rig.o.x, z: rig.o.z, heading: 0, left: 0, target: -1 } as never);
    shell();
    const events = run(w, 0.1);
    expect(events.map((e) => e.type)).toContain('fuse');
    expect(near.health).toBe(100);
    const later = run(w, 2.3);
    // Waves carry a boat along while it waits.
    Object.assign(near, { x: rig.o.x, z: rig.o.z - 20 });
    later.push(...run(w, 0.3));
    expect(later.map((e) => e.type)).toContain('break');
    expect(near.health).toBeLessThan(75);
    expect(far.health).toBe(100);
    expect(w.fires.length).toBeGreaterThan(0);
    // Its wreck stays in the way of boats and divers, but there is more room beside it.
    for (const who of ['boats', 'divers', 'shots'] as const) expect(hitsObstacle(w.config.map, rig.o.x, rig.o.z, 0, who)).toBe(true);
    expect(hitsObstacle(w.config.map, rig.o.x + 9, rig.o.z, 0, 'boats')).toBe(false);
  });

  it('can be blown up with three hits from 90 m, at full speed, before the boat is in the blast', () => {
    const w = start('oil'), rig = piece(w, 'rigC'), b = w.addBoat(0, 'balanced', { x: rig.o.x - 70, z: rig.o.z - 72, heading: Math.PI / 4 });
    Object.assign(b, { safeFor: 0, vx: 17, vz: 17 });
    expect(aimTall(w, b)?.piece.id).toBe('rigC');
    let shots = 0;
    for (let i = 0; i < 180 && rig.state === 'whole'; i++) shots += run(w, STEP, { 0: { fire: true, throttle: 1 } }).filter((e) => e.type === 'fire').length;
    expect(rig.state).toBe('fuse');
    expect(shots).toBeLessThanOrEqual(5);
    expect(Math.hypot(b.x - rig.o.x, b.z - rig.o.z)).toBeGreaterThan(w.config.breaks.rig!.blast!.radius + 8);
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
    piece(w, 'rigC').state = 'broken';
    w.refreshObstacles();
    expect(w.config.map.obstacles).toHaveLength(MAPS.oil.obstacles.length);
    expect(w.config.map.obstacles.at(-1)!.id).toBe('rigC-wreck');
    w.startMatch();
    expect(w.config.map.obstacles).toHaveLength(MAPS.oil.obstacles.length);
    expect(w.config.map.obstacles.some((o) => o.id.endsWith('wreck'))).toBe(false);
    w.setPlace(MAPS.harbour, 'day');
    w.startMatch();
    // Without the six containers that have not fallen yet.
    expect(w.config.map.obstacles).toHaveLength(MAPS.harbour.obstacles.length - 6);
  });
});

describe('oil on the water', () => {
  const shoot = (w: World, x: number, z: number, by = 0) => w.shots.push({ id: 900 + w.tick, by, x, y: 0.5, z, vx: 0, vy: -20, vz: 0, left: 40, damage: 15 });
  /** Barge b5 lies 26 m from rigD. */
  const leaking = (seconds: number) => {
    const w = start('oil'), barge = piece(w, 'b5'), events: GameEvent[] = [];
    damagePieces(w, barge.o.x, barge.o.z, 0, 15, 0, events);
    events.push(...run(w, seconds));
    return { w, barge, rig: piece(w, 'rigD'), events };
  };

  it('runs out of a barge after one hit, towards the next rig, and does no harm yet', () => {
    const { w, barge, rig, events } = leaking(3.5);
    expect(events.filter((e) => e.type === 'leak')).toHaveLength(1);
    expect(barge.state).toBe('whole');
    expect(w.slicks.length).toBeGreaterThan(3);
    const last = w.slicks.at(-1)!;
    expect(Math.hypot(last.x - rig.o.x, last.z - rig.o.z)).toBeLessThan(16);
    const b = w.addBoat(1, 'balanced', { x: w.slicks[2]!.x, z: w.slicks[2]!.z, heading: 0 });
    b.safeFor = 0;
    run(w, 1);
    expect(b.health).toBe(100);
    expect(w.fires).toHaveLength(0);
  });

  it('burns from end to end after one shot, blows up the barge and then the rig, and whoever lit it is to blame', () => {
    const { w, barge, rig } = leaking(3.5), first = w.slicks[1]!;
    w.addBoat(3, 'balanced', { x: -100, z: -120, heading: 0 });
    shoot(w, first.x, first.z, 3);
    const lit = run(w, 0.3);
    expect(lit.filter((e) => e.type === 'ignite')).toMatchObject([{ boat: 3 }]);
    expect(w.slicks.length).toBeGreaterThan(0);
    run(w, 2.2);
    expect(w.slicks).toHaveLength(0);
    const rest = run(w, 10);
    expect(barge.state).toBe('broken');
    expect(rig.state).toBe('broken');
    expect(rest.filter((e) => e.type === 'break' && e.kind === 'rig')).toMatchObject([{ boat: 3 }]);
  });

  it('is lit by a shell flying low over it, but not right in front of the boat that fires', () => {
    for (const [away, burns] of [[20, true], [4, false]] as const) {
      const w = start('oil');
      const b = w.addBoat(0, 'balanced', { x: 0, z: 4, heading: 0 });
      w.slicks.push({ id: 900, x: 0, z: 4 + away, radius: 3.3, left: 40, by: -1, heat: 0 });
      b.safeFor = 0;
      const events = run(w, 0.4, { 0: { fire: true } });
      expect([away, events.some((e) => e.type === 'ignite')]).toEqual([away, burns]);
    }
  });

  it('burns for about 20 seconds, and dries up unlit after a while', () => {
    const { w } = leaking(3.5);
    ignite(w, w.slicks[0]!.x, w.slicks[0]!.z, 1, 0, []);
    const small = () => w.fires.filter((f) => f.radius < 5).length;
    run(w, 18);
    expect(small()).toBeGreaterThan(0);
    run(w, 7);
    expect(small()).toBe(0);
    const other = leaking(3.5).w;
    run(other, 47);
    expect(other.slicks).toHaveLength(0);
  });

  it('needs three hits in a row to blow up a barge without waiting', () => {
    const w = start('oil'), { o } = piece(w, 'b5');
    for (const state of ['whole', 'whole', 'broken']) { damagePieces(w, o.x, o.z, 0, 15, 0, []); expect(piece(w, 'b5').state).toBe(state); }
  });

  it('leaks again when the barge is back', () => {
    const { w, barge } = leaking(1);
    damagePieces(w, barge.o.x, barge.o.z, 0, 60, 0, []);
    run(w, 40);
    expect([barge.state, barge.flow, barge.spilt]).toEqual(['whole', undefined, 0]);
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

describe('the dam', () => {
  const at = (w: World, seconds: number) => { w.tick += Math.round((seconds - w.matchTime) / STEP); w.syncDam(); };
  const boat = (w: World, id: number, x: number, z: number, heading = 0, type: 'light' | 'balanced' | 'heavy' = 'balanced') => Object.assign(w.addBoat(id, type, { x, z, heading }), { safeFor: 0 });
  const { opens, warn, z: wall, drops } = MAPS.dam.dam!;

  it('is closed at first, warns before it opens, and closes again', () => {
    const w = start('dam'), b = boat(w, 0, 0, wall - 12);
    run(w, 3, { 0: { throttle: 1 } });
    expect(b.sunk).toBe(false);
    expect(b.z).toBeLessThan(wall);
    w.removeBoat(0);
    const events = run(w, 150).filter((e) => e.type.startsWith('sea')).map((e) => e.type);
    expect(events).toEqual(['seaWarning', 'seaStart', 'seaEnd', 'seaWarning', 'seaStart', 'seaEnd']);
    expect(w.sea().level).toBeCloseTo(-drops[0]! - drops[1]!);
    expect(hitsObstacle(w.config.map, 0, wall + 3, 0, 'boats')).toBe(true);
  });

  it('takes boats, divers and shields over the edge, and the last one who hit them gets the sink', () => {
    const w = start('dam');
    at(w, opens[0]![0] + 5);
    const pushed = boat(w, 0, 0, wall - 14), diver = boat(w, 1, 42, wall - 14), safe = boat(w, 2, -42, wall - 14), hunter = boat(w, 3, 0, -100);
    Object.assign(pushed, { lastHitBy: 3, lastHitAge: 0 });
    diver.divePhase = 'under';
    safe.shield = 30;
    const sinks = run(w, 7, { 1: { dive: true } }).filter((e) => e.type === 'sink');
    expect(sinks.map((e) => e.boat).sort()).toEqual([0, 1, 2]);
    expect(sinks.every((e) => e.type === 'sink' && e.cause === 'dam')).toBe(true);
    expect(hunter.sinks).toBe(1);
  });

  it('is fair: from the moment of the siren everybody can get away, and later full speed is enough from 22 m, or a boost from anywhere', () => {
    for (const type of ['light', 'balanced', 'heavy'] as const) for (const x of [-42, 0, 21, 42]) {
      // Right at the wall, facing it, when the siren sounds. It takes two seconds to react. Then the
      // boat backs away, straight or while turning round. Steering works the other way in reverse.
      for (const how of ['straight', 'turning']) {
        const w = start('dam');
        at(w, opens[0]![0] - warn);
        const b = boat(w, 0, x, wall - 6, 0, type);
        run(w, 2);
        for (let i = 0; i < 26 / STEP; i++) {
          const turn = Math.atan2(Math.sin(Math.PI - b.heading), Math.cos(Math.PI - b.heading)), back = how === 'straight' || Math.abs(turn) > 1.6;
          const steer = how === 'straight' ? 0 : back ? -Math.sign(turn) : Math.max(-1, Math.min(1, turn * 2));
          w.step(new Map([[0, { ...IDLE_INPUT, throttle: back ? -1 : 1, steer }]]));
        }
        expect([type, x, how, b.deaths]).toEqual([type, x, how, 0]);
      }
      const late = start('dam');
      at(late, opens[0]![0] + 5);
      const c = boat(late, 0, x, wall - 22, Math.PI, type);
      run(late, 16, { 0: { throttle: 1 } });
      expect([type, x, 'late', c.deaths]).toEqual([type, x, 'late', 0]);
      expect(late.boats[0]!.z).toBeLessThan(wall - 40);
      // The small boost, from right in front of the open gate.
      const last = start('dam');
      at(last, opens[0]![0] + 5);
      const d = Object.assign(boat(last, 0, x, wall - 9, Math.PI, type), { boostTime: 0.9, boostPower: last.config.handling.boostSmall });
      run(last, 3, { 0: { throttle: 1 } });
      expect([type, x, 'boost', d.deaths]).toEqual([type, x, 'boost', 0]);
    }
  });

  it('brings the village up out of the lake, a part each time', () => {
    const w = start('dam'), { obstacles } = MAPS.dam, blocked = () => obstacles.filter((o) => o.top !== undefined && hitsObstacle(w.config.map, o.x, o.z, 0, 'boats')).length;
    const drowned = obstacles.filter((o) => o.top !== undefined).length;
    expect(blocked()).toBe(0);
    at(w, opens[0]![1] + 2);
    const some = blocked();
    expect(some).toBeGreaterThan(1);
    expect(some).toBeLessThan(drowned);
    at(w, opens[1]![1] + 2);
    expect(blocked()).toBe(drowned);
    w.startMatch();
    expect(blocked()).toBe(0);
  });

  it('is respected by captains, who fight a whole match and seldom go over without a push', () => {
    const w = new World(loadGameConfig(), 8);
    w.setPlace(MAPS.dam, 'day');
    w.startMatch();
    const bots = MAPS.dam.spawns.slice(0, 8).map((s, i) => { w.addBoat(i, 'balanced', { ...s, heading: Math.atan2(-s.x, -s.z) }); return new BotController(i, w, loadBotSettings(), 'chaser', 8); });
    const sinks: GameEvent[] = [];
    while (!w.over) sinks.push(...w.step(new Map(bots.map((b) => [b.boatId, b.read()]))).filter((e) => e.type === 'sink'));
    expect(sinks.length).toBeGreaterThan(8);
    expect(sinks.filter((e) => e.type === 'sink' && e.cause === 'dam' && e.by < 0).length).toBeLessThan(4);
  }, 40000);
});
