import { clamp, lerp } from '../core/math';
import { canBeHit } from '../core/combat';
import { IDLE_INPUT, type BoatInput, type BoatState, type GameEvent } from '../core/types';
import { STEP, World } from '../core/world';
import { loadGameConfig, MAPS } from '../data';
import { blend, type Controller, type Frame, type LocalSession } from '../session/localSession';
import { openSnap, packInput, type Lists, type Ship, type Snap, type ToGuest, type ToHost } from './wire';

const REPEAT = 4;
const MAX_AHEAD = 45;
const TAPE = 90;
/** Boats this close, in metres, are shown in the present instead of the past, so a ram hits what it seems to hit. */
const CLOSE = 24, FAR = 34;
/** The most boats worked out ahead, to spare slow phones. */
const MOST_RIVALS = 4;
type Spot = Pick<BoatState, 'x' | 'y' | 'z' | 'heading'>;
const SPOT = ['x', 'y', 'z', 'heading'] as const;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** Another boat near the own one, worked out for the same moment. */
interface Rival { before: BoatState; now: BoatState; input: BoatInput; slip: Spot }
/** What the own boat does is shown at once. The host's word for it comes too late to be fun. */
const OWN_NEWS = new Set<GameEvent['type']>(['fire', 'launch', 'land', 'bump', 'driftStart', 'driftLevel', 'boost', 'diveStart', 'diveUnder', 'diveDenied', 'surfaced']);
const foretold = (e: GameEvent) => OWN_NEWS.has(e.type) || (e.type === 'foamWarning' && e.reason !== 'shockwave');

/**
 * Plays in a match that runs on another device. The own boat moves at once, on a private copy of
 * the sea, and is corrected when the host answers. Everyone else is shown a moment in the past,
 * so they glide between two known places. Only boats close by are guessed ahead to the moment of
 * the own boat, and are solid there, so ramming feels right on a slow network too.
 */
export class GuestSession implements Pick<LocalSession, 'tape'> {
  readonly tape: { frame: Frame; events: GameEvent[] }[] = [];
  /** How far in the past the others are shown, in seconds. Grows on an uneven network. */
  delay = 0.08;
  /** How far the own boat was off at the last correction, in metres. */
  miss = 0;
  received = 0;
  lost = 0;
  /** Where the own boat is worked out. */
  private readonly sea: World;
  private snaps: Snap[] = [];
  private news: { time: number; event?: GameEvent; lists?: Lists }[] = [];
  private taped: { tick: number; events: GameEvent[] }[] = [];
  private felt: GameEvent[] = [];
  /** Host clock minus our clock, taken from the fastest messages. */
  private clock = -Infinity;
  private uneven = 0;
  private asked = 0;
  private waiting: { n: number; input: BoatInput }[] = [];
  private leftover = 0;
  private before: BoatState | null = null;
  private mine: BoatState | null = null;
  private slip: Spot = { x: 0, y: 0, z: 0, heading: 0 };
  private rivals = new Map<number, Rival>();
  /** How far each other boat is shown from its place in the past, and how much of the guess is used. */
  private readonly shifts = new Map<number, Spot & { part: number }>();
  /** When the own boat last touched each other boat, by its own guess. */
  private readonly touched = new Map<number, number>();
  private ownTime = 0;
  /** Floes the own boat has just gone through, before the host has said so. */
  private readonly rammed = new Map<number, number>();
  private pieces: NonNullable<Lists['pieces']> = [];

  /** `world` is what the renderer and the HUD look at. It is never stepped here. */
  constructor(private readonly me: number, readonly world: World, start: Extract<ToGuest, { k: 'start' }>, private readonly player: Controller, private readonly send: (m: ToHost) => void) {
    const { rules, clock } = start;
    this.sea = new World(loadGameConfig(rules.map), clock.seed);
    for (const w of [world, this.sea]) {
      w.setPlace(MAPS[rules.map], rules.weather);
      if (w === this.sea) Object.assign(w.config.map, { crates: [], route: undefined, guns: undefined });
      w.startMatch(rules.mode);
      w.follow(clock);
      w.refreshObstacles();
    }
    this.sea.zones = [];
  }

