import { IDLE_INPUT, type BoatInput } from '../core/types';
import type { Action, Bindings } from './bindings';

/** Turns held keys and mouse buttons into boat inputs. */
export class Keyboard {
  enabled = false;
  /** Called on any key press, so the screen can leave touch mode. */
  onUse: () => void = () => {};
  private readonly held = new Set<string>();
  /** Keys tapped since the last step, so a very quick tap is never lost. */
  private readonly tapped = new Set<string>();

  constructor(private readonly bindings: Bindings) {
    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const typing = e.target instanceof HTMLInputElement && e.target.type !== 'range' && e.target.type !== 'checkbox';
      if (typing || !bindings.actionOf(e.code)) return;
      if (this.enabled) { e.preventDefault(); this.onUse(); }
      if (!e.repeat) this.tapped.add(e.code);
      this.held.add(e.code);
    });
    addEventListener('keyup', (e) => this.held.delete(e.code));
    // The mouse only counts on the water itself, not on panels and buttons.
    addEventListener('mousedown', (e) => {
      if (!this.enabled || !(e.target instanceof HTMLCanvasElement)) return;
      const code = `Mouse${e.button}`;
      if (bindings.actionOf(code) && e.button > 0) e.preventDefault();
      this.tapped.add(code);
      this.held.add(code);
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
    if (!this.enabled) return { ...IDLE_INPUT };
    const on = (a: Action) => this.bindings.keys[a].some((c) => c !== '' && (this.held.has(c) || this.tapped.has(c)));
    const input: BoatInput = {
      steer: Number(on('right')) - Number(on('left')),
      throttle: Number(on('ahead')) - Number(on('back')),
      drift: on('drift'), dive: on('dive'), fire: on('fire'), item: on('item'),
    };
    this.tapped.clear();
    return input;
  }
}
