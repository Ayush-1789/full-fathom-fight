import { touches } from './collide';
import { hurt, shove } from './combat';
import { isUnder } from './dive';
import type { BoatState, BreakConfig, GameEvent, ObstacleConfig } from './types';
import type { World } from './world';

/** Something in the bay that can break: an ice floe, a fuel barge, an oil rig. */
export interface Piece {
  id: string;
  kind: string;
  o: ObstacleConfig;
  health: number;
  state: 'whole' | 'fuse' | 'broken';
  /** Seconds until a fuse goes off, or until a broken piece returns. */
  left: number;
  /** The boat that broke it, or -1. */
  by: number;
}

/** Burning oil on the water. Divers pass under it. */
export interface Fire { id: number; x: number; z: number; radius: number; left: number; by: number }

const rules = (w: World, p: Piece): BreakConfig => w.config.breaks[p.kind]!;

export const makePieces = (w: World): Piece[] => w.place.obstacles.filter((o) => o.breaks)
  .map((o) => ({ id: o.id, kind: o.breaks!, o, health: w.config.breaks[o.breaks!]!.health, state: 'whole', left: 0, by: -1 }));

/** Damages whatever breakable things are within `r` of a point. */
export function damagePieces(w: World, x: number, z: number, r: number, amount: number, by: number, events: GameEvent[]): void {
  for (const p of w.pieces) {
    if (p.state !== 'whole' || !touches(p.o, x, z, Math.max(r, 0.01))) continue;
    p.health -= amount;
    if (p.health > 0) continue;
    const { fuse } = rules(w, p);
    p.by = by;
    if (!fuse) { breakPiece(w, p, events); continue; }
    p.state = 'fuse';
    p.left = fuse;
    events.push({ boat: -1, x: p.o.x, z: p.o.z, type: 'fuse', piece: p.id });
  }
}

function breakPiece(w: World, p: Piece, events: GameEvent[]): void {
  const { blast, fire, returnAfter } = rules(w, p), { x, z } = p.o;
  p.state = 'broken';
  p.left = returnAfter ?? Infinity;
  w.refreshObstacles();
  events.push({ boat: p.by, x, z, type: 'break', piece: p.id, kind: p.kind });
  if (fire) w.fires.push({ id: w.nextId++, x, z, radius: fire.radius, left: fire.time, by: p.by });
  if (!blast) return;
  for (const b of w.boats) {
    const d = Math.hypot(b.x - x, b.z - z);
    if (b.sunk || isUnder(b) || d > blast.radius) continue;
    shove(b, x, z, blast.shove, blast.lift, w.config.boats[b.type].mass, events);
    // Nobody is safe from it, but only enemies count as sunk by the one who set it off.
    hurt(w, b, blast.damage * (1 - 0.5 * (d / blast.radius)), p.by >= 0 && w.foe(p.by, b) ? p.by : -1, 'blast', events);
  }
  damagePieces(w, x, z, blast.radius, blast.damage, p.by, events);
}

/** A fast hull goes straight through thin ice. */
export function crush(w: World, b: BoatState, events: GameEvent[]): void {
  if (isUnder(b) || b.airborne) return;
  const speed = Math.hypot(b.vx, b.vz);
  for (const p of w.pieces) {
    const { ram, slow = 1 } = rules(w, p);
    if (p.state !== 'whole' || !ram || speed < ram) continue;
    if (!touches(p.o, b.x + Math.sin(b.heading) * 3, b.z + Math.cos(b.heading) * 3, 1)) continue;
    p.by = b.id;
    b.vx *= slow;
    b.vz *= slow;
    breakPiece(w, p, events);
  }
}

export function stepScenery(w: World, dt: number, events: GameEvent[]): void {
  for (const p of w.pieces) {
    if (p.state === 'whole') continue;
    p.left -= dt;
    if (p.left > 1e-6) continue;
    if (p.state === 'fuse') { breakPiece(w, p, events); continue; }
    // Never closes on top of a boat.
    if (w.boats.some((b) => !b.sunk && touches(p.o, b.x, b.z, 7))) continue;
    p.state = 'whole';
    p.health = rules(w, p).health;
    w.refreshObstacles();
    events.push({ boat: -1, x: p.o.x, z: p.o.z, type: 'mend', piece: p.id });
  }
  const { damage, every } = w.config.fire;
  w.fires = w.fires.filter((f) => (f.left -= dt) > 0);
  for (const b of w.boats) {
    b.burnGrace = Math.max(0, b.burnGrace - dt);
    if (b.sunk || b.burnGrace > 0 || b.airborne || isUnder(b)) continue;
    const f = w.fires.find((o) => Math.hypot(b.x - o.x, b.z - o.z) < o.radius);
    if (!f) continue;
    b.burnGrace = every;
    hurt(w, b, damage, f.by >= 0 && w.foe(f.by, b) ? f.by : -1, 'fire', events);
  }
}
