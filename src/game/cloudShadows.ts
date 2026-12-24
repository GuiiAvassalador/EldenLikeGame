import * as THREE from 'three';

let sharedCloudTex: THREE.DataTexture | null = null;

function grad2D(ix: number, iy: number, px: number, py: number, seedOffset: number): [number, number] {
  const wx = ((ix % px) + px) % px;
  const wy = ((iy % py) + py) % py;
  const h = Math.sin(wx * 127.1 + wy * 311.7 + seedOffset) * 43758.5453123;
  const ang = (h - Math.floor(h)) * Math.PI * 2;
  return [Math.cos(ang), Math.sin(ang)];
}

function fade(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

/**
 * Tileable 2D Perlin gradient noise supporting anisotropic periodic repeats (periodX, periodY)
 * so sheared/elongated cloud shapes tile seamlessly with zero visible seams.
 */
function tileablePerlinNoise(
  u: number,
  v: number,
  periodX: number,
  periodY: number,
  seedOffset = 19.3
): number {
  const x = u * periodX;
  const y = v * periodY;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const sx = fade(fx);
  const sy = fade(fy);

  const g00 = grad2D(x0, y0, periodX, periodY, seedOffset);
  const g10 = grad2D(x0 + 1, y0, periodX, periodY, seedOffset);
  const g01 = grad2D(x0, y0 + 1, periodX, periodY, seedOffset);
  const g11 = grad2D(x0 + 1, y0 + 1, periodX, periodY, seedOffset);

  const n00 = g00[0] * fx + g00[1] * fy;
  const n10 = g10[0] * (fx - 1) + g10[1] * fy;
  const n01 = g01[0] * fx + g01[1] * (fy - 1);
  const n11 = g11[0] * (fx - 1) + g11[1] * (fy - 1);

  const nx0 = n00 + (n10 - n00) * sx;
  const nx1 = n01 + (n11 - n01) * sx;
  return nx0 + (nx1 - nx0) * sy;
}

/**
 * Cohesive low-frequency fBm:
 * - 3 broad primary octaves for huge cloud banks & wide sunlit clearings
 * - 1 gentle contour octave (only 5% weight) for organic irregular silhouettes without interior pinholes
 */
function cohesiveCloudFbm(u: number, v: number, seedBase: number): number {
  // Low-frequency domain warping so cloud banks curve organically instead of forming circles/grids
  const warpX = tileablePerlinNoise(u + 0.19, v + 0.41, 2, 2, seedBase + 11.7) * 0.16;
  const warpY = tileablePerlinNoise(u + 0.63, v + 0.13, 2, 2, seedBase + 29.1) * 0.16;
  const wu = u + warpX;
  const wv = v + warpY;

  // Unimodular integer-periodic sheared coordinates for elongated wind-blown cloud banks
  const o1 = tileablePerlinNoise(wu + wv, wv, 2, 3, seedBase + 3.1);
  const o2 = tileablePerlinNoise(wu + 0.27, wv - wu + 0.53, 3, 2, seedBase + 47.9);
  const o3 = tileablePerlinNoise(wu + 0.14, wv + 0.31, 4, 4, seedBase + 83.3);
  const edge = tileablePerlinNoise(wu + 0.41, wv + 0.17, 7, 7, seedBase + 131.7);

  // Broad cohesive field: wide sunlit clearings (<0.45) + continuous uniform interiors (>0.72)
  const raw = o1 * 0.52 + o2 * 0.27 + o3 * 0.155 + edge * 0.055;
  return Math.max(0, Math.min(1, 0.505 + raw * 3.1));
}

/**
 * Generates a seamless 512x512 low-frequency organic cloud field texture (`R` & `G` continuous fBm layers).
 * Thresholding (`smoothstep(0.45, 0.72, ...)`) happens in GLSL after combining the drifting layers
 * so cloud interiors stay 100% solid and uniform while borders fade into a soft natural penumbra.
 */
export function getCloudShadowTexture(maxAnisotropy = 8): THREE.DataTexture {
  if (sharedCloudTex) return sharedCloudTex;

  const size = 512;
  const bytes = new Uint8Array(size * size * 4);

  for (let py = 0; py < size; py++) {
    const v = py / size;
    for (let px = 0; px < size; px++) {
      const u = px / size;

      const bankA = cohesiveCloudFbm(u, v, 17.3);
      const bankB = cohesiveCloudFbm(u + 0.37, v + 0.61, 91.7);

      const rByte = Math.round(bankA * 255);
      const gByte = Math.round(bankB * 255);

      const o = (py * size + px) * 4;
      bytes[o] = rByte;
      bytes[o + 1] = gByte;
      bytes[o + 2] = rByte;
      bytes[o + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(bytes, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = Math.min(4, maxAnisotropy);
  tex.needsUpdate = true;
  sharedCloudTex = tex;
  return tex;
}

export const cloudShadowUniforms = {
  uCloudTex: { value: null as THREE.Texture | null },
  uCloudTime: { value: 0 },
  uCloudStrength: { value: 1.0 },
};

export function ensureCloudShadowUniforms(maxAnisotropy = 8): void {
  if (!cloudShadowUniforms.uCloudTex.value) {
    cloudShadowUniforms.uCloudTex.value = getCloudShadowTexture(maxAnisotropy);
  }
}

export function updateCloudShadowUniforms(elapsedTime: number, strength: number): void {
  cloudShadowUniforms.uCloudTime.value = elapsedTime;
  cloudShadowUniforms.uCloudStrength.value = strength;
}

export const CLOUD_SHADOW_VERT_DECL = `varying vec2 vCloudWorldXZ;\n`;

export const CLOUD_SHADOW_VERT_PROJ = `
vec4 cloudWorldPos = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
  cloudWorldPos = instanceMatrix * cloudWorldPos;
#endif
cloudWorldPos = modelMatrix * cloudWorldPos;
vCloudWorldXZ = cloudWorldPos.xz;
`;

export const CLOUD_SHADOW_FRAG_DECL = `
uniform sampler2D uCloudTex;
uniform float uCloudTime;
uniform float uCloudStrength;
varying vec2 vCloudWorldXZ;
`;

export function buildCloudShadowFragmentSnippet(strengthScale = 1.0): string {
  return `
float cloudLayerA = texture2D(uCloudTex, vCloudWorldXZ * 0.0092 - vec2(uCloudTime * 0.0155, uCloudTime * 0.0095)).r;
float cloudLayerB = texture2D(uCloudTex, vCloudWorldXZ * 0.0072 - vec2(uCloudTime * 0.0121, uCloudTime * 0.0074) + vec2(0.28, 0.54)).g;
float cloudField = cloudLayerA * 0.72 + cloudLayerB * 0.28;
float worldCloudMask = smoothstep(0.45, 0.72, cloudField) * uCloudStrength * ${strengthScale.toFixed(2)};
vec3 cloudShadeRgb = diffuseColor.rgb * vec3(0.55, 0.67, 0.89);
diffuseColor.rgb = mix(diffuseColor.rgb, cloudShadeRgb, worldCloudMask * 0.76);
`;
}

export const CLOUD_SHADOW_LIGHTS_SNIPPET = `
reflectedLight.directDiffuse *= (1.0 - worldCloudMask * 0.62);
reflectedLight.directSpecular *= (1.0 - worldCloudMask * 0.72);
reflectedLight.indirectDiffuse *= (1.0 - worldCloudMask * 0.14);
`;

export const CLOUD_SHADOW_LIGHTS_SNIPPET_LAMBERT = `
reflectedLight.directDiffuse *= (1.0 - worldCloudMask * 0.62);
reflectedLight.indirectDiffuse *= (1.0 - worldCloudMask * 0.14);
`;

/**
 * Attaches drifting world-space cloud shadows to any overworld MeshStandardMaterial,
 * MeshPhongMaterial, or lightweight MeshLambertMaterial while preserving lighting,
 * shadow maps, and unique shader cache keys.
 */
export function attachWorldCloudShadow<
  T extends THREE.MeshStandardMaterial | THREE.MeshLambertMaterial | THREE.MeshPhongMaterial
>(
  mat: T,
  strengthScale = 1.0,
  maxAnisotropy = 8
): T {
  ensureCloudShadowUniforms(maxAnisotropy);
  const isLambert = (mat as THREE.MeshLambertMaterial).isMeshLambertMaterial === true;
  const lightsSnippet = isLambert ? CLOUD_SHADOW_LIGHTS_SNIPPET_LAMBERT : CLOUD_SHADOW_LIGHTS_SNIPPET;
  const prevOnBeforeCompile = mat.onBeforeCompile;
  const prevCacheKey = mat.customProgramCacheKey?.bind(mat);

  mat.customProgramCacheKey = () =>
    `${prevCacheKey ? prevCacheKey() : ''}|world-cloud-shadow-v5:${isLambert ? 'L' : 'P'}:${strengthScale.toFixed(2)}`;

  mat.onBeforeCompile = (shader, renderer) => {
    if (prevOnBeforeCompile) {
      prevOnBeforeCompile(shader, renderer);
    }
    shader.uniforms.uCloudTex = cloudShadowUniforms.uCloudTex;
    shader.uniforms.uCloudTime = cloudShadowUniforms.uCloudTime;
    shader.uniforms.uCloudStrength = cloudShadowUniforms.uCloudStrength;

    shader.vertexShader =
      CLOUD_SHADOW_VERT_DECL +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>\n${CLOUD_SHADOW_VERT_PROJ}`
      );

    shader.fragmentShader =
      CLOUD_SHADOW_FRAG_DECL +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>\n${buildCloudShadowFragmentSnippet(strengthScale)}`
        )
        .replace(
          '#include <lights_fragment_end>',
          `#include <lights_fragment_end>\n${lightsSnippet}`
        );
  };
  mat.needsUpdate = true;
  return mat;
}
