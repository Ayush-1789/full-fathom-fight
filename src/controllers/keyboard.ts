import type { BoatInput } from '../core/types';
import type { Controller } from '../session/localSession';

const KEYS = {
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  ahead: ['KeyW', 'ArrowUp'],
  back: ['KeyS', 'ArrowDown'],
  drift: ['Space'],
  dive: ['KeyK', 'KeyX'],
  fire: ['KeyJ', 'KeyZ', 'Mouse0'],
  item: ['KeyL', 'KeyC', 'Mouse2'],
};

/** Turns held keys into boat inputs. */
export class KeyboardController implements Controller {
  enabled = false;
  /** The last throttle sent, for the engine sound. */
  throttle = 0;
  private readonly held = new Set<string>();
  /** Keys tapped since the last step, so a very quick tap is never lost. */
  private readonly tapped = new Set<string>();

  constructor(readonly boatId: number) {
    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const known = Object.values(KEYS).some((k) => k.includes(e.code));
      const typing = e.target instanceof HTMLInputElement && e.target.type !== 'range' && e.target.type !== 'checkbox';
      if (!known || typing) return;
      if (this.enabled) e.preventDefault();
      if (!e.repeat) this.tapped.add(e.code);
      this.held.add(e.code);
    });
    addEventListener('keyup', (e) => this.held.delete(e.code));
    // The mouse only counts on the water itself, not on panels and buttons.
    addEventListener('mousedown', (e) => {
      if (!this.enabled || !(e.target instanceof HTMLCanvasElement)) return;
      this.tapped.add(`Mouse${e.button}`);
      this.held.add(`Mouse${e.button}`);
    });
    addEventListener('mouseup', (e) => this.held.delete(`Mouse${e.button}`));
    addEventListener('contextmenu', (e) => { if (e.target instanceof HTMLCanvasElement) e.preventDefault(); });
    addEventListener('blur', () => this.release());
  }

  release(): void {
    this.held.clear();
    this.tapped.clear();
  }

  read(): BoatInput {
    const on = (codes: string[]) => (this.enabled && codes.some((c) => this.held.has(c) || this.tapped.has(c)) ? 1 : 0);
    const input: BoatInput = {
      steer: on(KEYS.right) - on(KEYS.left),
      throttle: on(KEYS.ahead) - on(KEYS.back),
      drift: on(KEYS.drift) === 1,
      dive: on(KEYS.dive) === 1,
      fire: on(KEYS.fire) === 1,
      item: on(KEYS.item) === 1,
    };
    this.tapped.clear();
    this.throttle = input.throttle;
    return input;
  }
}
