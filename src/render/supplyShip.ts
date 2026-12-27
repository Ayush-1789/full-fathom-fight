import * as THREE from 'three';
import type { World } from '../core/world';
import type { Frame } from '../session/localSession';
import { makeFreighter } from './buildings';
import { glow, outdoor, scanned } from './materials';
import { Builder } from './shapes';

/** One stack of rare crates on deck. */
function makeCargo(): THREE.Group {
  const b = new Builder<'body' | 'strap' | 'lamp'>(3);
  for (const [x, y, z] of [[-0.95, 0, -0.95], [0.95, 0, -0.95], [-0.95, 0, 0.95], [0.95, 0, 0.95], [0, 1.7, 0]] as const) {
    b.box('body', [1.75, 1.6, 1.75], { at: [x, y, z] }).box('strap', [1.8, 0.24, 1.8], { at: [x, y, z] });
  }
  b.box('lamp', [0.24, 0.24, 0.24], { at: [0, 2.7, 0] });
  return b.build({
    body: outdoor(scanned('container_side', { color: '#4d5a45', metalness: 0.2 }), 0, 1),
    strap: outdoor(new THREE.MeshStandardMaterial({ color: '#d98a1c', roughness: 0.7 }), 0),
    lamp: glow('#ffb545', 9),
  });
}

/** The ship that crosses the bay with rare weapons. */
export class SupplyShip {
  readonly group = new THREE.Group();
  private readonly cargo = [7.6, 1.6, -3.4].map((z) => { const c = makeCargo(); c.position.set(0, 3.6, z); return c; });

  constructor(private readonly world: World) {
    const ship = makeFreighter('supply');
    ship.scale.setScalar(0.435);
    this.group.add(ship, ...this.cargo);
    this.group.rotation.order = 'YXZ';
    this.group.visible = false;
    // It moves, and the shadow map only holds what stands still.
    this.group.traverse((o) => { o.castShadow = false; });
  }

  update(f: Frame): void {
    const s = f.supply;
    this.group.visible = !!s;
    if (!s) return;
    const at = (d: number) => this.world.seaHeightAt(s.x + Math.sin(s.heading) * d, s.z + Math.cos(s.heading) * d, f.time);
    const bow = at(9), stern = at(-9), t = Math.max(0, s.down);
    this.group.position.set(s.x, (bow + stern) / 2 - 0.3 - t * t * 0.24, s.z);
    // Goes down by the stern.
    this.group.rotation.set(-Math.atan2(bow - stern, 18) * 0.7 - Math.min(0.75, t * t * 0.028), s.heading, Math.sin(f.time * 0.8) * 0.025 + Math.min(0.5, t * 0.09));
    this.cargo.forEach((c, i) => { c.visible = i >= s.dropped; });
  }
}
