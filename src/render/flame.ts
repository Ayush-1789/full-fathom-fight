import * as THREE from 'three';
import { clamp } from '../core/math';
import { NOISE_GLSL, noiseMap } from './materials';

let ribbon: THREE.BufferGeometry | null = null;
/** Two ribbons, a wide one for the fire and a thin one for its core, and a square for the glow at the nozzle. The shader turns them to the camera. */
function makeRibbon(): THREE.BufferGeometry {
  if (ribbon) return ribbon;
  const along = 14, place: number[] = [], index: number[] = [];
  for (const part of [0, 1]) for (let j = 0; j <= along; j++) {
    const o = place.length / 3;
    place.push(-1, part, j / along, 1, part, j / along);
    if (j < along) index.push(o, o + 1, o + 2, o + 2, o + 1, o + 3);
  }
  const o = place.length / 3;
  // For the glow, the last number is the height of the corner.
  for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) place.push(x, 2, y);
  index.push(o, o + 1, o + 2, o + 2, o + 1, o + 3);
  ribbon = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(place, 3)).setIndex(index);
  ribbon.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, -3), 8);
  return ribbon;
}

/** The short, hot flames behind the two jets of a boat: white-blue with bright knots at the nozzle and a torn orange rim. */
export class JetFlames {
  readonly group = new THREE.Group();
  private readonly uniforms = { uPower: { value: 0 }, uAge: { value: 9 }, uBend: { value: 0 }, uTime: { value: 0 }, uNoise: noiseMap };

  constructor() {
    const material = new THREE.ShaderMaterial({
      uniforms: this.uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `
        uniform float uPower, uAge, uBend, uTime; varying vec3 vP; varying vec2 vOn;
        ${NOISE_GLSL}
        void main(){
          vec3 foot = (modelMatrix * vec4(0., .03, 0., 1.)).xyz, back = normalize((modelMatrix * vec4(0., 0., -1., 0.)).xyz), right = normalize((modelMatrix * vec4(1., 0., 0., 0.)).xyz), at;
          float part = position.y, pop = exp(-uAge * 7.), reach;
          if (part > 1.5) {
            reach = (.30 + .34 * uPower + .9 * pop) * (.88 + .28 * gn(vec2(uTime * 21., 3.)));
            at = foot + back * (.15 + .2 * uPower) + (vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]) * position.x + vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]) * position.z) * reach;
          } else {
            // Shoots out when it lights, then breathes. The end swings after the boat.
            float t = position.z, wide = mix(.50, .19, part) * (.45 + .5 * uPower);
            reach = mix(1.55, 1.25, part) * uPower * (1. + .55 * pop) * (.9 + .2 * gn(vec2(uTime * 19., part * 7. + 1.)));
            at = foot + back * (reach * t) + right * ((uBend * t * t + (gn(vec2(uTime * 9. - t * 2.5, 5.)) - .5) * .25 * t) * uPower * .4);
            at.y += t * t * .12 * uPower;
            at += normalize(cross(back, normalize(cameraPosition - at))) * (position.x * wide);
          }
          vP = vec3(position.x, position.z, part); vOn = vec2(min(uPower * 4., 1.), clamp(uPower - .45, 0., 1.));
          gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.);
          // Counts as a little nearer, so the waves do not swallow the flames while the boat planes.
          vec3 to = cameraPosition - at; vec4 near = projectionMatrix * viewMatrix * vec4(at + to * min(1.6 / length(to), .4), 1.);
          gl_Position.z = near.z / near.w * gl_Position.w;
        }`,
      fragmentShader: `
        uniform float uTime; varying vec3 vP; varying vec2 vOn;
        ${NOISE_GLSL}
        void main(){
          float x = abs(vP.x), t = vP.y, on = vOn.x, full = vOn.y;
          if (vP.z > 1.5) {
            float d = max(1. - length(vP.xy), 0.);
            gl_FragColor = vec4((vec3(1., .32, .06) * d * d * .5 + mix(vec3(2., 1.2, .5), vec3(1.1, 1.5, 2.4), full) * smoothstep(.6, 1., d)) * on, 0.);
            return;
          }
          // Two layers of soft patches that race back, the small ones faster.
          float big = gn(vec2(vP.x * 1.7 + 11., t * 3.2 - uTime * 8.5)), small = gn(vec2(vP.x * 4.5, t * 8. - uTime * 17.));
          if (vP.z > .5) {
            float shape = smoothstep(1., .15, x / (1.02 - t * .75) + (small - .5) * .5 * t) * smoothstep(1., .55, t + (big - .5) * .3);
            float knots = max(1. - abs(fract(t * 4.2 + .32) - .5) * 3.1, 0.) * max(1. - x * 1.9, 0.) * (1. - t);
            vec3 c = mix(mix(vec3(2.6, 1.3, .36), vec3(.55, 1.15, 3.1), full * clamp(1.5 - t * 1.6, 0., 1.)), vec3(2.5, .85, .12), smoothstep(.35, .95, t));
            gl_FragColor = vec4((c * shape * .75 + vec3(2.5, 2.6, 3.1) * knots * (.35 + full)) * on, shape * .5 * on);
            return;
          }
          // Narrow at the nozzle, widest at a third, then torn into tongues.
          float width = .30 + .70 * smoothstep(0., .34, t) - .35 * t * t, torn = (big - .5) * (.5 + 1.7 * t) + (small - .5) * (.35 + 1.5 * t);
          float body = smoothstep(1., .28, x / width + torn) * smoothstep(1.02, .5, t + torn * .55), heat = clamp(body * (1.12 - t * .85) + (small - .5) * .25, 0., 1.);
          vec3 c = mix(mix(vec3(.9, .10, .01), vec3(1.7, .40, .04), smoothstep(.12, .5, heat)), vec3(2.5, 1.15, .24), smoothstep(.5, .95, heat));
          float a = smoothstep(.02, .35, body) * on;
          gl_FragColor = vec4(c * (.3 + 1.35 * small) * a, a * .78);
        }`,
    });
    for (const side of [-1, 1]) {
      const m = new THREE.Mesh(makeRibbon(), material);
      m.position.set(side * 0.62, 0.3, -4.05);
      // After the water and the spray, which do not write how near they are.
      m.renderOrder = 6;
      this.group.add(m);
    }
    this.group.visible = false;
  }

  /** `power` is 0 for none, 1 for a boost and more for a full one. `turn` is how fast the boat turns. */
  update(power: number, lit: boolean, turn: number, time: number, dt: number): void {
    const u = this.uniforms, ease = (rate: number) => 1 - Math.exp(-rate * dt);
    u.uPower.value += (power - u.uPower.value) * ease(power > u.uPower.value ? 16 : 7);
    u.uAge.value = lit ? u.uAge.value + dt : 0;
    u.uBend.value += (clamp(turn, -2.5, 2.5) * 1.1 - u.uBend.value) * ease(8);
    u.uTime.value = time;
    this.group.visible = u.uPower.value > 0.02;
  }
}
