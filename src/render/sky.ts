import * as THREE from 'three';

/** Measured from the sky photo, so highlights on the water line up with the sun you see. */
const AZIMUTH = (0.6084 - 0.5) * Math.PI * 2;
const direction = (elevation: number) => {
  const e = (elevation * Math.PI) / 180;
  return new THREE.Vector3(Math.cos(AZIMUTH) * Math.cos(e), Math.sin(e), Math.sin(AZIMUTH) * Math.cos(e));
};
export const SUN_IN_SKY = direction(7.2);
/** Raised for shading, because a true 7 degree sun leaves most of the bay in shadow. */
export const SUN_LIGHT = direction(24);
export const HAZE = new THREE.Color('#8c93a3');

export const skyUniforms = {
  uSky: { value: null as THREE.Texture | null },
  uSunSky: { value: SUN_IN_SKY },
};

/** Looks up the sky photo in a direction. Shared by the sky, water, haze and distant hills. */
export const SKY_GLSL = `
  uniform sampler2D uSky; uniform vec3 uSunSky;
  vec3 skyColor(vec3 d, float lod){
    d = normalize(vec3(d.x, max(d.y, .004), d.z));
    // The photo holds the top 53% of a full panorama.
    vec2 uv = vec2(atan(d.z, d.x) / 6.2831853 + .5, (asin(d.y) / 3.14159265 + .03) / .53);
    vec3 c = textureLod(uSky, uv, lod).rgb;
    float s = max(dot(d, uSunSky), 0.);
    // Darker, moodier sky, with the brightness of the real sun put back.
    c = pow(c, vec3(1.32)) * vec3(.94, .92, .97);
    c += vec3(1., .50, .18) * pow(s, 14.) * .08 + vec3(1., .62, .28) * pow(s, 260.) * .9;
    return c;
  }`;

export async function loadSky(renderer: THREE.WebGLRenderer, scene: THREE.Scene): Promise<THREE.Mesh> {
  const { HDRLoader } = await import('three/addons/loaders/HDRLoader.js');
  const [photo, light] = await Promise.all([
    new THREE.TextureLoader().loadAsync('./sky/sky.jpg').catch(() => null),
    new HDRLoader().loadAsync('./sky/light.hdr').catch(() => null),
  ]);
  if (photo) {
    photo.colorSpace = THREE.SRGBColorSpace;
    photo.wrapS = THREE.RepeatWrapping;
    photo.anisotropy = 4;
  }
  const plain = new THREE.DataTexture(new Uint8Array([120, 135, 160, 255]), 1, 1);
  plain.needsUpdate = true;
  skyUniforms.uSky.value = photo ?? plain;
  if (light) {
    light.mapping = THREE.EquirectangularReflectionMapping;
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromEquirectangular(light).texture;
    scene.environmentIntensity = 1;
    light.dispose();
    pmrem.dispose();
  } else scene.add(new THREE.HemisphereLight('#a9bbd6', '#4a4238', 1.6));

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(2600, 48, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, uniforms: skyUniforms,
      vertexShader: `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
      fragmentShader: `varying vec3 vDir; ${SKY_GLSL}
        void main(){ vec3 d = normalize(vDir); vec3 c = skyColor(d, 0.);
          c += vec3(1., .72, .38) * smoothstep(.99955, .9998, dot(d, uSunSky)) * 9.;
          // Below the horizon you only ever see it through water.
          c = mix(c, vec3(.010, .058, .068), smoothstep(-.01, -.04, d.y));
          gl_FragColor = vec4(c, 1.); }`,
    }),
  );
  dome.renderOrder = -1;
  return dome;
}

/** Far mountains, tinted by the sky behind them. */
export function makeHills(): THREE.Mesh {
  const pos: number[] = [], index: number[] = [], depth: number[] = [];
  const ridge = (from: number, to: number, distance: number, height: number, seed: number, fade: number) => {
    const n = 150, start = pos.length / 3;
    for (let i = 0; i <= n; i++) {
      const t = i / n, a = from + (to - from) * t;
      const rough = Math.sin(t * 9 + seed) * 0.35 + Math.sin(t * 23 + seed * 2) * 0.2 + Math.abs(Math.sin(t * 47 + seed * 3)) * 0.14 + Math.sin(t * 121 + seed) * 0.045;
      const h = Math.max(0, 0.55 + rough) * height * Math.sin(Math.PI * t) ** 0.6;
      const x = Math.cos(a) * distance, z = Math.sin(a) * distance;
      pos.push(x, -12, z, x, h, z);
      depth.push(fade, fade);
      if (i < n) { const o = start + i * 2; index.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); }
    }
  };
  ridge(1.5, 3.3, 1500, 170, 1, 0.8);
  ridge(1.9, 2.9, 1100, 90, 4, 0.62);
  ridge(3.9, 5.6, 1600, 210, 2.3, 0.82);
  ridge(4.4, 5.2, 1150, 100, 7, 0.65);
  ridge(-0.9, 0.05, 1550, 130, 5.1, 0.84);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aFade', new THREE.Float32BufferAttribute(depth, 1));
  g.setIndex(index);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: skyUniforms,
    vertexShader: `attribute float aFade; varying float vFade; varying vec3 vP; void main(){ vFade = aFade; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `varying float vFade; varying vec3 vP; ${SKY_GLSL}
      void main(){ vec3 sky = skyColor(vec3(normalize(vP.xz), .03).xzy, 5.);
        float low = 1. - smoothstep(0., 60., vP.y);
        gl_FragColor = vec4(mix(vec3(.030, .040, .060), sky, clamp(vFade + low * .14, 0., 1.)), 1.); }`,
  }));
  m.frustumCulled = false;
  return m;
}
