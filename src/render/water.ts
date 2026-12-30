import * as THREE from 'three';
import { clamp, lerp, seededRandom, smoothstep } from '../core/math';
import { waterDepth } from '../core/terrain';
import type { MapConfig, MatchConfig, SeaConfig, SeaState } from '../core/types';
import { detail, tiles } from './detail';
import { tide } from './materials';
import type { OilFilm } from './oilFilm';
import type { WakeTint } from './wakeTint';
import { SKY_GLSL, skyUniforms } from './sky';

/** Half the width of the area covered by the depth and foam textures. */
export const FIELD_HALF = 212;
const MAX_RINGS = 10;
/** Boats close enough to need a shadow on the water. */
const SHADOWS = 4;
/** Circles where mortar shells will land. */
const MARKS = 10;
/** Circles of the zones that teams fight over, and of the post for the fort guns. */
const ZONES = 4;

export interface Shadow { x: number; z: number; heading: number; strength: number; size: number }

/** Tiling sea foam: R is a mat of bubbles that breaks into holes, G is soft large-scale noise. */
function makeFoamTexture(size = 512): THREE.DataTexture {
  const random = seededRandom(9);
  const octaves = [7, 15, 31].map((n) => ({ n, p: Float32Array.from({ length: n * n * 2 }, random) }));
  const soft = [4, 9, 18].map((n) => ({ n, p: Float32Array.from({ length: n * n }, random) }));
  const noise = (u: number, v: number, o: number) => {
    const { n, p } = soft[o]!;
    const x = u * n, y = v * n, ix = Math.floor(x), iy = Math.floor(y);
    const tx = smoothstep(0, 1, x - ix), ty = smoothstep(0, 1, y - iy);
    const at = (i: number, j: number) => p[(((j % n) + n) % n) * n + (((i % n) + n) % n)]!;
    return lerp(lerp(at(ix, iy), at(ix + 1, iy), tx), lerp(at(ix, iy + 1), at(ix + 1, iy + 1), tx), ty);
  };
  const cell = (u: number, v: number, o: number) => {
    const { n, p } = octaves[o]!;
    const x = u * n, y = v * n, ix = Math.floor(x), iy = Math.floor(y);
    let best = 9;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const k = ((((iy + j) % n) + n) % n) * n + ((((ix + i) % n) + n) % n);
        const dx = ix + i + p[k * 2]! - x, dy = iy + j + p[k * 2 + 1]! - y;
        best = Math.min(best, dx * dx + dy * dy);
      }
    }
    return Math.sqrt(best);
  };
  const data = new Uint8Array(size * size * 4);
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const u = i / size, v = j / size;
      const big = noise(u, v, 0) * 0.5 + noise(u, v, 1) * 0.3 + noise(u, v, 2) * 0.2;
      const wu = u + (noise(u, v, 1) - 0.5) * 0.09, wv = v + (noise(v, u, 1) - 0.5) * 0.09;
      const mat = cell(wu, wv, 0) * 0.55 + cell(wu, wv, 1) * 0.42 + cell(wu, wv, 2) * 0.3;
      const o = (j * size + i) * 4;
      data[o] = clamp((mat - 0.2) / 0.75, 0, 1) * 255;
      data[o + 1] = clamp((big - 0.2) / 0.6, 0, 1) * 255;
      data[o + 3] = 255;
    }
  }
  return tiling(data, size);
}

/** Tiling ripples: many small waves added together. RG holds the slope. */
function makeRippleTexture(size = 256): THREE.DataTexture {
  const random = seededRandom(4);
  const waves = Array.from({ length: 56 }, () => {
    const k = 2 + Math.pow(random(), 1.6) * 30;
    const a = (random() - 0.5) * 2.6 + 0.6;
    return { x: Math.round(Math.cos(a) * k), y: Math.round(Math.sin(a) * k), p: random() * 6.283, a: 1 / Math.pow(k, 0.75) };
  });
  const sx = new Float32Array(size * size), sy = new Float32Array(size * size);
  let peak = 0;
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      let gx = 0, gy = 0;
      for (const w of waves) {
        const c = Math.cos(((w.x * i + w.y * j) / size) * 6.283185 + w.p) * w.a;
        gx += c * w.x;
        gy += c * w.y;
      }
      const o = j * size + i;
      sx[o] = gx; sy[o] = gy;
      peak = Math.max(peak, Math.abs(gx), Math.abs(gy));
    }
  }
  // Half floats: 8 bits per slope would show up as contour lines in reflections.
  const data = new Uint16Array(size * size * 4);
  for (let o = 0; o < size * size; o++) {
    data[o * 4] = THREE.DataUtils.toHalfFloat(sx[o]! / peak);
    data[o * 4 + 1] = THREE.DataUtils.toHalfFloat(sy[o]! / peak);
    data[o * 4 + 3] = THREE.DataUtils.toHalfFloat(1);
  }
  return tiling(data, size, THREE.HalfFloatType);
}

