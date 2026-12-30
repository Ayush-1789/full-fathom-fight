import * as THREE from 'three';

const MAX_STAMPS = 2048;

/**
 * A top-down picture of the foam on the water. Boats stamp into it, it spreads
 * and fades, and the water shader reads it. Row 0 of the texture is -z.
 */
export class FoamField {
  private targets: [THREE.WebGLRenderTarget, THREE.WebGLRenderTarget];
  private readonly camera = new THREE.Camera();
  private readonly fadeScene = new THREE.Scene();
  private readonly stampScene = new THREE.Scene();
  private readonly fade: THREE.ShaderMaterial;
  private readonly stamps: THREE.InstancedBufferAttribute;
  private readonly stampGeometry = new THREE.InstancedBufferGeometry();
  private count = 0;
  /** Time that the picture is behind. */
  private late = 0;

  /** `every` is the shortest time between two pictures. Foam changes too slowly to need each frame. */
  constructor(readonly half: number, size: number, private readonly every = 0) {
    const make = () =>
      new THREE.WebGLRenderTarget(size, size, {
        type: THREE.HalfFloatType,
        format: THREE.RedFormat,
        depthBuffer: false,
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
      });
    this.targets = [make(), make()];

    this.fade = new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: { uPrev: { value: null }, uDt: { value: 0 }, uTexel: { value: 1 / size } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`,
      fragmentShader: `
        varying vec2 vUv; uniform sampler2D uPrev; uniform float uDt, uTexel;
        void main(){
          float c = texture2D(uPrev, vUv).r;
          float n = texture2D(uPrev, vUv + vec2(uTexel, 0.)).r + texture2D(uPrev, vUv - vec2(uTexel, 0.)).r
                  + texture2D(uPrev, vUv + vec2(0., uTexel)).r + texture2D(uPrev, vUv - vec2(0., uTexel)).r;
          float v = mix(c, n * .25, clamp(uDt * 5., 0., .8));
          v = v * exp(-uDt * .55) - uDt * .04;
          gl_FragColor = vec4(clamp(v, 0., 1.3), 0., 0., 1.);
        }`,
    });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.fade);
    screen.frustumCulled = false;
    this.fadeScene.add(screen);

    this.stamps = new THREE.InstancedBufferAttribute(new Float32Array(MAX_STAMPS * 4), 4);
    this.stamps.setUsage(THREE.DynamicDrawUsage);
    this.stampGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    this.stampGeometry.setIndex([0, 1, 2, 0, 2, 3]);
    this.stampGeometry.setAttribute('aStamp', this.stamps);
    const stampMesh = new THREE.Mesh(
      this.stampGeometry,
      new THREE.ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        transparent: true,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneFactor,
        side: THREE.DoubleSide,
        uniforms: { uHalf: { value: half } },
        vertexShader: `attribute vec4 aStamp; uniform float uHalf; varying vec2 vP; varying float vS;
          void main(){ vP = position.xy; vS = aStamp.w; gl_Position = vec4((aStamp.xy + position.xy * aStamp.z) / uHalf, 0., 1.); }`,
        fragmentShader: `varying vec2 vP; varying float vS;
          void main(){ float d = length(vP); gl_FragColor = vec4(vS * smoothstep(1., .25, d), 0., 0., 0.); }`,
      }),
    );
    stampMesh.frustumCulled = false;
    this.stampScene.add(stampMesh);
  }

  get texture(): THREE.Texture {
    return this.targets[0].texture;
  }

  stamp(x: number, z: number, radius: number, strength: number): void {
    if (this.count >= MAX_STAMPS) return;
    this.stamps.setXYZW(this.count++, x, z, radius, strength);
  }

  update(renderer: THREE.WebGLRenderer, dt: number): void {
    this.late += dt;
    if (this.late < this.every) return;
    dt = this.late;
    this.late = 0;
    const [from, to] = this.targets;
    this.fade.uniforms.uPrev!.value = from.texture;
    this.fade.uniforms.uDt!.value = dt;
    const autoClear = renderer.autoClear;
    renderer.autoClear = false;
    renderer.setRenderTarget(to);
    renderer.render(this.fadeScene, this.camera);
    if (this.count) {
      this.stamps.needsUpdate = true;
      this.stampGeometry.instanceCount = this.count;
      renderer.render(this.stampScene, this.camera);
    }
    renderer.setRenderTarget(null);
    renderer.autoClear = autoClear;
    this.count = 0;
    this.targets = [to, from];
  }
}
