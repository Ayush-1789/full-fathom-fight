import { packLook, readLook } from '../data/looks';
import { IDLE_INPUT, type BoatInput, type BoatType } from '../core/types';
import type { World } from '../core/world';
import { MAPS } from '../data';
import type { Controller, LocalSession } from '../session/localSession';
import type { Skirmish } from '../session/skirmish';
import type { Line } from './room';
import { cleanName, cleanRules, ListBook, openInput, shortEvents, snapFor, versionOf, type Member, type Rules, type Sightings, type ToGuest, type ToHost } from './wire';

const IDLE_AFTER = 15;
/** Seconds without a sign of life until a bot takes over. */
const GONE_AFTER = 8;
/** The same in the lobby, where a page may be asleep while its player sends the link to friends. */
const GONE_FROM_LOBBY = 90;
const PLACES = 8;
/** Seconds after the end of a match until the results only get two updates a second. */
const RESULTS_AFTER = 5;

/** Drives a boat with what another device sends. */
export class RemoteController implements Controller {
  /** The newest input that has been used. */
  ack = 0;
  private newest = 0;
  private queue: { n: number; input: BoatInput }[] = [];
  private last: BoatInput = IDLE_INPUT;
  private quiet = 0;
  private spare = { least: Infinity, steps: 0 };

  constructor(readonly boatId: number) {}

  receive(m: { n: number; i: number[][] }): void {
    if (!Number.isInteger(m.n) || !Array.isArray(m.i) || m.i.length > 10) return;
    m.i.forEach((packed, at) => {
      const n = m.n - m.i.length + 1 + at;
      if (n <= this.newest) return;
      this.newest = n;
      this.queue.push({ n, input: openInput(packed) });
    });
    // After a hiccup, catch up instead of staying behind.
    while (this.queue.length > 6) this.skip();
  }

  /** Drops the oldest input, but keeps its button presses. */
  private skip(): void {
    const old = this.queue.shift()!, next = this.queue[0];
    if (next) for (const key of ['dive', 'fire', 'item', 'drift'] as const) next.input[key] ||= old.input[key];
  }

  read(): BoatInput {
    // Inputs that always wait in line only add delay.
    this.spare.least = Math.min(this.spare.least, this.queue.length);
    if (++this.spare.steps >= 30) {
      if (this.spare.least >= 2) this.skip();
      this.spare = { least: Infinity, steps: 0 };
    }
    const next = this.queue.shift();
    if (next) {
      this.last = next.input;
      this.ack = next.n;
      this.quiet = 0;
    } else if (++this.quiet > IDLE_AFTER) this.last = IDLE_INPUT;
    return this.last;
  }
}

interface Guest { line: Line; member: Member | null; token: string; driver: RemoteController; heard: number }
const isBoat = (v: unknown): v is BoatType => v === 'light' || v === 'balanced' || v === 'heavy';

/** The device or server that runs the match. Everyone else sends inputs to it. */
export class Host {
  playing = false;
  /** In the order of their boats. */
  readonly members: Member[] = [];
  /** Who chooses the match and starts it: the player at this device, or on a server the first who came. */
  lead = -1;
  /** When somebody last did something, to notice a room that was forgotten. */
  stirred: number;
  /** Someone came, left or changed something. */
  onChange: () => void = () => {};
  /** Someone joined or left while a match runs. */
  onNews: (text: string) => void = () => {};
  private guests: Guest[] = [];
  /** Boats of people who dropped out of this match, by their secret token. */
  private readonly left = new Map<string, Member>();
  private readonly version = versionOf();
  private founder = '';
  private book = new ListBook();
  private seen: Sightings = new Map();
  private overFor = 0;
  private sent = 0;
  private sentTick = -1;

  /** `own` is the player at this device. A server has none. */
  constructor(private readonly world: World, private readonly session: LocalSession, private readonly skirmish: Skirmish, private readonly own: { name: string; boat: BoatType; look?: string } | null, public rules: Rules, private readonly now: () => number = () => performance.now() / 1000) {
    this.stirred = now();
    if (!own) return;
    this.members.push({ id: 0, name: cleanName(own.name), boat: own.boat, team: 0, look: packLook(readLook(own.look)) });
    this.lead = 0;
  }