function tiling(data: Uint8Array<ArrayBuffer> | Uint16Array<ArrayBuffer>, size: number, type: THREE.TextureDataType = THREE.UnsignedByteType): THREE.DataTexture {
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat, type);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = detail.slant;
  t.needsUpdate = true;
  return t;
}

/** R is seabed depth at high tide, from the core. G is distance to rocks and hulls that should have foam around them. B and A are distance and height of the nearest drowned wall. */
function makeDepthTexture(map: MapConfig, size = 512): THREE.DataTexture {
  const data = new Uint16Array(size * size * 4);
  const solid = map.obstacles.filter((o) => !o.breaks || o.breaks === 'berg').map((o) => ({ ...o, c: o.kind === 'box' ? Math.cos(o.rot) : 1, s: o.kind === 'box' ? Math.sin(o.rot) : 0 }));
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = ((i + 0.5) / size) * 2 * FIELD_HALF - FIELD_HALF;
      const z = ((j + 0.5) / size) * 2 * FIELD_HALF - FIELD_HALF;
      const depth = waterDepth(map, x, z);
      let shore = 60, ruin = 60, top = -99;
      for (const ob of solid) {
        const dx = x - ob.x, dz = z - ob.z;
        let d: number;
        if (ob.kind === 'circle') d = Math.hypot(dx, dz) - ob.r * 0.85;
        else {
          const { c, s } = ob;
          d = Math.hypot((dx * c - dz * s) / ob.hx, (dx * s + dz * c) / ob.hz);
          d = (d - 0.85) * ob.hx;
        }
        const foam = 0.7 + Math.max(0, d * 0.8);
        if (ob.top === undefined) shore = Math.min(shore, foam);
        else if (foam < ruin) { ruin = foam; top = ob.top; }
      }
      const o = (j * size + i) * 4;
      data[o] = THREE.DataUtils.toHalfFloat(depth);
      data[o + 1] = THREE.DataUtils.toHalfFloat(shore);
      data[o + 2] = THREE.DataUtils.toHalfFloat(ruin);
      data[o + 3] = THREE.DataUtils.toHalfFloat(top);
    }
  }
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat, THREE.HalfFloatType);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

/** A grid with about 1 m cells over the bay that stretches out to the horizon. */
function makeGrid(n: number): THREE.BufferGeometry {
  const line = Array.from({ length: n + 1 }, (_, i) => {
    const u = (i / n) * 2 - 1;
    const a = Math.abs(u);
    return Math.sign(u) * (a < 0.85 ? (a / 0.85) * 205 : 205 + Math.pow((a - 0.85) / 0.15, 2.4) * 2300);
  });
  const pos = new Float32Array((n + 1) * (n + 1) * 3);
  const index = new Uint32Array(n * n * 6);
  let o = 0;
  for (const z of line) for (const x of line) { pos[o] = x; pos[o + 2] = z; o += 3; }
  o = 0;
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const a = j * (n + 1) + i;
      index.set([a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2], o);
      o += 6;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(new THREE.BufferAttribute(index, 1));
  return g;
}

/** The gate that is closest. */
const GATE = `float gateAt(float x){ float a = uGates.x; if (abs(x - uGates.y) < abs(x - a)) a = uGates.y; if (abs(x - uGates.z) < abs(x - a)) a = uGates.z; return a; }`;

export class Water {
  readonly group = new THREE.Group();
  private readonly material: THREE.ShaderMaterial;
  private readonly grids = new Map<'high' | 'low', THREE.Group>();
  /** Seabed of every map seen so far. */
  private readonly depths = new Map<string, THREE.DataTexture>();
  private readonly rings: THREE.Vector4[] = Array.from({ length: MAX_RINGS }, () => new THREE.Vector4());
  private ringCount = 0;

