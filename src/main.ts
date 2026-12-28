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
import { World } from './core/world';
import { loadBotSettings, loadGameConfig, MAPS, ROSTER } from './data';
import { GameRenderer } from './render/gameRenderer';
import { LocalSession } from './session/localSession';
import { Replay } from './session/replay';
import { Skirmish } from './session/skirmish';
import { Tutorial } from './session/tutorial';
import { Coach } from './ui/coach';
import { ControlsScreen } from './ui/controlsScreen';
import { Haptics } from './ui/haptics';
import { Hud } from './ui/hud';
import { captainColor } from './ui/names';
import { MODES, Setup, showResults } from './ui/setup';
import { TuningPanel } from './ui/tuningPanel';

const PLAYER = 0;
const el = (id: string) => document.getElementById(id)!;

function localStorageOrNull(): Storage | null {
  try { return localStorage; } catch { return null; }
}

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
const renderer = new GameRenderer(el('game'), world, PLAYER, touch.on && Math.min(screen.width, screen.height) < 600);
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
  const map = MAPS[lesson ? 'harbour' : setup.choice.map], weather = lesson ? 'day' : setup.choice.weather;
  if (world.place === map && world.weather === weather) return false;
  world.setPlace(map, weather);
  renderer.setPlace();
  return true;
}

type Mode = 'loading' | 'title' | 'setup' | 'playing' | 'paused' | 'over';
let mode: Mode = 'loading';

function setMode(next: Mode): void {
  mode = next;
  document.body.dataset.mode = mode;
  setShake();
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
  if (tutorial) tutorial.start(); else skirmish.restart();
  endReplay();
  renderer.reset();
  hud.reset();
  if (!tutorial) hud.say(MODES[world.mode].goal, 3);
  radio.reset();
  if (!tutorial) radio.call('crew.start', 3);
  void sound.start();
  void goFullScreen();
  setMode('playing');
}

function toMenu(): void {
  tutorial = null;
  choosePlace();
  skirmish.restart(true);
  endReplay();
  renderer.reset();
  hud.reset();
  setMode('title');
}

const press = (id: string, act: () => void) => el(id).addEventListener('click', act);
press('play', () => setMode('setup'));
press('start', () => begin('fight'));
press('setup-back', () => setMode('title'));
press('rematch', () => begin('fight'));
press('over-boat', () => { toMenu(); setMode('setup'); });
press('over-menu', toMenu);
press('learn', () => begin('tutorial'));
press('title-controls', () => controls.show());
press('resume', () => { void goFullScreen(); setMode('playing'); });
press('restart', () => begin('fight'));
press('pause-learn', () => begin('tutorial'));
press('pause-controls', () => controls.show());
press('menu', toMenu);
press('coach-skip', () => tutorial?.skip());
press('coach-fight', () => begin('fight'));
press('coach-menu', toMenu);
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
const setShake = () => (renderer.rig.shakeScale = mode === 'title' || mode === 'setup' || mode === 'over' ? 0 : calm.checked ? 0.15 : 1);
calm.addEventListener('change', setShake);
const vibration = el('vibration') as HTMLInputElement;
vibration.checked = haptics.on;
vibration.addEventListener('change', () => haptics.set(vibration.checked));
if (!Haptics.possible) el('vibration-row').remove();

addEventListener('keydown', (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  const action = bindings.actionOf(e.code);
  if (mode === 'title' || mode === 'setup' || mode === 'over') {
    if (mode === 'setup' && e.code === 'Escape') setMode('title');
    // A button chosen with Tab gets the key instead.
    if ((e.code === 'Enter' || (e.code === 'Space' && mode !== 'over')) && !(document.activeElement instanceof HTMLButtonElement)) {
      e.preventDefault();
      if (mode === 'title') setMode('setup'); else begin('fight');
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
  if (action === 'newFight') begin(tutorial ? 'tutorial' : 'fight');
  if (action === 'mute') {
    sound.settings.muted = !sound.settings.muted;
    sound.applySettings();
    hud.say(sound.settings.muted ? 'Sound off' : 'Sound on');
  }
});
// Holding a phone upright pauses, because the turn-your-phone notice covers the game.
matchMedia('(orientation: portrait)').addEventListener('change', (e) => { if (e.matches && touch.on && mode === 'playing') setMode('paused'); });
// A clicked panel button would keep focus, and Space would press it again while drifting.
document.addEventListener('click', () => {
  if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur();
});
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'playing') setMode('paused'); });

/** How close the whirlpool or the giant wave is, for its sound. */
function roar(b: { x: number; z: number }, time: number): number {
  const s = world.sea(time);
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
    replay.start(session, sunkAt.time, sunkAt.by, boat.respawnIn + 0.15);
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

let last = performance.now();
let wasCooling = false;
function frame(now: number): void {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, Math.max(0.001, (now - last) / 1000));
  last = now;
  if (mode === 'loading' || mode === 'paused') return;

  const menu = mode === 'title' || mode === 'setup';
  const events = session.advance(dt);
  const view = session.frame();
  const boat = view.boats.find((b) => b.id === PLAYER)!;
  if (mode === 'playing' && !tutorial) for (const e of events) if (e.type === 'sink' && e.boat === PLAYER) sunkAt = { time: world.time, by: e.by };
  if (!menu) runReplay(boat);
  const film = document.body.classList.contains('replay') && replay.running ? replay.next(dt) : null;
  for (const e of film?.events ?? []) {
    renderer.onEvent(e, film!.frame);
    sound.onEvent(e, film!.frame.boats.find((b) => b.id === PLAYER)!, renderer.rig.facing);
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
  }
  if (mode === 'playing' && tutorial?.update(events, dt)) sound.stepDone();
  coach.update(menu ? null : tutorial);
  if (mode === 'playing' && world.over) {
    const won = showResults(world, PLAYER);
    sound.matchOver(won);
    radio.reset();
    radio.call(won ? 'crew.win' : 'crew.lose', 5);
    setMode('over');
  }
  const cooling = boat.diveCooldown > 0;
  if (wasCooling && !cooling) sound.diveReady();
  wasCooling = cooling;

  if (film) renderer.render(film.frame, film.dt, 'replay', dt);
  else renderer.render(view, dt, mode === 'over' ? 'over' : menu ? 'menu' : 'play');
  // After the camera has moved, so names and arrows stay on their boats.
  const torpedo = mode === 'playing' ? hud.update(view, dt) : null;
  if (mode === 'playing' && !tutorial) radio.update(view, dt, torpedo);
  hud.guide(view, tutorial?.guide() ?? null);
  sound.update(boat, player.throttle, dt, torpedo, roar(boat, view.time), config.boats[boat.type].health, renderer.weather.storm && !menu,
    mode === 'playing' && !tutorial ? tension(boat, config.boats[boat.type].health, STREAK, world.timed && world.matchTime >= config.match.rush.at) : 0);
}

askFullScreen();
void renderer.load().finally(() => {
  setMode('title');
  requestAnimationFrame(frame);
});

// Lets tests and the browser console look at the running game.
if (import.meta.env.DEV) Object.assign(window, { game: { replay, world, session, skirmish, renderer, config, bindings, touch, player, get tutorial() { return tutorial; } } });
