import { clamp } from '../core/math';
import { isUnder } from '../core/dive';
import type { BoatState, GameEvent } from '../core/types';
import VOICES from '../data/voices.json';
import type { Line } from './radio';
import { Score } from './score';

const FILES = {
  music: 'music-enemy-ship-approaching', drums: 'music-war-drums', water: 'water-loop', bubbles: 'bubbles-loop', bubble: 'bubble-1',
  splash1: 'splash-1', splash2: 'splash-2', splash3: 'splash-3', splashBig: 'splash-big',
  cannon1: 'cannon-1', cannon2: 'cannon-2', boom: 'cannon-boom', explosion1: 'explosion-1', explosion2: 'explosion-2',
  hullHit1: 'hull-hit-1', hullHit2: 'hull-hit-2', wreckage: 'wreckage', crate: 'crate', mineDrop: 'mine-drop',
} as const;
type Clip = keyof typeof FILES;

export interface SoundSettings { music: number; effects: number; voices: number; muted: boolean }

/** Music, guns and splashes come from CC0 files. The engine, boost and sonar are made here in code. */
export class Sound {
  readonly settings: SoundSettings = { music: 0.6, effects: 0.8, voices: 0.9, muted: false };
  private ctx: AudioContext | null = null;
  private paused = false;
  private readonly clips = new Map<Clip, AudioBuffer>();
  private master!: GainNode;
  private musicGain!: GainNode;
  private effectsGain!: GainNode;
  private voiceGain!: GainNode;
  private voices: AudioBuffer | null = null;
  private speaking: AudioBufferSourceNode | null = null;
  private voicesAhead: Promise<AudioBuffer> | null = null;
  /** The latest line that was called before the voices were ready. */
  private early: { line: Line; at: number } | null = null;
  /** The music steps back while somebody talks. */
  private talkUntil = 0;
  private score: Score | null = null;
  private calmGain!: GainNode;
  /** Other boats' sounds. They go through the muffle, so a dive shuts out the battle. */
  private worldGain!: GainNode;
  /** Where the event being played happened. Null for the player's own. */
  private place: { near: number; pan: number } | null = null;
  private alarmIn = 0;
  /** Everything above water passes through here and is muffled during a dive. */
  private muffle!: BiquadFilterNode;
  private engine!: { low: OscillatorNode; high: OscillatorNode; filter: BiquadFilterNode; gain: GainNode };
  private waterGain!: GainNode;
  /** War drums that come in with speed, drifting and boosting. */
  private drumGain!: GainNode;
  private heat = 0;
  private bubbleGain!: GainNode;
  private roarGain!: GainNode;
  private rainGain!: GainNode;
  private rainTone!: BiquadFilterNode;
  /** Cold places have wind in the air instead of rain. */
  cold = false;
  private misfire = 0;
  private noise!: AudioBuffer;
  private rev = 0;

  constructor() {
    try {
      Object.assign(this.settings, JSON.parse(localStorage.getItem('full-fathom-fight-sound') ?? '{}'));
    } catch { /* Storage can be blocked. The defaults are fine. */ }
  }

  /** Gets the voices ready ahead, so the first match does not start in silence. Browsers allow this before the first click. */
  preload(): Promise<AudioBuffer> {
    this.voicesAhead ??= fetch('./audio/voices.ogg').then(async (r) => new OfflineAudioContext(1, 1, 44100).decodeAudioData(await r.arrayBuffer()));
    this.voicesAhead.then((v) => { this.voices = v; }, () => { this.voicesAhead = null; });
    return this.voicesAhead;
  }

  private async loadVoices(): Promise<void> {
    try {
      await this.preload();
    } catch (err) {
      console.warn('No radio voices', err);
      return;
    }
    if (this.early && performance.now() - this.early.at < 2500) this.speak(this.early.line);
    this.early = null;
  }

