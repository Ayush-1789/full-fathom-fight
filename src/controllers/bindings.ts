export type Action = 'ahead' | 'back' | 'left' | 'right' | 'fire' | 'item' | 'drift' | 'dive' | 'newFight' | 'mute' | 'pause';

export const ACTIONS: readonly { id: Action; name: string }[] = [
  { id: 'ahead', name: 'Go forward' },
  { id: 'back', name: 'Brake and reverse' },
  { id: 'left', name: 'Steer left' },
  { id: 'right', name: 'Steer right' },
  { id: 'fire', name: 'Fire cannon' },
  { id: 'item', name: 'Use crate weapon' },
  { id: 'drift', name: 'Drift' },
  { id: 'dive', name: 'Dive' },
  { id: 'newFight', name: 'New match (hold)' },
  { id: 'mute', name: 'Mute' },
  { id: 'pause', name: 'Pause' },
];

export type Keys = Record<Action, [string, string]>;

export const DEFAULT_KEYS: Readonly<Keys> = {
  ahead: ['KeyW', 'ArrowUp'],
  back: ['KeyS', 'ArrowDown'],
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  fire: ['KeyJ', 'Mouse0'],
  item: ['KeyL', 'Mouse2'],
  drift: ['Space', 'ShiftLeft'],
  dive: ['KeyK', 'KeyX'],
  newFight: ['KeyR', ''],
  mute: ['KeyM', ''],
  pause: ['KeyP', ''],
};

const STORE = 'full-fathom-fight-keys';
const NAMES: Record<string, string> = {
  Space: 'Space', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', ShiftLeft: 'Left Shift', ShiftRight: 'Right Shift',
  Mouse0: 'Left mouse', Mouse1: 'Middle mouse', Mouse2: 'Right mouse', Mouse3: 'Mouse 4', Mouse4: 'Mouse 5', CapsLock: 'Caps Lock',
  Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\', BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', Backquote: '`',
};

const copy = (k: Readonly<Keys>): Keys => Object.fromEntries(ACTIONS.map(({ id }) => [id, [...k[id]]])) as Keys;

/** Which keys and mouse buttons do what. Two for each action, kept between visits. */
export class Bindings {
  keys: Keys = copy(DEFAULT_KEYS);
  onChange: () => void = () => {};
  /** Letters as printed on this keyboard, where the browser can tell. */
  private printed: { get(code: string): string | undefined } | null = null;

  constructor(private readonly store: Pick<Storage, 'getItem' | 'setItem'> | null) {
    try {
      const saved = JSON.parse(store?.getItem(STORE) ?? '{}') as Partial<Keys>;
      for (const { id } of ACTIONS) {
        const k = saved[id];
        if (Array.isArray(k) && k.length === 2 && k.every((c) => typeof c === 'string')) this.keys[id] = [k[0], k[1]];
      }
    } catch { /* Damaged or blocked storage. The defaults are fine. */ }
  }

  async readLayout(): Promise<void> {
    const kb = (navigator as { keyboard?: { getLayoutMap?(): Promise<Map<string, string>> } }).keyboard;
    try {
      this.printed = (await kb?.getLayoutMap?.()) ?? null;
      if (this.printed) this.onChange();
    } catch { /* Not allowed here. Plain names still work. */ }
  }

  /** Escape always pauses, and browser shortcuts must keep working. */
  static allowed(code: string): boolean {
    return code !== '' && !/^(Escape|Control|Alt|Meta|OS|F\d|ContextMenu|Unidentified|BrowserBack|Tab$)/.test(code);
  }

  /** Puts a key on an action. If another action had it, the two swap, so nothing is left without a key. */
  set(action: Action, slot: 0 | 1, code: string): Action | null {
    if (!Bindings.allowed(code)) return null;
    const old = this.keys[action][slot];
    let from: Action | null = null;
    for (const { id } of ACTIONS) {
      for (const s of [0, 1] as const) {
        if (this.keys[id][s] !== code || (id === action && s === slot)) continue;
        this.keys[id][s] = old;
        if (id !== action) from = id;
      }
    }
    this.keys[action][slot] = code;
    this.save();
    return from;
  }

  reset(): void {
    this.keys = copy(DEFAULT_KEYS);
    this.save();
  }

  private save(): void {
    try { this.store?.setItem(STORE, JSON.stringify(this.keys)); } catch { /* Not saved. Still works for this visit. */ }
    this.onChange();
  }

  actionOf(code: string): Action | null {
    return code ? ACTIONS.find(({ id }) => this.keys[id].includes(code))?.id ?? null : null;
  }

  name(code: string): string {
    if (!code) return '';
    const letter = this.printed?.get(code);
    if (letter?.trim() && /^(Key|Digit|Semi|Quo|Com|Per|Sla|Back|Brac|Min|Equ|Intl)/.test(code)) return letter.toUpperCase();
    return NAMES[code] ?? code.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ');
  }

  /** The names of an action's keys, for the screen. */
  names(action: Action): string[] {
    return this.keys[action].filter(Boolean).map((c) => this.name(c));
  }
}
