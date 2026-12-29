export type BoatType = 'light' | 'balanced' | 'heavy';

export interface BoatStats {
  health: number;
  /** Heavier boats are pushed around less. */
  mass: number;
  topSpeed: number;
  accel: number;
  turnRate: number;
  ramDamage: number;
  maxDiveTime: number;
}

export interface DiveConfig {
  /** Seconds to go under. The boat can still be hit during this. */
  sinkTime: number;
  /** Seconds after surfacing before the next dive. */
  cooldown: number;
  /** Underwater speed as a share of normal top speed. */
  speedFactor: number;
  /** Seconds of bubbles that enemies can see after going under. */
  bubbleTime: number;
  /** Seconds of foam ring before the boat surfaces. Counts towards the dive time. */
  foamWarningTime: number;
  /** Water depth needed to start or continue a dive. */
  minDepth: number;
  /** Below this depth the boat pops up at once. */
  forceUpDepth: number;
  /** Upward speed when leaping out of the water. */
  breachSpeed: number;
}

export interface HandlingConfig {
  reverseSpeed: number;
  brake: number;
  coastDrag: number;
  overspeedDrag: number;
  grip: number;
  gripTransfer: number;
  yawResponse: number;
  airControl: number;
  driftMinSpeed: number;
  driftGrip: number;
  driftTurn: number;
  driftSmallCharge: number;
  driftLargeCharge: number;
  boostSmall: number;
  boostLarge: number;
  boostTime: number;
  boostAccel: number;
  waveRide: number;
  waveClimb: number;
  gravity: number;
  launchMinSpeed: number;
  launchMinRise: number;
  launchPop: number;
  /** Fastest rise off any wave. */
  launchMax: number;
  /** Seconds on the water needed between launches. */
  launchRest: number;
  /** The hull rides the average sea height over this distance to bow and stern. */
  hullReach: number;
  bounce: number;
  hullRadius: number;
  hullOffset: number;
  draft: number;
  /** Below this share of health a boat steers and runs worse, down to these losses at zero. */
  damage: { from: number; turn: number; speed: number };
}

export interface WaveConfig {
  /** Travel direction in degrees. 0 is +z, 90 is +x. */
  angle: number;
  length: number;
  height: number;
  speed: number;
}

export interface SeaConfig {
  amplitude: number;
  crestSharpness: number;
  /** Waves reach full height at this depth and flatten towards the shore. */
  shoalDepth: number;
  shoalMin: number;
  waves: WaveConfig[];
}

export interface IslandConfig {
  id: string;
  x: number;
  z: number;
  rx: number;
  rz: number;
  rot: number;
  wobble: number;
  /** Width of the sloping shallows around the shore. */
  shelf: number;
  /** Height of the top. Negative values make an underwater sandbar. */
  top: number;
}

/** `breaks` names the rules in breaks.json for something that can be destroyed. */
export type ObstacleConfig = { id: string; x: number; z: number; diveUnder: boolean; shotsPass?: boolean; breaks?: string; /** The way ice falls from it, as a heading. Without this it falls towards whatever hit it. */ face?: number; /** Stands in the way only while the gates of the dam are closed. */ gate?: boolean; /** Height of something drowned. It is in the way once the water has dropped to it. */ top?: number } & (
  | { kind: 'circle'; r: number }
  | { kind: 'box'; hx: number; hz: number; rot: number }
);

