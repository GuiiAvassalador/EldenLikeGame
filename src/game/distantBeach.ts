import * as THREE from 'three';
import {
  WATER_LEVEL,
  groundHeightAt,
  isWalkableAt,
  sampleWorldGeo,
} from './worldMap';
import { attachWorldCloudShadow } from './cloudShadows';
import type { WorldLayoutData } from './worldProps';

const _dummy = new THREE.Object3D();
const _vA = new THREE.Vector3();

function seeded(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

// ============================================================================
// EXPORTED LANDMARK SPECS & PURE CRAB STATE MACHINE (UNIT-TESTED)
// ============================================================================

export interface SeaRockSpec {
  x: number;
  z: number;
  radius: number;
  height: number;
  rot: number;
  variant: 'dark' | 'beige';
}

export interface BeachLandmarkSpec {
  x: number;
  z: number;
  yaw: number;
}

/**
 * Giant beached whale resting right along Praia Distante's southern sand-to-water shoreline:
 * head & torso grounded on wet sand, tapering caudal peduncle & wide tail flukes dipped in shallow surf.
 */
export const DISTANT_BEACH_WHALE: BeachLandmarkSpec = {
  x: -131.0,
  z: 294.0,
  yaw: 1.05,
};

/**
 * Collision circles along the giant beached whale body so heroes cannot walk through it.
 */
export const DISTANT_BEACH_WHALE_COLLIDERS: ReadonlyArray<{ x: number; z: number; r: number }> = [
  { x: -135.2, z: 291.6, r: 2.25 },
  { x: -132.4, z: 293.2, r: 2.35 },
  { x: -129.6, z: 294.8, r: 1.95 },
  { x: -127.0, z: 296.3, r: 1.55 },
];

/**
 * Large broken wooden ship grounded & tilted in the shallow northeastern cove surrounded by sea rocks.
 */
export const DISTANT_BEACH_SHIPWRECK: BeachLandmarkSpec = {
  x: -105.5,
  z: 231.5,
  yaw: 0.62,
};

/**
 * Sculpted coastal sea rocks emerging from the ocean around Praia Distante (framing the shipwreck & coastline).
 */
export const DISTANT_BEACH_SEA_ROCKS: ReadonlyArray<SeaRockSpec> = [
  // Framing the NE Shipwreck Cove
  { x: -96.5, z: 223.5, radius: 4.5, height: 6.4, rot: 0.4, variant: 'dark' },
  { x: -114.2, z: 219.5, radius: 3.9, height: 5.2, rot: 1.7, variant: 'beige' },
  { x: -94.8, z: 238.5, radius: 3.8, height: 4.6, rot: 2.5, variant: 'dark' },
  { x: -114.5, z: 228.5, radius: 2.5, height: 2.9, rot: 0.9, variant: 'beige' },
  { x: -100.5, z: 214.0, radius: 3.4, height: 4.2, rot: 4.1, variant: 'dark' },
  // South & South-West Offshore Stacks (framing the Whale shoreline)
  { x: -148.5, z: 303.5, radius: 4.2, height: 5.5, rot: 1.1, variant: 'dark' },
  { x: -115.5, z: 301.8, radius: 3.7, height: 4.8, rot: 3.2, variant: 'beige' },
  { x: -137.0, z: 308.5, radius: 2.9, height: 3.5, rot: 5.0, variant: 'dark' },
  // West & North-West Coastal Stacks
  { x: -177.5, z: 278.0, radius: 4.4, height: 5.8, rot: 2.1, variant: 'dark' },
  { x: -177.0, z: 249.5, radius: 4.0, height: 5.1, rot: 0.7, variant: 'beige' },
  { x: -178.5, z: 218.5, radius: 3.6, height: 4.5, rot: 4.6, variant: 'dark' },
  { x: -141.0, z: 199.5, radius: 4.1, height: 5.3, rot: 2.9, variant: 'beige' },
];

/**
 * Home coordinates of interactive beach crabs wandering Praia Distante's sandy beach.
 */
export const DISTANT_BEACH_CRAB_HOMES: ReadonlyArray<{ x: number; z: number }> = [
  { x: -129.0, z: 268.5 }, // Right south-east of TP — visible immediately!
  { x: -141.5, z: 266.0 }, // West of TP
  { x: -136.5, z: 279.5 }, // Approaching the Giant Beached Whale
  { x: -124.5, z: 282.0 }, // East of the Whale approach
  { x: -121.0, z: 247.5 }, // Approaching the Shipwreck Cove
  { x: -128.5, z: 239.0 }, // Northern sandy beach
  { x: -152.0, z: 256.5 }, // Western palms clearing
];

export type BeachCrabPhase = 'wander' | 'flee' | 'burrowing' | 'hidden' | 'emerging';

export interface BeachCrabState {
  id: number;
  homeX: number;
  homeZ: number;
  x: number;
  z: number;
  facingYaw: number;
  moveDirX: number;
  moveDirZ: number;
  phase: BeachCrabPhase;
  phaseTimer: number;
  pauseTimer: number;
  burrowProgress: number; // 0 = fully on surface, 1 = fully underground
  gaitPhase: number;
  speed: number;
}

export interface BeachHeroPos {
  x: number;
  z: number;
  alive: boolean;
}

export interface CrabStepResult {
  emitSandPuff: boolean;
  puffStrength: number;
}

export const CRAB_FLEE_RADIUS = 5.4;
export const CRAB_EMERGE_SAFE_RADIUS = 7.6;

export function createInitialBeachCrabState(
  id: number,
  homeX: number,
  homeZ: number
): BeachCrabState {
  const ang = seeded(id * 31.7 + 4.3) * Math.PI * 2;
  return {
    id,
    homeX,
    homeZ,
    x: homeX,
    z: homeZ,
    facingYaw: ang,
    moveDirX: Math.cos(ang),
    moveDirZ: Math.sin(ang),
    phase: 'wander',
    phaseTimer: 1.8 + seeded(id * 17.3 + 1.1) * 2.4,
    pauseTimer: 0,
    burrowProgress: 0,
    gaitPhase: seeded(id * 11.1) * Math.PI * 2,
    speed: 0,
  };
}

/**
 * Pure deterministic crab AI state machine:
 * - Wanders slowly sideways around its sandy home patch
 * - Flees rapidly away when a hero approaches within CRAB_FLEE_RADIUS
 * - Burrows downward into the sand with a sand-puff burst, hides underground, and emerges once safe
 */
export function stepBeachCrab(
  crab: BeachCrabState,
  dt: number,
  heroes: ReadonlyArray<BeachHeroPos>,
  canStepTo: (x: number, z: number) => boolean
): CrabStepResult {
  const clampedDt = Math.min(Math.max(dt, 0), 0.1);
  let emitSandPuff = false;
  let puffStrength = 0;

  let nearestDist = Infinity;
  let nearestHero: BeachHeroPos | null = null;
  for (let i = 0; i < heroes.length; i++) {
    const h = heroes[i];
    if (!h.alive) continue;
    const d = Math.hypot(crab.x - h.x, crab.z - h.z);
    if (d < nearestDist) {
      nearestDist = d;
      nearestHero = h;
    }
  }

  if (crab.phase === 'wander') {
    if (nearestHero && nearestDist < CRAB_FLEE_RADIUS) {
      let dx = crab.x - nearestHero.x;
      let dz = crab.z - nearestHero.z;
      const len = Math.hypot(dx, dz);
      if (len < 0.001) {
        dx = 1;
        dz = 0;
      } else {
        dx /= len;
        dz /= len;
      }
      crab.moveDirX = dx;
      crab.moveDirZ = dz;
      // Crabs scuttle sideways — face perpendicular to travel direction!
      crab.facingYaw = Math.atan2(dx, dz) + Math.PI * 0.5;
      crab.phase = 'flee';
      crab.phaseTimer = 0.68 + seeded(crab.id * 41.3 + crab.x * 3.1) * 0.28;
      crab.speed = 5.8;
      return { emitSandPuff: false, puffStrength: 0 };
    }

    if (crab.pauseTimer > 0) {
      crab.pauseTimer -= clampedDt;
      crab.speed = 0;
      return { emitSandPuff: false, puffStrength: 0 };
    }

    crab.phaseTimer -= clampedDt;
    if (crab.phaseTimer <= 0) {
      // Pick a new sandy wander angle gently biased back toward home
      const toHomeX = crab.homeX - crab.x;
      const toHomeZ = crab.homeZ - crab.z;
      const distHome = Math.hypot(toHomeX, toHomeZ);
      let ang: number;
      if (distHome > 4.2) {
        ang = Math.atan2(toHomeZ, toHomeX) + (seeded(crab.id * 23 + crab.gaitPhase * 7) - 0.5) * 1.1;
      } else {
        ang = seeded(crab.id * 59 + crab.gaitPhase * 13 + crab.x) * Math.PI * 2;
      }
      crab.moveDirX = Math.cos(ang);
      crab.moveDirZ = Math.sin(ang);
      crab.facingYaw = Math.atan2(crab.moveDirX, crab.moveDirZ) + Math.PI * 0.5;
      crab.phaseTimer = 1.6 + seeded(crab.id * 19 + crab.gaitPhase * 5) * 2.2;
      crab.pauseTimer = 0.45 + seeded(crab.id * 29 + crab.z) * 0.85;
      crab.speed = 0;
      return { emitSandPuff: false, puffStrength: 0 };
    }

    crab.speed = 1.35;
    const nx = crab.x + crab.moveDirX * crab.speed * clampedDt;
    const nz = crab.z + crab.moveDirZ * crab.speed * clampedDt;
    if (canStepTo(nx, nz)) {
      crab.x = nx;
      crab.z = nz;
      crab.gaitPhase += clampedDt * 12.5;
    } else {
      crab.moveDirX = -crab.moveDirX;
      crab.moveDirZ = -crab.moveDirZ;
      crab.facingYaw = Math.atan2(crab.moveDirX, crab.moveDirZ) + Math.PI * 0.5;
      crab.phaseTimer = Math.min(crab.phaseTimer, 0.7);
    }
  } else if (crab.phase === 'flee') {
    // Keep fleeing directly away from the nearest hero while timer runs
    if (nearestHero) {
      let dx = crab.x - nearestHero.x;
      let dz = crab.z - nearestHero.z;
      const len = Math.hypot(dx, dz);
      if (len > 0.01) {
        dx /= len;
        dz /= len;
        crab.moveDirX = crab.moveDirX * 0.7 + dx * 0.3;
        crab.moveDirZ = crab.moveDirZ * 0.7 + dz * 0.3;
        const mLen = Math.hypot(crab.moveDirX, crab.moveDirZ) || 1;
        crab.moveDirX /= mLen;
        crab.moveDirZ /= mLen;
        crab.facingYaw = Math.atan2(crab.moveDirX, crab.moveDirZ) + Math.PI * 0.5;
      }
    }

    crab.speed = 5.8;
    const step = crab.speed * clampedDt;
    const nx = crab.x + crab.moveDirX * step;
    const nz = crab.z + crab.moveDirZ * step;
    if (canStepTo(nx, nz)) {
      crab.x = nx;
      crab.z = nz;
      crab.gaitPhase += clampedDt * 30.0;
    } else {
      // Blocked by water/rock edge -> immediately burrow right here!
      crab.phaseTimer = 0;
    }

    crab.phaseTimer -= clampedDt;
    if (crab.phaseTimer <= 0) {
      crab.phase = 'burrowing';
      crab.phaseTimer = 0.48;
      crab.burrowProgress = 0;
      crab.speed = 0;
      emitSandPuff = true;
      puffStrength = 1.0;
    }
  } else if (crab.phase === 'burrowing') {
    crab.speed = 0;
    crab.gaitPhase += clampedDt * 34.0;
    crab.burrowProgress = Math.min(1, crab.burrowProgress + clampedDt / 0.48);
    if (crab.burrowProgress >= 1) {
      crab.phase = 'hidden';
      crab.phaseTimer = 5.8 + seeded(crab.id * 71.1 + crab.x) * 3.0;
    }
  } else if (crab.phase === 'hidden') {
    crab.speed = 0;
    crab.burrowProgress = 1;
    crab.phaseTimer = Math.max(0, crab.phaseTimer - clampedDt);
    if (crab.phaseTimer <= 0 && nearestDist >= CRAB_EMERGE_SAFE_RADIUS) {
      crab.phase = 'emerging';
      crab.phaseTimer = 0.55;
      emitSandPuff = true;
      puffStrength = 0.65;
    }
  } else if (crab.phase === 'emerging') {
    crab.speed = 0;
    crab.gaitPhase += clampedDt * 18.0;
    crab.burrowProgress = Math.max(0, crab.burrowProgress - clampedDt / 0.55);
    if (crab.burrowProgress <= 0) {
      crab.phase = 'wander';
      crab.phaseTimer = 2.0;
      crab.pauseTimer = 0.35;
    }
  }

  return { emitSandPuff, puffStrength };
}

// ============================================================================
// PROCEDURAL TEXTURES (BARK, AGED SHIP TIMBER, WHALE SKIN)
// ============================================================================

function buildPalmBarkTextures(maxAniso: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const albedo = document.createElement('canvas');
  albedo.width = size;
  albedo.height = size;
  const aCtx = albedo.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = size;
  bump.height = size;
  const bCtx = bump.getContext('2d')!;

  aCtx.fillStyle = '#97744f';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Horizontal fibrous palm trunk growth rings
  for (let r = 0; r < 16; r++) {
    const y = (r / 16) * size;
    const h = size / 16;
    const shade = r % 2 === 0 ? 'rgba(122, 88, 56, 0.55)' : 'rgba(176, 142, 102, 0.35)';
    aCtx.fillStyle = shade;
    aCtx.fillRect(0, y, size, h * 0.55);
    aCtx.fillStyle = 'rgba(72, 50, 31, 0.65)';
    aCtx.fillRect(0, y + h * 0.78, size, h * 0.22);

    bCtx.fillStyle = '#c8c8c8';
    bCtx.fillRect(0, y, size, h * 0.45);
    bCtx.fillStyle = '#2d2d2d';
    bCtx.fillRect(0, y + h * 0.75, size, h * 0.25);
  }

  // Subtle vertical bark fibers
  for (let i = 0; i < 80; i++) {
    const x = seeded(i * 19.1) * size;
    const y = seeded(i * 31.7) * size;
    aCtx.fillStyle = i % 2 === 0 ? 'rgba(65, 46, 28, 0.28)' : 'rgba(195, 168, 128, 0.22)';
    aCtx.fillRect(x, y, 2, 18 + seeded(i * 13.3) * 26);
  }

  const map = new THREE.CanvasTexture(albedo);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1, 3.2);
  map.anisotropy = maxAniso;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(1, 3.2);
  bumpMap.anisotropy = maxAniso;

  return { map, bumpMap };
}

