import { canBeHit } from './combat';
import type { GameEvent } from './types';
import type { World } from './world';

/** A stretch of water that a team can hold. */
export interface Zone {
  id: string;
  name: string;
  x: number;
  z: number;
  radius: number;
  /** From 1 (team 0) through 0 (nobody) to -1 (team 1). */
  hold: number;
  /** The team that scores from it, or -1. */
  owner: number;
  /** Both teams are in it, so nothing changes. */
  contested: boolean;
}

export const makeZones = (w: World): Zone[] =>
  w.mode === 'zones' ? w.config.map.zones.map((z) => ({ ...z, hold: 0, owner: -1, contested: false })) : [];

/** Boats on the surface take a zone. Divers do not count, so nobody holds one unseen. */
export function stepZones(w: World, dt: number, events: GameEvent[]): void {
  const { captureTime, helper, pointEvery } = w.config.match.zones;
  for (const z of w.zones) {
    const inside = [0, 0];
    for (const b of w.boats) if (canBeHit(b) && Math.hypot(b.x - z.x, b.z - z.z) < z.radius) inside[b.team] = (inside[b.team] ?? 0) + 1;
    const [a, b] = inside as [number, number];
    z.contested = a > 0 && b > 0;
    const at = { boat: -1, x: z.x, z: z.z };
    if (!z.contested) {
      // More boats take it faster. An empty zone slips back to whoever holds it.
      const goal = a ? 1 : b ? -1 : z.owner === 0 ? 1 : z.owner === 1 ? -1 : 0;
      const speed = a || b ? 1 + (Math.max(a, b) - 1) * helper : 0.5;
      const step = (dt / captureTime) * speed;
      z.hold += Math.max(-step, Math.min(step, goal - z.hold));
      if (z.owner >= 0 && (z.owner === 0 ? z.hold <= 0 : z.hold >= 0)) {
        events.push({ ...at, type: 'zoneLost', zone: z.id, team: z.owner });
        z.owner = -1;
      }
      const won = z.hold >= 1 - 1e-6 ? 0 : z.hold <= -1 + 1e-6 ? 1 : -1;
      if (won >= 0 && z.owner !== won) {
        z.owner = won;
        events.push({ ...at, type: 'zoneTaken', zone: z.id, team: won });
      }
    }
    if (z.owner >= 0) w.teamScore[z.owner]! += dt / pointEvery;
  }
}
