import { isUnder, showsBubbles } from '../core/dive';
import type { Fire } from '../core/scenery';
import { clamp } from '../core/math';
import type { BoatInput, BoatState, BoatType, Crate, GameEvent, Harpoon, MatchMode, Mine, Shot, Strike, Tether, Torpedo, Weather } from '../core/types';
import type { World } from '../core/world';
import { loadGameConfig, MAPS, type MapId } from '../data';

/** Everything two devices say to each other. */

export interface Member { id: number; name: string; boat: BoatType; team: number; /** Paint, flag and wake, as in data/looks.ts. */ look: string }
export interface Rules { map: MapId; weather: Weather; mode: MatchMode; bots: boolean }
export type Clock = World['clock'];

type Value = number | string | null;
type Row = Value[];
export interface PieceNews { at: number; state: 'whole' | 'fuse' | 'broken'; health: number; left: number; by: number; x: number; z: number; spent: boolean }
/** Things that change now and then. Only what changed is sent. */
export interface Lists { mines?: Mine[]; crates?: Crate[]; fires?: Fire[]; /** Number, place and size of each patch of oil. */ oil?: number[][]; pieces?: PieceNews[] }

export type ToGuest =
  /** The first word of a server: the code of the room, or null when there is no such room or no place for one more. */
  | { k: 'room'; code: string | null }
  /** `lead` is who chooses the match and starts it. */
  | { k: 'lobby'; you: number; lead: number; members: Member[]; rules: Rules; playing: boolean }
  | { k: 'news'; text: string }
  | { k: 'start'; you: number; rules: Rules; clock: Clock }
  | { k: 'snap'; n: number; t: number; a: number; o: Row; b: Row[]; s: Row[]; w: Row[]; h: Row[]; r: Row[]; e: Row[]; u: Row | 0; g: Row | 0; z: Row[]; p: [number, number] }
  | { k: 'lists'; t: number; l: Lists }
  | { k: 'events'; t: number; e: GameEvent[] }
  | { k: 'pong'; at: number }
  | { k: 'no'; why: 'full' | 'version' }
  | { k: 'bye'; why?: 'idle' | 'restart' };
/** Inputs `n - i.length + 1` to `n`. The last few are repeated, so one lost message does no harm. */
export type ToHost =
  | { k: 'hello'; name: string; boat: BoatType; look: string; token: string; version: string }
  | { k: 'boat'; boat: BoatType }
  | { k: 'team'; team: number; id?: number }
  | { k: 'rules'; rules: Rules }
  | { k: 'go'; to: 'match' | 'lobby' }
  | { k: 'input'; n: number; i: number[][] }
  | { k: 'ping'; at: number }
  | { k: 'bye' };

/** Changes with every change to the numbers or messages, so an old page is told to reload. */
export function versionOf(): string {
  const text = `5${JSON.stringify(loadGameConfig())}${BOAT_KEYS.join()}`;
  let h = 7;
  for (let i = 0; i < text.length; i++) h = (Math.imul(h, 31) + text.charCodeAt(i)) | 0;
  return String(h >>> 0);
}

const NO_BOAT: BoatState = {
  id: 0, team: 0, type: 'balanced', x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, heading: 0, yawRate: 0, airborne: false, airTime: 0, waterTime: 0,
  drifting: false, driftDir: 0, driftCharge: 0, boostTime: 0, boostPower: 0, divePhase: 'surface', phaseTime: 0, underTime: 0, underDistance: 0, submerge: 0,
  diveCooldown: 0, diveArmed: true, diveHeld: false, health: 0, sunk: false, respawnIn: 0, safeFor: 0, reload: 0, item: null, itemHeld: false, shield: 0, rapid: 0,
  waved: false, seaGrace: 0, burnGrace: 0, lastHitBy: -1, lastHitAge: 0, ramGrace: 0, sinks: 0, deaths: 0, streak: 0,
};
export const BOAT_KEYS = Object.keys(NO_BOAT) as (keyof BoatState)[];
/** What can be seen of somebody else's boat. */
const SEEN_KEYS: (keyof BoatState)[] = ['id', 'team', 'type', 'x', 'y', 'z', 'vx', 'vy', 'vz', 'heading', 'yawRate', 'airborne', 'drifting', 'driftDir', 'driftCharge', 'boostTime', 'boostPower', 'divePhase', 'phaseTime', 'underTime', 'submerge', 'health', 'sunk', 'respawnIn', 'safeFor', 'reload', 'shield', 'rapid', 'sinks', 'deaths', 'streak'];
const SHOT: Shot = { id: 0, by: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, left: 0, damage: 0 };
const TORPEDO: Torpedo = { id: 0, by: 0, x: 0, z: 0, heading: 0, left: 0 };
const HARPOON: Harpoon = { id: 0, by: 0, x: 0, y: 0, z: 0, heading: 0, left: 0 };
const STRIKE: Strike = { id: 0, by: 0, x: 0, z: 0, left: 0, delay: 0, radius: 0, damage: 0, cause: 'mortar', fromX: 0, fromZ: 0 };
const TETHER: Tether = { by: 0, to: 0, left: 0 };
export interface Ship { x: number; z: number; heading: number; health: number; dropped: number; down: number }
const SHIP: Ship = { x: 0, z: 0, heading: 0, health: 0, dropped: 0, down: -1 };
export interface Post { owner: number; left: number; by: number; hold: number; rest: number }
const POST: Post = { owner: -1, left: 0, by: -1, hold: 0, rest: 0 };
export interface Hold { hold: number; owner: number; contested: boolean }
const HOLD: Hold = { hold: 0, owner: -1, contested: false };

