import { expect, it } from 'vitest';
import { hurt } from '../src/core/combat';
import { IDLE_INPUT, type GameEvent } from '../src/core/types';
import { LocalSession } from '../src/session/localSession';
import { Replay } from '../src/session/replay';
import { openWater } from './helpers';

it('the replay runs from before the hit to just after it, in slow motion, without touching the match', () => {
  const { world, boat } = openWater();
  const session = new LocalSession(world, [{ boatId: 0, read: () => ({ ...IDLE_INPUT, throttle: 1 }) }], 0);
  for (let i = 0; i < 240; i++) session.advance(1 / 60);
  const old = world.step.bind(world);
  // Sink the boat inside a step, so the event is on the tape.
  world.step = (inputs) => { const e = old(inputs); if (!boat.sunk) hurt(world, boat, 500, -1, 'wave', e); return e; };
  session.advance(1 / 30);
  const sunkAt = world.time;
  for (let i = 0; i < 40; i++) session.advance(1 / 60);
  const replay = new Replay(), before = JSON.stringify(world.boats);
  replay.start(session, sunkAt, -1, 2.4);
  const times: number[] = [], sunk: boolean[] = [], events: GameEvent[] = [];
  while (replay.running) {
    const r = replay.next(1 / 60);
    times.push(r.frame.time);
    sunk.push(r.frame.boats[0]!.sunk);
    events.push(...r.events);
  }
  expect(times.length).toBeCloseTo(144, -1);
  expect(times[0]).toBeLessThan(sunkAt - 1.2);
  expect(times.at(-1)).toBeGreaterThan(sunkAt + 0.3);
  for (let i = 1; i < times.length; i++) expect(times[i]).toBeGreaterThanOrEqual(times[i - 1]!);
  expect([sunk[0], sunk.at(-1)]).toEqual([false, true]);
  expect(events.filter((e) => e.type === 'sink')).toHaveLength(1);
  expect(JSON.stringify(world.boats)).toBe(before);
});
