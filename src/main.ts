import '@fontsource/barlow/latin-500.css';
import '@fontsource/barlow-condensed/latin-500.css';
import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/barlow-condensed/latin-700-italic.css';
import './ui/style.css';
import { Radio } from './audio/radio';
import { tension } from './audio/score';
import { Sound } from './audio/sound';
import { Bindings, type Action } from './controllers/bindings';
import { Keyboard } from './controllers/keyboard';
import { Player } from './controllers/player';
import { Touch } from './controllers/touch';
import { STREAK } from './core/combat';
import { nearestGate } from './core/match';
import { World } from './core/world';
import { loadBotSettings, loadGameConfig, MAPS, ROSTER } from './data';
import { GameRenderer, type Graphics } from './render/gameRenderer';
import type { Client } from './net/client';
import { cleanCode, isServerCode } from './net/codes';
import type { Host } from './net/host';
import { dialServer, hasServer } from './net/server';
import type { Rules } from './net/wire';
import { Career } from './session/career';
import { keepOffline } from './session/offline';
import { LocalSession } from './session/localSession';
import { Replay } from './session/replay';
import { Skirmish } from './session/skirmish';
import { Tally } from './session/tally';
import { Tutorial } from './session/tutorial';
import { packLook, type Challenge } from './data/looks';
import { CareerScreen, times } from './ui/careerScreen';
import { TitleScreen } from './ui/title';
import { BoatView } from './render/boatView';
import { Coach } from './ui/coach';
import { ControlsScreen } from './ui/controlsScreen';
import { Haptics } from './ui/haptics';
import { Hud } from './ui/hud';
import { Lobby } from './ui/lobby';
import { captainColor, isCaptain, setOwnLook, setPeople } from './ui/names';
import { goalFor, Setup, showReport, showResults } from './ui/setup';
import { TuningPanel } from './ui/tuningPanel';

/** In index.html, so it also works when this file cannot run. */
declare function startProblem(title: string, help: string): void;

/** The player's boat when playing alone or hosting. */
const PLAYER = 0;
/** The player's boat now. Other than 0 only in a match on somebody else's device. */
let me = PLAYER;
const el = (id: string) => document.getElementById(id)!;

function localStorageOrNull(): Storage | null {
  try { return localStorage; } catch { return null; }
}

/** The day on this device, as 2026-12-29. */
const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-'); };
const career = new Career(localStorageOrNull(), today);
setOwnLook(packLook(career.look));
const tally = new Tally();
/** How often the rival and the player sank each other in this match. */
const duel = { by: 0, on: 0, name: '' };

const config = loadGameConfig();
const world = new World(config, Math.floor(Math.random() * 1e9));
const bindings = new Bindings(localStorageOrNull());
const keyboard = new Keyboard(bindings);
const touch = new Touch();
const player = new Player(PLAYER, keyboard, touch);
const session = new LocalSession(world, [player], PLAYER);
const skirmish = new Skirmish(world, session, player, loadBotSettings());
/** Set while the tutorial runs in place of a fight. */
let tutorial: Tutorial | null = null;
const setup = new Setup(config, ({ boat, mode }) => {
  skirmish.mode = mode;
  skirmish.choose(boat);
  if (choosePlace()) { skirmish.restart(true); renderer.reset(); }
});
skirmish.type = setup.choice.boat;
skirmish.mode = setup.choice.mode;
world.setPlace(MAPS[setup.choice.map], setup.choice.weather);
const replay = new Replay();
/** When the player's boat went down, until its replay has started. */
let sunkAt: { time: number; by: number } | null = null;
// Bots fight behind the title until the player joins.
skirmish.restart(true);
const handheld = touch.on && Math.min(screen.width, screen.height) < 600;
const renderer = makeRenderer();
function makeRenderer(): GameRenderer {
  try {
    return new GameRenderer(el('game'), world, PLAYER, handheld);
  } catch (err) {
    startProblem('This browser cannot show 3D graphics', 'Turn on hardware acceleration in the browser settings and restart the browser, or try another browser. On an old computer, updating the graphics driver can help.');
    throw err;
  }
}
const hud = new Hud(world, renderer, PLAYER);
hud.tapHint = () => touch.on;
renderer.weather.onStrike = (far) => { if (mode === 'playing') sound.thunder(far); };
const haptics = new Haptics(PLAYER, () => touch.on);
const sound = new Sound();
const radio = new Radio(world, PLAYER, (line, { who, text, seconds }) => {
  sound.speak(line);
  if (sound.settings.voices > 0) hud.caption(who, who === 'Crew' ? '#9fd0ff' : captainColor(ROSTER.findIndex((c) => c.name === who)), text, seconds);
});
const controls = new ControlsScreen(bindings, touch);
const coach = new Coach(bindings, config, () => touch.on);
// Only for testing. The public site has no tuning panel.
if (!import.meta.env.DEV) el('tuning-hint').remove();
const panel = !import.meta.env.DEV ? null : new TuningPanel(config, renderer, session, skirmish.settings, () => skirmish.fill(), PLAYER, (text) => hud.say(text));
panel?.show(false);

