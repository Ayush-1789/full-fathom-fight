import { expect } from 'vitest';
import { isUnder } from '../src/core/dive';
import { seededRandom } from '../src/core/math';
import { IDLE_INPUT, type BoatInput, type GameEvent, type MatchMode, type Weather } from '../src/core/types';
import { World } from '../src/core/world';
import { loadBotSettings, loadGameConfig, type MapId } from '../src/data';
import { Client } from '../src/net/client';
import { Host } from '../src/net/host';
import type { Line } from '../src/net/room';
import type { Rules } from '../src/net/wire';
import { LocalSession, type Frame } from '../src/session/localSession';
import { Skirmish } from '../src/session/skirmish';

interface Net { late: number; uneven: number; loss: number }
export const WIFI: Net = { late: 0.004, uneven: 0.006, loss: 0 }, BAD: Net = { late: 0.03, uneven: 0.05, loss: 0.08 };
export const weave = (t: number): Partial<BoatInput> => ({ throttle: 1, steer: Math.sin(t * 1.5), fire: t % 4 > 2, dive: t % 7 > 5.5, item: t % 3 > 2.8 });

/** A host and guests in one program, with a slow, uneven and forgetful network between them. */
export class Party {
  now = 100;
  readonly world = new World(loadGameConfig(), 7);
  readonly session: LocalSession;
  readonly host: Host;
  readonly skirmish: Skirmish;
  readonly guests: { client: Client; world: World; line: () => Line | null; seen: GameEvent[]; frame: Frame | null; jump: number; misses: number[]; ends: string[]; drive: (t: number) => Partial<BoatInput> }[] = [];
  private readonly random = seededRandom(5);
  private post: { at: number; n: number; go: () => void }[] = [];
  private n = 0;
  private frames = 0;
  cut = false;

  constructor(rules: Partial<Rules> = {}, private readonly net = WIFI) {
    const own = { boatId: 0, read: () => ({ ...IDLE_INPUT, ...weave(this.now + 2) }) };
    this.session = new LocalSession(this.world, [own]);
    this.skirmish = new Skirmish(this.world, this.session, own, loadBotSettings());
    this.host = new Host(this.world, this.session, this.skirmish, { name: 'Ann', boat: 'heavy' }, { map: 'harbour', weather: 'day', mode: 'solo', bots: true, ...rules }, () => this.now);
  }

  private mail(m: unknown, fast: boolean, to: (m: unknown) => void): void {
    if (this.cut || (fast && this.random() < this.net.loss)) return;
    const copy: unknown = JSON.parse(JSON.stringify(m));
    this.post.push({ at: this.now + this.net.late + this.random() * (fast ? this.net.uneven : 0), n: this.n++, go: () => to(copy) });
  }

  guest(name: string, drive = weave, token = name): Party['guests'][number] {
    const world = new World(loadGameConfig(), 99), ends: string[] = [];
    let open: Line | null = null;
    const dial = (): Promise<Line> => {
      let alive = true;
      const make = (send: (m: unknown, fast: boolean) => void, other: () => Line): Line => ({ send: (m) => send(m, false), fast: (m) => send(m, true), alive: () => alive && !this.cut, route: async () => '', onMessage: () => {}, onClose: () => {}, close: () => { if (!alive) return; alive = false; other().onClose(); } });
      const a: Line = make((m, f) => this.mail(m, f, (c) => b.onMessage(c)), () => b), b: Line = make((m, f) => this.mail(m, f, (c) => a.onMessage(c)), () => a);
      if (this.cut) return Promise.reject(new Error('no way through'));
      this.host.add(b);
      open = a;
      return Promise.resolve(a);
    };
    const client = new Client(dial, name, 'light', token, () => this.now);
    const g: Party['guests'][number] = { client, world, line: () => open, seen: [], frame: null, jump: 0, misses: [], ends, drive };
    client.onStart = (m) => { client.play(m, world, { boatId: m.you, read: () => ({ ...IDLE_INPUT, ...g.drive(this.now - 100) }) }); g.frame = null; };
    client.onEnd = (why) => ends.push(why);
    this.guests.push(g);
    // Joining waits for real promises, so the tests take the connection directly.
    void dial().then((line) => (client as unknown as { take(l: Line): void }).take(line));
    return g;
  }

