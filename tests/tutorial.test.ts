import { describe, expect, it } from 'vitest';
import { isUnder } from '../src/core/dive';
import { IDLE_INPUT, type BoatInput } from '../src/core/types';
import { STEP, World } from '../src/core/world';
import { loadGameConfig } from '../src/data';
import { LocalSession } from '../src/session/localSession';
import { TUTORIAL_STEPS, Tutorial } from '../src/session/tutorial';

function setup(seed: number) {
  const world = new World(loadGameConfig(), seed);
  const input: BoatInput = { ...IDLE_INPUT };
  const player = { boatId: 0, read: () => ({ ...input }) };
  const session = new LocalSession(world, [player], 0);
  const tutorial = new Tutorial(world, session, player);
  tutorial.start();
  return { world, input, session, tutorial, me: () => world.boats.find((b) => b.id === 0)! };
}

/** Plays like a person who does what the card says. Returns the seconds each step took. */
function play(seed: number) {
  const { world, input, session, tutorial, me } = setup(seed);
  const took: Record<string, number> = {};
  for (let i = 0; i < 30 * 240 && !tutorial.finished; i++) {
    const b = me(), step = tutorial.step!, g = tutorial.guide();
    took[step] = (took[step] ?? 0) + STEP;
    Object.assign(input, IDLE_INPUT, { throttle: 1 });
    // Without a place to go, circle around the middle of the open water.
    const to = g ?? { x: b.x + Math.sin(b.heading + 0.5) * 20, z: b.z + Math.cos(b.heading + 0.5) * 20 };
    const off = Math.atan2(to.x - b.x, to.z - b.z) - b.heading;
    const turn = Math.atan2(Math.sin(off), Math.cos(off));
    const d = Math.hypot(to.x - b.x, to.z - b.z);
    input.steer = Math.max(-1, Math.min(1, -turn * 2.5));
    if (step === 'drift') { input.steer = 1; input.drift = b.driftCharge < world.config.handling.driftSmallCharge + 0.1; }
    if (step === 'fire') { input.fire = true; input.throttle = d > 25 ? 0.6 : 0; }
    if (step === 'dive') input.dive = true;
    if (step === 'surface') input.dive = (Math.abs(turn) < 0.12 && d < 60) || isUnder(b) ? !tutorial.letGo : false;
    if (step === 'torpedo') { input.throttle = d > 30 ? 0.6 : 0.1; input.item = Math.abs(turn) < 0.03 && i % 4 < 2; }
    if (tutorial.resting) Object.assign(input, IDLE_INPUT);
    tutorial.update(session.advance(STEP + 1e-9), STEP);
  }
  return { finished: tutorial.finished, took };
}

describe('tutorial', () => {
  it('can be finished from start to end, in different seas', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const { finished, took } = play(seed);
      expect(finished, `sea ${seed}: ${JSON.stringify(took)}`).toBe(true);
      expect(Object.keys(took)).toEqual([...TUTORIAL_STEPS]);
    }
  });

  it('lets somebody who holds still and fires sink the target', () => {
    for (let seed = 1; seed <= 12; seed++) {
      const { input, session, tutorial } = setup(seed * 77);
      tutorial.skip();
      tutorial.skip();
      input.fire = true;
      for (let i = 0; i < 30 * 8 && !tutorial.resting; i++) tutorial.update(session.advance(STEP + 1e-9), STEP);
      expect(tutorial.resting, `seed ${seed}`).toBe(true);
    }
  });

  it('lets every step be skipped', () => {
    const { tutorial } = setup(1);
    for (const step of TUTORIAL_STEPS) { expect(tutorial.step).toBe(step); tutorial.skip(); }
    expect(tutorial.finished).toBe(true);
    tutorial.skip();
    expect(tutorial.step).toBeNull();
  });

  it('puts targets in deep water, wherever the player is', () => {
    const { world, tutorial, me } = setup(1);
    for (const s of world.config.map.spawns) {
      for (const heading of [0, 1.6, 3.1, 4.7]) {
        tutorial.start();
        Object.assign(me(), { x: s.x, z: s.z, heading });
        tutorial.skip(); tutorial.skip(); tutorial.skip(); tutorial.skip();
        expect(tutorial.step).toBe('surface');
        const t = tutorial.guide()!;
        expect(world.depthAt(t.x, t.z), JSON.stringify({ s, heading })).toBeGreaterThan(world.config.dive.minDepth);
        expect(Math.hypot(t.x - s.x, t.z - s.z)).toBeGreaterThan(20);
      }
    }
  });
});