/** Moves to the chosen map and weather, or to the calm harbour for lessons. Returns whether anything changed. */
function choosePlace(lesson = false): boolean {
  const { map: id, weather: sky } = online.rules ?? setup.choice;
  const map = MAPS[lesson ? 'harbour' : id], weather = lesson ? 'day' : sky;
  if (world.place === map && world.weather === weather) return false;
  world.setPlace(map, weather);
  renderer.setPlace();
  return true;
}

const careerScreen = new CareerScreen(career, () => setOwnLook(packLook(career.look)));
const title = new TitleScreen(career, (share) => { renderer.rig.spun -= share * 5; });
/** The next boat comes up in a burst of water where the last one was. */
function swapBoat(way: 1 | -1): void {
  setup.turn(way);
  title.showStats(5);
  const b = world.boats.find((o) => o.id === PLAYER);
  if (b) renderer.onEvent({ type: 'surfaced', boat: b.id, x: b.x, z: b.z, time: 0, distance: 0 }, session.frame());
}

type Mode = 'loading' | 'title' | 'setup' | 'career' | 'friends' | 'lobby' | 'playing' | 'paused' | 'over';
let mode: Mode = 'loading';

/** How long a picture took lately while playing, in milliseconds. */
let pace = 0;
function setMode(next: Mode): void {
  mode = next;
  document.body.dataset.mode = mode;
  setShake();
  const inMenu = mode !== 'playing' && mode !== 'paused' && mode !== 'over';
  BoatView.steady = inMenu;
  renderer.rig.aside = inMenu && mode !== 'title' && mode !== 'setup';
  if (mode === 'title') title.show();
  if (mode === 'paused') text('frames', pace ? `${Math.round(1000 / pace)} fps, ${renderer.drawn}` : '');
  player.enabled = mode === 'playing';
  panel?.show(mode === 'playing' || mode === 'paused');
  sound.setPaused(mode !== 'playing' && mode !== 'over');
  askFullScreen();
}

const STAY = 'full-fathom-fight-stay';
const canFill = typeof document.documentElement.requestFullscreen === 'function';
/** The player prefers the page with the browser around it. iPhones cannot leave it, so there the choice is kept. */
let stay = false;
try { stay = !canFill && localStorage.getItem(STAY) === 'yes'; } catch { /* Ask again. */ }
const isFull = () => !!document.fullscreenElement || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;

/** Phones get a tap screen from the start, because a browser only goes full screen after a tap. It comes back when they leave full screen in a menu. */
function askFullScreen(): void {
  const phone = touch.on && matchMedia('(hover: none) and (pointer: coarse)').matches;
  document.body.classList.toggle('windowed', phone && !stay && !isFull() && mode !== 'playing' && mode !== 'paused');
}

function stayInPage(): void {
  stay = true;
  if (!canFill) try { localStorage.setItem(STAY, 'yes'); } catch { /* Asks again next time. */ }
  askFullScreen();
}

/** Phones play better without the browser bars. Not every phone allows it. */
async function goFullScreen(): Promise<void> {
  if (!touch.on || stay) return;
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    await (screen.orientation as ScreenOrientation & { lock(way: string): Promise<void> }).lock('landscape');
  } catch { /* Playing in the page works as well. */ }
}

/** Starts a fight or the tutorial. Call it from a click or key press, so sound may start. */
function begin(kind: 'fight' | 'tutorial'): void {
  tutorial = kind === 'tutorial' ? new Tutorial(world, session, player) : null;
  choosePlace(!!tutorial);
  skirmish.rival = ROSTER.findIndex((c) => c.name === career.rival?.name);
  if (tutorial) tutorial.start(); else skirmish.restart();
  enter();
}

