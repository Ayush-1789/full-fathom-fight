import { MAPS, ROSTER, type MapId } from '../data';
import { CAREER, LOOK_KINDS, type LookKind } from '../data/looks';
import type { BoatType } from '../core/types';
import type { Career } from '../session/career';
import { captainColor } from './names';
import { BOATS, PLACES } from './setup';

const get = (id: string) => document.getElementById(id)!;
const make = (tag: string, className = '', text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
const LOOK_NAMES: Record<LookKind, string> = { paint: 'Paint', flag: 'Flag', wake: 'Wake' };
export const times = (n: number) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`);

/** What the player has done so far, what the captains did to them, and how their boat looks. */
export class CareerScreen {
  private tab = 'record';

  constructor(private readonly career: Career, private readonly onLook: () => void) {
    for (const b of get('career-tabs').children as unknown as HTMLButtonElement[]) b.addEventListener('click', () => { this.tab = b.dataset.value!; this.show(); });
    get('career-forget').addEventListener('click', () => { career.forgive(); this.show(); });
  }

  show(tab = this.tab): void {
    this.tab = tab;
    const { career } = this, { data, next } = career;
    get('career').dataset.tab = this.tab;
    for (const b of get('career-tabs').children as unknown as HTMLElement[]) b.setAttribute('aria-pressed', String(b.dataset.value === this.tab));
    get('career-rank').textContent = career.rankName;
    get('career-next').textContent = next ? `${next.missing} ${next.missing === 1 ? 'point' : 'points'} to ${next.name}. A sink is 1 point, a win or a challenge ${CAREER.winPoints}.` : 'There is no higher rank.';
    get('career-bar').style.transform = `scaleX(${next?.share ?? 1})`;
    get('career-numbers').replaceChildren(...([['Matches', data.matches], ['Wins', data.wins], ['Boats sunk', data.sinks], ['Longest run', data.streak]] as const).map(([name, n]) => {
      const d = make('div');
      d.append(make('b', '', String(n)), make('span', '', name));
      return d;
    }));
    get('career-goals').replaceChildren(...career.goals.map(({ goal, done }) => {
      const li = make('li', done >= goal.need ? 'done' : '');
      li.append(make('span', '', goal.text), make('b', '', done >= goal.need ? 'Done' : `${Math.floor(done)} of ${goal.need}`));
      return li;
    }));
    this.showBest();
    this.showCaptains();
    this.showLooks();
  }

  private showBest(): void {
    const types = Object.keys(BOATS) as BoatType[], head = make('tr');
    head.append(make('th', '', 'Most sinks in a match'), ...types.map((t) => make('th', 'num', BOATS[t].name)));
    get('career-best').replaceChildren(head, ...(Object.keys(MAPS) as MapId[]).map((map) => {
      const row = make('tr');
      row.append(make('td', '', PLACES[map].name), ...types.map((t) => make('td', 'num', String(this.career.data.best[`${map} ${t}`]?.sinks ?? '–'))));
      return row;
    }));
  }

  private showCaptains(): void {
    const { rival, data } = this.career;
    get('career-rival').textContent = rival ? `${rival.name} is your rival and goes for you more often.` : `Whoever sinks you most becomes your rival, from ${CAREER.rivalFrom} times on.`;
    const head = make('tr');
    head.append(make('th', '', 'Captain'), make('th', 'num', 'Sank you'), make('th', 'num', 'You sank'));
    const list = ROSTER.map((c, id) => ({ id, name: c.name, by: data.foes[c.name]?.by ?? 0, on: data.foes[c.name]?.on ?? 0 })).slice(1).sort((a, b) => b.by - a.by || b.on - a.on);
    get('career-captains').replaceChildren(head, ...list.map((c) => {
      const row = make('tr', c.name === rival?.name ? 'me' : ''), who = make('td', 'who', c.name);
      who.style.setProperty('--c', captainColor(c.id));
      row.append(who, make('td', 'num', String(c.by)), make('td', 'num', String(c.on)));
      return row;
    }));
    get('career-forget').hidden = !Object.keys(data.foes).length;
  }

  private showLooks(): void {
    const { look, rank } = this.career;
    get('career-looks').replaceChildren(...LOOK_KINDS.flatMap((kind) => {
      const row = make('div', 'choices');
      row.setAttribute('role', 'group');
      row.setAttribute('aria-label', LOOK_NAMES[kind]);
      row.append(...CAREER[kind].map((o) => {
        const locked = o.rank > rank, b = make('button', '', o.name) as HTMLButtonElement;
        b.disabled = locked;
        b.dataset.value = o.id;
        b.setAttribute('aria-pressed', String(look[kind] === o.id));
        if (locked) b.append(make('small', '', CAREER.ranks[o.rank]![0]));
        b.addEventListener('click', () => { this.career.wear(kind, o.id); this.show(); this.onLook(); });
        return b;
      }));
      return [make('h3', '', LOOK_NAMES[kind]), row];
    }));
  }
}
