import { launch, stepDriving, stepHeight, type SeaSample } from './boat';
import { stepCollisions } from './collide';
import { makeCrates, safestSpawn, stepCrates, stepProjectiles, stepRams, stepWeapons, surfaceStrike } from './combat';
import { isUnder, stepDive } from './dive';
import { waterDepth } from './terrain';
import { wavePhases, waveHeight } from './waves';
import { IDLE_INPUT, type BoatInput, type BoatState, type BoatType, type Crate, type GameConfig, type GameEvent, type Mine, type Shot, type Torpedo } from './types';

export const STEPS_PER_SECOND = 30;
export const STEP = 1 / STEPS_PER_SECOND;

/** The game rules. No graphics, browser or network code belongs in this folder. */
export class World {
  readonly boats: BoatState[] = [];
  readonly phases: number[];
  shots: Shot[] = [];
  torpedoes: Torpedo[] = [];
  mines: Mine[] = [];
  crates: Crate[];
  nextId = 1;
  tick = 0;

  constructor(readonly config: GameConfig, readonly seed: number) {
    this.phases = wavePhases(config.sea, seed);
    this.crates = makeCrates(this);
  }

  /** The match clock, in seconds. */
  get time(): number {
    return this.tick * STEP;
  }

  depthAt(x: number, z: number): number {
    return waterDepth(this.config.map, x, z);
  }

  seaHeightAt(x: number, z: number, time = this.time): number {
    return waveHeight(this.config.sea, this.phases, this.depthAt(x, z), x, z, time);
  }

  /** Adds a boat, or puts an existing one back as new. */
  addBoat(id: number, type: BoatType, at = this.config.map.spawn): BoatState {
    const { x, z, heading } = at;
    const boat: BoatState = {
      id, type, x, y: 0, z, vx: 0, vy: 0, vz: 0, heading, yawRate: 0,
      airborne: false, airTime: 0, waterTime: 0,
      drifting: false, driftDir: 0, driftCharge: 0, boostTime: 0, boostPower: 0,
      divePhase: 'surface', phaseTime: 0, underTime: 0, underDistance: 0, submerge: 0,
      diveCooldown: 0, diveArmed: true, diveHeld: false,
      health: this.config.boats[type].health, sunk: false, respawnIn: 0, safeFor: 0, reload: 0,
      item: null, itemHeld: false, lastHitBy: -1, lastHitAge: 0, ramGrace: 0, sinks: 0, deaths: 0,
    };
    boat.y = this.rideHeight(boat);
    const i = this.boats.findIndex((b) => b.id === id);
    if (i >= 0) this.boats[i] = boat;
    else this.boats.push(boat);
    return boat;
  }

  removeBoat(id: number): void {
    const i = this.boats.findIndex((b) => b.id === id);
    if (i >= 0) this.boats.splice(i, 1);
  }

  /** Clears the water for a new fight. The match clock keeps running. */
  clear(): void {
    this.boats.length = 0;
    this.shots = [];
    this.torpedoes = [];
    this.mines = [];
    this.crates = makeCrates(this);
  }

  private respawn(old: BoatState, events: GameEvent[]): void {
    const { x, z, heading } = safestSpawn(this, old.id);
    const b = this.addBoat(old.id, old.type, { x, z, heading });
    // Held keys must be let go first, so a boat never comes back diving or using an item.
    Object.assign(b, { sinks: old.sinks, deaths: old.deaths, safeFor: this.config.combat.respawn.protection, diveArmed: false, diveHeld: true, itemHeld: true });
    events.push({ boat: b.id, x, z, type: 'respawn' });
  }

  /** Advances the match by exactly one step and returns what happened. */
  step(inputs: ReadonlyMap<number, BoatInput>): GameEvent[] {
    const events: GameEvent[] = [];
    const { boats, dive, handling, map } = this.config;
    this.tick++;

    for (const b of [...this.boats]) {
      if (b.sunk) {
        b.respawnIn -= STEP;
        if (b.respawnIn <= 1e-6) this.respawn(b, events);
        continue;
      }
      const input = inputs.get(b.id) ?? IDLE_INPUT;
      const stats = boats[b.type];
      const wasUnder = isUnder(b);

      stepDive(b, input, dive, stats.maxDiveTime, this.depthAt(b.x, b.z), STEP, events);
      stepDriving(b, input, stats, handling, dive, this.sampleSea(b.x, b.z), STEP, events);
      b.x += b.vx * STEP;
      b.z += b.vz * STEP;
      if (isUnder(b)) b.underDistance += Math.hypot(b.vx, b.vz) * STEP;
      stepCollisions(b, map, handling, STEP, events);

      if (wasUnder && !isUnder(b)) {
        launch(b, dive.breachSpeed, events);
        surfaceStrike(this, b, events);
      }
      stepHeight(b, this.rideHeight(b), handling, STEP, events);
      stepWeapons(this, b, input, STEP, events);
    }
    stepRams(this, events);
    stepProjectiles(this, STEP, events);
    stepCrates(this, STEP, events);
    return events;
  }

  /** Averages the sea along the hull, so small ripples do not throw the boat around. */
  private rideHeight(b: BoatState): number {
    const dx = Math.sin(b.heading) * this.config.handling.hullReach;
    const dz = Math.cos(b.heading) * this.config.handling.hullReach;
    const ends = this.seaHeightAt(b.x + dx, b.z + dz) + this.seaHeightAt(b.x - dx, b.z - dz);
    return (ends + this.seaHeightAt(b.x, b.z)) / 3;
  }

  private sampleSea(x: number, z: number): SeaSample {
    const e = 1;
    return {
      height: this.seaHeightAt(x, z),
      slopeX: (this.seaHeightAt(x + e, z) - this.seaHeightAt(x - e, z)) / (2 * e),
      slopeZ: (this.seaHeightAt(x, z + e) - this.seaHeightAt(x, z - e)) / (2 * e),
    };
  }
}
