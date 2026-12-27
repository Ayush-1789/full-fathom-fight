import { clamp } from '../core/math';
import { IDLE_INPUT, type BoatInput } from '../core/types';
import { stickInput } from './stick';

type Button = 'fire' | 'item' | 'drift' | 'dive';
/** The element of each button. Item and dive are the HUD's own gauges. */
const BUTTONS: Record<Button, string> = { fire: 'touch-fire', item: 'item', drift: 'touch-drift', dive: 'dive' };
const STORE = 'full-fathom-fight-touch';
const REACH = 56;

interface Layout { size: number; mirror: boolean; places: Partial<Record<Button, { x: number; y: number }>> }
const fresh = (): Layout => ({ size: 1, mirror: false, places: {} });

/** Thumbstick and buttons for phones and tablets. Buttons can be moved and resized. */
export class Touch {
  enabled = false;
  /** Whether touch is in use now. A key press turns it off again. */
  on = matchMedia('(pointer: coarse)').matches;
  onSwitch: () => void = () => {};
  editing = false;
  layout: Layout = fresh();
  private readonly held = new Set<Button>();
  private readonly tapped = new Set<Button>();
  private stick = { id: -1, x0: 0, y0: 0, x: 0, y: 0 };
  private readonly zone = document.getElementById('stick-zone')!;
  private readonly base = document.getElementById('stick')!;
  private readonly knob = document.getElementById('stick-knob')!;

  constructor() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) ?? '{}') as Partial<Layout>;
      this.layout = { ...fresh(), ...saved, places: { ...saved.places } };
    } catch { /* The defaults are fine. */ }
    this.apply();
    addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') this.use(true); }, true);
    // Stops zooming, scrolling and the fake mouse clicks phones send after a touch.
    for (const id of ['game', 'touch', 'hud']) document.getElementById(id)!.addEventListener('touchstart', (e) => { if (!(e.target as Element).closest('button')) e.preventDefault(); }, { passive: false });
    this.watchStick();
    for (const [name, id] of Object.entries(BUTTONS) as [Button, string][]) this.watchButton(name, document.getElementById(id)!);
    addEventListener('blur', () => this.release());
  }

  use(on: boolean): void {
    if (this.on === on) return;
    this.on = on;
    this.release();
    this.apply();
    this.onSwitch();
  }

  private watchStick(): void {
    const move = (e: PointerEvent) => {
      if (e.pointerId !== this.stick.id) return;
      const r = REACH * this.layout.size;
      const dx = e.clientX - this.stick.x0, dy = e.clientY - this.stick.y0;
      const far = Math.max(1, Math.hypot(dx, dy) / r);
      this.stick.x = dx / far / r;
      this.stick.y = dy / far / r;
      this.knob.style.transform = `translate(${dx / far}px, ${dy / far}px)`;
    };
    this.zone.addEventListener('pointerdown', (e) => {
      if (!this.enabled || this.stick.id >= 0) return;
      this.zone.setPointerCapture(e.pointerId);
      this.stick = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, y: 0 };
      // The stick appears under the thumb, wherever that lands.
      this.base.style.left = `${e.clientX}px`;
      this.base.style.top = `${e.clientY}px`;
      this.base.classList.add('held');
    });
    this.zone.addEventListener('pointermove', move);
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) this.zone.addEventListener(type, (e) => { if (e.pointerId === this.stick.id) this.letGo(); });
  }

  private letGo(): void {
    this.stick = { id: -1, x0: 0, y0: 0, x: 0, y: 0 };
    this.base.classList.remove('held');
    this.base.style.left = this.base.style.top = this.knob.style.transform = '';
  }

  private watchButton(name: Button, e: HTMLElement): void {
    let grab: { dx: number; dy: number } | null = null;
    e.addEventListener('pointerdown', (p) => {
      if (!this.on || (!this.enabled && !this.editing)) return;
      e.setPointerCapture(p.pointerId);
      e.classList.add('held');
      if (this.editing) {
        const r = e.getBoundingClientRect();
        grab = { dx: r.left + r.width / 2 - p.clientX, dy: r.top + r.height / 2 - p.clientY };
        return;
      }
      this.held.add(name);
      this.tapped.add(name);
    });
    e.addEventListener('pointermove', (p) => {
      if (!grab) return;
      const r = e.getBoundingClientRect();
      this.layout.places[name] = {
        x: clamp((p.clientX + grab.dx) / innerWidth, r.width / 2 / innerWidth, 1 - r.width / 2 / innerWidth),
        y: clamp((p.clientY + grab.dy) / innerHeight, r.height / 2 / innerHeight, 1 - r.height / 2 / innerHeight),
      };
      this.apply();
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
      e.addEventListener(type, () => {
        if (grab) this.save();
        grab = null;
        e.classList.remove('held');
        this.held.delete(name);
      });
    }
  }

  /** Puts the layout on the page. Buttons nobody moved keep their place from the style sheet. */
  apply(): void {
    const { classList, style } = document.body;
    classList.toggle('touch', this.on);
    classList.toggle('mirror', this.layout.mirror);
    style.setProperty('--ts', String(this.layout.size));
    for (const [name, id] of Object.entries(BUTTONS) as [Button, string][]) {
      const p = this.on ? this.layout.places[name] : undefined;
      const s = document.getElementById(id)!.style;
      s.left = p ? `${p.x * 100}%` : '';
      s.top = p ? `${p.y * 100}%` : '';
      s.right = s.bottom = p ? 'auto' : '';
      s.translate = p ? '-50% -50%' : '';
    }
  }

  save(): void {
    this.apply();
    try { localStorage.setItem(STORE, JSON.stringify(this.layout)); } catch { /* Not saved. Still works for this visit. */ }
  }

  reset(): void {
    this.layout = fresh();
    this.save();
  }

  release(): void {
    this.held.clear();
    this.tapped.clear();
    this.letGo();
  }

  read(): BoatInput {
    if (!this.enabled || !this.on) return { ...IDLE_INPUT };
    const on = (b: Button) => this.held.has(b) || this.tapped.has(b);
    const input: BoatInput = { ...stickInput(this.stick.x, this.stick.y), drift: on('drift'), dive: on('dive'), fire: on('fire'), item: on('item') };
    this.tapped.clear();
    return input;
  }
}
