import { describe, expect, it, vi } from 'vitest';
import { Rooms } from '../server/rooms';
import { IDLE_INPUT, type BoatInput } from '../src/core/types';
import { World } from '../src/core/world';
import { loadGameConfig } from '../src/data';
import { Client } from '../src/net/client';
import { isServerCode, makeCode, RoomGone } from '../src/net/codes';
import type { Line } from '../src/net/room';
import { cleanRules, openSnap, snapFor, type Rules, type ToGuest } from '../src/net/wire';

const RULES: Rules = { map: 'harbour', weather: 'day', mode: 'solo', bots: true };

interface Person { client: Client; world: World; ends: string[]; news: string[]; snaps: Extract<ToGuest, { k: 'snap' }>[]; drive: Partial<BoatInput>; cut: boolean; join(): Promise<void> }

/** A server and people in one program. Messages arrive at once. */
class Place {
  now = 100;
  readonly rooms = new Rooms(3, () => this.now);
  readonly people: Person[] = [];

  person(code: string, name: string): Person {
    const world = new World(loadGameConfig(), 9), ends: string[] = [], news: string[] = [], snaps: Extract<ToGuest, { k: 'snap' }>[] = [];
    const p = { ends, news, snaps, world, drive: {}, cut: false } as unknown as Person;
    const dial = async (): Promise<Line> => {
      let alive = true;
      const pipe = (other: () => Line, watch?: (m: unknown) => void): Line => {
        const pass = (m: unknown) => { if (!p.cut && alive) { watch?.(m); other().onMessage(JSON.parse(JSON.stringify(m))); } };
        return { send: pass, fast: pass, alive: () => alive, route: async () => '', onMessage: () => {}, onClose: () => {}, close: () => { if (alive) { alive = false; other().onClose(); } } };
      };
      const mine: Line = pipe(() => theirs), theirs: Line = pipe(() => mine, (m) => { if ((m as ToGuest).k === 'snap') snaps.push(m as (typeof snaps)[number]); });
      if (p.cut) throw new Error('no way through');
      if (!this.rooms.enter(code, theirs)) throw new RoomGone('gone');
      return mine;
    };
    const client = (p.client = new Client(dial, name, 'light', name, () => this.now, 'server'));
    client.onStart = (m) => { client.play(m, world, { boatId: m.you, read: () => ({ ...IDLE_INPUT, ...p.drive }) }); };
    client.onEnd = (why) => ends.push(why);
    client.onNews = (t) => news.push(t);
    // Answers arrive at once here, before `join` of the client could listen for them.
    p.join = async () => (client as unknown as { take(l: Line): void }).take(await dial());
    this.people.push(p);
    return p;
  }
  async run(seconds: number, dt = 1 / 30): Promise<void> {
    for (let i = 0, n = Math.round(seconds / dt); i < n; i++) {
      this.now += dt;
      this.rooms.advance(dt);
      if (i % Math.round(1 / dt) === 0) this.rooms.tidy();
      for (const p of this.people) {
        if (i % Math.round(0.5 / dt) === 0) p.client.tick();
        if (p.client.match?.ready) { p.client.match.advance(dt, this.now); p.client.match.frame(this.now); }
      }
      if (i % 10 === 0) { await Promise.resolve(); await Promise.resolve(); }
    }
  }
}

