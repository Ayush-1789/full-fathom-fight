import * as THREE from 'three';
import { focus, mood } from './materials';
import { SUN_IN_SKY } from './sky';

const MAX = 2600;
/** What a particle looks like. */
export const enum Look { Mist = 0, Spray = 1, Spark = 2, Fire = 3, Smoke = 4 }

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
}

const WATER = [0.8, 0.84, 0.88] as const;

/** One pool of soft camera-facing sprites for mist, spray, sparks and jet flame. */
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
      uniforms: { uSun: { value: SUN_IN_SKY }, uFocus: focus, uNight: mood.uNight, uFlash: mood.uFlash },
      vertexShader: `
        attribute vec4 aPlace, aTint, aMotion; varying vec2 vP; varying vec4 vTint; varying float vLook; varying float vSeed; varying float vGlow; uniform vec3 uSun, uFocus;
        void main(){
          vP = position.xy; vTint = aTint; vLook = floor(aMotion.w + .5); vSeed = fract(aMotion.w * 0. + aPlace.w * 7.13 + aMotion.z);
          vec4 v = viewMatrix * vec4(aPlace.xyz, 1.);
          // Fades close to the camera, so mist never blinds the player.
          vTint.a *= smoothstep(2.5, 9., -v.z);
          // Thins out in front of the player's boat, so a splash never hides it.
          vec3 sight = uFocus - cameraPosition;
          float along = clamp(dot(aPlace.xyz - cameraPosition, sight) / dot(sight, sight), 0., 1.);
          float beside = length(aPlace.xyz - cameraPosition - sight * along) - aPlace.w * .5;
          if (vLook < 1.5 || vLook > 3.5) vTint.a *= mix(1., mix(.12, 1., smoothstep(.6, 3.2, beside)), smoothstep(1., .9, along));
          vec2 c = position.xy;
          if (vLook > 1.5 && vLook < 2.5) {
            // Sparks stretch along their path.
            vec2 d = aMotion.xy; float l = length(d);
            vec2 a = l > .01 ? d / l : vec2(0., 1.);
            c = a * position.y * (1. + min(l * .12, 4.)) + vec2(-a.y, a.x) * position.x;
          } else { float s = sin(aMotion.z), k = cos(aMotion.z); c = mat2(k, s, -s, k) * c; }
          v.xy += c * aPlace.w;
          vec3 look = normalize(aPlace.xyz - cameraPosition);
          vGlow = pow(max(dot(look, uSun), 0.), 5.);
          gl_Position = projectionMatrix * v;
          // Counts as a little nearer than it is, so the water does not cut spray along a hard line.
          vec4 near = projectionMatrix * vec4(v.xy, min(v.z + 1.3, -1.), 1.);
          gl_Position.z = near.z / near.w * gl_Position.w;
        }`,
      fragmentShader: `
        varying vec2 vP; varying vec4 vTint; varying float vLook, vSeed, vGlow; uniform float uNight; uniform vec4 uFlash;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1., 1.)), f.x), f.y); }
        void main(){
          float r = length(vP);
          if (r > 1.) discard;
          float day = mix(1., .20 + uFlash.w * .7, uNight);
          vec2 q = vP * 2.4 + vSeed * 37.;
          if (vLook > 2.5) {
            // A rolling ball that burns away from the edges. The colour's first value is its heat.
            float d = n(q * 1.6) * .55 + n(q * 3.7) * .3 + n(q * 8.) * .15;
            float body = smoothstep(.95, .25, r + (d - .5) * 1.1) * smoothstep(1., .7, r);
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
          if (vLook > 1.5) {
            float a = pow(1. - r, 1.6) * vTint.a;
            gl_FragColor = vec4(vTint.rgb * a, 0.);
            return;
          }
          float a;
          if (vLook < .5) a = smoothstep(1., .1, r + (n(q) - .5) * .9) * (.45 + .75 * n(q * 2.3)) * smoothstep(1., .45, r);
          else {
            // A clump of drops with torn edges
            float d = n(q * 2.) * .5 + n(q * 5.) * .3 + n(q * 11.) * .2;
            a = smoothstep(.34, .78, d + (1. - r) * .62 - .22) * smoothstep(1., .55, r);
          }
          a *= vTint.a;
          // Back-lit by the low sun.
          vec3 c = vTint.rgb * (vec3(.62, .66, .74) + vec3(1., .66, .38) * (.22 + vGlow * 1.5)) * day;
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
    if (this.live.length >= MAX || (this.density < 1 && Math.random() > this.density)) return;
    this.live.push({ gravity: 14, drag: 0.6, grow: 0, alpha: 1, color: WATER, floor: -99, ...o, age: 0, spin: Math.random() * 6.283 });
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
    this.live.forEach((p, i) => {
      const t = p.age / p.life;
      const fade = Math.min(1, t * 12) * (1 - t) ** 1.3;
      this.place.setXYZW(i, p.x, p.y, p.z, p.size + p.grow * p.age);
      this.tint.setXYZW(i, p.color[0], p.color[1], p.color[2], p.alpha * fade);
      this.motion.setXYZW(i, m[0]! * p.vx + m[4]! * p.vy + m[8]! * p.vz, m[1]! * p.vx + m[5]! * p.vy + m[9]! * p.vz, p.spin, p.look);
    });
    this.geometry.instanceCount = this.live.length;
    this.place.needsUpdate = this.tint.needsUpdate = this.motion.needsUpdate = true;
  }
}