const pack = <T extends object>(o: T, like: T, fine = 1e3, keys = Object.keys(like) as (keyof T)[]): Row =>
  keys.map((key) => { const v = o[key] as unknown; return typeof v === 'number' ? Math.round(v * fine) / fine : typeof v === 'boolean' ? Number(v) : (v as Value); });
const unpack = <T extends object>(row: Row, like: T, keys = Object.keys(like) as (keyof T)[]): T => {
  const o = { ...like };
  keys.forEach((key, i) => { o[key] = (typeof like[key] === 'boolean' ? row[i] === 1 : row[i] ?? null) as T[keyof T]; });
  return o;
};

/** One moment of the match, as the host knows it. */
export interface Snap { n: number; tick: number; ack: number; boats: BoatState[]; shots: Shot[]; torpedoes: Torpedo[]; harpoons: Harpoon[]; strikes: Strike[]; tethers: Tether[]; ship: Ship | null; post: Post | null; holds: Hold[]; score: [number, number] }

/** Where each boat was last seen. */
export type Sightings = Map<number, Pick<BoatState, 'x' | 'y' | 'z' | 'heading'>>;

/**
 * Makes the message for one guest after the other. Most of it is the same for all. Enemies of a
 * diver without bubbles only get told where it was last seen, so no trick can show where it is.
 */
export function snapFor(w: World, n: number, seen: Sightings = new Map()): (id: number, ack: number) => ToGuest {
  const boats = w.boats.map((b) => {
    const row = pack(b, NO_BOAT, 100, SEEN_KEYS), last = seen.get(b.id);
    const hidden = !b.sunk && isUnder(b) && b.divePhase !== 'surfacing' && !showsBubbles(b, w.config.dive) && !w.lit(b, w.time);
    if (hidden && last) return { b, row, veiled: pack({ ...b, ...last, vx: 0, vy: 0, vz: 0, yawRate: 0 }, NO_BOAT, 100, SEEN_KEYS) };
    seen.set(b.id, { x: b.x, y: b.y, z: b.z, heading: b.heading });
    return { b, row, veiled: row };
  });
  const same = {
    s: w.shots.map((s) => pack(s, SHOT, 100)), w: w.torpedoes.map((s) => pack(s, TORPEDO)), h: w.harpoons.map((s) => pack(s, HARPOON)), r: w.strikes.map((s) => pack(s, STRIKE, 100)), e: w.tethers.map((s) => pack(s, TETHER, 100)),
    u: w.supply ? pack<Ship>(w.supply, SHIP, 100) : 0 as const, g: w.guns ? pack<Post>(w.guns, POST, 100) : 0 as const, z: w.zones.map((z) => pack<Hold>(z, HOLD, 100)), p: w.teamScore.map((v) => Math.floor(v)) as [number, number],
  };
  return (id, ack) => ({ k: 'snap', n, t: w.tick, a: ack, o: pack(w.boats.find((b) => b.id === id)!, NO_BOAT, 1e4), b: boats.filter((o) => o.b.id !== id).map((o) => (w.foe(id, o.b) ? o.veiled : o.row)), ...same });
}

