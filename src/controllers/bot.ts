import { aimTarget, canBeHit, leadPoint } from '../core/combat';
import { bandAt, nearestGate } from '../core/match';
import { hitsObstacle, obstacleAt } from '../core/collide';
import { isUnder, showsBubbles } from '../core/dive';
import { landing } from '../core/scenery';
import { clamp, seededRandom, wrap } from '../core/math';
import { STEP, type World } from '../core/world';
import { IDLE_INPUT, type BoatInput, type BoatState, type ItemType } from '../core/types';
import type { BotSettings, BotStyle, BotStyleName } from '../data';
import type { Controller } from '../session/localSession';

const DEG = Math.PI / 180;

/** What a bot remembers of an enemy it saw. */
interface Sighting { id: number; x: number; z: number; vx: number; vz: number; heading: number; health: number; seen: number }

type Plan =
  | { kind: 'roam'; x: number; z: number }
  | { kind: 'crate'; x: number; z: number }
  | { kind: 'zone'; x: number; z: number; radius: number; turn: number }
  | { kind: 'attack'; id: number }
  | { kind: 'dodge'; heading: number };

/** How far ahead a bot looks, in metres, and how much it minds something there. */
const AHEAD = [[4, 70], [9, 56], [15, 42], [22, 30], [30, 18], [40, 8]] as const;

/**
 * A computer player. It reads the world but only sends inputs, like a person, and it
 * only knows what a person could see: a diver without bubbles is hidden from it.
 */
export class BotController implements Controller {
  private readonly random: () => number;
  private readonly seen = new Map<number, Sighting>();
  private readonly noticed = new Map<number, boolean>();
  private plan: Plan = { kind: 'roam', x: 0, z: 0 };
  private planFor = 0;
  private thinkIn = 0;
  private wish = 0;
  private stuckFor = 0;
  private backFor = 0;
  private diveFor = 0;
  private ambushing = false;
  private pauseFire = 0;
  private wobble = 0;
  private wobblePhase: number;
  private health = 100;
  private alarm = 0;
  private useItem = false;
  private drift = false;
  /** Whether this bot knows how to meet the giant wave, decided once a match. */
  private seaWise = { round: -1, yes: false };
  /** Below 1 when something solid is close ahead. */
  private pace = 1;

  constructor(readonly boatId: number, private readonly world: World, private readonly settings: BotSettings, private readonly styleName: BotStyleName, seed: number, private readonly habits: Partial<BotStyle> = {}) {
    this.random = seededRandom(seed * 7349 + boatId * 9176 + 5);
    this.wobblePhase = this.random() * 100;
  }

  /** A boat this one has a score to settle with. It is chosen more often, and nothing else changes. */
  grudge = -1;

  /** The enemy this bot is after, so others can spread out. */
  get target(): number {
    return this.plan.kind === 'attack' ? this.plan.id : -1;
  }

  /** Set by the match: how many other bots are after each boat. */
  crowd: (id: number) => number = () => 0;

  read(): BoatInput {
    const me = this.world.boats.find((b) => b.id === this.boatId);
    if (!me || me.sunk) {
      this.seen.clear();
      this.diveFor = 0;
      this.thinkIn = 0;
      this.planFor = 0;
      this.health = 100;
      return { ...IDLE_INPUT };
    }
    this.look(me);
    this.planFor -= STEP;
    this.pauseFire -= STEP;
    this.alarm -= STEP;
    this.thinkIn -= STEP;
    if (me.health < this.health) this.alarm = 1.4;
    this.health = me.health;
    if (this.thinkIn <= 0) {
      this.thinkIn = this.settings.thinkTime * (0.8 + this.random() * 0.4);
      this.think(me);
    }
    return this.drive(me);
  }

  private look(me: BoatState): void {
    const now = this.world.time;
    for (const b of this.world.boats) {
      if (b.id === me.id || b.team === me.team) continue;
      if (b.sunk) { this.seen.delete(b.id); continue; }
      const hidden = !this.world.lit(b) && isUnder(b) && b.divePhase !== 'surfacing' && !showsBubbles(b, this.world.config.dive);
      // Lost from view in the dark, but not forgotten at once.
      if (this.world.dark(me, b)) { if (now - (this.seen.get(b.id)?.seen ?? -99) > this.settings.memory) this.seen.delete(b.id); }
      else if (!hidden) this.seen.set(b.id, { id: b.id, x: b.x, z: b.z, vx: b.vx, vz: b.vz, heading: b.heading, health: b.health, seen: now });
      else if (now - (this.seen.get(b.id)?.seen ?? -99) > this.settings.memory) this.seen.delete(b.id);
    }
  }