/** Everything that happens on this device when a match or lesson starts. */
function enter(goal = !tutorial): void {
  endReplay();
  renderer.reset();
  hud.reset();
  radio.reset();
  if (!tutorial) { tally.reset(); career.begin(); }
  Object.assign(duel, { by: 0, on: 0, name: tutorial || online.on ? '' : career.rival?.name ?? '' });
  // Before anybody speaks.
  void sound.start();
  if (goal) {
    hud.say(goalFor(world.mode, world.boats.find((b) => b.id === me)?.team ?? online.team) + (duel.name ? `. ${duel.name} is your rival` : ''), duel.name ? 4 : 3);
    radio.call('crew.start', 3);
  }
  void goFullScreen();
  setMode('playing');
}

function toMenu(to: 'title' | 'setup' | 'friends' | 'lobby' = 'title'): void {
  tutorial = null;
  setMe(PLAYER);
  choosePlace();
  skirmish.restart(true);
  endReplay();
  renderer.reset();
  hud.reset();
  setMode(to);
}

const press = (id: string, act: () => void) => el(id).addEventListener('click', act);
press('play', () => begin('fight'));
press('match-open', () => setMode('setup'));
press('boat-before', () => swapBoat(-1));
press('boat-after', () => swapBoat(1));
for (const [id, tab] of [['career-open', 'record'], ['rank', 'record'], ['goal', 'record'], ['paint-open', 'looks']] as const) press(id, () => { careerScreen.show(tab); setMode('career'); });
press('career-back', () => setMode('title'));
press('start', () => begin('fight'));
press('setup-back', () => setMode('title'));
press('rematch', () => { if (online.on) online.start(); else begin('fight'); });
press('over-boat', () => { if (online.on) online.gather(); else toMenu('setup'); });
press('over-menu', () => { if (online.on) online.leave(); else toMenu(); });
press('learn', () => begin('tutorial'));
press('title-controls', () => controls.show());
press('resume', () => { void goFullScreen(); setMode('playing'); });
press('restart', () => { if (online.on) online.gather(); else begin('fight'); });
press('pause-learn', () => begin('tutorial'));
press('pause-controls', () => controls.show());
press('menu', () => { if (online.on) online.leave(); else toMenu(); });
press('coach-skip', () => tutorial?.skip());
press('coach-fight', () => begin('fight'));
press('coach-menu', () => toMenu());
press('touch-pause', () => setMode('paused'));
press('rotate', () => { stay = false; void goFullScreen(); });
press('enter-full', () => { void goFullScreen().then(() => { if (!isFull()) stayInPage(); }); });
press('enter-stay', stayInPage);
document.addEventListener('fullscreenchange', askFullScreen);
if (!canFill) {
  el('enter-full').remove();
  el('enter-note').textContent = 'For full screen on this phone, open the Share menu, choose Add to Home Screen, and start the game from there.';
  el('enter-stay').textContent = 'Play here';
}

function setMe(id: number): void {
  me = player.boatId = hud.me = radio.me = haptics.me = id;
  renderer.setMe(id);
}

declare const __WIFI_ADDRESS__: string;
const text = (id: string, value: string) => { if (el(id).textContent !== value) el(id).textContent = value; };

/** Playing with friends: one device hosts, the others join it with a code. */
class Online {
  host: Host | null = null;
  private client: Client | null = null;
  private code = '';
  private closeRoom: () => void = () => {};
  private beat = 0;
  private ticker: Worker | null = null;
  private awake: { release(): Promise<void> } | null = null;
  private readonly lobby = new Lobby();
  /** Counts attempts, so a slow one that was left behind changes nothing. */
  private attempt = 0;

  get on(): boolean { return !!this.host || !!this.client; }
  /** Whether this player chooses the match and starts it. */
  get leads(): boolean { return !!this.host || (!!this.client && this.client.lead === this.client.you); }
  get match() { return this.client?.match ?? null; }
  get rules(): Rules | null { return this.host?.rules ?? this.client?.rules ?? null; }
  private get members() { return this.host?.members ?? this.client?.members ?? []; }
  get team(): number { return this.members.find((m) => m.id === (this.client?.you ?? PLAYER))?.team ?? 0; }

