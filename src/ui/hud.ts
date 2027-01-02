import { nearestGate } from '../core/match';
import { aimTall, aimTarget, canBeHit } from '../core/combat';
import { hitsObstacle } from '../core/collide';
import { clamp } from '../core/math';
import { isUnder } from '../core/dive';
import type { BoatState, Cause, GameEvent, ItemType } from '../core/types';
import type { World } from '../core/world';
import { STREAK } from '../core/combat';
import { ROSTER, TEAMS } from '../data';
import { CAUSES, colorOf, isCaptain, nameOf } from './names';
import { ITEM_ICONS } from '../render/arsenal';
import type { GameRenderer } from '../render/gameRenderer';
import type { Frame } from '../session/localSession';

/** The core works in metres per second. The HUD shows knots. */
const KNOTS = 1.944;
const RING = 2 * Math.PI * 42;
const ITEM_NAMES: Record<ItemType, string> = { torpedo: 'Torpedo', mines: 'Mines', harpoon: 'Harpoon', shield: 'Shield', shockwave: 'Shockwave', mortar: 'Mortar', salvo: 'Torpedo salvo', barrage: 'Rocket barrage', rapid: 'Autocannon' };
const get = <T extends Element = HTMLElement>(id: string) => document.getElementById(id) as unknown as T;
const make = (className: string, parent: HTMLElement) => {
  const e = document.createElement('div');
  e.className = className;
  parent.append(e);
  return e;
};
const STREAKS = ['', '', 'Two in a row', 'Three in a row', 'Rampage', 'Unstoppable', 'Nobody is safe'];
const streakName = (n: number) => STREAKS[n] ?? `Terror of the bay, ${n} in a row`;

interface Area { left: number; right: number; top: number; bottom: number }
/** What the player's hits on one boat took, shown over it. Quick hits add up. */
interface Dealt { el: HTMLElement; boat: number; sum: number; age: number; x: number; y: number; z: number; sank: boolean }
interface Label { box: HTMLElement; text: Text; bar: HTMLElement; lag: HTMLElement; mini: HTMLElement; keep: number; hot: number; streak: HTMLElement; lift: number }

/** Everything on top of the picture. Plain HTML, and it only reads from the core. */
export class Hud {
  private readonly speed = get('speed');
  private readonly speedBar = get('speed-bar');
  private readonly health = get('health');
  private readonly healthBar = get('health-bar');
  private readonly healthLate = get('health-late');
  private readonly item = get('item');
  private readonly itemIcon = get('item-icon');
  private readonly itemLabel = get('item-label');
  private readonly dive = get('dive');
  private readonly diveRing = get<SVGCircleElement>('dive-ring');
  private readonly diveNumber = get('dive-number');
  private readonly diveLabel = get('dive-label');
  private readonly drift = get('drift');
  private readonly driftBar = get('drift-bar');
  private readonly driftLabel = get('drift-label');
  private readonly toast = get('toast');
  private readonly aim = get('aim');
  private readonly hitMark = get('hit-mark');
  private readonly tally = get('tally');
  private readonly feed = get('feed');
  private readonly sunk = get('sunk');
  private readonly sunkBy = get('sunk-by');
  private readonly sunkIn = get('sunk-in');
  private readonly sunkHow = get('sunk-how');
  private readonly zoneMarks: HTMLElement[] = [];
  private readonly radioBox = get('radio');
  private radioTimer = 0;
  private gunMark: HTMLElement | null = null;
  private shipMark: { box: HTMLElement; bar: HTMLElement } | null = null;
  private readonly guideBox = get('guide');
  private readonly guideArrow = this.guideBox.querySelector('i')!;
  private readonly guideText = this.guideBox.querySelector('span')!;
  private readonly labelBox = get('labels');
  private readonly arrowBox = get('arrows');
  private readonly labels = new Map<number, Label>();
  private readonly threats: HTMLElement[] = [];
  private readonly hurts: { el: HTMLElement; x: number; z: number; left: number }[] = [];
  private readonly dealt: Dealt[] = [];
  private hitBoat = -1;
  private hitAt: { x: number; y: number; z: number } | null = null;
  private toastTimer = 0;
  /** Parts of the screen with big text, which names over places stay out of. */
  private taken: Area[] = [];
  private readonly drops = new WeakMap<HTMLElement, number>();
  private readonly holdBox = get('hold');
  private late = 1;
  private shownItem = '';
  private shownTally = '';
  private shownClock = '';
  /** When the dive started, to notice a tap that was too short to stay under. */
  private divedAt = 0;
  private rigAt = -9;
  /** Set in touch mode, where a short tap on Dive is a common mistake. */
  tapHint = () => false;

  constructor(private readonly world: World, private readonly renderer: GameRenderer, public me = 0) {
    this.diveRing.style.strokeDasharray = `${RING}`;
  }