  /** Where it believes an enemy is now. Someone who dived is assumed to have kept going. */
  private guess(s: Sighting): Sighting {
    const age = Math.min(3, this.world.time - s.seen);
    return { ...s, x: s.x + s.vx * age, z: s.z + s.vz * age };
  }

  private think(me: BoatState): void {
    const { settings, world, random } = this;
    const style = { ...settings.styles[this.styleName], ...this.habits };
    const enemies = [...this.seen.values()].map((s) => this.guess(s));
    const range = (p: { x: number; z: number }) => Math.hypot(p.x - me.x, p.z - me.z);
    const angle = (p: { x: number; z: number }) => wrap(Math.atan2(p.x - me.x, p.z - me.z) - me.heading);
    this.wobblePhase += settings.thinkTime;
    this.wobble = (Math.sin(this.wobblePhase * 1.7) + Math.sin(this.wobblePhase * 2.9 + 1)) * 0.5 * settings.aimWobble * (1.2 - settings.skill) * DEG;

    // 1. A torpedo that is about to hit. Each one is noticed or missed once.
    let dodge: number | null = null;
    for (const t of world.torpedoes) {
      if (!world.foe(t.by, me)) continue;
      const sin = Math.sin(t.heading), cos = Math.cos(t.heading);
      const ahead = (me.x - t.x) * sin + (me.z - t.z) * cos;
      const side = (me.x - t.x) * cos - (me.z - t.z) * sin;
      if (ahead < 0 || ahead > 42 || Math.abs(side) > 6) continue;
      if (!this.noticed.has(t.id)) this.noticed.set(t.id, random() < 0.25 + settings.skill * 0.6);
      if (this.noticed.get(t.id)) dodge = t.heading + (side >= 0 ? 1 : -1) * 1.45;
    }

    // 2. Choose what to do
    const pull = (c: { x: number; z: number; item: ItemType; left?: number }) => range(c) * (style.likes?.includes(c.item) || c.left !== undefined ? 0.4 : 1);
    const crate = me.item ? null : world.crates.filter((c) => c.returnsIn <= 0).sort((a, b) => pull(a) - pull(b))[0] ?? null;
    // With the gates of the dam open, someone nearer to the edge can be pushed over it.
    const sea = world.sea(), { dam } = world.config.map;
    const toGate = (p: { x: number; z: number }) => Math.hypot(nearestGate(dam!, p.x) - p.x, dam!.z - p.z);
    const pushable = (p: { x: number; z: number }) => !!dam && sea.gates > 0 && toGate(p) < 48 && toGate(p) < toGate(me) - 3;
    const front = style.leader ? world.standings().find((b) => b.team !== me.team) : undefined;
    const score = (s: Sighting) =>
      range(s) * (0.6 + 0.4 * (s.health / 100)) - (style.weak ?? 0) * (100 - s.health) * 0.7 - (front && front.sinks > 0 && s.id === front.id ? 90 * style.leader! : 0) + Math.abs(angle(s)) * 9 + this.crowd(s.id) * 26 - (s.id === this.target ? 14 : 0) - (s.id === this.grudge ? 45 : 0) - (pushable(s) ? 55 : 0) + (world.time - s.seen > 0.3 ? 20 : 0);
    const prey = enemies.sort((a, b) => score(a) - score(b))[0];
    if (dodge !== null) this.plan = { kind: 'dodge', heading: dodge };
    else if (this.planFor <= 0 || this.plan.kind === 'dodge' || (this.plan.kind === 'crate' && me.item) || (this.plan.kind === 'attack' && !this.seen.has(this.plan.id))) {
      this.planFor = 1.2 + random() * 1.6;
      const zone = this.zoneFor(me, range);
      if (zone && !(prey && range(prey) < 30 && random() < 0.6)) this.plan = zone;
      else if (crate && pull(crate) < 25 + 75 * style.crate && random() < 0.25 + style.crate * 0.7 && !(prey && range(prey) < 22)) this.plan = { kind: 'crate', x: crate.x, z: crate.z };
      else if (this.wantsGuns(range, prey ? range(prey) : 999)) this.plan = { kind: 'zone', x: world.guns!.x, z: world.guns!.z, radius: world.guns!.radius * 0.8, turn: 1 };
      else if (!me.item && world.supply && world.supply.down < 0 && range(world.supply) < 95 && range(world.supply) > 20 && !(prey && range(prey) < 35) && random() < 0.55) this.plan = { kind: 'roam', x: world.supply.x + world.supply.block.hx * 3, z: world.supply.z };
      else if (prey && (range(prey) < 130 || front?.id === prey.id)) this.plan = { kind: 'attack', id: prey.id };
      else if (this.plan.kind !== 'roam' || range(this.plan) < 20) {
        const p = world.config.map.crates[Math.floor(random() * world.config.map.crates.length)] ?? { x: 0, z: 0 };
        this.plan = { kind: 'roam', x: p.x, z: p.z };
      }
    }

    // 3. Turn the plan into a heading
    let want = me.heading;
    let hurry = false;
    const target = this.plan.kind === 'attack' ? enemies.find((e) => e.id === this.target) : undefined;
    if (this.plan.kind === 'dodge') { want = this.plan.heading; hurry = true; }
    else if (this.plan.kind === 'zone') {
      // Keep moving in the zone, because a boat lying still is an easy target.
      const { x, z, radius, turn } = this.plan, d = range(this.plan);
      const out = Math.atan2(me.x - x, me.z - z);
      want = d > radius * 0.75 ? out + Math.PI : out + turn * (Math.PI / 2 + (d / radius - 0.45));
      hurry = d > 45;
      if (d < radius && prey && range(prey) < 45) want = Math.atan2(prey.x - me.x, prey.z - me.z) + this.wobble;
    }
    else if (this.plan.kind !== 'attack') { want = Math.atan2(this.plan.x - me.x, this.plan.z - me.z); hurry = range(this.plan) > 40; }
    else if (target) {
      const near = range(target);
      const lead = leadPoint(me.x, me.z, target, near < 16 ? 30 : world.config.combat.cannon.speed);
      want = Math.atan2(lead.x - me.x, lead.z - me.z) + this.wobble;
      hurry = near > 55;
      const facing = Math.abs(wrap(Math.atan2(me.x - target.x, me.z - target.z) - target.heading)) < 0.6;
      // Keep some distance, or pass alongside, unless this one likes to ram.
      if (pushable(target)) hurry = true;
      else if (near < Math.max(style.keep, 9) && !isUnder(me) && (style.ram < 0.6 || (facing && me.health < 45))) want += (angle(target) > 0 ? -1 : 1) * 0.75;
    }

    // Away from the gates of the dam before the current is too strong.
    if (dam && sea.marked && this.plan.kind !== 'dodge') {
      const gate = nearestGate(dam, me.x), d = toGate(me), hunting = !!target && pushable(target);
      if (d < (hunting ? 20 : 26 + 12 * settings.skill)) { want = Math.atan2(me.x - gate, me.z - dam.z); hurry = d > 16; }
    }

    // Meet the giant wave with the bow or the stern.
    if (sea.giant > 0 && this.plan.kind !== 'dodge') {
      if (this.seaWise.round !== world.round) this.seaWise = { round: world.round, yes: random() < 0.3 + settings.skill * 0.6 };
      const gap = me.x * sea.dirX + me.z * sea.dirZ - sea.front;
      if (this.seaWise.yes && gap > -4 && gap < 48 && bandAt(world.config.match, sea, me.x, me.z) > 0.3) {
        const along = Math.atan2(sea.dirX, sea.dirZ);
        want = Math.abs(wrap(along - me.heading)) < Math.PI / 2 ? along : along + Math.PI;
      }
    }

    // 4. Dive to escape, or to come up under someone
    if (this.diveFor <= 0 && me.diveCooldown <= 0 && !me.airborne && me.divePhase === 'surface' && world.depthAt(me.x, me.z) > world.config.dive.minDepth + 1) {
      const chaser = enemies.find((e) => range(e) < 34 && Math.abs(wrap(Math.atan2(me.x - e.x, me.z - e.z) - e.heading)) < 0.3);
      if (this.alarm > 0 && chaser && random() < style.dive * (me.health < 60 ? 0.5 : 0.28)) {
        this.diveFor = 1.4 + random() * 2.2;
        this.ambushing = random() < style.ambush;
        if (this.ambushing) this.plan = { kind: 'attack', id: chaser.id };
      } else if (target && range(target) > 14 && range(target) < 40 && Math.abs(angle(target)) < 0.6 && random() < style.ambush * 0.2) {
        this.diveFor = 5;
        this.ambushing = true;
      }
    }
    if (this.diveFor > 0 && this.ambushing && target) {
      // Come up where the target will be when the foam warning ends.
      const wait = world.config.dive.foamWarningTime;
      const speed = Math.hypot(me.vx, me.vz);
      const gap = Math.hypot(target.x + target.vx * wait - me.x - Math.sin(me.heading) * speed * wait, target.z + target.vz * wait - me.z - Math.cos(me.heading) * speed * wait);
      if (isUnder(me) && gap < 3.5) this.diveFor = 0;
    }

    // 5. Items
    this.useItem = false;
    if ((me.item === 'torpedo' || me.item === 'salvo') && target && !isUnder(me)) {
      const lead = leadPoint(me.x, me.z, target, world.config.combat.torpedo.speed);
      if (Math.abs(angle(lead)) < 5 * DEG && range(target) > 9 && range(target) < 62 && random() < 0.3 + settings.skill * 0.4 && this.clearLine(me, target)) this.useItem = true;
    }
    if (me.item === 'mines' && !isUnder(me)) {
      const tail = enemies.some((e) => range(e) < 30 && Math.abs(angle(e)) > 2.3);
      if ((tail && random() < 0.4) || random() < 0.01) this.useItem = true;
    }

    if (target && !isUnder(me)) {
      const near = range(target), off = Math.abs(angle(target)), { combat } = world.config;
      const eager = 0.15 + settings.skill * 0.4;
      const seen = world.time - target.seen < 0.3;
      if (me.item === 'harpoon' && seen && near > 9 && near < combat.harpoon.range - 3 && off < combat.harpoon.aimAngle * 0.6 * DEG && random() < eager && this.clearLine(me, target)) this.useItem = true;
      if (me.item === 'rapid' && seen && near < combat.cannon.range && off < 10 * DEG && random() < eager) this.useItem = true;
      if (me.item === 'barrage' && seen && near > 14 && near < combat.mortar.range - 5 && off < combat.mortar.aimAngle * 0.8 * DEG && random() < eager) this.useItem = true;
      if (me.item === 'mortar' && seen && near > 16 && near < combat.mortar.range - 10 && off < combat.mortar.aimAngle * 0.8 * DEG && random() < eager) this.useItem = true;
    }
    if (!isUnder(me)) {
      const close = enemies.filter((e) => range(e) < world.config.combat.shockwave.radius - 2).length;
      if (me.item === 'shockwave' && (close > 1 || (close === 1 && random() < 0.25))) this.useItem = true;
      if (me.item === 'shield' && this.alarm > 0 && (me.health < 65 || random() < 0.12)) this.useItem = true;
    }

    this.wish = this.safeHeading(me, want);
    const turn = Math.abs(wrap(this.wish - me.heading));
    const fast = Math.hypot(me.vx, me.vz) > 15;
    // Drift through big turns, and let go once a boost is ready and the way is clear.
    if (!this.drift) this.drift = hurry && fast && this.pace === 1 && turn > 0.8 - 0.35 * (style.drift ?? 0) && random() < 0.5 + 0.4 * (style.drift ?? 0);
    else if (turn < 0.25 || !fast || this.pace < 1) this.drift = false;
  }