  add(line: Line): void {
    const guest: Guest = { line, member: null, token: '', driver: new RemoteController(-1), heard: this.now() };
    this.guests.push(guest);
    line.onClose = () => this.drop(guest);
    line.onMessage = (raw) => {
      const m = raw as ToHost | null;
      guest.heard = this.now();
      if (!m || typeof m !== 'object') return;
      if (m.k === 'hello' && !guest.member) this.welcome(guest, m);
      if (m.k === 'ping') line.fast({ k: 'pong', at: m.at } satisfies ToGuest);
      if (m.k === 'bye') { this.left.delete(guest.token); this.drop(guest); }
      if (!guest.member) return;
      if (m.k === 'input') {
        guest.driver.receive(m);
        if (Array.isArray(m.i) && Array.isArray(m.i.at(-1)) && m.i.at(-1)!.some((v) => v !== 0)) this.stirred = this.now();
        return;
      }
      if (m.k !== 'ping') this.stirred = this.now();
      if (m.k === 'boat' && isBoat(m.boat)) { guest.member.boat = m.boat; this.changed(); }
      const leads = guest.member.id === this.lead;
      if (m.k === 'team') this.setTeam(leads && m.id !== undefined ? m.id : guest.member.id, m.team);
      if (!leads) return;
      if (m.k === 'rules' && !this.playing) this.setRules(cleanRules(m.rules, this.rules));
      if (m.k === 'go' && m.to === 'match' && (!this.playing || this.world.over)) this.start();
      if (m.k === 'go' && m.to === 'lobby' && this.playing) this.gather();
    };
  }

  private refuse(guest: Guest, why: 'full' | 'version'): void {
    guest.line.send({ k: 'no', why } satisfies ToGuest);
    this.guests = this.guests.filter((g) => g !== guest);
  }

  private welcome(guest: Guest, m: Extract<ToHost, { k: 'hello' }>): void {
    if (m.version !== this.version) { this.refuse(guest, 'version'); return; }
    guest.token = String(m.token).slice(0, 40);
    // The same device again, before anybody noticed it was gone.
    const twin = this.guests.find((g) => g !== guest && g.member && g.token === guest.token);
    if (twin) this.drop(twin);
    const old = this.left.get(guest.token), taken = (id: number) => this.members.some((o) => o.id === id);
    const back = !!old && this.playing && !taken(old.id);
    const free = Array.from({ length: PLACES }, (_, i) => i).filter((id) => !taken(id));
    // New people take a place that nobody is likely to come back to.
    const kept = [...this.left.values()].map((o) => o.id);
    const id = back ? old.id : free.find((n) => !kept.includes(n)) ?? free[0];
    if (id === undefined) { this.refuse(guest, 'full'); return; }
    const count = (team: number) => this.members.filter((o) => o.team === team).length;
    guest.member = { id, name: cleanName(m.name, id), boat: isBoat(m.boat) ? m.boat : 'balanced', team: back ? old.team : count(1) < count(0) ? 1 : 0, look: packLook(readLook(m.look)) };
    guest.driver = new RemoteController(id);
    this.left.delete(guest.token);
    this.members.push(guest.member);
    this.members.sort((a, b) => a.id - b.id);
    this.founder ||= guest.token;
    // Whoever opened the room gets it back after a break.
    if (!this.own && (this.lead < 0 || guest.token === this.founder)) this.lead = id;
    this.stirred = this.now();
    if (this.playing) {
      const seat = { type: guest.member.boat, team: guest.member.team, driver: guest.driver };
      this.skirmish.join(seat, back);
      guest.member.team = this.rules.mode === 'solo' ? guest.member.team : seat.team;
      this.report(`${guest.member.name} ${back ? 'is back' : 'joined'}`, guest);
    }
    this.changed();
    if (this.playing) this.begin(guest);
  }

  /** The connection is gone. */
  private drop(guest: Guest): void {
    if (!this.guests.includes(guest)) return;
    this.guests = this.guests.filter((g) => g !== guest);
    guest.line.close();
    const { member } = guest;
    if (!member) return;
    this.members.splice(this.members.indexOf(member), 1);
    if (this.lead === member.id) this.lead = this.guests.find((g) => g.member)?.member!.id ?? -1;
    if (this.playing) {
      this.left.set(guest.token, member);
      this.skirmish.leave(member.id);
      this.report(`${member.name} left`);
    }
    this.changed();
  }

