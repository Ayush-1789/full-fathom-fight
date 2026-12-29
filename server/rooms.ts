import { World } from '../src/core/world';
import { loadBotSettings, loadGameConfig } from '../src/data';
import { makeCode } from '../src/net/codes';
import { Host } from '../src/net/host';
import type { Line } from '../src/net/room';
import { LocalSession } from '../src/session/localSession';
import { Skirmish } from '../src/session/skirmish';

/** Seconds an empty room waits for somebody to come back, for example from the app they sent the link with. */
const EMPTY_FOR = 180;
/** Seconds without anybody touching anything until a room closes, so the server can go to sleep. */
const IDLE_FOR = 900;

interface Room { code: string; host: Host; owner: string; emptySince: number | null }

/** All the matches on this server. Knows nothing about the network, so tests can run it. */
export class Rooms {
  private readonly all = new Map<string, Room>();

  constructor(private readonly most: number, private readonly now: () => number, private readonly mostPerOwner = 4) {}

  get size(): number { return this.all.size; }
  get playing(): number { return [...this.all.values()].filter((r) => r.host.playing).length; }
  get people(): number { return [...this.all.values()].reduce((n, r) => n + r.host.members.length, 0); }

  /** A new room, or null when there is no place for one. `owner` is where the request came from. */
  open(owner: string): string | null {
    if (this.all.size >= this.most || [...this.all.values()].filter((r) => r.owner === owner).length >= this.mostPerOwner) return null;
    let code = makeCode('server');
    while (this.all.has(code)) code = makeCode('server');
    const world = new World(loadGameConfig(), Math.floor(Math.random() * 1e9));
    // Nobody sits at the server, so boat 0 is never driven from here.
    const nobody = { boatId: 0, read: () => { throw new Error('Nobody plays at the server'); } };
    const session = new LocalSession(world, []);
    const host = new Host(world, session, new Skirmish(world, session, nobody, loadBotSettings()), null, { map: 'harbour', weather: 'day', mode: 'solo', bots: true }, this.now);
    this.all.set(code, { code, host, owner, emptySince: this.now() });
    return code;
  }

  /** Lets a device into a room. False when there is no such room. */
  enter(code: string, line: Line): boolean {
    const room = this.all.get(code);
    room?.host.add(line);
    return !!room;
  }

  /** Runs every match. Call often. */
  advance(dt: number): void {
    for (const room of this.all.values()) {
      if (!room.host.playing) continue;
      try {
        room.host.advance(dt);
      } catch (e) {
        // One broken match must not end the others.
        console.error(`Room ${room.code} stopped:`, e);
        this.shut(room);
      }
    }
  }

  /** Closes rooms nobody needs any more. Call about once a second. */
  tidy(): void {
    const now = this.now();
    for (const room of [...this.all.values()]) {
      room.host.sweep();
      if (room.host.members.length) room.emptySince = null;
      else room.emptySince ??= now;
      if (room.emptySince !== null && room.host.playing) room.host.gather();
      if (room.emptySince !== null && now - room.emptySince > EMPTY_FOR) this.shut(room);
      else if (now - room.host.stirred > IDLE_FOR) this.shut(room, 'idle');
    }
  }

  private shut(room: Room, why?: 'idle' | 'restart'): void {
    this.all.delete(room.code);
    room.host.close(why);
  }

  closeAll(): void {
    for (const room of [...this.all.values()]) this.shut(room, 'restart');
  }
}