describe('the game server', () => {
  it('codes tell where a room is', () => {
    for (let i = 0; i < 200; i++) {
      expect(isServerCode(makeCode('server'))).toBe(true);
      expect(isServerCode(makeCode('device'))).toBe(false);
    }
  });

  it('runs a match with nobody at the server, and the first one in decides', async () => {
    const s = new Place(), code = s.rooms.open('here')!, a = s.person(code, 'Ann'), b = s.person(code, 'Ben');
    await a.join();
    await b.join();
    expect([a.client.you, b.client.you, b.client.lead]).toEqual([0, 1, 0]);
    b.client.setRules({ ...RULES, map: 'oil' });
    b.client.go('match');
    expect(a.client.rules!.map).toBe('harbour');
    expect(a.client.playing).toBe(false);
    a.client.setRules({ map: 'ice', weather: 'storm', mode: 'teams', bots: true });
    a.client.setTeam(b.client.you, 0);
    a.client.go('match');
    a.drive = b.drive = { throttle: 1 };
    await s.run(10);
    for (const p of [a, b]) {
      expect(p.world.place.id).toBe('ice');
      expect(p.world.weather).toBe('storm');
      expect(p.world.boats).toHaveLength(8);
      expect(p.world.boats.filter((o) => o.team === 0)).toHaveLength(4);
      expect(p.world.boats.find((o) => o.id === p.client.you)!.team).toBe(0);
      expect(p.world.timeLeft).toBeCloseTo(170, 0);
    }
    expect(a.client.match!.miss).toBeLessThan(0.3);
    b.client.go('lobby');
    expect(b.client.playing).toBe(true);
    a.client.go('lobby');
    expect([a.client.playing, b.client.playing]).toEqual([false, false]);
  });

  it('a bot can drive boat 0 too, and an empty sea stays empty without bots', async () => {
    const s = new Place(), code = s.rooms.open('here')!, a = s.person(code, 'Ann'), b = s.person(code, 'Ben');
    await a.join();
    await b.join();
    a.client.leave();
    expect(b.client.lead).toBe(1);
    b.client.go('match');
    await s.run(4);
    const zero = b.world.boats.find((o) => o.id === 0)!;
    expect(b.world.boats).toHaveLength(8);
    expect(Math.hypot(zero.vx, zero.vz)).toBeGreaterThan(1);
    b.client.go('lobby');
    b.client.setRules({ ...RULES, bots: false });
    b.client.go('match');
    await s.run(1);
    expect(b.world.boats.map((o) => o.id)).toEqual([1]);
  });

  it('whoever drops out of a match gets the boat, the score and the lead back', async () => {
    const s = new Place(), code = s.rooms.open('here')!, a = s.person(code, 'Ann'), b = s.person(code, 'Ben');
    await a.join();
    await b.join();
    a.client.go('match');
    await s.run(3);
    a.cut = true;
    await s.run(12);
    expect(b.client.lead).toBe(1);
    expect(b.world.boats).toHaveLength(8);
    a.cut = false;
    await s.run(5);
    expect(b.news).toEqual(['Ann left', 'Ann is back']);
    expect([a.client.you, a.client.lead, b.client.lead]).toEqual([0, 0, 0]);
    expect(a.client.match!.ready).toBe(true);
    expect(a.ends).toEqual([]);
  });

  it('a phone may sleep in the lobby while the link is sent', async () => {
    const s = new Place(), code = s.rooms.open('here')!, a = s.person(code, 'Ann');
    await a.join();
    await s.run(2);
    // Two minutes in another app: nothing runs on the phone.
    s.people.length = 0;
    await s.run(120, 0.5);
    s.people.push(a);
    await s.run(6);
    expect(a.ends).toEqual([]);
    expect(a.client.lead).toBe(a.client.you);
    expect(s.rooms.people).toBe(1);
  });

  it('closes rooms nobody uses, and only opens so many', async () => {
    const s = new Place(), code = s.rooms.open('here')!, a = s.person(code, 'Ann');
    await a.join();
    expect([s.rooms.open('x'), s.rooms.open('x')].every(Boolean)).toBe(true);
    expect(s.rooms.open('x')).toBeNull();
    await s.run(200, 0.5);
    expect(s.rooms.size).toBe(1);
    await s.run(720, 0.5);
    expect(s.rooms.size).toBe(0);
    expect(a.ends).toEqual(['The room was closed because nobody was playing.']);
    const few = new Rooms(9, () => 0, 2);
    expect([few.open('a'), few.open('a'), few.open('a'), few.open('b')].map(Boolean)).toEqual([true, true, false, true]);
  });

  it('one broken match does not stop the others', async () => {
    const s = new Place(), quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    const a = s.person(s.rooms.open('a')!, 'Ann'), b = s.person(s.rooms.open('b')!, 'Ben');
    for (const p of [a, b]) { await p.join(); p.client.go('match'); }
    await s.run(1);
    const [first] = [...(s.rooms as unknown as { all: Map<string, { host: { advance: () => void } }> }).all.values()];
    first!.host.advance = () => { throw new Error('broken'); };
    await s.run(2);
    expect(quiet).toHaveBeenCalledTimes(1);
    expect(s.rooms.size).toBe(1);
    expect(a.ends).toHaveLength(1);
    expect(b.world.timeLeft).toBeCloseTo(177, 0);
    quiet.mockRestore();
  });

  it('never tells enemies where a diver without bubbles is', () => {
    const w = new World(loadGameConfig(), 1);
    w.startMatch('teams');
    const diver = w.addBoat(0, 'balanced', { x: 0, z: 0, heading: 0 }, 0), seen = new Map();
    w.addBoat(1, 'balanced', { x: 30, z: 0, heading: 0 }, 0);
    w.addBoat(2, 'balanced', { x: 0, z: 30, heading: 0 }, 1);
    const at = (id: number) => { const m = snapFor(w, 1, seen)(id, 0); return openSnap(m as Extract<ToGuest, { k: 'snap' }>).boats.find((b) => b.id === 0)!; };
    expect(at(2).x).toBe(0);
    Object.assign(diver, { divePhase: 'under', phaseTime: 0.1, underTime: 0, x: 3, vx: 9 });
    expect(at(2).x).toBe(3);
    Object.assign(diver, { underTime: w.config.dive.bubbleTime + 0.1, x: 12 });
    expect([at(2).x, at(2).vx, at(2).divePhase]).toEqual([3, 0, 'under']);
    expect([at(1).x, at(1).vx]).toEqual([12, 9]);
    expect(at(0).x).toBe(12);
    Object.assign(diver, { divePhase: 'surface', x: 20 });
    expect(at(2).x).toBe(20);
  });

  it('nonsense rules change nothing', () => {
    for (const raw of [null, 5, 'x', {}, { map: '__proto__', weather: 1, mode: 'x', bots: 'yes' }, { map: 'toString' }]) expect(cleanRules(raw, RULES)).toEqual(RULES);
    expect(cleanRules({ map: 'oil', bots: false }, RULES)).toEqual({ ...RULES, map: 'oil', bots: false });
  });
});