  private report(text: string, about?: Guest): void {
    this.onNews(text);
    for (const g of this.guests) if (g.member && g !== about) g.line.send({ k: 'news', text } satisfies ToGuest);
  }

  setTeam(id: number, team: number): void {
    const m = this.members.find((o) => o.id === id);
    if (!m || (team !== 0 && team !== 1) || this.playing || this.members.filter((o) => o.team === team && o !== m).length >= PLACES / 2) return;
    m.team = team;
    this.changed();
  }

  setRules(rules: Rules): void {
    this.rules = { ...rules };
    this.changed();
  }

  changed(): void {
    for (const g of this.guests) if (g.member) g.line.send({ k: 'lobby', you: g.member.id, lead: this.lead, members: this.members, rules: this.rules, playing: this.playing } satisfies ToGuest);
    this.onChange();
  }

  private tell(m: ToGuest): void {
    for (const g of this.guests) if (g.member) g.line.send(m);
  }

  /** Starts a match for everybody. */
  start(): void {
    const { map, weather, mode, bots } = this.rules;
    this.playing = true;
    this.left.clear();
    this.skirmish.mode = mode;
    const own = this.own && this.members[0]!;
    if (own) this.skirmish.type = own.boat;
    this.skirmish.party = {
      ownTeam: own && own.team, bots,
      seats: this.guests.flatMap((g) => {
        if (!g.member) return [];
        g.driver = new RemoteController(g.member.id);
        return [{ type: g.member.boat, team: g.member.team, driver: g.driver }];
      }),
    };
    if (this.world.place !== MAPS[map] || this.world.weather !== weather) this.world.setPlace(MAPS[map], weather);
    this.skirmish.restart();
    this.book = new ListBook();
    this.seen = new Map();
    this.overFor = 0;
    this.changed();
    for (const g of this.guests) if (g.member) this.begin(g);
  }

  private begin(g: Guest): void {
    g.line.send({ k: 'start', you: g.member!.id, rules: this.rules, clock: this.world.clock } satisfies ToGuest);
    g.line.send({ k: 'lists', t: this.world.tick, l: ListBook.read(this.world) } satisfies ToGuest);
  }

  /** Back to the lobby with everybody. */
  gather(): void {
    this.playing = false;
    this.left.clear();
    this.skirmish.party = null;
    this.changed();
  }

  close(why?: 'idle' | 'restart'): void {
    this.tell({ k: 'bye', ...(why && { why }) });
    this.playing = false;
    this.skirmish.party = null;
    // Closing at once would throw the goodbye away.
    const { guests } = this;
    this.guests = [];
    setTimeout(() => { for (const g of guests) g.line.close(); }, 300);
  }

  /** Lets go of devices that have not said anything for a while. */
  sweep(): void {
    const patience = this.playing ? GONE_AFTER : GONE_FROM_LOBBY;
    for (const g of [...this.guests]) if (this.now() - g.heard > patience) this.drop(g);
  }

  /** Runs the match and tells everyone about it. */
  advance(dt: number): ReturnType<LocalSession['advance']> {
    this.sweep();
    const events = this.session.advance(dt), { tick } = this.world;
    if (!this.playing || tick === this.sentTick) return events;
    this.sentTick = tick;
    this.overFor = this.world.over ? this.overFor + dt : 0;
    // Nothing much happens behind the results.
    if (this.overFor > RESULTS_AFTER && tick % 15 && !events.length) return events;
    this.sent++;
    const lists = this.book.changes(this.world), short = events.length ? shortEvents(events) : null, snap = snapFor(this.world, this.sent, this.seen);
    for (const g of this.guests) {
      if (!g.member) continue;
      if (lists) g.line.send({ k: 'lists', t: tick, l: lists } satisfies ToGuest);
      if (short) g.line.send({ k: 'events', t: tick, e: short } satisfies ToGuest);
      g.line.fast(snap(g.member.id, g.driver.ack));
    }
    return events;
  }
}
