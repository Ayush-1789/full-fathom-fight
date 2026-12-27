import { clamp } from '../core/math';
import type { BoatInput } from '../core/types';
import type { Controller } from '../session/localSession';
import type { Keyboard } from './keyboard';
import type { Touch } from './touch';

/** The person at this device, with keys, mouse and touch together. */
export class Player implements Controller {
  /** The last throttle sent, for the engine sound. */
  throttle = 0;

  constructor(readonly boatId: number, private readonly keyboard: Keyboard, private readonly touch: Touch) {}

  set enabled(on: boolean) {
    this.keyboard.enabled = this.touch.enabled = on;
    this.keyboard.release();
    this.touch.release();
  }

  /** Whether fire is held right now, also while the boat is sunk. */
  wantsFire(): boolean {
    return this.keyboard.read().fire || this.touch.read().fire;
  }

  read(): BoatInput {
    const k = this.keyboard.read(), t = this.touch.read();
    this.throttle = clamp(k.throttle + t.throttle, -1, 1);
    return {
      steer: clamp(k.steer + t.steer, -1, 1), throttle: this.throttle,
      drift: k.drift || t.drift, dive: k.dive || t.dive, fire: k.fire || t.fire, item: k.item || t.item,
    };
  }
}
