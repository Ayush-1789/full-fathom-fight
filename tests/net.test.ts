import { describe, expect, it } from 'vitest';
import { closest } from '../src/core/combat';
import { clamp } from '../src/core/math';
import { IDLE_INPUT, type BoatState } from '../src/core/types';
import { STEP, World } from '../src/core/world';
import { loadGameConfig } from '../src/data';
import { RemoteController } from '../src/net/host';
import type { Line } from '../src/net/room';
import { BOAT_KEYS, cleanName, openInput, packInput, type ToGuest } from '../src/net/wire';
import { BAD, Party } from './party';

describe('a match on several devices', () => {
  it('sends every field of a boat', () => {
    const w = new World(loadGameConfig(), 1);
    expect(BOAT_KEYS).toEqual(Object.keys(w.addBoat(0, 'balanced')));
  });

  it('stays smooth when 8% gets lost and the rest arrives unevenly', async () => {
    const p = new Party({ bots: false }, BAD), g = p.guest('Ben', (t) => ({ throttle: 1, steer: Math.sin(t * 1.5) }));
    await p.run(0.5);
    p.host.start();
    await p.run(15);
    expect(g.client.match!.lost).toBeGreaterThan(10);
    expect(g.jump).toBeLessThan(0.9);
    expect(g.client.match!.delay).toBeLessThan(0.2);
    expect(p.world.boats).toHaveLength(2);
  });

  it('on a slow network a boat in the way is solid at once, and the hit counts', async () => {
    const p = new Party({ bots: false }, { late: 0.1, uneven: 0.06, loss: 0.03 }), g = p.guest('Ben', () => ({}));
    await p.run(0.5);
    p.host.start();
    await p.run(1);
    const { spawn } = p.world.config.map, me = p.world.boats.find((b) => b.id === g.client.you)!, other = p.world.boats.find((b) => b.id === 0)!;
    // The other boat crosses at full speed, and the guest steers at where it is seen.
    p.session.controllers[0]!.read = () => ({ ...IDLE_INPUT, throttle: 1 });
    Object.assign(me, { ...spawn, vx: 0, vz: 0, safeFor: 0 });
    Object.assign(other, { x: spawn.x + Math.sin(spawn.heading) * 40 + Math.cos(spawn.heading) * 25, z: spawn.z + Math.cos(spawn.heading) * 40 - Math.sin(spawn.heading) * 25, heading: spawn.heading - Math.PI / 2, vx: 0, vz: 0, safeFor: 0 });
    await p.run(0.4);
    let nearest = Infinity;
    g.drive = () => {
      const [m, o] = g.frame!.boats as [BoatState, BoatState], off = Math.atan2(o.x - m.x, o.z - m.z) - m.heading;
      nearest = Math.min(nearest, closest(m, o, p.world.config.handling.hullOffset).d);
      return { throttle: 1, steer: clamp(-2.5 * Math.atan2(Math.sin(off), Math.cos(off)), -1, 1) };
    };
    g.seen.length = 0;
    await p.run(9);
    const { hullRadius } = p.world.config.handling;
    expect(nearest).toBeLessThan(hullRadius * 2 + 0.2);
    expect(nearest).toBeGreaterThan(hullRadius);
    expect(g.seen.some((e) => e.type === 'ram')).toBe(true);
    expect(other.health).toBeLessThan(p.world.config.boats[other.type].health);
    expect(g.jump).toBeLessThan(0.9);
  });

  it('a short tap on dive is not lost, and is shown only once', async () => {
    const p = new Party({ bots: false }, BAD), g = p.guest('Ben', () => ({}));
    await p.run(0.5);
    p.host.start();
    // At rest in deep water. Boats cannot dive in the shallows or in mid-air.
    Object.assign(p.world.boats.find((b) => b.id === g.client.you)!, p.world.config.map.spawn, { vx: 0, vz: 0 });
    await p.run(2);
    const at = p.now - 100;
    g.drive = (t) => ({ dive: t > at && t < at + 0.05 + STEP });
    await p.run(2);
    expect(g.seen.filter((e) => e.type === 'diveStart' && e.boat === g.client.you)).toHaveLength(1);
  });

  it('a bot takes over when someone drops out, and they get their boat and score back', async () => {
    const p = new Party(), g = p.guest('Ben'), ends = g.ends, news: string[] = [];
    p.host.onNews = (t) => news.push(t);
    await p.run(0.5);
    p.host.start();
    await p.run(5);
    const id = g.client.you;
    p.world.boats.find((b) => b.id === id)!.sinks = 3;
    p.cut = true;
    await p.run(10);
    expect(p.host.members).toHaveLength(1);
    expect(p.session.controllers).toHaveLength(8);
    expect(p.world.boats).toHaveLength(8);
    p.cut = false;
    await p.run(5);
    expect(news).toEqual(['Ben left', 'Ben is back']);
    expect(ends).toEqual([]);
    expect(g.client.you).toBe(id);
    expect(p.session.controllers).toHaveLength(8);
    expect(g.world.boats.find((b) => b.id === id)!.sinks).toBeGreaterThanOrEqual(3);
    expect(g.client.match!.ready).toBe(true);
  });

  it('someone can join in the middle of a match, and sees what is already broken', async () => {
    const p = new Party({ map: 'oil', mode: 'teams' });
    p.host.start();
    await p.run(8);
    p.world.pieces[0]!.health = 0.1;
    p.world.pieces.find((q) => q.kind === 'barge')!.state = 'broken';
    const g = p.guest('Late');
    await p.run(2);
    expect(g.world.boats).toHaveLength(8);
    expect(p.world.boats.filter((b) => b.team === 0)).toHaveLength(4);
    expect(g.world.pieces.find((q) => q.kind === 'barge')!.state).toBe('broken');
    expect(g.world.boats[0]!.id).toBe(g.client.you);
  });

  it('teams hold four, and people choose their side in the lobby', async () => {
    const p = new Party({ mode: 'teams' });
    const all = ['B', 'C', 'D', 'E', 'F', 'G', 'H'].map((n) => p.guest(n));
    const ninth = p.guest('I');
    await p.run(0.5);
    expect(p.host.members).toHaveLength(8);
    expect(ninth.ends).toEqual(['That game is full.']);
    for (const t of [0, 1]) expect(p.host.members.filter((m) => m.team === t)).toHaveLength(4);
    all[0]!.client.setTeam(all[0]!.client.you, 1 - p.host.members[1]!.team);
    await p.run(0.2);
    for (const t of [0, 1]) expect(p.host.members.filter((m) => m.team === t)).toHaveLength(4);
    p.host.start();
    await p.run(1);
    expect(p.session.controllers).toHaveLength(8);
    for (const m of p.host.members) expect(p.world.boats.find((b) => b.id === m.id)!.team).toBe(m.team);
  });

  it('goes back to the lobby and starts again with the same people', async () => {
    const p = new Party(), g = p.guest('Ben');
    await p.run(0.5);
    p.host.start();
    await p.run(3);
    p.host.gather();
    await p.run(0.5);
    expect(g.client.playing).toBe(false);
    expect(g.client.match).toBeNull();
    p.host.setRules({ ...p.host.rules, map: 'ice' });
    p.host.start();
    await p.run(3);
    expect(g.world.place.id).toBe('ice');
    expect(g.client.match!.ready).toBe(true);
    p.host.close();
    await p.run(0.5);
    expect(g.ends).toEqual(['The host has ended the game.']);
  });

  it('a silent device lets go of the wheel', () => {
    const c = new RemoteController(1);
    c.receive({ n: 1, i: [packInput({ ...IDLE_INPUT, throttle: 1 })] });
    expect(c.read().throttle).toBe(1);
    for (let i = 0; i < 20; i++) c.read();
    expect(c.read().throttle).toBe(0);
  });

  it('nonsense from another device does no harm', () => {
    expect(openInput([99, 'x', 4])).toEqual({ ...IDLE_INPUT, steer: 1, fire: true });
    expect(openInput(null)).toEqual(IDLE_INPUT);
    const c = new RemoteController(1);
    c.receive({ n: NaN, i: [] });
    c.receive({ n: 5, i: 'no' as unknown as number[][] });
    expect(c.read()).toEqual(IDLE_INPUT);
    expect(cleanName('  <b>\n\u202eA very long name  ')).toBe('<b> A very l');
    expect(cleanName(5, 2)).toBe('Captain 3');
    const p = new Party(), line = { send: () => {}, fast: () => {}, alive: () => true, route: async () => '', close: () => {}, onMessage: () => {}, onClose: () => {} } as Line;
    p.host.add(line);
    for (const m of [null, 5, 'x', {}, { k: 'boat', boat: 'x' }, { k: 'input' }, { k: 'team', team: 9 }]) expect(() => line.onMessage(m)).not.toThrow();
    expect(p.host.members).toHaveLength(1);
  });

  it('messages stay small enough for a phone', async () => {
    const p = new Party({ map: 'ice' });
    let bytes = 0, most = 0;
    p.host.add({ send: (m) => { bytes += JSON.stringify(m).length; }, fast: (m) => { const n = JSON.stringify(m as ToGuest).length; bytes += n; most = Math.max(most, n); }, alive: () => true, route: async () => '', close: () => {}, onMessage: () => {}, onClose: () => {} });
    const [g] = (p.host as unknown as { guests: { line: Line }[] }).guests;
    g!.line.onMessage({ k: 'hello', name: 'x', boat: 'light', look: '', token: 't', version: (p.host as unknown as { version: string }).version });
    p.host.start();
    for (let i = 0; i < 60 * 6; i++) p.host.advance(1 / 60);
    expect(bytes / 6).toBeLessThan(90_000);
    expect(most).toBeLessThan(8000);
  });
});
