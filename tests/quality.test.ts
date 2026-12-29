import { describe, expect, it } from 'vitest';
import { AutoQuality } from '../src/render/autoQuality';

/** Plays for some seconds. `ms` is how long a picture takes at each level. Returns when the level changed. */
function play(q: AutoQuality, seconds: number, ms: (level: number) => number): number[] {
  const seen: number[] = [];
  for (let t = 0; t < seconds;) {
    const dt = ms(q.level) / 1000;
    t += dt;
    if (q.update(dt)) seen.push(q.level);
  }
  return seen;
}

describe('automatic graphics', () => {
  it('go down while the device is too slow, and stop at the lowest', () => {
    const q = new AutoQuality(4);
    expect(play(q, 60, () => 40)).toEqual([1, 2, 3, 4]);
    expect(play(q, 60, () => 40)).toEqual([]);
  });

  it('come back up after a slow stretch has passed', () => {
    const q = new AutoQuality(4);
    play(q, 12, () => 30);
    expect(q.level).toBeGreaterThan(1);
    play(q, 120, () => 16.7);
    expect(q.level).toBe(0);
  });

  it('are not held down by a hiccup now and then', () => {
    const q = new AutoQuality(4);
    q.level = 1;
    let n = 0;
    play(q, 40, () => (++n % 180 ? 16.7 : 90));
    expect(q.level).toBe(0);
  });

  it('try less and less often when the device cannot keep up', () => {
    const q = new AutoQuality(4), changes = play(q, 600, (level) => (level === 0 ? 25 : 16.7));
    expect(changes.length).toBeLessThan(14);
    expect(q.level).toBe(1);
  });
});
