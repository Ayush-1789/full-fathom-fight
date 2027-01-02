import type { BoatState, BoatType, GameConfig, MatchMode, Weather } from '../core/types';
import type { World } from '../core/world';
import { TEAMS, type MapId } from '../data';
import type { MatchNews } from '../session/career';
import type { Tally } from '../session/tally';
import { CAUSES, colorOf, nameOf } from './names';

const get = (id: string) => document.getElementById(id)!;
const STORE = 'full-fathom-fight-match';

export const BOATS: Record<BoatType, { name: string; line: string }> = {
  light: { name: 'Dart', line: 'Light and quick. Hit, then run.' },
  balanced: { name: 'Corsair', line: 'Good at everything.' },
  heavy: { name: 'Bulwark', line: 'Slow and tough. Rams hardest.' },
};
export const MODES: Record<MatchMode, { name: string; line: string; goal: string }> = {
  solo: { name: 'Free for all', line: 'Everyone alone. Most sinks wins.', goal: 'Most sinks wins' },
  teams: { name: 'Team fight', line: 'Four against four. Most sinks together wins.', goal: 'Sink the other team' },
  zones: { name: 'Capture', line: 'Four against four. Hold the marked zones to score.', goal: 'Sail into the rings to take them' },
};

export const PLACES: Record<MapId, { name: string; line: string }> = {
  harbour: { name: 'Harbour', line: 'Take the fort guns. Bring down the pier.' },
  ice: { name: 'Ice bay', line: 'Shoot the tall ice so it falls on them. Ramming floes costs hull.' },
  oil: { name: 'Oil field', line: 'Fight around the tank islands. Shoot barges and rigs, then get clear.' },
  dam: { name: 'The Dam', line: 'When the sirens sound, the gates open. Ram enemies over the edge, and stay clear yourself.' },
};
export const WEATHERS: Record<Weather, { name: string; line: string }> = {
  day: { name: 'Day', line: '' },
  storm: { name: 'Night storm', line: 'Big waves. The searchlight shows hidden boats.' },
};

/** What to do, said at the start of a match. */
export const goalFor = (mode: MatchMode, team: number) => (mode === 'solo' ? '' : `Your team is ${TEAMS[team]!.name.toLowerCase()}. `) + MODES[mode].goal;

const make = (tag: string, className: string, text = '') => {
  const e = document.createElement(tag);
  if (className) e.className = className;
  e.textContent = text;
  return e;
};

interface Choice { boat: BoatType; mode: MatchMode; map: MapId; weather: Weather }

export const photoOf = (map: MapId) => `url(cards/${map}.jpg)`;

/** What the next match is like, and the page that picks it. The title page shows it too, and picks the boat. */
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
    for (const b of get('maps').children as unknown as HTMLElement[]) {
      const photo = make('i', 'photo'), name = make('span', '', b.textContent!);
      photo.style.backgroundImage = photoOf(b.dataset.value as MapId);
      b.replaceChildren(photo, name);
    }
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
      b.addEventListener('click', () => this.pick(key, value));
      get(id).append(b);
    }
  }

  private pick<K extends keyof Choice>(key: K, value: Choice[K]): void {
    this.choice[key] = value;
    try { localStorage.setItem(STORE, JSON.stringify(this.choice)); } catch { /* Not saved. */ }
    this.show();
    this.onChange(this.choice);
  }

  /** The next boat, or the one before. */
  turn(way: 1 | -1): void {
    const all = Object.keys(BOATS) as BoatType[];
    this.pick('boat', all[(all.indexOf(this.choice.boat) + way + all.length) % all.length]!);
  }

  private show(): void {
    const { boat, mode, map, weather } = this.choice, { boats } = this.config;
    for (const [id, value] of [['modes', mode], ['maps', map], ['weathers', weather]] as const) {
      for (const b of get(id).children as unknown as HTMLElement[]) b.setAttribute('aria-pressed', String(b.dataset.value === value));
    }
    get('mode-line').textContent = MODES[mode].line;
    get('map-line').textContent = `${PLACES[map].line} ${WEATHERS[weather].line}`;
    get('boat-name').textContent = BOATS[boat].name;
    get('boat-line').textContent = BOATS[boat].line.slice(0, -1);
    get('match-photo').style.backgroundImage = photoOf(map);
    get('match-map').textContent = PLACES[map].name;
    get('match-mode').textContent = MODES[mode].name;
    get('match-weather').textContent = WEATHERS[weather].name;
    const fills = get('boat-stats').querySelectorAll<HTMLElement>('i');
    STATS.forEach(([, k], i) => {
      const most = Math.max(...Object.values(boats).map((b) => b[k]));
      // Stretched, because small differences in these numbers feel large on the water.
      fills[i]!.style.transform = `scaleX(${Math.max(0.12, 1 - (1 - boats[boat][k] / most) * 1.9)})`;
    });
  }
}
const STATS = [['Speed', 'topSpeed'], ['Turning', 'turnRate'], ['Hull', 'health'], ['Ram', 'ramDamage'], ['Dive', 'maxDiveTime']] as const;