  /** The first news of the own boat has arrived. */
  get ready(): boolean { return !!this.mine; }

  receive(m: ToGuest, now: number): void {
    if (m.k === 'events') {
      for (const event of m.e) this.news.push({ time: m.t * STEP, event });
      this.taped.push({ tick: m.t, events: m.e });
    }
    if (m.k === 'lists') {
      this.news.push({ time: m.t * STEP, lists: m.l });
      if (m.l.pieces) { this.pieces = m.l.pieces; this.setSeaPieces(); }
    }
    if (m.k !== 'snap') return;
    const last = this.snaps.at(-1);
    if (last && m.t <= last.tick) return;
    const snap = openSnap(m);
    if (last) this.lost += Math.max(0, snap.n - last.n - 1);
    this.received++;
    const gap = snap.tick * STEP - now;
    // The clocks of two devices drift apart a little.
    this.clock = Math.max(gap, this.clock - 0.0002);
    this.uneven = Math.min(0.3, Math.max(this.clock - gap, this.uneven * 0.985));
    this.snaps.push(snap);
    if (this.snaps.length > 40) this.snaps.shift();
    this.correct(snap);
    this.look(snap);
    this.record(snap);
  }

  /** What the host's list says, plus the floes that must already be gone. */
  private setSeaPieces(): void {
    const { sea } = this;
    sea.pieces.forEach((p, at) => {
      const n = this.pieces.find((o) => o.at === at), just = (this.rammed.get(at) ?? -9) > sea.time - 0.6;
      const hidden = sea.config.breaks[p.kind]!.hidden;
      p.state = just || (n ? n.state === 'broken' || (hidden && n.state === 'fuse') : hidden) ? 'broken' : 'whole';
      p.left = Infinity;
      // Only the host decides what shells break.
      p.health = 1e9;
    });
    this.block(sea);
  }

  /** Solid things, with the supply ship when it is there. */
  private block(w: World): void {
    w.refreshObstacles();
    if (w === this.sea && this.world.supply && this.world.supply.down < 0) w.config.map.obstacles.push(this.world.supply.block);
  }

  private look(snap: Snap): void {
    const { world: w } = this, { ship, post } = snap;
    w.teamScore = snap.score;
    if (post && w.guns) Object.assign(w.guns, post);
    snap.holds.forEach((h, i) => { if (w.zones[i]) Object.assign(w.zones[i]!, h); });
    const was = !!w.supply && w.supply.down < 0, { hull } = w.config.match.supply;
    if (!ship) w.supply = null;
    else {
      const block = w.supply?.block ?? { id: 'supply', kind: 'box' as const, x: 0, z: 0, hx: hull.hx, hz: hull.hz, rot: 0, diveUnder: true };
      Object.assign(block, { x: ship.x, z: ship.z, rot: ship.heading });
      w.supply = { ...ship, at: 0, block };
    }
    if (was !== (!!ship && ship.down < 0)) { this.block(w); this.block(this.sea); }
  }

  /** Keeps the last seconds for the replay. */
  private record(snap: Snap): void {
    const { world: w } = this;
    const events = this.taped.filter((t) => t.tick <= snap.tick).flatMap((t) => t.events);
    this.taped = this.taped.filter((t) => t.tick > snap.tick);
    this.tape.push({ events, frame: { time: snap.tick * STEP, boats: snap.boats, shots: snap.shots, torpedoes: snap.torpedoes, mines: w.mines, crates: w.crates, harpoons: snap.harpoons, tethers: snap.tethers, strikes: snap.strikes, supply: w.supply } });
    if (this.tape.length > TAPE) this.tape.shift();
  }

