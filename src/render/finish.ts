import * as THREE from 'three';
import { clamp } from '../core/math';

const QUAD = `varying vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;
const pass = (uniforms: Record<string, THREE.IUniform>, fragmentShader: string) =>
  new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms, vertexShader: QUAD, fragmentShader });

/** Bright colours without transparency, in half the memory of half floats. Phones wait for memory more than for anything else. */
const LIGHT = { format: THREE.RGBFormat, type: THREE.UnsignedInt101111Type } as const;

/** Camera finish: glow around bright things, film-like contrast, vignette and grain. */
export class Finish {
  private readonly picture: THREE.WebGLRenderTarget;
  /** Two small targets for each glow size: a quarter, a sixteenth and a sixty-fourth of the pixels. */
  private readonly glows = [4, 8, 16].map((shrink) => ({
    shrink,
    a: new THREE.WebGLRenderTarget(4, 4, { ...LIGHT, depthBuffer: false }),
    b: new THREE.WebGLRenderTarget(4, 4, { ...LIGHT, depthBuffer: false }),
  }));
  private readonly screen = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  private readonly stage = new THREE.Scene();
  private readonly eye = new THREE.Camera();
  private rich = true;

  private readonly bright = pass({ uFrom: { value: null }, uTexel: { value: new THREE.Vector2() }, uCut: { value: 1.1 } }, `
    varying vec2 vUv; uniform sampler2D uFrom; uniform vec2 uTexel; uniform float uCut;
    vec3 pick(vec2 o){ vec3 c = min(texture2D(uFrom, vUv + o * uTexel).rgb, vec3(24.)); float l = max(c.r, max(c.g, c.b)); return c * max(l - uCut, 0.) / max(l, .001); }
    void main(){ gl_FragColor = vec4((pick(vec2(-1., -1.)) + pick(vec2(1., -1.)) + pick(vec2(-1., 1.)) + pick(vec2(1., 1.))) * .25, 1.); }`);
  private readonly blur = pass({ uFrom: { value: null }, uStep: { value: new THREE.Vector2() } }, `
    varying vec2 vUv; uniform sampler2D uFrom; uniform vec2 uStep;
    void main(){
      vec3 c = texture2D(uFrom, vUv).rgb * .227;
      c += (texture2D(uFrom, vUv + uStep * 1.385).rgb + texture2D(uFrom, vUv - uStep * 1.385).rgb) * .316;
      c += (texture2D(uFrom, vUv + uStep * 3.231).rgb + texture2D(uFrom, vUv - uStep * 3.231).rgb) * .0703;
      gl_FragColor = vec4(c, 1.);
    }`);
  private readonly grade = pass(
    { uPicture: { value: null }, uGlow0: { value: null }, uGlow1: { value: null }, uGlow2: { value: null }, uGlowPower: { value: 0.3 }, uTime: { value: 0 }, uRush: { value: 0 }, uSharpAt: { value: new THREE.Vector2(0.5, 0.5) }, uUnder: { value: 0 }, uTexel: { value: new THREE.Vector2() }, uSharp: { value: 0 } }, `
    varying vec2 vUv; uniform sampler2D uPicture, uGlow0, uGlow1, uGlow2; uniform float uTime, uRush, uUnder, uGlowPower, uSharp; uniform vec2 uTexel, uSharpAt;
    vec3 soft(vec2 uv){ vec3 c = texture2D(uPicture, uv).rgb; return c / (1. + max(c.r, max(c.g, c.b))); }
    vec3 film(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
    void main(){
      vec2 c = vUv - .5; float r = dot(c, c);
      vec3 col = vec3(0.);
      if (uRush > .01) {
        // Motion blur during a boost: the picture streaks away from the boat, which stays sharp itself. A different start in every pixel turns the copies into one smooth streak.
        vec2 from = vUv - uSharpAt; float streak = smoothstep(.20, .95, length(from * vec2(uTexel.y / uTexel.x, 1.))) * uRush;
        if (streak > .01) {
          float start = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
          for (int i = 0; i < 8; i++) col += texture2D(uPicture, vUv - from * (.125 * streak * (float(i) + start) / 8.)).rgb;
          col /= 8.;
        } else col = texture2D(uPicture, vUv).rgb;
      } else if (uSharp > 0.) {
        #ifdef SMOOTH_EDGES
          // Finds stair steps from the four corners, and blurs along the edge, never across it. After FXAA by Timothy Lottes.
          vec3 a = soft(vUv + uTexel * vec2(-.5, -.5)), b = soft(vUv + uTexel * vec2(.5, -.5)), d = soft(vUv + uTexel * vec2(-.5, .5)), f = soft(vUv + uTexel * vec2(.5, .5)), o = soft(vUv);
          const vec3 L = vec3(.3, .59, .11);
          float la = dot(a, L), lb = dot(b, L), ld = dot(d, L), lf = dot(f, L), lo = dot(o, L), dark = min(lo, min(min(la, lb), min(ld, lf))), pale = max(lo, max(max(la, lb), max(ld, lf)));
          if (pale - dark > max(.02, pale * .12)) {
            vec2 way = vec2(ld + lf - la - lb, la + ld - lb - lf);
            way = clamp(way / (min(abs(way.x), abs(way.y)) + max((la + lb + ld + lf) * .03, .004)), -6., 6.) * uTexel;
            vec3 close = (soft(vUv - way * .1667) + soft(vUv + way * .1667)) * .5, wide = close * .5 + (soft(vUv - way * .5) + soft(vUv + way * .5)) * .25;
            float lw = dot(wide, L);
            col = lw < dark || lw > pale ? close : wide;
          } else col = clamp(o + (o * 4. - a - b - d - f) * uSharp, min(o, min(min(a, b), min(d, f))), max(o, max(max(a, b), max(d, f))));
          col /= max(1. - max(col.r, max(col.g, col.b)), .02);
        #else
        // Brings back the edges that get soft when a smaller picture fills the screen. It never goes past the colours around it, so no halos.
        vec3 m = soft(vUv), n = soft(vUv + vec2(0., uTexel.y)), s = soft(vUv - vec2(0., uTexel.y)), e = soft(vUv + vec2(uTexel.x, 0.)), w = soft(vUv - vec2(uTexel.x, 0.));
        vec3 low = min(m, min(min(n, s), min(e, w))), high = max(m, max(max(n, s), max(e, w)));
        col = clamp(m + (m * 4. - n - s - e - w) * uSharp, low, high);
        col /= max(1. - max(col.r, max(col.g, col.b)), .02);
        #endif
      } else col = texture2D(uPicture, vUv).rgb;
      if (uGlowPower > 0.) col += (texture2D(uGlow0, vUv).rgb * .4 + texture2D(uGlow1, vUv).rgb * .35 + texture2D(uGlow2, vUv).rgb * .35) * uGlowPower;
      col = mix(col, col * vec3(.34, .62, .80) + vec3(0., .006, .012), uUnder * smoothstep(-.12, .36, r));
      col *= 1. - smoothstep(.12, .62, r) * (.42 + uUnder * .4);
      col = film(col * 1.12);
      // Cool shadows, warm highlights
      float l = dot(col, vec3(.3, .59, .11));
      col = mix(col, col * vec3(.92, .98, 1.10), (1. - l) * .55);
      col = mix(vec3(l), col, 1.06);
      col = pow(col, vec3(1. / 2.2));
      col += (fract(sin(dot(vUv * 917. + fract(uTime) * 13., vec2(12.9898, 78.233))) * 43758.5453) - .5) * .018;
      gl_FragColor = vec4(col, 1.);
    }`);

  constructor(private readonly renderer: THREE.WebGLRenderer, private readonly scene: THREE.Scene, private readonly camera: THREE.Camera, phone: boolean) {
    // Phones have to copy every sample through slow memory, so they smooth edges in the last step instead.
    this.picture = new THREE.WebGLRenderTarget(4, 4, { ...LIGHT, samples: phone ? 0 : 2 });
    this.grade.defines = phone ? { SMOOTH_EDGES: 1 } : {};
    this.screen.frustumCulled = false;
    this.stage.add(this.screen);
  }

  resize(width: number, height: number, ratio: number, rich: boolean, sharp: number): void {
    const w = Math.round(width * ratio), h = Math.round(height * ratio);
    this.rich = rich;
    this.grade.uniforms.uTexel!.value.set(1 / w, 1 / h);
    this.grade.uniforms.uSharp!.value = sharp;
    this.picture.setSize(w, h);
    for (const g of this.glows) for (const t of [g.a, g.b]) t.setSize(Math.max(1, Math.round(w / g.shrink)), Math.max(1, Math.round(h / g.shrink)));
  }

  get drawn(): string {
    return `${this.picture.width}×${this.picture.height}`;
  }

  private draw(material: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null): void {
    this.screen.material = material;
    this.renderer.setRenderTarget(to);
    this.renderer.render(this.stage, this.eye);
  }

  /** During a boost everything blurs away from this place on the screen, 0 to 1 from the lower left. */
  sharpAt(x: number, y: number): void {
    (this.grade.uniforms.uSharpAt!.value as THREE.Vector2).set(clamp(x, 0.2, 0.8), clamp(y, 0.2, 0.8));
  }

  render(time: number, dt: number, rush: number, under: number): void {
    this.renderer.setRenderTarget(this.picture);
    this.renderer.render(this.scene, this.camera);

    if (this.rich) {
      let from = this.picture;
      for (const { a, b } of this.glows) {
        // Only the first step cuts away dark areas. The others just shrink the picture.
        this.bright.uniforms.uCut!.value = from === this.picture ? 1.1 : 0;
        this.bright.uniforms.uFrom!.value = from.texture;
        this.bright.uniforms.uTexel!.value.set(1 / from.width, 1 / from.height);
        this.draw(this.bright, a);
        this.blur.uniforms.uFrom!.value = a.texture;
        this.blur.uniforms.uStep!.value.set(1 / a.width, 0);
        this.draw(this.blur, b);
        this.blur.uniforms.uFrom!.value = b.texture;
        this.blur.uniforms.uStep!.value.set(0, 1 / a.height);
        this.draw(this.blur, a);
        from = a;
      }
    }
    const u = this.grade.uniforms;
    u.uPicture!.value = this.picture.texture;
    this.glows.forEach((g, i) => (u[`uGlow${i}`]!.value = g.a.texture));
    u.uGlowPower!.value = this.rich ? 0.32 : 0;
    u.uTime!.value = time;
    u.uRush!.value += (rush - u.uRush!.value) * (1 - Math.exp(-6 * dt));
    u.uUnder!.value += (under - u.uUnder!.value) * (1 - Math.exp(-7 * dt));
    this.draw(this.grade, null);
  }
}
