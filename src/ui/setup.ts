import type { BoatType, GameConfig } from '../core/types';
import { ROSTER } from '../data';
import type { World } from '../core/world';

const get = (id: string) => document.getElementById(id)!;
const STORE = 'full-fathom-fight-match';

export const BOATS: Record<BoatType, { name: string; line: string }> = {
  light: { name: 'Dart', line: 'Light and quick. Hit, then run.' },
  balanced: { name: 'Corsair', line: 'Good at everything.' },
  heavy: { name: 'Bulwark', line: 'Slow and tough. Rams hardest.' },
};

const make = (tag: string, className: string, text = '') => {
  const e = document.createElement(tag);
  if (className) e.className = className;
  e.textContent = text;
  return e;
};

/** The screen before a match, where the player picks a boat. The boat itself shows behind it. */
export class Setup {
  boat: BoatType = 'balanced';

  constructor(config: GameConfig, private readonly onBoat: (type: BoatType) => void) {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) ?? '{}') as { boat?: BoatType };
      if (saved.boat && saved.boat in BOATS) this.boat = saved.boat;
    } catch { /* The defaults are fine. */ }

    const list = get('boats'), all = Object.values(config.boats);
    const most = (k: 'health' | 'topSpeed' | 'turnRate' | 'ramDamage' | 'maxDiveTime') => Math.max(...all.map((b) => b[k]));
    for (const type of Object.keys(BOATS) as BoatType[]) {
      const stats = config.boats[type], card = make('button', 'choice') as HTMLButtonElement;
      card.dataset.value = type;
      card.append(make('b', '', BOATS[type].name), make('span', '', BOATS[type].line));
      const bars = make('div', 'stats');
      for (const [label, k] of [['Speed', 'topSpeed'], ['Turning', 'turnRate'], ['Hull', 'health'], ['Ram', 'ramDamage'], ['Dive', 'maxDiveTime']] as const) {
        const bar = make('div', 'bar'), fill = make('i', '');
        // Stretched, because small differences in these numbers feel large on the water.
        fill.style.transform = `scaleX(${Math.max(0.12, 1 - (1 - stats[k] / most(k)) * 1.9)})`;
        bar.append(fill);
        bars.append(make('span', '', label), bar);
      }
      card.append(bars);
      card.addEventListener('click', () => { this.boat = type; this.save(); this.show(); this.onBoat(type); });
      list.append(card);
    }
    this.show();
  }

  private save(): void {
    try { localStorage.setItem(STORE, JSON.stringify({ boat: this.boat })); } catch { /* Not saved. */ }
  }

  private show(): void {
    for (const c of get('boats').children as unknown as HTMLElement[]) c.setAttribute('aria-pressed', String(c.dataset.value === this.boat));
  }
}

/** Order on the scoreboard: most sinks, then fewest losses. */
export function standings(world: World) {
  return [...world.boats].sort((a, b) => b.sinks - a.sinks || a.deaths - b.deaths || a.id - b.id);
}

/** Fills the results at the end of a match. */
export function showResults(world: World, me: number): boolean {
  const order = standings(world), place = order.findIndex((b) => b.id === me) + 1;
  const best = order[0]!;
  get('over-title').textContent = place === 1 ? 'You won' : `${ROSTER[best.id]!.name} won`;
  const word = ['', '1st', '2nd', '3rd'][place] ?? `${place}th`;
  get('over-line').textContent = place === 1 ? 'The bay is yours.' : `You came ${word} of ${order.length}.`;
  const rows = order.map((b, i) => {
    const row = make('tr', b.id === me ? 'me' : ''), who = make('td', 'who', ROSTER[b.id]!.name);
    who.style.setProperty('--c', ROSTER[b.id]!.color);
    row.append(make('td', '', String(i + 1)), who, make('td', 'dim', BOATS[b.type].name), make('td', 'num', String(b.sinks)), make('td', 'num', String(b.deaths)));
    return row;
  });
  get('over-rows').replaceChildren(...rows);
  return place === 1;
}
