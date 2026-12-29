import * as THREE from 'three';
import { lookItem, type Look } from '../data/looks';

const vec = (c: THREE.Color) => `vec3(${c.r.toFixed(5)}, ${c.g.toFixed(5)}, ${c.b.toFixed(5)})`;

/** Where the second and third colour go, by pattern. `p` is a point on the boat in metres, with the bow at +z. */
const PATTERNS: Record<number, string> = {
  // Dark below, a thin line at the water, light above.
  1: 'b = 1. - smoothstep(.02, .04, p.y); c = smoothstep(.02, .04, p.y) * (1. - smoothstep(.10, .12, p.y));',
  // Dazzle: stripes that change direction from one part of the hull to the next.
  2: 'float s = floor((p.z + .35 * p.y) / 1.7); float way = mod(s, 2.) * 2. - 1.; float f = fract((p.z * .55 + way * p.y * .9 + abs(p.x) * .35 * way) * 1.15 + s * .37); b = step(.52, f); c = step(.36, f) * (1. - b) * step(.5, fract(s * .5 + .1));',
  // Soft-edged patches.
  3: 'float n = sin(p.z * 1.7 + sin(p.y * 3.1 + p.x * 1.4) * 1.3) + sin(p.z * .9 - p.x * 2.3 + p.y * 2.1) * .9 + sin(p.z * 3.7 + p.x * 2.9) * .35; b = smoothstep(.42, .5, n); c = smoothstep(.72, .8, -n);',
  // Tiger stripes, narrow towards the deck.
  4: 'float t = sin(p.z * 4.6 + sin(p.y * 3.4 + p.z * 1.3) * 1.1 + abs(p.x) * 1.8); b = smoothstep(.0, .08, t - .25 - .45 * clamp(p.y, 0., 1.5));',
  // Square patches.
  5: 'vec3 q = floor(p * 5.5 + .01); vec3 g = floor(q / 3.); float h = fract(sin(dot(g, vec3(12.99, 78.23, 37.72))) * 43758.5) * .62 + fract(sin(dot(q, vec3(39.35, 11.14, 83.15))) * 24634.6) * .38; b = step(.6, h); c = step(h, .27);',
};

/** Paints the hull. `team` tints it a little, so sides stay easy to tell apart. */
export function paintHull(hull: THREE.MeshStandardMaterial, look: Look, team: string | null): void {
  const { pattern, colors } = lookItem('paint', look.paint);
  if (!pattern || !colors) return;
  const [a, b, c] = colors.map((o) => { const color = new THREE.Color(o); return team ? color.lerp(new THREE.Color(team).multiplyScalar(0.5), 0.3) : color; }) as [THREE.Color, THREE.Color, THREE.Color];
  hull.color.copy(a);
  // Relative to the first colour, so soot from damage darkens all three.
  const over = (o: THREE.Color) => vec(new THREE.Color(o.r / Math.max(a.r, 0.004), o.g / Math.max(a.g, 0.004), o.b / Math.max(a.b, 0.004)));
  hull.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLivery;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLivery = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLivery;')
      .replace('#include <map_fragment>', `#include <map_fragment>\n{ vec3 p = vLivery; float b = 0., c = 0.; ${PATTERNS[pattern]} diffuseColor.rgb *= mix(mix(vec3(1.), ${over(c)}, c), ${over(b)}, b); }`);
  };
  hull.customProgramCacheKey = () => `livery-${look.paint}-${team ?? ''}`;
}

const pictures = new Map<string, THREE.CanvasTexture>();

/** The flags are drawn here, so there is nothing to download. */
function picture(id: string): THREE.CanvasTexture {
  let t = pictures.get(id);
  if (t) return t;
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d')!;
  canvas.width = 192; canvas.height = 128;
  const fill = (color: string, x = 0, y = 0, w = 192, h = 128) => { g.fillStyle = color; g.fillRect(x, y, w, h); };
  const disc = (color: string, x: number, y: number, r: number) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const line = (color: string, width: number, ...points: number[]) => { g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < points.length; i += 2) g.lineTo(points[i]!, points[i + 1]!); g.stroke(); };
  if (id === 'anchor') {
    fill('#1b3350');
    line('#e4e0d2', 9, 96, 38, 96, 104); line('#e4e0d2', 9, 74, 50, 118, 50);
    g.lineWidth = 9; g.beginPath(); g.arc(96, 70, 34, 0.25, Math.PI - 0.25); g.stroke();
    g.lineWidth = 7; g.beginPath(); g.arc(96, 28, 10, 0, 7); g.stroke();
  } else if (id === 'chequered') {
    fill('#e6e4dc');
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) fill('#15171a', i * 32, j * 32, 32, 32);
  } else if (id === 'skull') {
    fill('#0f1114');
    line('#e4e0d2', 10, 52, 104, 140, 62); line('#e4e0d2', 10, 140, 104, 52, 62);
    disc('#e4e0d2', 96, 50, 30); fill('#e4e0d2', 80, 66, 32, 24);
    disc('#0f1114', 84, 52, 8); disc('#0f1114', 108, 52, 8); fill('#0f1114', 94, 63, 4, 9);
    for (const x of [87, 95, 103]) fill('#0f1114', x, 80, 3, 11);
  } else if (id === 'gale') {
    fill('#b3231f'); fill('#141416', 60, 36, 72, 56);
  } else {
    fill('#4a1220'); g.fillStyle = '#d9a840';
    g.beginPath(); for (const [x, y] of [[48, 96], [40, 40], [70, 64], [96, 28], [122, 64], [152, 40], [144, 96]] as const) g.lineTo(x, y); g.fill();
    for (const [x, y] of [[40, 38], [96, 26], [152, 38]] as const) disc('#d9a840', x, y, 7);
  }
  t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  pictures.set(id, t);
  return t;
}

export interface Flag { group: THREE.Group; cloth: THREE.MeshStandardMaterial; wave: { value: number } }

/** A flag on a pole at the stern. Null for boats without one. */
export function makeFlag(look: Look): Flag | null {
  if (look.flag === 'none') return null;
  const group = new THREE.Group(), wave = { value: 0 };
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 1.9, 6), new THREE.MeshStandardMaterial({ color: '#7b8288', metalness: 0.8, roughness: 0.4 }));
  pole.position.set(0, 1.75, -3.6);
  pole.rotation.x = -0.12;
  // The cloth streams aft from the pole.
  const shape = new THREE.PlaneGeometry(1.15, 0.72, 12, 3).translate(0.575, 0, 0).rotateY(Math.PI / 2);
  const cloth = new THREE.MeshStandardMaterial({ map: picture(look.flag), side: THREE.DoubleSide, roughness: 0.9 });
  cloth.onBeforeCompile = (s) => {
    s.uniforms.uWave = wave;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWave;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat away = -position.z; transformed.x += sin(away * 5.2 - uWave) * .13 * min(1., away * 1.6); transformed.y -= away * away * .07;');
  };
  cloth.customProgramCacheKey = () => 'flag';
  const flag = new THREE.Mesh(shape, cloth);
  flag.position.set(0, 2.3, -3.68);
  group.add(pole, flag);
  return { group, cloth, wave };
}
