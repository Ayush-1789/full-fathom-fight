import * as THREE from 'three';
import { clamp } from '../core/math';
import type { World } from '../core/world';
import { focus, mood } from './materials';
import { SUN_LIGHT } from './sky';

interface Look { sun: string; sunPower: number; sky: number; fog: string; fogAmount: number; haze: number; tint: readonly [number, number, number, number] }
const DAY: Record<string, Look> = {
  harbour: { sun: '#ffb679', sunPower: 4.2, sky: 1, fog: '#8c93a3', fogAmount: 0.0011, haze: 900, tint: [1, 1, 1, 0] },
  ice: { sun: '#ffd9b8', sunPower: 3.6, sky: 1.1, fog: '#9fb0c4', fogAmount: 0.0018, haze: 620, tint: [0.9, 1.03, 1.2, 0.62] },
  oil: { sun: '#ff9f55', sunPower: 4.4, sky: 0.85, fog: '#a08468', fogAmount: 0.0022, haze: 520, tint: [1.16, 0.93, 0.7, 0.66] },
  dam: { sun: '#ffdcb4', sunPower: 4, sky: 1.05, fog: '#93a7bb', fogAmount: 0.00085, haze: 1300, tint: [0.94, 1.02, 1.1, 0.4] },
};
const STORM: Look = { sun: '#8fa8d8', sunPower: 0.32, sky: 0.17, fog: '#05080d', fogAmount: 0.0034, haze: 330, tint: [1, 1, 1, 0] };
const DROPS = 1500, BOX = 34;
/** Snowflakes on a calm day, and in a storm. */
const FLAKES = { day: 3200, storm: 6500 };
/** Maps where it snows. */
const COLD = ['ice'];

/** Light for each map, snow where it is cold, and the night storm: rain, lightning and the searchlight. */
export class Weather {
  readonly group = new THREE.Group();
  /** Called when lightning strikes, with its distance from 0 (close) to 1. */
  onStrike: (far: number) => void = () => {};
  private readonly sun = new THREE.DirectionalLight();
  private readonly flash = new THREE.HemisphereLight('#a9bdff', '#2a3350', 0);
  private readonly spots = [0, Math.PI].map(() => new THREE.SpotLight('#ffe0a6', 0, 0, 0.2, 0.55, 0));
  private readonly rain: THREE.LineSegments<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private readonly snow: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  private bolt: THREE.Mesh | null = null;
  private strikeIn = 3;
  private age = 9;
  private power = 0;