  constructor() {
    press('friends-open', () => { this.note(''); setMode('friends'); });
    press('friends-back', () => { this.attempt++; this.busy(false); setMode('title'); });
    press('friends-host', () => { void sound.start(); void goFullScreen(); void this.open(); });
    press('friends-server', () => { void sound.start(); void goFullScreen(); void this.enter('new'); });
    el('friends-server').hidden = !hasServer;
    text('friends-how', hasServer ? 'On this device works without the server, best on the same Wi-Fi. The strongest device should host.' : 'The match runs on this device, so the strongest one should host.');
    el('friends-join').addEventListener('submit', (e) => {
      e.preventDefault();
      (document.activeElement as HTMLElement | null)?.blur();
      void sound.start();
      void goFullScreen();
      void this.join((el('friend-code') as HTMLInputElement).value);
    });
    press('lobby-start', () => this.start());
    press('lobby-leave', () => this.leave());
    this.lobby.onRules = (rules) => { if (this.host) this.host.setRules(rules); else this.client?.setRules(rules); };
    this.lobby.onTeam = (id, team) => { if (this.host) this.host.setTeam(id, team); else this.client?.setTeam(id, team); };
    this.lobby.onBoat = (boat) => {
      skirmish.choose(boat);
      if (this.host) { this.host.members[0]!.boat = boat; this.host.changed(); } else this.client?.setBoat(boat);
    };
    addEventListener('pagehide', () => { this.host?.close(); this.client?.leave(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) void this.stayAwake(); });
  }

  /** Someone opened an invitation link. */
  invited(): boolean {
    const code = new URLSearchParams(location.search).get('join');
    if (!code) return false;
    history.replaceState(null, '', location.pathname);
    (el('friend-code') as HTMLInputElement).value = code.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
    return true;
  }

  private note(value: string): void { text('friends-note', value); }
  private busy(on: boolean): void { for (const id of ['friends-host', 'friends-server', 'friend-code', 'friend-name']) (el(id) as HTMLButtonElement).disabled = on; (el('friends-join').querySelector('button') as HTMLButtonElement).disabled = on; }

  private async open(): Promise<void> {
    const mine = ++this.attempt;
    this.busy(true);
    this.note('Opening a room');
    try {
      const [{ hostRoom }, { Host }] = await Promise.all([import('./net/room'), import('./net/host')]);
      const { map, weather, mode: kind, boat } = setup.choice;
      const host = new Host(world, session, skirmish, { name: this.lobby.name, boat, look: packLook(career.look) }, { map, weather, mode: kind, bots: true });
      const room = await hostRoom((line) => host.add(line));
      if (mine !== this.attempt) { room.close(); return; }
      this.host = host;
      this.code = room.code;
      this.closeRoom = room.close;
      host.onChange = () => this.changed();
      host.onNews = (line) => hud.note(line);
      // Timers in a hidden tab almost stop, but a worker keeps the match going for the others.
      this.ticker = new Worker(URL.createObjectURL(new Blob(['setInterval(() => postMessage(0), 33)'])));
      let before = performance.now();
      this.ticker.onmessage = () => {
        const now = performance.now();
        if (document.hidden) host.advance((now - before) / 1000);
        before = now;
      };
      this.begin();
    } catch (e) { if (mine === this.attempt) this.note((e as Error).message); }
    if (mine === this.attempt) this.busy(false);
  }

  private async join(typed: string): Promise<void> {
    const code = cleanCode(typed);
    if (code.length !== 4) this.note('The code has 4 letters.');
    else if (isServerCode(code) && !hasServer) this.note(`There is no game with the code ${code}.`);
    else await this.enter(code);
  }

  /** Into a friend's room, or with `new` into an own one on the server. */
  private async enter(asked: string): Promise<void> {
    const mine = ++this.attempt, fresh = asked === 'new', server = fresh || isServerCode(asked);
    let code = asked;
    this.busy(true);
    this.note(fresh ? 'Opening a room' : 'Joining');
    const slow = window.setTimeout(() => { if (server && mine === this.attempt) this.note('Waking up the server. This can take a few seconds.'); }, 2000);
    try {
      const { Client } = await import('./net/client');
      const dial = async () => {
        if (!server) return (await import('./net/room')).joinRoom(code);
        const got = await dialServer(code);
        this.code = code = got.code;
        return got.line;
      };
      const client = new Client(dial, this.lobby.name, setup.choice.boat, this.token(), undefined, server ? 'server' : 'host');
      client.look = packLook(career.look);
      client.onLobby = () => {
        if (client !== this.client) return;
        this.changed();
        // The host has gathered everybody again.
        if (!client.playing && mode !== 'lobby') toMenu('lobby');
      };
      client.onStart = (m) => {
        const again = mode === 'playing' || mode === 'paused';
        client.play(m, world, player);
        renderer.setPlace();
        setMe(m.you);
        enter(!again);
      };
      client.onNews = (line) => hud.note(line);
      client.onTrouble = (t) => { el('trouble').hidden = !t; text('trouble', t ?? ''); };
      client.onEnd = (why) => { if (client === this.client) { this.stop(); this.note(why); toMenu('friends'); } };
      // The lobby and even the start of a match can arrive before joining is reported as done.
      this.code = code;
      this.client = client;
      try { await client.join(); } catch (e) { if (this.client === client) this.client = null; throw e; }
      if (mine !== this.attempt) { client.leave(); if (this.client === client) this.client = null; return; }
      const { map, weather, mode: kind } = setup.choice;
      if (fresh) client.setRules({ map, weather, mode: kind, bots: true });
      this.begin();
    } catch (e) { if (mine === this.attempt) this.note(`${(e as Error).message}${fresh ? ' You can still host on this device.' : ''}`); }
    clearTimeout(slow);
    if (mine === this.attempt) this.busy(false);
  }