  /** Starts from what the host knows and repeats every input it has not seen yet. */
  private correct(snap: Snap): void {
    const truth = snap.boats[0]!, old = this.mine, { sea } = this;
    this.waiting = this.waiting.filter((w) => w.n > snap.ack);
    sea.tick = snap.tick;
    if (this.rammed.size) {
      for (const [at, time] of this.rammed) if (time < sea.time - 0.6) this.rammed.delete(at);
      this.setSeaPieces();
    }
    const guessed = this.rivals;
    this.before = this.mine = truth;
    this.rivals = this.findRivals(snap, old ?? truth);
    for (const w of this.waiting) this.predict(w.input);
    for (const [id, now] of this.rivals) {
      const was = guessed.get(id);
      if (!was || Math.hypot(was.now.x - now.now.x, was.now.z - now.now.z) > 8) continue;
      for (const key of ['x', 'y', 'z'] as const) now.slip[key] = was.slip[key] + was.now[key] - now.now[key];
      now.slip.heading = was.slip.heading + wrap(was.now.heading - now.now.heading);
    }
    const now = this.mine!;
    if (!old) { this.ownTime = sea.time; return; }
    const d = { x: old.x - now.x, y: old.y - now.y, z: old.z - now.z };
    this.miss = Math.hypot(d.x, d.z);
    if (this.miss > 8) this.slip = { x: 0, y: 0, z: 0, heading: 0 };
    else {
      this.slip.x += d.x; this.slip.y += d.y; this.slip.z += d.z;
      this.slip.heading += wrap(old.heading - now.heading);
    }
  }

  /** The boats near the own one, with a guess of what their captains are doing. */
  private findRivals(snap: Snap, own: BoatState): Map<number, Rival> {
    const { boats: stats, handling } = this.sea.config;
    const near = snap.boats.slice(1).filter((o) => canBeHit(o)).map((o) => ({ o, d: Math.hypot(o.x - own.x, o.z - own.z) }))
      .filter(({ d }) => d < FAR + 6).sort((a, b) => a.d - b.d).slice(0, MOST_RIVALS);
    return new Map(near.map(({ o }) => {
      const fwd = o.vx * Math.sin(o.heading) + o.vz * Math.cos(o.heading), { turnRate, topSpeed } = stats[o.type];
      const input: BoatInput = {
        ...IDLE_INPUT, drift: o.drifting, throttle: fwd < -1 ? clamp(fwd / handling.reverseSpeed, -1, 0) : clamp(fwd / topSpeed + 0.1, 0, 1),
        steer: clamp((-o.yawRate / turnRate) * (fwd < -0.5 ? -1 : 1), -1, 1),
      };
      // Protected, so that only the host takes health away.
      const boat = { ...o, safeFor: 9 };
      return [o.id, { before: boat, now: boat, input, slip: { x: 0, y: 0, z: 0, heading: 0 } }];
    }));
  }

  /** One step of the own boat on its private sea, with only the boats close by. */
  private predict(input: BoatInput): GameEvent[] {
    const { sea } = this;
    this.before = this.mine;
    if (this.mine!.sunk) { sea.tick++; return []; }
    sea.over = this.world.over;
    sea.boats.splice(0, sea.boats.length, { ...this.mine! });
    const inputs = new Map([[this.me, input]]);
    for (const [id, o] of this.rivals) { sea.boats.push({ ...o.now }); inputs.set(id, o.input); }
    const events = sea.step(inputs);
    for (const b of sea.boats) {
      const o = this.rivals.get(b.id);
      if (o) { o.before = o.now; o.now = b; }
    }
    sea.shots = []; sea.torpedoes = []; sea.mines = []; sea.harpoons = []; sea.tethers = []; sea.strikes = []; sea.fires = []; sea.slicks = []; sea.swells = []; sea.crates = [];
    for (const e of events) if (e.type === 'break') this.rammed.set(sea.pieces.findIndex((p) => p.id === e.piece), sea.time);
    this.mine = sea.boats[0]!;
    // Being sunk is for the host to say.
    if (this.mine.sunk) this.mine = { ...this.mine, sunk: false, health: 1 };
    return events.filter((e) => (e.type === 'ram' ? this.other(e) >= 0 : e.boat === this.me && foretold(e)));
  }