export const openSnap = (m: Extract<ToGuest, { k: 'snap' }>): Snap => ({
  n: m.n, tick: m.t, ack: m.a, boats: [unpack(m.o, NO_BOAT), ...m.b.map((b) => unpack(b, NO_BOAT, SEEN_KEYS))],
  shots: m.s.map((s) => unpack(s, SHOT)), torpedoes: m.w.map((s) => unpack(s, TORPEDO)), harpoons: m.h.map((s) => unpack(s, HARPOON)), strikes: m.r.map((s) => unpack(s, STRIKE)), tethers: m.e.map((s) => unpack(s, TETHER)),
  ship: m.u ? unpack(m.u, SHIP) : null, post: m.g ? unpack(m.g, POST) : null, holds: m.z.map((z) => unpack(z, HOLD)), score: m.p,
});

const round = (v: number) => (Number.isFinite(v) ? Math.round(v * 100) / 100 : 9999);
/** Events with short numbers. */
export const shortEvents = (list: GameEvent[]) => list.map((e) => Object.fromEntries(Object.entries(e).map(([k, v]) => [k, typeof v === 'number' ? round(v) : v])) as unknown as GameEvent);

/** Remembers what was sent, and finds what is new. */
export class ListBook {
  private readonly last: Partial<Record<keyof Lists, string>> = {};

  static read(w: World): Required<Lists> {
    return {
      mines: w.mines.map((m) => ({ ...m, x: round(m.x), z: round(m.z), age: round(m.age) })),
      crates: w.crates.map((c) => ({ ...c, x: round(c.x), z: round(c.z), returnsIn: c.returnsIn > 0 ? 1 : 0, ...(c.left === undefined ? {} : { left: round(c.left) }) })),
      fires: w.fires.map((f) => ({ ...f, x: round(f.x), z: round(f.z), left: round(f.left) })),
      oil: w.slicks.map((s) => [s.id, round(s.x), round(s.z), s.radius]),
      pieces: w.pieces.flatMap((p, at) => (p.state === 'whole' && !p.spent && p.health === w.config.breaks[p.kind]!.health ? [] : [{ at, state: p.state, health: round(p.health), left: round(p.left), by: p.by, x: round(p.atX), z: round(p.atZ), spent: p.spent }])),
    };
  }

  changes(w: World): Lists | null {
    const now = ListBook.read(w), out: Lists = {};
    for (const key of Object.keys(now) as (keyof Lists)[]) {
      // Time that runs down is worked out by every device itself.
      const text = JSON.stringify(now[key], (k, v: unknown) => (k === 'left' || k === 'age' ? undefined : v));
      if (this.last[key] === text) continue;
      this.last[key] = text;
      Object.assign(out, { [key]: now[key] });
    }
    return Object.keys(out).length ? out : null;
  }
}

export function packInput(i: BoatInput): number[] {
  const short = (v: number) => Math.round(v * 100) / 100;
  return [short(i.steer), short(i.throttle), Number(i.drift) | (Number(i.dive) << 1) | (Number(i.fire) << 2) | (Number(i.item) << 3)];
}

/** Other devices can send anything, so nothing outside the allowed range gets through. */
export function openInput(list: unknown): BoatInput {
  const [a, b, c] = Array.isArray(list) ? list.map((v) => (Number.isFinite(v) ? (v as number) : 0)) : [];
  const bits = c ?? 0;
  return { steer: clamp(a ?? 0, -1, 1), throttle: clamp(b ?? 0, -1, 1), drift: !!(bits & 1), dive: !!(bits & 2), fire: !!(bits & 4), item: !!(bits & 8) };
}

/** Rules from another device. Anything unknown stays as it was. */
export function cleanRules(raw: unknown, old: Rules): Rules {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<Rules>;
  return {
    map: Object.hasOwn(MAPS, String(r.map)) ? r.map! : old.map,
    weather: r.weather === 'day' || r.weather === 'storm' ? r.weather : old.weather,
    mode: r.mode === 'solo' || r.mode === 'teams' || r.mode === 'zones' ? r.mode : old.mode,
    bots: typeof r.bots === 'boolean' ? r.bots : old.bots,
  };
}

/** A name somebody typed: one short line. */
export const cleanName = (text: unknown, id = 0) => (typeof text === 'string' ? text.replace(/[\p{C}\s]+/gu, ' ').trim().slice(0, 12).trim() : '') || `Captain ${id + 1}`;
