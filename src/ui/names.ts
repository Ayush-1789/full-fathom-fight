import type { World } from '../core/world';
import { ROSTER, TEAMS } from '../data';

/** Names of the people in an online match, by boat. Empty when playing alone. */
const people = new Map<number, string>();

export function setPeople(list: readonly { id: number; name: string }[]): void {
  people.clear();
  for (const p of list) people.set(p.id, p.name);
  // A room on the server can have a bot in the boat that is "You" when playing alone.
  if (list.length && !people.has(0)) people.set(0, 'Nomad');
}

/** Whether a bot captain drives this boat, with its own voice and habits. */
export const isCaptain = (id: number) => id > 0 && id < ROSTER.length && !people.has(id);

export const nameOf = (id: number) => people.get(id) ?? ROSTER[id]?.name ?? 'The sea';

export const captainColor = (id: number) => ROSTER[id]?.color ?? '#a3b0bb';

/** A captain's own colour, or the team colour in a team match. */
export function colorOf(world: World, id: number): string {
  const boat = world.boats.find((b) => b.id === id);
  if (world.mode !== 'solo' && boat) return TEAMS[boat.team]?.color ?? '#a3b0bb';
  return captainColor(id);
}