  /** Tells this device apart from others, so it gets its boat back after a break. */
  private token(): string {
    const fresh = [...crypto.getRandomValues(new Uint32Array(3))].join('-');
    try {
      const old = sessionStorage.getItem('full-fathom-fight-token') ?? fresh;
      sessionStorage.setItem('full-fathom-fight-token', old);
      return old;
    } catch { return fresh; }
  }

  private begin(): void {
    this.note('');
    document.body.classList.add('online');
    text('pause-title', 'Menu');
    text('restart', 'Back to lobby');
    text('over-boat', 'Back to lobby');
    text('menu', this.host ? 'End for everyone' : 'Leave match');
    text('over-menu', 'Leave');
    this.beat = window.setInterval(() => this.watch(), 500);
    void this.stayAwake();
    this.changed();
    // A match that runs already starts by itself.
    if (mode === 'friends') toMenu('lobby');
  }

  private changed(): void {
    const { rules } = this;
    if (!rules || !document.body.classList.contains('online')) return;
    setPeople(this.members);
    document.body.classList.toggle('guest', !this.leads);
    const at = location.hostname === 'localhost' && __WIFI_ADDRESS__ ? `${location.protocol}//${__WIFI_ADDRESS__}:${location.port}` : location.origin;
    this.lobby.show({ you: this.client?.you ?? PLAYER, lead: this.client?.lead ?? PLAYER, members: this.members, rules, code: this.code, link: `${at}${location.pathname}?join=${this.code}`, playing: this.host?.playing ?? this.client!.playing });
    if (mode === 'lobby' && choosePlace()) { skirmish.restart(true); renderer.reset(); }
  }

  start(): void {
    if (this.leads) this.client?.go('match');
    if (!this.host) return;
    const { place, weather } = world;
    this.host.start();
    if (place !== world.place || weather !== world.weather) renderer.setPlace();
    enter();
  }

  /** Everybody back to the lobby. */
  gather(): void {
    if (this.leads) this.client?.go('lobby');
    if (!this.host) return;
    this.host.gather();
    toMenu('lobby');
  }

  leave(): void {
    this.host?.close();
    this.client?.leave();
    this.stop();
    toMenu();
  }

  private stop(): void {
    const { closeRoom } = this;
    // The goodbye to the others needs a moment.
    setTimeout(closeRoom, 600);
    this.closeRoom = () => {};
    this.host = this.client = null;
    clearInterval(this.beat);
    this.ticker?.terminate();
    this.ticker = null;
    void this.awake?.release().catch(() => {});
    this.awake = null;
    el('trouble').hidden = el('signal').hidden = true;
    document.body.classList.remove('online', 'guest');
    setPeople([]);
    text('pause-title', 'Paused');
    text('restart', 'New match');
    text('over-boat', 'Change match');
    text('menu', 'Main menu');
    text('over-menu', 'Main menu');
    this.busy(false);
  }

  /** Twice a second: keeps the connection alive and says how good it is. */
  private watch(): void {
    this.client?.tick();
    const q = this.client?.quality, where = `Code ${this.code}`;
    const ping = !q || q.ping === null ? '' : `${Math.round(q.ping)} ms`;
    text('pause-net', q ? `${where}.${ping && ` Ping ${ping}`}` : `${where}. Friends can still join.`);
    el('signal').hidden = !q || !ping || mode !== 'playing' || !el('trouble').hidden;
    if (q) { el('signal').dataset.grade = q.grade; text('signal', ping); }
  }

