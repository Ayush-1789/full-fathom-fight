import { clamp, lerp, moveTowards } from './math';
import { isUnder } from './dive';
import type { BoatInput, BoatState, BoatStats, DiveConfig, GameEvent, HandlingConfig } from './types';

export interface SeaSample {
  height: number;
  /** Rise per metre towards +x and +z. */
  slopeX: number;
  slopeZ: number;
}

/** Steering, throttle, drift and boost. Works on forward and sideways speed. */
export function stepDriving(
  b: BoatState,
  input: BoatInput,
  stats: BoatStats,
  h: HandlingConfig,
  dive: DiveConfig,
  sea: SeaSample,
  dt: number,
  events: GameEvent[],
): void {
  const at = { boat: b.id, x: b.x, z: b.z };
  const under = isUnder(b);
  const steer = clamp(input.steer, -1, 1);
  const throttle = clamp(input.throttle, -1, 1);
  // A badly damaged boat answers the wheel later and runs slower.
  const harm = clamp((h.damage.from - b.health / stats.health) / h.damage.from, 0, 1);

  let sin = Math.sin(b.heading);
  let cos = Math.cos(b.heading);
  let fwd = b.vx * sin + b.vz * cos;

  // --- Drift and boost
  if (b.drifting) {
    const before = b.driftCharge;
    b.driftCharge += dt;
    // Steering to the other side swings the drift over, and the charge stays.
    if (steer * b.driftDir < -0.3) b.driftDir = Math.sign(steer);
    if (before < h.driftSmallCharge && b.driftCharge >= h.driftSmallCharge) events.push({ ...at, type: 'driftLevel', level: 1 });
    if (before < h.driftLargeCharge && b.driftCharge >= h.driftLargeCharge) events.push({ ...at, type: 'driftLevel', level: 2 });
    const lost = b.divePhase !== 'surface' || fwd < h.driftMinSpeed * 0.6;
    if (lost || !input.drift) {
      if (!lost) {
        const level = b.driftCharge >= h.driftLargeCharge ? 2 : b.driftCharge >= h.driftSmallCharge ? 1 : 0;
        if (level) {
          b.boostTime = h.boostTime;
          b.boostPower = level === 2 ? h.boostLarge : h.boostSmall;
          events.push({ ...at, type: 'boost', level });
        }
      }
      b.drifting = false;
      b.driftCharge = 0;
    }
  } else if (input.drift && Math.abs(steer) > 0.25 && fwd > h.driftMinSpeed && !b.airborne && b.divePhase === 'surface') {
    b.drifting = true;
    b.driftDir = Math.sign(steer);
    b.driftCharge = 0;
    events.push({ ...at, type: 'driftStart' });
  }
  if (under) b.boostTime = 0;
  b.boostTime = Math.max(0, b.boostTime - dt);
  const boosting = b.boostTime > 0;

  // --- Turning. Steering right lowers the heading.
  const grab = Math.max(clamp(Math.abs(fwd) / 7, 0, 1), throttle !== 0 ? 0.3 : 0);
  let turn = steer * stats.turnRate * grab * (fwd < -0.5 ? -1 : 1);
  if (b.drifting) turn = b.driftDir * lerp(0.45, 1.3, (steer * b.driftDir + 1) / 2) * stats.turnRate * h.driftTurn;
  turn *= 1 - h.damage.turn * harm;
  if (b.airborne) turn *= h.airControl;
  b.yawRate += (-turn - b.yawRate) * (1 - Math.exp(-h.yawResponse * dt));
  b.heading += b.yawRate * dt;

  // --- Forward and sideways speed in the new direction
  sin = Math.sin(b.heading);
  cos = Math.cos(b.heading);
  fwd = b.vx * sin + b.vz * cos;
  let side = b.vx * cos - b.vz * sin;

  if (!b.airborne) {
    const top = stats.topSpeed * (1 - h.damage.speed * harm) * (under ? dive.speedFactor : 1) * (boosting ? 1 + b.boostPower : 1);
    if (throttle > 0) {
      // Sideways slip counts towards the limit, so drifting never builds free speed.
      const target = Math.sqrt(Math.max(0, (top * throttle) ** 2 - side * side));
      if (fwd < target) {
        const ease = fwd > 0 ? 1 - 0.55 * (fwd / top) : 1.4;
        fwd = Math.min(target, fwd + stats.accel * ease * (boosting ? h.boostAccel : 1) * dt);
      } else {
        fwd = target + (fwd - target) * Math.exp(-h.overspeedDrag * dt);
      }
    } else if (throttle < 0) {
      fwd = moveTowards(fwd, h.reverseSpeed * throttle, (fwd > 0 ? h.brake : stats.accel * 0.6) * dt);
    } else {
      fwd *= Math.exp(-h.coastDrag * dt);
    }

    // Riding down a wave adds speed, climbing costs a little.
    if (!under) {
      const slope = sea.slopeX * sin + sea.slopeZ * cos;
      const downhill = slope * Math.sign(fwd || 1) < 0;
      fwd -= slope * h.waveRide * (downhill ? 1 : h.waveClimb) * dt;
    }

    // Grip turns sideways slip back into forward speed.
    const before = side;
    side *= Math.exp(-(b.drifting ? h.driftGrip : h.grip) * dt);
    const kept = (before * before - side * side) * h.gripTransfer;
    if (Math.abs(fwd) > 3) fwd = Math.sign(fwd) * Math.sqrt(fwd * fwd + kept);
  }

  b.vx = fwd * sin + side * cos;
  b.vz = fwd * cos - side * sin;
}

/** Follows the water, launches off crests and falls back down. */
export function stepHeight(b: BoatState, seaHeight: number, h: HandlingConfig, dt: number, events: GameEvent[]): void {
  const at = { boat: b.id, x: b.x, z: b.z };
  if (b.airborne) {
    b.airTime += dt;
    b.vy -= h.gravity * dt;
    b.y += b.vy * dt;
    if (b.y <= seaHeight) {
      events.push({ ...at, type: 'land', impact: Math.max(0, -b.vy) });
      b.airborne = false;
      b.waterTime = 0;
      b.y = seaHeight;
      b.vy = 0;
    }
    return;
  }

  b.waterTime += dt;
  const speed = Math.hypot(b.vx, b.vz);
  const freeY = b.y + b.vy * dt - 0.5 * h.gravity * dt * dt;
  const crest =
    b.waterTime >= h.launchRest && b.vy >= h.launchMinRise && speed >= h.launchMinSpeed && freeY > seaHeight;
  if (crest && b.divePhase === 'surface') {
    launch(b, Math.min(b.vy * h.launchPop, h.launchMax), events);
    b.y = Math.min(freeY, b.y + b.vy * dt);
    return;
  }
  b.vy = (seaHeight - b.y) / dt;
  b.y = seaHeight;
}

export function launch(b: BoatState, rise: number, events: GameEvent[]): void {
  b.airborne = true;
  b.airTime = 0;
  b.vy = rise;
  events.push({ boat: b.id, x: b.x, z: b.z, type: 'launch', rise });
}
