import * as THREE from 'three';
import type { EnemyArchetype } from './types';
import { groundHeightAt, sampleWorldGeo } from './worldMap';

export type FootprintKind = 'boot' | 'talon' | 'paw';

export interface FootprintStrideTracker {
  initialized: boolean;
  lastX: number;
  lastZ: number;
  strideAccum: number;
  nextSide: -1 | 1;
}

export interface FootprintEmitStep {
  x: number;
  z: number;
  yaw: number;
  side: -1 | 1;
}

export interface EnemyFootprintProfile {
  kind: FootprintKind;
  strideDistance: number;
  lateralOffset: number;
  scale: number;
  lifetime: number;
}

const MAX_TELEPORT_SKIP_DIST = 7.5;
const MAX_EMITS_PER_FRAME = 2;

export const DEFAULT_PLAYER_FOOTPRINT_LIFETIME = 6.5;
export const DEFAULT_BOSS_FOOTPRINT_LIFETIME = 7.5;

export function createFootprintStrideTracker(): FootprintStrideTracker {
  return {
    initialized: false,
    lastX: 0,
    lastZ: 0,
    strideAccum: 0,
    nextSide: 1,
  };
}

/**
 * Pure surface predicate: returns true whenever (x, z) is dry/damp coastal beach sand
 * (Praia Distante `sw_highlands`, coastal sandy beach rims, or desert sand) and NOT
 * inside a dungeon, on a bridge deck, or submerged in water.
 */
export function isBeachSandAt(x: number, z: number, inDungeon: boolean): boolean {
  if (inDungeon) return false;
  const geo = sampleWorldGeo(x, z);
  if (!geo.isLand || geo.onBridge) return false;
  if (geo.region === 'sw_highlands') return true;
  if (geo.region === 'desert_ruins') return true;
  if (
    geo.region !== 'frost' &&
    geo.region !== 'volcanic' &&
    geo.region !== 'abyss_island' &&
    geo.region !== 'swamp_forest' &&
    geo.landValue < 0.54
  ) {
    return true;
  }
  return false;
}

/**
 * Maps enemy archetypes to matching sand footprint shapes, stride lengths, and lifetimes.
 */
export function getFootprintProfileForEnemy(
  archetype: EnemyArchetype,
  isBoss: boolean,
  isEpicBoss: boolean
): EnemyFootprintProfile {
  if (archetype === 'cursed_avian_hero' || isEpicBoss) {
    return {
      kind: 'talon',
      strideDistance: 1.5,
      lateralOffset: 0.42,
      scale: 1.38,
      lifetime: DEFAULT_BOSS_FOOTPRINT_LIFETIME,
    };
  }
  if (archetype === 'amber_wolf' || archetype === 'dire_wolf' || archetype === 'briar_hound') {
    return {
      kind: 'paw',
      strideDistance: 0.78,
      lateralOffset: 0.18,
      scale: archetype === 'dire_wolf' ? 0.66 : 0.54,
      lifetime: 5.8,
    };
  }
  if (archetype === 'goblin_dagger' || archetype === 'goblin_spear' || archetype === 'goblin_raider') {
    return {
      kind: 'boot',
      strideDistance: 0.72,
      lateralOffset: 0.16,
      scale: 0.5,
      lifetime: 5.8,
    };
  }
  if (
    isBoss ||
    archetype === 'corrupted_idol' ||
    archetype === 'dungeon_warden' ||
    archetype === 'ember_brute' ||
    archetype === 'swamp_abomination' ||
    archetype === 'village_bell_giant' ||
    archetype === 'final_boss'
  ) {
    return {
      kind: 'boot',
      strideDistance: 1.28,
      lateralOffset: 0.34,
      scale: 1.12,
      lifetime: DEFAULT_BOSS_FOOTPRINT_LIFETIME,
    };
  }
  return {
    kind: 'boot',
    strideDistance: 0.88,
    lateralOffset: 0.22,
    scale: 0.68,
    lifetime: DEFAULT_PLAYER_FOOTPRINT_LIFETIME,
  };
}