  /** Whom the own boat touched, or -1 when this is about others. */
  private other(e: GameEvent): number {
    return e.type !== 'ram' ? -1 : e.boat === this.me ? e.other : e.other === this.me ? e.boat : -1;
  }

  /** A touch the own boat has already felt is not shown again when the host reports it. */
  private knows(e: GameEvent, time: number): boolean {
    const at = this.touched.get(this.other(e));
    return at !== undefined && Math.abs(time - at) < 0.7;
  }

  /** Reads the player, moves the own boat, and returns what can be seen happening now. */
  advance(dt: number, now = performance.now() / 1000): GameEvent[] {
    this.leftover += Math.min(dt, 0.25);
    while (this.leftover >= STEP) {
      this.leftover -= STEP;
      const input = this.player.read();
      if (!this.mine) continue;
      this.waiting.push({ n: ++this.asked, input });
      if (this.waiting.length > MAX_AHEAD) this.waiting.shift();
      this.send({ k: 'input', n: this.asked, i: this.waiting.slice(-REPEAT).map((w) => packInput(w.input)) });
      for (const e of this.predict(input)) {
        if (e.type === 'ram') this.touched.set(this.other(e), this.sea.time);
        this.felt.push(e);
      }
    }
    // Guesses about others are wrong more often, so they are put right more gently.
    const ease = Math.exp(-dt * 9), calm = Math.exp(-dt * 3), { world: w } = this;
    for (const key of SPOT) {
      this.slip[key] *= ease;
      for (const o of this.rivals.values()) o.slip[key] *= calm;
      for (const [id, o] of this.shifts) if (!this.rivals.has(id)) o[key] *= ease;
    }
    for (const [id, o] of this.shifts) {
      const r = this.rivals.get(id)?.now, d = r && this.mine ? Math.hypot(r.x - this.mine.x, r.z - this.mine.z) : Infinity;
      o.part += (clamp((FAR - d) / (FAR - CLOSE), 0, 1) - o.part) * (1 - Math.exp(-dt * 8));
    }
    this.ownTime += dt;
    const right = this.sea.time - STEP + this.leftover, off = right - this.ownTime;
    this.ownTime = Math.abs(off) > 0.5 ? right : this.ownTime + off * (1 - Math.exp(-dt * 5));
    this.delay += (clamp(STEP * 1.5 + this.uneven, 0.05, 0.3) - this.delay) * (1 - Math.exp(-dt * 2));
    w.syncDam();
    for (const m of w.mines) m.age += dt;
    for (const f of w.fires) f.left -= dt;
    for (const c of w.crates) if (c.left !== undefined) c.left -= dt;
    for (const p of w.pieces) p.left -= dt;

    const seen = now + this.clock - this.delay, events = this.felt;
    this.felt = [];
    this.news = this.news.filter((n) => {
      if (n.event?.boat !== this.me && n.time > seen) return true;
      if (n.lists) this.apply(n.lists);
      if (n.event?.type === 'matchEnd') w.over = true;
      if (n.event && !(n.event.boat === this.me && foretold(n.event)) && !this.knows(n.event, n.time)) events.push(n.event);
      return false;
    });
    return events;
  }

  private apply(l: Lists): void {
    const { world: w } = this;
    if (l.mines) w.mines = l.mines;
    if (l.crates) w.crates = l.crates;
    if (l.fires) w.fires = l.fires;
    if (l.oil) w.slicks = l.oil.map(([id, x, z, radius]) => ({ id: id!, x: x!, z: z!, radius: radius!, left: Infinity, by: -1, heat: 0 }));
    if (!l.pieces) return;
    w.pieces.forEach((p, at) => {
      const n = l.pieces!.find((o) => o.at === at), rules = w.config.breaks[p.kind]!;
      if (n) Object.assign(p, { state: n.state, health: n.health, left: n.left, by: n.by, atX: n.x, atZ: n.z, spent: n.spent });
      else Object.assign(p, { state: rules.hidden ? 'broken' : 'whole', health: rules.health, left: Infinity, by: -1, spent: false });
    });
    w.refreshObstacles();
  }

