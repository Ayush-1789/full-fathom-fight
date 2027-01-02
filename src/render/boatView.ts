import { plunge } from './dam';
import * as THREE from 'three';
import { clamp } from '../core/math';
import { isUnder } from '../core/dive';
import type { BoatState, BoatType } from '../core/types';
import type { World } from '../core/world';
import { readLook } from '../data/looks';
import { JetFlames } from './flame';
import { makeGunboat } from './gunboat';
import { makeFlag, type Flag } from './livery';

const SOOT = new THREE.Color('#0d0c0b'), FLASH = new THREE.Color(0.34, 0.13, 0.04);
const damp = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

/** Draws one boat: wave tilt, leaning, and the dark outline its own diver sees. */
export class BoatView {
  /** Protected boats blink in a match, but not behind the menu. */
  static steady = false;
  readonly group = new THREE.Group();
  private readonly body = new THREE.Group();
  private readonly outline = new THREE.Group();
  private readonly outlineColor = new THREE.MeshBasicMaterial({ color: '#031018', transparent: true, opacity: 0, side: THREE.DoubleSide, depthTest: false, depthWrite: false });
  private readonly rimColor = new THREE.MeshBasicMaterial({ color: '#58d8ff', transparent: true, opacity: 0, side: THREE.DoubleSide, depthTest: false, depthWrite: false });
  private readonly jets: THREE.MeshStandardMaterial;
  private readonly paint: { material: THREE.MeshStandardMaterial; fresh: THREE.Color; lamp: THREE.Color; glow: number }[];
  private readonly lamps: { material: THREE.MeshStandardMaterial; glow: number }[] = [];
  private burnt = -1;
  private pitch = 0;
  private roll = 0;
  private squash = 0;
  private rise = 0;
  private squashSpeed = 0;
  private down = 0;
  private dim = 0;
  private readonly flag: Flag | null;
  private readonly flames = new JetFlames();
  private struck = 0;
  /** Rocking after a blow, on top of the waves. */
  private tip = 0;
  private tilt = 0;
  private tipSpeed = 0;
  private tiltSpeed = 0;