/**
 * Pure smooth opacity curve for sand footprints:
 * - Quick stamp-in (0..0.08s)
 * - Crisp hold phase (first 38% of lifetime)
 * - Smooth wind-blown fade-out to 0 over remaining 62% of lifetime
 */
export function computeFootprintFadeAlpha(age: number, lifetime: number, baseOpacity = 1): number {
  if (lifetime <= 0 || age < 0 || age >= lifetime) return 0;
  const frac = age / lifetime;
  if (age < 0.08) {
    const t = age / 0.08;
    return baseOpacity * (0.65 + 0.35 * t);
  }
  const holdFrac = 0.38;
  if (frac <= holdFrac) {
    return baseOpacity;
  }
  const fadeT = (frac - holdFrac) / (1 - holdFrac);
  const smooth = 1 - fadeT * fadeT * (3 - 2 * fadeT);
  return Math.max(0, baseOpacity * smooth);
}

/**
 * Pure stride accumulator that converts continuous ground displacement into alternating
 * left/right footprint emissions aligned to actual travel direction.
 * Skips teleports (large single-frame jumps) cleanly.
 */
export function advanceFootprintStride(
  tracker: FootprintStrideTracker,
  x: number,
  z: number,
  strideDistance: number,
  lateralOffset: number
): FootprintEmitStep[] {
  if (!tracker.initialized) {
    tracker.initialized = true;
    tracker.lastX = x;
    tracker.lastZ = z;
    tracker.strideAccum = 0;
    return [];
  }

  const dx = x - tracker.lastX;
  const dz = z - tracker.lastZ;
  const dist = Math.hypot(dx, dz);

  if (dist > MAX_TELEPORT_SKIP_DIST) {
    tracker.lastX = x;
    tracker.lastZ = z;
    tracker.strideAccum = 0;
    return [];
  }

  if (dist < 0.002) {
    return [];
  }

  const moveYaw = Math.atan2(dx, dz);
  const startX = tracker.lastX;
  const startZ = tracker.lastZ;
  tracker.lastX = x;
  tracker.lastZ = z;

  const safeStride = Math.max(0.25, strideDistance);
  tracker.strideAccum += dist;
  if (tracker.strideAccum < safeStride) {
    return [];
  }

  const emits: FootprintEmitStep[] = [];
  // Perpendicular lateral axis for alternating left/right feet
  const rightX = Math.cos(moveYaw);
  const rightZ = -Math.sin(moveYaw);
  const invDist = 1 / dist;
  let emitted = 0;

  while (tracker.strideAccum >= safeStride && emitted < MAX_EMITS_PER_FRAME) {
    tracker.strideAccum -= safeStride;
    const along = Math.max(0, Math.min(dist, dist - tracker.strideAccum));
    const px = startX + dx * invDist * along;
    const pz = startZ + dz * invDist * along;
    const side = tracker.nextSide;
    tracker.nextSide = side === 1 ? -1 : 1;

    emits.push({
      x: px + rightX * lateralOffset * side,
      z: pz + rightZ * lateralOffset * side,
      yaw: moveYaw,
      side,
    });
    emitted++;
  }

  if (tracker.strideAccum >= safeStride) {
    tracker.strideAccum = tracker.strideAccum % safeStride;
  }

  return emits;
}

// ============================================================================
// SIMPLE BLACK-CIRCLE SAND FOOTPRINT INSTANCED POOL RENDERER
// ============================================================================

interface FootprintSlot {
  active: boolean;
  x: number;
  y: number;
  z: number;
  age: number;
  lifetime: number;
  baseOpacity: number;
}

