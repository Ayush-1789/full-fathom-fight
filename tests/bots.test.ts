import { describe, expect, it } from 'vitest';
import { BotController } from '../src/controllers/bot';
import { IDLE_INPUT, type GameEvent } from '../src/core/types';
import { waterDepth } from '../src/core/terrain';
import { World } from '../src/core/world';
import { loadBotSettings, loadGameConfig, type BotStyleName } from '../src/data';

const STYLES: BotStyleName[] = ['chaser', 'ambusher', 'collector'];

function brawl(seed: number, seconds: number, each?: (w: World) => void) {
  const world = new World(loadGameConfig(), seed);
  const bots = Array.from({ length: 8 }, (_, i) => {
    const s = world.config.map.spawns[i]!;
    world.addBoat(i, 'balanced', { ...s, heading: Math.atan2(-s.x, -s.z) });
    return new BotController(i, world, loadBotSettings(), STYLES[i % 3]!, seed);
  });
  for (const b of bots) b.crowd = (id) => bots.filter((o) => o !== b && o.target === id).length;
  const events: GameEvent[] = [];
  for (let i = 0; i < seconds * 30; i++) {
    events.push(...world.step(new Map(bots.map((b) => [b.boatId, b.read()]))));
    each?.(world);
  }
  return { world, events };
}

describe('bots', () => {
  it('fight, dive, use items and stay in the water', () => {
    const { world, events } = brawl(3, 90, (w) => {
      for (const b of w.boats) {
        expect(Number.isFinite(b.x + b.y + b.z + b.vx + b.vz)).toBe(true);
        expect(waterDepth(w.config.map, b.x, b.z)).toBeGreaterThan(-1);
        expect(Math.hypot(b.x, b.z)).toBeLessThan(195);
      }
    });
    const count = (type: GameEvent['type']) => events.filter((e) => e.type === type).length;
    for (const type of ['fire', 'hit', 'sink', 'respawn', 'pickup', 'torpedoFire', 'mineDrop', 'surfaced'] as const) expect(count(type), type).toBeGreaterThan(0);
    // Every credited sink is someone's point.
    expect(world.boats.reduce((s, b) => s + b.sinks, 0)).toBe(events.filter((e) => e.type === 'sink' && e.by >= 0).length);
  });

  it('play the same match for the same seed', () => {
    const end = () => brawl(11, 20).world.boats;
    expect(end()).toEqual(end());
  });

  it('do not know where a hidden diver is', () => {
    const inputs = (hiddenX: number) => {
      const config = loadGameConfig();
      Object.assign(config.map, { islands: [], obstacles: [], crates: [], spawns: [], radius: 1e5 });
      const world = new World(config, 1);
      const diver = world.addBoat(0, 'balanced', { x: 0, z: 30, heading: 0 });
      world.addBoat(1, 'balanced', { x: 0, z: 0, heading: 0 });
      const bot = new BotController(1, world, loadBotSettings(), 'chaser', 1);
      const sent = [];
      for (let i = 0; i < 90; i++) {
        // Seen for half a second, then under and without bubbles, somewhere else.
        if (i === 15) Object.assign(diver, { divePhase: 'under', submerge: 1, underTime: 1.5, x: hiddenX });
        if (i > 15) Object.assign(diver, { x: hiddenX, z: 30, underTime: 1.5 });
        const input = bot.read();
        sent.push(input);
        world.step(new Map([[1, input], [0, { ...IDLE_INPUT, dive: true }]]));
      }
      return sent;
    };
    expect(inputs(60)).toEqual(inputs(-60));
  });
});