  /** Moves a boat that is close from the past towards the present. */
  private bring(past: BoatState): BoatState {
    const rival = this.rivals.get(past.id);
    let shift = this.shifts.get(past.id);
    if (!shift) this.shifts.set(past.id, (shift = { x: 0, y: 0, z: 0, heading: 0, part: 0 }));
    if (past.sunk) { Object.assign(shift, { x: 0, y: 0, z: 0, heading: 0, part: 0 }); return past; }
    if (rival) {
      const near = blend(rival.before, rival.now, this.leftover / STEP);
      if (Math.hypot(near.x - past.x, near.z - past.z) > 20) shift.part = 0;
      for (const key of ['x', 'y', 'z'] as const) shift[key] = (near[key] + rival.slip[key] - past[key]) * shift.part;
      shift.heading = wrap(near.heading + rival.slip.heading - past.heading) * shift.part;
    }
    return { ...past, x: past.x + shift.x, y: past.y + shift.y, z: past.z + shift.z, heading: past.heading + shift.heading };
  }

  frame(now = performance.now() / 1000): Frame {
    const { world: w } = this;
    const seen = now + this.clock - this.delay, latest = this.snaps.at(-1)!;
    let i = this.snaps.length - 1;
    while (i > 0 && this.snaps[i - 1]!.tick * STEP > seen) i--;
    const b = this.snaps[i]!, a = this.snaps[i - 1] ?? b;
    const t = b === a ? 1 : clamp((seen - a.tick * STEP) / ((b.tick - a.tick) * STEP), 0, 1);
    const own = { ...blend(this.before!, this.mine!, this.leftover / STEP) };
    for (const key of SPOT) own[key] += this.slip[key];
    const others = b.boats.slice(1).map((o) => this.bring(blend(a.boats.find((p) => p.id === o.id), o, t)));
    const behind = (b.tick - a.tick) * STEP * (1 - t), ahead = clamp(now + this.clock - latest.tick * STEP, 0, 0.1);
    // The own things from the newest news, everybody else's from the same moment as their boats.
    const pick = <T extends { by: number }>(key: 'shots' | 'torpedoes' | 'harpoons' | 'strikes', move: (o: T, by: number) => T): T[] => [
      ...(latest[key] as unknown as T[]).filter((s) => s.by === this.me).map((s) => move(s, ahead)),
      ...(b[key] as unknown as T[]).filter((s) => s.by !== this.me).map((s) => move(s, -behind)),
    ];
    const run = (speed: number) => <T extends { x: number; z: number; heading: number }>(s: T, by: number): T => ({ ...s, x: s.x + Math.sin(s.heading) * speed * by, z: s.z + Math.cos(s.heading) * speed * by });
    const { torpedo, harpoon } = w.config.combat;
    w.boats.splice(0, w.boats.length, own, ...latest.boats.slice(1));
    w.tick = Math.round(this.ownTime / STEP);
    const between = (p: Ship, q: Ship): Ship => ({ ...q, x: lerp(p.x, q.x, t), z: lerp(p.z, q.z, t) });
    return {
      time: this.ownTime, boats: [own, ...others], mines: w.mines, crates: w.crates, tethers: b.tethers,
      shots: pick('shots', (s: Snap['shots'][number], by) => ({ ...s, x: s.x + s.vx * by, y: s.y + s.vy * by, z: s.z + s.vz * by })),
      torpedoes: pick('torpedoes', run(torpedo.speed)), harpoons: pick('harpoons', run(harpoon.speed)),
      strikes: pick('strikes', (s: Snap['strikes'][number], by) => ({ ...s, left: s.left - by })),
      supply: b.ship && w.supply ? { ...w.supply, ...(a.ship ? between(a.ship, b.ship) : b.ship) } : null,
    };
  }
}