  constructor(map: MapConfig, sea: SeaConfig, private readonly match: MatchConfig, private readonly phases: readonly number[]) {
    const n = sea.waves.length;
    this.material = new THREE.ShaderMaterial({
      transparent: true,
      // Tall waves hide the water behind them. The offset keeps spray from being cut off at the surface.
      polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 400,
      defines: { WAVES: n, RINGS: MAX_RINGS, SHADOWS, MARKS, ZONES },
      uniforms: {
        uTime: { value: 0 },
        uWaveA: { value: sea.waves.map(() => new THREE.Vector4()) },
        uWaveB: { value: sea.waves.map(() => new THREE.Vector2()) },
        uSea: { value: new THREE.Vector4() },
        uDepth: { value: null },
        uFoamMap: { value: makeFoamTexture() },
        uRipple: { value: makeRippleTexture() },
        uFoam: { value: null },
        uHalf: { value: FIELD_HALF },
        ...skyUniforms,
        uRings: { value: this.rings },
        uShadow: { value: Array.from({ length: SHADOWS }, () => new THREE.Vector4()) },
        uLevel: tide,
        // Whirlpool: middle, strength, size of the dip. Giant wave: direction, crest, strength, then offset, height, length and band.
        uWhirl: { value: new THREE.Vector4() }, uWhirlR: { value: new THREE.Vector2() },
        uGiant: { value: new THREE.Vector4() }, uGiantB: { value: new THREE.Vector4() }, uPath: { value: 0 },
        uZones: { value: Array.from({ length: ZONES }, () => new THREE.Vector4()) }, uZoneOwner: { value: new Array<number>(ZONES).fill(0) },
        uMarks: { value: Array.from({ length: MARKS }, () => new THREE.Vector4()) },
        // Searchlight: place, angle, strength, then half its width and its reach.
        uBeam: { value: new THREE.Vector4() }, uBeamB: { value: new THREE.Vector2(0.17, 135) },
        // The dam: where its wall is, half the width of a gate, how far the water dips there, how far the gates are open.
        uDam: { value: new THREE.Vector4(1e6, 1, 0, 0) }, uGates: { value: new THREE.Vector3() },
        uDye: { value: null }, uDyed: { value: 0 },
        uOil: { value: null }, uOily: { value: 0 },
        uShadowSize: { value: new Array<number>(SHADOWS).fill(1) },
        // How many shadows, rings, marks and zones there are right now.
        uCount: { value: new THREE.Vector4() },
      },
      vertexShader: `
        uniform float uTime, uHalf; uniform vec4 uWaveA[WAVES]; uniform vec2 uWaveB[WAVES]; uniform vec4 uSea; uniform sampler2D uDepth;
        uniform float uLevel; uniform vec4 uWhirl, uGiant, uGiantB, uDam; uniform vec2 uWhirlR; uniform vec3 uGates;
        ${GATE}
        varying vec3 vPos; varying vec3 vNormalW; varying float vCrest;
        // Must match waveHeight() in core/waves.ts and eventHeight() in core/match.ts.
        float sea(vec2 p){
          float h = 0.;
          for (int i = 0; i < WAVES; i++) {
            vec4 a = uWaveA[i];
            float ph = a.z * (dot(p, a.xy) - a.w * uTime) + uWaveB[i].y;
            h += uWaveB[i].x * (2. * pow((sin(ph) + 1.) * .5, uSea.y) - 1.);
          }
          h *= uSea.x;
          if (uWhirl.z > 0.) { float d = length(p - uWhirl.xy) / (uWhirlR.x * .36); h -= uWhirl.w * uWhirl.z * exp(-d * d); }
          if (uGiant.w > 0.) {
            float d = (dot(p, uGiant.xy) - uGiant.z) / uGiantB.z;
            if (abs(d) < 4.) h += uGiantB.y * uGiant.w * exp(-d * d) * smoothstep(uGiantB.w, uGiantB.w * .7, abs(p.x * uGiant.y - p.y * uGiant.x - uGiantB.x));
          }
          if (uDam.w > 0.) h -= uDam.z * uDam.w * smoothstep(uDam.x - 16., uDam.x + 3., p.y) * smoothstep(uDam.y + 5., uDam.y - 2., abs(p.x - gateAt(p.x)));
          return h;
        }
        void main(){
          vec2 p = position.xz;
          float depth = texture2D(uDepth, (p + uHalf) / (2. * uHalf)).r + uLevel;
          float shoal = uSea.w + (1. - uSea.w) * smoothstep(0., uSea.z, depth);
          float h = sea(p);
          float e = .8;
          vNormalW = normalize(vec3((h - sea(p + vec2(e, 0.))) * shoal, e, (h - sea(p + vec2(0., e))) * shoal));
          vCrest = h * shoal;
          vPos = vec3(p.x, h * shoal + uLevel, p.y);
          gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.);
        }`,
      fragmentShader: `
        uniform float uTime, uHalf, uShadowSize[SHADOWS]; uniform sampler2D uDepth, uFoamMap, uRipple, uFoam;
        uniform vec4 uRings[RINGS]; uniform vec4 uShadow[SHADOWS]; uniform vec4 uMarks[MARKS]; uniform vec4 uZones[ZONES]; uniform float uZoneOwner[ZONES];
        uniform float uLevel, uPath; uniform vec4 uWhirl, uGiant, uGiantB; uniform vec2 uWhirlR; uniform vec4 uBeam; uniform sampler2D uOil, uDye; uniform float uDyed; uniform float uOily; uniform vec2 uBeamB; uniform vec4 uDam, uCount; uniform vec3 uGates;
        varying vec3 vPos; varying vec3 vNormalW; varying float vCrest;
        ${SKY_GLSL}
        ${GATE}
        vec2 slope(vec2 uv){ return texture2D(uRipple, uv).rg; }
        void main(){
          vec2 p = vPos.xz;
          // The lake ends at the wall. Behind it is the gorge.
          if (p.y > uDam.x + 4.5) discard;
          vec2 uv = (p + uHalf) / (2. * uHalf);
          vec4 field = texture2D(uDepth, uv);
          float depth = field.r + uLevel, shore = min(depth, field.g);
          // Walls that have come up out of the water get foam like any rock.
          if (uLevel < field.a - .5) shore = min(shore, field.b);
          vec3 toEye = cameraPosition - vPos;
          float dist = length(toEye);
          vec3 V = toEye / dist;
          float soft = texture2D(uFoamMap, p / 71. + uTime * .004).g;

          // Ripples at three sizes. Gusts of wind make some patches rougher.
          float gust = .55 + .9 * soft;
          vec2 r = slope(p / 27. + vec2(.013, .021) * uTime) * .30
                 + slope(p.yx / 11.3 + vec2(-.031, .024) * uTime) * .26
                 + slope(p / 4.1 + vec2(.055, .061) * uTime) * .20 * (1. - smoothstep(20., 90., dist));
          r *= gust * (1. - .55 * smoothstep(60., 420., dist));
          // Oil on the water. The edge is torn by the same noise as the foam. Oil calms the ripples.
          float burning = 0., oily = 0.;
          vec3 film = vec3(0.);
          if (uOily > 0.) {
            film = texture2D(uOil, uv + (r * .5 + (soft - .5) * .8) * 2.2 / uHalf).rgb;
            float torn = texture2D(uFoamMap, p / 13.).r * .5;
            oily = smoothstep(.10 + torn * .4, .36 + torn * .4, film.r);
            burning = smoothstep(.12 + torn * .4, .42 + torn * .4, film.g);
            r *= 1. - .82 * oily;
          }
          vec3 N = normalize(vec3(vNormalW.x / vNormalW.y - r.x, 1., vNormalW.z / vNormalW.y - r.y));

          // Mirror of the sky, stronger at low angles.
          float nv = max(dot(N, V), 0.);
          float mirror = .02 + .98 * pow(1. - nv, 5.);
          mirror *= mix(1., .62, smoothstep(30., 400., dist));
          vec3 R = reflect(-V, N);
          // A rounded fold instead of a sharp one, which would draw outlines in the ripples.
          R.y = sqrt(R.y * R.y + .012);
          vec3 sky = skyColor(R, 3.5) * .92;

          // Light coming up through the water, brightest in thin crests facing the sun.
          vec3 deep = vec3(.004, .021, .034), mid = vec3(.010, .070, .080), clear = vec3(.045, .150, .140);
          vec3 body = mix(clear, mid, smoothstep(.5, 4.5, depth));
          body = mix(body, deep, smoothstep(3.5, 13., depth));
          float through = pow(max(dot(V, -normalize(vec3(uSunSky.x, 0., uSunSky.z))), 0.), 2.) * .6 + .4;
          body += vec3(.010, .105, .095) * smoothstep(.1, 1.9, vCrest) * through;
          // How much light there is: day, lightning, the searchlight, and burning oil.
          float light = 1.;
          vec3 warm = vec3(0.);
          if (uNight > 0.) {
            light = mix(1., .16 + uFlash.w * .75, uNight);
            vec2 lp = p - uBeam.xy; float ld = length(lp);
            float off = abs(mod(atan(lp.x, lp.y) - uBeam.z + 1.5707963, 3.1415927) - 1.5707963);
            warm += vec3(1., .86, .62) * uBeam.w * smoothstep(uBeamB.x * 1.25, uBeamB.x * .55, off) * smoothstep(uBeamB.y * 1.1, uBeamB.y * .55, ld) * smoothstep(2., 12., ld);
          }
          warm += vec3(1.7, .58, .13) * film.b * (.75 + .25 * sin(uTime * 11. + p.x)) * mix(.25, 1., uNight);
          body *= light + warm * 1.7;
          vec3 col = mix(body, sky, mirror);

          // Sun glitter.
          vec3 H = normalize(uSunSky + V);
          float nh = max(dot(N, H), 0.);
          float glint = pow(nh, 420.) * 5. + pow(nh, 60.) * .16;
          col += vec3(1., .62, .30) * glint * (1. - smoothstep(500., 1500., dist) * .6) * (1. - uNight);
          col += warm * (pow(nv, 3.) * .02 + pow(max(1. - nv, 0.), 3.) * .10 * (.5 + soft));

          // Boat shadow, so jumps are easy to read.
          float shade = 1.;
          for (int i = 0; i < SHADOWS; i++) {
            if (float(i) >= uCount.x) break;
            vec4 g = uShadow[i];
            vec2 sd = p - g.xy;
            if (g.w <= 0. || dot(sd, sd) > 90.) continue;
            float ch = cos(g.z), sh = sin(g.z);
            vec2 sl = vec2(sd.x * ch - sd.y * sh, sd.x * sh + sd.y * ch) / vec2(1.8, 4.2) / uShadowSize[i];
            shade *= 1. - g.w * smoothstep(1.3, .55, length(sl));
          }
          col *= shade;

          // How much foam is here, from waves, shore, wakes and splashes.
          float wake = texture2D(uFoam, uv).r * step(abs(p.x), uHalf) * step(abs(p.y), uHalf);
          float lap = .5 + .5 * sin(shore * 2.4 + uTime * 1.15 + soft * 7.);
          float cover = wake;
          cover = max(cover, (exp(-max(shore - .15, 0.) * 1.15) * (.55 + .55 * lap)) * .95);
          cover = max(cover, smoothstep(.75, 1.75, vCrest + (soft - .5) * 1.3) * .52);
          for (int i = 0; i < RINGS; i++) {
            if (float(i) >= uCount.y) break;
            vec4 g = uRings[i];
            if (g.w <= 0.) continue;
            float d = abs(length(p - g.xy) - g.z);
            cover = max(cover, g.w * (1. - smoothstep(.0, 1.1, d)) * .95);
          }
          if (uDam.w > 0.) {
            // The current pulls long streaks of foam towards the open gates.
            vec2 g = vec2(uDam.x + 7. - p.y, p.x - gateAt(p.x));
            float run = length(g), a = atan(g.y, g.x), close = smoothstep(62., 6., run);
            float streak = texture2D(uFoamMap, vec2(a * 1.9, run / 27. + uTime * .42)).r * .6 + texture2D(uFoamMap, vec2(a * 4.3 + .4, run / 13. + uTime * .9)).r * .4;
            cover = max(cover, uDam.w * close * (.24 + .95 * smoothstep(.36, .72, streak)) + uDam.w * smoothstep(17., 7., run) * .5);
          }
          float hole = 0.;
          if (uWhirl.z > 0.) {
            // Long arms of foam winding into the hole.
            vec2 w = p - uWhirl.xy; float wd = length(w), wa = atan(w.y, w.x);
            float arms = .5 + .5 * sin(wa * 3. - log(max(wd, 1.)) * 7.5 - uTime * 3.4 + soft * 2.);
            float inside = uWhirl.z * smoothstep(uWhirlR.x, uWhirlR.x * .3, wd);
            cover = max(cover, inside * (.18 + .62 * arms * arms) + uWhirl.z * .8 * smoothstep(uWhirlR.y * 1.5, uWhirlR.y * .7, wd));
            hole = uWhirl.z * smoothstep(uWhirlR.x * .5, 0., wd);
          }
          float along = dot(p, uGiant.xy), across = p.x * uGiant.y - p.y * uGiant.x - uGiantB.x;
          float band = smoothstep(uGiantB.w, uGiantB.w * .8, abs(across));
          if (uGiant.w > 0.) {
            float g = (along - uGiant.z) / uGiantB.z;
            // Breaking crest, and foam torn off behind it.
            cover = max(cover, uGiant.w * band * (smoothstep(.55, .0, abs(g - .12)) * 1.05 + smoothstep(-3.4, -.4, g) * step(g, 0.) * .5 * (.4 + soft)));
          }
          float mat = texture2D(uFoamMap, p / 9.5 + r * .02).r * .6 + texture2D(uFoamMap, p.yx / 3.7).r * .4;
          float foam = smoothstep(1. - cover, 1.42 - cover, mat) * smoothstep(0., .12, cover);
          // Milky water left behind under the foam.
          col = mix(col, vec3(.10, .26, .28) * (light + warm), clamp(cover * .55, 0., .42));
          float lit = .42 + .75 * max(dot(N, normalize(vec3(uSunSky.x, .55, uSunSky.z))), 0.);
          vec3 white = vec3(.74, .77, .80) * lit * (.72 + .38 * mat) * shade * (light + warm);
          if (uDyed > 0.) {
            // Foam behind a boat with a coloured wake. It glows a little, so it also shows at night.
            vec4 dye = texture2D(uDye, uv);
            float share = clamp(dye.a * 1.5, 0., 1.) * smoothstep(.02, .3, wake);
            vec3 hue = dye.rgb / max(dye.a, .001);
            white = mix(white, hue * (dot(white, vec3(.4)) + .10), share * .85);
            col = mix(col, col * .6 + hue * .10 * (light + warm + .4), share * clamp(wake * 1.4, 0., 1.) * .7);
          }
          col = mix(col, white, clamp(foam, 0., 1.) * .94 * (1. - .75 * oily));

          col *= 1. - hole * .5 * (1. - foam);
          if (uPath > 0.) {
            // Arrows on the water show the way of the giant wave before it comes.
            float chevron = fract((along + abs(across) * .55) / 34. - uTime * .5);
            float mark = smoothstep(.0, .07, chevron) * smoothstep(.08, .07, chevron) * smoothstep(uGiantB.w, uGiantB.w * .93, abs(across)) * step(uGiant.z, along);
            mark = max(mark, .8 * smoothstep(1.1, .3, abs(abs(across) - uGiantB.w * .95)) * step(uGiant.z, along));
            // Broken up by the water, like dye rather than paint.
            mark *= .35 + .65 * smoothstep(.25, .6, mat + soft * .3);
            col = mix(col, vec3(1., .42, .10), mark * uPath * .4 * smoothstep(260., 90., dist));
          }
          // Oil film: dark, shiny, with fire licking over it.
          if (oily > 0.) {
            // Thin oil shines in the colours of a soap bubble at its edge and is almost black in the middle.
            float thick = film.r * .9 + soft * .5 + dot(r, vec2(3.));
            vec3 rainbow = .5 + .5 * cos(6.28318 * (vec3(0., .33, .67) + thick * 2.2));
            col = mix(col, vec3(.006, .005, .006) + sky * (.03 + .16 * mirror), oily * .94);
            float edge = smoothstep(.02, .4, oily) * smoothstep(1., .5, film.r);
            col += rainbow * (sky * .30 + vec3(.05) * light + warm * .1 + vec3(.022) * uNight) * edge;
          }
          if (burning > 0.) {
            float lick = texture2D(uFoamMap, p / 5.3 + vec2(uTime * .11, -uTime * .07)).r * texture2D(uFoamMap, p.yx / 8.1 - uTime * .05).r * 2.4;
            col = mix(col, vec3(.012, .010, .009) + sky * .05, burning * .8);
            col += vec3(3.4, .95, .16) * burning * smoothstep(.38, .95, lick);
          }
          for (int i = 0; i < ZONES; i++) {
            if (float(i) >= uCount.w) break;
            // A held zone has a full ring in the team colour. While it is being taken, the ring fills up around it.
            vec4 g = uZones[i];
            if (g.z <= 0.) continue;
            vec2 zp = p - g.xy;
            float d = length(zp);
            if (d > g.z + 2.) continue;
            vec3 team = g.w > 0. ? vec3(.05, .42, 1.2) : vec3(1.25, .10, .05);
            float turn = atan(zp.x, zp.y) / 6.28318 + .5;
            float filled = step(turn, abs(g.w));
            float ring = smoothstep(1.1, .5, abs(d - g.z));
            float broken = .45 + .55 * smoothstep(.2, .55, mat + soft * .3);
            col = mix(col, mix(vec3(.78, .84, .88), team, filled), ring * broken * .85);
            if (abs(uZoneOwner[i]) > .5) col = mix(col, uZoneOwner[i] > 0. ? vec3(.05, .42, 1.2) : vec3(1.25, .10, .05), .10 * smoothstep(g.z * .2, g.z, d) * step(d, g.z));
          }
          for (int i = 0; i < MARKS; i++) {
            if (float(i) >= uCount.z) break;
            // Mortar: a red circle that fills up as the shell comes down. Your own is blue.
            vec4 g = uMarks[i];
            if (g.z <= 0.) continue;
            float d = length(p - g.xy) / g.z;
            if (d > 1.1) continue;
            vec3 tint = g.w > 0. ? vec3(1.5, .16, .06) : vec3(.12, .62, 1.5);
            float t = abs(g.w);
            float edge = smoothstep(.09, .03, abs(d - .97)) + .55 * smoothstep(.06, .02, abs(d - t));
            edge *= .55 + .45 * smoothstep(.2, .55, mat + soft * .3);
            col = mix(col, tint, clamp(edge * .85 + (d < t ? .22 : .08) * step(d, 1.), 0., .9));
          }

          float alpha = 1. - exp(-max(depth, 0.) * .42);
          alpha = max(max(alpha, foam), mirror * .8);
          alpha = mix(.12, 1., alpha);

          float haze = 1. - exp(-pow(dist / uHaze, 1.6));
          vec3 far = skyColor(vec3(-V.x, .015, -V.z), 5.);
          col = mix(col, far, haze);
          gl_FragColor = vec4(col, max(alpha, haze));
        }`,
    });
    this.syncSea(sea);
    this.setMap(map);
  }

