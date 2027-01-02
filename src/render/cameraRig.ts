import * as THREE from 'three';
import { clamp, lerp } from '../core/math';
import { isUnder } from '../core/dive';
import { plunge } from './dam';
import type { BoatState } from '../core/types';
import type { World } from '../core/world';

/** Chasing the boat, or circling it behind the menu and after a match. */
export type View = 'play' | 'menu' | 'over' | 'replay';

/** Follows behind and above the boat, and widens with speed. */
export class CameraRig {
  readonly camera = new THREE.PerspectiveCamera(60, 1, 0.8, 4000);
  shakeScale = 1;
  /** Behind the menu: how far the player turned the view, and whether a panel covers the left half. */
  spun = 0;
  aside = false;
  private heading = 0;
  private height = 0;
  private distance = 13;
  private fov = 60;
  private shake = 0;
  private ready = false;
  private shift = 0;
  private bank = 0;
  private circled = 0;
  /** Seconds since the boat went over the dam. */
  private falling = 0;

  kick(amount: number): void {
    this.shake = Math.min(1, this.shake + amount);
  }

  /** Which way the view faces, for arrows on the HUD. */
  get facing(): number {
    return this.heading;
  }

  snap(): void {
    this.ready = false;
  }

  /** Replay: over the shoulder of the boat that did it, looking at the one that sank. */
  film(sunk: BoatState, by: BoatState | undefined, world: World, time: number, dt: number): void {
    const from = by && Math.hypot(by.x - sunk.x, by.z - sunk.z) > 1 ? by : null;
    const dx = from ? sunk.x - from.x : Math.sin(sunk.heading), dz = from ? sunk.z - from.z : Math.cos(sunk.heading), d = Math.hypot(dx, dz);
    const want = Math.atan2(dx, dz) + 0.42;
    if (!this.ready) { this.heading = want; this.ready = true; }
    this.heading += (Math.atan2(Math.sin(want - this.heading), Math.cos(want - this.heading)) + 0.02) * (1 - Math.exp(-2.5 * dt));
    // Far shooters are out of the picture, so the camera moves up closer to the hit.
    const back = from ? Math.min(d, 26) + 9 : 15;
    const x = sunk.x - Math.sin(this.heading) * back, z = sunk.z - Math.cos(this.heading) * back;
    const y = Math.max(sunk.y + 4.2 + back * 0.1, Math.max(world.seaHeightAt(x, z, time), world.groundAt(x, z)) + 2.4);
    this.camera.position.set(x, y, z);
    this.camera.lookAt(sunk.x, Math.max(sunk.y, -1) + 1.2, sunk.z);
    this.shake = Math.max(0, this.shake - dt * 2.4);
    this.camera.position.y += Math.sin(time * 83) * this.shake ** 2 * 0.4 * this.shakeScale;
    this.fov = 46;
    this.camera.fov = 46;
    this.camera.clearViewOffset();
    this.shift = 0;
    this.camera.updateProjectionMatrix();
  }

  update(b: BoatState, world: World, time: number, dt: number, view: View): void {
    const orbiting = view !== 'play';
    const damp = (rate: number) => 1 - Math.exp(-rate * dt);
    if (!this.ready) {
      this.heading = b.heading;
      this.height = b.y;
      this.ready = true;
    }
    const speed = clamp(Math.hypot(b.vx, b.vz) / 24.5, 0, 1.4);

    // Look partly where the boat is really going, so drifts swing the view.
    let want = b.heading;
    if (speed > 0.25) {
      const travel = Math.atan2(b.vx, b.vz);
      const slip = Math.atan2(Math.sin(travel - b.heading), Math.cos(travel - b.heading));
      if (Math.abs(slip) < 1.4) want += slip * 0.35;
    }
    const off = Math.atan2(Math.sin(want - this.heading), Math.cos(want - this.heading));
    this.heading += off * damp(4.5);
    if (view === 'menu') {
      this.circled += dt * 0.085;
      this.heading = 3.75 + this.circled + this.spun;
    }
    if (view === 'over') this.heading += dt * 0.12;

    this.height += (b.y - this.height) * damp(b.airborne ? 5 : 3);
    const under = isUnder(b);
    if (b.sunk) this.heading += dt * 0.22;
    const distance = orbiting ? 12.5 : lerp(11.5, 13.5, Math.min(1, speed)) + (b.boostTime > 0 ? 1.6 : 0) + (b.sunk ? 5 : 0);
    this.distance += (distance - this.distance) * damp(3);
    const fov = orbiting ? 42 : 56 + 14 * Math.min(1.1, speed) + (b.boostTime > 0 ? 12 : 0) - (under ? 4 : 0);
    this.fov += (fov - this.fov) * damp(b.boostTime > 0 ? 7 : 3);

    const sin = Math.sin(this.heading), cos = Math.cos(this.heading);
    const x = b.x - sin * this.distance, z = b.z - cos * this.distance;
    const up = orbiting ? 2.5 : b.sunk ? 8 : under ? 7.4 : 5.3;
    const ground = Math.max(world.seaHeightAt(x, z, time), world.groundAt(x, z)) + 2.2;
    this.camera.position.set(x, Math.max(this.height + up, ground), z);
    this.falling = b.sunk && world.overDam(b.z) ? this.falling + dt : 0;
    if (this.falling > 0) {
      // Leans out over the edge and looks down after the boat.
      const { down, out } = plunge(this.falling), up = 1 - Math.exp(-2.4 * this.falling);
      this.camera.position.set(b.x * (1 - up) + (b.x + 3) * up, b.y + 4.5 + 2.5 * up, b.z - 9 + 18 * up);
      this.camera.lookAt(b.x, b.y - down, b.z + out);
    } else this.camera.lookAt(b.x + sin * (orbiting ? 0 : 7), this.height + (view === 'menu' ? 0.6 - this.shift * 4.7 : orbiting ? 1.5 : 1.7), b.z + cos * (orbiting ? 0 : 7));

    // Lean slightly with turns, and tremble at full boost.
    this.bank += (clamp(b.yawRate, -2, 2) * speed * 0.035 - this.bank) * damp(4);
    if (!orbiting) this.camera.rotateZ(this.bank * Math.max(0.4, this.shakeScale));

    this.shake = Math.max(0, this.shake - dt * 2.4);
    const s = (this.shake * this.shake + (b.boostTime > 0 ? 0.05 : 0)) * this.shakeScale;
    if (s > 0) {
      this.camera.position.x += Math.sin(time * 71) * s * 0.5;
      this.camera.position.y += Math.sin(time * 83) * s * 0.6;
      this.camera.rotateZ(Math.sin(time * 67) * s * 0.03);
    }
    // Beside a panel the boat moves to the right.
    const wish = view === 'menu' && this.aside && innerWidth > 640 && innerWidth > innerHeight * 1.35 ? -0.19 : 0;
    const shift = view !== 'menu' || Math.abs(wish - this.shift) < 0.001 ? wish : this.shift + (wish - this.shift) * damp(5);
    if (Math.abs(this.camera.fov - this.fov) > 0.01 || shift !== this.shift) {
      this.shift = shift;
      this.camera.fov = this.fov;
      if (shift) this.camera.setViewOffset(innerWidth, innerHeight, shift * innerWidth, 0, innerWidth, innerHeight);
      else this.camera.clearViewOffset();
      this.camera.updateProjectionMatrix();
    }
  }
}
