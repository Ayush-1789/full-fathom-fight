import { BotController } from '../controllers/bot';
import { seededRandom } from '../core/math';
import type { BoatType, MatchMode } from '../core/types';
import type { World } from '../core/world';
import { ROSTER, type BotSettings } from '../data';
import type { Controller, LocalSession } from './localSession';

const TYPES: readonly BoatType[] = ['light', 'balanced', 'heavy'];

/** A person on another device. */
export interface Seat { type: BoatType; team: number; driver: Controller }

/** Other people in the match. Bots take the places that are left, or nobody does. Without an own team nobody plays at this device, as on a server. */
export interface Party { ownTeam: number | null; bots: boolean; seats: Seat[] }

/** Fills the bay with people and bots and starts matches. Boat 0 is the player at this device. */
export class Skirmish {
  /** The boat the player picked. */
  type: BoatType = 'balanced';
  mode: MatchMode = 'solo';
  party: Party | null = null;
  /** The captain with a score to settle with the player. Only when playing alone. */
  rival = -1;
  private demo = false;
  private readonly teams = new Map<number, number>();
  private bots: BotController[] = [];
  private driver: Controller;

  constructor(private readonly world: World, private readonly session: LocalSession, private readonly player: Controller, readonly settings: BotSettings) {
    this.driver = player;
  }

  /** The other people, except behind the menu. */
  private get others(): Seat[] {
    return this.demo ? [] : this.party?.seats ?? [];
  }

  /** Boat 0 is as free as the others. */
  private get unmanned(): boolean {
    return !this.demo && this.party?.ownTeam === null;
  }

  private get angry(): boolean { return !this.demo && !this.party && this.rival > 0; }

  private get ids(): number[] {
    return Array.from({ length: this.settings.maxBoats }, (_, i) => i).filter((id) => this.unmanned || id !== this.player.boatId);
  }

  /** Starts a match with a timer. In a demo there is no timer, and a bot drives the player's boat too. */
  restart(demo = false): void {
    this.demo = demo;
    this.driver = demo ? new BotController(this.player.boatId, this.world, this.settings, 'chaser', this.world.seed) : this.player;
    if (demo) this.world.clear(); else this.world.startMatch(this.mode);
    this.pickTeams();
    const { spawn, spawns } = this.world.config.map, me = this.player.boatId;
    if (this.unmanned) { /* Only the others. */ }
    else if (this.world.mode === 'solo') this.put(me, this.type, spawn);
    else this.put(me, this.type, [...spawns].sort((a, b) => (a.x - b.x) * (this.teamOf(me) === 0 ? 1 : -1))[0]!);
    for (const s of this.others) this.put(s.driver.boatId, s.type, this.startOf(s.driver.boatId));
    this.bots = [];
    this.fill();
    this.session.reset();
  }

  private pickTeams(): void {
    this.teams.clear();
    const me = this.player.boatId, half = this.settings.maxBoats / 2;
    // Other captains join the player's side in every match.
    const random = seededRandom(this.world.seed + this.world.round * 977);
    const ids = this.ids.map((id) => ({ id, at: random() })).sort((a, b) => a.at - b.at).map((o) => o.id);
    const count = [0, 0];
    const join = (id: number, team: number) => { this.teams.set(id, team); count[team]!++; };
    if (!this.unmanned) join(me, this.demo ? 0 : this.party?.ownTeam ?? 0);
    for (const s of this.others) join(s.driver.boatId, s.team);
    if (this.angry && ids.includes(this.rival)) join(this.rival, 1);
    for (const id of ids) if (!this.teams.has(id)) join(id, count[0]! < half ? 0 : 1);
  }

  /** Alone, everyone is their own team. */
  private teamOf(id: number): number {
    return this.world.mode === 'solo' ? id : this.teams.get(id) ?? 1;
  }

  /** The first team starts in the west, the other in the east. */
  private startOf(id: number): { x: number; z: number } {
    const { spawns } = this.world.config.map;
    if (this.world.mode === 'solo') return spawns[id % spawns.length]!;
    const team = this.teamOf(id), mates = this.world.boats.filter((b) => b.team === team && b.id !== id).length;
    return [...spawns].sort((a, b) => (a.x - b.x) * (team === 0 ? 1 : -1))[mates]!;
  }

  private put(id: number, type: BoatType, at: { x: number; z: number }): void {
    this.world.addBoat(id, type, { x: at.x, z: at.z, heading: Math.atan2(-at.x, -at.z) }, this.teamOf(id));
  }

  /** Shows another boat behind the menu. */
  choose(type: BoatType): void {
    this.type = type;
    const old = this.world.boats.find((b) => b.id === this.player.boatId);
    if (!old || old.type === type) return;
    const b = this.world.addBoat(old.id, type, old);
    b.vx = old.vx;
    b.vz = old.vz;
  }

  private makeBot(id: number): BotController {
    const captain = ROSTER[id]!;
    const bot = new BotController(id, this.world, this.settings, captain.style!, this.world.seed + this.world.round, captain.habits);
    if (this.angry && id === this.rival) bot.grudge = this.player.boatId;
    bot.crowd = (target) => this.bots.filter((o) => o !== bot && o.target === target && this.teamOf(o.boatId) === this.teamOf(id)).length;
    return bot;
  }

  /** Adds or removes bots to match the setting, without disturbing the others. */
  fill(): void {
    // Captains mostly take their usual boat, and now and then another one.
    const random = seededRandom(this.world.seed + this.world.round * 131);
    const people = this.others.map((s) => s.driver.boatId), party = this.demo ? null : this.party;
    const free = this.ids.filter((id) => !people.includes(id));
    // Only a few behind the menu, so the player's boat has room.
    const ids = free.slice(0, party ? (party.bots ? free.length : 0) : this.demo ? Math.min(3, this.settings.count) : this.settings.count);
    for (const b of this.bots) if (!ids.includes(b.boatId) && !people.includes(b.boatId)) this.world.removeBoat(b.boatId);
    this.bots = this.bots.filter((b) => ids.includes(b.boatId));
    for (const id of ids) {
      if (this.bots.some((b) => b.boatId === id)) continue;
      const usual = random() < 0.65, other = TYPES[Math.floor(random() * TYPES.length)]!;
      this.put(id, usual ? ROSTER[id]!.boat! : other, this.startOf(id));
      this.bots.push(this.makeBot(id));
    }
    this.drive();
  }

  private drive(): void {
    this.session.controllers = [...(this.unmanned ? [] : [this.driver]), ...this.others.map((s) => s.driver), ...this.bots];
  }

  /** Someone joins during a match. They get back the boat they had, or start in a new one. */
  join(seat: Seat, back: boolean): void {
    const id = seat.driver.boatId, old = this.world.boats.find((b) => b.id === id);
    this.party!.seats.push(seat);
    this.bots = this.bots.filter((b) => b.boatId !== id);
    if (!back || !old) {
      if (old) seat.team = old.team;
      this.teams.set(id, seat.team);
      this.put(id, seat.type, this.startOf(id));
      this.world.boats.find((b) => b.id === id)!.safeFor = this.world.config.combat.respawn.protection;
    }
    this.drive();
  }

  /** Someone left during a match. A bot takes over their boat, with its score. */
  leave(id: number): void {
    this.party!.seats = this.party!.seats.filter((s) => s.driver.boatId !== id);
    if (this.party!.bots) this.bots.push(this.makeBot(id));
    else this.world.removeBoat(id);
    this.drive();
  }
}
