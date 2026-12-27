import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { loadGameConfig } from '../src/data';
import { IDLE_INPUT } from '../src/core/types';
import { World } from '../src/core/world';

describe('rules for the code', () => {
  it('the same seed and inputs always give the same match', () => {
    const play = () => {
      const world = new World(loadGameConfig(), 42);
      world.addBoat(0, 'balanced');
      for (let i = 0; i < 900; i++) {
        world.step(new Map([[0, { ...IDLE_INPUT, steer: Math.sin(i / 20), throttle: 1, drift: i % 60 > 30, dive: i % 300 > 200 }]]));
      }
      return world.boats[0];
    };
    expect(play()).toEqual(play());
  });

  it('different seeds give different seas', () => {
    const height = (seed: number) => new World(loadGameConfig(), seed).seaHeightAt(0, 0, 5);
    expect(height(1)).not.toBeCloseTo(height(2), 5);
  });

  it('the core imports nothing from outside itself and never uses Math.random or real clocks', () => {
    for (const file of readdirSync('src/core')) {
      const code = readFileSync(`src/core/${file}`, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '');
      for (const [, from] of code.matchAll(/from '([^']+)'/g)) expect(from, file).toMatch(/^\.\//);
      expect(code, file).not.toMatch(/Math\.random|Date\.now|performance\.|window|document/);
    }
  });
});