interface FootprintPool {
  kind: FootprintKind;
  maxCount: number;
  cursor: number;
  slots: FootprintSlot[];
  mesh: THREE.InstancedMesh;
  alphaAttr: THREE.InstancedBufferAttribute;
  alphaArray: Float32Array;
  material: THREE.MeshBasicMaterial;
}

const _upVec = new THREE.Vector3(0, 1, 0);
const _normalVec = new THREE.Vector3(0, 1, 0);
const _slopeQuat = new THREE.Quaternion();
const _yawQuat = new THREE.Quaternion();
const _finalQuat = new THREE.Quaternion();
const _posVec = new THREE.Vector3();
const _scaleVec = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();

function createInstancedFootprintMaterial(): THREE.MeshBasicMaterial {
  const mat = new THREE.MeshBasicMaterial({
    color: 0x000000,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute float aAlpha;
varying float vInstanceAlpha;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vInstanceAlpha = aAlpha;`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying float vInstanceAlpha;`
      )
      .replace(
        '#include <dithering_fragment>',
        `if (vInstanceAlpha <= 0.005) discard;
gl_FragColor.a *= vInstanceAlpha;
#include <dithering_fragment>`
      );
  };
  mat.customProgramCacheKey = () => 'sand_footprint_black_circle_alpha_v1';
  return mat;
}

export class SandFootprintSystem {
  private pools: Record<FootprintKind, FootprintPool>;
  private activeCount = 0;

  constructor(private scene: THREE.Scene) {
    this.pools = {
      boot: this.createPool('boot', 140),
      talon: this.createPool('talon', 64),
      paw: this.createPool('paw', 80),
    };
  }

  private createPool(kind: FootprintKind, maxCount: number): FootprintPool {
    // Simple circular foot mark (radius 0.14 => diameter 0.28m at scale 1.0, matching character foot size)
    const geo = new THREE.CircleGeometry(0.14, 16);
    geo.rotateX(-Math.PI / 2);

    const alphaArray = new Float32Array(maxCount);
    const alphaAttr = new THREE.InstancedBufferAttribute(alphaArray, 1);
    alphaAttr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aAlpha', alphaAttr);

    const material = createInstancedFootprintMaterial();
    const mesh = new THREE.InstancedMesh(geo, material, maxCount);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.renderOrder = 2;

    const slots: FootprintSlot[] = [];
    _posVec.set(0, -500, 0);
    _finalQuat.identity();
    _scaleVec.set(0, 0, 0);
    _mat4.compose(_posVec, _finalQuat, _scaleVec);

    for (let i = 0; i < maxCount; i++) {
      slots.push({
        active: false,
        x: 0,
        y: -500,
        z: 0,
        age: 0,
        lifetime: DEFAULT_PLAYER_FOOTPRINT_LIFETIME,
        baseOpacity: 1,
      });
      alphaArray[i] = 0;
      mesh.setMatrixAt(i, _mat4);
    }
    mesh.instanceMatrix.needsUpdate = true;
    alphaAttr.needsUpdate = true;
    this.scene.add(mesh);

    return {
      kind,
      maxCount,
      cursor: 0,
      slots,
      mesh,
      alphaAttr,
      alphaArray,
      material,
    };
  }