  /** Free fort guns nearby, and nobody close enough to disturb. */
  private wantsGuns(range: (p: { x: number; z: number }) => number, prey: number): boolean {
    const g = this.world.guns;
    if (!g || !this.world.timed || g.owner >= 0 || g.rest > 4 || (g.by >= 0 && g.by !== this.boatId)) return false;
    return g.by === this.boatId || (range(g) < 115 && prey > 30 && this.random() < 0.5);
  }

  /** The zone most worth going to: near, not ours yet, and not already full of friends. */
  private zoneFor(me: BoatState, range: (p: { x: number; z: number }) => number): Plan | null {
    let best: Plan | null = null, bestCost = 170;
    for (const z of this.world.zones) {
      const friends = this.world.boats.filter((b) => b.id !== me.id && b.team === me.team && !b.sunk && Math.hypot(b.x - z.x, b.z - z.z) < z.radius + 25).length;
      const cost = range(z) + friends * 55 + (z.owner === me.team && !z.contested ? 80 : 0) + this.random() * 25;
      if (cost < bestCost) { bestCost = cost; best = { kind: 'zone', x: z.x, z: z.z, radius: z.radius, turn: this.random() < 0.5 ? 1 : -1 }; }
    }
    return best;
  }

  /** The supply ship is straight ahead and nobody better is. */
  private shipShot(me: BoatState): boolean {
    const s = this.world.supply;
    if (!s || s.down >= 0) return false;
    const d = Math.hypot(s.x - me.x, s.z - me.z);
    return d < this.world.config.combat.cannon.range - 4 && Math.abs(wrap(Math.atan2(s.x - me.x, s.z - me.z) - me.heading)) < 5 / Math.max(d, 8);
  }