  /** Another map lies under the water. */
  setMap(map: MapConfig): void {
    let t = this.depths.get(map.id);
    if (!t) this.depths.set(map.id, (t = makeDepthTexture(map)));
    const u = this.material.uniforms, { dam } = map;
    u.uDepth!.value = t;
    u.uDam!.value.set(dam?.z ?? 1e6, dam?.half ?? 1, dam?.dip ?? 0, 0);
    if (dam) u.uGates!.value.fromArray(dam.gates);
  }

  beam(x: number, z: number, angle: number, power: number, width: number, reach: number): void {
    const u = this.material.uniforms;
    u.uBeam!.value.set(x, z, angle, power);
    u.uBeamB!.value.set(width, reach);
  }

  /** Coloured wakes. */
  tint(tint: WakeTint): void {
    const u = this.material.uniforms;
    u.uDye!.value = tint.texture;
    u.uDyed!.value = tint.active ? 1 : 0;
  }

  /** Oil and fire on the water. */
  film(film: OilFilm): void {
    const u = this.material.uniforms;
    u.uOil!.value = film.texture;
    u.uOily!.value = film.active ? 1 : 0;
  }

  setQuality(q: 'high' | 'low'): void {
    if (!this.grids.has(q)) {
      const grid = new THREE.Group();
      // Only the squares in view are worked out. Waves move their points by up to about 12 m.
      for (const part of tiles(makeGrid(q === 'high' ? 312 : 204), 100, 205, 12)) {
        const mesh = new THREE.Mesh(part, this.material);
        mesh.renderOrder = 1;
        grid.add(mesh);
      }
      this.grids.set(q, grid);
      this.group.add(grid);
    }
    for (const [name, grid] of this.grids) grid.visible = name === q;
  }

