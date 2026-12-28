import type { BoatType, GameConfig, MatchMode, Weather } from '../core/types';
import type { World } from '../core/world';
import { ROSTER, TEAMS, type MapId } from '../data';
import { colorOf, nameOf } from './names';

const get = (id: string) => document.getElementById(id)!;
const STORE = 'full-fathom-fight-match';

export const BOATS: Record<BoatType, { name: string; line: string }> = {
  light: { name: 'Dart', line: 'Light and quick. Hit, then run.' },
  balanced: { name: 'Corsair', line: 'Good at everything.' },
  heavy: { name: 'Bulwark', line: 'Slow and tough. Rams hardest.' },
};
export const MODES: Record<MatchMode, { name: string; line: string; goal: string }> = {
  solo: { name: 'Free for all', line: 'Everyone alone. Most sinks wins.', goal: 'Most sinks wins' },
  teams: { name: 'Team fight', line: 'Four against four. Most sinks together wins.', goal: 'Your team is blue. Sink the reds' },
  zones: { name: 'Capture', line: 'Four against four. Hold the marked zones to score.', goal: 'Your team is blue. Sail into the rings to take them' },
};

export const PLACES: Record<MapId, { name: string; line: string }> = {
  harbour: { name: 'Harbour', line: 'Take the fort guns. Bring down the pier.' },
  ice: { name: 'Ice bay', line: 'Shoot the tall ice so it falls on them. Ramming floes costs hull.' },
  oil: { name: 'Oil field', line: 'Fight around the tank islands. Shoot barges and rigs, then get clear.' },
};
export const WEATHERS: Record<Weather, { name: string; line: string }> = {
  day: { name: 'Day', line: '' },
  storm: { name: 'Night storm', line: 'Big waves. The searchlight shows hidden boats.' },
};

const make = (tag: string, className: string, text = '') => {
  const e = document.createElement(tag);
  if (className) e.className = className;
  e.textContent = text;
  return e;
};

interface Choice { boat: BoatType; mode: MatchMode; map: MapId; weather: Weather }

/** The screen before a match: how to fight and in which boat. The boat itself shows behind it. */
export class Setup {
  readonly choice: Choice = { boat: 'balanced', mode: 'solo', map: 'harbour', weather: 'day' };

  constructor(private readonly config: GameConfig, private readonly onChange: (choice: Choice) => void) {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) ?? '{}') as Partial<Choice>;
      if (saved.boat && saved.boat in BOATS) this.choice.boat = saved.boat;
      if (saved.mode && saved.mode in MODES) this.choice.mode = saved.mode;
      if (saved.map && saved.map in PLACES) this.choice.map = saved.map;
      if (saved.weather && saved.weather in WEATHERS) this.choice.weather = saved.weather;
    } catch { /* The defaults are fine. */ }
    this.row('modes', 'mode', MODES);
    this.row('maps', 'map', PLACES);
    this.row('weathers', 'weather', WEATHERS);
    this.row('boats', 'boat', BOATS);
    for (const [label] of STATS) {
      const bar = make('div', 'bar');
      bar.append(make('i', ''));
      get('boat-stats').append(make('span', '', label), bar);
    }
    this.show();
  }

  private row<K extends keyof Choice>(id: string, key: K, options: Record<Choice[K], { name: string }>): void {
    for (const value of Object.keys(options) as Choice[K][]) {
      const b = make('button', '', options[value].name);
      b.dataset.value = value;
      b.addEventListener('click', () => {
        this.choice[key] = value;
        try { localStorage.setItem(STORE, JSON.stringify(this.choice)); } catch { /* Not saved. */ }
        this.show();
        this.onChange(this.choice);
      });
      get(id).append(b);
    }
  }

  private show(): void {
    const { boat, mode, map, weather } = this.choice, { boats } = this.config;
    for (const [id, value] of [['modes', mode], ['maps', map], ['weathers', weather], ['boats', boat]] as const) {
      for (const b of get(id).children as unknown as HTMLElement[]) b.setAttribute('aria-pressed', String(b.dataset.value === value));
    }
    get('mode-line').textContent = MODES[mode].line;
    get('map-line').textContent = `${PLACES[map].line} ${WEATHERS[weather].line}`;
    get('boat-line').textContent = BOATS[boat].line;
    const fills = get('boat-stats').querySelectorAll<HTMLElement>('i');
    STATS.forEach(([, k], i) => {
      const most = Math.max(...Object.values(boats).map((b) => b[k]));
      // Stretched, because small differences in these numbers feel large on the water.
      fills[i]!.style.transform = `scaleX(${Math.max(0.12, 1 - (1 - boats[boat][k] / most) * 1.9)})`;
    });
  }
}
const STATS = [['Speed', 'topSpeed'], ['Turning', 'turnRate'], ['Hull', 'health'], ['Ram', 'ramDamage'], ['Dive', 'maxDiveTime']] as const;

/** Fills the results at the end of a match. Returns whether the player won. */
export function showResults(world: World, me: number): boolean {
  const order = world.standings(), own = world.boats.find((b) => b.id === me)!;
  const ahead = world.leader(), won = ahead === own.team;
  const place = order.indexOf(own) + 1;
  if (world.mode === 'solo') {
    get('over-title').textContent = won ? 'You won' : `${nameOf(order[0]!.id)} won`;
    const word = ['', '1st', '2nd', '3rd'][place] ?? `${place}th`;
    get('over-line').textContent = won ? 'The bay is yours.' : `You came ${word} of ${order.length}.`;
  } else {
    const [a, b] = world.teamScore.map(Math.floor) as [number, number];
    get('over-title').textContent = ahead < 0 ? 'A draw' : won ? 'Your team won' : `${TEAMS[ahead]!.name} team won`;
    get('over-line').textContent = `Blue ${a}, Red ${b}${a === b && ahead >= 0 ? '. Fewer boats lost decided it' : ''}`;
    order.sort((p, q) => p.team - q.team);
  }
  const rows = order.map((b, i) => {
    const row = make('tr', b.id === me ? 'me' : ''), who = make('td', 'who', ROSTER[b.id]!.name);
    who.style.setProperty('--c', colorOf(world, b.id));
    row.append(make('td', '', world.mode === 'solo' ? String(i + 1) : ''), who, make('td', 'dim', BOATS[b.type].name), make('td', 'num', String(b.sinks)), make('td', 'num', String(b.deaths)));
    return row;
  });
  get('over-rows').replaceChildren(...rows);
  return won;
}
