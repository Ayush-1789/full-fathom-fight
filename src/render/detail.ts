import * as THREE from 'three';

/** `reach` is how far full detail goes, against the plain distances below. `slant` is how sharp textures stay at low angles. Weak devices use less. */
export const detail = { reach: 1, slant: 8 };

type Simplify = (index: Uint32Array, positions: Float32Array, stride: number, target: number, error: number) => [Uint32Array, number];
let simplify: Promise<Simplify | null> | null = null;
const loadSimplify = () => (simplify ??= import('three/addons/libs/meshopt_simplifier.module.js')
  .then(async ({ MeshoptSimplifier: m }) => { await m.ready; return m.simplify; }).catch(() => null));

/** The same shape with a share of its triangles, for the distance. It uses the same corners, so it costs almost no memory. */
export async function simpler(g: THREE.BufferGeometry, share: number): Promise<THREE.BufferGeometry> {
  const make = await loadSimplify(), index = g.getIndex(), position = g.getAttribute('position');
  if (!make || !index || !(position instanceof THREE.BufferAttribute) || !(position.array instanceof Float32Array)) return g;
  const [few] = make(new Uint32Array(index.array), position.array, 3, Math.floor((index.count * share) / 3) * 3, 0.2);
  return few.length ? withIndex(g, few) : g;
}

function withIndex(g: THREE.BufferGeometry, index: Uint32Array | number[]): THREE.BufferGeometry {
  const part = new THREE.BufferGeometry();
  for (const name of Object.keys(g.attributes)) part.setAttribute(name, g.getAttribute(name));
  part.setIndex(new THREE.BufferAttribute(new Uint32Array(index), 1));
  part.boundingSphere = g.boundingSphere;
  return part;
}

/** Cuts a large ground or sea into squares, so the ones behind the camera are skipped. `sway` is how far its points can move. */
export function tiles(g: THREE.BufferGeometry, size: number, edge: number, sway = 0): THREE.BufferGeometry[] {
  const index = g.getIndex()!, p = g.getAttribute('position'), parts = new Map<string, number[]>();
  const cell = (v: number) => Math.floor(Math.max(-edge, Math.min(edge, v)) / size);
  for (let i = 0; i < index.count; i += 3) {
    const a = index.getX(i), key = `${cell(p.getX(a))},${cell(p.getZ(a))}`;
    let part = parts.get(key);
    if (!part) parts.set(key, (part = []));
    part.push(a, index.getX(i + 1), index.getX(i + 2));
  }
  const v = new THREE.Vector3();
  return [...parts.values()].map((part) => {
    const box = new THREE.Box3();
    for (const i of part) box.expandByPoint(v.fromBufferAttribute(p, i));
    const tile = withIndex(g, part);
    tile.boundingSphere = box.expandByScalar(sway).getBoundingSphere(new THREE.Sphere());
    return tile;
  });
}

/** Many copies of one thing. Near ones are drawn in full, far ones with fewer triangles, and those out of sight not at all. */
export class Crowd {
  readonly group = new THREE.Group();
  private readonly meshes: THREE.InstancedMesh[];
  private readonly shown: number[][];
  private readonly spheres: THREE.Sphere[];
  private readonly places: readonly THREE.Matrix4[];
  private readonly things: readonly THREE.Object3D[] | null;
  private readonly size: THREE.Sphere;

  /** `shapes` go from full detail to the least. `reach` is where each one ends. The copies stand still at a matrix, or follow objects that are not drawn themselves. */
  constructor(shapes: readonly THREE.BufferGeometry[], material: THREE.Material, copies: readonly THREE.Matrix4[] | readonly THREE.Object3D[], private readonly reach: readonly number[] = []) {
    const moving = copies[0] instanceof THREE.Object3D;
    this.things = moving ? copies as readonly THREE.Object3D[] : null;
    const places = this.places = this.things ? this.things.map((o) => o.matrixWorld) : copies as readonly THREE.Matrix4[];
    this.meshes = shapes.map((shape) => {
      const mesh = new THREE.InstancedMesh(shape, material, places.length);
      // The shadow picture only holds what stands still.
      mesh.castShadow = !moving;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      mesh.count = 0;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      return mesh;
    });
    this.shown = shapes.map(() => []);
    const [full] = shapes;
    if (!full!.boundingSphere) full!.computeBoundingSphere();
    this.size = full!.boundingSphere!;
    this.spheres = places.map((p) => this.size.clone().applyMatrix4(p));
    this.group.add(...this.meshes);
  }

  /** `all` shows every copy in full, for the picture that shadows are made from. */
  update(eye: THREE.Vector3, sight: THREE.Frustum, all: boolean): void {
    const now: number[][] = this.meshes.map(() => []);
    this.spheres.forEach((s, i) => {
      const thing = this.things?.[i];
      if (thing) {
        if (!thing.visible) return;
        thing.updateMatrixWorld(true);
        s.copy(this.size).applyMatrix4(thing.matrixWorld);
      } else if (all) { now[0]!.push(i); return; }
      if (!sight.intersectsSphere(s)) return;
      const far = s.center.distanceTo(eye) - s.radius;
      let k = 0;
      while (k < now.length - 1 && far > this.reach[k]! * detail.reach) k++;
      now[k]!.push(i);
    });
    now.forEach((list, k) => {
      const mesh = this.meshes[k]!, old = this.shown[k]!;
      mesh.visible = list.length > 0;
      if (!this.things && list.length === old.length && list.every((i, n) => i === old[n])) return;
      list.forEach((i, n) => mesh.setMatrixAt(n, this.places[i]!));
      mesh.count = list.length;
      mesh.instanceMatrix.needsUpdate = true;
      this.shown[k] = list;
    });
  }
}

/** Marks a mesh that changes to a simpler shape beyond a distance. */
export function fades(mesh: THREE.Mesh, far: THREE.BufferGeometry, reach: number): void {
  mesh.userData.fades = { near: mesh.geometry, far, reach };
}

const at = new THREE.Vector3();
/** Picks the shape for the distance. */
export function pick(mesh: THREE.Mesh, eye: THREE.Vector3, full: boolean): void {
  const { near, far, reach } = mesh.userData.fades as { near: THREE.BufferGeometry; far: THREE.BufferGeometry; reach: number };
  if (!near.boundingSphere) near.computeBoundingSphere();
  const { center, radius } = near.boundingSphere!;
  mesh.geometry = full || at.copy(center).applyMatrix4(mesh.matrixWorld).distanceTo(eye) - radius < reach * detail.reach ? near : far;
}
