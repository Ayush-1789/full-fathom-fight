import { touches } from './collide';
import { crushIce } from './scenery';
import type { GameEvent, ObstacleConfig } from './types';
import type { World } from './world';

/** A cargo ship that crosses the bay with rare weapons on board. */
export interface Supply {
  x: number;
  z: number;
  heading: number;
  /** Metres sailed. */
  at: number;
  health: number;
  dropped: number;
  /** Seconds since it was sunk, or -1. */
  down: number;
  block: Extract<ObstacleConfig, { kind: 'box' }>;
}

type Spot = { x: number; z: number };

/** Points about 2 m apart along a smooth curve through the route on the map. */
export function smoothRoute(route: readonly (readonly [number, number])[]): Spot[] {
  const out: Spot[] = [], at = (i: number) => route[Math.max(0, Math.min(route.length - 1, i))]!;
  for (let i = 0; i < route.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const n = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 2));
    for (let k = 0; k < n; k++) {
      const t = k / n, mix = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
      out.push({ x: mix(0), z: mix(1) });
    }
  }
  const last = at(route.length - 1);
  out.push({ x: last[0], z: last[1] });
  return out;
}

/** Position and heading some metres along a curve. Null past its end. */
function along(path: Spot[], metres: number): (Spot & { heading: number }) | null {
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1]!, b = path[i]!, d = Math.hypot(b.x - a.x, b.z - a.z);
    if (metres > d) { metres -= d; continue; }
    const t = d > 0 ? metres / d : 0;
    return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, heading: Math.atan2(b.x - a.x, b.z - a.z) };
  }
  return null;
}

function place(w: World, s: Supply): boolean {
  const { hull } = w.config.match.supply;
  // The line between two points under the bow and stern, so it turns like a long ship.
  const bow = along(w.route, s.at + hull.hz * 0.6), stern = along(w.route, Math.max(0, s.at - hull.hz * 0.6));
  if (!bow || !stern) return false;
  s.x = (bow.x + stern.x) / 2;
  s.z = (bow.z + stern.z) / 2;
  s.heading = Math.atan2(bow.x - stern.x, bow.z - stern.z);
  Object.assign(s.block, { x: s.x, z: s.z, rot: s.heading });
  return true;
}

function drop(w: World, s: Supply, events: GameEvent[]): void {
  const { rare, stay } = w.config.match.supply;
  const side = s.dropped % 2 ? 1 : -1, back = w.config.match.supply.hull.hz + 4;
  const x = s.x - Math.sin(s.heading) * back + Math.cos(s.heading) * 4 * side, z = s.z - Math.cos(s.heading) * back - Math.sin(s.heading) * 4 * side;
  // Every kind comes once before any comes again, in an order that depends on the match.
  const item = rare[(w.seed + w.round + s.dropped) % rare.length]!;
  s.dropped++;
  w.crates.push({ id: w.nextId++, x, z, item, returnsIn: 0, taken: 0, left: stay });
  events.push({ boat: -1, x, z, type: 'supplyDrop', item });
}

/** Damage near the ship. Every third of its health it loses a crate. */
export function damageSupply(w: World, x: number, z: number, r: number, amount: number, by: number, events: GameEvent[]): void {
  const s = w.supply, { health, crates } = w.config.match.supply;
  if (!s || s.down >= 0 || !touches(s.block, x, z, Math.max(r, 0.01))) return;
  s.health -= amount;
  while (s.dropped < crates && s.health <= health * (1 - (s.dropped + 1) / crates) + 1e-6) drop(w, s, events);
  if (s.health > 0) return;
  s.down = 0;
  w.refreshObstacles();
  events.push({ boat: by, x: s.x, z: s.z, type: 'supplySunk' });
}

export const hitsSupply = (w: World, x: number, z: number, r = 0.01) => !!w.supply && w.supply.down < 0 && touches(w.supply.block, x, z, r);

export function stepSupply(w: World, dt: number, events: GameEvent[]): void {
  const c = w.config.match.supply, now = w.matchTime;
  if (w.timed && !w.supply && w.config.map.route && c.times.some((t) => now >= t - 1e-6 && now - dt < t - 1e-6)) {
    w.supply = {
      x: 0, z: 0, heading: 0, at: 0, health: c.health, dropped: 0, down: -1,
      block: { id: 'supply', kind: 'box', x: 0, z: 0, hx: c.hull.hx, hz: c.hull.hz, rot: 0, diveUnder: true },
    };
    // From one end or the other.
    if ((w.seed + w.round + (now > 60 ? 1 : 0)) % 2) w.route.reverse();
    place(w, w.supply);
    w.refreshObstacles();
    events.push({ boat: -1, x: w.supply.x, z: w.supply.z, type: 'supplyComes' });
  }
  const s = w.supply;
  if (!s) return;
  if (s.down >= 0) {
    s.down += dt;
    if (s.down > c.sinkTime) w.supply = null;
    return;
  }
  s.at += c.speed * dt;
  if (!place(w, s)) { w.supply = null; w.refreshObstacles(); return; }
  // A heavy bow goes through any ice.
  crushIce(w, s.x + Math.sin(s.heading) * c.hull.hz, s.z + Math.cos(s.heading) * c.hull.hz, 5, events);
}
