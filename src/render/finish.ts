import * as THREE from 'three';

const QUAD = `varying vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;
const pass = (uniforms: Record<string, THREE.IUniform>, fragmentShader: string) =>
  new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms, vertexShader: QUAD, fragmentShader });

/** Camera finish: glow around bright things, film-like contrast, vignette and grain. */
export class Finish {
  private readonly picture = new THREE.WebGLRenderTarget(4, 4, {
    type: THREE.HalfFloatType, samples: 2, depthTexture: new THREE.DepthTexture(4, 4, THREE.FloatType),
  });
  /** Two small targets for each glow size: a quarter, a sixteenth and a sixty-fourth of the pixels. */
  private readonly glows = [4, 8, 16].map((shrink) => ({
    shrink,
    a: new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }),
    b: new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }),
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
    { uPicture: { value: null }, uGlow0: { value: null }, uGlow1: { value: null }, uGlow2: { value: null }, uGlowPower: { value: 0.3 }, uTime: { value: 0 }, uRush: { value: 0 }, uUnder: { value: 0 } }, `
    varying vec2 vUv; uniform sampler2D uPicture, uGlow0, uGlow1, uGlow2; uniform float uTime, uRush, uUnder, uGlowPower;
    vec3 film(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
    void main(){
      vec2 c = vUv - .5; float r = dot(c, c);
      vec3 col = vec3(0.);
      if (uRush > .01) {
        // Edges smear outwards during a boost.
        for (int i = 0; i < 6; i++) col += texture2D(uPicture, .5 + c * (1. - float(i) * .012 * uRush * smoothstep(.02, .4, r))).rgb;
        col /= 6.;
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

  constructor(private readonly renderer: THREE.WebGLRenderer, private readonly scene: THREE.Scene, private readonly camera: THREE.Camera) {
    this.screen.frustumCulled = false;
    this.stage.add(this.screen);
  }

  resize(width: number, height: number, ratio: number, rich: boolean): void {
    const w = Math.round(width * ratio), h = Math.round(height * ratio);
    this.rich = rich;
    this.picture.setSize(w, h);
    for (const g of this.glows) for (const t of [g.a, g.b]) t.setSize(Math.max(1, Math.round(w / g.shrink)), Math.max(1, Math.round(h / g.shrink)));
  }

  private draw(material: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null): void {
    this.screen.material = material;
    this.renderer.setRenderTarget(to);
    this.renderer.render(this.stage, this.eye);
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
