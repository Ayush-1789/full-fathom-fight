import { smoothstep } from './math';
import type { IslandConfig, MapConfig } from './types';

function islandDepth(isle: IslandConfig, deep: number, x: number, z: number): number {
  const dx = x - isle.x;
  const dz = z - isle.z;
  // Far outside its shelf there is no need to work it out. This runs hundreds of times per picture.
  const wide = Math.max(isle.rx, isle.rz), far = wide * (1 + 1.6 * Math.abs(isle.wobble)) * (1 + isle.shelf / Math.min(isle.rx, isle.rz));
  if (dx * dx + dz * dz > far * far) return deep;
  const c = Math.cos(isle.rot);
  const s = Math.sin(isle.rot);
  const lx = (dx * c - dz * s) / isle.rx;
  const lz = (dx * s + dz * c) / isle.rz;
  const a = Math.atan2(lx, lz);
  const edge = 1 + isle.wobble * (Math.sin(3 * a + isle.x) + 0.6 * Math.sin(5 * a + isle.z));
  const q = Math.hypot(lx, lz) / edge;
  const shoreDepth = isle.top < 0 ? -isle.top : 0;
  if (q <= 1) return isle.top < 0 ? shoreDepth : -isle.top * smoothstep(0, 0.55, 1 - q);
  const metresOut = (q - 1) * Math.min(isle.rx, isle.rz);
  return shoreDepth + (deep - shoreDepth) * smoothstep(0, isle.shelf, metresOut);
}

/** How far a point is inside the shore of a lake. Negative on land. */
export function insideLake(map: MapConfig, x: number, z: number): number {
  const { shore, bend } = map.basin!, last = shore.length - 1;
  if (z <= shore[0]![0]) return z - shore[0]![0] - Math.max(0, Math.abs(x) - 40) * 0.5;
  let i = 0;
  while (i < last - 1 && z > shore[i + 1]![0]) i++;
  const [z0, w0] = shore[i]!, [z1, w1] = shore[i + 1]!, t = Math.min(1, (z - z0) / (z1 - z0));
  const [before] = [shore[Math.max(0, i - 1)]![1]], after = shore[Math.min(last, i + 2)]![1];
  const wide = 0.5 * (2 * w0 + (w1 - before) * t + (2 * before - 5 * w0 + 4 * w1 - after) * t * t + (3 * w0 - before - 3 * w1 + after) * t ** 3);
  // Coves and points. The shore at the dam stays straight.
  const calm = 1 - smoothstep(70, 105, z), middle = bend * Math.sin(z / 58) * calm, side = x < middle ? 1.7 : 0;
  const edge = wide + (Math.sin(z / 13 + side) * 4 + Math.sin(z / 5.7 + side * 3) * 1.4) * calm;
  return Math.min((edge - Math.abs(x - middle)) * 0.85, z - shore[0]![0]);
}

function lakeDepth(map: MapConfig, x: number, z: number): number {
  const { shelf, rise } = map.basin!, d = insideLake(map, x, z);
  return d > 0 ? map.deepDepth * smoothstep(0, shelf, d) : d * rise;
}

/** Depth of the seabed below calm water. Negative on land. */
export function waterDepth(map: MapConfig, x: number, z: number): number {
  let depth = map.basin ? lakeDepth(map, x, z) : map.deepDepth;
  for (const isle of map.islands) depth = Math.min(depth, islandDepth(isle, map.deepDepth, x, z));
  return depth;
}