  /** Browsers only allow sound after a click or key press, so call this from one. */
  async start(): Promise<void> {
    if (this.ctx) return this.wake();
    const ctx = (this.ctx = new AudioContext());
    const gain = (to: AudioNode, value: number) => {
      const g = ctx.createGain();
      g.gain.value = value;
      g.connect(to);
      return g;
    };
    const limiter = ctx.createDynamicsCompressor();
    limiter.connect(ctx.destination);
    this.master = gain(limiter, 1);
    this.muffle = ctx.createBiquadFilter();
    this.muffle.type = 'lowpass';
    this.muffle.frequency.value = 20000;
    this.muffle.connect(this.master);
    this.musicGain = gain(this.muffle, 0);
    this.effectsGain = gain(this.master, 1);
    this.worldGain = gain(this.muffle, 1);
    this.voiceGain = gain(this.master, 1);
    this.applySettings();

    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    // Deep noise for big water.
    const roar = ctx.createBufferSource(), low = ctx.createBiquadFilter();
    roar.buffer = this.noise;
    roar.loop = true;
    low.type = 'lowpass';
    low.frequency.value = 210;
    this.roarGain = gain(this.effectsGain, 0);
    roar.connect(low).connect(this.roarGain);
    roar.start();

    // Rain and wind: bright noise. A dive shuts it out.
    const rain = ctx.createBufferSource(), high = ctx.createBiquadFilter();
    rain.buffer = this.noise;
    rain.loop = true;
    rain.playbackRate.value = 0.83;
    high.type = 'bandpass';
    high.frequency.value = 2600;
    high.Q.value = 0.35;
    this.rainGain = gain(this.worldGain, 0);
    this.rainTone = high;
    rain.connect(high).connect(this.rainGain);
    rain.start();

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 300;
    const engineGain = gain(this.effectsGain, 0);
    filter.connect(engineGain);
    const osc = (type: OscillatorType, level: number) => {
      const o = ctx.createOscillator();
      o.type = type;
      o.connect(gain(filter, level));
      o.start();
      return o;
    };
    this.engine = { low: osc('sawtooth', 0.5), high: osc('square', 0.22), filter, gain: engineGain };

    void this.loadVoices();
    await Promise.all(
      (Object.keys(FILES) as Clip[]).map(async (name) => {
        try {
          const file = await fetch(`./audio/${FILES[name]}.ogg`);
          this.clips.set(name, await ctx.decodeAudioData(await file.arrayBuffer()));
        } catch (err) {
          console.warn(`No sound for ${name}`, err);
        }
      }),
    );
    this.calmGain = gain(this.musicGain, 0.75);
    this.loop('music', this.calmGain);
    this.drumGain = gain(this.musicGain, 0);
    this.loop('drums', this.drumGain);
    this.score = new Score(ctx, this.musicGain, this.effectsGain, ctx.currentTime);
    this.waterGain = gain(this.effectsGain, 0);
    this.loop('water', this.waterGain);
    this.bubbleGain = gain(this.effectsGain, 0);
    this.loop('bubbles', this.bubbleGain);
  }