function buildShipWoodTextures(maxAniso: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const albedo = document.createElement('canvas');
  albedo.width = size;
  albedo.height = size;
  const aCtx = albedo.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = size;
  bump.height = size;
  const bCtx = bump.getContext('2d')!;

  aCtx.fillStyle = '#4c3625';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Horizontal aged weathered planks with dark seams & salt-bleached streaks
  const planks = 8;
  const ph = size / planks;
  for (let p = 0; p < planks; p++) {
    const y = p * ph;
    const tone = 0.86 + seeded(p * 17.3) * 0.28;
    aCtx.fillStyle = `rgb(${Math.round(78 * tone)}, ${Math.round(56 * tone)}, ${Math.round(39 * tone)})`;
    aCtx.fillRect(0, y, size, ph - 2);
    aCtx.fillStyle = '#21150c';
    aCtx.fillRect(0, y + ph - 2.5, size, 2.5);

    bCtx.fillStyle = '#9a9a9a';
    bCtx.fillRect(0, y, size, ph - 2.5);
    bCtx.fillStyle = '#202020';
    bCtx.fillRect(0, y + ph - 2.5, size, 2.5);

    // Grain lines & sea salt streaks
    for (let g = 0; g < 14; g++) {
      const gy = y + 3 + seeded(p * 41 + g * 13) * (ph - 7);
      aCtx.fillStyle = g % 3 === 0 ? 'rgba(130, 114, 96, 0.24)' : 'rgba(30, 19, 11, 0.35)';
      aCtx.fillRect(0, gy, size, 1.5);
    }
  }

  const map = new THREE.CanvasTexture(albedo);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.anisotropy = maxAniso;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);
  bumpMap.anisotropy = maxAniso;

  return { map, bumpMap };
}