  /** Something that explodes or drops ice is straight ahead, with an enemy beside it and nobody friendly near. */
  private fuelShot(me: BoatState): boolean {
    const { breaks, combat } = this.world.config;
    return this.world.pieces.some((p) => {
      const { blast, calve, aimed = combat.cannon.range } = breaks[p.kind]!, d = Math.hypot(p.o.x - me.x, p.o.z - me.z);
      if (!(blast ?? calve) || p.state !== 'whole' || d > aimed - 2) return false;
      // Ice comes down on the side that is hit, so keep well away from there.
      const at = calve ? landing(this.world, p, me.x, me.z) : p.o, reach = blast ? blast.radius * 0.8 : calve!.radius;
      if (blast ? d < blast.radius * 0.95 : Math.hypot(at.x - me.x, at.z - me.z) < calve!.radius + 8) return false;
      if (Math.abs(wrap(Math.atan2(p.o.x - me.x, p.o.z - me.z) - me.heading)) > (p.o.kind === 'box' ? p.o.hx * 0.8 : p.o.r * 0.7) / d) return false;
      const close = (b: { x: number; z: number }) => Math.hypot(b.x - at.x, b.z - at.z) < reach;
      return [...this.seen.values()].some(close) && !this.world.boats.some((b) => b.id !== me.id && b.team === me.team && !b.sunk && close(b));
    });
  }

