import * as THREE from 'three';

const MOST = 256;

/** The colour of the foam behind boats with a coloured wake. It costs nothing while no boat has one. */
export class WakeTint {
  private targets: [THREE.WebGLRenderTarget, THREE.WebGLRenderTarget] | null = null;
  private readonly camera = new THREE.Camera();
  private readonly fadeScene = new THREE.Scene();
  private readonly stampScene = new THREE.Scene();
  private readonly fade: THREE.ShaderMaterial;
  private readonly places = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4);
  private readonly colors = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 3), 3);
  private readonly geometry = new THREE.InstancedBufferGeometry();
  private count = 0;
  /** Seconds until the last coloured foam is gone. */
  private left = 0;

  constructor(private readonly half: number, private readonly size: number) {
    this.fade = new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false,
      uniforms: { uPrev: { value: null }, uKeep: { value: 1 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: 'varying vec2 vUv; uniform sampler2D uPrev; uniform float uKeep; void main(){ gl_FragColor = texture2D(uPrev, vUv) * uKeep; }',
    });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.fade);
    screen.frustumCulled = false;
    this.fadeScene.add(screen);
    this.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
    this.geometry.setIndex([0, 1, 2, 0, 2, 3]);
    this.geometry.setAttribute('aPlace', this.places.setUsage(THREE.DynamicDrawUsage));
    this.geometry.setAttribute('aColor', this.colors.setUsage(THREE.DynamicDrawUsage));
    const mesh = new THREE.Mesh(this.geometry, new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      uniforms: { uHalf: { value: this.half } },
      vertexShader: 'attribute vec4 aPlace; attribute vec3 aColor; uniform float uHalf; varying vec2 vP; varying vec3 vC; varying float vS; void main(){ vP = position.xy; vC = aColor; vS = aPlace.w; gl_Position = vec4((aPlace.xy + position.xy * aPlace.z) / uHalf, 0., 1.); }',
      fragmentShader: 'varying vec2 vP; varying vec3 vC; varying float vS; void main(){ float a = vS * smoothstep(1., .3, length(vP)); gl_FragColor = vec4(vC * a, a); }',
    }));
    mesh.frustumCulled = false;
    this.stampScene.add(mesh);
  }

  get active(): boolean { return this.left > 0; }
  get texture(): THREE.Texture | null { return this.targets?.[0].texture ?? null; }

  stamp(x: number, z: number, radius: number, strength: number, color: THREE.Color): void {
    if (this.count >= MOST) return;
    this.places.setXYZW(this.count, x, z, radius, strength);
    this.colors.setXYZ(this.count++, color.r, color.g, color.b);
    this.left = 12;
  }

  update(renderer: THREE.WebGLRenderer, dt: number): void {
    if (this.left <= 0) return;
    this.left -= dt;
    this.targets ??= [0, 1].map(() => new THREE.WebGLRenderTarget(this.size, this.size, { type: THREE.HalfFloatType, depthBuffer: false })) as [THREE.WebGLRenderTarget, THREE.WebGLRenderTarget];
    const [from, to] = this.targets, { autoClear } = renderer;
    this.fade.uniforms.uPrev!.value = from.texture;
    this.fade.uniforms.uKeep!.value = this.left > 0 ? Math.exp(-dt * 0.42) : 0;
    renderer.autoClear = false;
    renderer.setRenderTarget(to);
    renderer.render(this.fadeScene, this.camera);
    if (this.count) {
      this.places.needsUpdate = this.colors.needsUpdate = true;
      this.geometry.instanceCount = this.count;
      renderer.render(this.stampScene, this.camera);
    }
    renderer.setRenderTarget(null);
    renderer.autoClear = autoClear;
    this.count = 0;
    this.targets = [to, from];
  }
}
