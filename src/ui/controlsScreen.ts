import { ACTIONS, Bindings, type Action } from '../controllers/bindings';
import type { Touch } from '../controllers/touch';

const get = (id: string) => document.getElementById(id)!;

/** Change any key, or on a phone move and resize the buttons. */
export class ControlsScreen {
  open = false;
  private waiting: { action: Action; slot: 0 | 1; button: HTMLButtonElement } | null = null;
  private quietUntil = 0;

  constructor(private readonly bindings: Bindings, private readonly touch: Touch) {
    get('controls-done').addEventListener('click', () => this.close());
    get('controls-reset').addEventListener('click', () => { this.stop(); bindings.reset(); this.draw(); this.note('Back to the standard keys'); });

    get('layout-done').addEventListener('click', () => this.close());
    get('layout-reset').addEventListener('click', () => { touch.reset(); this.readLayout(); });
    get('layout-size').addEventListener('input', (e) => { touch.layout.size = Number((e.target as HTMLInputElement).value); touch.save(); });
    get('layout-mirror').addEventListener('change', (e) => { touch.layout.mirror = (e.target as HTMLInputElement).checked; touch.layout.places = {}; touch.save(); });

    // These run before the game sees the key.
    addEventListener('keydown', (e) => {
      if (!this.open) return;
      e.stopImmediatePropagation();
      if (this.waiting) {
        e.preventDefault();
        if (e.code === 'Escape') this.stop();
        else this.choose(e.code);
      } else if (e.code === 'Escape') this.close();
    }, true);
    addEventListener('mousedown', (e) => {
      if (!this.waiting) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      this.choose(`Mouse${e.button}`);
    }, true);
    // The click or menu that follows a chosen mouse button is not meant for the page.
    for (const type of ['click', 'contextmenu', 'auxclick'] as const) {
      addEventListener(type, (e) => {
        if (performance.now() > this.quietUntil) return;
        e.preventDefault();
        e.stopImmediatePropagation();
      }, true);
    }
  }

  show(): void {
    this.open = true;
    if (this.touch.on) {
      this.touch.editing = true;
      document.body.dataset.panel = 'layout';
      this.readLayout();
    } else {
      document.body.dataset.panel = 'controls';
      this.note('');
      this.draw();
    }
  }

  close(): void {
    this.stop();
    this.open = this.touch.editing = false;
    delete document.body.dataset.panel;
  }

  private note(text: string): void {
    get('controls-note').textContent = text || 'Click a key, then press the new one. Mouse buttons work too.';
  }

  private readLayout(): void {
    (get('layout-size') as HTMLInputElement).value = String(this.touch.layout.size);
    (get('layout-mirror') as HTMLInputElement).checked = this.touch.layout.mirror;
  }

  private draw(): void {
    get('controls-list').replaceChildren(...ACTIONS.map(({ id, name }) => {
      const row = document.createElement('div');
      const label = document.createElement('span');
      label.textContent = name;
      row.append(label, ...([0, 1] as const).map((slot) => {
        const b = document.createElement('button');
        b.className = 'key';
        b.textContent = this.bindings.name(this.bindings.keys[id][slot]) || '–';
        b.setAttribute('aria-label', `${name}, key ${slot + 1}: ${b.textContent}`);
        b.addEventListener('click', () => {
          this.stop();
          this.waiting = { action: id, slot, button: b };
          b.textContent = 'Press a key';
          b.classList.add('waiting');
          this.note('Press the new key, or Esc to keep the old one.');
        });
        return b;
      }));
      return row;
    }));
  }

  private stop(): void {
    if (!this.waiting) return;
    this.waiting = null;
    this.note('');
    this.draw();
  }

  private choose(code: string): void {
    const { action, slot } = this.waiting!;
    if (code.startsWith('Mouse')) this.quietUntil = performance.now() + 400;
    if (!Bindings.allowed(code)) { this.note('The browser needs that key. Try another one.'); return; }
    const from = this.bindings.set(action, slot, code);
    this.waiting = null;
    this.draw();
    this.note(from ? `${this.bindings.name(code)} was used for "${ACTIONS.find((a) => a.id === from)!.name}". The two keys were swapped.` : 'Saved');
  }
}