  /** Oil in front of the guns with an enemy in it, or in more of the same oil, and no friend or itself. */
  private oilShot(me: BoatState): boolean {
    const { slicks, config: { combat, fire } } = this.world;
    if (!slicks.length) return false;
    const inOil = (b: { x: number; z: number }) => slicks.some((s) => Math.hypot(s.x - b.x, s.z - b.z) < s.radius + 2);
    if (![...this.seen.values()].some(inOil) || this.world.boats.some((b) => (b.id === me.id || b.team === me.team) && !b.sunk && inOil(b))) return false;
    return slicks.some((s) => {
      const d = Math.hypot(s.x - me.x, s.z - me.z);
      return d > fire.shotFrom + s.radius && d < combat.cannon.range && Math.abs(wrap(Math.atan2(s.x - me.x, s.z - me.z) - me.heading)) < (s.radius * 0.7) / d && this.clearLine(me, s);
    });
  }

  private clearLine(me: BoatState, to: { x: number; z: number }): boolean {
    const d = Math.hypot(to.x - me.x, to.z - me.z);
    for (let s = 6; s < d - 3; s += 5) {
      const x = me.x + ((to.x - me.x) / d) * s, z = me.z + ((to.z - me.z) / d) * s;
      if (this.world.depthAt(x, z) < 0.5 || hitsObstacle(this.world.config.map, x, z, 0.5, 'shots')) return false;
    }
    return true;
  }

