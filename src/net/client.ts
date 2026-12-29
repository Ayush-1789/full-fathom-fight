import type { BoatType } from '../core/types';
import type { World } from '../core/world';
import type { Controller } from '../session/localSession';
import { RoomGone } from './codes';
import { GuestSession } from './guest';
import type { Line } from './room';
import { versionOf, type Member, type Rules, type ToGuest, type ToHost } from './wire';

/** Seconds of trying to come back before giving up. */
const PATIENCE = 40;
/** Seconds a host may be away, for example in another app. */
const WAIT_FOR_HOST = 120;

export interface Quality { grade: 'good' | 'fair' | 'poor'; ping: number | null; loss: number }

/** This device in somebody else's room: the lobby, the match, and coming back after the connection drops. */
export class Client {
  you = -1;
  /** Who chooses the match and starts it. */
  lead = -1;
  members: Member[] = [];
  rules: Rules | null = null;
  playing = false;
  match: GuestSession | null = null;
  quality: Quality = { grade: 'good', ping: null, loss: 0 };
  onLobby: () => void = () => {};
  /** A match starts, or goes on after a break. */
  onStart: (m: Extract<ToGuest, { k: 'start' }>) => void = () => {};
  /** Someone came or left during a match. */
  onNews: (text: string) => void = () => {};
  /** Something is wrong right now, or null when all is well. */
  onTrouble: (text: string | null) => void = () => {};
  onEnd: (why: string) => void = () => {};
  private line: Line | null = null;
  private heard = 0;
  private ticked = 0;
  private ended = false;
  private lostAt: number | null = null;
  private dialling = false;
  private nextDial = 0;
  private trouble: string | null = null;
  private pings: number[] = [];
  private seen = { received: 0, lost: 0, at: 0 };

  /** `dial` opens a connection to the room. */
  /** Paint, flag and wake, for the others to see. */
  look = '';

  constructor(private readonly dial: () => Promise<Line>, private readonly name: string, private boat: BoatType, private readonly token: string, private readonly now: () => number = () => performance.now() / 1000, private readonly other: 'host' | 'server' = 'host') {}

  /** Resolves when the lobby is there, and fails with a reason to show. */
  async join(): Promise<void> {
    this.take(await this.dial());
    await new Promise<void>((done, fail) => {
      const timer = setTimeout(() => { this.leave(); fail(new Error(`The ${this.other} did not answer. Try again.`)); }, 8000);
      const { onLobby, onEnd } = this;
      const back = () => { clearTimeout(timer); this.onLobby = onLobby; this.onEnd = onEnd; };
      this.onLobby = () => { back(); done(); };
      this.onEnd = (why) => { back(); fail(new Error(why)); };
    });
  }

  private take(line: Line): void {
    if (this.ended) { line.close(); return; }
    this.line = line;
    this.heard = this.now();
    line.onMessage = (raw) => { if (this.line === line) this.receive(raw as ToGuest | null); };
    line.onClose = () => { if (this.line === line) this.drop(); };
    this.say({ k: 'hello', name: this.name, boat: this.boat, look: this.look, token: this.token, version: versionOf() });
  }

  private say(m: ToHost): void {
    this.line?.send(m);
  }

  private drop(): void {
    this.line = null;
    if (this.ended) return;
    this.lostAt ??= this.now();
    this.nextDial = this.now() + 0.5;
  }

  private receive(m: ToGuest | null): void {
    if (!m || this.ended) return;
    this.heard = this.now();
    switch (m.k) {
      case 'no': this.end(m.why === 'full' ? 'That game is full.' : this.other === 'server' ? 'The page and the server have different versions of the game. Reload the page, or host on this device.' : 'Your game and the host\'s are different versions. Reload the page on both devices.'); return;
      case 'bye': this.end(m.why === 'idle' ? 'The room was closed because nobody was playing.' : m.why === 'restart' ? 'The server is being updated. Open a new room in a minute.' : 'The host has ended the game.'); return;
      case 'news': this.onNews(m.text); return;
      case 'room': return;
      case 'pong': this.pings.push((this.now() - m.at) * 1000); return;
      case 'lobby':
        this.lostAt = null;
        Object.assign(this, { you: m.you, lead: m.lead, members: m.members, rules: m.rules, playing: m.playing });
        if (!m.playing) this.match = null;
        this.onLobby();
        return;
      case 'start': this.onStart(m); return;
      default: this.match?.receive(m, this.now());
    }
  }