  /** A sleeping phone would drop out. */
  private async stayAwake(): Promise<void> {
    if (!this.on || !('wakeLock' in navigator)) return;
    try { this.awake = await navigator.wakeLock.request('screen'); } catch { /* Not allowed right now. */ }
  }
}
const online = new Online();

/** Shows the chosen keys wherever a key is named. */
function showKeys(): void {
  const cap = (text: string) => { const k = document.createElement('kbd'); k.textContent = text; return k; };
  for (const e of document.querySelectorAll<HTMLElement>('[data-keys]')) {
    const actions = e.dataset.keys!.split(' ') as Action[];
    for (const old of e.querySelectorAll('kbd')) old.remove();
    // One key each for driving, and both choices for everything else.
    e.prepend(...actions.flatMap((a) => (actions.length > 1 ? bindings.names(a).slice(0, 1) : bindings.names(a))).map(cap));
  }
  el('item-key').textContent = bindings.names('item')[0] ?? '';
  el('dive-key').textContent = bindings.names('dive')[0] ?? '';
  coach.refresh();
}
bindings.onChange = showKeys;
showKeys();
void bindings.readLayout();
keyboard.onUse = () => touch.use(false);
touch.onSwitch = () => { coach.refresh(); if (controls.open) controls.close(); };

const slider = (id: string, key: 'music' | 'effects' | 'voices') => {
  const input = el(id) as HTMLInputElement;
  input.value = String(sound.settings[key]);
  input.addEventListener('input', () => { sound.settings[key] = Number(input.value); sound.applySettings(); });
};
slider('music-volume', 'music');
slider('effects-volume', 'effects');
slider('voices-volume', 'voices');
const calm = el('calm-camera') as HTMLInputElement;
// No shaking behind the title either.
const setShake = () => (renderer.rig.shakeScale = mode !== 'playing' && mode !== 'paused' ? 0 : calm.checked ? 0.15 : 1);
calm.addEventListener('change', setShake);
const graphics = el('graphics') as HTMLSelectElement, GRAPHICS = 'full-fathom-fight-graphics';
try { graphics.value = localStorage.getItem(GRAPHICS) ?? 'auto'; } catch { /* Automatic is fine. */ }
if (!graphics.value) graphics.value = 'auto';
renderer.setGraphics(graphics.value as Graphics);
// Automatic starts where it ended last time, so a slow device does not stutter at the start of every visit.
const LEVEL = 'full-fathom-fight-graphics-level';
try { renderer.startAt(Number(localStorage.getItem(LEVEL) ?? 0)); } catch { /* Starts at the best. */ }
renderer.onLevel = (level) => { try { localStorage.setItem(LEVEL, String(level)); } catch { /* Not saved. */ } };
graphics.addEventListener('change', () => {
  renderer.setGraphics(graphics.value as Graphics);
  graphics.blur();
  try { localStorage.setItem(GRAPHICS, graphics.value); } catch { /* Not saved. */ }
});
const vibration = el('vibration') as HTMLInputElement;
vibration.checked = haptics.on;
vibration.addEventListener('change', () => haptics.set(vibration.checked));
if (!Haptics.possible) el('vibration-row').remove();

addEventListener('keydown', (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (mode === 'friends' || mode === 'lobby') { if (mode === 'friends' && e.code === 'Escape') setMode('title'); return; }
  const action = bindings.actionOf(e.code);
  if (mode === 'career') { if (e.code === 'Escape') setMode('title'); return; }
  if (mode === 'title' || mode === 'setup' || mode === 'over') {
    if (mode === 'setup' && e.code === 'Escape') setMode('title');
    if (mode === 'title' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) swapBoat(e.code === 'ArrowLeft' ? -1 : 1);
    // A button chosen with Tab gets the key instead.
    if ((e.code === 'Enter' || (e.code === 'Space' && mode !== 'over')) && !(document.activeElement instanceof HTMLButtonElement)) {
      e.preventDefault();
      if (!online.on) begin('fight');
      else online.start();
    }
    return;
  }
  if (e.code === 'Escape' || action === 'pause') {
    if (mode === 'playing') setMode('paused');
    else if (mode === 'paused') setMode('playing');
  }
  if (mode !== 'playing') return;
  if (e.code === 'KeyT' && !action) panel?.toggle();
  if (e.code === 'Enter' && !action) tutorial?.skip();
  if (action === 'newFight' && !online.on) { restartKey = e.code; restartHeld = 0; }
  if (action === 'mute') {
    sound.settings.muted = !sound.settings.muted;
    sound.applySettings();
    hud.say(sound.settings.muted ? 'Sound off' : 'Sound on');
  }
});
addEventListener('keyup', (e) => { if (e.code === restartKey) restartKey = ''; });
addEventListener('blur', () => { restartKey = ''; });
// Holding a phone upright pauses, because the turn-your-phone notice covers the game.
matchMedia('(orientation: portrait)').addEventListener('change', (e) => { if (e.matches && touch.on && mode === 'playing') setMode('paused'); });
// A clicked panel button would keep focus, and Space would press it again while drifting.
document.addEventListener('click', () => {
  if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur();
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) sound.wake();
  else if (mode === 'playing' && !online.on) setMode('paused');
});
for (const kind of ['pointerup', 'keydown']) window.addEventListener(kind, () => sound.wake(), { passive: true });