  /**
   * Stamps a single circular black footprint aligned to the terrain slope at (x, z).
   */
  public spawn(
    kind: FootprintKind,
    x: number,
    z: number,
    yaw: number,
    _side: -1 | 1,
    scale = 0.9,
    lifetime = DEFAULT_PLAYER_FOOTPRINT_LIFETIME,
    baseOpacity = 0.92
  ): void {
    const pool = this.pools[kind];
    const idx = pool.cursor;
    pool.cursor = (pool.cursor + 1) % pool.maxCount;

    const slot = pool.slots[idx];
    const gy = groundHeightAt(x, z);

    // Estimate exact terrain slope normal via central finite differences so decals hug beach dunes cleanly
    const eps = 0.32;
    const hL = groundHeightAt(x - eps, z);
    const hR = groundHeightAt(x + eps, z);
    const hD = groundHeightAt(x, z - eps);
    const hU = groundHeightAt(x, z + eps);
    _normalVec.set(hL - hR, 2 * eps, hD - hU).normalize();

    _slopeQuat.setFromUnitVectors(_upVec, _normalVec);
    _yawQuat.setFromAxisAngle(_upVec, yaw);
    _finalQuat.copy(_slopeQuat).multiply(_yawQuat);

    // Slightly offset above terrain surface along normal to avoid any Z-fighting
    _posVec.set(
      x + _normalVec.x * 0.025,
      gy + _normalVec.y * 0.025,
      z + _normalVec.z * 0.025
    );

    _scaleVec.set(scale, 1, scale);

    _mat4.compose(_posVec, _finalQuat, _scaleVec);
    pool.mesh.setMatrixAt(idx, _mat4);
    pool.mesh.instanceMatrix.needsUpdate = true;

    slot.active = true;
    slot.x = x;
    slot.y = gy;
    slot.z = z;
    slot.age = 0;
    slot.lifetime = Math.max(0.5, lifetime);
    slot.baseOpacity = baseOpacity;

    pool.alphaArray[idx] = computeFootprintFadeAlpha(0, slot.lifetime, slot.baseOpacity);
    pool.alphaAttr.needsUpdate = true;
  }

  public update(dt: number): void {
    let totalActive = 0;
    const poolList = [this.pools.boot, this.pools.talon, this.pools.paw];

    for (let pIdx = 0; pIdx < poolList.length; pIdx++) {
      const pool = poolList[pIdx];
      let alphaDirty = false;
      let matrixDirty = false;

      for (let i = 0; i < pool.maxCount; i++) {
        const slot = pool.slots[i];
        if (!slot.active) continue;

        slot.age += dt;
        if (slot.age >= slot.lifetime) {
          slot.active = false;
          pool.alphaArray[i] = 0;
          alphaDirty = true;

          _posVec.set(0, -500, 0);
          _finalQuat.identity();
          _scaleVec.set(0, 0, 0);
          _mat4.compose(_posVec, _finalQuat, _scaleVec);
          pool.mesh.setMatrixAt(i, _mat4);
          matrixDirty = true;
          continue;
        }

        totalActive++;
        const nextAlpha = computeFootprintFadeAlpha(slot.age, slot.lifetime, slot.baseOpacity);
        if (Math.abs(nextAlpha - pool.alphaArray[i]) > 0.002) {
          pool.alphaArray[i] = nextAlpha;
          alphaDirty = true;
        }
      }

      if (alphaDirty) pool.alphaAttr.needsUpdate = true;
      if (matrixDirty) pool.mesh.instanceMatrix.needsUpdate = true;
    }

    this.activeCount = totalActive;
  }

  public clearAll(): void {
    const poolList = [this.pools.boot, this.pools.talon, this.pools.paw];
    _posVec.set(0, -500, 0);
    _finalQuat.identity();
    _scaleVec.set(0, 0, 0);
    _mat4.compose(_posVec, _finalQuat, _scaleVec);

    for (const pool of poolList) {
      for (let i = 0; i < pool.maxCount; i++) {
        pool.slots[i].active = false;
        pool.alphaArray[i] = 0;
        pool.mesh.setMatrixAt(i, _mat4);
      }
      pool.mesh.instanceMatrix.needsUpdate = true;
      pool.alphaAttr.needsUpdate = true;
    }
    this.activeCount = 0;
  }

  public getActiveCount(): number {
    return this.activeCount;
  }

  public dispose(): void {
    const poolList = [this.pools.boot, this.pools.talon, this.pools.paw];
    for (const pool of poolList) {
      this.scene.remove(pool.mesh);
      pool.mesh.geometry.dispose();
      pool.material.dispose();
    }
  }
}
