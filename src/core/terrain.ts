import { smoothstep } from './math';
import type { IslandConfig, MapConfig } from './types';

function islandDepth(isle: IslandConfig, deep: number, x: number, z: number): number {
  const dx = x - isle.x;
  const dz = z - isle.z;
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

/** Depth of the seabed below calm water. Negative on land. */
export function waterDepth(map: MapConfig, x: number, z: number): number {
  let depth = map.deepDepth;
  for (const isle of map.islands) depth = Math.min(depth, islandDepth(isle, map.deepDepth, x, z));
  return depth;
}
