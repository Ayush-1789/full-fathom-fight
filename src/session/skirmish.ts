import { BotController } from '../controllers/bot';
import { seededRandom } from '../core/math';
import type { BoatType, MatchMode } from '../core/types';
import type { World } from '../core/world';
import { ROSTER, type BotSettings } from '../data';
import type { Controller, LocalSession } from './localSession';

const TYPES: readonly BoatType[] = ['light', 'balanced', 'heavy'];

/** Fills the bay with bots and starts matches. Boat 0 is the player. */
export class Skirmish {
  /** The boat the player picked. */
  type: BoatType = 'balanced';
  mode: MatchMode = 'solo';
  private friends: number[] = [];
  private bots: BotController[] = [];
  private driver: Controller;

  constructor(private readonly world: World, private readonly session: LocalSession, private readonly player: Controller, readonly settings: BotSettings) {
    this.driver = player;
  }

  /** Starts a match with a timer. In a demo there is no timer, and a bot drives the player's boat too. */
  restart(demo = false): void {
    this.driver = demo ? new BotController(this.player.boatId, this.world, this.settings, 'chaser', this.world.seed) : this.player;
    if (demo) this.world.clear(); else this.world.startMatch(this.mode);
    // Other captains join the player's side in every match.
    const random = seededRandom(this.world.seed + this.world.round * 977);
    const ids = Array.from({ length: this.settings.maxBoats - 1 }, (_, i) => i + 1).map((id) => ({ id, at: random() }));
    this.friends = ids.sort((a, b) => a.at - b.at).slice(0, this.settings.maxBoats / 2 - 1).map((o) => o.id);
    const { spawn, spawns } = this.world.config.map;
    const start = this.world.mode === 'solo' ? spawn : [...spawns].sort((a, b) => a.x - b.x)[0]!;
    this.world.addBoat(this.player.boatId, this.type, { ...start, heading: Math.atan2(-start.x, -start.z) }, this.teamOf(this.player.boatId));
    this.bots = [];
    this.fill();
    this.session.reset();
  }

  /** The player's side is team 0. Alone, everyone is their own team. */
  private teamOf(id: number): number {
    if (this.world.mode === 'solo') return id;
    return id === this.player.boatId || this.friends.includes(id) ? 0 : 1;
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

  /** Adds or removes bots to match the setting, without disturbing the others. */
  fill(): void {
    const { spawns } = this.world.config.map;
    // Captains mostly take their usual boat, and now and then another one.
    const random = seededRandom(this.world.seed + this.world.round * 131);
    // The player's team starts in the west, the other in the east.
    const west = [...spawns].sort((a, b) => a.x - b.x);
    while (this.bots.length > this.settings.count) this.world.removeBoat(this.bots.pop()!.boatId);
    while (this.bots.length < this.settings.count) {
      const id = this.bots.length + 1;
      const captain = ROSTER[id]!, team = this.teamOf(id);
      const mates = this.world.boats.filter((b) => b.team === team).length;
      const s = this.world.mode === 'solo' ? spawns[id % spawns.length]! : team === 0 ? west[mates]! : west[west.length - 1 - mates]!;
      const usual = random() < 0.65, other = TYPES[Math.floor(random() * TYPES.length)]!;
      this.world.addBoat(id, usual ? captain.boat! : other, { ...s, heading: Math.atan2(-s.x, -s.z) }, team);
      const bot = new BotController(id, this.world, this.settings, captain.style!, this.world.seed + this.world.round, captain.habits);
      bot.crowd = (target) => this.bots.filter((o) => o !== bot && o.target === target && this.teamOf(o.boatId) === team).length;
      this.bots.push(bot);
    }
    this.session.controllers = [this.driver, ...this.bots];
  }
}