  /** The player's own boat has an outline that shows while diving. Others show theirs only in a searchlight. */
  constructor(private readonly world: World, readonly color: string, own: boolean, readonly type: BoatType, readonly look = '') {
    this.group.add(this.body, this.outline);
    this.group.rotation.order = 'YXZ';

    const { model, jets, paint } = makeGunboat(color, own, type, look);
    this.jets = jets;
    this.paint = paint.map((material) => ({ material, fresh: material.color.clone(), lamp: material.emissive.clone(), glow: material.emissiveIntensity }));
    this.body.add(model);
    const seen = new Set<THREE.Material>([jets, ...paint]);
    model.traverse((o) => {
      const m = o instanceof THREE.Mesh ? (o.material as THREE.MeshStandardMaterial) : null;
      if (!m || seen.has(m)) return;
      seen.add(m);
      if (m.emissive?.getHex()) this.lamps.push({ material: m, glow: m.emissiveIntensity });
    });
    model.traverse((o) => { o.castShadow = false; });
    if (!own) this.rimColor.color.set('#ffc46b');

    // Flattened at the surface, so it lines up with the foam ring.
    this.outline.scale.y = 0.01;
    this.outline.position.y = 1.7;

    // Drawn after the water and through piers and ships, so divers never lose their boat.
    for (const [material, order] of [[this.rimColor, 2], [this.outlineColor, 3]] as const) {
      const copy = this.body.clone();
      // The rim is a slightly larger copy behind the dark shape.
      if (material === this.rimColor) copy.scale.set(1.09, 1, 1.035);
      copy.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.material = material;
        o.renderOrder = order;
        o.castShadow = false;
      });
      this.outline.add(copy);
    }
    // After the outline, which stays the plain shape of the hull.
    this.flag = makeFlag(readLook(look));
    if (this.flag) this.body.add(this.flag.group);
    this.body.add(this.flames.group);
  }

  /** The wreck lifts its bow, rolls over and slides under. */
  private goDown(b: BoatState, time: number, dt: number): void {
    this.down += dt;
    if (this.world.overDam(b.z)) {
      // Over the edge and down, with the bow first.
      const t = this.down, { down, out } = plunge(t);
      this.pitch += (-1.25 - this.pitch) * damp(1.5, dt);
      this.roll += dt * 0.55;
      this.group.position.set(b.x, b.y - down, b.z + out);
      this.group.rotation.set(-this.pitch, b.heading, this.roll);
      this.jets.emissiveIntensity = 0;
      this.body.visible = true;
      this.outline.visible = false;
      return;
    }
    const t = this.down, sea = this.world.seaHeightAt(b.x, b.z, time);
    this.pitch += (0.95 * Math.min(1, t * 0.7) - this.pitch) * damp(2.5, dt);
    this.roll += (Math.min(0.9, t * 0.5) - this.roll) * damp(2, dt);
    this.group.position.set(b.x, sea + 0.1 - Math.max(0, t - 0.35) ** 1.6 * 1.7, b.z);
    this.group.rotation.set(-this.pitch, b.heading, this.roll);
    this.jets.emissiveIntensity = 0;
    this.body.visible = t < 2.9;
    this.outline.visible = false;
  }

  /** A short jolt through the hull, for landings, bumps and boosts. */
  bounce(amount: number): void {
    this.squashSpeed -= amount;
  }

  /** The hull lights up for a moment when something hits it. */
  hit(how: number): void {
    this.struck = Math.max(this.struck, how);
  }

  /** Rocks away from a blow. `ahead` and `side` say where on the boat it came from. */
  shove(ahead: number, side: number): void {
    this.tipSpeed += ahead;
    this.tiltSpeed += side;
  }

  /** Blackens the paint. 0 is fresh, 1 is nearly sunk. */
  private scorch(amount: number): void {
    if (Math.abs(amount - this.burnt) < 0.01) return;
    this.burnt = amount;
    for (const p of this.paint) p.material.color.lerpColors(p.fresh, SOOT, amount * 0.72);
  }

  private glowOf(dt: number): void {
    const hot = this.struck * this.struck;
    for (const p of this.paint) {
      const m = p.material;
      if (hot > 0) m.emissive.copy(p.lamp).multiplyScalar(p.glow).add(FLASH.clone().multiplyScalar(hot));
      else m.emissive.copy(p.lamp);
      m.emissiveIntensity = hot > 0 ? 1 : p.glow * (1 - this.burnt * 0.8) * (1 - this.dim);
    }
    this.struck = this.struck < 0.02 ? 0 : this.struck * Math.exp(-11 * dt);
  }

  update(b: BoatState, time: number, dt: number, showOutline: boolean, dark = false): void {
    const { handling, boats } = this.world.config;
    this.scorch(clamp(1 - b.health / boats[b.type].health, 0, 1) ** 1.3);
    if (b.sunk) { this.flames.update(0, false, 0, time, dt); this.glowOf(dt); this.goDown(b, time, dt); return; }
    this.down = 0;
    const sin = Math.sin(b.heading), cos = Math.cos(b.heading);
    const fwd = b.vx * sin + b.vz * cos;
    const at = (f: number, s: number) => this.world.seaHeightAt(b.x + sin * f + cos * s, b.z + cos * f - sin * s, time);

    let pitch: number, roll: number;
    const turnLean = -b.yawRate * clamp(fwd / 20, 0, 1) * (b.drifting ? 0.2 : 0.13);
    if (b.airborne) {
      pitch = clamp(b.vy * 0.055, -0.45, 0.5);
      roll = turnLean * 0.6;
    } else {
      pitch = Math.atan2(at(3.2, 0) - at(-3.2, 0), 6.4) + clamp(fwd / 26, 0, 1.3) * 0.07;
      roll = Math.atan2(at(0, 1.4) - at(0, -1.4), 2.8) + turnLean;
      if (b.boostTime > 0) pitch += 0.12;
    }
    // Takes on water: lists to one side and sits low at the stern.
    const harm = clamp((handling.damage.from - b.health / boats[b.type].health) / handling.damage.from, 0, 1);
    roll += (b.id % 2 ? 1 : -1) * harm * (0.27 + 0.03 * Math.sin(time * 1.7));
    pitch += harm * 0.075;
    if (b.divePhase === 'sinking') pitch = -0.55;
    else if (isUnder(b)) { pitch = b.divePhase === 'surfacing' && b.submerge < 0.95 ? 0.45 : 0; roll = turnLean; }

    this.pitch += (pitch - this.pitch) * damp(b.airborne ? 5 : 11, dt);
    this.roll += (roll - this.roll) * damp(9, dt);
    this.squashSpeed += (-this.squash * 300 - this.squashSpeed * 20) * dt;
    this.squash = clamp(this.squash + this.squashSpeed * dt, -0.06, 0.06);
    const step = Math.min(dt, 0.033);
    this.tipSpeed += (-this.tip * 70 - this.tipSpeed * 6.5) * step;
    this.tip += this.tipSpeed * step;
    this.tiltSpeed += (-this.tilt * 55 - this.tiltSpeed * 5) * step;
    this.tilt += this.tiltSpeed * step;

    // A fast boat rides up on its stern, so the jets stay out of the water when the bow comes up.
    const low = b.airborne || isUnder(b) || b.divePhase !== 'surface' ? 0 : clamp(at(-5, 0) - 0.25 - (b.y - 5 * Math.sin(this.pitch)), 0, 0.8);
    this.rise += (low - this.rise) * damp(9, dt);
    this.group.position.set(b.x, b.y + 0.02 + this.rise - b.submerge * 1.5, b.z);
    this.group.rotation.set(-this.pitch - this.tip, b.heading, this.roll + this.tilt);
    this.group.scale.set(1 - this.squash * 0.5, 1 + this.squash, 1 - this.squash * 0.5);

    // The jets glow blue then orange as a drift charges, and burn during a boost.
    const { driftSmallCharge, driftLargeCharge, boostSmall } = this.world.config.handling;
    const strong = b.boostTime > 0 ? b.boostPower > boostSmall : b.driftCharge >= driftLargeCharge;
    const active = b.boostTime > 0 || b.driftCharge >= driftSmallCharge;
    this.jets.emissive.set(active && !strong ? '#38a8ff' : '#ff6a1c');
    // Lamps go out of sight with the boat in a storm.
    this.dim += ((dark ? 1 : 0) - this.dim) * damp(3, dt);
    for (const l of this.lamps) l.material.emissiveIntensity = l.glow * (1 - this.dim);
    this.glowOf(dt);
    this.jets.emissiveIntensity = b.boostTime > 0 ? 26 : active ? 12 : clamp(fwd / 25, 0, 1) ** 2 * 0.5;

    // The jets spit short flames when a boost is ready, and roar when it goes.
    const go = isUnder(b) || b.divePhase !== 'surface' ? 0 : b.boostTime > 0 ? (strong ? 1.45 : 1) * Math.min(1, b.boostTime * 4) : b.driftCharge >= driftLargeCharge ? 0.42 : b.driftCharge >= driftSmallCharge ? 0.26 : 0;
    this.flames.update(go, b.boostTime > 0, b.yawRate * clamp(fwd / 20, 0, 1), time, dt);

    if (this.flag) this.flag.wave.value += dt * (6 + clamp(fwd, 0, 40) * 0.45);
    const hidden = b.submerge > 0.55;
    // Blinks while protected after coming back.
    this.body.visible = !hidden && (b.safeFor <= 0 || BoatView.steady || Math.sin(time * 26) > -0.35);
    this.outline.visible = showOutline && b.submerge > 0.3;
    this.outlineColor.opacity = clamp((b.submerge - 0.3) / 0.5, 0, 1) * 0.8;
    this.rimColor.opacity = this.outlineColor.opacity > 0.5 ? 1 : 0;
  }
}
