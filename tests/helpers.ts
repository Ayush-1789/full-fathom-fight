import { loadGameConfig } from '../src/data';
import { STEP, World } from '../src/core/world';
import type { BoatInput, GameConfig, GameEvent } from '../src/core/types';

/** Flat, open, deep water unless a test changes it. */
export function openWater(change?: (c: GameConfig) => void) {
  const config = loadGameConfig();
  config.sea.amplitude = 0;
  config.map.islands = [];
  config.map.obstacles = [];
  config.map.spawns = [];
  config.map.crates = [];
  config.map.radius = 100000;
  delete config.map.route;
  delete config.map.guns;
  change?.(config);
  const world = new World(config, 1);
  const boat = world.addBoat(0, 'balanced');
  const events: (GameEvent & { at: number })[] = [];
  const run = (seconds: number, input: Partial<BoatInput> = {}) => {
    const full: BoatInput = { steer: 0, throttle: 1, drift: false, dive: false, fire: false, item: false, ...input };
    for (let i = 0; i < Math.round(seconds / STEP); i++) {
      for (const e of world.step(new Map([[0, full]]))) events.push({ ...e, at: world.time });
    }
  };
  const find = <T extends GameEvent['type']>(type: T) =>
    events.filter((e): e is Extract<GameEvent, { type: T }> & { at: number } => e.type === type);
  const speed = () => Math.hypot(boat.vx, boat.vz);
  return { world, boat, config, events, run, find, speed };
}
