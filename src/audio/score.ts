import { clamp } from '../core/math';
import type { BoatState } from '../core/types';

/** The drum loop has 32 beats, so everything here follows its speed. */
const EIGHTH = 14.769206 / 64;
/** Half steps above C, in C minor like the music. One bar for each row. */
const BASS = [[0, 0, 12, 0, 0, 12, 0, 3], [0, 0, 12, 0, 0, 12, 7, 3], [-4, -4, 8, -4, -4, 8, -4, 0], [-2, -2, 10, -2, -2, 10, 5, 2]];
const PADS = [[0, 7, 15], [0, 7, 12], [-4, 3, 12], [-2, 5, 10]];
const hz = (half: number, octave: number) => 32.703 * 2 ** (octave - 1 + half / 12);

/** How tense the fight is for one boat, from 0 to 1: nearly sunk, on a streak or in the last seconds. */
export function tension(b: BoatState, hull: number, streak: number, rush: boolean): number {
  if (b.sunk) return 0;
  const health = b.health / hull;
  const low = health < 0.35 ? 0.6 + 0.4 * (1 - health / 0.35) : 0;
  const run = b.streak >= streak ? 0.5 + 0.15 * (b.streak - streak) : 0;
  return clamp(Math.max(low, run) + (rush ? 0.35 : 0), 0, 1);
}

/** Layers that join the music when it gets tense: a bass pulse, a dark chord and a heartbeat. */
export class Score {
  level = 0;
  private readonly bass: GainNode;
  private readonly pad: GainNode;
  private readonly tone: BiquadFilterNode;
  private readonly voices: OscillatorNode[];
  private step = 0;
  private beatIn = 0;

  /** `start` is when the drum loop began. */
  constructor(private readonly ctx: AudioContext, music: AudioNode, private readonly heart: AudioNode, private readonly start: number) {
    const gain = (to: AudioNode) => { const g = ctx.createGain(); g.gain.value = 0; g.connect(to); return g; };
    this.bass = gain(music);
    this.pad = gain(music);
    this.tone = ctx.createBiquadFilter();
    this.tone.type = 'lowpass';
    this.tone.frequency.value = 400;
    this.tone.connect(this.pad);
    this.voices = PADS[0]!.flatMap((n) => [-5, 5].map((detune) => {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = hz(n, 3);
      o.detune.value = detune;
      o.connect(this.tone);
      o.start();
      return o;
    }));
    this.step = Math.ceil((ctx.currentTime - start) / EIGHTH);
  }

  private pluck(half: number, at: number, loud: number): void {
    const { ctx } = this, o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.value = hz(half, 2);
    f.type = 'lowpass';
    f.Q.value = 5;
    f.frequency.setValueAtTime(260 + 900 * this.level * loud, at);
    f.frequency.exponentialRampToValueAtTime(110, at + EIGHTH * 0.9);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(loud, at + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, at + EIGHTH * 0.95);
    o.connect(f).connect(g).connect(this.bass);
    o.start(at);
    o.stop(at + EIGHTH);
  }

  private thump(at: number, loud: number): void {
    const { ctx } = this, o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(74, at);
    o.frequency.exponentialRampToValueAtTime(38, at + 0.14);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(loud, at + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, at + 0.2);
    o.connect(g).connect(this.heart);
    o.start(at);
    o.stop(at + 0.22);
  }

  /** `danger` is how close to sinking the boat is, 0 to 1. */
  update(want: number, danger: number, dt: number): void {
    const t = this.ctx.currentTime;
    // Rises within a second or two and falls away slowly.
    this.level += (want - this.level) * (1 - Math.exp(-(want > this.level ? 1.6 : 0.35) * dt));
    const k = this.level < 0.04 ? 0 : this.level;
    this.bass.gain.setTargetAtTime(k * 0.42, t, 0.1);
    this.pad.gain.setTargetAtTime(k * k * 0.06, t, 0.3);
    this.tone.frequency.setTargetAtTime(280 + 900 * k, t, 0.3);
    // Notes are planned a little ahead, on the grid of the drums.
    if (this.start + this.step * EIGHTH < t) this.step = Math.ceil((t - this.start) / EIGHTH);
    for (let at = this.start + this.step * EIGHTH; at < t + 0.15; this.step++, at += EIGHTH) {
      const bar = Math.floor(this.step / 8) % 8 >> 1, i = this.step % 8;
      if (i === 0) this.voices.forEach((o, v) => o.frequency.setTargetAtTime(hz(PADS[bar]![v >> 1]!, 3), at, 0.08));
      if (k > 0) this.pluck(BASS[bar]![i]!, at, i === 0 ? 1 : i % 2 ? 0.55 : 0.75);
    }
    this.beatIn -= dt;
    if (danger > 0 && this.beatIn <= 0) {
      this.thump(t + 0.01, 0.55 + danger * 0.45);
      this.thump(t + 0.2, 0.35 + danger * 0.35);
      this.beatIn = 0.86 - danger * 0.3;
    }
  }
}