/** The key for a new match while it is held, and for how long. One press must not throw a match away. */
let restartKey = '', restartHeld = 0;
const HOLD = 0.9;
function holdToRestart(dt: number): void {
  if (mode !== 'playing') restartKey = '';
  restartHeld = restartKey ? restartHeld + dt : 0;
  hud.hold(restartKey ? `Keep holding for a new ${tutorial ? 'tutorial' : 'match'}` : '', restartHeld / HOLD);
  if (restartHeld < HOLD) return;
  restartKey = '';
  begin(tutorial ? 'tutorial' : 'fight');
}

/** How close the whirlpool, the giant wave or an open gate is, for its sound. */
function roar(b: { x: number; z: number }, time: number): number {
  const s = world.sea(time);
  const { dam } = world.config.map;
  if (dam) return s.gates * Math.max(0.12, 1 - Math.hypot(b.x - nearestGate(dam, b.x), b.z - dam.z) / 130);
  if (s.whirl > 0) return s.whirl * Math.max(0, 1 - Math.hypot(b.x - s.whirlX, b.z - s.whirlZ) / 110);
  return s.giant * Math.max(0, 1 - Math.abs(b.x * s.dirX + b.z * s.dirZ - s.front) / 90);
}

function endReplay(): void {
  sunkAt = null;
  if (!document.body.classList.contains('replay')) return;
  replay.stop();
  document.body.classList.remove('replay');
  renderer.reset();
}

/** Half a second after going down, shows how it happened until the boat comes back. */
function runReplay(boat: { sunk: boolean; respawnIn: number }): void {
  if (sunkAt && boat.sunk && world.time > sunkAt.time + 0.55 && !world.over) {
    replay.start(online.match ?? session, sunkAt.time, sunkAt.by, boat.respawnIn + 0.15);
    sunkAt = null;
    if (replay.running) {
      renderer.killer = replay.killer;
      renderer.reset();
      document.body.classList.add('replay');
      skipHeld = true;
    }
  }
  if (!document.body.classList.contains('replay')) return;
  // Firing skips it, once the button has been let go.
  const fire = player.wantsFire();
  if (!fire) skipHeld = false;
  if (!replay.running || !boat.sunk || world.over || (fire && !skipHeld)) endReplay();
}
let skipHeld = false;

function praise(done: readonly Challenge[]): void { for (const c of done) hud.note(`Challenge done: ${c.text}`); }