  /** `amount` is the share of the snowflakes that is drawn. */
  constructor(private readonly world: World, private readonly scene: THREE.Scene, shadowSize: number, private readonly amount = 1) {
    const { sun } = this;
    sun.position.copy(SUN_LIGHT).multiplyScalar(300);
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(shadowSize);
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.25;
    Object.assign(sun.shadow.camera, { left: -170, right: 170, top: 90, bottom: -90, near: 60, far: 560 });
    this.group.add(sun, this.flash);
    for (const s of this.spots) this.group.add(s, s.target);

    const at = new Float32Array(DROPS * 6), end = new Float32Array(DROPS * 2);
    for (let i = 0; i < DROPS; i++) {
      const p = [Math.random(), Math.random(), Math.random()];
      at.set(p, i * 6); at.set(p, i * 6 + 3);
      end[i * 2 + 1] = 1;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(at, 3));
    g.setAttribute('aEnd', new THREE.BufferAttribute(end, 1));
    this.rain = new THREE.LineSegments(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uFlash: mood.uFlash, uEye: { value: new THREE.Vector3() } },
      // A box of drops travels with the camera and repeats, so it rains everywhere.
      vertexShader: `attribute float aEnd; uniform float uTime; uniform vec3 uEye; varying float vA;
        void main(){
          vec3 fall = vec3(5., -31., 3.);
          vec3 p = position * ${BOX}. + fall * uTime * (.85 + .3 * fract(position.x * 91.7));
          p = mod(p - uEye, ${BOX}.) - ${BOX / 2}. + uEye;
          float d = length(p - uEye);
          p += fall * .021 * aEnd;
          vA = smoothstep(1.5, 5., d) * smoothstep(${BOX / 2}., 9., d);
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
        }`,
      fragmentShader: `varying float vA; uniform vec4 uFlash; void main(){ gl_FragColor = vec4(vec3(.42, .50, .62) * vA * (.20 + uFlash.w * .5), 1.); }`,
    }));
    this.rain.frustumCulled = false;
    this.rain.renderOrder = 7;
    this.group.add(this.rain);
    this.snow = this.makeSnow();
    this.group.add(this.snow);
    this.set();
  }

  get storm(): boolean {
    return this.world.weather === 'storm';
  }

  /** Call when the map or the weather has changed. */
  set(): void {
    const day = DAY[this.world.config.map.id]!, look = this.storm ? STORM : day;
    this.sun.color.set(look.sun);
    this.sun.intensity = look.sunPower;
    this.scene.environmentIntensity = look.sky;
    this.scene.fog = new THREE.FogExp2(look.fog, look.fogAmount);
    mood.uHaze.value = look.haze;
    mood.uTint.value.set(...look.tint);
    mood.uNight.value = this.storm ? 1 : 0;
    mood.uFlash.value.w = 0;
    // Shadows cover the whole map, however wide it is.
    const wide = this.world.config.map.radius + 10;
    Object.assign(this.sun.shadow.camera, { left: -wide, right: wide, top: wide * 0.53, bottom: -wide * 0.53 });
    this.sun.shadow.camera.updateProjectionMatrix();
    for (const s of this.spots) s.visible = this.storm;
    const { snow, snowing, storm } = this, { uWind, uThick } = snow.material.uniforms;
    this.rain.visible = storm && !snowing;
    this.flash.visible = storm;
    snow.visible = snowing;
    snow.geometry.instanceCount = Math.round(FLAKES[storm ? 'storm' : 'day'] * this.amount);
    uWind!.value.set(...(storm ? [13, -4.6, 5] : [1.8, -1.9, 0.9]));
    uThick!.value = storm ? 0.8 : 0.75;
    this.age = 9;
    this.strikeIn = 2.5;
    this.dropBolt();
  }

  get snowing(): boolean {
    return COLD.includes(this.world.place.id);
  }

  private makeSnow(): typeof this.snow {
    const at = new Float32Array(FLAKES.storm * 4);
    for (let i = 0; i < at.length; i++) at[i] = Math.random();
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('aAt', new THREE.InstancedBufferAttribute(at, 4));
    const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uTime: { value: 0 }, uWind: { value: new THREE.Vector3() }, uThick: { value: 1 }, uFlash: mood.uFlash, uNight: mood.uNight, uFocus: focus },
      // Like the rain, a box of flakes travels with the camera. Every third flake is in a smaller box, so there are always some close by.
      vertexShader: `attribute vec4 aAt; uniform float uTime, uThick; uniform vec3 uWind, uFocus; varying vec2 vP; varying float vA;
        void main(){
          float box = aAt.w < .34 ? 26. : 64., own = fract(aAt.w * 57.3);
          vec3 p = aAt.xyz * box + uWind * uTime * (.75 + .5 * own);
          p.xz += vec2(sin(uTime * (.9 + own) + aAt.x * 40.), cos(uTime * (1.2 - .5 * own) + aAt.z * 40.)) * (.25 + .5 * own);
          p = mod(p - cameraPosition, box) - box * .5;
          float d = length(p);
          // Never right in front of the camera, and thin in front of the player's boat.
          vec3 sight = uFocus - cameraPosition;
          float along = dot(p, sight) / max(dot(sight, sight), .01), beside = length(p - sight * along);
          vA = smoothstep(2.5, 7., d) * smoothstep(box * .5, box * .34, d) * mix(1., mix(.2, 1., smoothstep(1., 4.5, beside)), smoothstep(1.1, .9, along)) * uThick;
          // Far flakes stay large enough to be seen, and become fainter instead.
          float size = .028 + .040 * own, least = d * .0017;
          vA *= min(size / least, 1.);
          vec4 v = viewMatrix * vec4(p + cameraPosition, 1.);
          v.xy += position.xy * max(size, least);
          vP = position.xy;
          gl_Position = projectionMatrix * v;
        }`,
      fragmentShader: `varying vec2 vP; varying float vA; uniform vec4 uFlash; uniform float uNight;
        void main(){
          float a = smoothstep(1., .25, length(vP)) * vA;
          gl_FragColor = vec4(mix(vec3(.86, .90, .95), vec3(.20, .25, .33) + uFlash.w * .6, uNight), a);
        }`,
    }));
    mesh.frustumCulled = false;
    mesh.renderOrder = 7;
    return mesh;
  }

  private dropBolt(): void {
    if (!this.bolt) return;
    this.group.remove(this.bolt);
    this.bolt.geometry.dispose();
    (this.bolt.material as THREE.Material).dispose();
    this.bolt = null;
  }

  /** A jagged channel with branches, far out over the sea. It faces the bay, so it can be flat. */
  private strike(heading: number): void {
    this.dropBolt();
    // Mostly in front of the camera, where it can be seen.
    const a = heading + (Math.random() - 0.5) * 2.6, far = Math.random(), d = 420 + far * 700;
    const pos: number[] = [], side = [Math.cos(a), -Math.sin(a)] as const;
    const run = (x: number, y: number, wide: number, down: number, drift: number) => {
      let n = 0;
      while (y > 0 && y > down) {
        const nx = x + (Math.random() - 0.5) * 26 + drift * 0.6, ny = y - 8 - Math.random() * 12, w = wide * (d / 700);
        for (const [px, py] of [[x - w, y], [x + w, y], [nx - w, ny], [nx - w, ny], [x + w, y], [nx + w, ny]] as const) pos.push(Math.sin(a) * d + side[0] * px, py, Math.cos(a) * d + side[1] * px);
        if (wide > 1.2 && Math.random() < 0.3) run(nx, ny, wide * 0.42, ny - 60 - Math.random() * 90, (Math.random() < 0.5 ? -1 : 1) * (12 + Math.random() * 14));
        x = nx; y = ny;
        if (n++ > 60) break;
      }
    };
    run(0, 330, 1.9, 0, (Math.random() - 0.5) * 8);
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    this.bolt = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 11, 18), side: THREE.DoubleSide, transparent: true, fog: false, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.bolt.frustumCulled = false;
    this.group.add(this.bolt);
    mood.uFlash.value.set(Math.sin(a), 0, Math.cos(a), 0);
    this.age = 0;
    this.power = 1 - far * 0.45;
    this.onStrike(far);
  }

  update(time: number, dt: number, camera: THREE.Camera): void {
    if (this.snowing) this.snow.material.uniforms.uTime!.value = time % 1000;
    if (!this.storm) return;
    this.rain.material.uniforms.uTime!.value = time % 1000;
    this.rain.material.uniforms.uEye!.value.copy(camera.position);
    this.strikeIn -= dt;
    this.age += dt;
    if (this.strikeIn <= 0) {
      const m = camera.matrixWorld.elements;
      this.strike(Math.atan2(-m[8]!, -m[10]!));
      this.strikeIn = 4 + Math.random() * 9;
    }
    // Two or three flickers, softer than real ones so that they never strobe.
    const t = this.age, glow = this.power * clamp(Math.exp(-t * 7) + 0.75 * Math.exp(-(((t - 0.24) / 0.07) ** 2)) + 0.4 * Math.exp(-Math.max(0, t - 0.3) * 3.2) * (t > 0.3 ? 1 : 0), 0, 1);
    mood.uFlash.value.w = glow;
    this.flash.intensity = glow * 2.4;
    if (this.bolt) { (this.bolt.material as THREE.MeshBasicMaterial).opacity = clamp(1.15 - t * 2.4, 0, 1); if (t > 0.6) this.dropBolt(); }

    const { lamp } = this.world.config.map, { beamWidth, beamReach } = this.world.config.match.storm;
    this.spots.forEach((s, i) => {
      const a = this.world.beamAngle(time) + i * Math.PI;
      s.position.set(lamp.x, lamp.height, lamp.z);
      s.target.position.set(lamp.x + Math.sin(a) * 75, 0, lamp.z + Math.cos(a) * 75);
      // Without falloff, so a boat at the far end is lit as well as one close by.
      s.intensity = 6.5;
      s.angle = beamWidth * 1.1;
      s.distance = beamReach * 1.15;
    });
  }
}
