import type { Cause } from '../core/types';
import type { World } from '../core/world';
import { ROSTER, TEAMS } from '../data';

/** Names of the people in an online match, by boat. Empty when playing alone. */
const people = new Map<number, string>();
const looks = new Map<number, string>();
let ownLook = '';

export function setPeople(list: readonly { id: number; name: string; look: string }[]): void {
  people.clear();
  looks.clear();
  for (const p of list) { people.set(p.id, p.name); looks.set(p.id, p.look); }
  // A room on the server can have a bot in the boat that is "You" when playing alone.
  if (list.length && !people.has(0)) people.set(0, 'Nomad');
}

/** Paint, flag and wake of the player at this device, for playing alone. */
export function setOwnLook(look: string): void { ownLook = look; }

/** How a boat looks, as in data/looks.ts. Empty for computer captains. */
export const lookOf = (id: number): string => (people.size ? looks.get(id) ?? '' : id === 0 ? ownLook : '');

export const CAUSES: Record<Cause, string> = { cannon: 'cannon', ram: 'ramming', surfacing: 'surfacing', torpedo: 'torpedo', mine: 'mine', harpoon: 'harpoon', shockwave: 'shockwave', mortar: 'mortar', whirlpool: 'whirlpool', wave: 'giant wave', blast: 'explosion', fire: 'burning oil', gun: 'fort guns', rocket: 'rockets', wreck: 'falling wreckage', ice: 'ramming ice', icefall: 'falling ice', dam: 'the dam' };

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
