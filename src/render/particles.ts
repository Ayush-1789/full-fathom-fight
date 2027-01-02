import * as THREE from 'three';
import { focus, mood, NOISE_GLSL, noiseMap, tide } from './materials';
import { SUN_IN_SKY } from './sky';

const MAX = 2600;
/** What a particle looks like. Blast and Flame are short films. */
export const enum Look { Mist = 0, Spray = 1, Spark = 2, Fire = 3, Smoke = 4, Blast = 5, Flame = 6, Glow = 7, Shard = 8, Jet = 9 }

export interface ParticleOptions {
  look: Look;
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  size: number;
  /** Metres per second added to the size. */
  grow?: number;
  life: number;
  alpha?: number;
  color?: readonly [number, number, number];
  gravity?: number;
  drag?: number;
  /** Height of the water. Falling drops vanish there. */
  floor?: number;
  /** Which explosion is shown: 0 or 1. */
  film?: number;
  /** A flame stands up. With 1 it points the way it flies, with -1 the other way. */
  aim?: number;
}

const WATER = [0.8, 0.84, 0.88] as const;

/** Films of explosions and of a flame, 8 by 8 squares. The colours are already multiplied by how solid they are. */
function fireFilm(): THREE.Texture {
  const t = new THREE.TextureLoader().load('./effects/fire.webp', undefined, undefined, () => console.warn('Missing the film of fire'));
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Four clumps of thrown water: red tears them into drops as they age, green is mist and blue is light and shade. */
function dropsPicture(): THREE.Texture {
  return new THREE.TextureLoader().load('./effects/drops.webp', undefined, undefined, () => console.warn('Missing the picture of spray'));
}

/** One pool of camera-facing pictures for mist, spray, sparks, fire, smoke and pieces that fly. */
export class Particles {
  readonly mesh: THREE.Mesh;
  /** Lowered on weak devices. */
  density = 1;
  private readonly live: (Required<ParticleOptions> & { age: number; spin: number })[] = [];
  private readonly geometry = new THREE.InstancedBufferGeometry();
  private readonly place = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4).setUsage(THREE.DynamicDrawUsage);
  private readonly tint = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4).setUsage(THREE.DynamicDrawUsage);
  private readonly motion = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4).setUsage(THREE.DynamicDrawUsage);

  constructor() {
    this.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    this.geometry.setIndex([0, 1, 2, 0, 2, 3]);
    this.geometry.setAttribute('aPlace', this.place);
    this.geometry.setAttribute('aTint', this.tint);
    this.geometry.setAttribute('aMotion', this.motion);
    this.mesh = new THREE.Mesh(this.geometry, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      // Premultiplied, so mist can cover and sparks can glow in the same draw.
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      uniforms: { uSun: { value: SUN_IN_SKY }, uFocus: focus, uNight: mood.uNight, uFlash: mood.uFlash, uNoise: noiseMap, uTide: tide, uFire: { value: fireFilm() }, uDrops: { value: dropsPicture() } },
      vertexShader: `
        attribute vec4 aPlace, aTint, aMotion; varying vec2 vP; varying vec4 vTint; varying float vLook; varying float vSeed; varying float vGlow; varying vec4 vFilm; varying vec2 vMore; uniform vec3 uSun, uFocus; uniform float uTide;
        void main(){
          vP = position.xy; vTint = aTint; vLook = floor(aMotion.w + .5); vSeed = vLook > 7.5 && vLook < 8.5 ? fract(aTint.r * 3.7 + aPlace.w * 41.3) : fract(aPlace.w * 7.13 + aMotion.z); vFilm = vec4(0.); vMore = vec2(0.);
          vec4 v = viewMatrix * vec4(aPlace.xyz, 1.);
          // Fades close to the camera, so mist never blinds the player.
          vTint.a *= smoothstep(2.5, 9., -v.z);
          // Thins out in front of the player's boat, so a splash never hides it.
          vec3 sight = uFocus - cameraPosition;
          float along = clamp(dot(aPlace.xyz - cameraPosition, sight) / dot(sight, sight), 0., 1.);
          float beside = length(aPlace.xyz - cameraPosition - sight * along) - aPlace.w * .5;
          bool blast = vLook > 4.5 && vLook < 5.5;
          if (vLook < 1.5 || (vLook > 3.5 && vLook < 5.5) || vLook > 8.5) vTint.a *= mix(1., mix(blast ? .5 : .12, 1., smoothstep(.6, 3.2, beside)), smoothstep(1., .9, along));
          vec2 c = position.xy;
          if (vLook > 1.5 && vLook < 2.5) {
            // Sparks stretch along their path.
            vec2 d = aMotion.xy; float l = length(d);
            vec2 a = l > .01 ? d / l : vec2(0., 1.);
            c = a * position.y * clamp(l * .024 / aPlace.w, 1., 9.) + vec2(-a.y, a.x) * position.x;
          } else if (vLook > 8.5 || (vLook > 5.5 && vLook < 6.5)) {
            // Thrown water is long, and a flame stands on its foot. Both point somewhere.
            vec2 a = normalize(aMotion.xy + vec2(0., .0001)), q = vLook > 8.5 ? c * vec2(1., 2.7) : vec2(c.x * .5, c.y + .9);
            c = a * q.y + vec2(a.y, -a.x) * q.x;
          } else { float s = sin(aMotion.z), k = cos(aMotion.z); c = mat2(k, s, -s, k) * c; }
          v.xy += c * aPlace.w;
          vMore.y = aPlace.y + (viewMatrix[1][0] * c.x + viewMatrix[1][1] * c.y) * aPlace.w - uTide;
          if (vLook > 4.5 && vLook < 6.5) {
            // Two pictures of the film that are next to each other, and how far it is between them.
            float a = floor(aTint.y), b = a + 1.; vMore.x = aTint.y - a;
            vec2 at = vP * .5 + .5; if (fract(aTint.z * .5) > .25) at.x = 1. - at.x;
            if (blast) { float first = aTint.z > 1.5 ? 24. : 0.; b = min(b, 23.) + first; a += first; vFilm = vec4(vec2(mod(a, 8.), 7. - floor(a / 8.)) + at, vec2(mod(b, 8.), 7. - floor(b / 8.)) + at) / 8.; }
            else { a = mod(a, 32.); b = mod(b, 32.); vec2 s = vec2(.0625, .125); vFilm = vec4((vec2(mod(a, 16.), 1. - floor(a / 16.)) + at) * s, (vec2(mod(b, 16.), 1. - floor(b / 16.)) + at) * s); }
          } else if (vLook > 7.5 && vLook < 8.5) vMore.x = aMotion.x;
          else { float k = floor(vSeed * 3.999); vFilm.xy = (vP * .48 + .5 + vec2(mod(k, 2.), floor(k * .5))) * .5; }
          vec3 look = normalize(aPlace.xyz - cameraPosition);
          vGlow = pow(max(dot(look, uSun), 0.), 5.);
          gl_Position = projectionMatrix * v;
          // Counts as a little nearer than it is, so the water does not cut spray along a hard line.
          vec4 near = projectionMatrix * vec4(v.xy, min(v.z + max(1.3, aPlace.w * .8), -1.), 1.);
          gl_Position.z = near.z / near.w * gl_Position.w;
        }`,
      fragmentShader: `
        varying vec2 vP; varying vec4 vTint; varying float vLook, vSeed, vGlow; varying vec4 vFilm; varying vec2 vMore; uniform float uNight; uniform vec4 uFlash; uniform sampler2D uFire, uDrops;
        ${NOISE_GLSL}
        #define n gn
        void main(){
          float r = length(vP), day = mix(1., .30 + uFlash.w * .7, uNight);
          if (vLook > 4.5 && vLook < 6.5) {
            vec4 t = mix(texture2D(uFire, vFilm.xy), texture2D(uFire, vFilm.zw), vMore.x);
            if (vLook > 5.5) { gl_FragColor = vec4(t.rgb * 3.6 * vTint.a, t.a * vTint.a * .75); return; }
            // Fire gives light by itself. Smoke is as bright as the day around it. Neither goes below the water.
            float hot = smoothstep(.035, .2, t.r), a = vTint.a * smoothstep(-.5, 1.1, vMore.y);
            gl_FragColor = vec4(t.rgb * mix((vec3(.9, .95, 1.05) + vec3(1., .62, .34) * vGlow * 1.4) * 1.5 * day, vec3(3.1, 2.8, 2.6), hot) * a, t.a * a);
            return;
          }
          if (vLook > 7.5 && vLook < 8.5) {
            // A torn piece of plating that turns over, still hot at the edges.
            vec2 p = vec2(vP.x / max(abs(vMore.x), .1), vP.y);
            float cut = vSeed * 3., edge = .5 - max(max(p.y * .95 + p.x * (cut * .35 - .4), p.x * 1.1 - p.y * (.2 + cut * .22)), max(-p.y * .7 - p.x * (.9 - cut * .2), -p.x * 1.2 + p.y * .3)), a = clamp(edge / max(fwidth(edge), .001), 0., 1.) * min(vTint.a * 6., 1.);
            gl_FragColor = vec4((vTint.rgb * (.18 + .6 * max(vMore.x, 0.) * clamp(.6 + p.y, 0., 1.)) * day + vec3(2.2, .42, .04) * pow(clamp(1. - edge * 1.5, 0., 1.), 3.) * pow(clamp(vTint.a * 3. - 2., 0., 1.), 2.)) * a, a);
            return;
          }
          if (r > 1.) discard;
          if (vLook > 6.5 && vLook < 7.5) { float d = 1. - r; gl_FragColor = vec4(vTint.rgb * (d * d * d * 2. + smoothstep(.75, 1., d) * 3.5) * vTint.a, 0.); return; }
          vec2 q = vP * 2.4 + vSeed * 37.;
          if (vLook > 2.5 && vLook < 4.5) {
            // A rolling ball that burns away from the edges. The colour's first value is its heat.
            float d = n(q * 1.6) * .55 + n(q * 3.7) * .3 + n(q * 8.) * .15;
            float body = smoothstep(.95, .25, r + (d - .5) * 1.9) * smoothstep(1., .7, r);
            if (vLook > 3.5) {
              float a = body * vTint.a * (.55 + .6 * d);
              vec3 c = vTint.rgb * (.55 + .9 * d) * (vec3(.7, .75, .85) + vec3(1., .62, .34) * vGlow * 1.4) * mix(day, 1., .25);
              gl_FragColor = vec4(c * a, a);
              return;
            }
            float heat = clamp(vTint.a * 1.5 - (1. - body) * .7 - d * .35, 0., 1.);
            vec3 c = mix(vec3(.05, .035, .03), mix(vec3(2.6, .42, .04), vec3(5.5, 2.7, .8), smoothstep(.35, .95, heat)), smoothstep(.02, .4, heat));
            float a = body * smoothstep(0., .22, vTint.a);
            gl_FragColor = vec4(c * a * vTint.r, a * mix(.85, .35, heat));
            return;
          }
          if (vLook > 1.5 && vLook < 2.5) {
            float d = 1. - r;
            gl_FragColor = vec4(vTint.rgb * (d * d * .55 + smoothstep(.55, 1., d) * 1.1) * vTint.a, 0.);
            return;
          }
          // Spray is torn into drops, mist is soft. As it gets old, more of it is gone.
          vec3 t = texture2D(uDrops, vFilm.xy).rgb;
          float left = pow(vTint.a, .6), a = vLook < .5 ? t.g * vTint.a : smoothstep(1. - left, 1.5 - left, t.r) * min(left * 1.8, 1.) * .9;
          // Back-lit by the low sun.
          vec3 c = vTint.rgb * (vec3(.62, .66, .74) + vec3(1., .66, .38) * (.22 + vGlow * 1.5)) * day * (.62 + .75 * t.b);
          gl_FragColor = vec4(c * a, a);
        }`,
    }));
    this.mesh.frustumCulled = false;
    // Drawn after the water, which leaves the depth buffer alone.
    this.mesh.renderOrder = 5;
  }

  clear(): void {
    this.live.length = 0;
  }

  spawn(o: ParticleOptions): void {
    if (this.live.length >= MAX || (this.density < 1 && o.look !== Look.Blast && o.look !== Look.Glow && Math.random() > this.density)) return;
    this.live.push({ gravity: 14, drag: 0.6, grow: 0, alpha: 1, color: WATER, floor: -99, film: 0, aim: 0, ...o, age: 0, spin: Math.random() * 6.283 });
  }

  update(dt: number, camera: THREE.Camera): void {
    for (let i = this.live.length - 1; i >= 0; i--) {
      const p = this.live[i]!;
      p.age += dt;
      p.vy -= p.gravity * dt;
      const k = Math.exp(-p.drag * dt);
      p.vx *= k; p.vy *= k; p.vz *= k;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.age >= p.life || (p.vy < 0 && p.y < p.floor - 0.6)) {
        this.live[i] = this.live[this.live.length - 1]!;
        this.live.pop();
      }
    }
    // Screen directions of each spark's movement
    const m = camera.matrixWorldInverse.elements;
    let i = 0;
    const put = (p: (typeof this.live)[number]) => {
      const t = p.age / p.life;
      let fade = Math.min(1, t * 12) * (1 - t) ** 1.3, size = p.size + p.grow * p.age, [r, g, b] = p.color, spin = p.spin;
      let x = m[0]! * p.vx + m[4]! * p.vy + m[8]! * p.vz, y = m[1]! * p.vx + m[5]! * p.vy + m[9]! * p.vz;
      switch (p.look) {
        // The fire goes by fast and the smoke slowly.
        case Look.Blast: { const k = Math.min(1, Math.max(0, (t - 0.55) / 0.45)); fade = 1 - k * k * (3 - 2 * k); g = 2 + 21 * (1 - (1 - t) ** 1.7); b = p.film * 2 + (p.spin > 3.14 ? 1 : 0); spin = (p.spin - 3.14) * 0.12; break; }
        case Look.Flame: {
          g = (p.spin * 5 + p.age * 34) % 32; b = p.spin > 3.14 ? 1 : 0; size *= 0.55 + 0.45 * Math.min(1, p.age * 7); fade = Math.min(1, p.age * 14) * (1 - t * t);
          if (p.aim) { x *= p.aim; y *= p.aim; } else { x = (p.spin - 3.14) * 0.07; y = 1; }
          break;
        }
        case Look.Glow: fade = (1 - t) * (1 - t); break;
        // Metal cools down from yellow to red.
        case Look.Spark: fade = 1 - t * t; if (r > b) { g *= 1 - 0.62 * t; b *= 1 - t; } break;
        case Look.Shard: fade = Math.min(1, (1 - t) * 8) * (0.5 + 0.5 * (1 - t)); x = Math.sin(p.age * (7 + p.spin * 2) + p.spin); spin += p.age * (p.spin > 3 ? 5 : -5); break;
      }
      this.place.setXYZW(i, p.x, p.y, p.z, size);
      this.tint.setXYZW(i, r, g, b, p.alpha * fade);
      this.motion.setXYZW(i++, x, y, spin, p.look);
    };
    // What is soft and wide comes first, and what glows lies over it. Water and smoke behind the nearest explosion stay behind it.
    const eye = camera.position, away = (p: { x: number; y: number; z: number }) => Math.hypot(p.x - eye.x, p.y - eye.y, p.z - eye.z);
    let front = Infinity;
    for (const p of this.live) if (p.look === Look.Blast) front = Math.min(front, away(p) - p.size * 0.35);
    const turnOf = (p: (typeof this.live)[number]) => {
      if (p.look === Look.Blast) return 1;
      const soft = p.look === Look.Mist || p.look === Look.Smoke;
      if (!soft && p.look !== Look.Spray && p.look !== Look.Jet) return 3;
      return front < Infinity && away(p) > front ? 0 : soft ? 2 : 3;
    };
    const turns = this.live.map(turnOf);
    for (let turn = front < Infinity ? 0 : 2; turn < 4; turn++) this.live.forEach((p, k) => { if (turns[k] === turn) put(p); });
    this.geometry.instanceCount = this.live.length;
    this.place.needsUpdate = this.tint.needsUpdate = this.motion.needsUpdate = true;
  }
}