  /** Clears the last fight. */
  reset(): void {
    this.feed.replaceChildren();
    for (const h of this.hurts) h.el.remove();
    this.hurts.length = 0;
    for (const d of this.dealt) d.el.remove();
    this.dealt.length = 0;
    this.hitBoat = -1;
    this.hitMark.classList.remove('show');
    for (const l of this.labels.values()) l.box.remove();
    this.labels.clear();
    this.shownTally = '';
    this.late = 1;
    this.rigAt = -9;
    this.toast.classList.remove('show');
    this.sunkBy.textContent = '';
    this.radioBox.classList.remove('show');
  }

  /** Writes down what is said over the radio. */
  caption(who: string, color: string, text: string, seconds: number): void {
    const name = document.createElement('b');
    name.textContent = who;
    name.style.color = color;
    this.radioBox.replaceChildren(name, ` ${text}`);
    this.radioBox.classList.add('show');
    clearTimeout(this.radioTimer);
    this.radioTimer = window.setTimeout(() => this.radioBox.classList.remove('show'), seconds * 1000 + 700);
  }

  private replay(e: HTMLElement): void {
    e.classList.remove('show');
    void e.offsetWidth; // Restarts the animation.
    e.classList.add('show');
  }

  say(text: string, seconds = 1.3): void {
    this.toast.textContent = text;
    this.replay(this.toast);
    clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => { this.toast.classList.remove('show'); this.arrange(); }, seconds * 1000);
    this.arrange();
  }

  /** Keeps the message under the clock, and notes where both are. */
  private arrange(): void {
    const clock = get('clock').getBoundingClientRect();
    this.taken = clock.height ? [clock] : [];
    if (!this.toast.classList.contains('show')) return;
    this.toast.style.top = `${Math.max(this.renderer.size.height * 0.2, clock.bottom + 8)}px`;
    const text = document.createRange();
    text.selectNodeContents(this.toast);
    this.taken.push(text.getBoundingClientRect());
  }

  /** How far a held key has come. No text hides it. */
  hold(text: string, done: number): void {
    this.holdBox.classList.toggle('on', !!text);
    if (!text) return;
    if (this.holdBox.firstElementChild!.textContent !== text) this.holdBox.firstElementChild!.textContent = text;
    this.holdBox.querySelector('i')!.style.transform = `scaleX(${clamp(done, 0, 1)})`;
  }

  onEvent(e: GameEvent, frame: Frame): void {
    if (e.type === 'sink') this.addSink(e.boat, e.by, e.cause);
    if (e.type === 'hit' && e.by === this.me && e.boat !== this.me) this.landed(e.boat, e.amount, e);
    if (e.type === 'shotBlocked' && e.boat === this.me && this.counts(e, frame)) {
      // Ice, barges, rigs and the supply ship have no number, only the mark.
      this.hitBoat = -1;
      this.hitAt = { x: e.x, y: e.y, z: e.z };
      this.hitMark.classList.remove('sank');
      this.hitMark.style.setProperty('--hard', '0.9');
      this.replay(this.hitMark);
    }
    if (e.type === 'sink' && e.by === this.me) {
      this.say(`Sank ${nameOf(e.boat)}`);
      for (const d of this.dealt) if (d.boat === e.boat) { d.sank = true; d.el.classList.add('sank'); }
      if (this.hitBoat === e.boat) { this.hitMark.classList.add('sank'); this.replay(this.hitMark); }
    }
    if (e.type === 'seaWarning') this.say(e.kind === 'gates' ? 'Sirens! The dam is about to open. Get away from the wall' : e.kind === 'whirlpool' ? 'Whirlpool forming. Stay away from it' : 'Giant wave coming. Point your bow at it', 3.2);
    if (e.type === 'seaStart' && e.kind === 'gates') this.say('The gates are open', 2);
    if (e.type === 'seaEnd' && e.kind === 'gates') this.say('The gates are closed. The lake has dropped, watch for walls', 3);
    if (e.type === 'tideFalling') this.say('The tide is falling. Watch the sandbars', 2.6);
    if (e.type === 'zoneTaken' || e.type === 'zoneLost') this.zoneNews(e);
    if (e.type === 'streak' && e.count >= STREAK && e.boat !== this.me) this.addRow(e.boat, `has sunk ${e.count} in a row`);
    if (e.type === 'streakEnd' && e.by === this.me) this.say(`Ended ${nameOf(e.boat)}'s streak of ${e.count}`, 1.8);
    if (e.type === 'rush') this.say('Final rush. Crates return twice as fast', 2.6);
    if (e.type === 'harpoonHit' && e.by === this.me) this.say(`Hooked ${nameOf(e.boat)}`);
    if (e.type === 'fuse' && e.kind === 'pier' && this.near(e, 40)) this.say('The pier is falling. Get out from under it', 1.8);
    if (e.type === 'fuse' && (e.kind === 'berg' || e.kind === 'wall') && this.near(e, 34)) this.say('Ice is falling. Get clear', 1.6);
    if (e.type === 'supplyComes') this.say('Supply ship. Shoot it for rare weapons', 3);
    if (e.type === 'supplySunk' && e.boat >= 0) this.addRow(e.boat, 'sank the supply ship');
    if (e.type === 'gunsTaken' && e.boat !== this.me) this.addRow(e.boat, 'took the fort guns');
    if (e.type === 'leak' && this.near(e, 55)) this.say(e.boat === this.me ? 'It is leaking oil. Shoot the oil to light it' : 'A barge is leaking oil', 2.2);
    if (e.type === 'ignite' && e.boat !== this.me && this.near(e, 45)) this.say('The oil is burning. Get off it or dive', 1.8);
    if (e.type === 'fuse' && e.kind === 'rig' && this.world.boats.some((b) => b.id === this.me && Math.hypot(b.x - e.x, b.z - e.z) < 60)) this.say('The rig is about to blow. Get clear', 2.2);
    if (e.boat !== this.me) return;
    if (e.type === 'gunsTaken') this.say('The fort guns are yours. They fire when you fire', 2.8);
    if (e.type === 'gunsLost' && !this.world.over) this.say('Fort guns lost', 1.2);
    if (e.type === 'break' && e.kind === 'rig') this.rigAt = this.world.time;
    // A rig takes the barges beside it along. The rig is the news then.
    if (e.type === 'break' && e.kind !== 'container' && !(e.kind === 'barge' && this.world.time - this.rigAt < 1)) this.say(e.kind === 'floe' ? 'Through the ice' : e.kind === 'berg' || e.kind === 'wall' ? 'You brought down the ice' : e.kind === 'barge' ? 'Fuel barge blown up' : e.kind === 'pier' ? 'You brought down the pier' : 'You blew up the rig', 1.4);
    if (e.type === 'harpoonHit') this.say('Hooked. Boost or dive to break free', 2);
    if (e.type === 'streak') this.say(streakName(e.count), 1.8);
    if (e.type === 'thrown') this.say('Thrown by the wave');
    if (e.type === 'diveStart') this.divedAt = this.world.time;
    if (e.type === 'foamWarning' && e.reason === 'released' && this.world.time - this.divedAt < 0.65 && this.tapHint()) this.say('Hold the dive button to stay under', 2.2);
    if (e.type === 'foamWarning' && e.reason === 'shockwave') this.say('Forced up by a shockwave');
    if (e.type === 'hit') {
      const from = e.by === this.me ? undefined : frame.boats.find((b) => b.id === e.by);
      if (from) this.hurts.push({ el: make('hurt', this.arrowBox), x: from.x, z: from.z, left: 1.2 });
    }
    if (e.type === 'sink') {
      const how = CAUSES[e.cause], line = isCaptain(e.by) ? ROSTER[e.by]?.line : '';
      this.sunkBy.textContent = e.by >= 0 ? `Sunk by ${nameOf(e.by)} (${how})` : `Sunk (${how})`;
      this.sunkHow.textContent = line ? `${nameOf(e.by)} ${line}` : '';
    }
    if (e.type === 'pickup') this.say(ITEM_NAMES[e.item]);
    if (e.type === 'diveDenied') this.say(e.reason === 'shallow' ? 'Too shallow to dive' : 'Dive recharging');
    if (e.type === 'foamWarning' && e.reason === 'shallow') this.say('Shallow water. Surfacing');
  }

  /** Whether a shell that met something solid did damage to it. */
  private counts(at: { x: number; z: number }, { supply }: Frame): boolean {
    const { breaks } = this.world.config;
    return this.world.pieces.some((p) => (p.state === 'whole' || p.state === 'fuse') && !!breaks[p.kind]?.aimed && Math.hypot(p.o.x - at.x, p.o.z - at.z) < (p.o.kind === 'circle' ? p.o.r : p.o.hx) + 3)
      || (!!supply && supply.down < 0 && Math.hypot(supply.x - at.x, supply.z - at.z) < 16);
  }

  /** A hit by the player: a mark, the damage, and a flash of the enemy's bar. */
  private landed(boat: number, amount: number, at: { x: number; y: number; z: number }): void {
    if (amount < 0.5) return;
    const l = this.labels.get(boat);
    if (l) { l.hot = 1; this.replay(l.mini); }
    this.hitBoat = boat;
    this.hitAt = null;
    this.hitMark.classList.remove('sank');
    this.hitMark.style.setProperty('--hard', clamp(amount / 40, 0, 1).toFixed(2));
    this.replay(this.hitMark);
    let d = this.dealt.find((o) => o.boat === boat && o.age < 0.9 && !o.sank);
    if (!d) this.dealt.push((d = { el: make('dealt', this.arrowBox), boat, sum: 0, age: 0, x: 0, y: 0, z: 0, sank: false }));
    Object.assign(d, { sum: d.sum + amount, age: 0, x: at.x, y: at.y, z: at.z });
    d.el.textContent = String(Math.round(d.sum));
    d.el.classList.toggle('heavy', d.sum >= 30);
  }

  /** Keeps marks on the boat that was hit. They stay where it was once it dives, so they give nobody away. */
  private placeHits(frame: Frame, dt: number): void {
    const fixed = this.hitAt && this.renderer.project(this.hitAt.x, this.hitAt.y, this.hitAt.z);
    if (this.hitAt) this.hitMark.hidden = !fixed;
    if (fixed) this.hitMark.style.transform = `translate(${fixed.x.toFixed(1)}px, ${fixed.y.toFixed(1)}px)`;
    for (let i = this.dealt.length - 1; i >= 0; i--) {
      const d = this.dealt[i]!, o = frame.boats.find((b) => b.id === d.boat);
      d.age += dt;
      if (d.age > 1.15) { d.el.remove(); this.dealt.splice(i, 1); continue; }
      if (o && !o.sunk && !isUnder(o) && !d.sank) { d.x = o.x; d.y = o.y; d.z = o.z; }
      const p = this.renderer.project(d.x, d.y + 1, d.z);
      d.el.hidden = !p;
      if (d.boat === this.hitBoat) this.hitMark.hidden = !p;
      if (!p) continue;
      if (d.boat === this.hitBoat) this.hitMark.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
      const up = 1 - Math.exp(-5 * d.age);
      d.el.style.opacity = String(clamp((1.15 - d.age) * 4, 0, 1));
      d.el.style.transform = `translate(${(p.x + 38 + 10 * up).toFixed(1)}px, ${(p.y - 10 - 26 * up).toFixed(1)}px) translate(-50%, -50%) scale(${(1 + 0.55 * Math.exp(-13 * d.age)).toFixed(3)})`;
    }
  }

  private name(id: number): HTMLElement {
    const s = document.createElement('b');
    s.textContent = nameOf(id);
    s.style.setProperty('--c', colorOf(this.world, id));
    return s;
  }

  private addSink(boat: number, by: number, cause: Cause): void {
    if (by >= 0) this.addRow(by, 'sank', boat, `(${CAUSES[cause]})`);
    else this.addRow(boat, `sank (${CAUSES[cause]})`);
  }

  private addRow(who: number, did: string, whom = -1, how = ''): void {
    const row = make('row', this.feed);
    if (who === this.me || whom === this.me) row.classList.add('mine');
    row.append(this.name(who), ` ${did} `);
    if (whom >= 0) row.append(this.name(whom), ` ${how}`);
    while (this.feed.children.length > 4) this.feed.firstElementChild!.remove();
    setTimeout(() => row.remove(), 6000);
  }

  /** A line about people coming and going. */
  note(text: string): void {
    const row = make('row', this.feed);
    row.textContent = text;
    while (this.feed.children.length > 4) this.feed.firstElementChild!.remove();
    setTimeout(() => row.remove(), 6000);
  }

  private zoneNews(e: { type: 'zoneTaken' | 'zoneLost'; zone: string; team: number }): void {
    const zone = this.world.zones.find((z) => z.id === e.zone)?.name ?? '';
    const ours = e.team === this.world.boats.find((b) => b.id === this.me)?.team;
    if (e.type === 'zoneTaken') this.say(`${ours ? 'We' : TEAMS[e.team]?.name ?? 'They'} took the ${zone.toLowerCase()}`, 1.6);
    else if (ours) this.say(`We lost the ${zone.toLowerCase()}`, 1.6);
  }

  private near(e: { x: number; z: number }, d: number): boolean {
    return this.world.boats.some((b) => b.id === this.me && Math.hypot(b.x - e.x, b.z - e.z) < d);
  }

  /** Puts a name over a place, unless it is off the screen. */
  private pin(e: HTMLElement, x: number, y: number, z: number): boolean {
    const p = this.renderer.project(x, y, z);
    e.hidden = !p || p.x < 30 || p.x > this.renderer.size.width - 30;
    if (p && !e.hidden) this.pins.push({ e, x: p.x, y: clamp(p.y, this.renderer.size.height * 0.2, this.renderer.size.height * 0.6) });
    return !e.hidden;
  }
  private pins: { e: HTMLElement; x: number; y: number }[] = [];
  /** Where the names of boats are now. */
  private tags: { x: number; y: number; half: number; high: number }[] = [];

  /** Places the names. One that would cover big text or another name moves to the nearest free place above or below. */
  private placePins(dt: number): void {
    const taken = [...this.taken, ...this.tags.map((t) => ({ left: t.x - t.half, right: t.x + t.half, top: t.y - t.high, bottom: t.y }))];
    for (const { e, x, y } of this.pins.sort((a, b) => a.y - b.y)) {
      const half = e.textContent!.length * 3.9 + 8, high = 27;
      const free = (down: boolean): number => {
        let low = y;
        for (let n = 0; n < 12; n++) {
          const t = taken.find((o) => x + half > o.left && x - half < o.right && low > o.top && low - high < o.bottom);
          if (!t) break;
          low = down ? t.bottom + high + 1 : t.top - 1;
        }
        return low;
      };
      const above = free(false), below = free(true), low = above - high < 8 || below - y < (y - above) * 0.6 ? below : above;
      taken.push({ left: x - half, right: x + half, top: low - high, bottom: low });
      const before = this.drops.get(e) ?? low - y, drop = before + (low - y - before) * Math.min(1, dt * 14);
      this.drops.set(e, drop);
      e.style.transform = `translate(${x.toFixed(1)}px, ${(y + drop).toFixed(1)}px) translate(-50%, -100%)`;
    }
    this.pins = [];
    this.tags = [];
  }

  /** Names over the fort guns and the supply ship. */
  private targets(b: BoatState, frame: Frame): void {
    const { guns, timed, config: { match } } = this.world;
    this.gunMark ??= make('zone', this.labelBox);
    const d = guns ? Math.hypot(guns.x - b.x, guns.z - b.z) : 0;
    // Free guns are only worth a word from close by.
    const show = guns && timed && !this.world.over && (guns.owner >= 0 || (guns.rest === 0 && d < 110));
    if (!show) this.gunMark.hidden = true;
    else if (this.pin(this.gunMark, guns.x, 6, guns.z)) {
      const text = guns.owner === this.me ? `Your fort guns ${Math.ceil(guns.left)} s` : guns.owner >= 0 ? `${nameOf(guns.owner)}: fort guns ${Math.ceil(guns.left)} s`
        : guns.by === this.me ? `Hold on ${Math.max(1, Math.ceil((1 - guns.hold) * match.guns.captureTime))}` : `${guns.name} ${Math.round(d)} m`;
      if (this.gunMark.textContent !== text) this.gunMark.textContent = text;
      this.gunMark.style.setProperty('--c', guns.owner >= 0 ? colorOf(this.world, guns.owner) : '#e9eef2');
    }
    if (!this.shipMark) {
      const box = make('label', this.labelBox);
      Object.assign(make('name', box), { textContent: 'Supply ship' });
      this.shipMark = { box, bar: make('fill', make('mini', box)) };
      box.style.setProperty('--c', '#ffb52a');
    }
    const s = frame.supply;
    if (!s || s.down >= 0) this.shipMark.box.hidden = true;
    else if (this.pin(this.shipMark.box, s.x, 10, s.z)) this.shipMark.bar.style.transform = `scaleX(${clamp(s.health / match.supply.health, 0, 1)})`;
  }

  /** Names over the zones, with their distance. */
  private zones(b: BoatState): void {
    this.world.zones.forEach((z, i) => {
      const e = (this.zoneMarks[i] ??= make('zone', this.labelBox));
      if (!this.pin(e, z.x, 9, z.z)) return;
      e.style.setProperty('--c', TEAMS[z.owner]?.color ?? '#e9eef2');
      const d = Math.hypot(z.x - b.x, z.z - b.z);
      const text = d < z.radius ? (z.contested ? `${z.name}: contested` : z.name) : `${z.name} ${Math.round(d)} m`;
      if (e.textContent !== text) e.textContent = text;
    });
    for (let i = this.world.zones.length; i < this.zoneMarks.length; i++) this.zoneMarks[i]!.hidden = true;
  }

  /** Points at a place: a marker over it when it is in view, or an arrow around the boat when not. */
  guide(frame: Frame, to: { x: number; z: number } | null): void {
    const b = frame.boats.find((o) => o.id === this.me);
    this.guideBox.classList.toggle('on', !!to && !!b && !b.sunk);
    if (!to || !b) return;
    const p = this.renderer.project(to.x, this.world.seaHeightAt(to.x, to.z) + 5.2, to.z);
    const inView = p && p.x > 40 && p.x < this.renderer.size.width - 40 && p.y > 0 && p.y < this.renderer.size.height - 40;
    this.guideBox.classList.toggle('far', !inView);
    this.guideText.textContent = `${Math.round(Math.hypot(to.x - b.x, to.z - b.z))} m`;
    // Raised, so it does not cover the name and health of the boat it points at.
    if (inView) { this.guideBox.style.transform = `translate(${p.x}px, ${Math.max(p.y - 32, 52)}px)`; this.guideArrow.style.transform = ''; return; }
    const c = this.renderer.project(b.x, b.y + 1, b.z) ?? { x: this.renderer.size.width / 2, y: this.renderer.size.height / 2 };
    const a = this.bearing(b, to.x, to.z), r = Math.min(this.renderer.size.width, this.renderer.size.height) * 0.27;
    this.guideBox.style.transform = `translate(${c.x + Math.sin(a) * r}px, ${c.y - Math.cos(a) * r}px)`;
    this.guideArrow.style.transform = `rotate(${a + Math.PI}rad)`;
  }

  /** Screen angle of a point in the bay, clockwise from straight ahead. */
  private bearing(b: BoatState, x: number, z: number): number {
    const h = this.renderer.rig.facing;
    const dx = x - b.x, dz = z - b.z;
    return Math.atan2(dz * Math.sin(h) - dx * Math.cos(h), dx * Math.sin(h) + dz * Math.cos(h));
  }

  /** Whatever hides a boat also hides its name: land, ships and forts. */
  private blocked(b: BoatState, o: BoatState): boolean {
    const n = 16;
    for (let i = 1; i < n; i++) {
      const x = b.x + ((o.x - b.x) * i) / n, z = b.z + ((o.z - b.z) * i) / n;
      if (this.world.groundAt(x, z) > 3 || hitsObstacle(this.world.config.map, x, z, 0, 'shots')) return true;
    }
    return false;
  }

  /** Returns how close the nearest incoming torpedo is, for the alarm sound. */
  update(frame: Frame, dt: number): number | null {
    const { config } = this.world;
    const b = frame.boats.find((o) => o.id === this.me);
    if (!b) return null;
    this.status(b, dt);
    this.enemies(b, frame, dt);
    this.zones(b);
    this.targets(b, frame);
    this.placePins(dt);
    this.placeHits(frame, dt);

    const own = this.world.boats.find((o) => o.id === this.me)!, ready = !b.sunk && canBeHit(b);
    const target = ready ? aimTarget(this.world, own) : null, tall = ready && !target ? aimTall(this.world, own) : null;
    const seen = target && frame.boats.find((o) => o.id === target.boat.id);
    const at = tall ? this.renderer.project(tall.piece.o.x, 7, tall.piece.o.z) : seen && this.renderer.project(seen.x, seen.y + 1, seen.z);
    this.aim.classList.toggle('tall', !!tall);
    // One dot for every hit it still takes.
    if (tall) this.aim.dataset.left = '•'.repeat(Math.ceil(tall.piece.health / config.combat.cannon.damage));
    this.aim.classList.toggle('on', !!at);
    if (at) this.aim.style.transform = `translate(${at.x}px, ${at.y}px)`;

    // Arrows sit on a circle around the player's boat.
    const centre = this.renderer.project(b.x, b.y + 1, b.z) ?? { x: this.renderer.size.width / 2, y: this.renderer.size.height / 2 };
    const place = (e: HTMLElement, angle: number) => (e.style.transform = `translate(${centre.x}px, ${centre.y}px) rotate(${angle}rad) translateY(-${Math.min(this.renderer.size.width, this.renderer.size.height) * 0.21}px)`);

    let nearest: number | null = null;
    let used = 0;
    for (const t of b.sunk ? [] : frame.torpedoes) {
      if (!this.world.foe(t.by, b)) continue;
      const sin = Math.sin(t.heading), cos = Math.cos(t.heading);
      const ahead = (b.x - t.x) * sin + (b.z - t.z) * cos;
      const side = Math.abs((b.x - t.x) * cos - (b.z - t.z) * sin);
      if (ahead < 0 || ahead > 75 || side > 5 + ahead * 0.12) continue;
      const arrow = (this.threats[used] ??= make('threat', this.arrowBox));
      used++;
      arrow.hidden = false;
      arrow.style.setProperty('--near', String(clamp(1.35 - ahead / 90, 0.6, 1.3)));
      place(arrow, this.bearing(b, t.x, t.z));
      nearest = Math.min(nearest ?? Infinity, ahead);
    }
    // The giant wave, from the warning until it has gone past.
    const sea = this.world.sea(frame.time);
    const gap = b.x * sea.dirX + b.z * sea.dirZ - sea.front;
    if (!this.world.config.map.dam && sea.marked && this.world.plan.kind === 'wave' && gap > -6 && Math.abs(b.x * sea.dirZ - b.z * sea.dirX - sea.offset) < this.world.config.match.wave.band * 1.05) {
      const arrow = (this.threats[used] ??= make('threat', this.arrowBox));
      used++;
      arrow.hidden = false;
      arrow.style.setProperty('--near', String(clamp(1.7 - gap / 130, 0.9, 1.6)));
      place(arrow, this.bearing(b, b.x - sea.dirX * 50, b.z - sea.dirZ * 50));
    }
    // The open gates, while their current can be felt.
    const { dam } = this.world.config.map;
    if (dam && sea.marked && !b.sunk) {
      const x = nearestGate(dam, b.x), far = Math.hypot(b.x - x, b.z - dam.z);
      if (far < dam.reach) {
        const arrow = (this.threats[used] ??= make('threat', this.arrowBox));
        used++;
        arrow.hidden = false;
        arrow.style.setProperty('--near', String(clamp(1.7 - far / 60, 0.6, 1.6)));
        place(arrow, this.bearing(b, x, dam.z));
      }
    }
    for (let i = used; i < this.threats.length; i++) this.threats[i]!.hidden = true;

    for (let i = this.hurts.length - 1; i >= 0; i--) {
      const h = this.hurts[i]!;
      h.left -= dt;
      if (h.left <= 0) { h.el.remove(); this.hurts.splice(i, 1); continue; }
      h.el.style.opacity = String(Math.min(1, h.left));
      place(h.el, this.bearing(b, h.x, h.z));
    }

    this.sunk.classList.toggle('on', b.sunk);
    if (b.sunk) this.sunkIn.textContent = `Back in ${Math.max(1, Math.ceil(b.respawnIn))}`;
    document.body.classList.toggle('low-health', !b.sunk && b.health / config.boats[b.type].health < 0.3);
    return nearest;
  }

  private enemies(b: BoatState, frame: Frame, dt: number): void {
    const close: { l: Label; x: number; y: number; d: number }[] = [];
    for (const [id, l] of this.labels) if (!frame.boats.some((o) => o.id === id)) { l.box.remove(); this.labels.delete(id); }
    for (const o of frame.boats) {
      if (o.id === this.me) continue;
      let l = this.labels.get(o.id);
      if (!l) {
        const box = make('label', this.labelBox);
        const name = make('name', box);
        const text = document.createTextNode('');
        name.append(text);
        const mini = make('mini', box), lag = make('fill lag', mini);
        l = { box, text, mini, lag, bar: make('fill', mini), keep: 1, hot: 0, streak: make('streak', name), lift: 0 };
        this.labels.set(o.id, l);
      }
      const d = Math.hypot(o.x - b.x, o.z - b.z);
      // Nothing may give a diver away except bubbles and the foam ring.
      // In a storm the dark hides far boats, and the searchlight shows even divers.
      const lit = this.world.lit(o, frame.time);
      const p = o.sunk || (isUnder(o) && !lit) || d > 130 || (o.team !== b.team && this.world.dark(b, o, frame.time)) || this.blocked(b, o) ? null : this.renderer.project(o.x, o.y + 3.6, o.z);
      l.box.hidden = !p;
      if (!p) { l.lift = 0; continue; }
      // A bot may have taken over from somebody who left.
      if (l.text.data !== nameOf(o.id)) l.text.data = nameOf(o.id);
      l.box.style.setProperty('--c', colorOf(this.world, o.id));
      l.box.classList.toggle('friend', o.team === b.team);
      const streak = o.streak >= STREAK ? String(o.streak) : '';
      if (l.streak.textContent !== streak) l.streak.textContent = streak;
      close.push({ l, x: p.x, y: p.y, d });
      const health = clamp(o.health / this.world.config.boats[o.type].health, 0, 1);
      // The pale part follows slowly, which shows how much a hit took.
      l.hot = Math.max(0, l.hot - dt * 1.1);
      l.keep = health > l.keep ? health : l.hot > 0.6 ? l.keep : Math.max(health, l.keep - dt * 0.7);
      l.box.style.opacity = String(Math.max(clamp(1.5 - d / 110, 0.35, 1), clamp(l.hot * 3, 0, 1)));
      l.bar.style.transform = `scaleX(${health})`;
      l.lag.style.transform = `scaleX(${l.keep})`;
    }
    // The closest boat keeps its place. A name that would cover it moves above it.
    for (const { l, x, y, d } of close.sort((a, c) => a.d - c.d)) {
      const size = clamp(1.1 - d / 260, 0.65, 1), half = (l.text.data.length * 3.9 + 8) * size, high = 24 * size;
      let low = y;
      for (let again = true; again;) {
        const t = this.tags.find((o) => x + half > o.x - o.half && x - half < o.x + o.half && low > o.y - o.high && low - high < o.y);
        again = !!t;
        if (t) low = t.y - t.high - 1;
      }
      this.tags.push({ x, y: low, half, high });
      l.lift += (low - y - l.lift) * Math.min(1, dt * 14);
      l.box.style.transform = `translate(${x.toFixed(1)}px, ${(y + l.lift).toFixed(1)}px) translate(-50%, -100%) scale(${size})`;
    }
  }

  /** Team points beside the clock, and who holds which zone. */
  private teams(): void {
    const { mode, teamScore, zones } = this.world;
    for (const i of [0, 1] as const) {
      const e = get(`team-${i}`);
      e.hidden = mode === 'solo';
      const text = String(Math.floor(teamScore[i]));
      if (e.textContent !== text) e.textContent = text;
    }
    const chips = get('zone-chips');
    while (chips.children.length > zones.length) chips.lastElementChild!.remove();
    zones.forEach((z, i) => {
      const e = (chips.children[i] as HTMLElement | undefined) ?? make('chip', chips);
      if (e.textContent !== z.name) e.textContent = z.name;
      e.style.setProperty('--c', TEAMS[z.owner]?.color ?? '#a3b0bb');
      e.style.setProperty('--t', TEAMS[z.hold > 0 ? 0 : 1].color);
      e.style.setProperty('--hold', String(Math.abs(z.hold)));
      e.classList.toggle('contested', z.contested);
    });
  }

  private clock(): void {
    this.teams();
    const { timed, timeLeft, matchTime, plan, config: { match } } = this.world;
    const left = Math.ceil(timeLeft - 1e-6);
    const until = Math.ceil(match.event.from - matchTime);
    const { dam } = this.world.config.map, gates = dam?.opens.find(([from, to]) => matchTime >= from - dam.warn && matchTime < to);
    const opens = gates ? Math.ceil(gates[0] - matchTime) : 0;
    const note = !timed ? '' : gates ? (opens > 0 ? `Dam opens in ${opens}` : 'Dam open') : dam ? (matchTime >= match.rush.at ? 'Final rush' : '') : matchTime >= match.event.warnAt && matchTime < match.event.to
      ? `${plan.kind === 'whirlpool' ? 'Whirlpool' : 'Giant wave'}${until > 0 ? ` in ${until}` : ''}`
      : matchTime >= match.rush.at ? 'Final rush' : matchTime >= match.tide.from ? 'Low tide' : '';
    const text = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}|${note}`;
    if (text === this.shownClock) return;
    this.shownClock = text;
    const box = get('clock');
    box.hidden = !timed;
    box.dataset.late = String(left <= 10);
    get('clock-time').textContent = text.split('|')[0]!;
    get('clock-note').textContent = note;
    this.arrange();
  }

  private status(b: BoatState, dt: number): void {
    const { dive, handling, boats } = this.world.config;
    const speed = b.sunk ? 0 : Math.hypot(b.vx, b.vz);
    this.speed.textContent = String(Math.round(speed * KNOTS));
    this.speedBar.style.transform = `scaleX(${clamp(speed / 35, 0, 1)})`;
    this.speedBar.dataset.boost = String(b.boostTime > 0);

    const health = clamp(b.health / boats[b.type].health, 0, 1);
    // The pale bar behind follows slowly, which shows how much a hit took.
    this.late = health > this.late ? health : Math.max(health, this.late - dt * 0.55);
    this.health.textContent = String(Math.ceil(Math.max(0, b.health)));
    this.healthBar.style.transform = `scaleX(${health})`;
    this.healthLate.style.transform = `scaleX(${this.late})`;
    this.healthBar.dataset.low = String(health < 0.3);

    // While the autocannon runs, its time left stands in an empty slot.
    const rapid = !b.item && b.rapid > 0 && !b.sunk, item = b.item ?? (rapid ? 'rapid' : null);
    const held = rapid ? `Autocannon ${b.rapid.toFixed(1)}` : item ? ITEM_NAMES[item] : 'No item';
    if (this.shownItem !== held) {
      this.shownItem = held;
      this.itemIcon.setAttribute('d', item ? ITEM_ICONS[item] : '');
      this.itemLabel.textContent = held;
      this.item.classList.toggle('full', !!b.item);
      this.item.classList.toggle('rare', item === 'salvo' || item === 'barrage' || item === 'rapid');
    }
    this.clock();
    const order = this.world.standings();
    const tally = this.world.mode + order.map((o) => `${nameOf(o.id)}:${o.sinks}/${o.id === this.me ? o.deaths : ''}`).join();
    if (tally !== this.shownTally) {
      this.shownTally = tally;
      this.tally.replaceChildren();
      // The first three, and the player's own place when that is lower.
      const mine = order.findIndex((o) => o.id === this.me);
      for (const i of mine > 2 ? [0, 1, 2, mine] : [0, 1, 2]) {
        const o = order[i];
        if (!o) continue;
        const e = make(o.id === this.me ? 'place me' : 'place', this.tally);
        for (const text of [String(i + 1), nameOf(o.id), String(o.sinks)]) e.append(Object.assign(document.createElement('span'), { textContent: text }));
        e.style.setProperty('--c', colorOf(this.world, o.id));
      }
    }

    const under = isUnder(b) && !b.sunk;
    const max = boats[b.type].maxDiveTime;
    let fill = 1, mode = 'ready', number = '', label = 'Dive ready';
    if (under) {
      const left = Math.max(0, max - b.underTime);
      fill = left / max;
      number = left.toFixed(1);
      mode = left < 1.2 ? 'low' : 'under';
      label = b.divePhase === 'surfacing' ? 'Surfacing' : 'Release to surface';
    } else if (b.diveCooldown > 0) {
      fill = 1 - b.diveCooldown / dive.cooldown;
      number = String(Math.ceil(b.diveCooldown));
      mode = 'wait';
      label = 'Recharging';
    } else if (this.world.depthAt(b.x, b.z) < dive.minDepth) {
      mode = 'shallow';
      label = 'Too shallow';
    }
    this.dive.dataset.mode = mode;
    this.diveRing.style.strokeDashoffset = `${RING * (1 - clamp(fill, 0, 1))}`;
    this.diveNumber.textContent = number;
    this.diveLabel.textContent = label;

    // How far a drift has charged. In a boost it shows what is left.
    const boost = b.boostTime > 0 && !b.drifting && !b.sunk, shown = boost || (b.drifting && !b.sunk);
    this.drift.classList.toggle('on', shown);
    if (!shown) return;
    const level = boost ? (b.boostPower > handling.boostSmall ? 2 : 1) : b.driftCharge >= handling.driftLargeCharge ? 2 : b.driftCharge >= handling.driftSmallCharge ? 1 : 0;
    this.drift.dataset.level = String(level);
    const word = boost ? ['', 'Boost', 'Full boost'][level]! : ['Drift', 'Boost ready', 'Full boost ready'][level]!;
    if (this.driftLabel.textContent !== word) this.driftLabel.textContent = word;
    this.driftBar.style.transform = `scaleX(${clamp(boost ? b.boostTime / handling.boostTime : b.driftCharge / handling.driftLargeCharge, 0, 1)})`;
  }
}