function buildWhaleSkinBumpTexture(maxAniso: number): THREE.CanvasTexture {
  const size = 256;
  const bump = document.createElement('canvas');
  bump.width = size;
  bump.height = size;
  const ctx = bump.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // Subtle longitudinal throat grooves & weathered skin grain
  for (let i = 0; i < 42; i++) {
    const y = (i / 42) * size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(42, 42, 42, 0.55)' : 'rgba(182, 182, 182, 0.38)';
    ctx.fillRect(0, y, size, 2.5);
  }
  for (let i = 0; i < 65; i++) {
    const x = seeded(i * 19.7) * size;
    const y = seeded(i * 37.3) * size;
    const r = 1.5 + seeded(i * 11.9) * 3.5;
    ctx.fillStyle = 'rgba(215, 215, 215, 0.42)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(bump);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

// ============================================================================
// 1. STYLIZED PALM TREES WITH WIND ANIMATION
// ============================================================================

interface AnimatedPalm {
  crown: THREE.Group;
  phase: number;
  amp: number;
  baseTiltX: number;
  baseTiltZ: number;
}

/**
 * Creates a single gracefully arched 3D palm frond with central V-spine & serrated leaflets.
 */
function createPalmFrondGeometry(length: number, maxWidth: number, droop: number): THREE.BufferGeometry {
  const segs = 9;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const z = t * length;
    // Graceful upward arch then drooping tip
    const y = Math.sin(t * Math.PI * 0.78) * (length * 0.28) - t * t * droop;
    // Taper smoothly at stem & tip, with slight leaflet serration notches
    const env = Math.sin(Math.pow(t, 0.75) * Math.PI);
    const notch = i > 0 && i < segs ? (i % 2 === 0 ? 1.0 : 0.74) : 1.0;
    const halfW = maxWidth * env * notch;
    const foldDrop = halfW * 0.36;

    // 3 verts per cross-section: left edge, center spine, right edge
    positions.push(-halfW, y - foldDrop, z);
    positions.push(0, y + 0.04, z);
    positions.push(halfW, y - foldDrop, z);

    if (i < segs) {
      const a = i * 3;
      const b = (i + 1) * 3;
      // Left half
      indices.push(a, a + 1, b + 1, a, b + 1, b);
      // Right half
      indices.push(a + 1, a + 2, b + 2, a + 1, b + 2, b + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildPalmTree(
  x: number,
  z: number,
  scale: number,
  rot: number,
  lean: number,
  seed: number,
  trunkMat: THREE.MeshLambertMaterial,
  frondMatA: THREE.MeshLambertMaterial,
  frondMatB: THREE.MeshLambertMaterial,
  coconutMat: THREE.MeshLambertMaterial,
  frondGeoLong: THREE.BufferGeometry,
  frondGeoShort: THREE.BufferGeometry,
  coconutGeo: THREE.BufferGeometry,
  disposables: Array<{ dispose: () => void }>
): { group: THREE.Group; anim: AnimatedPalm } {
  const group = new THREE.Group();
  const baseY = groundHeightAt(x, z);
  group.position.set(x, baseY - 0.14, z);
  group.rotation.y = rot;

  const height = (4.8 + seeded(seed * 7.1) * 1.65) * scale;
  const leanX = Math.cos(seed * 2.3) * lean * scale;
  const leanZ = Math.sin(seed * 2.3) * lean * scale;

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(leanX * 0.28, height * 0.32, leanZ * 0.28),
    new THREE.Vector3(leanX * 0.72, height * 0.68, leanZ * 0.72),
    new THREE.Vector3(leanX, height, leanZ),
  ]);

  const tubSegs = 14;
  const radSegs = 8;
  const trunkGeo = new THREE.TubeGeometry(curve, tubSegs, 0.32 * scale, radSegs, false);
  // Taper trunk cleanly from sturdy root base to slender neck + add subtle segmented palm rings
  const posAttr = trunkGeo.attributes.position;
  for (let s = 0; s <= tubSegs; s++) {
    const t = s / tubSegs;
    const center = curve.getPointAt(t);
    const baseFlare = t < 0.14 ? 1 + (0.14 - t) * 2.6 : 1.0;
    const taper = (1.0 - t * 0.44) * baseFlare;
    const ringRidge = 1.0 + Math.sin(t * Math.PI * 16) * 0.085;
    const mult = taper * ringRidge;
    for (let r = 0; r <= radSegs; r++) {
      const idx = s * (radSegs + 1) + r;
      const vx = posAttr.getX(idx) - center.x;
      const vy = posAttr.getY(idx) - center.y;
      const vz = posAttr.getZ(idx) - center.z;
      posAttr.setXYZ(idx, center.x + vx * mult, center.y + vy * mult, center.z + vz * mult);
    }
  }
  posAttr.needsUpdate = true;
  trunkGeo.computeVertexNormals();
  disposables.push(trunkGeo);

  const trunkMesh = new THREE.Mesh(trunkGeo, trunkMat);
  trunkMesh.castShadow = true;
  trunkMesh.receiveShadow = true;
  group.add(trunkMesh);

  // Crown group anchored right at the top of the curved trunk
  const crown = new THREE.Group();
  crown.position.set(leanX, height - 0.08, leanZ);
  group.add(crown);

  // Coconut cluster tucked under the palm fronds
  for (let c = 0; c < 3; c++) {
    const ang = (c / 3) * Math.PI * 2 + seed;
    const nut = new THREE.Mesh(coconutGeo, coconutMat);
    nut.scale.setScalar(scale * (0.9 + (c % 2) * 0.16));
    nut.position.set(Math.cos(ang) * 0.26 * scale, -0.22 * scale, Math.sin(ang) * 0.26 * scale);
    nut.castShadow = false;
    crown.add(nut);
  }

  // Lower tier: 7 long sweeping tropical fronds
  const lowerCount = 7;
  for (let f = 0; f < lowerCount; f++) {
    const ang = (f / lowerCount) * Math.PI * 2 + seeded(seed + f * 3.1) * 0.3;
    const frond = new THREE.Mesh(frondGeoLong, f % 2 === 0 ? frondMatA : frondMatB);
    frond.scale.setScalar(scale * (0.96 + seeded(seed + f * 11.7) * 0.22));
    frond.rotation.order = 'YXZ';
    frond.rotation.y = ang;
    frond.rotation.x = 0.26 + seeded(seed + f * 7.3) * 0.14;
    frond.castShadow = true;
    frond.receiveShadow = true;
    crown.add(frond);
  }

  // Upper tier: 5 arching sun-catching fronds
  const upperCount = 5;
  for (let f = 0; f < upperCount; f++) {
    const ang = ((f + 0.5) / upperCount) * Math.PI * 2 + seeded(seed + f * 19.3) * 0.35;
    const frond = new THREE.Mesh(frondGeoShort, f % 2 === 0 ? frondMatB : frondMatA);
    frond.scale.setScalar(scale * (0.88 + seeded(seed + f * 5.9) * 0.18));
    frond.rotation.order = 'YXZ';
    frond.rotation.y = ang;
    frond.rotation.x = -0.2 + seeded(seed + f * 9.1) * 0.12;
    frond.castShadow = true;
    crown.add(frond);
  }

  return {
    group,
    anim: {
      crown,
      phase: seeded(seed * 37.1) * Math.PI * 2,
      amp: 0.055 + seeded(seed * 13.7) * 0.032,
      baseTiltX: leanZ * 0.055,
      baseTiltZ: -leanX * 0.055,
    },
  };
}

// ============================================================================
// 2. LARGE OFFSHORE SEA ROCKS + ANIMATED SURF FOAM RINGS
// ============================================================================

interface AnimatedFoamRing {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  baseScale: number;
  phase: number;
  speed: number;
}

function createCraggyRockGeometry(radius: number, height: number, seed: number): THREE.BufferGeometry {
  const geo = new THREE.DodecahedronGeometry(1, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const n1 = Math.sin(vx * 3.7 + seed) * Math.cos(vz * 3.3 - seed * 0.7);
    const n2 = Math.sin(vy * 4.9 + vx * 2.1 + seed * 1.4);
    const radial = radius * (0.84 + 0.24 * n1 + 0.11 * n2);
    // Broad base below water, craggy angular summit above
    const yFactor = vy > 0 ? vy * height : vy * (height * 0.46);
    const taper = vy > 0 ? 1.0 - vy * 0.36 : 1.08;
    pos.setXYZ(i, vx * radial * taper, yFactor, vz * radial * taper);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function createIrregularFoamRingGeometry(innerR: number, outerR: number, seed: number): THREE.BufferGeometry {
  const segs = 28;
  const geo = new THREE.RingGeometry(innerR, outerR, segs, 1);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const ang = Math.atan2(z, x);
    const wobble = 1.0 + Math.sin(ang * 4 + seed) * 0.1 + Math.cos(ang * 7 - seed * 1.3) * 0.06;
    pos.setX(i, x * wobble);
    pos.setZ(i, z * wobble);
  }
  pos.needsUpdate = true;
  return geo;
}

function buildSeaRockFormation(
  spec: SeaRockSpec,
  idx: number,
  darkMat: THREE.MeshLambertMaterial,
  beigeMat: THREE.MeshLambertMaterial,
  wetBaseMat: THREE.MeshLambertMaterial,
  foamRings: AnimatedFoamRing[],
  disposables: Array<{ dispose: () => void }>
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(spec.x, WATER_LEVEL, spec.z);
  group.rotation.y = spec.rot;

  const primaryMat = spec.variant === 'dark' ? darkMat : beigeMat;
  const secondaryMat = spec.variant === 'dark' ? beigeMat : darkMat;

  // Main jagged monolith rising from the ocean
  const mainGeo = createCraggyRockGeometry(spec.radius, spec.height, idx * 17.3 + 2.1);
  disposables.push(mainGeo);
  const mainMesh = new THREE.Mesh(mainGeo, primaryMat);
  mainMesh.position.y = -0.35;
  mainMesh.castShadow = true;
  mainMesh.receiveShadow = true;
  group.add(mainMesh);

  // Two shoulder rock outcrops & dark wet tide-line shelf
  const sub1Geo = createCraggyRockGeometry(spec.radius * 0.62, spec.height * 0.56, idx * 29.1 + 7.4);
  disposables.push(sub1Geo);
  const sub1 = new THREE.Mesh(sub1Geo, secondaryMat);
  sub1.position.set(spec.radius * 0.58, -0.4, spec.radius * 0.34);
  sub1.rotation.y = 1.2;
  sub1.castShadow = true;
  sub1.receiveShadow = true;
  group.add(sub1);

  const sub2Geo = createCraggyRockGeometry(spec.radius * 0.5, spec.height * 0.36, idx * 43.7 + 1.9);
  disposables.push(sub2Geo);
  const sub2 = new THREE.Mesh(sub2Geo, wetBaseMat);
  sub2.position.set(-spec.radius * 0.52, -0.5, -spec.radius * 0.28);
  sub2.rotation.y = 2.4;
  sub2.receiveShadow = true;
  group.add(sub2);

  // Two crisp pulsing white surf foam rings wrapping outside the rock waterline
  for (let f = 0; f < 2; f++) {
    const rIn = spec.radius * (0.98 + f * 0.2);
    const rOut = spec.radius * (1.46 + f * 0.32);
    const ringGeo = createIrregularFoamRingGeometry(rIn, rOut, idx * 13.7 + f * 4.1);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf4fbff,
      transparent: true,
      opacity: f === 0 ? 0.78 : 0.48,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    disposables.push(ringGeo, ringMat);
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.y = 0.08 + f * 0.015;
    group.add(ringMesh);
    foamRings.push({
      mesh: ringMesh,
      mat: ringMat,
      baseScale: 1.0,
      phase: idx * 1.15 + f * Math.PI * 0.85,
      speed: 1.35 + (idx % 3) * 0.18,
    });
  }

  return group;
}

// ============================================================================
// 3. LARGE WRECKED WOODEN SHIP + FLOATING DEBRIS
// ============================================================================

interface FloatingDebrisItem {
  mesh: THREE.Object3D;
  baseY: number;
  baseRoll: number;
  basePitch: number;
  phase: number;
  bobAmp: number;
}

function buildShipwreck(
  woodMat: THREE.MeshLambertMaterial,
  darkWoodMat: THREE.MeshLambertMaterial,
  bleachedWoodMat: THREE.MeshLambertMaterial,
  sailMat: THREE.MeshLambertMaterial,
  ironMat: THREE.MeshLambertMaterial,
  foamRings: AnimatedFoamRing[],
  floatingDebris: FloatingDebrisItem[],
  disposables: Array<{ dispose: () => void }>
): THREE.Group {
  const root = new THREE.Group();
  root.position.set(DISTANT_BEACH_SHIPWRECK.x, WATER_LEVEL, DISTANT_BEACH_SHIPWRECK.z);
  root.rotation.y = DISTANT_BEACH_SHIPWRECK.yaw;

  // Main tilted & partially submerged ship hull container
  const ship = new THREE.Group();
  ship.position.set(0, -0.35, 0);
  ship.rotation.z = 0.33; // Heavy dramatic list to starboard
  ship.rotation.x = -0.14; // Bow jutting up slightly out of the shallow cove
  root.add(ship);

  // 1. Sculpted lower keel & tapered curved wooden hull shell (bow at +Z, stern at -Z)
  const hullLen = 15.6;
  const keelGeo = new THREE.BoxGeometry(0.62, 0.9, hullLen * 0.92);
  disposables.push(keelGeo);
  const keel = new THREE.Mesh(keelGeo, darkWoodMat);
  keel.position.set(0, 0.2, 0);
  ship.add(keel);

  // Build port (intact higher side) & starboard (broken lower breached side) hull plank strips
  const plankRows = 6;
  const segs = 12;
  for (const side of [-1, 1]) {
    for (let row = 0; row < plankRows; row++) {
      // Starboard upper rows have a jagged shipwreck breach in the midship
      const isStarboardUpper = side > 0 && row >= 3;
      const y = 0.55 + row * 0.44;
      const flare = 1.0 + row * 0.14;
      for (let s = 0; s < segs; s++) {
        // Leave dramatic broken breach gaps on starboard midship & stern upper boards
        if (isStarboardUpper && s >= 4 && s <= 8) continue;
        if (side < 0 && row === 5 && (s === 5 || s === 6)) continue;

        const t0 = s / segs;
        const t1 = (s + 1) / segs;
        const tm = (t0 + t1) * 0.5;
        const z = (tm - 0.5) * hullLen;
        // Classic galleon beam curve: wide amidships, sharp prow (+Z), blunter stern (-Z)
        const beamProfile =
          tm > 0.6
            ? Math.cos(((tm - 0.6) / 0.4) * Math.PI * 0.48)
            : 0.72 + Math.sin(tm * Math.PI * 0.85) * 0.28;
        const halfBeam = 2.45 * beamProfile * flare;
        const nextBeam =
          t1 > 0.6
            ? Math.cos(((t1 - 0.6) / 0.4) * Math.PI * 0.48)
            : 0.72 + Math.sin(t1 * Math.PI * 0.85) * 0.28;
        const prevBeam =
          t0 > 0.6
            ? Math.cos(((t0 - 0.6) / 0.4) * Math.PI * 0.48)
            : 0.72 + Math.sin(t0 * Math.PI * 0.85) * 0.28;
        const dx = (nextBeam - prevBeam) * 2.45 * flare * side;
        const dz = hullLen / segs;
        const segLen = Math.hypot(dx, dz) + 0.1;

        const pGeo = new THREE.BoxGeometry(0.24, 0.42, segLen);
        disposables.push(pGeo);
        const plank = new THREE.Mesh(
          pGeo,
          row <= 1 ? darkWoodMat : (s + row) % 3 === 0 ? bleachedWoodMat : woodMat
        );
        plank.position.set(side * halfBeam, y, z);
        plank.rotation.y = Math.atan2(dx, dz);
        plank.rotation.z = side * (0.22 - row * 0.025);
        plank.castShadow = true;
        plank.receiveShadow = true;
        ship.add(plank);
      }
    }
  }

  // 2. Exposed Curved Wooden Hull Ribs (the unmistakable visual signature of a wrecked ship!)
  for (let r = 0; r < 9; r++) {
    const tm = 0.14 + (r / 8) * 0.72;
    const z = (tm - 0.5) * hullLen;
    const beam =
      tm > 0.6
        ? Math.cos(((tm - 0.6) / 0.4) * Math.PI * 0.48)
        : 0.72 + Math.sin(tm * Math.PI * 0.85) * 0.28;
    const w = 2.38 * beam;

    for (const side of [-1, 1]) {
      const brokenTop = side > 0 && r >= 3 && r <= 6 ? 2.55 + (r % 2) * 0.65 : 3.25;
      const ribCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.4, z),
        new THREE.Vector3(side * w * 0.72, 0.85, z),
        new THREE.Vector3(side * w * 1.15, 1.85, z),
        new THREE.Vector3(side * w * 1.24, brokenTop, z),
      ]);
      const ribGeo = new THREE.TubeGeometry(ribCurve, 8, 0.14, 6, false);
      disposables.push(ribGeo);
      const ribMesh = new THREE.Mesh(ribGeo, r % 2 === 0 ? darkWoodMat : woodMat);
      ribMesh.castShadow = true;
      ship.add(ribMesh);
    }
  }

  // 3. Partially collapsed timber deck & elevated shattered stern castle
  const deckPlankGeo = new THREE.BoxGeometry(3.8, 0.18, 0.72);
  disposables.push(deckPlankGeo);
  for (let d = 0; d < 12; d++) {
    if (d === 5 || d === 6) continue; // Gaping hole in mid-deck
    const dz = -5.6 + d * 1.02;
    const dp = new THREE.Mesh(deckPlankGeo, d % 3 === 0 ? bleachedWoodMat : woodMat);
    const widthScale = d > 9 ? 0.55 : d > 7 ? 0.82 : 1.0;
    dp.scale.x = widthScale;
    dp.position.set((d % 2 === 0 ? -0.15 : 0.12), 2.15 + (d < 3 ? 0.68 : 0), dz);
    dp.rotation.z = d === 4 || d === 7 ? 0.24 : (seeded(d * 11) - 0.5) * 0.08;
    dp.rotation.x = d === 4 ? 0.18 : 0;
    dp.receiveShadow = true;
    dp.castShadow = true;
    ship.add(dp);
  }

  // Stern transom wall & broken railing posts
  const sternGeo = new THREE.BoxGeometry(3.7, 2.8, 0.36);
  disposables.push(sternGeo);
  const stern = new THREE.Mesh(sternGeo, darkWoodMat);
  stern.position.set(0, 2.0, -hullLen * 0.47);
  stern.rotation.x = -0.16;
  stern.castShadow = true;
  ship.add(stern);

  // Heavy angled bowsprit jutting out of the prow
  const bowspritGeo = new THREE.CylinderGeometry(0.14, 0.28, 5.4, 8);
  disposables.push(bowspritGeo);
  const bowsprit = new THREE.Mesh(bowspritGeo, bleachedWoodMat);
  bowsprit.position.set(0, 3.25, hullLen * 0.56);
  bowsprit.rotation.x = 1.12;
  bowsprit.castShadow = true;
  ship.add(bowsprit);

  // 4. Snapped Main Mast + Cross Yardarm + Draped Tattered Sail Remnant
  const mastGeo = new THREE.CylinderGeometry(0.24, 0.38, 7.6, 10);
  disposables.push(mastGeo);
  const mainMast = new THREE.Mesh(mastGeo, darkWoodMat);
  mainMast.position.set(-0.2, 5.1, 0.8);
  mainMast.rotation.z = -0.12;
  mainMast.rotation.x = 0.08;
  mainMast.castShadow = true;
  ship.add(mainMast);

  // Splintered broken mast top fallen diagonally onto the starboard deck
  const brokenMastGeo = new THREE.CylinderGeometry(0.16, 0.23, 5.2, 8);
  disposables.push(brokenMastGeo);
  const brokenMast = new THREE.Mesh(brokenMastGeo, woodMat);
  brokenMast.position.set(1.6, 3.2, -1.2);
  brokenMast.rotation.z = -1.18;
  brokenMast.rotation.y = 0.45;
  brokenMast.castShadow = true;
  ship.add(brokenMast);

  // Crow's nest ring & slanted cross yardarm
  const ironRingGeo = new THREE.TorusGeometry(0.45, 0.07, 6, 12);
  disposables.push(ironRingGeo);
  const mastBand = new THREE.Mesh(ironRingGeo, ironMat);
  mastBand.position.set(-0.48, 7.2, 1.0);
  mastBand.rotation.x = Math.PI / 2;
  ship.add(mastBand);

  const yardGeo = new THREE.CylinderGeometry(0.11, 0.14, 6.4, 8);
  disposables.push(yardGeo);
  const yardarm = new THREE.Mesh(yardGeo, bleachedWoodMat);
  yardarm.position.set(-0.45, 7.1, 1.05);
  yardarm.rotation.z = 1.32;
  yardarm.rotation.y = 0.35;
  yardarm.castShadow = true;
  ship.add(yardarm);

  // Tattered curved cloth sail hanging down from the crooked yardarm
  const sailShape = new THREE.Shape();
  sailShape.moveTo(-2.4, 0);
  sailShape.lineTo(2.2, 0.25);
  sailShape.lineTo(1.7, -2.5);
  sailShape.lineTo(0.8, -1.85);
  sailShape.lineTo(-0.2, -3.1);
  sailShape.lineTo(-1.3, -2.1);
  sailShape.lineTo(-2.1, -2.85);
  sailShape.closePath();
  const sailGeo = new THREE.ShapeGeometry(sailShape, 4);
  const sPos = sailGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    const sx = sPos.getX(i);
    const sy = sPos.getY(i);
    sPos.setZ(i, Math.sin(sx * 0.9 + sy * 0.6) * 0.35 - Math.abs(sy) * 0.15);
  }
  sPos.needsUpdate = true;
  sailGeo.computeVertexNormals();
  disposables.push(sailGeo);
  const sailMesh = new THREE.Mesh(sailGeo, sailMat);
  sailMesh.position.set(-0.5, 7.05, 1.15);
  sailMesh.rotation.z = -0.24;
  sailMesh.rotation.y = 0.35;
  sailMesh.castShadow = true;
  ship.add(sailMesh);

  // 5. Floating Wooden Debris Planks & Barrel Bobbing Around the Wreck
  const debrisSpecs = [
    { x: -5.4, z: 3.6, len: 2.8, w: 0.42, yaw: 0.6, kind: 'plank' },
    { x: 4.8, z: 2.2, len: 3.2, w: 0.45, yaw: -0.9, kind: 'plank' },
    { x: -4.2, z: -4.8, len: 2.5, w: 0.38, yaw: 1.4, kind: 'plank' },
    { x: 5.5, z: -3.4, len: 2.1, w: 0.36, yaw: 0.25, kind: 'plank' },
    { x: 2.4, z: 7.4, len: 3.6, w: 0.32, yaw: 1.1, kind: 'spar' },
    { x: -6.2, z: -0.6, len: 1.2, w: 0.72, yaw: 0.5, kind: 'barrel' },
    { x: 6.4, z: 5.2, len: 2.4, w: 0.4, yaw: -0.4, kind: 'plank' },
  ];
  const barrelGeo = new THREE.CylinderGeometry(0.36, 0.34, 1.05, 10);
  disposables.push(barrelGeo);

  for (let i = 0; i < debrisSpecs.length; i++) {
    const d = debrisSpecs[i];
    let mesh: THREE.Mesh;
    if (d.kind === 'barrel') {
      mesh = new THREE.Mesh(barrelGeo, darkWoodMat);
      mesh.rotation.z = Math.PI * 0.48;
      mesh.rotation.y = d.yaw;
    } else if (d.kind === 'spar') {
      const g = new THREE.CylinderGeometry(0.11, 0.15, d.len, 7);
      g.rotateX(Math.PI / 2);
      disposables.push(g);
      mesh = new THREE.Mesh(g, bleachedWoodMat);
      mesh.rotation.y = d.yaw;
    } else {
      const g = new THREE.BoxGeometry(d.w, 0.14, d.len);
      disposables.push(g);
      mesh = new THREE.Mesh(g, i % 2 === 0 ? woodMat : bleachedWoodMat);
      mesh.rotation.y = d.yaw;
    }
    mesh.position.set(d.x, 0.02, d.z);
    mesh.castShadow = true;
    root.add(mesh);
    floatingDebris.push({
      mesh,
      baseY: 0.02,
      baseRoll: mesh.rotation.z,
      basePitch: mesh.rotation.x,
      phase: i * 1.37 + 0.5,
      bobAmp: 0.075 + (i % 3) * 0.02,
    });
  }

  // 6. Animated White Surf Foam Ring Washing Around the Shipwreck Hull
  for (let f = 0; f < 2; f++) {
    const foamGeo = createIrregularFoamRingGeometry(4.2 + f * 0.9, 6.2 + f * 1.4, 91.3 + f * 7.2);
    foamGeo.scale(0.85, 1, 1.55); // Elongated oval matching the hull footprint
    const foamMat = new THREE.MeshBasicMaterial({
      color: 0xf0f9ff,
      transparent: true,
      opacity: f === 0 ? 0.56 : 0.32,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    disposables.push(foamGeo, foamMat);
    const foamMesh = new THREE.Mesh(foamGeo, foamMat);
    foamMesh.position.y = 0.055 + f * 0.015;
    root.add(foamMesh);
    foamRings.push({
      mesh: foamMesh,
      mat: foamMat,
      baseScale: 1.0,
      phase: 2.2 + f * Math.PI * 0.9,
      speed: 1.22,
    });
  }

  return root;
}

// ============================================================================
// 4. GIANT BEACHED WHALE AT THE SHORELINE
// ============================================================================

function buildBeachedWhale(
  skinBump: THREE.CanvasTexture,
  foamRings: AnimatedFoamRing[],
  disposables: Array<{ dispose: () => void }>
): THREE.Group {
  const root = new THREE.Group();
  const cx = DISTANT_BEACH_WHALE.x;
  const cz = DISTANT_BEACH_WHALE.z;
  const yaw = DISTANT_BEACH_WHALE.yaw;

  // Compute exact shoreline heights at head (-Z local) and tail (+Z local) so the body hugs the wet beach!
  const sinY = Math.sin(yaw);
  const cosY = Math.cos(yaw);
  const headX = cx - sinY * 5.2;
  const headZ = cz - cosY * 5.2;
  const tailX = cx + sinY * 5.8;
  const tailZ = cz + cosY * 5.8;
  const headY = groundHeightAt(headX, headZ);
  const tailY = Math.max(WATER_LEVEL - 0.18, groundHeightAt(tailX, tailZ));
  const midY = (headY + tailY) * 0.5;
  const slopePitch = Math.atan2(headY - tailY, 11.0);

  root.position.set(cx, midY + 0.15, cz);
  root.rotation.order = 'YXZ';
  root.rotation.y = yaw;

  // Inner body group aligned to shoreline slope + gentle list onto its flank
  const whale = new THREE.Group();
  whale.rotation.x = slopePitch;
  whale.rotation.z = 0.22; // Resting heavily slightly tilted on the wet beach
  root.add(whale);

  // 1. Sculpted Organic Elongated Baleen Whale Body (~12.4m long, head at -Z, tail at +Z)
  // Built via LatheGeometry rotated along Z and sculpted with vertex colors (slate blue-gray back, pale pleated belly)
  const lathePts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, -6.1), // Rounded nose tip
    new THREE.Vector2(0.85, -5.85),
    new THREE.Vector2(1.58, -5.1),
    new THREE.Vector2(2.08, -3.9),
    new THREE.Vector2(2.26, -2.3), // Broad chest
    new THREE.Vector2(2.12, -0.5),
    new THREE.Vector2(1.78, 1.3),
    new THREE.Vector2(1.32, 3.0),
    new THREE.Vector2(0.86, 4.4),
    new THREE.Vector2(0.52, 5.45), // Tapering caudal peduncle
    new THREE.Vector2(0.32, 6.2),
    new THREE.Vector2(0.01, 6.45),
  ];
  const bodyGeo = new THREE.LatheGeometry(lathePts, 24);
  bodyGeo.rotateX(Math.PI / 2); // Y -> +Z (head at -Z, tail at +Z)

  // Deform cross-section into authentic whale silhouette (wider chest, slightly flattened belly on sand, gentle curve)
  const pos = bodyGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const dorsalCol = new THREE.Color(0x263442); // Deep weathered slate-blue dorsal skin
  const flankCol = new THREE.Color(0x3e5060);
  const bellyCol = new THREE.Color(0x88949c); // Pale furrowed throat/belly
  const wetCol = new THREE.Color(0x1b2630);
  const tmpCol = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    let vx = pos.getX(i);
    let vy = pos.getY(i);
    const vz = pos.getZ(i);
    const t = (vz + 6.1) / 12.55; // 0 = nose, 1 = tail

    // Broaden slightly across X, flatten underside slightly where it rests heavy on the sand
    vx *= 1.08;
    if (vy < 0) {
      vy *= 0.72;
    } else {
      vy *= 0.94;
    }
    // Gentle organic S-curve along the stranded spine
    const spineCurveX = Math.sin(t * Math.PI * 1.15) * 0.78 - t * t * 0.45;
    // Distinct baleen mouth/jaw crease near the head
    const isJawCrease = t < 0.3 && Math.abs(vy + 0.05) < 0.24 && Math.abs(vx) > 0.65;
    if (isJawCrease) {
      vx *= 0.92;
    }
    // Slight ridge along dorsal peduncle
    if (t > 0.6 && vy > 0.25) {
      vx *= 0.85;
    }

    pos.setXYZ(i, vx + spineCurveX, vy + 0.82 * (1 - t * 0.55), vz);

    // Smooth dorsal -> flank -> pale pleated belly vertex coloring + darker wet sheen toward submerged tail
    const normY = THREE.MathUtils.clamp((vy + 1.4) / 2.8, 0, 1);
    if (normY < 0.4) {
      tmpCol.copy(bellyCol).lerp(flankCol, normY / 0.4);
      // Subtle dark baleen throat pleat striping along front underside
      if (t < 0.48 && Math.sin(vx * 9.5) > 0.3) {
        tmpCol.multiplyScalar(0.76);
      }
    } else {
      tmpCol.copy(flankCol).lerp(dorsalCol, (normY - 0.4) / 0.6);
    }
    if (isJawCrease) {
      tmpCol.multiplyScalar(0.55);
    }
    if (t > 0.62) {
      tmpCol.lerp(wetCol, (t - 0.62) * 1.35);
    }
    colors[i * 3] = tmpCol.r;
    colors[i * 3 + 1] = tmpCol.g;
    colors[i * 3 + 2] = tmpCol.b;
  }
  bodyGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  pos.needsUpdate = true;
  bodyGeo.computeVertexNormals();

  const whaleMat = new THREE.MeshLambertMaterial({
    color: 0xffffff,
    vertexColors: true
  });
  attachWorldCloudShadow(whaleMat);
  disposables.push(bodyGeo, whaleMat);

  const bodyMesh = new THREE.Mesh(bodyGeo, whaleMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  whale.add(bodyMesh);

  // Dark slate fin material (slightly wetter gloss)
  const finMat = new THREE.MeshLambertMaterial({
    color: 0x32414e
  });
  attachWorldCloudShadow(finMat);
  disposables.push(finMat);

  // 2. Sculpted Swept Pectoral Side Flippers (left & right)
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0);
  finShape.quadraticCurveTo(1.5, -0.25, 3.25, -1.25);
  finShape.quadraticCurveTo(2.45, -1.78, 1.05, -1.35);
  finShape.quadraticCurveTo(0.25, -0.95, 0, -0.55);
  finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.09,
    bevelSegments: 2,
  });
  finGeo.rotateX(Math.PI / 2);
  disposables.push(finGeo);

  // Right pectoral fin splayed onto the wet beach sand
  const finR = new THREE.Mesh(finGeo, finMat);
  finR.position.set(1.95, 0.35, -1.9);
  finR.rotation.set(0.28, -0.22, -0.34);
  finR.castShadow = true;
  finR.receiveShadow = true;
  whale.add(finR);

  // Left pectoral fin resting up on its tilted upper flank
  const finL = new THREE.Mesh(finGeo, finMat);
  finL.scale.x = -0.92;
  finL.position.set(-1.35, 1.12, -2.05);
  finL.rotation.set(0.18, 0.28, 0.56);
  finL.castShadow = true;
  whale.add(finL);

  // 3. Small Swept Dorsal Fin on rear back ridge
  const dorsalShape = new THREE.Shape();
  dorsalShape.moveTo(0, 0);
  dorsalShape.quadraticCurveTo(0.55, 0.95, 1.35, 0.72);
  dorsalShape.quadraticCurveTo(0.95, 0.32, 1.15, 0);
  dorsalShape.closePath();
  const dorsalGeo = new THREE.ExtrudeGeometry(dorsalShape, {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 2,
  });
  dorsalGeo.center();
  dorsalGeo.rotateY(Math.PI / 2);
  disposables.push(dorsalGeo);
  const dorsalFin = new THREE.Mesh(dorsalGeo, finMat);
  dorsalFin.position.set(0.22, 1.72, 2.35);
  dorsalFin.castShadow = true;
  whale.add(dorsalFin);

  // 4. Broad Iconic Horizontal Notched Tail Flukes (dipped right into the shallow water!)
  const flukeShape = new THREE.Shape();
  flukeShape.moveTo(0, 0);
  flukeShape.quadraticCurveTo(1.35, 0.32, 2.85, 1.45);
  flukeShape.quadraticCurveTo(2.15, 1.75, 1.05, 1.25);
  flukeShape.quadraticCurveTo(0.25, 0.92, 0, 0.62); // Central V-notch
  flukeShape.quadraticCurveTo(-0.25, 0.92, -1.05, 1.25);
  flukeShape.quadraticCurveTo(-2.15, 1.75, -2.85, 1.45);
  flukeShape.quadraticCurveTo(-1.35, 0.32, 0, 0);
  const flukeGeo = new THREE.ExtrudeGeometry(flukeShape, {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 2,
  });
  flukeGeo.rotateX(Math.PI / 2);
  disposables.push(flukeGeo);
  const flukes = new THREE.Mesh(flukeGeo, finMat);
  flukes.position.set(-0.32, 0.42, 5.75);
  flukes.rotation.set(-0.08, -0.14, -0.18);
  flukes.castShadow = true;
  flukes.receiveShadow = true;
  whale.add(flukes);

  // 5. Subtle closed dark eye & pale barnacle clusters on the snout
  const eyeMat = new THREE.MeshLambertMaterial({ color: 0x161c22
});
  const barnacleMat = new THREE.MeshLambertMaterial({ color: 0xc8c0ae
});
  const eyeGeo = new THREE.SphereGeometry(0.14, 8, 8);
  const barnacleGeo = new THREE.DodecahedronGeometry(0.14, 0);
  disposables.push(eyeMat, barnacleMat, eyeGeo, barnacleGeo);

  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeR.position.set(1.62, 0.72, -3.95);
  whale.add(eyeR);

  const barnacleOffsets = [
    [-0.5, 1.55, -5.2],
    [0.65, 1.42, -4.9],
    [1.1, 1.18, -4.5],
    [-0.95, 1.35, -3.4],
    [1.85, 0.65, -2.1],
  ];
  for (let b = 0; b < barnacleOffsets.length; b++) {
    const [bx, by, bz] = barnacleOffsets[b];
    const barn = new THREE.Mesh(barnacleGeo, barnacleMat);
    barn.position.set(bx, by, bz);
    barn.scale.set(1.0 + (b % 2) * 0.4, 0.45, 1.0 + ((b + 1) % 2) * 0.35);
    whale.add(barn);
  }

  // 6. Animated White Surf Foam Waves Lapping Around the Submerged Tail & Shoreline Flank
  const surfSpots = [
    { localX: -0.35, localZ: 5.8, rIn: 2.1, rOut: 3.7, phase: 0.4 },
    { localX: 0.1, localZ: 3.2, rIn: 1.85, rOut: 3.2, phase: 2.1 },
    { localX: -0.2, localZ: 6.4, rIn: 2.8, rOut: 4.5, phase: 3.8 },
  ];
  for (let s = 0; s < surfSpots.length; s++) {
    const sp = surfSpots[s];
    const fGeo = createIrregularFoamRingGeometry(sp.rIn, sp.rOut, 41.7 + s * 9.3);
    const fMat = new THREE.MeshBasicMaterial({
      color: 0xf4fbff,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    disposables.push(fGeo, fMat);
    const fMesh = new THREE.Mesh(fGeo, fMat);
    fMesh.position.set(sp.localX, WATER_LEVEL - (midY + 0.15) + 0.08 + s * 0.012, sp.localZ);
    root.add(fMesh);
    foamRings.push({
      mesh: fMesh,
      mat: fMat,
      baseScale: 1.0,
      phase: sp.phase,
      speed: 1.45,
    });
  }

  return root;
}

// ============================================================================
// 5. INTERACTIVE CRABS + SAND-PUFF PARTICLE POOL
// ============================================================================

interface CrabVisual {
  state: BeachCrabState;
  root: THREE.Group;
  body: THREE.Group;
  leftLegs: THREE.Group;
  rightLegs: THREE.Group;
  clawL: THREE.Group;
  clawR: THREE.Group;
  burrowMark: THREE.Mesh;
}

function buildCrabVisual(
  state: BeachCrabState,
  shellMat: THREE.MeshLambertMaterial,
  legMat: THREE.MeshLambertMaterial,
  eyeMat: THREE.MeshLambertMaterial,
  markMat: THREE.MeshBasicMaterial,
  disposables: Array<{ dispose: () => void }>
): CrabVisual {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  // Flattened wide rounded carapace
  const shellGeo = new THREE.SphereGeometry(0.32, 10, 8);
  shellGeo.scale(1.28, 0.52, 0.96);
  disposables.push(shellGeo);
  const shell = new THREE.Mesh(shellGeo, shellMat);
  shell.position.y = 0.2;
  shell.castShadow = false;
  body.add(shell);

  // Two cute little raised eyestalks
  const eyeStalkGeo = new THREE.CylinderGeometry(0.025, 0.028, 0.12, 6);
  const eyeBallGeo = new THREE.SphereGeometry(0.042, 6, 6);
  disposables.push(eyeStalkGeo, eyeBallGeo);
  for (const side of [-1, 1]) {
    const stalk = new THREE.Mesh(eyeStalkGeo, legMat);
    stalk.position.set(side * 0.12, 0.34, 0.22);
    stalk.rotation.x = 0.25;
    body.add(stalk);
    const eye = new THREE.Mesh(eyeBallGeo, eyeMat);
    eye.position.set(side * 0.12, 0.4, 0.24);
    body.add(eye);
  }

  // Two raised articulated front pincers
  const clawArmGeo = new THREE.BoxGeometry(0.1, 0.08, 0.24);
  const pincerGeo = new THREE.SphereGeometry(0.11, 7, 6);
  pincerGeo.scale(1.15, 0.72, 1.35);
  disposables.push(clawArmGeo, pincerGeo);

  const makeClaw = (side: number): THREE.Group => {
    const g = new THREE.Group();
    g.position.set(side * 0.28, 0.2, 0.22);
    const arm = new THREE.Mesh(clawArmGeo, legMat);
    arm.position.set(side * 0.08, 0.04, 0.1);
    arm.rotation.y = -side * 0.45;
    g.add(arm);
    const pincer = new THREE.Mesh(pincerGeo, shellMat);
    pincer.position.set(side * 0.16, 0.1, 0.22);
    pincer.rotation.y = -side * 0.35;
    pincer.castShadow = false;
    g.add(pincer);
    return g;
  };
  const clawL = makeClaw(-1);
  const clawR = makeClaw(1);
  body.add(clawL, clawR);

  // 6 articulated scuttling side legs (3 left, 3 right)
  const legSegGeo = new THREE.BoxGeometry(0.28, 0.045, 0.055);
  disposables.push(legSegGeo);
  const leftLegs = new THREE.Group();
  const rightLegs = new THREE.Group();
  for (let l = 0; l < 3; l++) {
    const zOff = (l - 1) * 0.14;
    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(legSegGeo, legMat);
      leg.position.set(side * 0.42, 0.13, zOff);
      leg.rotation.z = -side * 0.42;
      leg.rotation.y = -side * (l - 1) * 0.22;
      if (side < 0) leftLegs.add(leg);
      else rightLegs.add(leg);
    }
  }
  body.add(leftLegs, rightLegs);

  // Subtle soft grounding contact shadow directly beneath the crab body
  const shadowGeo = new THREE.CircleGeometry(0.46, 12);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x3b2c1a,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  disposables.push(shadowGeo, shadowMat);
  const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
  shadowDisc.position.y = 0.02;
  body.add(shadowDisc);

  // Subtle dark-sand burrow dimple visible while buried
  const markGeo = new THREE.CircleGeometry(0.36, 12);
  markGeo.rotateX(-Math.PI / 2);
  disposables.push(markGeo);
  const burrowMark = new THREE.Mesh(markGeo, markMat);
  burrowMark.position.y = 0.03;
  burrowMark.visible = false;
  root.add(burrowMark);

  const y = groundHeightAt(state.x, state.z);
  root.position.set(state.x, y, state.z);

  return { state, root, body, leftLegs, rightLegs, clawL, clawR, burrowMark };
}