let last = performance.now();
let wasCooling = false;
function frame(now: number): void {
  requestAnimationFrame(frame);
  // Fast phone screens ask for 120 or more pictures a second. That only makes a phone hot, and a hot phone gets slow.
  if (handheld && now - last < 10.5) return;
  const dt = Math.min(0.1, Math.max(0.001, (now - last) / 1000));
  last = now;
  // Not in the first seconds, while things still load.
  if (mode === 'playing' && world.matchTime > 4) pace += (dt * 1000 - pace) * (pace ? Math.min(1, dt / 4) : 1);
  holdToRestart(dt);
  // Nobody can spoil the portrait behind the menu.
  if (mode === 'title' || mode === 'setup' || mode === 'career') {
    const own = world.boats.find((b) => b.id === PLAYER);
    if (own && !own.sunk) Object.assign(own, { health: config.boats[own.type].health, safeFor: 0.5, diveCooldown: Math.max(own.diveCooldown, 1) });
  }
  // A match with friends goes on behind the pause menu.
  if (mode === 'loading' || (mode === 'paused' && !online.on)) return;

  const menu = mode !== 'playing' && mode !== 'paused' && mode !== 'over', { match } = online;
  const events = match ? match.advance(dt) : online.host ? online.host.advance(dt) : session.advance(dt);
  // The first news from the host is still on its way.
  if (match && !match.ready) return;
  const view = (match ?? session).frame();
  const boat = view.boats.find((b) => b.id === me)!;
  if (mode === 'playing' && !tutorial) for (const e of events) if (e.type === 'sink' && e.boat === me && e.cause !== 'dam') sunkAt = { time: world.time, by: e.by };
  if (!menu) runReplay(boat);
  const film = document.body.classList.contains('replay') && replay.running ? replay.next(dt) : null;
  for (const e of film?.events ?? []) {
    renderer.onEvent(e, film!.frame);
    sound.onEvent(e, film!.frame.boats.find((b) => b.id === me)!, renderer.rig.facing);
  }
  for (const e of events) {
    if (!film) renderer.onEvent(e, view);
    if (menu) continue;
    if (mode === 'playing') haptics.onEvent(e, Math.hypot(e.x - boat.x, e.z - boat.z));
    // The live fight goes on in silence during a replay, except for news about the match.
    if (!film || e.boat === -1) sound.onEvent(e, boat, renderer.rig.facing);
    hud.onEvent(e, view);
    if (mode === 'playing' && !tutorial) radio.onEvent(e, view);
    panel?.onEvent(e);
    if (tutorial || mode === 'over') continue;
    tally.onEvent(e);
    praise(career.onEvent(e, me, (id) => (isCaptain(id) ? ROSTER[id]!.name : null)));
    if (e.type === 'sink' && duel.name) {
      if (e.boat === me && ROSTER[e.by]?.name === duel.name) duel.by++;
      if (e.by === me && ROSTER[e.boat]?.name === duel.name) duel.on++;
    }
  }
  if (!menu && !tutorial && mode !== 'over') {
    tally.update(view.boats, dt);
    if (!boat.sunk && boat.divePhase === 'under') praise(career.dived(dt));
  }
  if (mode === 'playing' && tutorial?.update(events, dt)) sound.stepDone();
  coach.update(menu ? null : tutorial);
  if ((mode === 'playing' || (mode === 'paused' && online.on)) && world.over) {
    const end = showResults(world, me);
    const news = career.finish({ won: end === 'won', map: world.place.id, weather: world.weather, mode: world.mode, boat: boat.type, sinks: boat.sinks });
    const old = duel.name && duel.by + duel.on > 0 ? `Your rival ${duel.name} sank you ${duel.by ? times(duel.by) : 'never'}, you sank them ${duel.on ? times(duel.on) : 'never'}` : '';
    const { rival } = career;
    showReport(world, me, tally, news, rival && rival.name !== duel.name && !online.on ? `${rival.name} has sunk you ${times(rival.by)} and is now your rival` : old, { name: career.rankName, next: career.next });
    sound.matchOver(end);
    radio.reset();
    if (end !== 'draw') radio.call(end === 'won' ? 'crew.win' : 'crew.lose', 5);
    setMode('over');
  }
  const cooling = boat.diveCooldown > 0;
  if (wasCooling && !cooling) sound.diveReady();
  wasCooling = cooling;

  if (film) renderer.render(film.frame, film.dt, 'replay', dt);
  else renderer.render(view, dt, mode === 'over' ? 'over' : menu ? 'menu' : 'play');
  // After the camera has moved, so names and arrows stay on their boats.
  const torpedo = mode === 'playing' || mode === 'paused' ? hud.update(view, dt) : null;
  if (mode === 'playing' && !tutorial) radio.update(view, dt, torpedo);
  hud.guide(view, tutorial?.guide() ?? null);
  sound.cold = renderer.weather.snowing && !menu;
  sound.update(boat, player.throttle, dt, torpedo, roar(boat, view.time), config.boats[boat.type].health, renderer.weather.storm && !menu,
    mode === 'playing' && !tutorial ? tension(boat, config.boats[boat.type].health, STREAK, world.timed && world.matchTime >= config.match.rush.at) : 0);
}

askFullScreen();
void sound.preload().catch(() => { /* Tried again when a match starts. */ });
void renderer.load().finally(() => {
  setMode(online.invited() ? 'friends' : 'title');
  requestAnimationFrame(frame);
  void keepOffline();
});

// Lets tests and the browser console look at the running game.
if (import.meta.env.DEV) Object.assign(window, { game: { replay, hud, world, session, skirmish, renderer, config, bindings, touch, player, online, career, setOwnLook, get tutorial() { return tutorial; } } });