  /** Copies the live sea settings, so tuning changes the water you see too. */
  syncSea(sea: SeaConfig): void {
    const u = this.material.uniforms;
    sea.waves.forEach((w, i) => {
      const a = (w.angle * Math.PI) / 180;
      u.uWaveA!.value[i].set(Math.sin(a), Math.cos(a), (Math.PI * 2) / w.length, w.speed);
      u.uWaveB!.value[i].set(w.height, this.phases[i]);
    });
    u.uSea!.value.set(sea.amplitude, sea.crestSharpness, sea.shoalDepth, sea.shoalMin);
  }

  /** Copies the tide and the sea event from the core. */
  syncEvent(s: SeaState): void {
    const u = this.material.uniforms, { whirlpool: w, wave } = this.match;
    tide.value = s.level;
    u.uDam!.value.w = s.gates;
    u.uWhirl!.value.set(s.whirlX, s.whirlZ, s.whirl, w.dip);
    u.uWhirlR!.value.set(w.radius, w.core);
    u.uGiant!.value.set(s.dirX, s.dirZ, s.front, s.giant);
    u.uGiantB!.value.set(s.offset, wave.height, wave.length, wave.band);
    const want = s.marked && s.front !== 0 ? 1 : 0;
    u.uPath!.value += (want - u.uPath!.value) * 0.06;
    if (u.uPath!.value < 0.01) u.uPath!.value = 0;
  }

