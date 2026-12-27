import type { World } from '../core/world';
import { ROSTER, TEAMS } from '../data';

export const nameOf = (id: number) => ROSTER[id]?.name ?? 'The sea';

export const captainColor = (id: number) => ROSTER[id]?.color ?? '#a3b0bb';

/** A captain's own colour, or the team colour in a team match. */
export function colorOf(world: World, id: number): string {
  const boat = world.boats.find((b) => b.id === id);
  if (world.mode !== 'solo' && boat) return TEAMS[boat.team]?.color ?? '#a3b0bb';
  return captainColor(id);
}
