import type { GameEvent } from '../core/types';

const STORE = 'full-fathom-fight-vibration';

/** Vibration on phones. Heavy blows shake hard, small ones give a tick. iPhone browsers do not offer it. */
export class Haptics {
  static readonly possible = typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
  on = true;
  private busyUntil = 0;
  private strength = 0;

  constructor(public me: number, private readonly touching: () => boolean) {
    try { this.on = localStorage.getItem(STORE) !== 'off'; } catch { /* On by default. */ }
  }

  set(on: boolean): void {
    this.on = on;
    try { localStorage.setItem(STORE, on ? 'on' : 'off'); } catch { /* Not saved. */ }
    if (on) this.buzz(1, [40]);
  }

  /** A weaker buzz never cuts a stronger one short. */
  private buzz(strength: number, pattern: number[]): void {
    const now = performance.now();
    if (!Haptics.possible || !this.on || !this.touching() || (now < this.busyUntil && strength < this.strength)) return;
    this.strength = strength;
    this.busyUntil = now + pattern.reduce((a, b) => a + b, 0);
    navigator.vibrate(pattern);
  }

  /** `gap` is how far away it happened. */
  onEvent(e: GameEvent, gap = 0): void {
    if (e.type === 'break' && e.kind === 'rig' && gap < 80) this.buzz(4, [160, 60, 110]);
    if (((e.type === 'break' && (e.kind === 'pier' || e.kind === 'berg' || e.kind === 'wall')) || e.type === 'supplySunk') && gap < 45) this.buzz(3, [110, 50, 70]);
    if (e.type === 'crash' && gap < 14) this.buzz(3, [90]);
    if (e.type === 'break' && e.kind === 'floe' && e.boat === this.me && gap < 12) this.buzz(2, [45]);
    if (e.type === 'ram' && e.other === this.me && e.impact > 8) this.buzz(4, [130, 40, 90]);
    if (e.type === 'hit' && e.by === this.me && e.boat !== this.me && e.cause !== 'ram') this.buzz(1, [18]);
    if (e.boat !== this.me) return;
    switch (e.type) {
      case 'hit':
        if (e.by === this.me) break;
        if (e.cause === 'torpedo' || e.cause === 'mortar' || e.cause === 'blast' || e.cause === 'gun' || e.cause === 'wreck' || e.cause === 'icefall') this.buzz(5, [190, 50, 130]);
        else if (e.cause === 'ram' || e.cause === 'surfacing' || e.cause === 'wave') this.buzz(4, [130, 40, 90]);
        else if (e.cause === 'mine' || e.cause === 'rocket') this.buzz(3, [75]);
        else if (e.cause === 'shockwave') this.buzz(3, [90]);
        else this.buzz(2, [32]);
        break;
      case 'ram': if (e.impact > 8) this.buzz(3, [70]); break;
      case 'sink': this.buzz(6, [260, 60, 160]); break;
      case 'thrown': this.buzz(4, [130, 40, 90]); break;
      case 'gunsTaken': this.buzz(1, [30, 40, 30]); break;
      case 'pickup': this.buzz(1, [14]); break;
    }
  }
}
