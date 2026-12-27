import { isUnder } from './dive';
import { pickTarget } from './combat';
import type { BoatState, GameEvent } from './types';
import type { World } from './world';

/** The guns of the fort. Whoever takes the post commands them for a while. */
export interface Guns {
  name: string;
  /** Hold still here to take them. */
  x: number;
  z: number;
  radius: number;
  barrels: readonly { x: number; z: number }[];
  /** The boat in command, or -1. */
  owner: number;
  /** Seconds of command left. */
  left: number;
  /** The boat taking them, and how far along it is, 0 to 1. */
  by: number;
  hold: number;
  /** Seconds before anybody can take them again. */
  rest: number;
  reload: number;
  next: number;
}

export const makeGuns = (w: World): Guns | null => {
  const g = w.config.map.guns;
  return g ? { ...g, owner: -1, left: 0, by: -1, hold: 0, rest: 0, reload: 0, next: 0 } : null;
};

export function stepGuns(w: World, dt: number, events: GameEvent[]): void {
  const g = w.guns, c = w.config.match.guns;
  if (!g || !w.timed) return;
  g.reload = Math.max(0, g.reload - dt);
  g.rest = Math.max(0, g.rest - dt);
  if (g.owner >= 0) {
    g.left -= dt;
    const owner = w.boats.find((b) => b.id === g.owner);
    if (g.left > 1e-6 && owner && !owner.sunk) return;
    events.push({ boat: g.owner, x: g.x, z: g.z, type: 'gunsLost' });
    Object.assign(g, { owner: -1, by: -1, hold: 0, rest: c.rest });
    return;
  }
  const inside = w.boats.filter((b) => !b.sunk && !isUnder(b) && Math.hypot(b.x - g.x, b.z - g.z) < g.radius);
  const first = inside.find((b) => b.id === g.by) ?? inside[0];
  if (g.rest > 0 || !first || inside.some((b) => b.team !== first.team)) {
    g.hold = Math.max(0, g.hold - dt / c.captureTime);
    if (g.hold === 0) g.by = -1;
    return;
  }
  if (first.id !== g.by) g.hold = 0;
  g.by = first.id;
  g.hold += dt / c.captureTime;
  if (g.hold < 1 - 1e-6) return;
  Object.assign(g, { owner: first.id, left: c.time, hold: 0, reload: 0 });
  events.push({ boat: first.id, x: g.x, z: g.z, type: 'gunsTaken' });
}

/** The fort fires along whenever its commander fires. */
export function fireGuns(w: World, b: BoatState, events: GameEvent[]): void {
  const g = w.guns, c = w.config.match.guns;
  if (!g || g.owner !== b.id || g.reload > 0) return;
  const t = pickTarget(w, b, c.sight, c.aimAngle, (o) => o)?.boat;
  const x = t ? t.x + t.vx * c.delay * 0.85 : b.x + Math.sin(b.heading) * c.blind;
  const z = t ? t.z + t.vz * c.delay * 0.85 : b.z + Math.cos(b.heading) * c.blind;
  const barrel = g.barrels[g.next % g.barrels.length]!;
  if (Math.hypot(x - barrel.x, z - barrel.z) > c.range) return;
  g.reload = c.reload;
  w.strikes.push({ id: w.nextId++, by: b.id, x, z, left: c.delay, delay: c.delay, radius: c.radius, damage: c.damage, cause: 'gun', fromX: barrel.x, fromZ: barrel.z });
  events.push({ boat: b.id, x: barrel.x, z: barrel.z, type: 'gunFire', barrel: g.next % g.barrels.length, toX: x, toZ: z });
  g.next++;
}
