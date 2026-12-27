import '@fontsource/barlow/latin-500.css';
import '@fontsource/barlow-condensed/latin-500.css';
import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/barlow-condensed/latin-700-italic.css';
import './ui/style.css';
import { Sound } from './audio/sound';
import { KeyboardController } from './controllers/keyboard';
import { World } from './core/world';
import { loadBotSettings, loadGameConfig } from './data';
import { GameRenderer } from './render/gameRenderer';
import { LocalSession } from './session/localSession';
import { Skirmish } from './session/skirmish';
import { Hud } from './ui/hud';
import { TuningPanel } from './ui/tuningPanel';

const PLAYER = 0;
const el = (id: string) => document.getElementById(id)!;

const config = loadGameConfig();
const world = new World(config, Math.floor(Math.random() * 1e9));
const keyboard = new KeyboardController(PLAYER);
const session = new LocalSession(world, [keyboard], PLAYER);
const skirmish = new Skirmish(world, session, keyboard, loadBotSettings());
// Bots fight behind the title until the player joins.
skirmish.restart(true);
const renderer = new GameRenderer(el('game'), world, PLAYER);
const hud = new Hud(world, renderer, PLAYER);
const sound = new Sound();
// Only for testing. The public site has no tuning panel.
if (!import.meta.env.DEV) el('tuning-hint').remove();
const panel = !import.meta.env.DEV ? null : new TuningPanel(config, renderer, session, skirmish.settings, () => skirmish.fill(), PLAYER, (text) => hud.say(text));
panel?.show(false);

type Mode = 'loading' | 'title' | 'playing' | 'paused';
let mode: Mode = 'loading';

function setMode(next: Mode): void {
  if (mode === 'title' && next === 'playing') {
    panel?.show(true);
    newFight();
    void sound.start();
  }
  mode = next;
  document.body.dataset.mode = mode;
  setShake();
  keyboard.enabled = mode === 'playing';
  keyboard.release();
  sound.setPaused(mode === 'paused');
}

function newFight(): void {
  skirmish.restart();
  renderer.reset();
  hud.reset();
}

el('play').addEventListener('click', () => setMode('playing'));
el('resume').addEventListener('click', () => setMode('playing'));
el('restart').addEventListener('click', () => { newFight(); setMode('playing'); });

const slider = (id: string, key: 'music' | 'effects') => {
  const input = el(id) as HTMLInputElement;
  input.value = String(sound.settings[key]);
  input.addEventListener('input', () => { sound.settings[key] = Number(input.value); sound.applySettings(); });
};
slider('music-volume', 'music');
slider('effects-volume', 'effects');
const calm = el('calm-camera') as HTMLInputElement;
// No shaking behind the title either.
const setShake = () => (renderer.rig.shakeScale = mode === 'title' ? 0 : calm.checked ? 0.15 : 1);
calm.addEventListener('change', setShake);

addEventListener('keydown', (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (mode === 'title' && (e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); setMode('playing'); return; }
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (mode === 'playing') setMode('paused');
    else if (mode === 'paused') setMode('playing');
  }
  if (mode !== 'playing') return;
  if (e.code === 'KeyT') panel?.toggle();
  if (e.code === 'KeyR') newFight();
  if (e.code === 'KeyM') {
    sound.settings.muted = !sound.settings.muted;
    sound.applySettings();
    hud.say(sound.settings.muted ? 'Sound off' : 'Sound on');
  }
});
// A clicked panel button would keep focus, and Space would press it again while drifting.
document.addEventListener('click', () => {
  if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur();
});
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'playing') setMode('paused'); });

let last = performance.now();
let wasCooling = false;
function frame(now: number): void {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, Math.max(0.001, (now - last) / 1000));
  last = now;
  if (mode === 'loading' || mode === 'paused') return;

  const events = session.advance(dt);
  const view = session.frame();
  const boat = view.boats.find((b) => b.id === PLAYER)!;
  for (const e of events) {
    renderer.onEvent(e, view);
    if (mode === 'title') continue;
    sound.onEvent(e, boat, renderer.rig.facing);
    hud.onEvent(e, view);
    panel?.onEvent(e);
  }
  const cooling = boat.diveCooldown > 0;
  if (wasCooling && !cooling) sound.diveReady();
  wasCooling = cooling;

  renderer.render(view, dt, mode === 'title');
  // After the camera has moved, so names and arrows stay on their boats.
  const torpedo = mode === 'playing' ? hud.update(view, dt) : null;
  sound.update(boat, keyboard.throttle, dt, torpedo);
}

void renderer.load().finally(() => {
  setMode('title');
  requestAnimationFrame(frame);
});

// Lets tests and the browser console look at the running game.
if (import.meta.env.DEV) Object.assign(window, { game: { world, session, skirmish, renderer, config } });