interface SandPuffParticle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  scale: number;
}

// ============================================================================
// PUBLIC RUNTIME BUILDER
// ============================================================================

export interface DistantBeachRuntime {
  update: (
    dt: number,
    elapsed: number,
    p1: BeachHeroPos,
    p2: BeachHeroPos,
    inDungeon: boolean
  ) => void;
  getCrabSnapshot: () => Array<{ id: number; x: number; z: number; phase: BeachCrabPhase }>;
  dispose: () => void;
}

export function buildDistantBeachEcosystem(
  scene: THREE.Scene,
  layout: WorldLayoutData,
  maxAnisotropy: number
): DistantBeachRuntime {
  const root = new THREE.Group();
  root.name = 'DistantBeachEcosystem';
  scene.add(root);

  const disposables: Array<{ dispose: () => void }> = [];
  const animatedPalms: AnimatedPalm[] = [];
  const foamRings: AnimatedFoamRing[] = [];
  const floatingDebris: FloatingDebrisItem[] = [];

  // Shared procedural textures & materials
  const palmBarkTex = buildPalmBarkTextures(maxAnisotropy);
  const shipWoodTex = buildShipWoodTextures(maxAnisotropy);
  const whaleBumpTex = buildWhaleSkinBumpTexture(maxAnisotropy);
  disposables.push(
    palmBarkTex.map,
    palmBarkTex.bumpMap,
    shipWoodTex.map,
    shipWoodTex.bumpMap,
    whaleBumpTex
  );

  const palmTrunkMat = new THREE.MeshLambertMaterial({
    color: 0xffffff,
    map: palmBarkTex.map
  });
  attachWorldCloudShadow(palmTrunkMat);

  const palmFrondMatA = new THREE.MeshLambertMaterial({
    color: 0x1e6e2b,
    flatShading: true,
    side: THREE.DoubleSide,
  });
  const palmFrondMatB = new THREE.MeshLambertMaterial({
    color: 0x2d8a35,
    flatShading: true,
    side: THREE.DoubleSide,
  });
  attachWorldCloudShadow(palmFrondMatA);
  attachWorldCloudShadow(palmFrondMatB);

  const coconutMat = new THREE.MeshLambertMaterial({
    color: 0x5c3c22
  });

  const seaRockDarkMat = new THREE.MeshLambertMaterial({
    color: 0x3f4750,
    flatShading: true,
  });
  const seaRockBeigeMat = new THREE.MeshLambertMaterial({
    color: 0x878072,
    flatShading: true,
  });
  const seaRockWetMat = new THREE.MeshLambertMaterial({
    color: 0x2c343d,
    flatShading: true,
  });
  attachWorldCloudShadow(seaRockDarkMat);
  attachWorldCloudShadow(seaRockBeigeMat);
  attachWorldCloudShadow(seaRockWetMat);

  const shipWoodMat = new THREE.MeshLambertMaterial({
    color: 0xffffff,
    map: shipWoodTex.map
  });
  const shipDarkWoodMat = new THREE.MeshLambertMaterial({
    color: 0x7b6a5d,
    map: shipWoodTex.map
  });
  const shipBleachedMat = new THREE.MeshLambertMaterial({
    color: 0xc2b29c,
    map: shipWoodTex.map
  });
  const sailMat = new THREE.MeshLambertMaterial({
    color: 0xd8cdb8,
    side: THREE.DoubleSide,
  });
  const ironMat = new THREE.MeshLambertMaterial({
    color: 0x35393e
  });
  attachWorldCloudShadow(shipWoodMat);
  attachWorldCloudShadow(shipDarkWoodMat);
  attachWorldCloudShadow(shipBleachedMat);

  disposables.push(
    palmTrunkMat,
    palmFrondMatA,
    palmFrondMatB,
    coconutMat,
    seaRockDarkMat,
    seaRockBeigeMat,
    seaRockWetMat,
    shipWoodMat,
    shipDarkWoodMat,
    shipBleachedMat,
    sailMat,
    ironMat
  );

  // 1. Build Stylized Swaying Palm Trees from layout.beachPalms
  const frondGeoLong = createPalmFrondGeometry(3.45, 0.78, 1.38);
  const frondGeoShort = createPalmFrondGeometry(2.55, 0.62, 0.72);
  const coconutGeo = new THREE.SphereGeometry(0.2, 7, 6);
  disposables.push(frondGeoLong, frondGeoShort, coconutGeo);

  for (let i = 0; i < layout.beachPalms.length; i++) {
    const p = layout.beachPalms[i];
    const built = buildPalmTree(
      p.x,
      p.z,
      p.scale,
      p.rot,
      p.lean,
      i * 19.3 + 5.7,
      palmTrunkMat,
      palmFrondMatA,
      palmFrondMatB,
      coconutMat,
      frondGeoLong,
      frondGeoShort,
      coconutGeo,
      disposables
    );
    root.add(built.group);
    animatedPalms.push(built.anim);
  }

  // 2. Build Large Offshore Sea Rocks + Animated Surf Foam Rings
  for (let i = 0; i < DISTANT_BEACH_SEA_ROCKS.length; i++) {
    const rockGroup = buildSeaRockFormation(
      DISTANT_BEACH_SEA_ROCKS[i],
      i,
      seaRockDarkMat,
      seaRockBeigeMat,
      seaRockWetMat,
      foamRings,
      disposables
    );
    root.add(rockGroup);
  }

  // 3. Build Large Wrecked Wooden Ship + Bobbing Debris
  const shipwreckGroup = buildShipwreck(
    shipWoodMat,
    shipDarkWoodMat,
    shipBleachedMat,
    sailMat,
    ironMat,
    foamRings,
    floatingDebris,
    disposables
  );
  root.add(shipwreckGroup);

  // 4. Build Giant Beached Whale at the Shoreline
  const whaleGroup = buildBeachedWhale(whaleBumpTex, foamRings, disposables);
  root.add(whaleGroup);

  // 5. Build Interactive Crabs + Sand-Puff Particle Pool
  const crabShellMat = new THREE.MeshLambertMaterial({
    color: 0xbf3a1f
  });
  const crabLegMat = new THREE.MeshLambertMaterial({
    color: 0xd9582e
  });
  const crabEyeMat = new THREE.MeshLambertMaterial({
    color: 0x1a1412
  });
  const burrowMarkMat = new THREE.MeshBasicMaterial({
    color: 0x9c8256,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  disposables.push(crabShellMat, crabLegMat, crabEyeMat, burrowMarkMat);

  const crabs: CrabVisual[] = [];
  for (let i = 0; i < DISTANT_BEACH_CRAB_HOMES.length; i++) {
    const h = DISTANT_BEACH_CRAB_HOMES[i];
    const st = createInitialBeachCrabState(i, h.x, h.z);
    const vis = buildCrabVisual(st, crabShellMat, crabLegMat, crabEyeMat, burrowMarkMat, disposables);
    root.add(vis.root);
    crabs.push(vis);
  }

  // Reusable InstancedMesh pool for golden sand-puff bursts when crabs burrow or emerge
  const MAX_SAND_PUFFS = 72;
  const sandGeo = new THREE.DodecahedronGeometry(0.11, 0);
  const sandMat = new THREE.MeshLambertMaterial({
    color: 0xe6d0a3
  });
  disposables.push(sandGeo, sandMat);
  const sandMesh = new THREE.InstancedMesh(sandGeo, sandMat, MAX_SAND_PUFFS);
  sandMesh.frustumCulled = false;
  root.add(sandMesh);

  const sandPuffs: SandPuffParticle[] = [];
  for (let i = 0; i < MAX_SAND_PUFFS; i++) {
    sandPuffs.push({
      active: false,
      x: 0,
      y: -99,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
      maxLife: 0.5,
      scale: 0,
    });
    _dummy.position.set(0, -99, 0);
    _dummy.scale.setScalar(0.001);
    _dummy.updateMatrix();
    sandMesh.setMatrixAt(i, _dummy.matrix);
  }
  sandMesh.instanceMatrix.needsUpdate = true;

  let nextPuffIdx = 0;
  const spawnSandBurst = (wx: number, wy: number, wz: number, strength: number) => {
    const count = Math.round(11 * strength);
    for (let k = 0; k < count; k++) {
      const p = sandPuffs[nextPuffIdx];
      nextPuffIdx = (nextPuffIdx + 1) % MAX_SAND_PUFFS;
      const ang = (k / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.55;
      const spd = (0.9 + Math.random() * 1.45) * strength;
      p.active = true;
      p.x = wx + Math.cos(ang) * 0.18;
      p.y = wy + 0.08;
      p.z = wz + Math.sin(ang) * 0.18;
      p.vx = Math.cos(ang) * spd;
      p.vy = (1.65 + Math.random() * 1.55) * strength;
      p.vz = Math.sin(ang) * spd;
      p.life = 0;
      p.maxLife = 0.42 + Math.random() * 0.24;
      p.scale = (0.75 + Math.random() * 0.75) * strength;
    }
  };

  const canCrabStepTo = (x: number, z: number): boolean => {
    if (!isWalkableAt(x, z)) return false;
    const s = sampleWorldGeo(x, z);
    if (!s.isLand || s.onBridge || s.region !== 'sw_highlands' || s.landValue < 0.49) return false;
    if (groundHeightAt(x, z) < -0.15) return false;
    if (layout.collider.hasOverlap(x, z, 0.42)) return false;
    return true;
  };

  const heroBuffer: BeachHeroPos[] = [
    { x: 0, z: 0, alive: false },
    { x: 0, z: 0, alive: false },
  ];

  const update = (
    dt: number,
    elapsed: number,
    p1: BeachHeroPos,
    p2: BeachHeroPos,
    inDungeon: boolean
  ) => {
    root.visible = !inDungeon;
    if (inDungeon) return;

    // Skip heavy per-frame beach animation when player is far outside Praia Distante
    const nearBeach = Math.hypot(p1.x - -134, p1.z - 262) < 125;
    if (!nearBeach) return;

    // 1. Palm tree breeze sway
    for (let i = 0; i < animatedPalms.length; i++) {
      const palm = animatedPalms[i];
      const swayA = Math.sin(elapsed * 1.45 + palm.phase) * palm.amp;
      const swayB = Math.cos(elapsed * 2.15 + palm.phase * 1.3) * (palm.amp * 0.45);
      palm.crown.rotation.x = palm.baseTiltX + swayA;
      palm.crown.rotation.z = palm.baseTiltZ + swayB;
    }

    // 2. Offshore sea rock, shipwreck & beached whale surf foam pulse
    for (let i = 0; i < foamRings.length; i++) {
      const f = foamRings[i];
      const wave = 0.5 + 0.5 * Math.sin(elapsed * f.speed + f.phase);
      const s = f.baseScale * (0.94 + wave * 0.16);
      f.mesh.scale.set(s, 1, s);
      f.mat.opacity = 0.36 + (1 - wave * 0.52) * 0.46;
    }

    // 3. Gently bobbing shipwreck floating planks & barrel
    for (let i = 0; i < floatingDebris.length; i++) {
      const d = floatingDebris[i];
      d.mesh.position.y = d.baseY + Math.sin(elapsed * 1.7 + d.phase) * d.bobAmp;
      d.mesh.rotation.z = d.baseRoll + Math.sin(elapsed * 1.3 + d.phase) * 0.08;
      d.mesh.rotation.x = d.basePitch + Math.cos(elapsed * 1.5 + d.phase) * 0.06;
    }

    // 4. Interactive Crabs (Wander -> Flee -> Burrow -> Hidden -> Emerge)
    heroBuffer[0].x = p1.x;
    heroBuffer[0].z = p1.z;
    heroBuffer[0].alive = p1.alive;
    heroBuffer[1].x = p2.x;
    heroBuffer[1].z = p2.z;
    heroBuffer[1].alive = p2.alive;

    for (let i = 0; i < crabs.length; i++) {
      const c = crabs[i];
      const res = stepBeachCrab(c.state, dt, heroBuffer, canCrabStepTo);
      const gy = groundHeightAt(c.state.x, c.state.z);
      if (res.emitSandPuff) {
        spawnSandBurst(c.state.x, gy, c.state.z, res.puffStrength);
      }

      c.root.position.set(c.state.x, gy, c.state.z);
      const buried = c.state.phase === 'hidden';
      c.body.visible = !buried;
      c.burrowMark.visible =
        c.state.phase === 'burrowing' || c.state.phase === 'hidden' || c.state.phase === 'emerging';

      if (!buried) {
        const sinkY = -c.state.burrowProgress * 0.58;
        const wiggle =
          c.state.phase === 'burrowing' || c.state.phase === 'emerging'
            ? Math.sin(c.state.gaitPhase * 1.4) * 0.22
            : 0;
        c.body.position.set(0, sinkY, 0);
        c.body.rotation.y = c.state.facingYaw + wiggle;

        // Articulated scuttling leg & defensive pincer animation
        const gait = Math.sin(c.state.gaitPhase);
        const legAmp = c.state.speed > 0.1 || c.state.phase === 'burrowing' ? 0.28 : 0.04;
        c.leftLegs.rotation.z = gait * legAmp;
        c.rightLegs.rotation.z = -gait * legAmp;
        const clawRaise = c.state.phase === 'flee' ? 0.36 : 0.08 + Math.sin(elapsed * 2.5 + i) * 0.05;
        c.clawL.rotation.x = -clawRaise;
        c.clawR.rotation.x = -clawRaise;
      }
    }

    // 5. Sand-puff particles update
    let anyActive = false;
    for (let i = 0; i < MAX_SAND_PUFFS; i++) {
      const p = sandPuffs[i];
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        _dummy.position.set(0, -99, 0);
        _dummy.scale.setScalar(0.001);
        _dummy.updateMatrix();
        sandMesh.setMatrixAt(i, _dummy.matrix);
        anyActive = true;
        continue;
      }
      anyActive = true;
      p.vy -= 7.8 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      const frac = 1 - p.life / p.maxLife;
      _vA.set(p.x, p.y, p.z);
      _dummy.position.copy(_vA);
      _dummy.rotation.set(p.life * 6, p.life * 5, 0);
      _dummy.scale.setScalar(Math.max(0.01, p.scale * frac));
      _dummy.updateMatrix();
      sandMesh.setMatrixAt(i, _dummy.matrix);
    }
    if (anyActive) {
      sandMesh.instanceMatrix.needsUpdate = true;
    }
  };

  const getCrabSnapshot = () =>
    crabs.map((c) => ({
      id: c.state.id,
      x: c.state.x,
      z: c.state.z,
      phase: c.state.phase,
    }));

  const dispose = () => {
    scene.remove(root);
    for (let i = 0; i < disposables.length; i++) {
      disposables[i].dispose();
    }
  };

  return { update, getCrabSnapshot, dispose };
}