  async run(seconds: number, rate = 60): Promise<void> {
    const dt = 1 / rate;
    for (let i = 0; i < seconds * rate; i++) {
      this.now += dt;
      if (i % 20 === 0) await Promise.resolve();
      const due = this.post.filter((o) => o.at <= this.now).sort((a, b) => a.at - b.at || a.n - b.n);
      this.post = this.post.filter((o) => o.at > this.now);
      for (const p of due) p.go();
      if (this.host.playing) this.host.advance(dt);
      this.frames++;
      for (const g of this.guests) {
        if (this.frames % (rate / 2) === 0) g.client.tick();
        const { match } = g.client;
        if (!match?.ready) continue;
        g.seen.push(...match.advance(dt, this.now));
        const f = match.frame(this.now), old = g.frame;
        g.misses.push(match.miss);
        for (const b of f.boats) {
          const o = old?.boats.find((q) => q.id === b.id);
          if (o && !o.sunk && !b.sunk && b.safeFor <= 0 && i > 60) g.jump = Math.max(g.jump, Math.hypot(b.x - o.x, b.z - o.z) - Math.max(Math.hypot(b.vx, b.vz), Math.hypot(o.vx, o.vz)) * dt);
        }
        g.frame = f;
      }
    }
  }
}
export const median = (list: number[], at: number) => [...list].sort((a, b) => a - b)[Math.floor(list.length * at)]!;


/** Plays a whole match with bots and two guests, and compares what everybody sees. */
export async function sameMatch(map: MapId, mode: MatchMode, weather: Weather): Promise<void> {
  const p = new Party({ map, mode, weather });
  const a = p.guest('Ben'), b = p.guest('Cem');
  await p.run(0.5);
  expect(p.host.members.map((m) => m.name)).toEqual(['Ann', 'Ben', 'Cem']);
  p.host.start();
  for (const until of [40, 100, 179]) {
    await p.run(until - p.world.matchTime, 30);
    for (const g of [a, b]) {
      const w = g.world;
      expect(w.boats).toHaveLength(8);
      expect(Math.abs(w.timeLeft - p.world.timeLeft)).toBeLessThan(0.4);
      for (const o of p.world.boats) {
        const mine = w.boats.find((q) => q.id === o.id)!;
        expect([mine.team, mine.type, mine.deaths]).toEqual([o.team, o.type, o.deaths]);
        // Enemies are not told where a diver is.
        if (o.id !== g.client.you && !isUnder(o)) expect(Math.hypot(mine.x - o.x, mine.z - o.z)).toBeLessThan(o.safeFor > 0 ? 400 : 4);
      }
      expect(w.crates.filter((c) => c.returnsIn === 0).length).toBeGreaterThanOrEqual(p.world.crates.filter((c) => c.returnsIn === 0).length - 1);
      expect(w.mines.length).toBeGreaterThanOrEqual(p.world.mines.length - 1);
      const broken = (x: World) => x.pieces.filter((q) => q.state === 'broken').length;
      expect(Math.abs(broken(w) - broken(p.world))).toBeLessThanOrEqual(1);
      expect(w.teamScore).toEqual(p.world.teamScore.map(Math.floor));
      expect(w.zones.map((z) => z.owner)).toEqual(p.world.zones.map((z) => z.owner));
    }
  }
  await p.run(3, 30);
  expect(p.world.over).toBe(true);
  for (const g of [a, b]) {
    expect(g.world.over).toBe(true);
    expect(g.world.standings().map((o) => [o.id, o.sinks, o.deaths])).toEqual(p.world.standings().map((o) => [o.id, o.sinks, o.deaths]));
    expect(g.world.leader()).toBe(p.world.leader());
    expect(g.seen.filter((e) => e.type === 'sink').length).toBe(p.world.boats.reduce((n, o) => n + o.deaths, 0));
    expect(g.seen.some((e) => e.type === 'supplyComes')).toBe(true);
    expect(median(g.misses, 0.8)).toBeLessThan(0.15);
  }
}