  /** The heading closest to the wanted one that does not lead into land, rocks, mines or out of the bay, seen along the curve the boat will sail. */
  private safeHeading(me: BoatState, want: number): number {
    const { map } = this.world.config;
    const under = isUnder(me);
    const minDepth = under ? this.world.config.dive.minDepth + 0.5 : 1.2;
    const base = me.heading + clamp(wrap(want - me.heading), -1.9, 1.9);
    let best = base, bestCost = Infinity, clear = Infinity;
    // A boat cannot turn on the spot. This is the circle it sails at this speed.
    const speed = Math.hypot(me.vx, me.vz), round = Math.max(3, speed / (this.world.config.boats[me.type].turnRate * 0.8));
    const sea = this.world.sea(), pool = this.world.config.match.whirlpool.radius * 0.55;
    for (let i = 0; i < 13; i++) {
      const off = Math.ceil(i / 2) * (i % 2 ? 1 : -1) * 0.26;
      const h = base + off;
      let cost = Math.abs(off) * 6 + Math.abs(wrap(h - me.heading)) * 0.5, first = Infinity;
      const swing = wrap(h - me.heading), way = swing < 0 ? -1 : 1;
      for (const [d, weight] of AHEAD) {
        // First along the circle, then straight on.
        const a = Math.min(Math.abs(swing), d / round), to = me.heading + way * a, rest = d - a * round;
        const x = me.x + round * way * (Math.cos(me.heading) - Math.cos(to)) + Math.sin(to) * rest;
        const z = me.z + round * way * (Math.sin(to) - Math.sin(me.heading)) + Math.cos(to) * rest;
        const solid = obstacleAt(map, x, z, 2.6, under ? 'divers' : 'boats');
        // Thin ice costs some speed and a little health, so go around if that is easy.
        const thin = solid?.breaks && this.world.config.breaks[solid.breaks]!.ram;
        if (this.world.depthAt(x, z) < minDepth || (solid && !thin)) { cost += weight; first = Math.min(first, d); }
        else if (thin) cost += weight * (speed > thin + 2 && me.health > 35 ? 0.3 : 0.85);
        if (!under && this.world.fires.some((f) => Math.hypot(f.x - x, f.z - z) < f.radius + 1)) cost += weight * 0.8;
        if (this.world.pieces.some((p) => p.state === 'fuse' && Math.hypot(p.atX - x, p.atZ - z) < (this.world.config.breaks[p.kind]!.blast ? 24 : p.kind === 'pier' || this.world.config.breaks[p.kind]!.calve ? 13 : 6))) cost += weight * 0.8;
        if (Math.hypot(x, z) > map.radius - 4) cost += weight * 0.6;
        if (map.dam && sea.marked && z > map.dam.z - 24) cost += weight * 0.7;
        if (sea.whirl > 0 && Math.hypot(x - sea.whirlX, z - sea.whirlZ) < pool) cost += weight * 0.8;
        if (this.world.mines.some((m) => this.world.foe(m.by, me) && Math.hypot(m.x - x, m.z - z) < 5.5)) cost += weight * 0.7 * this.settings.skill;
      }
      if (cost < bestCost) { bestCost = cost; best = h; clear = first; }
    }
    // Slow down when even the best way is too tight, because a slow boat turns in less room.
    this.pace = clear < 10 ? (speed > 9 ? -0.5 : 0.35) : clear < 16 ? 0.35 : clear < 23 ? 0.7 : 1;
    return best;
  }

  private drive(me: BoatState): BoatInput {
    const off = wrap(this.wish - me.heading);
    // Steering right lowers the heading.
    let steer = clamp(-off * 2.6, -1, 1);
    let throttle = Math.min(this.pace, Math.abs(off) > 1.7 ? 0.55 : 1);

    // Wait at the fort guns instead of sailing through.
    const guns = this.world.guns;
    const waiting = !!guns && this.plan.kind === 'zone' && this.plan.x === guns.x && this.plan.z === guns.z && Math.hypot(me.x - guns.x, me.z - guns.z) < guns.radius;
    if (waiting) throttle = Math.min(throttle, 0.22);

    // Wriggle free after getting stuck.
    const speed = Math.hypot(me.vx, me.vz);
    this.stuckFor = speed < 3 && !me.airborne && !waiting ? this.stuckFor + STEP : 0;
    if (this.stuckFor > 1.1) { this.backFor = 0.9; this.stuckFor = 0; }
    if (this.backFor > 0) { this.backFor -= STEP; throttle = -1; steer = -steer || 1; }

    if (this.diveFor > 0) this.diveFor -= STEP;
    const picked = aimTarget(this.world, me);
    let fire = false;
    if (picked && canBeHit(me) && this.pauseFire <= 0 && Math.abs(picked.turn) < this.settings.fireAngle * DEG && me.reload <= 0 && this.clearLine(me, picked.boat)) {
      fire = true;
      // People do not fire on every single beat.
      this.pauseFire = this.world.config.combat.cannon.reload + this.random() * 1.6 * (1.1 - this.settings.skill);
    }
    if (!fire && canBeHit(me) && this.pauseFire <= 0 && me.reload <= 0 && (this.fuelShot(me) || this.oilShot(me) || this.shipShot(me))) { fire = true; this.pauseFire = 0.7; }
    const item = this.useItem;
    this.useItem = false;
    return { steer, throttle, drift: this.drift && this.backFor <= 0, dive: this.diveFor > 0, fire, item };
  }
}
