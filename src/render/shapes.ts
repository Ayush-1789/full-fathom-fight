import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

type V3 = readonly [number, number, number];
export interface Place { at?: V3; turn?: V3; scale?: V3 }
/** One slice through a hull. Points run from the keel up to the deck, on the +x side. */
export interface Section { z: number; points: readonly (readonly [number, number])[] }

/** A box whose top can be a different size, for angled armour and bunkers. */
export function frustum(bottom: { x: number; z0: number; z1: number; y: number }, top: { x: number; z0: number; z1: number; y: number }): THREE.BufferGeometry {
  const b = [[-bottom.x, bottom.y, bottom.z0], [bottom.x, bottom.y, bottom.z0], [bottom.x, bottom.y, bottom.z1], [-bottom.x, bottom.y, bottom.z1]];
  const t = [[-top.x, top.y, top.z0], [top.x, top.y, top.z0], [top.x, top.y, top.z1], [-top.x, top.y, top.z1]];
  const faces = [
    [t[0], t[3], t[2], t[1]], [b[0], b[1], b[2], b[3]],
    [b[1], b[0], t[0], t[1]], [b[3], b[2], t[2], t[3]],
    [b[2], b[1], t[1], t[2]], [b[0], b[3], t[3], t[0]],
  ];
  const pos: number[] = [];
  for (const [p, q, r, s] of faces) for (const v of [p, q, r, p, r, s]) pos.push(...v!);
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
}

/** Skins a hull between slices, mirrored to both sides. The deck comes back separately. */
export function loft(sections: readonly Section[]): { hull: THREE.BufferGeometry; deck: THREE.BufferGeometry } {
  const hull: number[] = [];
  const deck: number[] = [];
  const v = (s: Section, j: number, side: number): V3 => [s.points[j]![0] * side, s.points[j]![1], s.z];
  const tri = (out: number[], ...p: V3[]) => p.forEach((q) => out.push(...q));
  for (let i = 0; i < sections.length - 1; i++) {
    const s0 = sections[i]!, s1 = sections[i + 1]!;
    const top = s0.points.length - 1;
    for (let j = 0; j < top; j++) {
      tri(hull, v(s0, j, 1), v(s0, j + 1, 1), v(s1, j, 1), v(s0, j + 1, 1), v(s1, j + 1, 1), v(s1, j, 1));
      tri(hull, v(s0, j, -1), v(s1, j, -1), v(s0, j + 1, -1), v(s0, j + 1, -1), v(s1, j, -1), v(s1, j + 1, -1));
    }
    tri(deck, v(s0, top, -1), v(s1, top, -1), v(s0, top, 1), v(s1, top, -1), v(s1, top, 1), v(s0, top, 1));
  }
  const cap = (s: Section, flip: boolean) => {
    for (let j = 0; j < s.points.length - 1; j++) {
      const a = v(s, j, 1), b = v(s, j, -1), c = v(s, j + 1, 1), d = v(s, j + 1, -1);
      if (flip) tri(hull, b, a, c, d, b, c);
      else tri(hull, a, b, c, b, d, c);
    }
  };
  cap(sections[0]!, false);
  cap(sections[sections.length - 1]!, true);
  const make = (p: number[]) => new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  return { hull: make(hull), deck: make(deck) };
}

/**
 * Joins plain parts of a model into one mesh. Each keeps its own colour, shine and glow, but they
 * are drawn in one go, which is much faster on phones. Only for materials without textures.
 */
export function join(model: THREE.Group, names: readonly string[]): THREE.MeshStandardMaterial {
  const parts = model.children.filter((o): o is THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial> => o instanceof THREE.Mesh && names.includes(o.name));
  const merged = mergeGeometries(parts.map(({ geometry, material: m }) => {
    const n = geometry.getAttribute('position').count, power = m.emissive.getHex() ? m.emissiveIntensity : 0, c = power ? m.emissive : m.color;
    const color = new Float32Array(n * 3), finish = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { color.set([c.r, c.g, c.b], i * 3); finish.set([m.metalness, m.roughness, power], i * 3); }
    return geometry.setAttribute('color', new THREE.BufferAttribute(color, 3)).setAttribute('aFinish', new THREE.BufferAttribute(finish, 3));
  }));
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: '#ffffff', emissiveIntensity: 1 });
  material.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aFinish; varying vec3 vFinish;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFinish = aFinish;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFinish;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vFinish.y;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vFinish.x;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= vColor.rgb * vFinish.z; if (vFinish.z > 0.) diffuseColor.rgb = vec3(0.);');
  };
  material.customProgramCacheKey = () => 'joined';
  const mesh = new THREE.Mesh(merged, material);
  mesh.name = 'joined';
  mesh.receiveShadow = true;
  model.remove(...parts);
  model.add(mesh);
  return material;
}

/** Collects simple parts and merges them into one mesh per material, so a whole ship is a few draws. */
export class Builder<M extends string> {
  private readonly parts = new Map<M, THREE.BufferGeometry[]>();

  /** textureSize is how many metres one repeat of the texture covers. */
  constructor(private readonly textureSize = 3) {}

  add(material: M, geometry: THREE.BufferGeometry, place: Place = {}, smooth = false): this {
    const g = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    g.applyMatrix4(
      new THREE.Matrix4().compose(
        new THREE.Vector3(...(place.at ?? [0, 0, 0])),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(...(place.turn ?? [0, 0, 0]))),
        new THREE.Vector3(...(place.scale ?? [1, 1, 1])),
      ),
    );
    if (!smooth) g.computeVertexNormals();
    // Flat texture mapping from the side each face points to, so texture scale matches everywhere.
    const p = g.getAttribute('position'), n = g.getAttribute('normal');
    const uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i += 3) {
      let nx = 0, ny = 0, nz = 0;
      for (let k = 0; k < 3; k++) { nx += Math.abs(n.getX(i + k)); ny += Math.abs(n.getY(i + k)); nz += Math.abs(n.getZ(i + k)); }
      for (let k = i; k < i + 3; k++) {
        const flat = ny > nx && ny > nz;
        uv[k * 2] = (nx >= nz && !flat ? p.getZ(k) : p.getX(k)) / this.textureSize;
        uv[k * 2 + 1] = (flat ? p.getZ(k) : p.getY(k)) / this.textureSize;
      }
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name);
    if (!this.parts.has(material)) this.parts.set(material, []);
    this.parts.get(material)!.push(g);
    return this;
  }

  box(material: M, size: V3, place: Place = {}): this {
    return this.add(material, new THREE.BoxGeometry(...size), place);
  }

  tube(material: M, radius: number, length: number, place: Place = {}, sides = 12, endRadius = radius): this {
    return this.add(material, new THREE.CylinderGeometry(endRadius, radius, length, sides), place, true);
  }

  /** A round bar between two points. */
  strut(material: M, from: V3, to: V3, radius: number, sides = 8): this {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), way = b.clone().sub(a);
    const g = new THREE.CylinderGeometry(radius, radius, way.length(), sides)
      .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.clone().normalize()))
      .translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    return this.add(material, g, {}, true);
  }

  build(materials: Record<M, THREE.Material>): THREE.Group {
    const group = new THREE.Group();
    for (const [name, list] of this.parts) {
      const mesh = new THREE.Mesh(mergeGeometries(list), materials[name]);
      mesh.name = name;
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
    }
    return group;
  }
}
