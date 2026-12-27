import { BotController } from '../controllers/bot';
import { seededRandom } from '../core/math';
import type { BoatType } from '../core/types';
import type { World } from '../core/world';
import { ROSTER, type BotSettings } from '../data';
import type { Controller, LocalSession } from './localSession';

const TYPES: readonly BoatType[] = ['light', 'balanced', 'heavy'];

/** Fills the bay with bots and starts matches. Boat 0 is the player. */
export class Skirmish {
  /** The boat the player picked. */
  type: BoatType = 'balanced';
  private bots: BotController[] = [];
  private driver: Controller;

  constructor(private readonly world: World, private readonly session: LocalSession, private readonly player: Controller, readonly settings: BotSettings) {
    this.driver = player;
  }

  /** Starts a match with a timer. In a demo there is no timer, and a bot drives the player's boat too. */
  restart(demo = false): void {
    this.driver = demo ? new BotController(this.player.boatId, this.world, this.settings, 'chaser', this.world.seed) : this.player;
    if (demo) this.world.clear(); else this.world.startMatch();
    this.world.addBoat(this.player.boatId, this.type);
    this.bots = [];
    this.fill();
    this.session.reset();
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
    // Every kind of bot gets every kind of boat, mixed anew for each match.
    const random = seededRandom(this.world.seed + this.world.round * 131);
    const first = Math.floor(random() * TYPES.length);
    while (this.bots.length > this.settings.count) this.world.removeBoat(this.bots.pop()!.boatId);
    while (this.bots.length < this.settings.count) {
      const id = this.bots.length + 1;
      const s = spawns[id % spawns.length]!;
      this.world.addBoat(id, TYPES[(first + id + Math.floor(id / 3)) % TYPES.length]!, { ...s, heading: Math.atan2(-s.x, -s.z) });
      const bot = new BotController(id, this.world, this.settings, ROSTER[id]!.style!, this.world.seed + this.world.round);
      bot.crowd = (target) => this.bots.filter((o) => o !== bot && o.target === target).length;
      this.bots.push(bot);
    }
    this.session.controllers = [this.driver, ...this.bots];
  }
}
