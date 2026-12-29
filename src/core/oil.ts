import { obstacleAt, touches } from './collide';
import type { Piece } from './scenery';
import { damagePieces } from './scenery';
import type { GameEvent } from './types';
import type { World } from './world';

/** Oil on the water that is not burning yet. */
export interface Slick { id: number; x: number; z: number; radius: number; left: number; by: number; /** Seconds it has been touched by fire. */ heat: number }

/** Where the oil of a leaking barge drifts: to the next thing that can blow up, or just downwind. */
function course(w: World, p: Piece): { x: number; z: number; length: number } {
  const { reach, drift } = w.config.fire.leak, wind = 0.9;
  let best = { x: Math.sin(wind), z: Math.cos(wind), length: drift }, bestCost = Infinity;
  for (const q of w.pieces) {
    if (q === p || q.state !== 'whole' || !w.config.breaks[q.kind]!.blast) continue;
    const dx = q.o.x - p.o.x, dz = q.o.z - p.o.z, d = Math.hypot(dx, dz), cost = d * (q.kind === 'rig' ? 0.6 : 1);
    if (d > reach || cost >= bestCost) continue;
    let clear = true;
    for (let s = 5; clear && s < d; s += 3) {
      const x = p.o.x + (dx / d) * s, z = p.o.z + (dz / d) * s, on = obstacleAt(w.config.map, x, z, 0, 'boats');
      clear = w.depthAt(x, z) > 0.6 && (!on || on === q.o || on === p.o);
    }
    if (clear) { bestCost = cost; best = { x: dx / d, z: dz / d, length: d }; }
  }
  return best;
}

/** Lights the oil within `r` of a point. Returns whether there was any. */
export function ignite(w: World, x: number, z: number, r: number, by: number, events: GameEvent[]): boolean {
  const lit = w.slicks.filter((s) => Math.hypot(s.x - x, s.z - z) < s.radius + r);
  if (!lit.length) return false;
  for (const s of lit) light(w, s, by);
  events.push({ boat: by, x, z, type: 'ignite' });
  return true;
}

function light(w: World, s: Slick, by: number): void {
  w.slicks.splice(w.slicks.indexOf(s), 1);
  w.fires.push({ id: s.id, x: s.x, z: s.z, radius: s.radius, left: w.config.fire.burn, by });
}

/** Barges leak, flames run along the oil, and fire heats up whatever it reaches. */
export function stepOil(w: World, dt: number, events: GameEvent[]): void {
  const { leak, burn, catchAfter, heat } = w.config.fire;
  for (const p of w.pieces) {
    const { leaks, health } = w.config.breaks[p.kind]!;
    if (!leaks || p.state !== 'whole' || p.health >= health) continue;
    if (!p.flow) {
      p.flow = course(w, p);
      p.spilt = 0;
      events.push({ boat: p.by, x: p.o.x, z: p.o.z, type: 'leak', piece: p.id });
    }
    const before = Math.floor(p.spilt / leak.spacing), size = p.o.kind === 'circle' ? p.o.r : p.o.hx;
    p.spilt = Math.min(p.flow.length - size - 2, p.spilt + leak.speed * dt);
    for (let i = before + 1; i <= p.spilt / leak.spacing; i++) {
      const along = size + i * leak.spacing, side = Math.sin(i * 1.7 + p.o.x) * leak.wobble * Math.min(1, i / 2);
      const x = p.o.x + p.flow.x * along + p.flow.z * side, z = p.o.z + p.flow.z * along - p.flow.x * side;
      if (w.depthAt(x, z) < 0.4) { p.spilt = p.flow.length; break; }
      w.slicks.push({ id: w.nextId++, x, z, radius: leak.radius, left: leak.life, by: p.by, heat: 0 });
    }
  }

  w.slicks = w.slicks.filter((s) => (s.left -= dt) > 0);
  for (const s of [...w.slicks]) {
    const f = w.fires.find((o) => Math.hypot(o.x - s.x, o.z - s.z) < o.radius + s.radius * 0.6);
    if (!f) continue;
    s.heat += dt;
    if (s.heat >= catchAfter) light(w, s, f.by);
  }

  // Each piece is heated by one fire at a time, however many burn beside it.
  for (const p of [...w.pieces]) {
    if (p.state !== 'whole' || !w.config.breaks[p.kind]!.blast) continue;
    const f = w.fires.find((o) => o.left < burn + 1 && touches(p.o, o.x, o.z, o.radius + 0.8));
    if (f) scorch(w, p, heat * dt, f.by, events);
  }
}

function scorch(w: World, p: Piece, amount: number, by: number, events: GameEvent[]): void {
  if (p.health > amount) { p.health -= amount; p.by = by; return; }
  damagePieces(w, p.o.x, p.o.z, 0, amount, by, events);
}