export interface BreakConfig {
  health: number;
  /** Tall things: the cannon aims up at them and reaches this far. Without this a shell drops at its normal range. */
  aimed?: number;
  /** Speed at which a boat goes straight through it, and what is left of that speed. */
  ram?: number;
  slow?: number;
  /** Damage to the hull that goes through it, divided by the mass of the boat. */
  cost?: number;
  /** Seconds of alarm before it blows up. */
  fuse?: number;
  blast?: { radius: number; damage: number; shove: number; lift: number };
  /** Burning oil left on the water. */
  fire?: { radius: number; time: number };
  /** After the first hit it loses oil, which drifts towards the next thing that can blow up. */
  leaks?: boolean;
  /** What stays in the way for the rest of the match, as a share of its size. */
  wreck?: number;
  /** Legs under a deck, which shots and torpedoes can hit. */
  legs?: { every: number; inset: number; radius: number };
  /** Damage to everyone below when it comes down, divers too. */
  fall?: number;
  /** It stays where it is, but a block falls off it and lands `reach` metres from its edge. A wave runs out from there. */
  calve?: { reach: number; radius: number; wave: { radius: number; speed: number; shove: number; lift: number } };
  /** Never breaks. Instead it loses one hidden piece of this kind each time its health runs out. */
  sheds?: string;
  /** Not in the water until something sheds it. Then it floats for `life` seconds. */
  hidden?: boolean;
  life?: number;
  /** Seconds until it is back. Without this it stays broken for the match. */
  returnAfter?: number;
}

export type ItemType = 'torpedo' | 'mines' | 'harpoon' | 'shield' | 'shockwave' | 'mortar' | RareItem;
/** Only the supply ship carries these. */
export type RareItem = 'salvo' | 'barrage' | 'rapid';

export interface CombatConfig {
  cannon: {
    damage: number; reload: number; range: number; speed: number; gravity: number;
    muzzleForward: number; muzzleUp: number; hitRadius: number;
    /** Degrees either side of the bow in which a target is picked, and how far a shot may bend to it. */
    assistAngle: number; assistTurn: number;
  };
  ram: { minSpeed: number; fullSpeed: number; minDamage: number; maxDamage: number; returned: number; bounce: number; grace: number };
  /** Coming up under an enemy. */
  surfacing: { damage: number; reach: number; shove: number; lift: number };
  torpedo: { damage: number; speed: number; range: number; hitRadius: number; minDepth: number; jumpHeight: number; shove: number; lift: number };
  mines: {
    damage: number; count: number; behind: number; spacing: number; armTime: number; life: number;
    trigger: number; blast: number; shotRadius: number; jumpHeight: number; shove: number; lift: number;
  };
  /** Hooks an enemy and pulls it in. `hold` is how long the rope lasts, `release` the distance where it lets go. */
  harpoon: { damage: number; range: number; speed: number; hitRadius: number; aimAngle: number; pull: number; topPull: number; hold: number; release: number };
  shield: { time: number };
  shockwave: { damage: number; radius: number; shove: number; lift: number };
  /** Lands after `delay` seconds. With nobody in front it lands `blind` metres ahead. */
  mortar: { damage: number; radius: number; delay: number; range: number; blind: number; aimAngle: number; shove: number; lift: number };
  /** Torpedoes in a fan, `spread` degrees apart. */
  salvo: { count: number; spread: number };
  /** Rockets that land one after another around the target. */
  barrage: { count: number; scatter: number; every: number; delay: number; damage: number; radius: number };
  /** The cannon fires very fast for a while. */
  rapid: { time: number; reload: number; damage: number };
  crates: { returnTime: number; reach: number; items: ItemType[] };
  respawn: { delay: number; protection: number };
  /** Seconds in which the last attacker still gets the sink. */
  creditTime: number;
}

/** Everyone alone, two teams that count sinks, or two teams that hold zones. */
export type MatchMode = 'solo' | 'teams' | 'zones';

export type SeaEventKind = 'whirlpool' | 'wave' | 'gates';