  zones(list: readonly { x: number; z: number; radius: number; hold: number; owner: number }[]): void {
    const u = this.material.uniforms;
    u.uCount!.value.w = Math.min(ZONES, list.length);
    for (let i = 0; i < ZONES; i++) {
      const z = list[i];
      (u.uZones!.value as THREE.Vector4[])[i]!.set(z?.x ?? 0, z?.z ?? 0, z?.radius ?? 0, z?.hold ?? 0);
      (u.uZoneOwner!.value as number[])[i] = z?.owner === 0 ? 1 : z?.owner === 1 ? -1 : 0;
    }
  }

  /** Where shells will land. `progress` runs from 0 to 1. */
  marks(list: readonly { x: number; z: number; radius: number; progress: number; own: boolean }[]): void {
    const u = this.material.uniforms.uMarks!.value as THREE.Vector4[];
    this.material.uniforms.uCount!.value.z = Math.min(MARKS, list.length);
    for (let i = 0; i < MARKS; i++) {
      const m = list[i];
      if (m) u[i]!.set(m.x, m.z, m.radius, Math.max(0.02, m.progress) * (m.own ? -1 : 1));
      else u[i]!.set(0, 0, 0, 0);
    }
  }

  /** Rings last for one frame. Call this every frame while a ring should show. */
  ring(x: number, z: number, radius: number, strength: number): void {
    if (this.ringCount < MAX_RINGS) this.rings[this.ringCount++]!.set(x, z, radius, strength);
  }

  update(time: number, foam: THREE.Texture, shadows: readonly Shadow[]): void {
    const u = this.material.uniforms;
    u.uTime!.value = time;
    u.uFoam!.value = foam;
    for (let i = 0; i < SHADOWS; i++) {
      const s = shadows[i];
      u.uShadow!.value[i].set(s?.x ?? 0, s?.z ?? 0, s?.heading ?? 0, s?.strength ?? 0);
      u.uShadowSize!.value[i] = s?.size ?? 1;
    }
    u.uCount!.value.x = Math.min(SHADOWS, shadows.length);
    u.uCount!.value.y = this.ringCount;
    for (let i = this.ringCount; i < MAX_RINGS; i++) this.rings[i]!.set(0, 0, 0, 0);
    this.ringCount = 0;
  }
}
