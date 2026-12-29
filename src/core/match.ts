import { clamp, seededRandom, smoothstep } from './math';
import type { DamConfig, MapConfig, MatchConfig, SeaEventKind, SeaState } from './types';

/** Water level against high tide. 0 at first, negative once the tide has fallen. */
export const tideLevel = (c: MatchConfig, t: number) => -c.tide.drop * smoothstep(c.tide.from, c.tide.to, t);

export interface SeaPlan { kind: SeaEventKind; /** The way the giant wave travels, as a heading. */ angle: number; /** How far its path passes from the middle. */ offset: number }

/** What the sea will do in this match. Depends only on the seed and the match number. */
export function planSea(c: MatchConfig, seed: number, round: number): SeaPlan {
  const random = seededRandom(seed ^ (round * 40503 + 271));
  const kind = c.event.kinds[Math.floor(random() * c.event.kinds.length)]!;
  return { kind, angle: random() * Math.PI * 2, offset: (random() - 0.5) * 60 };
}

export const CALM: Readonly<SeaState> = { level: 0, whirl: 0, whirlX: 0, whirlZ: 0, giant: 0, dirX: 0, dirZ: 1, front: 0, offset: 0, marked: 0, gates: 0 };

/** The lowest the water gets on a map in a match. */
export const lowest = (c: MatchConfig, map: MapConfig) => -(map.dam ? map.dam.drops.reduce((a, b) => a + b, 0) : c.tide.drop);

/** On a lake with a dam the clock opens the gates, and nothing else happens to the water. */
function damState(dam: DamConfig, t: number): SeaState {
  const s: SeaState = { ...CALM };
  dam.opens.forEach(([from, to], i) => {
    s.gates = Math.max(s.gates, clamp(Math.min(t - from, to - t) / dam.ramp, 0, 1));
    s.level -= dam.drops[i]! * smoothstep(from, to, t);
    if (t >= from - dam.warn && t < to) s.marked = 1;
  });
  return s;
}

/** The whole sea at one moment of a match. The water shader gets the same numbers. */
export function seaState(c: MatchConfig, plan: SeaPlan, centre: { x: number; z: number }, radius: number, t: number, dam?: DamConfig): SeaState {
  if (dam) return damState(dam, t);
  const { warnAt, from, to } = c.event;
  const s: SeaState = { ...CALM, level: tideLevel(c, t), whirlX: centre.x, whirlZ: centre.z, dirX: Math.sin(plan.angle), dirZ: Math.cos(plan.angle), offset: plan.offset };
  if (plan.kind === 'whirlpool') s.whirl = clamp(Math.min(t - from, to - t) / c.whirlpool.ramp, 0, 1);
  else {
    const reach = radius + 45;
    s.front = -reach + ((t - from) / (to - from)) * reach * 2;
    s.giant = clamp(Math.min(t - from, to - t) / 1.5, 0, 1);
  }
  s.marked = t >= warnAt && t < to ? 1 : 0;
  return s;
}

/** How much of the giant wave's band reaches this point sideways, 0 to 1. */
export const bandAt = (c: MatchConfig, s: SeaState, x: number, z: number) => smoothstep(c.wave.band, c.wave.band * 0.7, Math.abs(x * s.dirZ - z * s.dirX - s.offset));

export const nearestGate = (dam: DamConfig, x: number) => dam.gates.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));

/** Height added by the sea event, before the shallows flatten it. The water shader repeats this. */
export function eventHeight(c: MatchConfig, s: SeaState, x: number, z: number, dam?: DamConfig): number {
  let h = 0;
  if (dam && s.gates > 0) h -= dam.dip * s.gates * smoothstep(dam.z - 16, dam.z + 3, z) * smoothstep(dam.half + 5, dam.half - 2, Math.abs(x - nearestGate(dam, x)));
  if (s.whirl > 0) {
    const d = Math.hypot(x - s.whirlX, z - s.whirlZ) / (c.whirlpool.radius * 0.36);
    h -= c.whirlpool.dip * s.whirl * Math.exp(-d * d);
  }
  if (s.giant > 0) {
    const d = (x * s.dirX + z * s.dirZ - s.front) / c.wave.length;
    if (Math.abs(d) < 4) h += c.wave.height * s.giant * Math.exp(-d * d) * bandAt(c, s, x, z);
  }
  return h;
}