/** Everything that depends on the match clock. Times are seconds from the start. */
export interface MatchConfig {
  length: number;
  tide: { from: number; to: number; drop: number };
  event: { warnAt: number; from: number; to: number; kinds: SeaEventKind[] };
  whirlpool: {
    radius: number; core: number; pull: number; swirl: number; dip: number; ramp: number;
    /** Damage every so many seconds in the core. */
    damage: number; every: number;
    /** How much of the pull is left while boosting. */
    boostGrip: number;
  };
  wave: {
    height: number; length: number; band: number; shove: number; lift: number; damage: number;
    /** How well a boat must line up with the wave to ride it. 1 is straight at it or away from it. */
    face: number;
  };
  rush: { at: number; crateFactor: number };
  /** Seconds for one boat to take a zone, how much each extra boat helps, and seconds per point for a held zone. */
  zones: { captureTime: number; helper: number; pointEvery: number };
  /** The supply ship: when it comes, metres per second, and crates it loses on the way down. */
  supply: { times: number[]; speed: number; health: number; crates: number; stay: number; sinkTime: number; rare: RareItem[]; hull: { hx: number; hz: number } };
  /** Fort guns: seconds to take them and seconds of command. Their shells land after `delay`. */
  guns: { captureTime: number; time: number; rest: number; reload: number; delay: number; sight: number; aimAngle: number; blind: number; range: number; damage: number; radius: number };
  /** Night storm: wave height, how far boats are seen, and the searchlight that shows even divers (radians, metres). */
  storm: { waves: number; sight: number; beamTurn: number; beamWidth: number; beamReach: number };
}

/** The sea at one moment, beyond the normal waves. */
export interface SeaState {
  level: number;
  /** Strength of the whirlpool, 0 to 1. */
  whirl: number;
  whirlX: number;
  whirlZ: number;
  /** Strength of the giant wave, 0 to 1. Its crest is `front` metres along the direction it travels. */
  giant: number;
  dirX: number;
  dirZ: number;
  front: number;
  offset: number;
  /** 1 from the warning until the event is over. */
  marked: number;
  /** How far the gates of the dam are open, 0 to 1. */
  gates: number;
}

export type Weather = 'day' | 'storm';

export interface MapConfig {
  id: string;
  name: string;
  radius: number;
  boundaryPush: number;
  deepDepth: number;
  spawn: { x: number; z: number; heading: number };
  /** The searchlight that turns over the bay in a night storm. */
  lamp: { x: number; z: number; height: number };
  /** Where the whirlpool opens. */
  whirlpool: { x: number; z: number };
  /** Places to come back after sinking. Empty means `spawn`. */
  spawns: { x: number; z: number }[];
  crates: { x: number; z: number }[];
  zones: { id: string; name: string; x: number; z: number; radius: number }[];
  /** The way of the supply ship, from one edge to the other. */
  route?: [number, number][];
  /** Guns on land, and the place on the water where a boat takes command of them. */
  guns?: { name: string; x: number; z: number; radius: number; barrels: { x: number; z: number }[] };
  islands: IslandConfig[];
  obstacles: ObstacleConfig[];
  /** How high the waves are here. 1 when left out. */
  waves?: number;
  /**
   * A lake instead of open sea. `shore` lists how wide it is on both sides of its middle line, from south to north,
   * and `bend` how far that line swings. The land around it climbs by `rise` for each metre.
   */
  basin?: { shore: [number, number][]; bend: number; shelf: number; rise: number };
  dam?: DamConfig;
}

/** A wall across the lake at `z`. Its gates open now and then, the water runs out, and boats go with it. */
export interface DamConfig {
  z: number;
  /** Half the width of a gate, and where they are. */
  half: number;
  gates: number[];
  /** When they open and close, in seconds of the match, how long before that sirens sound, and how long opening takes. */
  opens: [number, number][];
  warn: number;
  ramp: number;
  /** How far the lake drops each time. */
  drops: number[];
  /** How far away the current is felt, how strong it is at the gate, and how much is left while boosting. */
  reach: number;
  pull: number;
  boostGrip: number;
  /** How far the surface sinks at the gate. */
  dip: number;
}

