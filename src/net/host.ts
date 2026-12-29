import { IDLE_INPUT, type BoatInput, type BoatType } from '../core/types';
import type { World } from '../core/world';
import { MAPS } from '../data';
import type { Controller, LocalSession } from '../session/localSession';
import type { Skirmish } from '../session/skirmish';
import type { Line } from './room';
import { cleanName, ListBook, openInput, shortEvents, snapFor, versionOf, type Member, type Rules, type ToGuest, type ToHost } from './wire';

const IDLE_AFTER = 15;
/** Seconds without a sign of life until a bot takes over. */
const GONE_AFTER = 8;
const PLACES = 8;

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

/** The device that runs the match. Everyone else sends inputs to it. */
export class Host {
  playing = false;
  /** The host is the first. */
  readonly members: Member[];
  /** Someone came, left or changed something. */
  onChange: () => void = () => {};
  /** Someone joined or left while a match runs. */
  onNews: (text: string) => void = () => {};
  private guests: Guest[] = [];
  /** Boats of people who dropped out of this match, by their secret token. */
  private readonly left = new Map<string, Member>();
  private readonly version = versionOf();
  private book = new ListBook();
  private sent = 0;
  private sentTick = -1;

  constructor(private readonly world: World, private readonly session: LocalSession, private readonly skirmish: Skirmish, name: string, boat: BoatType, public rules: Rules, private readonly now: () => number = () => performance.now() / 1000) {
    this.members = [{ id: 0, name: cleanName(name), boat, team: 0 }];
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
      if (m.k === 'input') guest.driver.receive(m);
      if (m.k === 'boat' && isBoat(m.boat)) { guest.member.boat = m.boat; this.changed(); }
      if (m.k === 'team') this.setTeam(guest.member.id, m.team);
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
    guest.member = { id, name: cleanName(m.name, id), boat: isBoat(m.boat) ? m.boat : 'balanced', team: back ? old.team : count(1) < count(0) ? 1 : 0 };
    guest.driver = new RemoteController(id);
    this.left.delete(guest.token);
    this.members.push(guest.member);
    this.members.sort((a, b) => a.id - b.id);
    if (this.playing) {
      const seat = { type: guest.member.boat, team: guest.member.team, driver: guest.driver };
      this.skirmish.join(seat, back);
      guest.member.team = this.rules.mode === 'solo' ? guest.member.team : seat.team;
      this.onNews(`${guest.member.name} ${back ? 'is back' : 'joined'}`);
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
    if (this.playing) {
      this.left.set(guest.token, member);
      this.skirmish.leave(member.id);
      this.onNews(`${member.name} left`);
    }
    this.changed();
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
    for (const g of this.guests) if (g.member) g.line.send({ k: 'lobby', you: g.member.id, members: this.members, rules: this.rules, playing: this.playing } satisfies ToGuest);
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
    this.skirmish.type = this.members[0]!.boat;
    this.skirmish.party = {
      ownTeam: this.members[0]!.team, bots,
      seats: this.guests.flatMap((g) => {
        if (!g.member) return [];
        g.driver = new RemoteController(g.member.id);
        return [{ type: g.member.boat, team: g.member.team, driver: g.driver }];
      }),
    };
    if (this.world.place !== MAPS[map] || this.world.weather !== weather) this.world.setPlace(MAPS[map], weather);
    this.skirmish.restart();
    this.book = new ListBook();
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

  close(): void {
    this.tell({ k: 'bye' });
    this.playing = false;
    this.skirmish.party = null;
    // Closing at once would throw the goodbye away.
    const { guests } = this;
    this.guests = [];
    setTimeout(() => { for (const g of guests) g.line.close(); }, 300);
  }

  /** Runs the match and tells everyone about it. */
  advance(dt: number): ReturnType<LocalSession['advance']> {
    for (const g of [...this.guests]) if (this.now() - g.heard > GONE_AFTER) this.drop(g);
    const events = this.session.advance(dt), { tick } = this.world;
    if (!this.playing || tick === this.sentTick) return events;
    this.sentTick = tick;
    this.sent++;
    const lists = this.book.changes(this.world), short = events.length ? shortEvents(events) : null, snap = snapFor(this.world, this.sent);
    for (const g of this.guests) {
      if (!g.member) continue;
      if (lists) g.line.send({ k: 'lists', t: tick, l: lists } satisfies ToGuest);
      if (short) g.line.send({ k: 'events', t: tick, e: short } satisfies ToGuest);
      g.line.fast(snap(g.member.id, g.driver.ack));
    }
    return events;
  }
}
