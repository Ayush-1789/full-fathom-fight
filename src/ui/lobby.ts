import qrcode from 'qrcode-generator';
import type { BoatType } from '../core/types';
import { TEAMS } from '../data';
import type { Member, Rules } from '../net/wire';
import { captainColor } from './names';
import { BOATS, MODES, PLACES, WEATHERS } from './setup';

const get = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const make = (tag: string, className: string, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
const NAME = 'full-fathom-fight-name';

export interface LobbyView { you: number; lead: number; members: readonly Member[]; rules: Rules; code: string; link: string; playing: boolean }

/** The room before a match: who is there, what will be played, and how others get in. */
export class Lobby {
  onRules: (rules: Rules) => void = () => {};
  onBoat: (boat: BoatType) => void = () => {};
  onTeam: (id: number, team: number) => void = () => {};
  private view: LobbyView | null = null;
  private qrFor = '';

  constructor() {
    try { get<HTMLInputElement>('friend-name').value = localStorage.getItem(NAME) ?? ''; } catch { /* Empty is fine. */ }
    this.row('lobby-modes', 'mode', MODES);
    this.row('lobby-maps', 'map', PLACES);
    this.row('lobby-weathers', 'weather', WEATHERS);
    for (const [value, { name }] of Object.entries(BOATS)) {
      const b = make('button', '', name);
      b.dataset.value = value;
      b.addEventListener('click', () => this.onBoat(value as BoatType));
      get('lobby-boats').append(b);
    }
    get<HTMLInputElement>('lobby-bots').addEventListener('change', (e) => { if (this.view) this.onRules({ ...this.view.rules, bots: (e.target as HTMLInputElement).checked }); });
    get('lobby-copy').addEventListener('click', () => void this.share());
  }

  /** The name typed on the friends screen, kept for next time. */
  get name(): string {
    const { value } = get<HTMLInputElement>('friend-name');
    try { localStorage.setItem(NAME, value.trim()); } catch { /* Not saved. */ }
    return value;
  }

  private row<K extends 'mode' | 'map' | 'weather'>(id: string, key: K, options: Record<Rules[K], { name: string }>): void {
    for (const value of Object.keys(options) as Rules[K][]) {
      const b = make('button', '', options[value].name);
      b.dataset.value = value;
      b.addEventListener('click', () => { if (this.view) this.onRules({ ...this.view.rules, [key]: value }); });
      get(id).append(b);
    }
  }

  private async share(): Promise<void> {
    if (!this.view) return;
    const { link } = this.view, note = (text: string) => {
      get('lobby-copy').textContent = text;
      setTimeout(() => { get('lobby-copy').textContent = 'Send link'; }, 1800);
    };
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ title: 'Hullfire: Naval Brawl', text: `Join my match with the code ${this.view.code}`, url: link }); return; }
      await navigator.clipboard.writeText(link);
      note('Copied');
    } catch (e) { if ((e as Error).name !== 'AbortError') note('Use the code'); }
  }

  show(view: LobbyView): void {
    this.view = view;
    const { you, lead, members, rules, code, link, playing } = view, host = you === lead, own = members.find((m) => m.id === you);
    get('lobby').dataset.host = String(host);
    get('lobby-code').textContent = code;
    if (this.qrFor !== link) {
      this.qrFor = link;
      const qr = qrcode(0, 'M');
      qr.addData(link);
      qr.make();
      get<HTMLImageElement>('lobby-qr').src = qr.createDataURL(6, 12);
    }
    for (const [id, value] of [['lobby-modes', rules.mode], ['lobby-maps', rules.map], ['lobby-weathers', rules.weather], ['lobby-boats', own?.boat]] as const) {
      for (const b of get(id).children as unknown as HTMLButtonElement[]) b.setAttribute('aria-pressed', String(b.dataset.value === value));
    }
    get('lobby-rules').textContent = `${MODES[rules.mode].name}, ${PLACES[rules.map].name}, ${WEATHERS[rules.weather].name.toLowerCase()}${rules.bots ? ', bots fill the empty boats' : ', no bots'}`;
    get<HTMLInputElement>('lobby-bots').checked = rules.bots;
    get('lobby-people').replaceChildren(...members.map((m) => {
      const row = make('li', m.id === you ? 'me' : ''), name = make('span', 'who', m.name);
      name.style.setProperty('--c', rules.mode === 'solo' ? captainColor(m.id) : TEAMS[m.team]!.color);
      row.append(name, make('span', 'dim', [m.id === lead ? 'Host' : '', BOATS[m.boat].name].filter(Boolean).join(', ')));
      if (rules.mode !== 'solo') {
        const b = make('button', 'side', TEAMS[m.team]!.name) as HTMLButtonElement;
        b.style.setProperty('--c', TEAMS[m.team]!.color);
        b.disabled = m.id !== you && !host;
        b.setAttribute('aria-label', `${m.name}: ${TEAMS[m.team]!.name} team. Change side`);
        b.addEventListener('click', () => this.onTeam(m.id, 1 - m.team));
        row.append(b);
      }
      return row;
    }));
    get('lobby-count').textContent = `${members.length} of 8`;
    get('lobby-note').textContent = host ? (members.length === 1 ? 'Waiting for friends. You can also start now, and they can join later.' : '') : playing ? 'The match is starting.' : 'The host starts the match.';
  }
}