export interface GameConfig {
  boats: Record<BoatType, BoatStats>;
  dive: DiveConfig;
  handling: HandlingConfig;
  sea: SeaConfig;
  combat: CombatConfig;
  match: MatchConfig;
  breaks: Record<string, BreakConfig>;
  /**
   * Burning oil hurts this much, every so many seconds. A patch burns for `burn` seconds, lights the next one
   * after `catchAfter`, and takes `heat` health a second off barges and rigs beside it.
   */
  fire: {
    damage: number; every: number; burn: number; catchAfter: number; heat: number;
    /** Shells this low over oil light it, but not this close to the boat that fired. */
    shotHeight: number; shotFrom: number;
    /** How far a barge's oil finds the next target, how far it drifts without one, and the patches it is made of. */
    leak: { reach: number; drift: number; speed: number; spacing: number; radius: number; life: number; wobble: number };
  };
  map: MapConfig;
}

/** The only thing a controller (keyboard, bot, online player) may send. */
export interface BoatInput {
  /** -1 left, 1 right. */
  steer: number;
  /** -1 brake or reverse, 1 full ahead. */
  throttle: number;
  drift: boolean;
  dive: boolean;
  /** Hold to keep firing. */
  fire: boolean;
  item: boolean;
}

export const IDLE_INPUT: Readonly<BoatInput> = { steer: 0, throttle: 0, drift: false, dive: false, fire: false, item: false };

export type DivePhase = 'surface' | 'sinking' | 'under' | 'surfacing';

/** Flat on purpose, so a snapshot is a shallow copy. Heading 0 faces +z. */
export interface BoatState {
  id: number;
  /** Boats of one team cannot hurt each other. In a solo match everyone has their own. */
  team: number;
  type: BoatType;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  heading: number;
  yawRate: number;
  airborne: boolean;
  airTime: number;
  /** Seconds since the last landing. */
  waterTime: number;

  drifting: boolean;
  driftDir: number;
  driftCharge: number;
  boostTime: number;
  boostPower: number;

  divePhase: DivePhase;
  /** Seconds in the current dive phase. */
  phaseTime: number;
  /** Seconds underwater, including the foam warning. */
  underTime: number;
  underDistance: number;
  /** 0 on the surface, 1 fully under. */
  submerge: number;
  diveCooldown: number;
  /** False until the dive key is released, so holding it cannot start a second dive. */
  diveArmed: boolean;
  diveHeld: boolean;

  health: number;
  sunk: boolean;
  /** Seconds until a sunk boat comes back. */
  respawnIn: number;
  /** Seconds of protection left after coming back. */
  safeFor: number;
  reload: number;
  item: ItemType | null;
  itemHeld: boolean;
  /** Seconds of shield left. */
  shield: number;
  /** Seconds of rapid fire left. */
  rapid: number;
  /** The giant wave has already met this boat. */
  waved: boolean;
  /** Seconds until the whirlpool can hurt again. */
  seaGrace: number;
  /** Seconds until burning oil can hurt again. */
  burnGrace: number;
  /** The last enemy that did damage, or -1, and how long ago. */
  lastHitBy: number;
  lastHitAge: number;
  /** Seconds until ramming can hurt this boat again. */
  ramGrace: number;
  sinks: number;
  deaths: number;
  /** Sinks since this boat was last sunk. */
  streak: number;
}

export interface Shot { id: number; by: number; x: number; y: number; z: number; vx: number; vy: number; vz: number; left: number; damage: number; /** It has set oil on fire. */ lit?: boolean }
export interface Torpedo { id: number; by: number; x: number; z: number; heading: number; left: number }
export interface Mine { id: number; by: number; x: number; z: number; age: number }
export interface Harpoon { id: number; by: number; x: number; y: number; z: number; heading: number; left: number }
/** A rope between two boats. */
export interface Tether { by: number; to: number; left: number }
/** A mortar shell, fort shell or rocket on its way down. */
export interface Strike { id: number; by: number; x: number; z: number; left: number; delay: number; radius: number; damage: number; cause: 'mortar' | 'gun' | 'rocket'; /** Where it was fired. */ fromX: number; fromZ: number }
export interface Crate { id: number; x: number; z: number; item: ItemType; /** Seconds until it returns. 0 when it is there. */ returnsIn: number; taken: number; /** Seconds until a rare crate goes under. Only crates of the supply ship have this. */ left?: number }

