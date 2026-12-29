import { launch, stepDriving, stepHeight, type SeaSample } from './boat';
import { stepCollisions } from './collide';
import { hurt, makeCrates, safestSpawn, shove, stepCrates, stepItems, stepProjectiles, stepRams, stepWeapons, surfaceStrike } from './combat';
import { bandAt, CALM, eventHeight, nearestGate, planSea, seaState, type SeaPlan } from './match';
import { isUnder, stepDive } from './dive';
import { wrap } from './math';
import { waterDepth } from './terrain';
import type { Slick } from './oil';
import { crush, makePieces, stepScenery, type Fire, type Piece, type Swell } from './scenery';
import { smoothRoute, stepSupply, type Supply } from './supply';
import { makeGuns, stepGuns, type Guns } from './guns';
import { makeZones, stepZones, type Zone } from './zones';
import { wavePhases, waveHeight } from './waves';
import { IDLE_INPUT, type BoatInput, type BoatState, type BoatType, type Crate, type GameConfig, type GameEvent, type Harpoon, type MapConfig, type MatchMode, type Mine, type ObstacleConfig, type SeaState, type Shot, type Strike, type Tether, type Torpedo, type Weather } from './types';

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
  harpoons: Harpoon[] = [];
  tethers: Tether[] = [];
  strikes: Strike[] = [];
  nextId = 1;
  tick = 0;
  /** True while a match with a timer runs. Free play has no tide, sea events or end. */
  timed = false;
  /** The match has ended. Boats drift and nothing hurts any more. */
  over = false;
  mode: MatchMode = 'solo';
  zones: Zone[] = [];
  /** The map as it is drawn, with everything whole. `config.map` lists only what still stands. */
  place: MapConfig;
  weather: Weather = 'day';
  pieces: Piece[] = [];
  fires: Fire[] = [];
  slicks: Slick[] = [];
  swells: Swell[] = [];
  guns: Guns | null = null;
  supply: Supply | null = null;
  /** The supply ship's course on this map. */
  route: { x: number; z: number }[] = [];
  private readonly calmAmplitude: number;
  /** Points of the two teams. */
  teamScore: [number, number] = [0, 0];
  /** Counts matches, so a rematch gets a different sea event. */
  round = 0;
  plan: SeaPlan;
  private startTick = 0;
  private seaAt = -1;
  /** Which gates and drowned walls were in the way at the last look. */
  private standing = '';
  private seaNow: SeaState = CALM;

  constructor(readonly config: GameConfig, public seed: number) {
    this.place = config.map;
    this.calmAmplitude = config.sea.amplitude;
    this.pieces = makePieces(this);
    this.refreshObstacles();
    this.guns = makeGuns(this);
    this.phases = wavePhases(config.sea, seed);
    this.plan = planSea(config.match, seed, 0);
    this.crates = makeCrates(this);
  }

  /** Takes over the waves and the clock of a match that runs on another device. */
  follow(m: { seed: number; mode: MatchMode; round: number; startTick: number; timed: boolean; over: boolean }): void {
    this.phases.splice(0, this.phases.length, ...wavePhases(this.config.sea, m.seed));
    this.seed = m.seed;
    this.mode = m.mode;
    this.round = m.round;
    this.startTick = m.startTick;
    this.timed = m.timed;
    this.over = m.over;
    this.seaAt = -1;
    this.plan = planSea(this.config.match, m.seed, m.round);
  }

  /** What another device needs for `follow`. */
  get clock() {
    const { seed, mode, round, startTick, timed, over } = this;
    return { seed, mode, round, startTick, timed, over };
  }

  /** Seconds since the bay was made. Waves follow this clock. */
  get time(): number {
    return this.tick * STEP;
  }

  /** Seconds since this match started. */
  get matchTime(): number {
    return (this.tick - this.startTick) * STEP;
  }

  get timeLeft(): number {
    return Math.max(0, this.config.match.length - this.matchTime);
  }

  /** Clears the water and starts the clock. */
  startMatch(mode: MatchMode = 'solo'): void {
    this.clear();
    this.mode = mode;
    this.zones = makeZones(this);
    this.timed = true;
    this.round++;
    this.plan = planSea(this.config.match, this.seed, this.round);
  }

  /** Moves to another map or weather. Start a match or clear the water after it. */
  setPlace(map: MapConfig, weather: Weather): void {
    this.place = map;
    this.weather = weather;
    this.config.map = { ...map };
    this.config.sea.amplitude = this.calmAmplitude * (map.waves ?? 1) * (weather === 'storm' ? this.config.match.storm.waves : 1);
  }

  /** Whether something of the dam or the drowned village is in the way at this water level. */
  private stands(o: ObstacleConfig, s: SeaState): boolean {
    if (o.gate) return s.gates < 0.4;
    return o.top === undefined || s.level - o.top < this.config.handling.draft;
  }

  /** Lets boats through open gates, and stops them at roofs that have come up. */
  syncDam(): void {
    if (!this.place.dam) return;
    const s = this.sea(), now = this.place.obstacles.map((o) => (this.stands(o, s) ? 1 : 0)).join('');
    if (now === this.standing) return;
    this.refreshObstacles();
  }

  /** Broken things no longer stop boats and shots. */
  refreshObstacles(): void {
    const sea = this.sea();
    this.standing = this.place.dam ? this.place.obstacles.map((o) => (this.stands(o, sea) ? 1 : 0)).join('') : '';
    this.config.map.obstacles = this.place.obstacles.filter((o) => this.stands(o, sea) && (!o.breaks || this.config.breaks[o.breaks]!.calve || this.pieces.some((p) => p.o === o && (p.state === 'whole' || (p.state === 'fuse' && !this.config.breaks[p.kind]!.hidden)))));
    for (const { o, kind, state } of this.pieces) {
      const size = this.config.breaks[kind]!.wreck;
      if (!size || state !== 'broken') continue;
      const { breaks: _, ...rest } = o;
      this.config.map.obstacles.push(rest.kind === 'box' ? { ...rest, id: `${o.id}-wreck`, hx: rest.hx * size, hz: rest.hz * size, diveUnder: false } : { ...rest, id: `${o.id}-wreck`, r: rest.r * size, diveUnder: false });
    }
    if (this.supply && this.supply.down < 0) this.config.map.obstacles.push(this.supply.block);
  }

  /** Direction of the searchlight. A second beam points the other way. */
  beamAngle(time = this.time): number {
    return wrap(time * this.config.match.storm.beamTurn);
  }

  /** In a night storm the searchlight shows everyone in it, even divers. */
  lit(b: { x: number; z: number }, time = this.time): boolean {
    if (this.weather !== 'storm') return false;
    const { lamp } = this.config.map, { beamWidth, beamReach } = this.config.match.storm;
    const dx = b.x - lamp.x, dz = b.z - lamp.z;
    const off = Math.abs(wrap(Math.atan2(dx, dz) - this.beamAngle(time)));
    return Math.hypot(dx, dz) < beamReach && Math.min(off, Math.PI - off) < beamWidth;
  }

  /** Too far away in the dark. Muzzle flashes give a boat away, and so does the searchlight. */
  dark(from: { x: number; z: number }, b: BoatState, time = this.time): boolean {
    return this.weather === 'storm' && Math.hypot(b.x - from.x, b.z - from.z) > this.config.match.storm.sight && b.reload <= 0 && !this.lit(b, time);
  }

  /** Whether a boat can be hurt by what `id` fires. */
  foe(id: number, b: BoatState): boolean {
    return b.id !== id && this.boats.find((o) => o.id === id)?.team !== b.team;
  }

  /** Boats in order: most sinks, then fewest losses. */
  standings(): BoatState[] {
    return [...this.boats].sort((a, b) => b.sinks - a.sinks || a.deaths - b.deaths || a.id - b.id);
  }

  /** The team in front, or -1 for a draw. In a solo match every boat is its own team. */
  leader(): number {
    if (this.mode === 'solo') {
      const [a, b] = this.standings();
      return !a || (b && a.sinks === b.sinks && a.deaths === b.deaths) ? -1 : a.team;
    }
    const lost = (team: number) => this.boats.reduce((n, b) => n + (b.team === team ? b.deaths : 0), 0);
    const ahead = Math.floor(this.teamScore[0]) - Math.floor(this.teamScore[1]) || lost(1) - lost(0);
    return ahead > 0 ? 0 : ahead < 0 ? 1 : -1;
  }

  /** Tide, whirlpool and giant wave at a moment. */
  sea(time = this.time): SeaState {
    if (!this.timed) return CALM;
    if (time !== this.seaAt) {
      const { match, map } = this.config;
      this.seaAt = time;
      this.seaNow = seaState(match, this.plan, map.whirlpool, map.radius, time - this.startTick * STEP, map.dam);
    }
    return this.seaNow;
  }

  /** Depth of the water, which gets less when the tide falls. */
  depthAt(x: number, z: number, time = this.time): number {
    return waterDepth(this.config.map, x, z) + this.sea(time).level;
  }

  /** Height of the ground or seabed. It never moves. */
  groundAt(x: number, z: number): number {
    return -waterDepth(this.config.map, x, z);
  }

  seaHeightAt(x: number, z: number, time = this.time): number {
    const s = this.sea(time);
    const extra = s.whirl > 0 || s.giant > 0 || s.gates > 0 ? eventHeight(this.config.match, s, x, z, this.config.map.dam) : 0;
    return s.level + waveHeight(this.config.sea, this.phases, waterDepth(this.config.map, x, z) + s.level, x, z, time, extra);
  }

  /** Adds a boat, or puts an existing one back as new. */
  addBoat(id: number, type: BoatType, at = this.config.map.spawn, team = this.boats.find((b) => b.id === id)?.team ?? id): BoatState {
    const { x, z, heading } = at;
    const boat: BoatState = {
      id, team, type, x, y: 0, z, vx: 0, vy: 0, vz: 0, heading, yawRate: 0,
      airborne: false, airTime: 0, waterTime: 0,
      drifting: false, driftDir: 0, driftCharge: 0, boostTime: 0, boostPower: 0,
      divePhase: 'surface', phaseTime: 0, underTime: 0, underDistance: 0, submerge: 0,
      diveCooldown: 0, diveArmed: true, diveHeld: false,
      health: this.config.boats[type].health, sunk: false, respawnIn: 0, safeFor: 0, reload: 0,
      item: null, itemHeld: false, shield: 0, rapid: 0, waved: false, seaGrace: 0, burnGrace: 0, lastHitBy: -1, lastHitAge: 0, ramGrace: 0, sinks: 0, deaths: 0, streak: 0,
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

  /** Clears the water for a new fight without a timer. */
  clear(): void {
    this.timed = this.over = false;
    this.mode = 'solo';
    this.zones = [];
    this.teamScore = [0, 0];
    this.pieces = makePieces(this);
    this.fires = [];
    this.slicks = [];
    this.swells = [];
    this.supply = null;
    this.guns = makeGuns(this);
    this.route = this.config.map.route ? smoothRoute(this.config.map.route) : [];
    this.startTick = this.tick;
    this.seaAt = -1;
    if (this.pieces.length || this.place.dam) this.refreshObstacles();
    this.harpoons = [];
    this.tethers = [];
    this.strikes = [];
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
    const { boats, dive, handling } = this.config;
    this.tick++;
    if (this.timed) this.stepClock(events);
    this.syncDam();

    for (const b of [...this.boats]) {
      if (b.sunk) {
        b.respawnIn -= STEP;
        if (b.respawnIn <= 1e-6) this.respawn(b, events);
        continue;
      }
      const input = this.over ? IDLE_INPUT : inputs.get(b.id) ?? IDLE_INPUT;
      const stats = boats[b.type];
      const wasUnder = isUnder(b);

      stepDive(b, input, dive, stats.maxDiveTime, this.depthAt(b.x, b.z), STEP, events);
      stepDriving(b, input, stats, handling, dive, this.sampleSea(b.x, b.z), STEP, events);
      if (this.timed) this.stepSea(b, events);
      b.x += b.vx * STEP;
      b.z += b.vz * STEP;
      if (isUnder(b)) b.underDistance += Math.hypot(b.vx, b.vz) * STEP;
      crush(this, b, events);
      if (b.sunk) continue;
      stepCollisions(b, this.config.map, handling, STEP, events, this.sea().level);
      if (this.overDam(b.z)) { this.sweep(b, events); continue; }

      if (wasUnder && !isUnder(b)) {
        launch(b, dive.breachSpeed, events);
        surfaceStrike(this, b, events);
      }
      stepHeight(b, this.rideHeight(b), handling, STEP, events);
      stepWeapons(this, b, input, STEP, events);
    }
    stepItems(this, STEP, events);
    stepRams(this, events);
    stepProjectiles(this, STEP, events);
    stepScenery(this, STEP, events);
    if (!this.over) { stepGuns(this, STEP, events); stepSupply(this, STEP, events); }
    stepCrates(this, STEP, events);
    if (!this.over) stepZones(this, STEP, events);
    return events;
  }

  /** Announces what the clock brings, and ends the match. */
  private stepClock(events: GameEvent[]): void {
    const { event, tide, rush, length } = this.config.match;
    const now = this.matchTime, { kind, angle } = this.plan;
    const { whirlpool: at } = this.config.map;
    const passes = (t: number) => now >= t - 1e-6 && now - STEP < t - 1e-6;
    const world = { boat: -1, x: at.x, z: at.z };
    const { dam } = this.config.map;
    if (dam) {
      const gate = { boat: -1, x: 0, z: dam.z };
      for (const [from, to] of dam.opens) {
        if (passes(from - dam.warn)) events.push({ ...gate, type: 'seaWarning', kind: 'gates', angle: 0 });
        if (passes(from)) events.push({ ...gate, type: 'seaStart', kind: 'gates' });
        if (passes(to)) events.push({ ...gate, type: 'seaEnd', kind: 'gates' });
      }
    } else {
    if (passes(event.warnAt)) events.push({ ...world, type: 'seaWarning', kind, angle });
    if (passes(event.from)) {
      for (const b of this.boats) b.waved = false;
      events.push({ ...world, type: 'seaStart', kind });
    }
    if (passes(event.to)) events.push({ ...world, type: 'seaEnd', kind });
    if (passes(tide.from)) events.push({ ...world, type: 'tideFalling' });
    }
    if (passes(rush.at)) events.push({ ...world, type: 'rush' });
    if (!this.over && passes(length)) {
      this.over = true;
      events.push({ ...world, type: 'matchEnd' });
    }
  }

  /** Past the wall there is only air. */
  overDam(z: number): boolean {
    const { dam } = this.config.map;
    return !!dam && z > dam.z + 4.5;
  }

  /** Nothing protects from the fall. Whoever hit the boat last gets the sink. */
  private sweep(b: BoatState, events: GameEvent[]): void {
    b.safeFor = b.shield = 0;
    hurt(this, b, 1000, -1, 'dam', events);
  }

  /** What the whirlpool, the giant wave and the open gates do to a boat. */
  private stepSea(b: BoatState, events: GameEvent[]): void {
    const s = this.sea(), { whirlpool: w, wave } = this.config.match;
    b.seaGrace = Math.max(0, b.seaGrace - STEP);
    const { dam } = this.config.map;
    if (dam && s.gates > 0 && !b.airborne) {
      const dx = nearestGate(dam, b.x) - b.x, dz = dam.z + 8 - b.z, d = Math.max(1, Math.hypot(dx, dz));
      if (d < dam.reach) {
        const pull = dam.pull * s.gates * (1 - d / dam.reach) ** 1.6 * (b.boostTime > 0 ? dam.boostGrip : 1);
        b.vx += (dx / d) * pull * STEP;
        b.vz += (dz / d) * pull * STEP;
      }
    }
    if (s.whirl > 0) {
      const dx = s.whirlX - b.x, dz = s.whirlZ - b.z, d = Math.max(0.5, Math.hypot(dx, dz));
      if (d < w.radius && !b.airborne) {
        const near = (1 - d / w.radius) ** 0.7 * s.whirl * (b.boostTime > 0 ? w.boostGrip : 1);
        // Round and round, and slowly in. Going with the turn makes a boat faster.
        const pull = d > 2 ? w.pull * near : 0;
        b.vx += ((dx / d) * pull + (dz / d) * w.swirl * near) * STEP;
        b.vz += ((dz / d) * pull - (dx / d) * w.swirl * near) * STEP;
        if (d < w.core && s.whirl > 0.5 && b.seaGrace <= 0) {
          b.seaGrace = w.every;
          hurt(this, b, w.damage, -1, 'whirlpool', events);
        }
      }
    }
    if (s.giant > 0.5 && !b.waved && !isUnder(b)) {
      const ahead = b.x * s.dirX + b.z * s.dirZ - s.front;
      if (ahead < -wave.length || ahead > wave.length * 0.9 || bandAt(this.config.match, s, b.x, b.z) < 0.4 || this.depthAt(b.x, b.z) < 2) return;
      b.waved = true;
      const lined = Math.abs(Math.sin(b.heading) * s.dirX + Math.cos(b.heading) * s.dirZ);
      if (lined >= wave.face || b.airborne) return;
      shove(b, b.x - s.dirX, b.z - s.dirZ, wave.shove, wave.lift, this.config.boats[b.type].mass, events);
      events.push({ boat: b.id, x: b.x, z: b.z, type: 'thrown' });
      hurt(this, b, wave.damage, -1, 'wave', events);
    }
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