  applySettings(): void {
    try {
      localStorage.setItem('full-fathom-fight-sound', JSON.stringify(this.settings));
    } catch { /* Not saved. Nothing else breaks. */ }
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.settings.muted ? 0 : 1, t, 0.03);
    this.musicGain.gain.setTargetAtTime(this.settings.music, t, 0.05);
    this.voiceGain.gain.setTargetAtTime(this.settings.voices * 1.15, t, 0.05);
    this.effectsGain.gain.setTargetAtTime(this.settings.effects, t, 0.05);
    this.worldGain.gain.setTargetAtTime(this.settings.effects, t, 0.05);
  }

  /** Speaks one line over the radio. It cuts off whoever was talking. */
  speak(line: Line): void {
    if (this.settings.voices === 0) return;
    if (!this.ctx || !this.voices) { this.early = { line, at: performance.now() }; return; }
    const [from, seconds] = VOICES[line] as [number, number, string];
    try { this.speaking?.stop(); } catch { /* It had ended. */ }
    const s = (this.speaking = this.ctx.createBufferSource());
    s.buffer = this.voices;
    s.connect(this.voiceGain);
    s.start(0, from, seconds);
    this.talkUntil = this.ctx.currentTime + seconds;
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
    if (!this.ctx) return;
    void (paused ? this.ctx.suspend() : this.ctx.resume());
  }

  /** A phone call or another app can stop the sound. The next touch, or coming back to the page, starts it again. */
  wake(): void {
    if (this.ctx && !this.paused && this.ctx.state !== 'running') void this.ctx.resume().catch(() => { /* The next touch tries again. */ });
  }

  private loop(name: Clip, to: AudioNode): void {
    const buffer = this.clips.get(name);
    if (!buffer) return;
    const s = this.ctx!.createBufferSource();
    s.buffer = buffer;
    s.loop = true;
    s.connect(to);
    s.start();
  }

  /** Sends a sound to the right side and distance. */
  private out(g: GainNode): void {
    if (!this.place) { g.connect(this.effectsGain); return; }
    const pan = this.ctx!.createStereoPanner();
    const fade = this.ctx!.createGain();
    pan.pan.value = this.place.pan;
    fade.gain.value = this.place.near;
    g.connect(fade).connect(pan).connect(this.worldGain);
  }

  private play(name: Clip, volume: number, rate = 1): void {
    const buffer = this.clips.get(name);
    if (!this.ctx || !buffer) return;
    const s = this.ctx.createBufferSource();
    const g = this.ctx.createGain();
    s.buffer = buffer;
    s.playbackRate.value = rate * (0.94 + Math.random() * 0.12);
    g.gain.value = volume;
    s.connect(g);
    this.out(g);
    s.start();
  }

  private tone(from: number, to: number, seconds: number, volume: number, type: OscillatorType = 'triangle', delay = 0): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + seconds);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(volume, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    o.connect(g);
    this.out(g);
    o.start(t);
    o.stop(t + seconds + 0.02);
  }

  private whoosh(from: number, to: number, seconds: number, volume: number): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const s = this.ctx.createBufferSource();
    const f = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    s.buffer = this.noise;
    s.loop = true;
    f.type = 'bandpass';
    f.Q.value = 0.9;
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(to, t + seconds);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(volume, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    s.connect(f).connect(g);
    this.out(g);
    s.start(t);
    s.stop(t + seconds + 0.05);
  }

  /** `me` is the player's boat and `facing` the way the camera looks, for volume and left or right. */
  onEvent(e: GameEvent, me: BoatState, facing: number): void {
    if (!this.ctx || !this.worldGain) return;
    const placed = e.type === 'crateBack' || e.type === 'fuse' || e.type === 'break' || e.type === 'mend' || e.type === 'crash' || e.type === 'gunFire' || e.type === 'supplyDrop' || e.type === 'supplySunk';
    const own = !placed && (e.boat === me.id || e.boat === -1);
    const dx = e.x - me.x, dz = e.z - me.z;
    const d = Math.hypot(dx, dz);
    const near = own ? 1 : clamp(1 - d / 150, 0, 1) ** 2;
    this.place = own ? null : { near, pan: clamp(((dz * Math.sin(facing) - dx * Math.cos(facing)) / Math.max(d, 12)) * 0.8, -0.8, 0.8) };
    if (near > 0.03) this.sounds(e, own, me);
    this.place = null;
  }

  private sounds(e: GameEvent, own: boolean, me: BoatState): void {
    const any = (...names: Clip[]) => names[Math.floor(Math.random() * names.length)]!;
    const splash = any('splash1', 'splash2', 'splash3');
    switch (e.type) {
      case 'land': this.play(splash, clamp(e.impact / 7, 0.35, 1.3)); if (own) this.tone(110, 45, 0.18, clamp(e.impact / 22, 0.08, 0.4), 'sine'); break;
      case 'bump': this.tone(150, 48, 0.22, 0.5, 'square'); this.play(splash, 0.6); break;
      case 'driftLevel': if (!own) break; this.whoosh(e.level === 1 ? 240 : 420, e.level === 1 ? 900 : 1700, 0.28, 0.35); this.tone(e.level === 1 ? 82 : 110, e.level === 1 ? 88 : 122, 0.25, 0.3, 'sawtooth'); break;
      case 'boost': this.whoosh(180, 2200, 0.9, 0.5 * e.level); this.tone(48, 95, 0.7, 0.3 * e.level, 'sawtooth'); this.tone(70, 30, 0.35, 0.5, 'sine'); break;
      case 'diveStart': this.play('splashBig', 0.8, 0.75); if (own) this.tone(120, 38, 0.6, 0.45, 'sine'); break;
      case 'diveUnder': if (own) { this.play('bubble', 0.6, 0.6); this.sonar(0.12); } break;
      case 'foamWarning': this.play('bubble', own ? 0.6 : 1.4, 0.8); if (own) this.tone(45, 90, 0.5, 0.35, 'sine'); break;
      case 'surfaced': this.play('splashBig', 1.2, 0.85); this.play('splash3', 0.8, 0.7); this.tone(85, 32, 0.45, 0.5, 'sine'); break;
      case 'diveDenied': if (own) this.tone(190, 130, 0.14, 0.2, 'square'); break;
      case 'fire': this.play(any('cannon1', 'cannon2'), own ? 0.5 : 0.75); this.tone(130, 38, 0.16, own ? 0.55 : 0.3, 'sine'); break;
      case 'shotSplash': this.play(splash, 0.5, 1.25); break;
      case 'shotBlocked': this.play(any('explosion1', 'explosion2'), 0.4, 1.3); if (own) this.tone(1250, 760, 0.06, 0.09, 'triangle'); break;
      case 'hit':
        this.play(any('hullHit1', 'hullHit2'), 0.9, own ? 0.8 : 1);
        if (e.cause === 'cannon') this.play('explosion2', 0.5, 1.15);
        if (own) this.tone(95, 34, 0.3, 0.6, 'sine');
        // A dry tick tells the player their shot counted, however far away.
        if (e.by === me.id && !own) { this.place = null; const hard = clamp(e.amount / 40, 0, 1); this.play('hullHit2', 0.5 + 0.3 * hard, 1.5 - 0.35 * hard); this.tone(1250, 760, 0.07, 0.2, 'triangle'); this.tone(2300, 1900, 0.03, 0.07, 'square'); }
        break;
      case 'protected': this.tone(900, 1300, 0.12, 0.12, 'triangle'); break;
      case 'ram': this.play('hullHit1', clamp(e.impact / 14, 0.3, 1.3), 0.7); break;
      case 'explode': this.play('boom', 1, 0.9); this.play('explosion1', 0.9, 0.85); this.play('splashBig', 0.8, 0.8); break;
      case 'sink':
        if (e.cause === 'dam') {
          this.play('splashBig', 1.3, 0.6); this.whoosh(1500, 90, 2.8, 1); this.tone(150, 32, 2.6, 0.5, 'sawtooth'); this.tone(70, 24, 1.3, 1, 'sine', 2.7);
          if (e.by === me.id && !own) { this.place = null; this.tone(220, 440, 0.35, 0.22, 'sawtooth'); this.tone(330, 660, 0.45, 0.16, 'triangle', 0.1); }
          break;
        }
        this.play('boom', 1.2, 0.72); this.play('explosion1', 1, 0.65); this.play('wreckage', 0.8, 0.8);
        if (e.by === me.id && !own) { this.place = null; this.tone(220, 440, 0.35, 0.22, 'sawtooth'); this.tone(330, 660, 0.45, 0.16, 'triangle', 0.1); }
        break;
      case 'respawn': if (own) { this.sonar(0.14); this.whoosh(200, 900, 0.5, 0.3); } break;
      case 'pickup': this.play('crate', own ? 0.8 : 0.4); if (own) { this.tone(420, 430, 0.1, 0.16); this.tone(630, 640, 0.18, 0.16, 'triangle', 0.09); } break;
      case 'torpedoFire': this.whoosh(900, 160, 0.6, 0.8); this.play(splash, 0.8, 0.8); this.tone(210, 90, 0.4, 0.3, 'sawtooth'); break;
      case 'fuse':
        // Ice cracks like a whip, then groans.
        if (e.kind === 'berg' || e.kind === 'wall') { this.play('explosion2', 1.1, 1.7); this.whoosh(6500, 500, 0.4, 1); this.tone(900, 120, 0.12, 0.5, 'square'); [0.18, 0.34, 0.6].forEach((d) => this.tone(700, 90, 0.08, 0.3, 'square', d)); this.tone(70, 38, 1.3, 0.8, 'sawtooth', 0.2); break; }
        // Steel groans before the pier falls. A chain snaps on the freighter.
        if (e.kind === 'pier') { this.play('wreckage', 1.2, 0.6); this.tone(64, 41, 1.1, 0.8, 'sawtooth'); this.tone(143, 97, 0.9, 0.3, 'sawtooth', 0.15); break; }
        if (e.kind === 'container') { this.play('hullHit2', 0.9, 0.7); this.tone(260, 90, 0.8, 0.35, 'sawtooth'); break; }
        for (let i = 0; i < 5; i++) { this.tone(420, 900, 0.24, 0.5, 'square', i * 0.5); this.tone(900, 420, 0.24, 0.5, 'square', 0.25 + i * 0.5); } break;
      case 'break':
        if (e.kind === 'floe') { this.play('explosion2', 0.7, 1.5); this.play(splash, 0.9, 0.8); this.whoosh(5200, 900, 0.32, 0.7); this.tone(190, 60, 0.2, 0.5, 'square'); break; }
        if (e.kind === 'berg' || e.kind === 'wall') { this.play('boom', 1.5, 0.55); this.play('splashBig', 1.6, 0.5); this.play('explosion2', 0.9, 0.8); this.whoosh(3000, 160, 1.1, 1); this.tone(62, 22, 1.5, 1, 'sine'); break; }
        if (e.kind === 'container') { this.play('hullHit1', 0.7, 0.6); this.play('bubble', 0.8, 0.5); break; }
        if (e.kind === 'pier') { this.play('wreckage', 1.4, 0.55); this.play('boom', 1, 0.6); [0, 0.25, 0.5].forEach((d) => this.tone(80, 26, 0.6, 0.9, 'sine', d)); this.play('splashBig', 1.4, 0.6); break; }
        this.play('boom', 1.5, e.kind === 'rig' ? 0.5 : 0.8); this.play('explosion1', 1.3, e.kind === 'rig' ? 0.5 : 0.8); this.play('wreckage', 1, e.kind === 'rig' ? 0.5 : 0.9);
        this.tone(70, 22, e.kind === 'rig' ? 1.8 : 0.7, 1, 'sine');
        break;
      case 'leak': this.play('bubble', 0.8, 0.5); this.play('hullHit2', 0.5, 0.6); break;
      case 'ignite': this.whoosh(300, 2600, 0.7, 1); this.play('explosion1', 0.6, 1.3); this.tone(60, 34, 0.7, 0.6, 'sine'); break;
      case 'crash': this.play('splashBig', 1.4, 0.65); this.play('hullHit1', 0.8, 0.6); this.tone(75, 28, 0.5, 0.8, 'sine'); break;
      case 'gunFire': this.play('boom', 1.1, 0.95); this.tone(88, 28, 0.5, 0.9, 'sine'); this.tone(1300, 380, 1.1, 0.06, 'sine', 0.1); break;
      case 'gunsTaken': if (own) { this.tone(196, 196, 0.16, 0.2, 'sawtooth'); this.tone(294, 294, 0.4, 0.2, 'sawtooth', 0.14); } else this.horn(110, 1); break;
      case 'gunsLost': if (own) this.tone(294, 147, 0.4, 0.18, 'sawtooth'); break;
      case 'supplyComes': this.horn(116, 2); break;
      case 'supplyDrop': this.play('wreckage', 0.7, 1.1); this.play('splashBig', 0.8, 1); break;
      case 'supplySunk': this.play('boom', 1.4, 0.7); this.play('explosion1', 1.1, 0.7); this.play('wreckage', 1, 0.6); break;
      case 'rapid': if (own) { this.tone(180, 520, 0.5, 0.2, 'sawtooth'); this.play('crate', 0.7, 1.4); } break;
      case 'barrage': for (let i = 0; i < 7; i++) this.tone(700 - i * 30, 120, 0.4, 0.28, 'sawtooth', i * 0.18); this.whoosh(500, 2600, 1.3, 0.9); break;
      case 'harpoonFire': this.whoosh(1400, 300, 0.3, 0.7); this.play('mineDrop', 0.4, 1.7); break;
      case 'harpoonHit': this.play('hullHit2', 0.9, 1.4); this.tone(300, 170, 0.3, 0.2, 'sawtooth'); break;
      case 'harpoonSnap': this.tone(700, 140, 0.16, 0.3, 'square'); break;
      case 'shieldUp': this.tone(220, 880, 0.35, 0.2, 'triangle'); this.tone(330, 1320, 0.45, 0.12, 'sine', 0.05); break;
      case 'shockwave': this.tone(90, 26, 0.7, 0.9, 'sine'); this.whoosh(2400, 120, 0.7, 1); this.play('boom', 0.7, 0.6); break;
      case 'mortarFire': this.play('cannon2', 0.9, 0.6); this.tone(100, 40, 0.25, 0.5, 'sine'); this.tone(1500, 420, 1.35, 0.05, 'sine', 0.15); break;
      case 'thrown': this.play('splashBig', 1.3, 0.7); break;
      case 'seaWarning':
        // Sirens on the dam wail up and down until the gates open.
        if (e.kind === 'gates') { for (let i = 0; i < 4; i++) for (const [f, v] of [[1, 0.2], [1.5, 0.09]] as const) { this.tone(300 * f, 620 * f, 0.95, v, 'sawtooth', i * 1.8); this.tone(620 * f, 300 * f, 0.95, v, 'sawtooth', i * 1.8 + 0.88); } break; }
        this.horn(e.kind === 'wave' ? 98 : 82, 2); break;
      case 'seaStart': if (e.kind === 'gates') { this.play('wreckage', 1, 0.5); this.tone(58, 40, 2, 0.8, 'sawtooth'); } this.whoosh(90, 400, 2.4, 0.8); break;
      case 'seaEnd': if (e.kind === 'gates') { this.play('wreckage', 0.8, 0.45); this.horn(110, 1); } break;
      case 'tideFalling': this.horn(131, 1); break;
      case 'streak':
        if (!own) break;
        // Climbs higher the longer it goes on.
        [0, 1, 2].forEach((i) => { const f = 220 * 2 ** ((Math.min(e.count, 8) * 2 + [0, 4, 7][i]!) / 12); this.tone(f, f, i === 2 ? 0.5 : 0.14, 0.22, 'sawtooth', i * 0.11); this.tone(f / 2, f / 2, 0.3, 0.2, 'triangle', i * 0.11); });
        break;
      case 'streakEnd': if (e.by === me.id) { this.tone(392, 196, 0.5, 0.22, 'sawtooth'); this.tone(98, 49, 0.6, 0.5, 'sine'); } break;
      case 'zoneTaken': (e.team === me.team ? [330, 494] : [294, 208]).forEach((f, i) => { this.tone(f, f, 0.34, 0.2, 'triangle', i * 0.16); this.tone(f * 2, f * 2, 0.2, 0.06, 'square', i * 0.16); }); break;
      case 'rush': this.horn(147, 1); this.tone(440, 440, 0.2, 0.16, 'square', 1.2); break;
      case 'mineDrop': this.play('mineDrop', 0.45, 0.8); this.play(splash, 0.35, 1.2); break;
    }
  }

  /** A sonar ping with two fading echoes. */
  private sonar(volume: number): void {
    [1, 0.35, 0.13].forEach((v, i) => this.tone(1180, 1165, 1.1, volume * v, 'sine', i * 0.34));
  }

  /** Close thunder cracks at once. Far thunder comes late and only rumbles. */
  thunder(far: number): void {
    if (!this.ctx || !this.worldGain) return;
    const t = this.ctx.currentTime + 0.15 + far * 1.9, long = 2.2 + far * 1.6;
    const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.noise;
    s.loop = true;
    s.playbackRate.value = 0.5;
    f.type = 'lowpass';
    f.frequency.setValueAtTime(2600 - far * 2200, t);
    f.frequency.exponentialRampToValueAtTime(70, t + long * 0.7);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(1.5 - far * 0.8, t + 0.03 + far * 0.3);
    // Rolls away in uneven waves.
    for (let i = 1; i < 7; i++) g.gain.linearRampToValueAtTime((1.1 - far * 0.5) * (1 - i / 7) * (0.35 + Math.random() * 0.8), t + (long * i) / 7);
    g.gain.linearRampToValueAtTime(0, t + long);
    s.connect(f).connect(g).connect(this.worldGain);
    s.start(t);
    s.stop(t + long + 0.05);
  }

  /** The whole bay hears a horn before something big. */
  private horn(low: number, times: number): void {
    for (let i = 0; i < times; i++) {
      this.tone(low, low * 0.985, 1.05, 0.34, 'sawtooth', i * 1.25);
      this.tone(low * 1.5, low * 1.48, 1.05, 0.16, 'sawtooth', i * 1.25);
      this.tone(low * 0.5, low * 0.5, 1.05, 0.3, 'triangle', i * 1.25);
    }
  }

  /** A short rising call for a win, a falling one otherwise. */
  matchOver(end: 'won' | 'lost' | 'draw'): void {
    (end === 'won' ? [262, 330, 392, 523] : end === 'draw' ? [294, 392, 294, 392] : [392, 330, 294, 262]).forEach((f, i) => {
      this.tone(f, f, i === 3 ? 1.1 : 0.32, 0.2, 'sawtooth', i * 0.2);
      this.tone(f / 2, f / 2, i === 3 ? 1.1 : 0.32, 0.24, 'triangle', i * 0.2);
    });
  }

  /** A tutorial step is done. */
  stepDone(): void {
    this.tone(440, 440, 0.16, 0.16, 'triangle');
    this.tone(660, 660, 0.3, 0.16, 'triangle', 0.11);
  }

  /** Call when the dive cooldown ends. */
  diveReady(): void {
    this.sonar(0.16);
  }

  /** `torpedo` is how close an incoming torpedo is, or null. `sea` is how loud the whirlpool or giant wave roars, 0 to 1. */
  update(b: BoatState, throttle: number, dt: number, torpedo: number | null, sea = 0, hull = 100, storm = false, tense = 0): void {
    if (!this.ctx || !this.bubbleGain) return;
    this.alarmIn -= dt;
    if (torpedo !== null && this.alarmIn <= 0) {
      // Beeps faster as it closes in.
      this.tone(980, 960, 0.07, 0.24, 'square');
      this.alarmIn = clamp(torpedo / 130, 0.09, 0.5);
    }
    const t = this.ctx.currentTime;
    this.roarGain.gain.setTargetAtTime(Math.max(sea * 1.1, storm ? 0.16 + 0.07 * Math.sin(t * 0.7) : 0), t, 0.15);
    // Snow makes no sound, but the wind that carries it howls up and down.
    const gust = Math.sin(t * 0.43) * 0.6 + Math.sin(t * 1.13) * 0.4;
    this.rainGain.gain.setTargetAtTime(this.cold ? (storm ? 0.20 + 0.09 * gust : 0.045 + 0.02 * gust) : storm ? 0.10 + 0.03 * Math.sin(t * 0.43) : 0, t, 0.4);
    this.rainTone.frequency.setTargetAtTime(this.cold ? 620 + 260 * gust : 2600, t, 0.5);
    this.rainTone.Q.setTargetAtTime(this.cold ? 1.6 : 0.35, t, 0.5);
    const speed = Math.hypot(b.vx, b.vz) / 24.5;
    const under = isUnder(b);
    const heat = under ? 0 : b.boostTime > 0 ? 1 : b.drifting ? 0.8 : clamp((speed - 0.55) * 1.4, 0, 0.6);
    this.heat += (heat - this.heat) * (1 - Math.exp(-(heat > this.heat ? 2.2 : 0.5) * dt));
    this.score?.update(tense, b.sunk || tense === 0 ? 0 : clamp(1 - b.health / hull / 0.35, 0, 1), dt);
    const level = this.score?.level ?? 0, quiet = t < this.talkUntil ? 0.5 : 1;
    this.drumGain.gain.setTargetAtTime(Math.max(this.heat, under ? level * 0.6 : level) * 0.9 * quiet, t, 0.1);
    this.calmGain.gain.setTargetAtTime(0.75 * (1 - level * 0.4) * quiet, t, 0.12);
    // Revs jump up in the air, where the propeller has nothing to push.
    const want = b.sunk ? 0 : b.airborne ? 1.5 : 0.2 + speed * 0.7 + Math.abs(throttle) * 0.2 + (b.boostTime > 0 ? 0.35 : 0) + (b.drifting ? 0.12 : 0);
    this.rev += (want - this.rev) * (1 - Math.exp(-5 * dt));
    // A damaged engine misfires.
    const harm = b.sunk ? 0 : clamp(1 - (b.health / hull) * 2, 0, 1);
    if (harm > 0 && !under && Math.random() < harm * dt * 3.2) { this.misfire = 0.09 + Math.random() * 0.1; this.tone(75, 34, 0.09, 0.3 * harm + 0.12, 'square'); }
    this.misfire -= dt;
    const pitch = (30 + this.rev * 50) * (this.misfire > 0 ? 0.6 : 1 + harm * 0.05 * Math.sin(t * 31));
    this.engine.low.frequency.setTargetAtTime(pitch, t, 0.03);
    this.engine.high.frequency.setTargetAtTime(pitch * 1.01, t, 0.03);
    this.engine.filter.frequency.setTargetAtTime(under ? 130 : 220 + this.rev * 620, t, 0.05);
    this.engine.gain.gain.setTargetAtTime((b.sunk ? 0 : 0.05 + this.rev * 0.09) * (under ? 0.7 : 1), t, 0.05);
    this.waterGain.gain.setTargetAtTime(under || b.airborne ? 0 : clamp(speed, 0.12, 1) * 1.6, t, 0.08);
    this.bubbleGain.gain.setTargetAtTime(under ? 2.4 : 0, t, 0.1);
    this.muffle.frequency.setTargetAtTime(under ? 480 : 20000, t, under ? 0.06 : 0.12);
  }
}