/** Fills the results at the end of a match. */
export function showResults(world: World, me: number): 'won' | 'lost' | 'draw' {
  const order = world.standings(), own = world.boats.find((b) => b.id === me)!;
  const ahead = world.leader(), won = ahead === own.team;
  // Boats with the same sinks and losses share a place.
  const level = (a: BoatState, b: BoatState) => a.sinks === b.sinks && a.deaths === b.deaths;
  const placeOf = (b: BoatState) => order.findIndex((o) => level(o, b)) + 1;
  const place = placeOf(own);
  if (world.mode === 'solo') {
    const top = order.filter((b) => level(b, order[0]!)), word = ['', '1st', '2nd', '3rd'][place] ?? `${place}th`;
    get('over-title').textContent = ahead < 0 ? 'A draw' : won ? 'You won' : `${nameOf(order[0]!.id)} won`;
    const names = [...top].sort((a, b) => Number(b === own) - Number(a === own)).map((b) => (b === own ? 'You' : nameOf(b.id)));
    const tied = names.length > 3 ? `${names.length} captains finished level` : `${names.slice(0, -1).join(', ')} and ${names.at(-1)} finished level`;
    get('over-line').textContent = won ? 'The bay is yours.' : ahead >= 0 ? `You came ${word} of ${order.length}.` : top.includes(own) ? `${tied}.` : `${tied}. You came ${word} of ${order.length}.`;
  } else {
    const [a, b] = world.teamScore.map(Math.floor) as [number, number];
    get('over-title').textContent = ahead < 0 ? 'A draw' : won ? 'Your team won' : `${TEAMS[ahead]!.name} team won`;
    get('over-line').textContent = `Blue ${a}, Red ${b}${a === b && ahead >= 0 ? '. Fewer boats lost decided it' : ''}`;
    order.sort((p, q) => p.team - q.team);
  }
  const rows = order.map((b) => {
    const row = make('tr', b.id === me ? 'me' : ''), who = make('td', 'who', nameOf(b.id));
    who.style.setProperty('--c', colorOf(world, b.id));
    row.append(make('td', '', world.mode === 'solo' ? String(placeOf(b)) : ''), who, make('td', 'dim', BOATS[b.type].name), make('td', 'num', String(b.sinks)), make('td', 'num', String(b.deaths)));
    return row;
  });
  get('over-rows').replaceChildren(...rows);
  return ahead < 0 ? 'draw' : won ? 'won' : 'lost';
}

/** What the player did, who did something special, and what it brought. */
export function showReport(world: World, me: number, tally: Tally, news: MatchNews | null, rival: string, rank: { name: string; next: { name: string; missing: number } | null }): void {
  const own = tally.of(me), favourite = tally.favourite(me), upper = (s: string) => s[0]!.toUpperCase() + s.slice(1);
  const facts: [string, string][] = [
    ['Damage dealt', String(own.damage)],
    ['Accuracy', own.shots ? `${Math.round(tally.accuracy(me) * 100)}%` : 'No shots'],
    ['Favourite weapon', favourite ? upper(CAUSES[favourite]) : 'None'],
    ['Longest run', String(own.streak)],
  ];
  get('over-facts').replaceChildren(...facts.flatMap(([k, v]) => [make('dt', '', k), make('dd', '', v)]));
  get('over-awards').replaceChildren(...tally.awards(world.boats.map((b) => b.id)).map((a) => {
    const li = make('li', a.boat === me ? 'mine' : ''), who = make('span', 'who', a.boat === me ? 'You' : nameOf(a.boat));
    who.style.setProperty('--c', colorOf(world, a.boat));
    li.append(make('b', '', a.name), who, make('span', 'dim', a.value));
    return li;
  }));
  const lines: [string, string][] = [];
  if (news?.rankUp) lines.push(['gain', `You are now ${news.rankUp}`]);
  if (news?.unlocked.length) lines.push(['gain', `New for your boat: ${news.unlocked.map((o) => o.name).join(', ')}`]);
  for (const c of news?.done ?? []) lines.push(['gain', `Challenge done: ${c.text}`]);
  if (news?.best) lines.push(['', `Your best match on this map with the ${BOATS[world.boats.find((b) => b.id === me)!.type].name}`]);
  if (rival) lines.push(['', rival]);
  if (!news?.rankUp && rank.next) lines.push(['', `${rank.name}, ${rank.next.missing} ${rank.next.missing === 1 ? 'point' : 'points'} to ${rank.next.name}`]);
  get('over-news').replaceChildren(...lines.map(([c, t]) => make('li', c, t)));
}
