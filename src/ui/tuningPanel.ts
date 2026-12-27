import GUI from 'lil-gui';
import type { GameConfig, GameEvent } from '../core/types';
import type { BotSettings } from '../data';
import type { LocalSession } from '../session/localSession';
import type { GameRenderer } from '../render/gameRenderer';

/** Live sliders for testing. They change the running game's copy of the data files. */
export class TuningPanel {
  private readonly gui = new GUI({ title: 'Tuning (T to hide)', width: 300 });
  private readonly last = { dive: 'No dive yet', average: 'No dive yet', performance: '' };
  private readonly dives: { time: number; distance: number }[] = [];

  constructor(
    config: GameConfig, private readonly renderer: GameRenderer, session: LocalSession, bots: BotSettings,
    refill: () => void, private readonly me: number, say: (text: string) => void,
  ) {
    const boat = config.boats.balanced;
    const { dive, handling, sea, combat } = config;

    const f = this.gui.addFolder('Fight');
    f.add(bots, 'count', 0, bots.maxBoats - 1, 1).name('Bots').onChange(refill);
    f.add(bots, 'skill', 0, 1, 0.05).name('Bot skill');
    f.add(session, 'lagMs', { Off: 0, '50 ms': 50, '100 ms': 100, '150 ms': 150, '200 ms': 200, '300 ms': 300 }).name('Fake internet lag');

    const c = this.gui.addFolder('Weapons').close();
    c.add(combat.cannon, 'damage', 1, 50, 1).name('Cannon damage');
    c.add(combat.cannon, 'reload', 0.2, 2, 0.05).name('Cannon reload (s)');
    c.add(combat.cannon, 'range', 15, 90, 1).name('Cannon range (m)');
    c.add(combat.cannon, 'speed', 40, 160, 5).name('Shell speed (m/s)');
    c.add(combat.cannon, 'assistTurn', 0, 20, 0.5).name('Aim assist (degrees)');
    c.add(combat.ram, 'minSpeed', 4, 24, 0.5).name('Ram from (m/s)');
    c.add(combat.ram, 'maxDamage', 10, 80, 1).name('Hardest ram');
    c.add(combat.surfacing, 'damage', 0, 50, 1).name('Surfacing damage');
    c.add(combat.surfacing, 'reach', 0.5, 5, 0.1).name('Surfacing reach (m)');
    c.add(combat.torpedo, 'damage', 5, 100, 1).name('Torpedo damage');
    c.add(combat.torpedo, 'speed', 20, 70, 1).name('Torpedo speed (m/s)');
    c.add(combat.mines, 'damage', 5, 100, 1).name('Mine damage');
    c.add(combat.crates, 'returnTime', 1, 30, 1).name('Crates return (s)');

    const d = this.gui.addFolder('Dive timing').close();
    const limits = { '4 s': 4, '5 s': 5, '6 s': 6, '7 s': 7, '8 s': 8 };
    d.add(boat, 'maxDiveTime', limits).name('Test a preset');
    d.add(boat, 'maxDiveTime', 1.5, 10, 0.1).name('Longest dive (s)');
    d.add(dive, 'cooldown', 0, 25, 0.5).name('Cooldown (s)');
    d.add(dive, 'speedFactor', 0.4, 1.2, 0.05).name('Underwater speed');
    d.add(dive, 'bubbleTime', 0, 4, 0.1).name('Bubble time (s)');
    d.add(dive, 'foamWarningTime', 0, 1.4, 0.05).name('Foam warning (s)');
    d.add(renderer, 'enemyView').name('See it as an enemy');
    d.add(this.last, 'dive').name('Last dive').disable().listen();
    d.add(this.last, 'average').name('Average').disable().listen();

    const h = this.gui.addFolder('Driving').close();
    h.add(boat, 'topSpeed', 10, 45, 0.5).name('Top speed (m/s)');
    h.add(boat, 'accel', 5, 35, 0.5).name('Acceleration');
    h.add(boat, 'turnRate', 0.6, 3, 0.05).name('Turning');
    h.add(handling, 'driftTurn', 0.8, 2.2, 0.05).name('Drift turning');
    h.add(handling, 'driftGrip', 0.4, 5, 0.1).name('Drift grip');
    h.add(handling, 'driftSmallCharge', 0.3, 3, 0.1).name('Small boost after (s)');
    h.add(handling, 'driftLargeCharge', 0.6, 5, 0.1).name('Large boost after (s)');
    h.add(handling, 'boostLarge', 0.1, 1, 0.05).name('Large boost power');
    h.add(handling, 'boostTime', 0.5, 4, 0.1).name('Boost time (s)');

    const w = this.gui.addFolder('Waves').close();
    w.add(sea, 'amplitude', 0, 2, 0.05).name('Wave height');
    w.add(handling, 'waveRide', 0, 90, 1).name('Wave push');
    w.add(handling, 'launchPop', 0.8, 2, 0.05).name('Jump strength');
    w.add(handling, 'gravity', 6, 30, 0.5).name('Gravity');

    const actions = {
      copy: () => {
        const text = JSON.stringify({ 'boats.json (balanced)': boat, 'dive.json': dive, 'combat.json': combat, 'handling.json': handling, 'sea.json': sea }, null, 2);
        navigator.clipboard.writeText(text).then(
          () => say('Settings copied'),
          () => { console.log(text); say('Copy blocked. Printed to console'); },
        );
      },
      reset: () => {
        this.gui.reset();
        this.gui.controllersRecursive().forEach((c) => c.updateDisplay());
        say('Settings reset');
      },
    };
    this.gui.add(actions, 'copy').name('Copy my settings');
    this.gui.add(actions, 'reset').name('Reset to file values');
    this.gui.add(this.last, 'performance').name('Speed').disable().listen();

    // The preset menu and the slider share one value, so keep both in step.
    d.onChange(() => d.controllers.forEach((c) => c.updateDisplay()));
    // Give the keys back to the boat after using a slider.
    this.gui.onFinishChange(() => (document.activeElement as HTMLElement | null)?.blur());
    // Folded at first, so it does not cover the fight.
    this.gui.close();
    setInterval(() => {
      this.last.performance = `${Math.round(1000 / this.renderer.frameMs)} fps, ${this.renderer.qualityName}`;
    }, 500);
  }

  show(on: boolean): void {
    this.gui.show(on);
  }

  toggle(): void {
    this.gui.show(this.gui._hidden);
  }

  onEvent(e: GameEvent): void {
    if (e.type !== 'surfaced' || e.boat !== this.me) return;
    this.dives.push(e);
    const n = this.dives.length;
    const mean = (k: 'time' | 'distance') => this.dives.reduce((s, x) => s + x[k], 0) / n;
    this.last.dive = `${e.time.toFixed(1)} s, ${Math.round(e.distance)} m`;
    this.last.average = `${mean('time').toFixed(1)} s, ${Math.round(mean('distance'))} m (${n})`;
  }
}