  /** Builds the match for a `start` message. */
  play(m: Extract<ToGuest, { k: 'start' }>, world: World, player: Controller): GuestSession {
    this.seen = { received: 0, lost: 0, at: this.now() };
    return (this.match = new GuestSession(m.you, world, m, player, (i) => this.line?.fast(i)));
  }

  setBoat(boat: BoatType): void { this.boat = boat; this.say({ k: 'boat', boat }); }
  setTeam(id: number, team: number): void { this.say({ k: 'team', team, id }); }
  /** These two only work for whoever leads. */
  setRules(rules: Rules): void { this.say({ k: 'rules', rules }); }
  go(to: 'match' | 'lobby'): void { this.say({ k: 'go', to }); }

  /** Call about twice a second. Watches the connection and restores it. */
  tick(): void {
    if (this.ended) return;
    const now = this.now(), slept = now - (this.ticked || now);
    this.ticked = now;
    // This page was asleep, so the silence was not the other side's fault.
    if (slept > 5) { this.heard += slept; if (this.lostAt !== null) this.lostAt += slept; }
    const silent = now - this.heard;
    this.line?.fast({ k: 'ping', at: now } satisfies ToHost);
    // A server never sleeps in the middle of a room, but a phone that hosts may.
    if (this.line && silent > 6 && (this.other === 'server' || !this.line.alive())) { const { line } = this; this.drop(); line.close(); }
    if (silent > WAIT_FOR_HOST) { this.end(`The ${this.other} did not come back.`); return; }
    if (this.lostAt !== null) {
      if (now - this.lostAt > PATIENCE) { this.end(`The connection to the ${this.other} was lost.`); return; }
      if (!this.line && !this.dialling && now >= this.nextDial) void this.again();
    }
    this.measure(now);
    const text = this.lostAt !== null ? 'Connection lost. Trying again' : silent > 1.8 ? `Waiting for the ${this.other}` : null;
    if (text !== this.trouble) this.onTrouble((this.trouble = text));
  }

  private async again(): Promise<void> {
    this.dialling = true;
    try { this.take(await this.dial()); } catch (e) { if (e instanceof RoomGone) this.end('This room is gone. Open a new one.'); else this.nextDial = this.now() + 2; }
    this.dialling = false;
  }

  private measure(now: number): void {
    const { match, seen } = this;
    if (now - seen.at < 1.9) return;
    const got = match ? match.received - seen.received : 0, gone = match ? match.lost - seen.lost : 0;
    this.seen = { received: match?.received ?? 0, lost: match?.lost ?? 0, at: now };
    const sorted = this.pings.splice(0).sort((a, b) => a - b), ping = sorted[Math.floor(sorted.length / 2)] ?? null;
    const loss = got + gone ? gone / (got + gone) : 0;
    this.quality = { ping, loss, grade: ping === null || ping > 250 || loss > 0.12 ? 'poor' : ping > 150 || loss > 0.04 ? 'fair' : 'good' };
  }

  private end(why: string): void {
    if (this.ended) return;
    this.ended = true;
    this.line?.close();
    this.line = null;
    this.match = null;
    this.onEnd(why);
  }

  leave(): void {
    if (this.ended) return;
    this.say({ k: 'bye' });
    this.ended = true;
    this.match = null;
    const { line } = this;
    this.line = null;
    // Closing at once would throw the goodbye away.
    setTimeout(() => line?.close(), 300);
  }
}
