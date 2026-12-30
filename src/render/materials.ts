import * as THREE from 'three';
import { detail } from './detail';

/** Weather and the colour of the light. sky.ts fills these in, and everything outdoors reads them. */
export const mood = {
  /** 0 by day, 1 in a night storm. */
  uNight: { value: 0 },
  /** Lightning: its direction, and how bright it is right now. */
  uFlash: { value: new THREE.Vector4(1, 0, 0, 0) },
  /** Tints the sky photo. The last value is how much. */
  uTint: { value: new THREE.Vector4(1, 1, 1, 0) },
  /** Distance in metres at which haze takes over. */
  uHaze: { value: 900 },
};

const loader = new THREE.TextureLoader();
const cache = new Map<string, THREE.Texture>();

export function texture(name: string, color: boolean): THREE.Texture {
  const old = cache.get(name);
  if (old) return old;
  const t = loader.load(`./textures/${name}.webp`, undefined, undefined, () => console.warn(`Missing texture ${name}`));
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = detail.slant;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  cache.set(name, t);
  return t;
}

const CELLS = 64;
function makeNoise(): THREE.DataTexture {
  const data = new Uint8Array(CELLS * CELLS);
  for (let i = 0; i < data.length; i++) { const s = Math.sin((i % CELLS) * 127.1 + Math.floor(i / CELLS) * 311.7) * 43758.5453; data[i] = (s - Math.floor(s)) * 255; }
  const t = new THREE.DataTexture(data, CELLS, CELLS, THREE.RedFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
}
/** Give this to a material as `uNoise` when its shader uses NOISE_GLSL. */
export const noiseMap = { value: makeNoise() };
/** Soft random patches, one per unit. One look into a small texture instead of four rounds of maths, which phones feel in smoke and on the ground. */
export const NOISE_GLSL = `uniform sampler2D uNoise;
float gn(vec2 p){ vec2 i = floor(p), f = p - i; return textureLod(uNoise, (i + f * f * (3. - 2. * f) + .5) / ${CELLS}., 0.).r; }
`;

const GRIME = `${NOISE_GLSL}vec3 weather(vec3 c, vec3 p, float k){
  float along = p.x + p.z * 1.37;
  // Long thin runs of rust, wide patches of it, and paint bleached by salt.
  float runs = smoothstep(.52, .86, gn(vec2(along * 1.9, p.y * .13)) * .62 + gn(vec2(along * 5.3, p.y * .3 + 9.)) * .38);
  float patches = smoothstep(.56, .80, gn(vec2(along * .33, p.y * .5)) * .6 + gn(vec2(along * 1.4, p.y * 1.3)) * .4);
  float faded = gn(vec2(along * .16, p.y * .22 + 4.));
  c *= .72 + .42 * faded;
  c = mix(c, vec3(.105, .043, .020), clamp(runs * .75 + patches * .6, 0., .85) * k);
  return c;
}`;

/** Snow on top of things, and the look of old ice. */
const FACE = `vec3 face = normalize(cross(dFdx(vOut), dFdy(vOut))); face *= sign(dot(face, cameraPosition - vOut));`;
const COVER = {
  plain: '',
  snow: `${FACE}
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.72, .78, .85), smoothstep(.40, .72, face.y + (gn(vOut.xz * .9) - .5) * .5) * smoothstep(.6, 1.6, vOut.y));`,
  ice: `${FACE}
    float side = vOut.x + vOut.z * 1.37;
    float bands = gn(vec2(side * .10, vOut.y * 1.5)) * .55 + gn(vec2(side * .9, vOut.y * .35 + 7.)) * .45;
    float veins = smoothstep(.10, .0, abs(gn(vec2(side * .22, vOut.y * .5 + 3.)) - .5));
    vec3 old = mix(vec3(.13, .29, .37), vec3(.46, .60, .67), smoothstep(.22, .78, bands)) * (.82 + .36 * gn(vec2(side * 3.1, vOut.y * 2.7)));
    old = mix(old, vec3(.07, .25, .36), veins * .5);
    float fresh = gn(vOut.xz * .28) * .6 + gn(vOut.xz * 1.3) * .4;
    diffuseColor.rgb = mix(old, vec3(.70, .75, .80) * (.74 + .34 * fresh + .08 * gn(vOut.xz * 6.)), smoothstep(.42, .80, face.y + (fresh - .5) * .35));`,
};

/** Level of the water, shared by everything that looks wet or drowned. */
export const tide = { value: 0 };

/** South of this line, what lies below the level of the water is under water. Behind the dam it is not. */
export const dry = { value: 1e6 };

/** Hides things under water by how much water you look through. Needs a world position, uTide, uDry and uNight. */
export const underwater = (position: string) => `#include <fog_fragment>
  // Starts below the wave troughs, so nothing above the water gets fogged.
  float sunk = uTide - 1.3 - ${position}.y;
  if (sunk > 0. && ${position}.z < uDry) {
    float seen = length(${position} - cameraPosition) * sunk / max(cameraPosition.y - ${position}.y, .1);
    gl_FragColor.rgb = mix(vec3(.010, .058, .068) * (1. - uNight * .85), gl_FragColor.rgb, exp(-seen * .16));
  }`;

/** Where the player's boat is. Set every frame. */
export const focus = { value: new THREE.Vector3() };

/**
 * For everything fixed in the bay. It looks wet near the waterline, and dissolves
 * where it would block the view of the player's boat. Grime adds rust runs and faded paint.
 * With a height of 0 it never looks wet, for things that float up and down.
 */
export function outdoor<T extends THREE.MeshStandardMaterial>(m: T, height = 1.4, grime = 0, look: 'plain' | 'snow' | 'ice' = 'plain'): T {
  m.onBeforeCompile = (s) => {
    s.uniforms.uFocus = focus;
    s.uniforms.uTide = tide;
    s.uniforms.uDry = dry;
    s.uniforms.uNight = mood.uNight;
    s.uniforms.uNoise = noiseMap;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vOut;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 outP = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
          outP = instanceMatrix * outP;
        #endif
        vOut = (modelMatrix * outP).xyz;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vOut; uniform vec3 uFocus; uniform float uTide, uNight, uDry;\n' + GRIME)
      .replace('#include <map_fragment>', `
        vec3 sight = uFocus - cameraPosition;
        float along = dot(vOut - cameraPosition, sight) / dot(sight, sight);
        if (along < .93) {
          float clear = smoothstep(2.2, 4.6, length(vOut - cameraPosition - sight * max(along, 0.)));
          if (clear < .999 && clear <= fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715))))) discard;
        }
        #include <map_fragment>
        ${grime > 0 ? `diffuseColor.rgb = weather(diffuseColor.rgb, vOut, ${grime.toFixed(2)});` : ''}
        ${COVER[look]}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        float wet = ${height ? `1. - smoothstep(${(height * 0.35).toFixed(2)}, ${height.toFixed(2)}, vOut.y)` : '0.'};
        diffuseColor.rgb *= mix(1., .42, wet);
        roughnessFactor = mix(roughnessFactor, .42, wet * .8);`)
      .replace('#include <fog_fragment>', underwater('vOut'));
  };
  m.customProgramCacheKey = () => `outdoor${height}-${grime}-${look}`;
  return m;
}

/** A material from one of the scanned texture sets. */
export function scanned(name: string, options: THREE.MeshStandardMaterialParameters = {}): THREE.MeshStandardMaterial {
  const arm = texture(`${name}_arm`, false);
  const grime = name === 'painted_steel' ? 1 : name === 'container_side' ? 0.75 : 0.18;
  return outdoor(new THREE.MeshStandardMaterial({
    map: texture(`${name}_diff`, true), normalMap: texture(`${name}_nor`, false),
    roughnessMap: arm, metalnessMap: arm, metalness: 1, roughness: 1, ...options,
  }), 1.4, grime);
}

export const glow = (color: string, power: number) =>
  new THREE.MeshStandardMaterial({ color: '#000000', emissive: color, emissiveIntensity: power, roughness: 1 });
