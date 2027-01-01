import { describe, expect, it } from 'vitest';
import { loadGameConfig } from '../src/data';
import { IDLE_INPUT } from '../src/core/types';
import { World } from '../src/core/world';
import { waterDepth } from '../src/core/terrain';
import { openWater } from './helpers';

describe('driving', () => {
  it('reaches top speed and no more on flat water', () => {
    const g = openWater();
    g.run(6);
    expect(g.speed()).toBeCloseTo(24.5, 0);
    expect(g.speed()).toBeLessThanOrEqual(24.51);
  });

  it('turns right when steering right', () => {
    const g = openWater();
    g.run(2);
    g.run(0.5, { steer: 1 });
    // Facing +z, the right-hand side is -x.
    expect(g.boat.x).toBeLessThan(0);
  });

  it.each([[0.6, 0], [1.3, 1], [2.3, 2]])('a %s s drift gives boost level %s', (seconds, level) => {
    const g = openWater();
    g.run(4);
    g.run(seconds, { steer: 1, drift: true });
    g.run(0.1);
    expect(g.find('boost').map((e) => e.level)).toEqual(level ? [level] : []);
  });

  it('a large boost gives up to 40% extra speed and ends after 1.5 s', () => {
    const g = openWater();
    g.run(4);
    g.run(2.3, { steer: 1, drift: true });
    let best = 0;
    for (let i = 0; i < 40; i++) {
      g.run(1 / 30);
      best = Math.max(best, g.speed());
    }
    expect(best).toBeGreaterThan(32);
    expect(best).toBeLessThan(34.5);
    g.run(0.4);
    expect(g.boat.boostTime).toBe(0);
  });

  it('steering the other way in a drift swings the boat over and keeps the charge', () => {
    const g = openWater();
    g.run(4);
    g.run(1.2, { steer: 1, drift: true });
    const heading = g.boat.heading;
    const charge = g.boat.driftCharge;
    g.run(1, { steer: -1, drift: true });
    expect(g.boat.heading).toBeGreaterThan(heading + 0.5);
    expect(g.boat.driftCharge).toBeGreaterThan(charge + 0.9);
    g.run(0.1);
    expect(g.find('boost').map((e) => e.level)).toEqual([2]);
  });

  it('drifting turns tighter than normal steering', () => {
    const turned = (drift: boolean) => {
      const g = openWater();
      g.run(4);
      g.run(1.5, { steer: 1, drift });
      return Math.abs(g.boat.heading);
    };
    expect(turned(true)).toBeGreaterThan(turned(false) * 1.3);
  });

  it('launches off waves at full speed but not when slow', () => {
    const at = (throttle: number) => {
      const g = openWater((c) => (c.sea.amplitude = 1));
      g.run(20, { throttle });
      return g.find('launch').length;
    };
    expect(at(1)).toBeGreaterThan(2);
    expect(at(0.4)).toBe(0);
  });
});

describe('the bay', () => {
  it('never lets a boat end up on land, whatever it does', () => {
    for (let seed = 0; seed < 6; seed++) {
      const world = new World(loadGameConfig(), seed);
      const boat = world.addBoat(0, 'balanced');
      let steer = 0;
      for (let i = 0; i < 30 * 60; i++) {
        if (i % 25 === 0) steer = Math.sin(i * 12.9898 + seed * 78.233);
        world.step(new Map([[0, { ...IDLE_INPUT, steer, throttle: 1, drift: i % 90 > 50, dive: i % 200 > 120 }]]));
        expect(Number.isFinite(boat.x + boat.y + boat.z)).toBe(true);
        expect(waterDepth(world.config.map, boat.x, boat.z)).toBeGreaterThan(-0.6);
        expect(Math.hypot(boat.x, boat.z)).toBeLessThan(190);
      }
    }
  });
});
