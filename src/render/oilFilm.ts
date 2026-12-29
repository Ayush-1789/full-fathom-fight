import * as THREE from 'three';
import type { Fire } from '../core/scenery';
import type { Slick } from '../core/oil';

const SIZE = 256;
/** Pictures of the film per second. The water shader adds the movement in between. */
const RATE = 12;

/** Where oil floats and burns, seen from above: R is oil, G is fire, B is the light it throws on the water around it. */
export class OilFilm {
  private readonly data = new Uint8Array(SIZE * SIZE * 4);
  readonly texture = new THREE.DataTexture(this.data, SIZE, SIZE, THREE.RGBAFormat, THREE.UnsignedByteType);
  private wait = 0;
  private empty = true;
  /** Oil comes up slowly instead of popping in. */
  private readonly ages = new Map<number, number>();

  constructor(private readonly half: number) {
    this.texture.minFilter = this.texture.magFilter = THREE.LinearFilter;
    this.texture.needsUpdate = true;
  }

  get active(): boolean { return !this.empty; }

  update(dt: number, slicks: readonly Slick[], fires: readonly Fire[]): void {
    this.wait -= dt;
    if (this.wait > 0 || (this.empty && !slicks.length && !fires.length)) return;
    this.wait = 1 / RATE;
    this.data.fill(0);
    const seen = new Set<number>();
    const grown = (id: number, by: number) => { const age = Math.min(1, (this.ages.get(id) ?? 0) + by); this.ages.set(id, age); seen.add(id); return age; };
    for (const s of slicks) this.splat(s.x, s.z, s.radius * 1.25, 0, grown(s.id, 0.09) * Math.min(1, s.left / 3));
    for (const f of fires) {
      const power = Math.min(1, f.left / 2.5) * Math.max(0.35, grown(f.id, 0.2));
      this.splat(f.x, f.z, f.radius * 1.15, 0, power);
      this.splat(f.x, f.z, f.radius * 1.1, 1, power);
      this.splat(f.x, f.z, f.radius * 2 + 5, 2, power * 0.8, true);
    }
    for (const id of this.ages.keys()) if (!seen.has(id)) this.ages.delete(id);
    this.empty = !slicks.length && !fires.length;
    this.texture.needsUpdate = true;
  }

  /** Adds a round patch to one channel. */
  private splat(x: number, z: number, r: number, channel: number, power: number, wide = false): void {
    const cell = (this.half * 2) / SIZE, cx = (x + this.half) / cell - 0.5, cz = (z + this.half) / cell - 0.5, reach = r / cell;
    for (let j = Math.max(0, Math.ceil(cz - reach)); j <= Math.min(SIZE - 1, cz + reach); j++) {
      for (let i = Math.max(0, Math.ceil(cx - reach)); i <= Math.min(SIZE - 1, cx + reach); i++) {
        const d = Math.hypot(i - cx, j - cz) / reach;
        if (d >= 1) continue;
        const o = (j * SIZE + i) * 4 + channel, v = (wide ? (1 - d) ** 2 : Math.min(1, (1 - d) * 2.2)) * power * 255;
        this.data[o] = Math.max(this.data[o]!, v);
      }
    }
  }
}
