import { BotController } from '../controllers/bot';
import type { World } from '../core/world';
import { ROSTER, type BotSettings } from '../data';
import type { Controller, LocalSession } from './localSession';

/** Fills the bay with bots and restarts fights. Boat 0 is the player. */
export class Skirmish {
  private bots: BotController[] = [];
  private driver: Controller;

  constructor(private readonly world: World, private readonly session: LocalSession, private readonly player: Controller, readonly settings: BotSettings) {
    this.driver = player;
  }

  /** Everyone starts again at full health with no points. In a demo a bot drives the player's boat too. */
  restart(demo = false): void {
    this.driver = demo ? new BotController(this.player.boatId, this.world, this.settings, 'chaser', this.world.seed) : this.player;
    this.world.clear();
    this.world.addBoat(this.player.boatId, 'balanced');
    this.bots = [];
    this.fill();
    this.session.reset();
  }

  /** Adds or removes bots to match the setting, without disturbing the others. */
  fill(): void {
    const { spawns } = this.world.config.map;
    while (this.bots.length > this.settings.count) this.world.removeBoat(this.bots.pop()!.boatId);
    while (this.bots.length < this.settings.count) {
      const id = this.bots.length + 1;
      const s = spawns[id % spawns.length]!;
      this.world.addBoat(id, 'balanced', { ...s, heading: Math.atan2(-s.x, -s.z) });
      const bot = new BotController(id, this.world, this.settings, ROSTER[id]!.style!, this.world.seed);
      bot.crowd = (target) => this.bots.filter((o) => o !== bot && o.target === target).length;
      this.bots.push(bot);
    }
    this.session.controllers = [this.driver, ...this.bots];
  }
}
