import { isUnder } from './dive';
import { waterDepth } from './terrain';
import type { BoatState, GameEvent, HandlingConfig, MapConfig, ObstacleConfig } from './types';

interface Push {
  nx: number;
  nz: number;
  depth: number;
}

function obstaclePush(o: ObstacleConfig, x: number, z: number, r: number): Push | null {
  const dx = x - o.x;
  const dz = z - o.z;
  if (o.kind === 'circle') {
    const d = Math.hypot(dx, dz);
    if (d >= o.r + r) return null;
    return d > 1e-4 ? { nx: dx / d, nz: dz / d, depth: o.r + r - d } : { nx: 1, nz: 0, depth: o.r + r };
  }
  // Box, in its own axes. rot turns the box the same way a heading turns a boat.
  const c = Math.cos(o.rot);
  const s = Math.sin(o.rot);
  const lx = dx * c - dz * s;
  const lz = dx * s + dz * c;
  const cx = Math.max(-o.hx, Math.min(o.hx, lx));
  const cz = Math.max(-o.hz, Math.min(o.hz, lz));
  let nx = lx - cx;
  let nz = lz - cz;
  const d = Math.hypot(nx, nz);
  if (d >= r) return null;
  let depth: number;
  if (d > 1e-4) {
    nx /= d;
    nz /= d;
    depth = r - d;
  } else {
    // The centre is inside: leave by the nearest side.
    const ox = o.hx - Math.abs(lx);
    const oz = o.hz - Math.abs(lz);
    nx = ox < oz ? Math.sign(lx) || 1 : 0;
    nz = ox < oz ? 0 : Math.sign(lz) || 1;
    depth = Math.min(ox, oz) + r;
  }
  return { nx: nx * c + nz * s, nz: -nx * s + nz * c, depth };
}

/** Whether a circle touches an obstacle. */
export const touches = (o: ObstacleConfig, x: number, z: number, r: number) => obstaclePush(o, x, z, r) !== null;

/** Is this point inside something solid? Shots pass between the legs of a pier, torpedoes and divers pass under it. */
export function hitsObstacle(map: MapConfig, x: number, z: number, r: number, who: 'boats' | 'divers' | 'shots'): boolean {
  return obstacleAt(map, x, z, r, who) !== undefined;
}

/** What a boat, diver or shot runs into at a point. */
export function obstacleAt(map: MapConfig, x: number, z: number, r: number, who: 'boats' | 'divers' | 'shots'): ObstacleConfig | undefined {
  return map.obstacles.find((o) => !(who === 'shots' ? o.shotsPass : who === 'divers' && o.diveUnder) && obstaclePush(o, x, z, Math.max(r, 0.01)) !== null);
}

/** Distance from a point to the centre line of a hull. */
export function hullDistance(b: BoatState, x: number, z: number, h: HandlingConfig): number {
  const sin = Math.sin(b.heading), cos = Math.cos(b.heading);
  const along = Math.max(-h.hullOffset, Math.min(h.hullOffset, (x - b.x) * sin + (z - b.z) * cos));
  return Math.hypot(b.x + sin * along - x, b.z + cos * along - z);
}

function landPush(map: MapConfig, x: number, z: number, draft: number, level: number): Push | null {
  const depth = waterDepth(map, x, z) + level;
  if (depth >= draft) return null;
  const e = 0.5;
  const gx = waterDepth(map, x + e, z) - waterDepth(map, x - e, z);
  const gz = waterDepth(map, x, z + e) - waterDepth(map, x, z - e);
  const g = Math.hypot(gx, gz);
  if (g < 1e-5) {
    // On top of a flat sandbar, when the tide has fallen: leave by the shortest way.
    const isle = map.islands.find((i) => Math.hypot(x - i.x, z - i.z) < Math.max(i.rx, i.rz) * 1.2);
    if (!isle) return null;
    const c = Math.cos(isle.rot), s = Math.sin(isle.rot);
    const across = isle.rx < isle.rz;
    const side = Math.sign(across ? (x - isle.x) * c - (z - isle.z) * s : (x - isle.x) * s + (z - isle.z) * c) || 1;
    return across ? { nx: c * side, nz: -s * side, depth: 1 } : { nx: s * side, nz: c * side, depth: 1 };
  }
  return { nx: gx / g, nz: gz / g, depth: Math.min(2, ((draft - depth) / g) * 2 * e) };
}

/** Pushes the boat out of land, rocks and piers, and bounces it a little. */
export function stepCollisions(b: BoatState, map: MapConfig, h: HandlingConfig, dt: number, events: GameEvent[], level = 0): void {
  const maxPush = 16 * dt;
  let impact = 0;

  const resolve = (p: Push, limit: number) => {
    const move = Math.min(p.depth, limit);
    b.x += p.nx * move;
    b.z += p.nz * move;
    const into = -(b.vx * p.nx + b.vz * p.nz);
    if (into > 0) {
      b.vx += p.nx * into * (1 + h.bounce);
      b.vz += p.nz * into * (1 + h.bounce);
      impact = Math.max(impact, into);
    }
  };

  const solid = map.obstacles.filter((o) => !(o.diveUnder && isUnder(b)));
  // A boat that surfaces under something slides out to one side. Its centre picks
  // the side, because the bow and stern could push in opposite directions.
  const inside = solid.filter((o) => {
    const p = obstaclePush(o, b.x, b.z, 0.01);
    if (p) resolve(p, maxPush);
    return p !== null;
  });

  for (const end of [1, -1]) {
    const ox = Math.sin(b.heading) * h.hullOffset * end;
    const oz = Math.cos(b.heading) * h.hullOffset * end;
    for (const o of solid) {
      if (inside.includes(o)) continue;
      const p = obstaclePush(o, b.x + ox, b.z + oz, h.hullRadius);
      if (p) resolve(p, maxPush);
    }
    const land = landPush(map, b.x + ox, b.z + oz, h.draft, level);
    if (land) resolve(land, maxPush * 2);
  }

  if (impact > 3) {
    b.drifting = false;
    b.driftCharge = 0;
    events.push({ boat: b.id, x: b.x, z: b.z, type: 'bump', impact });
  }

  // The edge of the bay is a current that gets stronger, not a wall.
  const r = Math.hypot(b.x, b.z);
  if (r > map.radius) {
    const push = (r - map.radius) * map.boundaryPush * dt;
    b.vx -= (b.x / r) * push;
    b.vz -= (b.z / r) * push;
  }
}
