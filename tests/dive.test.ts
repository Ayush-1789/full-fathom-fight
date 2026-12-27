import { describe, expect, it } from 'vitest';
import { isUnder, showsBubbles } from '../src/core/dive';
import { loadGameConfig } from '../src/data';
import { openWater } from './helpers';

describe('diving', () => {
  it('takes 0.4 s to go under and can still be hit until then', () => {
    const g = openWater();
    g.run(0.3, { dive: true });
    expect(g.boat.divePhase).toBe('sinking');
    expect(isUnder(g.boat)).toBe(false);
    g.run(0.2, { dive: true });
    expect(isUnder(g.boat)).toBe(true);
    expect(g.find('diveUnder')[0]!.at - g.find('diveStart')[0]!.at).toBeCloseTo(0.4, 5);
  });

  it('surfaces at the 6 s limit after about 118 m when held', () => {
    const g = openWater();
    g.run(5);
    g.run(8, { dive: true });
    const up = g.find('surfaced')[0]!;
    expect(up.at - g.find('diveUnder')[0]!.at).toBeCloseTo(6, 1);
    expect(up.distance).toBeGreaterThan(112);
    expect(up.distance).toBeLessThan(124);
    expect(g.find('foamWarning')[0]!.reason).toBe('timeUp');
  });

  it('shows the foam ring half a second before every normal surfacing', () => {
    const g = openWater();
    g.run(1.5, { dive: true });
    g.run(1);
    expect(g.find('foamWarning')[0]!.reason).toBe('released');
    expect(g.find('surfaced')[0]!.at - g.find('foamWarning')[0]!.at).toBeCloseTo(0.5, 5);
    expect(g.boat.divePhase).toBe('surface');
  });

  it('shows bubbles for the first second only', () => {
    const g = openWater();
    g.run(0.4 + 0.8, { dive: true });
    expect(showsBubbles(g.boat, g.config.dive)).toBe(true);
    g.run(0.4, { dive: true });
    expect(showsBubbles(g.boat, g.config.dive)).toBe(false);
  });

  it('waits 12 s after surfacing before the next dive', () => {
    const g = openWater();
    g.run(1, { dive: true });
    g.run(2);
    const up = g.find('surfaced').length;
    expect(up).toBe(1);
    g.run(0.1, { dive: true });
    expect(g.find('diveDenied')[0]!.reason).toBe('cooldown');
    g.run(9);
    expect(g.boat.diveCooldown).toBeGreaterThan(0);
    g.run(3);
    g.run(0.1, { dive: true });
    expect(g.find('diveStart')).toHaveLength(2);
  });

  it('does not dive again while the key stays held', () => {
    const g = openWater();
    g.run(30, { dive: true });
    expect(g.find('diveStart')).toHaveLength(1);
  });

  it('moves at 80% speed underwater', () => {
    const g = openWater();
    g.run(6);
    g.run(3.4, { dive: true });
    expect(g.speed()).toBeCloseTo(24.5 * 0.8, 0);
  });

  it('refuses to start in the shallows', () => {
    const g = openWater((c) => (c.map.deepDepth = 3));
    g.run(1, { dive: true });
    expect(g.find('diveStart')).toHaveLength(0);
    expect(g.find('diveDenied')[0]!.reason).toBe('shallow');
  });

  it('is forced up by shallows even while held', () => {
    const g = openWater((c) => {
      c.map.islands = [{ id: 'bar', x: 0, z: 0, rx: 15, rz: 15, rot: 0, wobble: 0, shelf: 15, top: -1.3 }];
      c.map.spawn = { x: 0, z: -50, heading: 0 };
    });
    g.run(3.5, { dive: true });
    expect(g.find('foamWarning')[0]!.reason).toBe('shallow');
    expect(isUnder(g.boat)).toBe(false);
  });

  it('passes under a pier that blocks surface boats', () => {
    const pier = (c: Parameters<NonNullable<Parameters<typeof openWater>[0]>>[0]) => {
      c.map.obstacles = [{ id: 'pier', kind: 'box', x: 0, z: 0, hx: 60, hz: 2, rot: 0, diveUnder: true }];
      c.map.spawn = { x: 0, z: -40, heading: 0 };
    };
    const above = openWater(pier);
    above.run(4);
    expect(above.boat.z).toBeLessThan(0);
    const below = openWater(pier);
    below.run(4, { dive: true });
    expect(below.boat.z).toBeGreaterThan(4);
  });

  it.each([0, 0.7, Math.PI / 2])('slides out after surfacing under things, facing %s', (heading) => {
    for (const id of ['pierB', 'ship', 'wreck']) {
      const g = openWater();
      const o = loadGameConfig().map.obstacles.find((x) => x.id === id)!;
      g.config.map.obstacles = [o];
      Object.assign(g.boat, { x: o.x, z: o.z + 0.2, heading, divePhase: 'under', submerge: 1 });
      g.run(1.5, { throttle: 0 });
      expect(Math.hypot(g.boat.x - o.x, g.boat.z - o.z), id).toBeGreaterThan(3);
      const stopped = { x: g.boat.x, z: g.boat.z };
      g.run(0.5, { throttle: 0 });
      expect(Math.hypot(g.boat.x - stopped.x, g.boat.z - stopped.z), id).toBeLessThan(3);
    }
  });

  it('cancels boost underwater', () => {
    const g = openWater();
    g.boat.boostTime = 1.5;
    g.boat.boostPower = 0.4;
    g.run(0.6, { dive: true });
    expect(g.boat.boostTime).toBe(0);
  });
});
