import type { BoatInput, BoatState, DiveConfig, GameEvent, SurfaceReason } from './types';

const EPS = 1e-6;

/** True while cannon shots, mortars and rams pass over the boat. */
export const isUnder = (b: BoatState) => b.divePhase === 'under' || b.divePhase === 'surfacing';

/** A shockwave brings a diver up at once. */
export function forceUp(b: BoatState, dive: DiveConfig, events: GameEvent[]): void {
  if (b.divePhase !== 'under') return;
  b.divePhase = 'surfacing';
  b.phaseTime = dive.foamWarningTime * 0.6;
  events.push({ boat: b.id, x: b.x, z: b.z, type: 'foamWarning', reason: 'shockwave' });
}

/** True while enemies can see the diver's bubbles. */
export const showsBubbles = (b: BoatState, dive: DiveConfig) =>
  b.divePhase === 'under' && b.underTime < dive.bubbleTime;

export function stepDive(
  b: BoatState,
  input: BoatInput,
  dive: DiveConfig,
  maxTime: number,
  depth: number,
  dt: number,
  events: GameEvent[],
): void {
  const at = { boat: b.id, x: b.x, z: b.z };
  const pressed = input.dive && !b.diveHeld;
  b.diveHeld = input.dive;
  if (!input.dive) b.diveArmed = true;

  switch (b.divePhase) {
    case 'surface': {
      b.diveCooldown = Math.max(0, b.diveCooldown - dt);
      if (b.diveCooldown < EPS) b.diveCooldown = 0;
      if (!input.dive || !b.diveArmed) return;
      const denied = b.diveCooldown > 0 ? 'cooldown' : depth < dive.minDepth ? 'shallow' : b.airborne ? 'airborne' : null;
      if (denied) {
        // A dive pressed in mid-air starts on landing, so it needs no warning.
        if (pressed && denied !== 'airborne') events.push({ ...at, type: 'diveDenied', reason: denied });
        return;
      }
      b.divePhase = 'sinking';
      b.phaseTime = 0;
      b.underTime = 0;
      b.underDistance = 0;
      b.diveArmed = false;
      events.push({ ...at, type: 'diveStart' });
      return;
    }

    case 'sinking':
      b.phaseTime += dt;
      b.submerge = Math.min(1, b.phaseTime / dive.sinkTime);
      if (b.phaseTime >= dive.sinkTime - EPS) {
        b.divePhase = 'under';
        b.phaseTime = 0;
        b.submerge = 1;
        events.push({ ...at, type: 'diveUnder' });
      }
      return;

    case 'under': {
      b.phaseTime += dt;
      b.underTime += dt;
      const reason: SurfaceReason | null =
        depth < dive.minDepth ? 'shallow'
        : b.underTime >= maxTime - dive.foamWarningTime - EPS ? 'timeUp'
        : !input.dive ? 'released'
        : null;
      if (reason) {
        b.divePhase = 'surfacing';
        b.phaseTime = 0;
        events.push({ ...at, type: 'foamWarning', reason });
      }
      return;
    }

    case 'surfacing': {
      b.phaseTime += dt;
      b.underTime += dt;
      // Stay down for most of the warning, then rise quickly.
      const t = dive.foamWarningTime > 0 ? b.phaseTime / dive.foamWarningTime : 1;
      b.submerge = 1 - Math.max(0, (t - 0.6) / 0.4) * 0.7;
      if (t < 1 - EPS && depth >= dive.forceUpDepth) return;
      b.divePhase = 'surface';
      b.phaseTime = 0;
      b.submerge = 0;
      b.diveCooldown = dive.cooldown;
      events.push({ ...at, type: 'surfaced', time: b.underTime, distance: b.underDistance });
    }
  }
}