/** What did the damage. */
export type Cause = 'cannon' | 'ram' | 'surfacing' | 'torpedo' | 'mine' | 'harpoon' | 'shockwave' | 'mortar' | 'whirlpool' | 'wave' | 'blast' | 'fire' | 'gun' | 'rocket' | 'wreck' | 'ice' | 'icefall' | 'dam';

export type SurfaceReason = 'released' | 'timeUp' | 'shallow' | 'shockwave';
export type DiveDeniedReason = 'cooldown' | 'shallow' | 'airborne';

export type GameEvent = { boat: number; x: number; z: number } & (
  | { type: 'launch'; rise: number }
  | { type: 'land'; impact: number }
  | { type: 'bump'; impact: number }
  | { type: 'driftStart' }
  | { type: 'driftLevel'; level: 1 | 2 }
  | { type: 'boost'; level: 1 | 2 }
  | { type: 'diveStart' }
  | { type: 'diveUnder' }
  | { type: 'foamWarning'; reason: SurfaceReason }
  | { type: 'surfaced'; time: number; distance: number }
  | { type: 'diveDenied'; reason: DiveDeniedReason }
  // Combat. `boat` is the boat it happened to, or the one that did it for shots and items.
  | { type: 'fire'; y: number; heading: number }
  | { type: 'shotSplash' }
  | { type: 'shotBlocked'; y: number }
  | { type: 'hit'; by: number; amount: number; cause: Cause; y: number }
  | { type: 'protected'; y: number }
  | { type: 'ram'; other: number; impact: number }
  | { type: 'sink'; by: number; cause: Cause }
  /** `boat` has sunk `count` enemies in a row. */
  | { type: 'streak'; count: number }
  | { type: 'streakEnd'; by: number; count: number }
  | { type: 'respawn' }
  | { type: 'pickup'; item: ItemType }
  | { type: 'crateBack'; crate: number }
  | { type: 'torpedoFire'; heading: number }
  | { type: 'mineDrop' }
  | { type: 'explode'; kind: 'torpedo' | 'mine' | 'mortar'; small?: boolean }
  | { type: 'harpoonFire'; heading: number }
  | { type: 'harpoonHit'; by: number }
  | { type: 'harpoonSnap'; by: number }
  | { type: 'shieldUp' }
  | { type: 'shockwave' }
  | { type: 'mortarFire'; toX: number; toZ: number }
  | { type: 'thrown' }
  // Scenery. `boat` broke it.
  | { type: 'fuse'; piece: string; kind: string }
  | { type: 'crash'; piece: string }
  | { type: 'break'; piece: string; kind: string }
  | { type: 'mend'; piece: string }
  | { type: 'leak'; piece: string }
  /** Oil on the water starts to burn. */
  | { type: 'ignite' }
  // Fort guns and the supply ship. `boat` took them, fired them or sank it.
  | { type: 'gunsTaken' }
  | { type: 'gunsLost' }
  | { type: 'gunFire'; barrel: number; toX: number; toZ: number }
  | { type: 'supplyComes' }
  | { type: 'supplyDrop'; item: ItemType }
  | { type: 'supplySunk' }
  | { type: 'rapid' }
  | { type: 'barrage'; toX: number; toZ: number }
  // The match itself. `boat` is -1.
  | { type: 'seaWarning'; kind: SeaEventKind; angle: number }
  | { type: 'seaStart'; kind: SeaEventKind }
  | { type: 'seaEnd'; kind: SeaEventKind }
  | { type: 'tideFalling' }
  | { type: 'rush' }
  | { type: 'zoneTaken'; zone: string; team: number }
  | { type: 'zoneLost'; zone: string; team: number }
  | { type: 'matchEnd' }
);
