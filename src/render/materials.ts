import * as THREE from 'three';

const loader = new THREE.TextureLoader();
const cache = new Map<string, THREE.Texture>();

export function texture(name: string, color: boolean): THREE.Texture {
  const old = cache.get(name);
  if (old) return old;
  const t = loader.load(`./textures/${name}.webp`, undefined, undefined, () => console.warn(`Missing texture ${name}`));
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  cache.set(name, t);
  return t;
}

const GRIME = `
float gh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float gn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(gh(i), gh(i + vec2(1., 0.)), f.x), mix(gh(i + vec2(0., 1.)), gh(i + vec2(1., 1.)), f.x), f.y); }
vec3 weather(vec3 c, vec3 p, float k){
  float along = p.x + p.z * 1.37;
  // Long thin runs of rust, wide patches of it, and paint bleached by salt.
  float runs = smoothstep(.52, .86, gn(vec2(along * 1.9, p.y * .13)) * .62 + gn(vec2(along * 5.3, p.y * .3 + 9.)) * .38);
  float patches = smoothstep(.56, .80, gn(vec2(along * .33, p.y * .5)) * .6 + gn(vec2(along * 1.4, p.y * 1.3)) * .4);
  float faded = gn(vec2(along * .16, p.y * .22 + 4.));
  c *= .72 + .42 * faded;
  c = mix(c, vec3(.105, .043, .020), clamp(runs * .75 + patches * .6, 0., .85) * k);
  return c;
}`;

/** Level of the water, shared by everything that looks wet or drowned. */
export const tide = { value: 0 };

/** Hides things under water by how much water you look through. Needs a world position. */
export const underwater = (position: string) => `#include <fog_fragment>
  // Starts below the wave troughs, so nothing above the water gets fogged.
  float sunk = uTide - 1.3 - ${position}.y;
  if (sunk > 0.) {
    float seen = length(${position} - cameraPosition) * sunk / max(cameraPosition.y - ${position}.y, .1);
    gl_FragColor.rgb = mix(vec3(.010, .058, .068), gl_FragColor.rgb, exp(-seen * .16));
  }`;

/** Where the player's boat is. Set every frame. */
export const focus = { value: new THREE.Vector3() };

/**
 * For everything fixed in the bay. It looks wet near the waterline, and dissolves
 * where it would block the view of the player's boat. Grime adds rust runs and faded paint.
 */
export function outdoor<T extends THREE.MeshStandardMaterial>(m: T, height = 1.4, grime = 0): T {
  m.onBeforeCompile = (s) => {
    s.uniforms.uFocus = focus;
    s.uniforms.uTide = tide;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vOut;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 outP = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
          outP = instanceMatrix * outP;
        #endif
        vOut = (modelMatrix * outP).xyz;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vOut; uniform vec3 uFocus; uniform float uTide;\n' + GRIME + '')
      .replace('#include <map_fragment>', `
        vec3 sight = uFocus - cameraPosition;
        float along = dot(vOut - cameraPosition, sight) / dot(sight, sight);
        if (along < .93) {
          float clear = smoothstep(2.2, 4.6, length(vOut - cameraPosition - sight * max(along, 0.)));
          if (clear < .999 && clear <= fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715))))) discard;
        }
        #include <map_fragment>
        ${grime > 0 ? `diffuseColor.rgb = weather(diffuseColor.rgb, vOut, ${grime.toFixed(2)});` : ''}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        float wet = 1. - smoothstep(${(height * 0.35).toFixed(2)}, ${height.toFixed(2)}, vOut.y);
        diffuseColor.rgb *= mix(1., .42, wet);
        roughnessFactor = mix(roughnessFactor, .42, wet * .8);`)
      .replace('#include <fog_fragment>', underwater('vOut'));
  };
  m.customProgramCacheKey = () => `outdoor${height}-${grime}`;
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
