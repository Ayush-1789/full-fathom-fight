import { seededRandom, smoothstep } from './math';
import type { SeaConfig } from './types';

/** Phase offsets for each wave. Everyone with the same match seed gets the same sea. */
export function wavePhases(sea: SeaConfig, seed: number): number[] {
  const random = seededRandom(seed);
  return sea.waves.map(() => random() * Math.PI * 2);
}

/**
 * Height of the sea. The water shader in render/water.ts repeats this formula,
 * so change both together.
 */
export function waveHeight(
  sea: SeaConfig,
  phases: readonly number[],
  depth: number,
  x: number,
  z: number,
  time: number,
  /** Extra height from a sea event, which the shallows flatten as well. */
  extra = 0,
): number {
  let h = 0;
  for (let i = 0; i < sea.waves.length; i++) {
    const w = sea.waves[i]!;
    const a = (w.angle * Math.PI) / 180;
    const k = (Math.PI * 2) / w.length;
    const p = k * (x * Math.sin(a) + z * Math.cos(a) - w.speed * time) + phases[i]!;
    h += w.height * (2 * Math.pow((Math.sin(p) + 1) / 2, sea.crestSharpness) - 1);
  }
  const shoal = sea.shoalMin + (1 - sea.shoalMin) * smoothstep(0, sea.shoalDepth, depth);
  return (h * sea.amplitude + extra) * shoal;
}
