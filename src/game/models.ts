import * as THREE from 'three';
import {
  BiomeId,
  ConsumableType,
  CosmeticItem,
  CosmeticSlot,
  ElementType,
  EnemyArchetype,
  HeroClassId,
  LivingJarVariant,
  PoiType,
  Rarity,
  RingItem,
  WeaponItem,
} from './types';
import { COSMETICS_CATALOG, RARITY_COLORS, RINGS_CATALOG, WEAPONS_CATALOG } from './data';
import { createCommonStraightSwordModel } from './commonSwordsModels';
import { createCommonSpearModel } from './commonSpearsModels';
import { createUncommonSpearModel } from './uncommonSpearsModels';
import { createRareSpearModel } from './rareSpearsModels';
import { createCommonAxeModel } from './commonAxesModels';
import { createUncommonAxeModel } from './uncommonAxesModels';
import { createRareAxeModel } from './rareAxesModels';
import { createUncommonSwordModel } from './uncommonSwordsModels';
import { createCommonDaggerModel } from './commonDaggersModels';
import { createUncommonDaggerModel } from './uncommonDaggersModels';
import { createRareDaggerModel } from './rareDaggersModels';
import { createCommonStaffModel } from './commonStaffsModels';
import { createUncommonStaffModel } from './uncommonStaffsModels';
import { createRareSwordModel } from './rareSwordsModels';
import type { WorldRegionId } from './worldMap';
import { attachWorldCloudShadow } from './cloudShadows';
import { createCursedAvianHeroModel } from './cursedHeroModel';
import { createDesertJudgeModel, DesertJudgeRigHandles } from './desertJudgeModel';
import { createZombieMageModel } from './zombieMageModel';
import { createBastionColossusModel, createRustedColossusClubModel } from './bastionBossModel';
import { createSwampWraithMothModel, SwampWraithRigHandles } from './swampWraithModel';
import { createSwampAmberWispModel, SwampAmberWispRigHandles } from './swampAmberWispModel';
import { createSwampCaveGhostModel, SwampCaveGhostRigHandles } from './swampCaveGhostModel';
import { createSwampStalkerModel, SwampStalkerRigHandles } from './swampStalkerModel';
import { createSwampClotHostModel, SwampClotHostRigHandles } from './swampClotHostModel';
import { createSwampWormModel, SwampWormRigHandles } from './swampWormModel';
import { createBellGiantModel, BellGiantRigHandles } from './bellGiantModel';
import { createFishmanDaggerModel, FishmanDaggerRigHandles } from './fishmanDaggerModel';
import { createWarriorKnightModel } from './warriorKnightModel';
import { createMageHeroModel } from './mageHeroModel';
import { createNinjaHeroModel } from './ninjaHeroModel';
import { createPaladinHeroModel } from './paladinHeroModel';

export interface RigHandles {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  torsoPivot?: THREE.Group;
  headPivot: THREE.Group;
  capePivot?: THREE.Group;
  capeMidPivot?: THREE.Group;
  capeMesh?: THREE.Mesh;
  scarfTailPivot?: THREE.Group;
  armLPivot: THREE.Group;
  armRPivot: THREE.Group;
  elbowLPivot?: THREE.Group;
  elbowRPivot?: THREE.Group;
  legLPivot: THREE.Group;
  legRPivot: THREE.Group;
  kneeLPivot?: THREE.Group;
  kneeRPivot?: THREE.Group;
  weaponPivot: THREE.Group;
  wingLPivot?: THREE.Group;
  wingRPivot?: THREE.Group;
  tailPivot?: THREE.Group;
  jawPivot?: THREE.Group;
  stunStarsGroup?: THREE.Group;
  groundWeaponGroup?: THREE.Group;
  isQuadruped?: boolean;
  cosmeticAnchors?: {
    headSocket: THREE.Group;
    cloakSocket: THREE.Group;
    shoulderLSocket: THREE.Group;
    shoulderRSocket: THREE.Group;
  };
  hitMeshes: THREE.Mesh[];
  contactShadow: THREE.Mesh;
  baseScale: number;
  jarRig?: {
    variant: LivingJarVariant;
    potGroup: THREE.Group;
    lidGroup: THREE.Group;
    crackMat: THREE.MeshStandardMaterial;
    lidGlowMat: THREE.MeshStandardMaterial;
    hpBarGroup: THREE.Group;
    hpFillMesh: THREE.Mesh;
    hpBarWidth: number;
    standLiftY: number;
    jarHeight: number;
    jarRadius: number;
    armAnchorX: number;
    armAnchorY: number;
    legAnchorX: number;
    legAnchorY: number;
  };
  cursedHeroRig?: {
    weaponPivotL: THREE.Group;
    weaponPivotR: THREE.Group;
    wingOuterL: THREE.Group;
    wingOuterR: THREE.Group;
    bladeAuraL: THREE.Mesh;
    bladeAuraR: THREE.Mesh;
    blackLightRimMat: THREE.MeshBasicMaterial;
    blackLightVioletMat: THREE.MeshBasicMaterial;
    spectralShroudMat: THREE.MeshStandardMaterial;
    auraRingMat: THREE.MeshBasicMaterial;
    ghostWisps: THREE.Mesh[];
  };
  zombieMageRig?: {
    staffGemMat: THREE.MeshStandardMaterial;
    staffHaloMesh: THREE.Mesh;
    staffHaloMat: THREE.MeshBasicMaterial;
    tatteredHemMeshes: THREE.Mesh[];
  };
  bastionBossRig?: {
    capeStrips: THREE.Group[];
    clubGroup: THREE.Group;
  };
  swampWraithRig?: SwampWraithRigHandles;
  swampAmberWispRig?: SwampAmberWispRigHandles;
  swampCaveGhostRig?: SwampCaveGhostRigHandles;
  swampStalkerRig?: SwampStalkerRigHandles;
  swampClotHostRig?: SwampClotHostRigHandles;
  swampWormRig?: SwampWormRigHandles;
  bellGiantRig?: BellGiantRigHandles;
  fishmanDaggerRig?: FishmanDaggerRigHandles;
  desertJudgeRig?: DesertJudgeRigHandles;
  potionRig?: PotionFlaskRig;
}

export interface PotionFlaskRig {
  group: THREE.Group;
  liquidMat: THREE.MeshStandardMaterial;
  meniscusMat: THREE.MeshStandardMaterial;
  offhandToHide?: THREE.Object3D[];
  baseOffhandPos?: Array<{ x: number; y: number; z: number }>;
}

let sharedPotionGeos: {
  glassBody: THREE.SphereGeometry;
  liquidCore: THREE.SphereGeometry;
  liquidMeniscus: THREE.SphereGeometry;
  neck: THREE.CylinderGeometry;
  collar: THREE.TorusGeometry;
  stopper: THREE.CylinderGeometry;
  band: THREE.TorusGeometry;
} | null = null;
let sharedPotionGlassMat: THREE.MeshStandardMaterial | null = null;
let sharedPotionMetalMat: THREE.MeshStandardMaterial | null = null;
let sharedPotionCorkMat: THREE.MeshStandardMaterial | null = null;
let sharedPotionStrapMat: THREE.MeshStandardMaterial | null = null;

function attachPotionFlaskRig(
  rig: RigHandles,
  offhandToHide?: THREE.Object3D[]
): RigHandles {
  const parent = rig.elbowLPivot ?? rig.armLPivot;
  if (!sharedPotionGeos) {
    sharedPotionGeos = {
      glassBody: new THREE.SphereGeometry(0.088, 12, 10),
      liquidCore: new THREE.SphereGeometry(0.072, 10, 8),
      liquidMeniscus: new THREE.SphereGeometry(0.062, 10, 6),
      neck: new THREE.CylinderGeometry(0.032, 0.044, 0.085, 10),
      collar: new THREE.TorusGeometry(0.036, 0.009, 6, 12),
      stopper: new THREE.CylinderGeometry(0.028, 0.024, 0.032, 8),
      band: new THREE.TorusGeometry(0.086, 0.007, 5, 12),
    };
    sharedPotionGlassMat = new THREE.MeshStandardMaterial({
      color: 0x1e2430,
      transparent: true,
      opacity: 0.42,
      roughness: 0.14,
      metalness: 0.16,
      depthWrite: false,
    });
    sharedPotionMetalMat = new THREE.MeshStandardMaterial({
      color: 0x9ca3af,
      roughness: 0.34,
      metalness: 0.8,
    });
    sharedPotionCorkMat = new THREE.MeshStandardMaterial({
      color: 0x5c4028,
      roughness: 0.9,
      metalness: 0.04,
    });
    sharedPotionStrapMat = new THREE.MeshStandardMaterial({
      color: 0x2b2018,
      roughness: 0.88,
      metalness: 0.05,
    });
  }

  const group = new THREE.Group();
  group.name = 'heroPotionFlask';
  group.visible = false;
  // Nestled cleanly in the left hand palm/gauntlet center (matches Knight, Mage, Ninja, Paladin)
  group.position.set(0.01, -0.22, 0.092);

  // Per-hero liquid materials so P1 and P2 can drink HP (ruby) or MP (sapphire) independently without PointLights
  const liquidMat = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    emissive: 0xdc2626,
    emissiveIntensity: 1.15,
    roughness: 0.22,
    metalness: 0.05,
  });
  const meniscusMat = new THREE.MeshStandardMaterial({
    color: 0xfda4af,
    emissive: 0xf43f5e,
    emissiveIntensity: 1.35,
    roughness: 0.16,
    metalness: 0.08,
  });

  const liquidCore = new THREE.Mesh(sharedPotionGeos.liquidCore, liquidMat);
  liquidCore.scale.set(1.0, 0.8, 1.0);
  liquidCore.position.set(0, -0.014, 0);

  const meniscus = new THREE.Mesh(sharedPotionGeos.liquidMeniscus, meniscusMat);
  meniscus.scale.set(1.0, 0.22, 1.0);
  meniscus.position.set(0, 0.036, 0);

  const glassBody = new THREE.Mesh(sharedPotionGeos.glassBody, sharedPotionGlassMat!);
  glassBody.scale.set(1.0, 0.92, 1.0);

  const neck = new THREE.Mesh(sharedPotionGeos.neck, sharedPotionGlassMat!);
  neck.position.set(0, 0.095, 0);

  const collar = new THREE.Mesh(sharedPotionGeos.collar, sharedPotionMetalMat!);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.132, 0);

  const stopper = new THREE.Mesh(sharedPotionGeos.stopper, sharedPotionCorkMat!);
  stopper.position.set(0, 0.15, 0);

  const band = new THREE.Mesh(sharedPotionGeos.band, sharedPotionStrapMat!);
  band.rotation.x = Math.PI / 2;
  band.position.set(0, -0.002, 0);

  group.add(liquidCore, meniscus, glassBody, neck, collar, stopper, band);
  parent.add(group);

  rig.potionRig = {
    group,
    liquidMat,
    meniscusMat,
    offhandToHide: offhandToHide && offhandToHide.length > 0 ? offhandToHide : undefined,
    baseOffhandPos:
      offhandToHide && offhandToHide.length > 0
        ? offhandToHide.map((o) => ({ x: o.position.x, y: o.position.y, z: o.position.z }))
        : undefined,
  };
  return rig;
}

// Shared procedural bump & grain textures
let sharedStoneBump: THREE.CanvasTexture | null = null;
let sharedClothBump: THREE.CanvasTexture | null = null;
let sharedBlossomRuinMats: { stoneMat: THREE.MeshStandardMaterial; mossMat: THREE.MeshStandardMaterial } | null = null;

function hash2d(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function getBlossomAncientEarthMossMaterials(maxAnisotropy = 8): {
  stoneMat: THREE.MeshStandardMaterial;
  mossMat: THREE.MeshStandardMaterial;
} {
  if (sharedBlossomRuinMats) return sharedBlossomRuinMats;

  const size = 512;
  const tau = Math.PI * 2;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;
  const aImg = aCtx.createImageData(size, size);
  const aData = aImg.data;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;
  const bImg = bCtx.createImageData(size, size);
  const bData = bImg.data;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(size, size);
  const rData = rImg.data;

  const rows = 8;
  const cols = 4;

  for (let py = 0; py < size; py++) {
    const ny = py / size;
    for (let px = 0; px < size; px++) {
      const nx = px / size;

      // Seamless multi-frequency ancient compacted earth & weathered sandstone grain
      const macro =
        Math.sin(nx * tau * 2 + Math.cos(ny * tau * 2) * 0.9) * 0.5 +
        Math.cos(ny * tau * 3 - Math.sin(nx * tau * 2) * 0.7) * 0.5;
      const mid =
        Math.sin(nx * tau * 7 + ny * tau * 5) * Math.cos(nx * tau * 6 - ny * tau * 8);
      const fine =
        Math.sin(nx * tau * 19 + ny * tau * 17) * 0.55 +
        Math.cos(nx * tau * 31 - ny * tau * 29) * 0.45;
      const streak =
        Math.sin(nx * tau * 9 + Math.sin(ny * tau * 2) * 0.45) *
        (0.5 + 0.5 * Math.cos(ny * tau * 3 + 0.8));

      // Eroded ancient earthen-stone block courses with organic wobbled mortar seams
      const wobY = ny + Math.sin(nx * tau * 5) * 0.008 + Math.cos(nx * tau * 11) * 0.004;
      const rowFloat = ((wobY % 1) + 1) % 1 * rows;
      const rowIdx = Math.floor(rowFloat);
      const rowFrac = rowFloat - rowIdx;

      const stagger = (rowIdx % 2) * 0.5;
      const wobX = nx + stagger / cols + Math.sin(ny * tau * 6 + rowIdx) * 0.011;
      const colFloat = ((wobX % 1) + 1) % 1 * cols;
      const colIdx = Math.floor(colFloat);
      const colFrac = colFloat - colIdx;

      const blockTint = (hash2d(rowIdx * 37.3 + colIdx * 91.7) - 0.5) * 20;
      const distY = Math.min(rowFrac, 1 - rowFrac);
      const distX = Math.min(colFrac, 1 - colFrac) * (rows / cols);
      const edgeDist = Math.min(distY, distX);
      const erosionJitter = (fine * 0.02 + mid * 0.025);
      const jointMask = Math.max(0, Math.min(1, 1 - (edgeDist + erosionJitter) / 0.085));

      // Organic moss growth concentrated in damp crevices, lower tiers & mottled patches
      const mossPatchNoise =
        Math.sin(nx * tau * 3 + 0.6) * Math.cos(ny * tau * 3 - 0.4) * 0.45 +
        Math.sin(nx * tau * 8 - ny * tau * 7) * 0.3 +
        Math.cos(nx * tau * 14 + ny * tau * 11) * 0.25;
      const seamMossBias = jointMask * (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(nx * tau * 10 + ny * tau * 6)));
      const mossRaw = mossPatchNoise * 0.55 + seamMossBias * 0.72 + macro * 0.14 - 0.16;
      const mossAmount = Math.max(0, Math.min(1, mossRaw * 2.15));
      const dampHalo = Math.max(0, Math.min(1, (mossRaw + 0.18) * 2.0)) * (1 - mossAmount * 0.75);

      // Base ancient weathered earth/ochre-umber palette
      let r = 122 + blockTint + macro * 13 + mid * 9 + fine * 7 - streak * 8;
      let g = 99 + blockTint * 0.85 + macro * 10 + mid * 7 + fine * 6 - streak * 7;
      let b = 71 + blockTint * 0.65 + macro * 7 + mid * 5 + fine * 4 - streak * 5;

      // Darken eroded ancient mortar & damp soil halo around moss
      const creviceDarken = jointMask * 0.46 + dampHalo * 0.22;
      r *= 1 - creviceDarken;
      g *= 1 - creviceDarken * 0.96;
      b *= 1 - creviceDarken * 1.04;

      // Blend rich earthy moss & lichen over ancient soil-stone
      if (mossAmount > 0.01) {
        const mossTone = 0.5 + 0.5 * fine;
        const mr = 58 + mossTone * 42 + mid * 10;
        const mg = 94 + mossTone * 50 + mid * 12;
        const mb = 28 + mossTone * 22;
        r = r * (1 - mossAmount) + mr * mossAmount;
        g = g * (1 - mossAmount) + mg * mossAmount;
        b = b * (1 - mossAmount) + mb * mossAmount;
      }

      const o = (py * size + px) * 4;
      aData[o] = Math.max(0, Math.min(255, Math.round(r)));
      aData[o + 1] = Math.max(0, Math.min(255, Math.round(g)));
      aData[o + 2] = Math.max(0, Math.min(255, Math.round(b)));
      aData[o + 3] = 255;

      // Height / Bump: deep mortar seams, pitted ancient earth, slightly raised velvety moss tufts
      const heightVal = Math.max(
        0,
        Math.min(
          255,
          Math.round(142 + macro * 18 + mid * 14 + fine * 14 - jointMask * 84 + mossAmount * 36)
        )
      );
      bData[o] = heightVal;
      bData[o + 1] = heightVal;
      bData[o + 2] = heightVal;
      bData[o + 3] = 255;

      // Roughness: dusty ancient earth & velvety moss are matte, worn stone faces slightly smoother
      const roughVal = Math.max(
        150,
        Math.min(
          250,
          Math.round(206 - blockTint * 0.4 + jointMask * 26 + mossAmount * 32 - fine * 10)
        )
      );
      rData[o] = roughVal;
      rData[o + 1] = roughVal;
      rData[o + 2] = roughVal;
      rData[o + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  // Add subtle wrapped ancient soil stains, tiny grit pebbles & mossy spore clusters
  for (let i = 0; i < 65; i++) {
    const sx = hash2d(i * 19.3 + 1) * size;
    const sy = hash2d(i * 31.7 + 3) * size;
    const rad = 10 + hash2d(i * 7.9) * 24;
    const isMossSpot = i % 3 !== 0;
    for (let oy = -1; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        const cx = sx + ox * size;
        const cy = sy + oy * size;
        const grad = aCtx.createRadialGradient(cx, cy, 1, cx, cy, rad);
        if (isMossSpot) {
          grad.addColorStop(0, 'rgba(72, 110, 32, 0.36)');
          grad.addColorStop(0.55, 'rgba(54, 84, 24, 0.18)');
          grad.addColorStop(1, 'rgba(54, 84, 24, 0)');
        } else {
          grad.addColorStop(0, 'rgba(66, 48, 32, 0.30)');
          grad.addColorStop(1, 'rgba(66, 48, 32, 0)');
        }
        aCtx.fillStyle = grad;
        aCtx.beginPath();
        aCtx.arc(cx, cy, rad, 0, tau);
        aCtx.fill();
      }
    }
  }

  const mapTex = new THREE.CanvasTexture(albedoCanvas);
  mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping;
  mapTex.repeat.set(1.5, 1.5);
  mapTex.colorSpace = THREE.SRGBColorSpace;
  mapTex.anisotropy = maxAnisotropy;
  mapTex.needsUpdate = true;

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.wrapS = bumpTex.wrapT = THREE.RepeatWrapping;
  bumpTex.repeat.set(1.5, 1.5);
  bumpTex.colorSpace = THREE.NoColorSpace;
  bumpTex.anisotropy = maxAnisotropy;
  bumpTex.needsUpdate = true;

  const roughTex = new THREE.CanvasTexture(roughCanvas);
  roughTex.wrapS = roughTex.wrapT = THREE.RepeatWrapping;
  roughTex.repeat.set(1.5, 1.5);
  roughTex.colorSpace = THREE.NoColorSpace;
  roughTex.anisotropy = maxAnisotropy;
  roughTex.needsUpdate = true;

  // Dedicated velvety mossy earth cap texture for ruin ledges, tops & ground tufts
  const mSize = 256;
  const mCanvas = document.createElement('canvas');
  mCanvas.width = mSize;
  mCanvas.height = mSize;
  const mCtx = mCanvas.getContext('2d')!;
  const mImg = mCtx.createImageData(mSize, mSize);
  const mData = mImg.data;
  for (let py = 0; py < mSize; py++) {
    const ny = py / mSize;
    for (let px = 0; px < mSize; px++) {
      const nx = px / mSize;
      const cl =
        Math.sin(nx * tau * 5 + Math.cos(ny * tau * 4)) * 0.45 +
        Math.sin(nx * tau * 13 - ny * tau * 11) * 0.35 +
        Math.cos(nx * tau * 23 + ny * tau * 19) * 0.2;
      const o = (py * mSize + px) * 4;
      mData[o] = Math.max(0, Math.min(255, Math.round(74 + cl * 24)));
      mData[o + 1] = Math.max(0, Math.min(255, Math.round(112 + cl * 30)));
      mData[o + 2] = Math.max(0, Math.min(255, Math.round(36 + cl * 14)));
      mData[o + 3] = 255;
    }
  }
  mCtx.putImageData(mImg, 0, 0);
  const mossTex = new THREE.CanvasTexture(mCanvas);
  mossTex.wrapS = mossTex.wrapT = THREE.RepeatWrapping;
  mossTex.colorSpace = THREE.SRGBColorSpace;
  mossTex.anisotropy = maxAnisotropy;
  mossTex.needsUpdate = true;

  const stoneMat = attachWorldCloudShadow(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: mapTex,
      bumpMap: bumpTex,
      bumpScale: 0.14,
      roughnessMap: roughTex,
      roughness: 1.0,
      metalness: 0.04,
    }),
    0.9,
    maxAnisotropy
  );

  const mossMat = attachWorldCloudShadow(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: mossTex,
      bumpMap: bumpTex,
      bumpScale: 0.09,
      roughness: 0.94,
      metalness: 0.0,
    }),
    0.9,
    maxAnisotropy
  );

  sharedBlossomRuinMats = { stoneMat, mossMat };
  return sharedBlossomRuinMats;
}

interface MerchantPbrMaterials {
  woodMat: THREE.MeshStandardMaterial;
  darkWoodMat: THREE.MeshStandardMaterial;
  canopyMat: THREE.MeshStandardMaterial;
  curtainMat: THREE.MeshStandardMaterial;
  rustClothMat: THREE.MeshStandardMaterial;
  pouchMat: THREE.MeshStandardMaterial;
  barrelWoodMat: THREE.MeshStandardMaterial;
  ironMat: THREE.MeshStandardMaterial;
  clayMat: THREE.MeshStandardMaterial;
  glazeRedMat: THREE.MeshStandardMaterial;
  glazeOchreMat: THREE.MeshStandardMaterial;
  breadMat: THREE.MeshStandardMaterial;
  plinthMat: THREE.MeshStandardMaterial;
  glassGreenMat: THREE.MeshStandardMaterial;
  glassAmberMat: THREE.MeshStandardMaterial;
}

interface ContractPbrMaterials {
  stoneMat: THREE.MeshStandardMaterial;
  woodMat: THREE.MeshStandardMaterial;
  shingleMat: THREE.MeshStandardMaterial;
  parchmentMat: THREE.MeshStandardMaterial;
  bannerMat: THREE.MeshStandardMaterial;
  waxMat: THREE.MeshStandardMaterial;
  ironMat: THREE.MeshStandardMaterial;
  goldTrimMat: THREE.MeshStandardMaterial;
}

let sharedMerchantMats: MerchantPbrMaterials | null = null;
const sharedContractMatsByBiome = new Map<BiomeId, ContractPbrMaterials>();

function createProceduralWoodTextures(
  size: number,
  baseRgb: [number, number, number],
  plankCols: number,
  maxAnisotropy: number,
  repeat: [number, number] = [1, 1]
): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture; rough: THREE.CanvasTexture } {
  const tau = Math.PI * 2;
  const aCan = document.createElement('canvas');
  aCan.width = aCan.height = size;
  const aCtx = aCan.getContext('2d')!;
  const aImg = aCtx.createImageData(size, size);

  const bCan = document.createElement('canvas');
  bCan.width = bCan.height = size;
  const bCtx = bCan.getContext('2d')!;
  const bImg = bCtx.createImageData(size, size);

  const rCan = document.createElement('canvas');
  rCan.width = rCan.height = size;
  const rCtx = rCan.getContext('2d')!;
  const rImg = rCtx.createImageData(size, size);

  for (let py = 0; py < size; py++) {
    const ny = py / size;
    for (let px = 0; px < size; px++) {
      const nx = px / size;
      const colF = nx * plankCols;
      const colIdx = Math.floor(colF);
      const colFrac = colF - colIdx;
      const seamDist = Math.min(colFrac, 1 - colFrac);
      const seam = Math.max(0, Math.min(1, 1 - seamDist / 0.055));

      const plankTint = (hash2d(colIdx * 43.1 + 7.3) - 0.5) * 18;
      const knot = Math.exp(-Math.pow((colFrac - 0.52) * 5.2, 2) - Math.pow(((ny + colIdx * 0.37) % 1 - 0.45) * 6.5, 2));
      const grain =
        Math.sin(nx * tau * plankCols * 4 + Math.sin(ny * tau * 3 + colIdx) * 1.6 + knot * 4.2) * 0.55 +
        Math.cos(nx * tau * plankCols * 11 + ny * tau * 2) * 0.3 +
        Math.sin(nx * tau * 37 + ny * tau * 5) * 0.15;
      const wear = Math.sin(ny * tau * 2 + colIdx) * 0.5 + 0.5;

      const delta = plankTint + grain * 15 - knot * 22 - wear * 7;
      const darken = 1 - seam * 0.58;
      const r = Math.max(8, Math.min(245, Math.round((baseRgb[0] + delta) * darken)));
      const g = Math.max(8, Math.min(245, Math.round((baseRgb[1] + delta * 0.82) * darken)));
      const b = Math.max(8, Math.min(245, Math.round((baseRgb[2] + delta * 0.65) * darken)));

      const o = (py * size + px) * 4;
      aImg.data[o] = r;
      aImg.data[o + 1] = g;
      aImg.data[o + 2] = b;
      aImg.data[o + 3] = 255;

      const hVal = Math.max(0, Math.min(255, Math.round(145 + grain * 32 - seam * 95 - knot * 26)));
      bImg.data[o] = bImg.data[o + 1] = bImg.data[o + 2] = hVal;
      bImg.data[o + 3] = 255;

      const rVal = Math.max(155, Math.min(248, Math.round(205 - grain * 18 + seam * 30)));
      rImg.data[o] = rImg.data[o + 1] = rImg.data[o + 2] = rVal;
      rImg.data[o + 3] = 255;
    }
  }
  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const map = new THREE.CanvasTexture(aCan);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeat[0], repeat[1]);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const bump = new THREE.CanvasTexture(bCan);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(repeat[0], repeat[1]);
  bump.colorSpace = THREE.NoColorSpace;
  bump.anisotropy = maxAnisotropy;

  const rough = new THREE.CanvasTexture(rCan);
  rough.wrapS = rough.wrapT = THREE.RepeatWrapping;
  rough.repeat.set(repeat[0], repeat[1]);
  rough.colorSpace = THREE.NoColorSpace;
  rough.anisotropy = maxAnisotropy;

  return { map, bump, rough };
}

function createBurlapFabricTextures(
  size: number,
  baseRgb: [number, number, number],
  stainRgb: [number, number, number],
  stainStrength: number,
  maxAnisotropy: number
): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture; rough: THREE.CanvasTexture } {
  const tau = Math.PI * 2;
  const aCan = document.createElement('canvas');
  aCan.width = aCan.height = size;
  const aCtx = aCan.getContext('2d')!;
  const aImg = aCtx.createImageData(size, size);

  const bCan = document.createElement('canvas');
  bCan.width = bCan.height = size;
  const bCtx = bCan.getContext('2d')!;
  const bImg = bCtx.createImageData(size, size);

  const rCan = document.createElement('canvas');
  rCan.width = rCan.height = size;
  const rCtx = rCan.getContext('2d')!;
  const rImg = rCtx.createImageData(size, size);

  for (let py = 0; py < size; py++) {
    const ny = py / size;
    for (let px = 0; px < size; px++) {
      const nx = px / size;
      // Fine cross-hatched burlap & linen weave
      const warp = Math.sin(nx * tau * 46);
      const weft = Math.sin(ny * tau * 46);
      const weave = warp * 0.5 + weft * 0.5 + warp * weft * 0.35;

      // Natural weathered staining, sun-bleach & fold grime
      const mottle =
        Math.sin(nx * tau * 2 + Math.cos(ny * tau * 3) * 0.8) * 0.45 +
        Math.cos(ny * tau * 2 - Math.sin(nx * tau * 4) * 0.6) * 0.35 +
        Math.sin(nx * tau * 7 + ny * tau * 6) * 0.2;
      const stainT = Math.max(0, Math.min(1, (0.48 - mottle * 0.55) * stainStrength));
      const foldShade = 0.88 + 0.12 * Math.cos(nx * tau * 5 + Math.sin(ny * tau * 2) * 0.7);

      const r = (baseRgb[0] * (1 - stainT) + stainRgb[0] * stainT) * foldShade + weave * 8;
      const g = (baseRgb[1] * (1 - stainT) + stainRgb[1] * stainT) * foldShade + weave * 7;
      const b = (baseRgb[2] * (1 - stainT) + stainRgb[2] * stainT) * foldShade + weave * 5;

      const o = (py * size + px) * 4;
      aImg.data[o] = Math.max(8, Math.min(250, Math.round(r)));
      aImg.data[o + 1] = Math.max(8, Math.min(250, Math.round(g)));
      aImg.data[o + 2] = Math.max(8, Math.min(250, Math.round(b)));
      aImg.data[o + 3] = 255;

      const hVal = Math.max(0, Math.min(255, Math.round(132 + weave * 44 + mottle * 16)));
      bImg.data[o] = bImg.data[o + 1] = bImg.data[o + 2] = hVal;
      bImg.data[o + 3] = 255;

      const rVal = Math.max(185, Math.min(250, Math.round(224 + stainT * 18 - weave * 10)));
      rImg.data[o] = rImg.data[o + 1] = rImg.data[o + 2] = rVal;
      rImg.data[o + 3] = 255;
    }
  }
  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  // Subtle organic water/tea weathering spots on draped canvas
  for (let i = 0; i < 36; i++) {
    const sx = hash2d(i * 13.7 + 2) * size;
    const sy = hash2d(i * 29.1 + 5) * size;
    const rad = 14 + hash2d(i * 11.3) * 32;
    const grad = aCtx.createRadialGradient(sx, sy, 2, sx, sy, rad);
    grad.addColorStop(0, `rgba(${stainRgb[0]}, ${stainRgb[1]}, ${stainRgb[2]}, ${0.22 * stainStrength})`);
    grad.addColorStop(1, `rgba(${stainRgb[0]}, ${stainRgb[1]}, ${stainRgb[2]}, 0)`);
    aCtx.fillStyle = grad;
    aCtx.beginPath();
    aCtx.arc(sx, sy, rad, 0, tau);
    aCtx.fill();
  }

  const map = new THREE.CanvasTexture(aCan);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const bump = new THREE.CanvasTexture(bCan);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.colorSpace = THREE.NoColorSpace;
  bump.anisotropy = maxAnisotropy;

  const rough = new THREE.CanvasTexture(rCan);
  rough.wrapS = rough.wrapT = THREE.RepeatWrapping;
  rough.colorSpace = THREE.NoColorSpace;
  rough.anisotropy = maxAnisotropy;

  return { map, bump, rough };
}

function getMerchantPbrMaterials(maxAnisotropy = 8): MerchantPbrMaterials {
  if (sharedMerchantMats) return sharedMerchantMats;

  const lightWood = createProceduralWoodTextures(512, [96, 68, 46], 6, maxAnisotropy, [1.5, 1]);
  const darkWood = createProceduralWoodTextures(512, [68, 46, 31], 5, maxAnisotropy, [1, 1]);
  const barrelWood = createProceduralWoodTextures(512, [132, 95, 62], 12, maxAnisotropy, [1, 1]);

  const creamCanopy = createBurlapFabricTextures(512, [218, 198, 166], [148, 114, 78], 1.15, maxAnisotropy);
  const darkCurtain = createBurlapFabricTextures(256, [52, 36, 26], [26, 17, 12], 0.9, maxAnisotropy);
  const rustCloth = createBurlapFabricTextures(256, [186, 72, 36], [122, 42, 20], 0.8, maxAnisotropy);
  const tanPouch = createBurlapFabricTextures(256, [152, 112, 70], [98, 68, 40], 0.9, maxAnisotropy);

  // Speckled terracotta & stoneware pottery albedo
  const clayCanvas = document.createElement('canvas');
  clayCanvas.width = clayCanvas.height = 256;
  const clayCtx = clayCanvas.getContext('2d')!;
  const clayImg = clayCtx.createImageData(256, 256);
  for (let py = 0; py < 256; py++) {
    for (let px = 0; px < 256; px++) {
      const band = Math.sin((py / 256) * Math.PI * 16) * 8;
      const grit = (hash2d(px * 19.7 + py * 53.3) - 0.5) * 26;
      const o = (py * 256 + px) * 4;
      clayImg.data[o] = Math.max(20, Math.min(245, Math.round(188 + band + grit)));
      clayImg.data[o + 1] = Math.max(20, Math.min(245, Math.round(138 + band * 0.8 + grit * 0.8)));
      clayImg.data[o + 2] = Math.max(20, Math.min(245, Math.round(92 + band * 0.6 + grit * 0.6)));
      clayImg.data[o + 3] = 255;
    }
  }
  clayCtx.putImageData(clayImg, 0, 0);
  const clayTex = new THREE.CanvasTexture(clayCanvas);
  clayTex.wrapS = clayTex.wrapT = THREE.RepeatWrapping;
  clayTex.colorSpace = THREE.SRGBColorSpace;
  clayTex.anisotropy = maxAnisotropy;

  sharedMerchantMats = {
    woodMat: attachWorldCloudShadow(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: lightWood.map,
        bumpMap: lightWood.bump,
        bumpScale: 0.08,
        roughnessMap: lightWood.rough,
        roughness: 1.0,
        metalness: 0.03,
      }),
      0.85,
      maxAnisotropy
    ),
    darkWoodMat: attachWorldCloudShadow(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: darkWood.map,
        bumpMap: darkWood.bump,
        bumpScale: 0.09,
        roughnessMap: darkWood.rough,
        roughness: 1.0,
        metalness: 0.04,
      }),
      0.85,
      maxAnisotropy
    ),
    canopyMat: attachWorldCloudShadow(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: creamCanopy.map,
        bumpMap: creamCanopy.bump,
        bumpScale: 0.06,
        roughnessMap: creamCanopy.rough,
        roughness: 1.0,
        metalness: 0.02,
        side: THREE.DoubleSide,
      }),
      0.9,
      maxAnisotropy
    ),
    curtainMat: attachWorldCloudShadow(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: darkCurtain.map,
        bumpMap: darkCurtain.bump,
        bumpScale: 0.06,
        roughness: 0.92,
        metalness: 0.02,
        side: THREE.DoubleSide,
      }),
      0.8,
      maxAnisotropy
    ),
    rustClothMat: attachWorldCloudShadow(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: rustCloth.map,
        bumpMap: rustCloth.bump,
        bumpScale: 0.05,
        roughness: 0.88,
        side: THREE.DoubleSide,
      }),
      0.8,
      maxAnisotropy
    ),
    pouchMat: attachWorldCloudShadow(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: tanPouch.map,
        bumpMap: tanPouch.bump,
        bumpScale: 0.06,
        roughness: 0.9,
        side: THREE.DoubleSide,
      }),
      0.8,
      maxAnisotropy
    ),
    barrelWoodMat: attachWorldCloudShadow(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: barrelWood.map,
        bumpMap: barrelWood.bump,
        bumpScale: 0.1,
        roughnessMap: barrelWood.rough,
        roughness: 1.0,
        metalness: 0.04,
      }),
      0.85,
      maxAnisotropy
    ),
    ironMat: new THREE.MeshStandardMaterial({
      color: 0x33302e,
      roughness: 0.44,
      metalness: 0.78,
    }),
    clayMat: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: clayTex,
      roughness: 0.68,
      metalness: 0.04,
    }),
    glazeRedMat: new THREE.MeshStandardMaterial({
      color: 0xc24124,
      roughness: 0.36,
      metalness: 0.08,
    }),
    glazeOchreMat: new THREE.MeshStandardMaterial({
      color: 0xd49a4c,
      roughness: 0.52,
      metalness: 0.05,
    }),
    breadMat: new THREE.MeshStandardMaterial({
      color: 0xd19449,
      roughness: 0.84,
      metalness: 0.02,
    }),
    plinthMat: attachWorldCloudShadow(
      new THREE.MeshStandardMaterial({
        color: 0x7d7164,
        bumpMap: getStoneBumpTexture(),
        bumpScale: 0.06,
        roughness: 0.88,
      }),
      0.85,
      maxAnisotropy
    ),
    glassGreenMat: new THREE.MeshStandardMaterial({
      color: 0x5c7f5a,
      roughness: 0.2,
      metalness: 0.12,
    }),
    glassAmberMat: new THREE.MeshStandardMaterial({
      color: 0xb97a38,
      roughness: 0.22,
      metalness: 0.1,
    }),
  };

  return sharedMerchantMats;
}

function getContractPbrMaterials(biome: BiomeId, maxAnisotropy = 8): ContractPbrMaterials {
  const cached = sharedContractMatsByBiome.get(biome);
  if (cached) return cached;

  const tau = Math.PI * 2;
  const stoneRgb: [number, number, number] =
    biome === 'frost'
      ? [116, 132, 152]
      : biome === 'volcanic'
      ? [64, 54, 52]
      : biome === 'swamp'
      ? [88, 96, 76]
      : [118, 110, 96];

  // Carved guild ashlar masonry albedo + bump + roughness
  const sSize = 512;
  const sCan = document.createElement('canvas');
  sCan.width = sCan.height = sSize;
  const sCtx = sCan.getContext('2d')!;
  const sImg = sCtx.createImageData(sSize, sSize);

  const sbCan = document.createElement('canvas');
  sbCan.width = sbCan.height = sSize;
  const sbCtx = sbCan.getContext('2d')!;
  const sbImg = sbCtx.createImageData(sSize, sSize);

  for (let py = 0; py < sSize; py++) {
    const ny = py / sSize;
    for (let px = 0; px < sSize; px++) {
      const nx = px / sSize;
      const rowF = ny * 8;
      const rIdx = Math.floor(rowF);
      const rFrac = rowF - rIdx;
      const colF = (nx + (rIdx % 2) * 0.5) * 4;
      const cIdx = Math.floor(colF);
      const cFrac = colF - cIdx;
      const dist = Math.min(Math.min(rFrac, 1 - rFrac), Math.min(cFrac, 1 - cFrac) * 2);
      const seam = Math.max(0, Math.min(1, 1 - dist / 0.075));
      const tint = (hash2d(rIdx * 29.1 + cIdx * 71.9) - 0.5) * 22;
      const fine = Math.sin(nx * tau * 24 + ny * tau * 21) * 5 + Math.cos(nx * tau * 11 - ny * tau * 9) * 6;
      const shade = 1 - seam * 0.44;
      const o = (py * sSize + px) * 4;
      sImg.data[o] = Math.max(12, Math.min(245, Math.round((stoneRgb[0] + tint + fine) * shade)));
      sImg.data[o + 1] = Math.max(12, Math.min(245, Math.round((stoneRgb[1] + tint + fine) * shade)));
      sImg.data[o + 2] = Math.max(12, Math.min(245, Math.round((stoneRgb[2] + tint + fine) * shade)));
      sImg.data[o + 3] = 255;

      const h = Math.max(0, Math.min(255, Math.round(148 + fine * 2.5 - seam * 92)));
      sbImg.data[o] = sbImg.data[o + 1] = sbImg.data[o + 2] = h;
      sbImg.data[o + 3] = 255;
    }
  }
  sCtx.putImageData(sImg, 0, 0);
  sbCtx.putImageData(sbImg, 0, 0);

  const stoneTex = new THREE.CanvasTexture(sCan);
  stoneTex.wrapS = stoneTex.wrapT = THREE.RepeatWrapping;
  stoneTex.colorSpace = THREE.SRGBColorSpace;
  stoneTex.anisotropy = maxAnisotropy;

  const stoneBump = new THREE.CanvasTexture(sbCan);
  stoneBump.wrapS = stoneBump.wrapT = THREE.RepeatWrapping;
  stoneBump.colorSpace = THREE.NoColorSpace;
  stoneBump.anisotropy = maxAnisotropy;

  // Slate/cedar shingle texture for Notice Board canopy
  const shCan = document.createElement('canvas');
  shCan.width = shCan.height = 256;
  const shCtx = shCan.getContext('2d')!;
  const shImg = shCtx.createImageData(256, 256);
  for (let py = 0; py < 256; py++) {
    const ny = py / 256;
    const row = Math.floor(ny * 10);
    const rFrac = ny * 10 - row;
    for (let px = 0; px < 256; px++) {
      const nx = px / 256;
      const col = Math.floor((nx + (row % 2) * 0.5) * 6);
      const cFrac = (nx + (row % 2) * 0.5) * 6 - col;
      const edge = rFrac > 0.88 || cFrac < 0.05 || cFrac > 0.95 ? 0.58 : 1.0;
      const v = (hash2d(row * 17.3 + col * 53.1) - 0.5) * 18;
      const o = (py * 256 + px) * 4;
      shImg.data[o] = Math.max(12, Math.round((56 + v) * edge));
      shImg.data[o + 1] = Math.max(12, Math.round((66 + v) * edge));
      shImg.data[o + 2] = Math.max(12, Math.round((82 + v) * edge));
      shImg.data[o + 3] = 255;
    }
  }
  shCtx.putImageData(shImg, 0, 0);
  const shingleTex = new THREE.CanvasTexture(shCan);
  shingleTex.wrapS = shingleTex.wrapT = THREE.RepeatWrapping;
  shingleTex.colorSpace = THREE.SRGBColorSpace;
  shingleTex.anisotropy = maxAnisotropy;

  // Inked Parchment Bounty Scroll texture
  const pCan = document.createElement('canvas');
  pCan.width = pCan.height = 256;
  const pCtx = pCan.getContext('2d')!;
  pCtx.fillStyle = '#e8d5ad';
  pCtx.fillRect(0, 0, 256, 256);
  const pGrad = pCtx.createRadialGradient(128, 128, 24, 128, 128, 165);
  pGrad.addColorStop(0, 'rgba(255, 245, 224, 0.35)');
  pGrad.addColorStop(1, 'rgba(130, 92, 48, 0.42)');
  pCtx.fillStyle = pGrad;
  pCtx.fillRect(0, 0, 256, 256);
  pCtx.strokeStyle = '#6b4726';
  pCtx.lineWidth = 6;
  pCtx.strokeRect(14, 14, 228, 228);
  // Header crest & ink script bars
  pCtx.fillStyle = '#3b2412';
  pCtx.fillRect(58, 36, 140, 12);
  for (let row = 0; row < 6; row++) {
    const lineW = row === 5 ? 92 : 162 - (row % 2) * 26;
    pCtx.fillStyle = 'rgba(52, 34, 18, 0.78)';
    pCtx.fillRect(36, 74 + row * 22, lineW, 6);
  }
  // Crimson guild seal stamp bottom-right
  pCtx.fillStyle = '#b91c1c';
  pCtx.beginPath();
  pCtx.arc(192, 198, 18, 0, tau);
  pCtx.fill();
  const parchmentTex = new THREE.CanvasTexture(pCan);
  parchmentTex.colorSpace = THREE.SRGBColorSpace;
  parchmentTex.anisotropy = maxAnisotropy;

  // Royal Blue & Gold Heraldic Guild Banner texture
  const bCan = document.createElement('canvas');
  bCan.width = 256;
  bCan.height = 512;
  const bCtx = bCan.getContext('2d')!;
  bCtx.fillStyle = '#1b3578';
  bCtx.fillRect(0, 0, 256, 512);
  // Woven vertical fabric grain
  for (let x = 0; x < 256; x += 4) {
    bCtx.fillStyle = x % 8 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)';
    bCtx.fillRect(x, 0, 2, 512);
  }
  // Gold filigree frame
  bCtx.strokeStyle = '#eab308';
  bCtx.lineWidth = 14;
  bCtx.strokeRect(14, 14, 228, 484);
  // Golden diamond & crossed emblem
  bCtx.fillStyle = '#fbbf24';
  bCtx.beginPath();
  bCtx.moveTo(128, 125);
  bCtx.lineTo(186, 220);
  bCtx.lineTo(128, 315);
  bCtx.lineTo(70, 220);
  bCtx.closePath();
  bCtx.fill();
  bCtx.fillStyle = '#1e40af';
  bCtx.beginPath();
  bCtx.arc(128, 220, 26, 0, tau);
  bCtx.fill();
  bCtx.fillStyle = '#fef08a';
  bCtx.fillRect(122, 152, 12, 136);
  bCtx.fillRect(88, 214, 80, 12);

  const bannerTex = new THREE.CanvasTexture(bCan);
  bannerTex.colorSpace = THREE.SRGBColorSpace;
  bannerTex.anisotropy = maxAnisotropy;

  const timber = createProceduralWoodTextures(256, [82, 56, 36], 5, maxAnisotropy, [1, 1]);

  const mats: ContractPbrMaterials = {
    stoneMat: attachWorldCloudShadow(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: stoneTex,
        bumpMap: stoneBump,
        bumpScale: 0.08,
        roughness: 0.84,
        metalness: 0.05,
      }),
      0.85,
      maxAnisotropy
    ),
    woodMat: attachWorldCloudShadow(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: timber.map,
        bumpMap: timber.bump,
        bumpScale: 0.07,
        roughnessMap: timber.rough,
        roughness: 1.0,
        metalness: 0.04,
      }),
      0.85,
      maxAnisotropy
    ),
    shingleMat: attachWorldCloudShadow(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: shingleTex,
        bumpMap: stoneBump,
        bumpScale: 0.05,
        roughness: 0.78,
        metalness: 0.08,
      }),
      0.9,
      maxAnisotropy
    ),
    parchmentMat: attachWorldCloudShadow(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: parchmentTex,
        roughness: 0.88,
        metalness: 0.0,
      }),
      0.8,
      maxAnisotropy
    ),
    bannerMat: attachWorldCloudShadow(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: bannerTex,
        bumpMap: getClothBumpTexture(),
        bumpScale: 0.04,
        roughness: 0.82,
        side: THREE.DoubleSide,
      }),
      0.85,
      maxAnisotropy
    ),
    waxMat: new THREE.MeshStandardMaterial({
      color: 0xb91c1c,
      roughness: 0.34,
      metalness: 0.08,
    }),
    ironMat: new THREE.MeshStandardMaterial({
      color: 0x3f434a,
      roughness: 0.38,
      metalness: 0.82,
    }),
    goldTrimMat: new THREE.MeshStandardMaterial({
      color: 0xeab308,
      roughness: 0.32,
      metalness: 0.8,
    }),
  };

  sharedContractMatsByBiome.set(biome, mats);
  return mats;
}

/**
 * Parametric U-draped scalloped cloth curtain / canopy swag geometry.
 */
function makeDrapedSwagGeometry(
  width: number,
  maxDrop: number,
  outwardBelly: number,
  segsU = 14,
  segsV = 6
): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, maxDrop, segsU, segsV);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const py = pos.getY(i);
    const u = x / width + 0.5; // 0..1 across width
    const v = 0.5 - py / maxDrop; // 0 at top -> 1 at bottom hem
    const catenary = 0.24 + 0.76 * Math.sin(u * Math.PI);
    const hemY = -v * maxDrop * catenary;
    const pleatZ = Math.sin(v * Math.PI) * outwardBelly + Math.sin(u * Math.PI * 5) * 0.045 * v;
    pos.setXYZ(i, x, hemY, pleatZ);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Bulging coopered oak barrel LatheGeometry with recessed lid rim.
 */
function makeOakBarrelGeometry(radius: number, height: number): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.01, -0.05),
    new THREE.Vector2(radius * 0.83, -0.05),
    new THREE.Vector2(radius * 0.86, height * 0.14),
    new THREE.Vector2(radius * 0.99, height * 0.42),
    new THREE.Vector2(radius * 1.0, height * 0.55),
    new THREE.Vector2(radius * 0.94, height * 0.8),
    new THREE.Vector2(radius * 0.84, height),
    new THREE.Vector2(radius * 0.74, height),
    new THREE.Vector2(radius * 0.74, height * 0.91),
    new THREE.Vector2(0.01, height * 0.91),
  ];
  return new THREE.LatheGeometry(pts, 14);
}

/**
 * Turned ceramic jar / lidded pot LatheGeometry.
 */
function makeCeramicJarGeometry(radius: number, height: number, lidded = true): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(radius * 0.65, 0),
    new THREE.Vector2(radius * 1.0, height * 0.42),
    new THREE.Vector2(radius * 0.92, height * 0.72),
    new THREE.Vector2(radius * 0.64, height * 0.86),
  ];
  if (lidded) {
    pts.push(
      new THREE.Vector2(radius * 0.74, height * 0.9),
      new THREE.Vector2(radius * 0.36, height * 0.97),
      new THREE.Vector2(radius * 0.16, height * 1.08),
      new THREE.Vector2(0.01, height * 1.08)
    );
  } else {
    pts.push(new THREE.Vector2(radius * 0.7, height), new THREE.Vector2(radius * 0.56, height), new THREE.Vector2(0.01, height * 0.85));
  }
  return new THREE.LatheGeometry(pts, 12);
}

export function getStoneBumpTexture(): THREE.CanvasTexture {
  if (sharedStoneBump) return sharedStoneBump;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 450; i++) {
    const v = 95 + Math.floor(Math.random() * 70);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(Math.random() * 128, Math.random() * 128, 3 + Math.random() * 6, 3 + Math.random() * 6);
  }
  ctx.strokeStyle = 'rgba(40,40,40,0.45)';
  ctx.lineWidth = 2;
  for (let y = 16; y < 128; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(128, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  sharedStoneBump = tex;
  return tex;
}

function getClothBumpTexture(): THREE.CanvasTexture {
  if (sharedClothBump) return sharedClothBump;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 64, 64);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  for (let i = 0; i < 64; i += 4) {
    ctx.fillRect(i, 0, 1, 64);
    ctx.fillRect(0, i, 64, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  sharedClothBump = tex;
  return tex;
}

let sharedShadowTex: THREE.CanvasTexture | null = null;

function getSoftShadowTexture(): THREE.CanvasTexture {
  if (sharedShadowTex) return sharedShadowTex;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 3, 32, 32, 31);
  grad.addColorStop(0, 'rgba(4,5,8,0.85)');
  grad.addColorStop(0.55, 'rgba(4,5,8,0.45)');
  grad.addColorStop(1, 'rgba(4,5,8,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  sharedShadowTex = tex;
  return tex;
}

export function createContactShadow(radius = 0.85, opacity = 0.42): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(radius * 2.35, radius * 2.35);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: getSoftShadowTexture(),
    color: 0xffffff,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.07;
  mesh.renderOrder = 2;
  return mesh;
}

function makeBladeGeometry(length: number, width: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-width * 0.5, 0);
  shape.lineTo(width * 0.5, 0);
  shape.lineTo(width * 0.38, length * 0.82);
  shape.lineTo(0, length);
  shape.lineTo(-width * 0.38, length * 0.82);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 1,
  });
  geo.center();
  return geo;
}

function makeShieldGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.34, 0.35);
  shape.lineTo(0.34, 0.35);
  shape.lineTo(0.32, -0.1);
  shape.lineTo(0, -0.45);
  shape.lineTo(-0.32, -0.1);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.07,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

function registerShadow(mesh: THREE.Mesh, hitMeshes: THREE.Mesh[], cast = true): THREE.Mesh {
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  hitMeshes.push(mesh);
  return mesh;
}

/**
 * Detailed Knight Starter Straight Sword ("Espada Reta Facetada"):
 * - Origin (0,0,0) sits at the center of the metallic grip inside the hero's hand.
 * - Pommel extends along -Z (~-0.27); compact dark crossguard sits at +0.16..+0.24;
 *   slender faceted diamond-section straight blade extends along +Z up to +1.815
 *   (nearly parallel edges across the first 70%, tapering cleanly to a sharp point).
 */
export function createKnightStraightSwordModel(hitMeshes?: THREE.Mesh[]): THREE.Group {
  const sword = new THREE.Group();

  const reg = (mesh: THREE.Mesh, cast = true): THREE.Mesh => {
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    if (hitMeshes) hitMeshes.push(mesh);
    return mesh;
  };

  // Silver-steel blade material: #a8b2bd with flatShading and zero emissive so 3D facets pop without white blow-out
  const bladeSteelMat = new THREE.MeshStandardMaterial({
    color: 0xa8b2bd,
    metalness: 0.75,
    roughness: 0.35,
    flatShading: true,
    vertexColors: true,
  });

  // Aged dark forged metal for compact crossguard, turned grip, and flanged pommel
  const guardDarkMat = new THREE.MeshStandardMaterial({
    color: 0x343942,
    metalness: 0.7,
    roughness: 0.45,
    flatShading: true,
  });
  const gripDarkMat = new THREE.MeshStandardMaterial({
    color: 0x2d323b,
    metalness: 0.7,
    roughness: 0.45,
  });
  const gripRingMat = new THREE.MeshStandardMaterial({
    color: 0x525a66,
    metalness: 0.74,
    roughness: 0.36,
    flatShading: true,
  });

  // 1. Ornate Turned Metallic Grip (LatheGeometry along +Z, centered at z = 0)
  const gripPoints: THREE.Vector2[] = [
    new THREE.Vector2(0.05, -0.172),
    new THREE.Vector2(0.041, -0.155),
    new THREE.Vector2(0.033, -0.135),
    new THREE.Vector2(0.044, -0.112),
    new THREE.Vector2(0.033, -0.092),
    new THREE.Vector2(0.036, -0.055),
    new THREE.Vector2(0.047, -0.025),
    new THREE.Vector2(0.039, 0.0),
    new THREE.Vector2(0.047, 0.025),
    new THREE.Vector2(0.035, 0.055),
    new THREE.Vector2(0.033, 0.092),
    new THREE.Vector2(0.044, 0.115),
    new THREE.Vector2(0.036, 0.138),
    new THREE.Vector2(0.052, 0.162),
  ];
  const gripGeo = new THREE.LatheGeometry(gripPoints, 10);
  const gripMesh = reg(new THREE.Mesh(gripGeo, gripDarkMat));
  gripMesh.rotation.x = Math.PI / 2;
  sword.add(gripMesh);

  for (const rz of [-0.112, 0.0, 0.115]) {
    const ringGeo = new THREE.TorusGeometry(rz === 0 ? 0.044 : 0.041, 0.008, 6, 10);
    const ringMesh = reg(new THREE.Mesh(ringGeo, gripRingMat));
    ringMesh.position.z = rz;
    sword.add(ringMesh);
  }

  // 2. Wide Faceted Pommel with Lateral Flanges
  const pommelShape = new THREE.Shape();
  pommelShape.moveTo(-0.07, -0.042);
  pommelShape.lineTo(0.07, -0.042);
  pommelShape.lineTo(0.108, -0.008);
  pommelShape.lineTo(0.096, 0.024);
  pommelShape.lineTo(0.064, 0.042);
  pommelShape.lineTo(-0.064, 0.042);
  pommelShape.lineTo(-0.096, 0.024);
  pommelShape.lineTo(-0.108, -0.008);
  pommelShape.closePath();

  const pommelGeo = new THREE.ExtrudeGeometry(pommelShape, {
    depth: 0.042,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.012,
    bevelSegments: 1,
  });
  pommelGeo.center();
  const pommelMesh = reg(new THREE.Mesh(pommelGeo, guardDarkMat));
  pommelMesh.rotation.x = Math.PI / 2;
  pommelMesh.position.z = -0.212;
  sword.add(pommelMesh);

  for (const side of [-1, 1] as const) {
    const lugGeo = new THREE.ConeGeometry(0.025, 0.052, 4);
    const lug = reg(new THREE.Mesh(lugGeo, gripRingMat));
    lug.rotation.z = side * (-Math.PI / 2);
    lug.rotation.x = Math.PI / 4;
    lug.position.set(side * 0.116, 0, -0.21);
    sword.add(lug);
  }

  const pommelCapGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.052, 0),
      new THREE.Vector2(0.038, 0.02),
      new THREE.Vector2(0.012, 0.034),
      new THREE.Vector2(0.001, 0.038),
    ],
    8
  );
  const pommelCap = reg(new THREE.Mesh(pommelCapGeo, gripRingMat));
  pommelCap.rotation.x = -Math.PI / 2;
  pommelCap.position.z = -0.24;
  sword.add(pommelCap);

  // 3. Compact Dark Crossguard proportioned to the straight-sword blade
  const guardShape = new THREE.Shape();
  guardShape.moveTo(-0.15, -0.024);
  guardShape.lineTo(-0.108, -0.04);
  guardShape.lineTo(0.108, -0.04);
  guardShape.lineTo(0.15, -0.024);
  guardShape.lineTo(0.166, 0.006);
  guardShape.lineTo(0.13, 0.038);
  guardShape.lineTo(0.066, 0.046);
  guardShape.lineTo(-0.066, 0.046);
  guardShape.lineTo(-0.13, 0.038);
  guardShape.lineTo(-0.166, 0.006);
  guardShape.closePath();

  const guardGeo = new THREE.ExtrudeGeometry(guardShape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.013,
    bevelSegments: 1,
  });
  guardGeo.center();
  const guardMesh = reg(new THREE.Mesh(guardGeo, guardDarkMat));
  guardMesh.rotation.x = Math.PI / 2;
  guardMesh.position.z = 0.198;
  sword.add(guardMesh);

  const collarShape = new THREE.Shape();
  collarShape.moveTo(-0.084, -0.022);
  collarShape.lineTo(0.084, -0.022);
  collarShape.lineTo(0.098, 0.01);
  collarShape.lineTo(0.06, 0.032);
  collarShape.lineTo(-0.06, 0.032);
  collarShape.lineTo(-0.098, 0.01);
  collarShape.closePath();

  const collarGeo = new THREE.ExtrudeGeometry(collarShape, {
    depth: 0.066,
    bevelEnabled: true,
    bevelThickness: 0.013,
    bevelSize: 0.009,
    bevelSegments: 1,
  });
  collarGeo.center();
  const collarMesh = reg(new THREE.Mesh(collarGeo, gripRingMat));
  collarMesh.rotation.x = Math.PI / 2;
  collarMesh.position.z = 0.22;
  sword.add(collarMesh);

  // 4. Balanced Straight-Sword Diamond-Section Faceted Blade (custom non-indexed BufferGeometry)
  // Nearly parallel edges across the first 70% of length, tapering cleanly in the final 30%.
  const bladeBaseZ = 0.232;
  const bladeLen = 1.58;

  interface BladeStation {
    t: number;
    hw: number;
    ridgeXFrac: number; // diagonal zig-zag spine shift in [-0.42, +0.42] * hw
    ridgeY: number;     // diamond cross-section crest height (+Y / -Y)
    flipDiag: boolean;  // alternates diagonal triangulation crease direction
    shadeL: number;     // subtle steel tonal contrast on left facets
    shadeR: number;     // subtle steel tonal contrast on right facets
  }

  const stations: BladeStation[] = [
    { t: 0.0,  hw: 0.096, ridgeXFrac:  0.0,  ridgeY: 0.044, flipDiag: false, shadeL: 0.88, shadeR: 0.94 },
    { t: 0.09, hw: 0.089, ridgeXFrac:  0.34, ridgeY: 0.047, flipDiag: true,  shadeL: 0.98, shadeR: 0.80 },
    { t: 0.21, hw: 0.086, ridgeXFrac: -0.36, ridgeY: 0.033, flipDiag: false, shadeL: 0.78, shadeR: 1.00 },
    { t: 0.34, hw: 0.084, ridgeXFrac:  0.38, ridgeY: 0.046, flipDiag: true,  shadeL: 1.00, shadeR: 0.79 },
    { t: 0.47, hw: 0.081, ridgeXFrac: -0.36, ridgeY: 0.032, flipDiag: false, shadeL: 0.80, shadeR: 0.98 },
    { t: 0.59, hw: 0.078, ridgeXFrac:  0.34, ridgeY: 0.044, flipDiag: true,  shadeL: 0.98, shadeR: 0.80 },
    { t: 0.70, hw: 0.074, ridgeXFrac: -0.30, ridgeY: 0.031, flipDiag: false, shadeL: 0.81, shadeR: 0.97 },
    { t: 0.81, hw: 0.054, ridgeXFrac:  0.24, ridgeY: 0.034, flipDiag: true,  shadeL: 0.97, shadeR: 0.82 },
    { t: 0.91, hw: 0.029, ridgeXFrac: -0.14, ridgeY: 0.021, flipDiag: false, shadeL: 0.84, shadeR: 0.96 },
  ];

  const positions: number[] = [];
  const colors: number[] = [];

  type V3 = [number, number, number];
  const pushTri = (a: V3, b: V3, c: V3, shade: number, warmRicasso = false): void => {
    positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    const r = warmRicasso ? Math.min(1, shade * 1.03) : shade * 0.97;
    const g = warmRicasso ? Math.min(1, shade * 1.0) : shade * 0.99;
    const bl = warmRicasso ? shade * 0.9 : Math.min(1, shade * 1.03);
    colors.push(r, g, bl, r, g, bl, r, g, bl);
  };

  const stationVerts = stations.map((s) => {
    const z = bladeBaseZ + s.t * bladeLen;
    const rx = s.ridgeXFrac * s.hw;
    return {
      L: [-s.hw, 0, z] as V3,
      R: [s.hw, 0, z] as V3,
      T: [rx, s.ridgeY, z] as V3,
      B: [rx, -s.ridgeY, z] as V3,
      s,
    };
  });

  // Base cap tucked cleanly inside the crossguard collar
  {
    const v0 = stationVerts[0];
    pushTri(v0.L, v0.T, v0.R, 0.72);
    pushTri(v0.L, v0.R, v0.B, 0.72);
  }

  // Faceted diamond-section segments with alternating diagonal creases along top (+Y) and bottom (-Y)
  for (let i = 0; i < stationVerts.length - 1; i++) {
    const a = stationVerts[i];
    const b = stationVerts[i + 1];
    const warmBase = i === 0;
    const leftShadeA = b.s.shadeL;
    const leftShadeB = (a.s.shadeL + b.s.shadeL) * 0.5;
    const rightShadeA = b.s.shadeR;
    const rightShadeB = (a.s.shadeR + b.s.shadeR) * 0.5;

    if (!b.s.flipDiag) {
      // Top Left slope (-X, +Y)
      pushTri(a.L, b.L, b.T, leftShadeA, warmBase);
      pushTri(a.L, b.T, a.T, leftShadeB, warmBase);
      // Top Right slope (+X, +Y)
      pushTri(a.T, b.T, b.R, rightShadeA, warmBase);
      pushTri(a.T, b.R, a.R, rightShadeB, warmBase);

      // Bottom Left slope (-X, -Y)
      pushTri(a.L, b.B, b.L, leftShadeA, warmBase);
      pushTri(a.L, a.B, b.B, leftShadeB, warmBase);
      // Bottom Right slope (+X, -Y)
      pushTri(a.B, b.R, b.B, rightShadeA, warmBase);
      pushTri(a.B, a.R, b.R, rightShadeB, warmBase);
    } else {
      // Opposite diagonal crease orientation for crisp intersecting chevron planes
      // Top Left slope (-X, +Y)
      pushTri(a.L, b.L, a.T, leftShadeB, warmBase);
      pushTri(b.L, b.T, a.T, leftShadeA, warmBase);
      // Top Right slope (+X, +Y)
      pushTri(a.T, b.T, a.R, rightShadeB, warmBase);
      pushTri(b.T, b.R, a.R, rightShadeA, warmBase);

      // Bottom Left slope (-X, -Y)
      pushTri(a.L, a.B, b.L, leftShadeB, warmBase);
      pushTri(b.L, a.B, b.B, leftShadeA, warmBase);
      // Bottom Right slope (+X, -Y)
      pushTri(a.B, a.R, b.B, rightShadeB, warmBase);
      pushTri(b.B, a.R, b.R, rightShadeA, warmBase);
    }
  }

  // Sharp faceted needle tip closing the diamond cross-section at z = bladeBaseZ + bladeLen
  {
    const last = stationVerts[stationVerts.length - 1];
    const tip: V3 = [0, 0, bladeBaseZ + bladeLen];
    pushTri(last.L, tip, last.T, 0.96);
    pushTri(last.T, tip, last.R, 0.84);
    pushTri(last.L, last.B, tip, 0.96);
    pushTri(last.B, last.R, tip, 0.84);
  }

  const bladeGeo = new THREE.BufferGeometry();
  bladeGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  bladeGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  bladeGeo.computeVertexNormals();

  const bladeMesh = reg(new THREE.Mesh(bladeGeo, bladeSteelMat));
  sword.add(bladeMesh);

  return sword;
}

/**
 * Builds an articulated 10-16 part heroic dark fantasy character rig per class.
 */
export function createHeroModel(classId: HeroClassId, isPartner: boolean): RigHandles {
  if (classId === 'warrior') {
    return attachPotionFlaskRig(
      createWarriorKnightModel({
        isPartner,
        contactShadow: createContactShadow(0.75, 0.45),
        createDefaultSword: createKnightStraightSwordModel,
      })
    );
  }
  if (classId === 'mage') {
    return attachPotionFlaskRig(
      createMageHeroModel({
        isPartner,
        contactShadow: createContactShadow(0.75, 0.45),
      })
    );
  }
  if (classId === 'ninja') {
    return attachPotionFlaskRig(
      createNinjaHeroModel({
        isPartner,
        contactShadow: createContactShadow(0.75, 0.45),
      })
    );
  }
  if (classId === 'paladin') {
    const { rig, shieldObjects } = createPaladinHeroModel({
      isPartner,
      contactShadow: createContactShadow(0.75, 0.45),
    });
    return attachPotionFlaskRig(rig, shieldObjects);
  }

  const root = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const clothBump = getClothBumpTexture();

  const paletteMap: Record<
    HeroClassId,
    { armor: number; cloth: number; trim: number; glow: number; skin: number }
  > = {
    warrior: { armor: 0x5c6470, cloth: 0x8b261d, trim: 0xd4a035, glow: 0xf59e0b, skin: 0xd9a788 },
    mage: { armor: 0x263554, cloth: 0x1d3f8a, trim: 0x7dd3fc, glow: 0x38bdf8, skin: 0xe3baa0 },
    ninja: { armor: 0x201e2b, cloth: 0x4c1d95, trim: 0xa855f7, glow: 0xc084fc, skin: 0xd6a68a },
    paladin: { armor: 0xb8bec9, cloth: 0xfef3c7, trim: 0xeab308, glow: 0xfde047, skin: 0xe2b798 },
    pyromancer: { armor: 0x3a201b, cloth: 0x991b1b, trim: 0xf97316, glow: 0xfb923c, skin: 0xd49d7e },
  };
  const pal = paletteMap[classId];

  const armorMat = new THREE.MeshStandardMaterial({
    color: pal.armor,
    metalness: 0.78,
    roughness: 0.28,
  });
  const clothMat = new THREE.MeshStandardMaterial({
    color: pal.cloth,
    metalness: 0.06,
    roughness: 0.85,
    bumpMap: clothBump,
    bumpScale: 0.02,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: pal.trim,
    metalness: 0.88,
    roughness: 0.22,
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x362419,
    metalness: 0.1,
    roughness: 0.78,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: pal.skin,
    metalness: 0.04,
    roughness: 0.7,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: pal.glow,
    emissive: pal.glow,
    emissiveIntensity: 1.8,
    roughness: 0.2,
    metalness: 0.1,
  });

  const contactShadow = createContactShadow(0.75, 0.45);
  root.add(contactShadow);

  // Subtle player indicator ring on ground
  const ringGeo = new THREE.RingGeometry(0.68, 0.8, 28);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({
    color: isPartner ? 0x38bdf8 : 0xfbbf24,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  const playerRing = new THREE.Mesh(ringGeo, ringMat);
  playerRing.position.y = 0.095;
  playerRing.renderOrder = 3;
  root.add(playerRing);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.72;
  root.add(bodyPivot);

  // Pelvis & armored belt + buckle (stays on bodyPivot so hips twist independently from upper torso)
  const pelvis = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.24, 10), leatherMat), hitMeshes);
  pelvis.position.y = 0.04;
  bodyPivot.add(pelvis);

  const belt = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.265, 0.265, 0.1, 10), trimMat), hitMeshes);
  belt.position.y = 0.13;
  bodyPivot.add(belt);

  // Articulated Upper Torso Pivot (enables true counter-rotation against pelvis + living chest breathing)
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.14, 0);
  bodyPivot.add(torsoPivot);

  // Torso (layered breastplate + tunic)
  const torsoBase = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.24, 0.52, 10), clothMat), hitMeshes);
  torsoBase.position.y = 0.28;
  torsoPivot.add(torsoBase);

  const chestPlate = registerShadow(
    new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.42, 0.36), classId === 'pyromancer' ? clothMat : armorMat),
    hitMeshes
  );
  chestPlate.position.y = 0.34;
  torsoPivot.add(chestPlate);

  // Chest crest/rune core
  const crest = registerShadow(new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), glowMat), hitMeshes, false);
  crest.position.set(0, 0.36, 0.2);
  torsoPivot.add(crest);

  // Pauldrons (Heroic shoulder armor)
  const pauldronScale = 0.85;
  const pauldronGeo = new THREE.SphereGeometry(0.18 * pauldronScale, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.62);
  const pauldronL = registerShadow(new THREE.Mesh(pauldronGeo, armorMat), hitMeshes);
  pauldronL.position.set(-0.36, 0.52, 0);
  pauldronL.rotation.z = 0.35;
  torsoPivot.add(pauldronL);

  const pauldronR = registerShadow(new THREE.Mesh(pauldronGeo, armorMat), hitMeshes);
  pauldronR.position.set(0.36, 0.52, 0);
  pauldronR.rotation.z = -0.35;
  torsoPivot.add(pauldronR);

  // Two-Tier Flowing Cape (upper capeMesh + delayed lower capeMidPivot so cloth ripples naturally!)
  const capePivot = new THREE.Group();
  capePivot.position.set(0, 0.52, -0.18);
  torsoPivot.add(capePivot);
  const capeUpperGeo = new THREE.BoxGeometry(0.48, 0.4, 0.04);
  capeUpperGeo.translate(0, -0.2, -0.02);
  const capeMesh = registerShadow(new THREE.Mesh(capeUpperGeo, clothMat), hitMeshes);
  capeMesh.rotation.x = 0.12;
  capePivot.add(capeMesh);

  const capeMidPivot = new THREE.Group();
  capeMidPivot.position.set(0, -0.37, -0.02);
  capeMesh.add(capeMidPivot);
  const capeLowerGeo = new THREE.BoxGeometry(0.52, 0.42, 0.036);
  capeLowerGeo.translate(0, -0.21, 0);
  const capeLowerMesh = registerShadow(new THREE.Mesh(capeLowerGeo, clothMat), hitMeshes);
  capeMidPivot.add(capeLowerMesh);

  // Head + Class-distinct Helm / Hood / Plume
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.64, 0);
  torsoPivot.add(headPivot);

  const head = registerShadow(new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), skinMat), hitMeshes);
  head.position.y = 0.16;
  headPivot.add(head);

  // Glowing heroic eyes
  const eyeGeo = new THREE.BoxGeometry(0.05, 0.03, 0.04);
  const eyeL = new THREE.Mesh(eyeGeo, glowMat);
  eyeL.position.set(-0.07, 0.18, 0.18);
  const eyeR = new THREE.Mesh(eyeGeo, glowMat);
  eyeR.position.set(0.07, 0.18, 0.18);
  headPivot.add(eyeL, eyeR);

  if (classId === 'pyromancer') {
    const hood = registerShadow(new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.42, 10), clothMat), hitMeshes);
    hood.position.set(0, 0.32, -0.04);
    hood.rotation.x = -0.2;
    headPivot.add(hood);
    const brim = registerShadow(new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 6, 14), trimMat), hitMeshes);
    brim.rotation.x = Math.PI / 2 - 0.15;
    brim.position.set(0, 0.24, 0);
    headPivot.add(brim);
  }

  // Articulated Arms + Elbow Pivots + Gauntlets
  const armLPivot = new THREE.Group();
  armLPivot.position.set(-0.37, 0.48, 0);
  torsoPivot.add(armLPivot);
  const armLUpper = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.078, 0.24, 8), clothMat), hitMeshes);
  armLUpper.position.y = -0.11;
  const elbowCapL = registerShadow(new THREE.Mesh(new THREE.SphereGeometry(0.077, 8, 6), clothMat), hitMeshes, false);
  elbowCapL.position.y = -0.22;
  armLPivot.add(armLUpper, elbowCapL);

  const elbowLPivot = new THREE.Group();
  elbowLPivot.position.set(0, -0.22, 0);
  armLPivot.add(elbowLPivot);
  const forearmL = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.072, 0.18, 8), clothMat), hitMeshes);
  forearmL.position.y = -0.08;
  const gauntletL = registerShadow(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.14), armorMat), hitMeshes);
  gauntletL.position.y = -0.16;
  elbowLPivot.add(forearmL, gauntletL);

  const armRPivot = new THREE.Group();
  armRPivot.position.set(0.37, 0.48, 0);
  torsoPivot.add(armRPivot);
  const armRUpper = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.078, 0.24, 8), clothMat), hitMeshes);
  armRUpper.position.y = -0.11;
  const elbowCapR = registerShadow(new THREE.Mesh(new THREE.SphereGeometry(0.077, 8, 6), clothMat), hitMeshes, false);
  elbowCapR.position.y = -0.22;
  armRPivot.add(armRUpper, elbowCapR);

  const elbowRPivot = new THREE.Group();
  elbowRPivot.position.set(0, -0.22, 0);
  armRPivot.add(elbowRPivot);
  const forearmR = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.072, 0.18, 8), clothMat), hitMeshes);
  forearmR.position.y = -0.08;
  const gauntletR = registerShadow(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.14), armorMat), hitMeshes);
  gauntletR.position.y = -0.16;
  elbowRPivot.add(forearmR, gauntletR);

  // Primary Weapon Pivot on Right Hand (exact same rest offset from shoulder: -0.22 + -0.20 = -0.42)
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, -0.2, 0.12);
  elbowRPivot.add(weaponPivot);

  const defaultWeaponGroup = new THREE.Group();
  defaultWeaponGroup.name = 'defaultClassWeapon';
  weaponPivot.add(defaultWeaponGroup);

  if (classId === 'pyromancer') {
    const shaft = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.45, 8), leatherMat), hitMeshes);
    shaft.rotation.x = Math.PI / 2;
    shaft.position.z = 0.55;
    const cradle = registerShadow(new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 6, 12), trimMat), hitMeshes);
    cradle.position.z = 1.3;
    const crystal = registerShadow(new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), glowMat), hitMeshes, false);
    crystal.position.z = 1.32;
    defaultWeaponGroup.add(shaft, cradle, crystal);
  }

  // Articulated Legs + Knee Pivots + Armored Greaves/Boots
  const legLPivot = new THREE.Group();
  legLPivot.position.set(-0.14, 0.0, 0);
  bodyPivot.add(legLPivot);
  const thighL = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.082, 0.36, 8), clothMat), hitMeshes);
  thighL.position.y = -0.19;
  const kneeCapL = registerShadow(new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), armorMat), hitMeshes, false);
  kneeCapL.position.set(0, -0.36, 0.01);
  legLPivot.add(thighL, kneeCapL);

  const kneeLPivot = new THREE.Group();
  kneeLPivot.position.set(0, -0.36, 0);
  legLPivot.add(kneeLPivot);
  const bootL = registerShadow(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 0.22), armorMat), hitMeshes);
  bootL.position.set(0, -0.18, 0.03);
  kneeLPivot.add(bootL);

  const legRPivot = new THREE.Group();
  legRPivot.position.set(0.14, 0.0, 0);
  bodyPivot.add(legRPivot);
  const thighR = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.082, 0.36, 8), clothMat), hitMeshes);
  thighR.position.y = -0.19;
  const kneeCapR = registerShadow(new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), armorMat), hitMeshes, false);
  kneeCapR.position.set(0, -0.36, 0.01);
  legRPivot.add(thighR, kneeCapR);

  const kneeRPivot = new THREE.Group();
  kneeRPivot.position.set(0, -0.36, 0);
  legRPivot.add(kneeRPivot);
  const bootR = registerShadow(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 0.22), armorMat), hitMeshes);
  bootR.position.set(0, -0.18, 0.03);
  kneeRPivot.add(bootR);

  const headSocket = new THREE.Group();
  headPivot.add(headSocket);
  const cloakSocket = new THREE.Group();
  capePivot.add(cloakSocket);
  const shoulderLSocket = new THREE.Group();
  shoulderLSocket.position.set(-0.36, 0.52, 0);
  torsoPivot.add(shoulderLSocket);
  const shoulderRSocket = new THREE.Group();
  shoulderRSocket.position.set(0.36, 0.52, 0);
  torsoPivot.add(shoulderRSocket);

  return attachPotionFlaskRig(
    {
      root,
      bodyPivot,
      torsoPivot,
      headPivot,
      capePivot,
      capeMidPivot,
      capeMesh,
      armLPivot,
      armRPivot,
      elbowLPivot,
      elbowRPivot,
      legLPivot,
      legRPivot,
      kneeLPivot,
      kneeRPivot,
      weaponPivot,
      cosmeticAnchors: {
        headSocket,
        cloakSocket,
        shoulderLSocket,
        shoulderRSocket,
      },
      hitMeshes,
      contactShadow,
      baseScale: 1,
    }
  );
}

function clearSocket(group: THREE.Group): void {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    child.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        if (Array.isArray(m.material)) {
          m.material.forEach((mat) => mat.dispose());
        } else {
          m.material?.dispose();
        }
      }
    });
  }
}

/**
 * Applies purely aesthetic regional 3D cosmetics onto hero/bot sockets.
 */
export function applyCosmeticMeshes(
  rig: RigHandles,
  cosmetics: Record<CosmeticSlot, CosmeticItem | null>
): void {
  const anchors = rig.cosmeticAnchors;
  if (!anchors) return;

  clearSocket(anchors.headSocket);
  clearSocket(anchors.cloakSocket);
  clearSocket(anchors.shoulderLSocket);
  clearSocket(anchors.shoulderRSocket);

  if (rig.capeMesh) {
    rig.capeMesh.visible = !cosmetics.cloak;
  }
  const defaultHat = rig.headPivot.getObjectByName('defaultClassHat');
  if (defaultHat) {
    defaultHat.visible = !cosmetics.head;
  }

  // 1. Head Cosmetics
  const headItem = cosmetics.head;
  if (headItem) {
    const k = headItem.styleKey;
    if (k === 'plains_crown') {
      const vineMat = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.8 });
      const flowerMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.35, roughness: 0.4 });
      const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.038, 6, 16), vineMat);
      wreath.rotation.x = Math.PI / 2;
      wreath.position.set(0, 0.28, 0);
      anchors.headSocket.add(wreath);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const fl = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), flowerMat);
        fl.position.set(Math.cos(a) * 0.23, 0.3, Math.sin(a) * 0.23);
        anchors.headSocket.add(fl);
      }
    } else if (k === 'swamp_mask') {
      const maskMat = new THREE.MeshStandardMaterial({ color: 0x1c2419, roughness: 0.75, metalness: 0.25 });
      const lensMat = new THREE.MeshStandardMaterial({ color: 0xa3e635, emissive: 0x84cc16, emissiveIntensity: 1.9, roughness: 0.2 });
      const hood = new THREE.Mesh(new THREE.ConeGeometry(0.27, 0.36, 9), maskMat);
      hood.position.set(0, 0.33, -0.03);
      hood.rotation.x = -0.18;
      const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.14, 8), maskMat);
      muzzle.rotation.x = Math.PI / 2;
      muzzle.position.set(0, 0.11, 0.21);
      const lensL = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 8), lensMat);
      lensL.rotation.x = Math.PI / 2;
      lensL.position.set(-0.08, 0.19, 0.21);
      const lensR = lensL.clone();
      lensR.position.x = 0.08;
      anchors.headSocket.add(hood, muzzle, lensL, lensR);
    } else if (k === 'frost_helm') {
      const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.24 });
      const iceMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x0284c7, emissiveIntensity: 0.9, roughness: 0.18, metalness: 0.2 });
      const crest = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 10), steelMat);
      crest.position.set(0, 0.29, 0);
      const hornGeo = new THREE.ConeGeometry(0.06, 0.32, 6);
      const hornL = new THREE.Mesh(hornGeo, iceMat);
      hornL.position.set(-0.24, 0.38, 0);
      hornL.rotation.z = 0.65;
      const hornR = new THREE.Mesh(hornGeo, iceMat);
      hornR.position.set(0.24, 0.38, 0);
      hornR.rotation.z = -0.65;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), iceMat);
      gem.position.set(0, 0.3, 0.23);
      anchors.headSocket.add(crest, hornL, hornR, gem);
    } else if (k === 'volcanic_crown') {
      const obsMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, metalness: 0.55, roughness: 0.45 });
      const emberMat = new THREE.MeshStandardMaterial({ color: 0xfb923c, emissive: 0xf97316, emissiveIntensity: 2.0, roughness: 0.2 });
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.035, 6, 14), obsMat);
      band.rotation.x = Math.PI / 2;
      band.position.set(0, 0.3, 0);
      anchors.headSocket.add(band);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.045, i % 2 === 0 ? 0.22 : 0.14, 4), i % 2 === 0 ? obsMat : emberMat);
        spike.position.set(Math.cos(a) * 0.22, 0.38, Math.sin(a) * 0.22);
        anchors.headSocket.add(spike);
      }
    }
  }

  // 2. Cloak Cosmetics
  const cloakItem = cosmetics.cloak;
  if (cloakItem) {
    const k = cloakItem.styleKey;
    const colorMap: Record<string, { main: number; trim: number; emis: number; emisInt: number }> = {
      plains_cloak: { main: 0x2f5e2e, trim: 0xb45309, emis: 0x000000, emisInt: 0 },
      swamp_cloak: { main: 0x26331e, trim: 0x84cc16, emis: 0x65a30d, emisInt: 1.1 },
      frost_cloak: { main: 0x1e3a5f, trim: 0xe2e8f0, emis: 0x38bdf8, emisInt: 0.45 },
      volcanic_cloak: { main: 0x1f1716, trim: 0xf97316, emis: 0xea580c, emisInt: 1.4 },
    };
    const pal = colorMap[k] || colorMap.plains_cloak;
    const capeMat = new THREE.MeshStandardMaterial({ color: pal.main, roughness: 0.85, bumpMap: getClothBumpTexture(), bumpScale: 0.03 });
    const trimMat = new THREE.MeshStandardMaterial({
      color: pal.trim,
      emissive: pal.emis,
      emissiveIntensity: pal.emisInt,
      roughness: 0.55,
    });

    const capeGeo = new THREE.BoxGeometry(0.56, 0.88, 0.05);
    capeGeo.translate(0, -0.44, -0.03);
    const body = new THREE.Mesh(capeGeo, capeMat);
    body.rotation.x = 0.16;
    body.castShadow = true;

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.065, 7, 14, Math.PI * 1.45), trimMat);
    collar.rotation.x = Math.PI / 2;
    collar.rotation.z = -Math.PI * 0.22;
    collar.position.set(0, 0.02, 0.14);

    const hem = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.09, 0.06), trimMat);
    hem.position.set(0, -0.84, -0.16);
    hem.rotation.x = 0.16;

    anchors.cloakSocket.add(body, collar, hem);

    if (k === 'swamp_cloak') {
      for (let s = -1; s <= 1; s += 2) {
        const spore = new THREE.Mesh(new THREE.SphereGeometry(0.06, 7, 6), trimMat);
        spore.position.set(s * 0.2, -0.25, -0.1);
        anchors.cloakSocket.add(spore);
      }
    }
  }

  // 3. Shoulders Cosmetics
  const shItem = cosmetics.shoulders;
  if (shItem) {
    const k = shItem.styleKey;
    const buildPauldron = (side: -1 | 1): THREE.Group => {
      const g = new THREE.Group();
      if (k === 'plains_shoulders') {
        const leather = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.78 });
        const leafMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.65 });
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.6), leather);
        dome.rotation.z = -side * 0.35;
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.24, 5), leafMat);
        leaf.position.set(side * 0.12, 0.14, 0);
        leaf.rotation.z = -side * 0.7;
        g.add(dome, leaf);
      } else if (k === 'swamp_shoulders') {
        const chitin = new THREE.MeshStandardMaterial({ color: 0x26311e, roughness: 0.55, metalness: 0.2 });
        const spore = new THREE.MeshStandardMaterial({ color: 0xa3e635, emissive: 0x84cc16, emissiveIntensity: 1.6, roughness: 0.25 });
        const shell = new THREE.Mesh(new THREE.SphereGeometry(0.23, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.6), chitin);
        shell.rotation.z = -side * 0.35;
        const bulb1 = new THREE.Mesh(new THREE.SphereGeometry(0.07, 7, 6), spore);
        bulb1.position.set(side * 0.1, 0.16, 0.04);
        const bulb2 = new THREE.Mesh(new THREE.SphereGeometry(0.055, 7, 6), spore);
        bulb2.position.set(side * 0.17, 0.08, -0.06);
        g.add(shell, bulb1, bulb2);
      } else if (k === 'frost_shoulders') {
        const silver = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.88, roughness: 0.22 });
        const ice = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x0284c7, emissiveIntensity: 0.95, roughness: 0.16 });
        const rim = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), silver);
        rim.rotation.z = -side * 0.35;
        const shard1 = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.34, 5), ice);
        shard1.position.set(side * 0.14, 0.2, 0);
        shard1.rotation.z = -side * 0.55;
        const shard2 = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.24, 5), ice);
        shard2.position.set(side * 0.18, 0.1, -0.08);
        shard2.rotation.z = -side * 0.8;
        g.add(rim, shard1, shard2);
      } else if (k === 'volcanic_shoulders') {
        const obs = new THREE.MeshStandardMaterial({ color: 0x1c1917, metalness: 0.6, roughness: 0.42 });
        const magma = new THREE.MeshStandardMaterial({ color: 0xfb923c, emissive: 0xf97316, emissiveIntensity: 1.9, roughness: 0.22 });
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.32), obs);
        plate.rotation.z = -side * 0.35;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.36, 4), obs);
        spike.position.set(side * 0.14, 0.2, 0);
        spike.rotation.z = -side * 0.55;
        const vein = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.26), magma);
        vein.position.y = 0.08;
        vein.rotation.z = -side * 0.35;
        g.add(plate, spike, vein);
      }
      return g;
    };
    anchors.shoulderLSocket.add(buildPauldron(-1));
    anchors.shoulderRSocket.add(buildPauldron(1));
  }
}

function createWolfModel(isDire: boolean, isElite: boolean): RigHandles {
  const root = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const baseScale = (isDire ? 1.28 : 0.96) * (isElite ? 1.22 : 1.0);

  const furColor = isDire ? 0x64748b : 0xb85826;
  const accentColor = isDire ? 0xcbd5e1 : 0xe4b37e;
  const darkColor = isDire ? 0x1e293b : 0x3b2113;
  const eyeColor = isDire ? 0xf97316 : 0xfbbf24;

  const furMat = new THREE.MeshStandardMaterial({
    color: furColor,
    roughness: 0.88,
    metalness: 0.04,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    roughness: 0.9,
    metalness: 0.02,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: darkColor,
    roughness: 0.62,
    metalness: 0.08,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: eyeColor,
    emissive: eyeColor,
    emissiveIntensity: 2.0,
    roughness: 0.15,
  });
  const fangMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.25,
    metalness: 0.05,
  });

  const contactShadow = createContactShadow(0.76 * baseScale, 0.44);
  contactShadow.scale.set(0.95, 1.35, 1);
  root.add(contactShadow);

  if (isElite) {
    const auraGeo = new THREE.RingGeometry(0.72 * baseScale, 0.9 * baseScale, 28);
    auraGeo.rotateX(-Math.PI / 2);
    const auraMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const aura = new THREE.Mesh(auraGeo, auraMat);
    aura.position.y = 0.03;
    root.add(aura);
  }

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.52 * baseScale;
  bodyPivot.scale.setScalar(baseScale);
  root.add(bodyPivot);

  // Muscular Chest + Lean Loin + Flank Haunches
  const chest = registerShadow(new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 1), furMat), hitMeshes);
  chest.scale.set(0.92, 0.86, 1.16);
  chest.position.set(0, 0.09, 0.24);
  bodyPivot.add(chest);

  const loin = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.24, 0.58, 8), furMat), hitMeshes);
  loin.rotation.x = Math.PI / 2;
  loin.position.set(0, 0.07, -0.14);
  bodyPivot.add(loin);

  const chestMane = registerShadow(new THREE.Mesh(new THREE.DodecahedronGeometry(0.25, 0), accentMat), hitMeshes);
  chestMane.scale.set(0.94, 0.88, 0.95);
  chestMane.position.set(0, 0.04, 0.36);
  bodyPivot.add(chestMane);

  // Dorsal spine hackles (taller & jagged on larger grey dire wolf)
  const hackleCount = isDire ? 4 : 3;
  for (let h = 0; h < hackleCount; h++) {
    const sp = registerShadow(
      new THREE.Mesh(new THREE.ConeGeometry(isDire ? 0.11 : 0.08, isDire ? 0.28 : 0.18, 5), darkMat),
      hitMeshes
    );
    sp.rotation.x = -0.62;
    sp.position.set(0, 0.29 - h * 0.02, 0.34 - h * 0.18);
    bodyPivot.add(sp);
  }

  // Head + Tapered Snout + Pointed Ears + Hinged Jaw with Fangs
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.23, 0.49);
  bodyPivot.add(headPivot);

  const cranium = registerShadow(new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 1), furMat), hitMeshes);
  cranium.scale.set(0.96, 0.86, 1.06);
  cranium.position.set(0, 0.04, 0.04);
  headPivot.add(cranium);

  // Cheek fur ruffs
  [-1, 1].forEach((side) => {
    const cheek = registerShadow(new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.2, 5), accentMat), hitMeshes);
    cheek.rotation.z = side * 1.15;
    cheek.rotation.y = side * -0.4;
    cheek.position.set(side * 0.17, 0.0, 0.04);
    headPivot.add(cheek);
  });

  // Upper Snout & Wet Dark Nose
  const snout = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.118, 0.28, 7), furMat), hitMeshes);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, 0.02, 0.22);
  headPivot.add(snout);

  const snoutBridge = registerShadow(new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.22), darkMat), hitMeshes);
  snoutBridge.position.set(0, 0.065, 0.22);
  headPivot.add(snoutBridge);

  const nose = registerShadow(new THREE.Mesh(new THREE.SphereGeometry(0.042, 6, 5), darkMat), hitMeshes);
  nose.position.set(0, 0.045, 0.36);
  headPivot.add(nose);

  // Upper Canine Fangs
  [-0.04, 0.04].forEach((fx) => {
    const fang = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.055, 4), fangMat);
    fang.rotation.x = Math.PI;
    fang.position.set(fx, -0.02, 0.31);
    headPivot.add(fang);
  });

  // Articulated Hinged Lower Jaw
  const jawPivot = new THREE.Group();
  jawPivot.position.set(0, -0.035, 0.12);
  headPivot.add(jawPivot);
  const lowerJaw = registerShadow(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.05, 0.22), accentMat), hitMeshes);
  lowerJaw.position.set(0, -0.015, 0.1);
  jawPivot.add(lowerJaw);
  [-0.035, 0.035].forEach((fx) => {
    const lFang = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.045, 4), fangMat);
    lFang.position.set(fx, 0.02, 0.18);
    jawPivot.add(lFang);
  });

  // Pointed Upright Wolf Ears
  [-1, 1].forEach((side) => {
    const ear = registerShadow(new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.22, 5), furMat), hitMeshes);
    ear.position.set(side * 0.125, 0.21, -0.02);
    ear.rotation.z = side * -0.26;
    ear.rotation.x = 0.14;
    headPivot.add(ear);
    const innerEar = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.14, 4), darkMat);
    innerEar.position.set(side * 0.125, 0.195, 0.005);
    innerEar.rotation.z = side * -0.26;
    innerEar.rotation.x = 0.14;
    headPivot.add(innerEar);
  });

  // Glowing Slanting Predator Eyes
  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.028, 0.04), eyeMat);
    eye.position.set(side * 0.095, 0.085, 0.16);
    eye.rotation.z = side * -0.24;
    eye.rotation.y = side * 0.22;
    headPivot.add(eye);
  });

  // 4 Articulated Quadruped Legs (Front: armLPivot/armRPivot, Hind: legLPivot/legRPivot)
  const buildWolfLeg = (xPos: number, zPos: number, isHind: boolean): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(xPos, 0.02, zPos);
    bodyPivot.add(pivot);

    const upper = registerShadow(
      new THREE.Mesh(new THREE.CylinderGeometry(isHind ? 0.095 : 0.082, 0.062, 0.28, 6), furMat),
      hitMeshes
    );
    upper.position.set(0, -0.14, isHind ? -0.02 : 0.01);
    upper.rotation.x = isHind ? 0.24 : -0.14;
    pivot.add(upper);

    const lower = registerShadow(
      new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.044, 0.27, 6), isHind ? furMat : accentMat),
      hitMeshes
    );
    lower.position.set(0, -0.37, isHind ? -0.04 : 0.02);
    lower.rotation.x = isHind ? -0.22 : 0.12;
    pivot.add(lower);

    const paw = registerShadow(new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.068, 0.15), darkMat), hitMeshes);
    paw.position.set(0, -0.49, 0.03);
    pivot.add(paw);
    return pivot;
  };

  const armLPivot = buildWolfLeg(-0.18, 0.31, false);
  const armRPivot = buildWolfLeg(0.18, 0.31, false);
  const legLPivot = buildWolfLeg(-0.18, -0.34, true);
  const legRPivot = buildWolfLeg(0.18, -0.34, true);

  // Articulated Bushy Tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.12, -0.42);
  bodyPivot.add(tailPivot);

  const tailBase = registerShadow(new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.44, 6), furMat), hitMeshes);
  tailBase.rotation.x = -Math.PI * 0.62;
  tailBase.position.set(0, -0.06, -0.2);
  tailPivot.add(tailBase);

  const tailTip = registerShadow(new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.22, 6), accentMat), hitMeshes);
  tailTip.rotation.x = -Math.PI * 0.66;
  tailTip.position.set(0, -0.15, -0.39);
  tailPivot.add(tailTip);

  const weaponPivot = new THREE.Group();
  headPivot.add(weaponPivot);

  return {
    root,
    bodyPivot,
    headPivot,
    armLPivot,
    armRPivot,
    legLPivot,
    legRPivot,
    weaponPivot,
    tailPivot,
    jawPivot,
    isQuadruped: true,
    hitMeshes,
    contactShadow,
    baseScale,
  };
}

let sharedGoblinDaggerTextures: {
  bladeMap: THREE.CanvasTexture;
  bladeBump: THREE.CanvasTexture;
  handleMap: THREE.CanvasTexture;
  handleBump: THREE.CanvasTexture;
} | null = null;

function getGoblinDaggerTextures(maxAnisotropy = 8) {
  if (sharedGoblinDaggerTextures) return sharedGoblinDaggerTextures;

  const size = 256;
  const tau = Math.PI * 2;

  const bCan = document.createElement('canvas');
  bCan.width = bCan.height = size;
  const bCtx = bCan.getContext('2d')!;
  const bImg = bCtx.createImageData(size, size);

  const bbCan = document.createElement('canvas');
  bbCan.width = bbCan.height = size;
  const bbCtx = bbCan.getContext('2d')!;
  const bbImg = bbCtx.createImageData(size, size);

  const hCan = document.createElement('canvas');
  hCan.width = hCan.height = size;
  const hCtx = hCan.getContext('2d')!;
  const hImg = hCtx.createImageData(size, size);

  const hbCan = document.createElement('canvas');
  hbCan.width = hbCan.height = size;
  const hbCtx = hbCan.getContext('2d')!;
  const hbImg = hbCtx.createImageData(size, size);

  for (let py = 0; py < size; py++) {
    const ny = py / size;
    for (let px = 0; px < size; px++) {
      const nx = px / size;
      const o = (py * size + px) * 4;

      // Hammered iron dimples, dark oxidation blotches, and diagonal battle scratches
      const hammer =
        Math.sin(nx * tau * 9 + Math.cos(ny * tau * 8) * 1.1) *
        Math.cos(ny * tau * 10 - Math.sin(nx * tau * 7) * 0.9);
      const oxidePatch =
        Math.sin(nx * tau * 2 + ny * tau * 3) * 0.5 +
        Math.cos(nx * tau * 4 - ny * tau * 2 + 1.2) * 0.35;
      const scratchA = Math.exp(-Math.pow(Math.sin((nx * 4.0 + ny * 7.0) * Math.PI) * 16, 2));
      const scratchB = Math.exp(-Math.pow(Math.sin((nx * 6.0 - ny * 3.0 + 0.35) * Math.PI) * 18, 2));
      const pitNoise = (hash2d(Math.floor(nx * 64) * 19.7 + Math.floor(ny * 64) * 43.3) - 0.5) * 20;

      const rustMix = Math.max(0, Math.min(1, 0.5 - oxidePatch * 0.45));
      const scratchLift = (scratchA * 0.7 + scratchB * 0.55) * 42;
      const baseMetal = 74 + hammer * 13 + oxidePatch * 16 + pitNoise * 0.45 + scratchLift;

      bImg.data[o] = Math.max(26, Math.min(200, Math.round(baseMetal + rustMix * 16)));
      bImg.data[o + 1] = Math.max(24, Math.min(198, Math.round(baseMetal + rustMix * 4)));
      bImg.data[o + 2] = Math.max(26, Math.min(206, Math.round(baseMetal - rustMix * 8 + 8)));
      bImg.data[o + 3] = 255;

      const bbVal = Math.max(
        0,
        Math.min(255, Math.round(140 + hammer * 32 - (scratchA * 68 + scratchB * 55) + pitNoise))
      );
      bbImg.data[o] = bbImg.data[o + 1] = bbImg.data[o + 2] = bbVal;
      bbImg.data[o + 3] = 255;

      // Worn dark wood + oiled leather hide grain for anatomical handle
      const wrapBand = Math.sin(ny * tau * 7 + nx * tau * 2) * 0.5 + 0.5;
      const leatherGrain =
        Math.sin(nx * tau * 18 + Math.cos(ny * tau * 15)) * 0.45 +
        Math.cos(nx * tau * 31 - ny * tau * 24) * 0.35 +
        (hash2d(px * 0.41 + py * 1.73) - 0.5) * 0.45;
      const wearDelta = leatherGrain * 15 - wrapBand * 16;

      hImg.data[o] = Math.max(22, Math.min(130, Math.round(74 + wearDelta)));
      hImg.data[o + 1] = Math.max(15, Math.min(95, Math.round(47 + wearDelta * 0.72)));
      hImg.data[o + 2] = Math.max(10, Math.min(72, Math.round(31 + wearDelta * 0.5)));
      hImg.data[o + 3] = 255;

      const hbVal = Math.max(0, Math.min(255, Math.round(128 + leatherGrain * 48 + wrapBand * 22)));
      hbImg.data[o] = hbImg.data[o + 1] = hbImg.data[o + 2] = hbVal;
      hbImg.data[o + 3] = 255;
    }
  }

  bCtx.putImageData(bImg, 0, 0);
  bbCtx.putImageData(bbImg, 0, 0);
  hCtx.putImageData(hImg, 0, 0);
  hbCtx.putImageData(hbImg, 0, 0);

  const bladeMap = new THREE.CanvasTexture(bCan);
  bladeMap.wrapS = bladeMap.wrapT = THREE.RepeatWrapping;
  bladeMap.repeat.set(6, 2.2);
  bladeMap.colorSpace = THREE.SRGBColorSpace;
  bladeMap.anisotropy = maxAnisotropy;
  bladeMap.needsUpdate = true;

  const bladeBump = new THREE.CanvasTexture(bbCan);
  bladeBump.wrapS = bladeBump.wrapT = THREE.RepeatWrapping;
  bladeBump.repeat.set(6, 2.2);
  bladeBump.colorSpace = THREE.NoColorSpace;
  bladeBump.anisotropy = maxAnisotropy;
  bladeBump.needsUpdate = true;

  const handleMap = new THREE.CanvasTexture(hCan);
  handleMap.wrapS = handleMap.wrapT = THREE.RepeatWrapping;
  handleMap.repeat.set(2, 2);
  handleMap.colorSpace = THREE.SRGBColorSpace;
  handleMap.anisotropy = maxAnisotropy;
  handleMap.needsUpdate = true;

  const handleBump = new THREE.CanvasTexture(hbCan);
  handleBump.wrapS = handleBump.wrapT = THREE.RepeatWrapping;
  handleBump.repeat.set(2, 2);
  handleBump.colorSpace = THREE.NoColorSpace;
  handleBump.anisotropy = maxAnisotropy;
  handleBump.needsUpdate = true;

  sharedGoblinDaggerTextures = { bladeMap, bladeBump, handleMap, handleBump };
  return sharedGoblinDaggerTextures;
}

function makeCurvedGoblinDagger(): THREE.Group {
  const g = new THREE.Group();
  const tex = getGoblinDaggerTextures();

  // Distinct PBR materials: dark hammered iron flat face vs brighter honed steel bevels,
  // matte worn leather grip, hemp cord lashing, and aged bone counterweight pommel.
  const bladeCoreMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tex.bladeMap,
    bumpMap: tex.bladeBump,
    bumpScale: 0.024,
    roughness: 0.52,
    metalness: 0.76,
  });
  const bladeBevelMat = new THREE.MeshStandardMaterial({
    color: 0xd0d8e2,
    bumpMap: tex.bladeBump,
    bumpScale: 0.009,
    roughness: 0.28,
    metalness: 0.84,
  });
  const scrapIronMat = new THREE.MeshStandardMaterial({
    color: 0x3b434f,
    bumpMap: tex.bladeBump,
    bumpScale: 0.02,
    roughness: 0.48,
    metalness: 0.76,
  });
  const leatherGripMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tex.handleMap,
    bumpMap: tex.handleBump,
    bumpScale: 0.028,
    roughness: 0.86,
    metalness: 0.04,
  });
  const strapMat = new THREE.MeshStandardMaterial({
    color: 0x5c361e,
    bumpMap: tex.handleBump,
    bumpScale: 0.022,
    roughness: 0.84,
    metalness: 0.05,
  });
  const cordMat = new THREE.MeshStandardMaterial({
    color: 0x9b7a50,
    bumpMap: tex.handleBump,
    bumpScale: 0.018,
    roughness: 0.92,
    metalness: 0.02,
  });
  const boneMat = new THREE.MeshStandardMaterial({
    color: 0xdfd3b8,
    bumpMap: tex.handleBump,
    bumpScale: 0.012,
    roughness: 0.58,
    metalness: 0.04,
  });

  // 1. Anatomical curved wooden/leather handle centered strictly at (0, 0, 0) hand grip pivot
  const handleGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.026, -0.115),
      new THREE.Vector2(0.046, -0.095),
      new THREE.Vector2(0.036, -0.055),
      new THREE.Vector2(0.043, 0.0),
      new THREE.Vector2(0.039, 0.055),
      new THREE.Vector2(0.035, 0.105),
      new THREE.Vector2(0.044, 0.135),
      new THREE.Vector2(0.03, 0.148),
    ],
    12
  );
  handleGeo.rotateX(Math.PI / 2);
  // Apply subtle organic goblin-carved curvature to the grip profile
  const hPos = handleGeo.attributes.position;
  for (let i = 0; i < hPos.count; i++) {
    const pz = hPos.getZ(i);
    const curveY = -Math.pow(pz / 0.14, 2) * 0.012;
    const curveX = Math.sin((pz + 0.12) * 14.0) * 0.004;
    hPos.setX(i, hPos.getX(i) + curveX);
    hPos.setY(i, hPos.getY(i) + curveY);
  }
  hPos.needsUpdate = true;
  handleGeo.computeVertexNormals();
  handleGeo.computeBoundingBox();
  handleGeo.computeBoundingSphere();

  const handleMesh = new THREE.Mesh(handleGeo, leatherGripMat);
  handleMesh.castShadow = true;
  handleMesh.receiveShadow = true;
  g.add(handleMesh);

  // Diagonal worn leather & hemp cord wraps along the handle
  for (let i = 0; i < 6; i++) {
    const zOff = -0.088 + i * 0.038;
    const wrapRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.042, 0.0085, 6, 12),
      i === 5 || i === 0 ? cordMat : strapMat
    );
    wrapRing.position.set(0, -Math.pow(zOff / 0.14, 2) * 0.008, zOff);
    wrapRing.rotation.set(i % 2 === 0 ? 0.34 : -0.34, i % 2 === 0 ? 0.2 : -0.2, 0);
    wrapRing.castShadow = true;
    g.add(wrapRing);
  }

  // 2. Aged bone pommel + stylized creature tooth counterweight at rear (-Z)
  const pommelCollarGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.042, -0.155),
      new THREE.Vector2(0.052, -0.142),
      new THREE.Vector2(0.044, -0.118),
      new THREE.Vector2(0.034, -0.105),
    ],
    10
  );
  pommelCollarGeo.rotateX(Math.PI / 2);
  const pommelCollar = new THREE.Mesh(pommelCollarGeo, scrapIronMat);
  pommelCollar.position.set(0, -0.01, 0);
  pommelCollar.castShadow = true;
  g.add(pommelCollar);

  const boneKnobGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.0, -0.205),
      new THREE.Vector2(0.036, -0.19),
      new THREE.Vector2(0.052, -0.168),
      new THREE.Vector2(0.042, -0.145),
      new THREE.Vector2(0.025, -0.135),
    ],
    10
  );
  boneKnobGeo.rotateX(Math.PI / 2);
  const boneKnob = new THREE.Mesh(boneKnobGeo, boneMat);
  boneKnob.position.set(0, -0.012, 0);
  boneKnob.castShadow = true;
  g.add(boneKnob);

  // Curved creature fang spur extending from the bone pommel
  const fangShape = new THREE.Shape();
  fangShape.moveTo(-0.018, 0);
  fangShape.lineTo(0.018, 0);
  fangShape.lineTo(0.01, -0.048);
  fangShape.lineTo(-0.024, -0.082);
  fangShape.lineTo(-0.02, -0.036);
  fangShape.closePath();
  const fangGeo = new THREE.ExtrudeGeometry(fangShape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 1,
  });
  fangGeo.translate(0, 0, -0.009);
  fangGeo.rotateX(Math.PI / 2);
  fangGeo.rotateZ(0.42);
  const pommelFang = new THREE.Mesh(fangGeo, boneMat);
  pommelFang.position.set(0, -0.014, -0.185);
  pommelFang.castShadow = true;
  g.add(pommelFang);

  // 3. Asymmetric hammered scrap-iron crossguard + junction leather lashing
  const guardGroup = new THREE.Group();
  guardGroup.position.set(0, 0, 0.15);
  // Tilted to align with the canted blade plane so it reads cleanly at 45 deg
  guardGroup.rotation.z = 0.42;
  g.add(guardGroup);

  const guardShape = new THREE.Shape();
  guardShape.moveTo(-0.072, -0.022);
  guardShape.lineTo(0.098, -0.016); // longer forged quillon on cutting belly side
  guardShape.lineTo(0.115, 0.012);
  guardShape.lineTo(0.086, 0.034);
  guardShape.lineTo(0.012, 0.028);
  guardShape.lineTo(-0.054, 0.036);
  guardShape.lineTo(-0.086, 0.016); // battered short hooked stub on spine side
  guardShape.closePath();

  const guardGeo = new THREE.ExtrudeGeometry(guardShape, {
    depth: 0.038,
    bevelEnabled: true,
    bevelThickness: 0.009,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  guardGeo.translate(0, 0, -0.019);
  guardGeo.computeVertexNormals();
  const guardMesh = new THREE.Mesh(guardGeo, scrapIronMat);
  guardMesh.rotation.z = 0.1;
  guardMesh.castShadow = true;
  guardMesh.receiveShadow = true;
  guardGroup.add(guardMesh);

  // Guard rivets + thick rawhide collar lashing blade tang into crossguard
  const rivetGeo = new THREE.SphereGeometry(0.01, 6, 6);
  [-0.042, 0.056].forEach((rx) => {
    const rFront = new THREE.Mesh(rivetGeo, bladeBevelMat);
    rFront.position.set(rx, 0.008, 0.024);
    guardGroup.add(rFront);
  });

  const tangLash = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.011, 6, 12), cordMat);
  tangLash.position.set(0, 0.005, 0.036);
  tangLash.rotation.set(0.26, -0.18, 0);
  tangLash.castShadow = true;
  guardGroup.add(tangLash);

  const tangStrap = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.01, 6, 12), strapMat);
  tangStrap.position.set(0, 0.004, 0.056);
  tangStrap.rotation.set(-0.28, 0.22, 0);
  tangStrap.castShadow = true;
  guardGroup.add(tangStrap);

  // 4. Curved, wide-bellied & spine-serrated Goblin cleaver-dagger blade (ExtrudeGeometry + bevels)
  // Group 0 = hammered dark oxidized iron faces; Group 1 = bright honed steel cutting bevels
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.048, 0); // thick spine base
  bladeShape.lineTo(-0.056, 0.13);
  bladeShape.lineTo(-0.076, 0.175); // serrated back notch tooth 1
  bladeShape.lineTo(-0.042, 0.225);
  bladeShape.lineTo(-0.068, 0.295); // serrated back notch tooth 2
  bladeShape.lineTo(-0.034, 0.345);
  bladeShape.lineTo(-0.058, 0.415); // serrated back notch tooth 3
  bladeShape.lineTo(-0.022, 0.475);
  bladeShape.lineTo(-0.038, 0.56);
  bladeShape.lineTo(-0.012, 0.695); // sharp wicked hooked apex
  bladeShape.quadraticCurveTo(0.095, 0.46, 0.098, 0.265); // wide sweeping curved belly edge
  bladeShape.quadraticCurveTo(0.092, 0.11, 0.068, 0.0);
  bladeShape.closePath();

  const bladeDepth = 0.018;
  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: bladeDepth,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.014,
    bevelSegments: 2,
    curveSegments: 10,
  });
  bladeGeo.translate(0, 0, -bladeDepth * 0.5);
  bladeGeo.rotateX(Math.PI / 2);
  bladeGeo.computeVertexNormals();
  bladeGeo.computeBoundingBox();
  bladeGeo.computeBoundingSphere();

  const blade = new THREE.Mesh(bladeGeo, [bladeCoreMat, bladeBevelMat]);
  blade.position.set(0, 0, 0.02);
  // Orient cutting belly toward upward-right so 45 deg overhead camera reads both silhouette & gleaming bevel edge
  blade.rotation.z = Math.PI / 2;
  blade.castShadow = true;
  blade.receiveShadow = true;
  guardGroup.add(blade);

  // Forged iron spine fuller & pin near blade heel
  const bolsterSpine = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.032, 0.24), scrapIronMat);
  bolsterSpine.position.set(0, -0.036, 0.13);
  bolsterSpine.rotation.x = 0.04;
  bolsterSpine.castShadow = true;
  guardGroup.add(bolsterSpine);

  return g;
}

let sharedGoblinSpearTextures: {
  woodMap: THREE.CanvasTexture;
  woodBump: THREE.CanvasTexture;
  leatherBump: THREE.CanvasTexture;
  ironScratchBump: THREE.CanvasTexture;
} | null = null;

function getGoblinSpearTextures(maxAnisotropy = 8) {
  if (sharedGoblinSpearTextures) return sharedGoblinSpearTextures;

  const size = 256;
  const tau = Math.PI * 2;

  // 1. Weathered gnarled dark wood grain flowing along U (length of TubeGeometry)
  const wCan = document.createElement('canvas');
  wCan.width = wCan.height = size;
  const wCtx = wCan.getContext('2d')!;
  const wImg = wCtx.createImageData(size, size);

  const wbCan = document.createElement('canvas');
  wbCan.width = wbCan.height = size;
  const wbCtx = wbCan.getContext('2d')!;
  const wbImg = wbCtx.createImageData(size, size);

  // 2. Worn leather hide & braided cord bump texture
  const lCan = document.createElement('canvas');
  lCan.width = lCan.height = size;
  const lCtx = lCan.getContext('2d')!;
  const lImg = lCtx.createImageData(size, size);

  // 3. Hammered & scratched dark iron bump texture
  const iCan = document.createElement('canvas');
  iCan.width = iCan.height = size;
  const iCtx = iCan.getContext('2d')!;
  const iImg = iCtx.createImageData(size, size);

  for (let py = 0; py < size; py++) {
    const ny = py / size; // Circumferential V on TubeGeometry
    for (let px = 0; px < size; px++) {
      const nx = px / size; // Longitudinal U along spear shaft

      // Two organic dark wood knots distorting adjacent fibers
      const knotA = Math.exp(-Math.pow(((nx - 0.28 + 1) % 1 - 0.5) * 8.5, 2) - Math.pow(((ny - 0.35 + 1) % 1 - 0.5) * 6.5, 2));
      const knotB = Math.exp(-Math.pow(((nx - 0.72 + 1) % 1 - 0.5) * 9.0, 2) - Math.pow(((ny - 0.75 + 1) % 1 - 0.5) * 6.0, 2));
      const knotPull = (knotA + knotB) * 3.8;

      const fiberWarp = Math.sin(nx * tau * 3 + ny * tau * 2) * 0.6 + knotPull;
      const grain =
        Math.sin(ny * tau * 14 + fiberWarp) * 0.55 +
        Math.cos(ny * tau * 29 + Math.sin(nx * tau * 5) * 1.1) * 0.3 +
        Math.sin(ny * tau * 53 + nx * tau * 3) * 0.15;
      const barkWear = Math.sin(nx * tau * 6 + Math.cos(ny * tau * 4) * 1.4) * 0.5 + 0.5;
      const gouge = hash2d(Math.floor(nx * 64) * 17.3 + Math.floor(ny * 48) * 59.1) > 0.95 ? -26 : 0;

      const delta = grain * 18 - (knotA + knotB) * 28 - barkWear * 10 + gouge;
      const r = Math.max(18, Math.min(180, Math.round(92 + delta)));
      const g = Math.max(14, Math.min(150, Math.round(64 + delta * 0.8)));
      const b = Math.max(10, Math.min(120, Math.round(41 + delta * 0.58)));

      const o = (py * size + px) * 4;
      wImg.data[o] = r;
      wImg.data[o + 1] = g;
      wImg.data[o + 2] = b;
      wImg.data[o + 3] = 255;

      const wbVal = Math.max(0, Math.min(255, Math.round(138 + grain * 42 - (knotA + knotB) * 40 + gouge * 1.5)));
      wbImg.data[o] = wbImg.data[o + 1] = wbImg.data[o + 2] = wbVal;
      wbImg.data[o + 3] = 255;

      const leatherCell =
        Math.sin(nx * tau * 22 + Math.cos(ny * tau * 18)) * 0.45 +
        Math.cos(nx * tau * 37 - ny * tau * 31) * 0.35 +
        (hash2d(px * 0.37 + py * 1.91) - 0.5) * 0.5;
      const lVal = Math.max(0, Math.min(255, Math.round(132 + leatherCell * 52)));
      lImg.data[o] = lImg.data[o + 1] = lImg.data[o + 2] = lVal;
      lImg.data[o + 3] = 255;

      // Hammered pockmarks + diagonal battle scratches on forged iron
      const hammer = Math.sin(nx * tau * 12 + Math.sin(ny * tau * 12)) * Math.cos(ny * tau * 11 - nx * tau * 7);
      const scratchA = Math.exp(-Math.pow((Math.sin((nx * 3.5 + ny * 6.0) * Math.PI) * 14), 2)) * 0.7;
      const scratchB = Math.exp(-Math.pow((Math.sin((nx * 5.0 - ny * 4.0) * Math.PI) * 16), 2)) * 0.6;
      const iVal = Math.max(0, Math.min(255, Math.round(145 + hammer * 26 - (scratchA + scratchB) * 75)));
      iImg.data[o] = iImg.data[o + 1] = iImg.data[o + 2] = iVal;
      iImg.data[o + 3] = 255;
    }
  }

  wCtx.putImageData(wImg, 0, 0);
  wbCtx.putImageData(wbImg, 0, 0);
  lCtx.putImageData(lImg, 0, 0);
  iCtx.putImageData(iImg, 0, 0);

  const woodMap = new THREE.CanvasTexture(wCan);
  woodMap.wrapS = woodMap.wrapT = THREE.RepeatWrapping;
  woodMap.repeat.set(3, 1);
  woodMap.colorSpace = THREE.SRGBColorSpace;
  woodMap.anisotropy = maxAnisotropy;
  woodMap.needsUpdate = true;

  const woodBump = new THREE.CanvasTexture(wbCan);
  woodBump.wrapS = woodBump.wrapT = THREE.RepeatWrapping;
  woodBump.repeat.set(3, 1);
  woodBump.colorSpace = THREE.NoColorSpace;
  woodBump.anisotropy = maxAnisotropy;
  woodBump.needsUpdate = true;

  const leatherBump = new THREE.CanvasTexture(lCan);
  leatherBump.wrapS = leatherBump.wrapT = THREE.RepeatWrapping;
  leatherBump.repeat.set(2, 2);
  leatherBump.colorSpace = THREE.NoColorSpace;
  leatherBump.anisotropy = maxAnisotropy;
  leatherBump.needsUpdate = true;

  const ironScratchBump = new THREE.CanvasTexture(iCan);
  ironScratchBump.wrapS = ironScratchBump.wrapT = THREE.RepeatWrapping;
  ironScratchBump.repeat.set(2, 2);
  ironScratchBump.colorSpace = THREE.NoColorSpace;
  ironScratchBump.anisotropy = maxAnisotropy;
  ironScratchBump.needsUpdate = true;

  sharedGoblinSpearTextures = { woodMap, woodBump, leatherBump, ironScratchBump };
  return sharedGoblinSpearTextures;
}

function orientRingAlongTangent(obj: THREE.Object3D, tangent: THREE.Vector3): void {
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), tangent.clone().normalize());
  obj.quaternion.copy(q);
}

function makeGoblinSpear(): THREE.Group {
  const g = new THREE.Group();
  const tex = getGoblinSpearTextures();

  // Distinct PBR surface contrast: matte gnarled wood, oiled hide & rawhide, tarnished iron & bone
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tex.woodMap,
    bumpMap: tex.woodBump,
    bumpScale: 0.036,
    roughness: 0.85,
    metalness: 0.04,
  });
  const knotMat = new THREE.MeshStandardMaterial({
    color: 0x3b2617,
    bumpMap: tex.woodBump,
    bumpScale: 0.04,
    roughness: 0.9,
    metalness: 0.03,
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x4b2c19,
    bumpMap: tex.leatherBump,
    bumpScale: 0.025,
    roughness: 0.8,
    metalness: 0.06,
  });
  const cordMat = new THREE.MeshStandardMaterial({
    color: 0x9b794f,
    bumpMap: tex.leatherBump,
    bumpScale: 0.02,
    roughness: 0.92,
    metalness: 0.02,
  });
  const forgedIronMat = new THREE.MeshStandardMaterial({
    color: 0x7b8594,
    bumpMap: tex.ironScratchBump,
    bumpScale: 0.022,
    roughness: 0.35,
    metalness: 0.75,
  });
  const darkIronMat = new THREE.MeshStandardMaterial({
    color: 0x3f4754,
    bumpMap: tex.ironScratchBump,
    bumpScale: 0.018,
    roughness: 0.44,
    metalness: 0.78,
  });
  const boneMat = new THREE.MeshStandardMaterial({
    color: 0xe6dcc5,
    roughness: 0.46,
    metalness: 0.04,
  });
  const ragMat = new THREE.MeshStandardMaterial({
    color: 0x8a2822,
    bumpMap: tex.leatherBump,
    bumpScale: 0.02,
    roughness: 0.92,
    metalness: 0.02,
  });

  // 1. Hand-carved organic curved wooden shaft (CatmullRomCurve3 + tapered TubeGeometry)
  // Passes strictly through (0, 0, 0) so Goblin hand grip pivot stays exact.
  const shaftCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.008, -0.005, -0.52),
    new THREE.Vector3(0.012, 0.006, -0.24),
    new THREE.Vector3(0.0, 0.0, 0.0),
    new THREE.Vector3(-0.015, 0.01, 0.38),
    new THREE.Vector3(0.012, 0.014, 0.78),
    new THREE.Vector3(-0.006, 0.004, 1.14),
    new THREE.Vector3(0.0, 0.0, 1.38),
  ]);

  const tubularSegments = 30;
  const radialSegments = 10;
  const shaftGeo = new THREE.TubeGeometry(shaftCurve, tubularSegments, 0.035, radialSegments, false);

  // Modulate radius organically along length (thicker gnarled grip, slight hand-whittled flats & tapers)
  const posAttr = shaftGeo.attributes.position;
  const centerPt = new THREE.Vector3();
  const radialOffset = new THREE.Vector3();
  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    shaftCurve.getPointAt(t, centerPt);
    const lenScale =
      0.84 +
      0.22 * Math.sin(t * Math.PI) +
      0.06 * Math.sin(t * 22.0 + 0.5) -
      0.06 * Math.pow(t, 3);
    for (let j = 0; j <= radialSegments; j++) {
      const idx = i * (radialSegments + 1) + j;
      const ang = (j / radialSegments) * Math.PI * 2;
      const whittle = 1 + 0.045 * Math.cos(ang * 3 + t * 14.0);
      radialOffset.set(
        posAttr.getX(idx) - centerPt.x,
        posAttr.getY(idx) - centerPt.y,
        posAttr.getZ(idx) - centerPt.z
      );
      radialOffset.multiplyScalar(lenScale * whittle);
      posAttr.setXYZ(
        idx,
        centerPt.x + radialOffset.x,
        centerPt.y + radialOffset.y,
        centerPt.z + radialOffset.z
      );
    }
  }
  posAttr.needsUpdate = true;
  shaftGeo.computeVertexNormals();
  shaftGeo.computeBoundingBox();
  shaftGeo.computeBoundingSphere();

  const shaftMesh = new THREE.Mesh(shaftGeo, woodMat);
  shaftMesh.castShadow = true;
  shaftMesh.receiveShadow = true;
  g.add(shaftMesh);

  // Sculpted branch knots & bark swell collars along the wooden shaft
  const knotConfigs = [
    { t: 0.16, angle: 0.9, scale: 1.0 },
    { t: 0.48, angle: -2.1, scale: 1.15 },
    { t: 0.72, angle: 2.3, scale: 0.95 },
  ];
  for (const kc of knotConfigs) {
    const kp = shaftCurve.getPointAt(kc.t);
    const kt = shaftCurve.getTangentAt(kc.t);
    const knotCollar = new THREE.Mesh(new THREE.TorusGeometry(0.036 * kc.scale, 0.0085, 6, 10), knotMat);
    knotCollar.position.copy(kp);
    orientRingAlongTangent(knotCollar, kt);
    knotCollar.rotateX(0.18);
    g.add(knotCollar);

    const knotStub = new THREE.Mesh(new THREE.DodecahedronGeometry(0.022 * kc.scale, 0), knotMat);
    knotStub.position.set(
      kp.x + Math.cos(kc.angle) * 0.034,
      kp.y + Math.sin(kc.angle) * 0.034,
      kp.z
    );
    knotStub.scale.set(1.15, 0.85, 1.35);
    knotStub.castShadow = true;
    g.add(knotStub);
  }

  // 2. Mid-shaft ergonomic leather grip sleeve (LatheGeometry) + crossed rawhide straps (TorusGeometry)
  const gripPoints = [
    new THREE.Vector2(0.033, -0.155),
    new THREE.Vector2(0.047, -0.145),
    new THREE.Vector2(0.041, -0.115),
    new THREE.Vector2(0.044, -0.06),
    new THREE.Vector2(0.042, 0.0),
    new THREE.Vector2(0.044, 0.06),
    new THREE.Vector2(0.041, 0.115),
    new THREE.Vector2(0.047, 0.145),
    new THREE.Vector2(0.033, 0.155),
  ];
  const gripSleeveGeo = new THREE.LatheGeometry(gripPoints, 12);
  gripSleeveGeo.rotateX(Math.PI / 2);
  const gripSleeve = new THREE.Mesh(gripSleeveGeo, leatherMat);
  gripSleeve.position.set(0, 0, 0);
  gripSleeve.castShadow = true;
  g.add(gripSleeve);

  for (let i = 0; i < 6; i++) {
    const zOff = -0.11 + i * 0.044;
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.0085, 6, 12), i % 2 === 0 ? cordMat : leatherMat);
    strap.position.set(0, 0, zOff);
    strap.rotation.set(i % 2 === 0 ? 0.38 : -0.38, i % 2 === 0 ? 0.24 : -0.24, 0);
    g.add(strap);
  }

  // Upper junction leather & cord lashing anchoring the forged socket to the shaft
  const upperLashBase = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.032, -0.095),
        new THREE.Vector2(0.048, -0.078),
        new THREE.Vector2(0.046, 0.0),
        new THREE.Vector2(0.052, 0.075),
        new THREE.Vector2(0.035, 0.095),
      ],
      12
    ).rotateX(Math.PI / 2),
    leatherMat
  );
  const upperPos = shaftCurve.getPointAt(0.92);
  const upperTan = shaftCurve.getTangentAt(0.92);
  upperLashBase.position.copy(upperPos);
  orientRingAlongTangent(upperLashBase, upperTan);
  upperLashBase.castShadow = true;
  g.add(upperLashBase);

  for (let i = 0; i < 6; i++) {
    const tWrap = 0.875 + i * 0.02;
    const wp = shaftCurve.getPointAt(tWrap);
    const wt = shaftCurve.getTangentAt(tWrap);
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.049, 0.011, 6, 12), i % 2 === 0 ? cordMat : leatherMat);
    coil.position.copy(wp);
    orientRingAlongTangent(coil, wt);
    coil.rotateX(i % 2 === 0 ? 0.34 : -0.34);
    coil.rotateY(i % 2 === 0 ? -0.18 : 0.18);
    coil.castShadow = true;
    g.add(coil);
  }

  // 3. Forged iron socket collar + rivets + beveled serrated Goblin spearhead (ExtrudeGeometry)
  const tipStart = shaftCurve.getPointAt(1.0);
  const tipTan = shaftCurve.getTangentAt(1.0);

  const socketGroup = new THREE.Group();
  socketGroup.position.copy(tipStart);
  orientRingAlongTangent(socketGroup, tipTan);
  g.add(socketGroup);

  const socketGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.038, -0.06),
      new THREE.Vector2(0.052, -0.045),
      new THREE.Vector2(0.047, 0.01),
      new THREE.Vector2(0.058, 0.055),
      new THREE.Vector2(0.042, 0.095),
      new THREE.Vector2(0.022, 0.12),
    ],
    12
  );
  socketGeo.rotateX(Math.PI / 2);
  const socketMesh = new THREE.Mesh(socketGeo, darkIronMat);
  socketMesh.castShadow = true;
  socketGroup.add(socketMesh);

  // 4 forged rivets around the iron socket
  const rivetGeo = new THREE.SphereGeometry(0.011, 6, 6);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const rivet = new THREE.Mesh(rivetGeo, forgedIronMat);
    rivet.position.set(Math.cos(a) * 0.05, Math.sin(a) * 0.05, 0.012);
    socketGroup.add(rivet);
  }

  // Jagged asymmetric serrated spearhead blade with crisp light-catching bevels
  const headShape = new THREE.Shape();
  headShape.moveTo(-0.03, 0);
  headShape.lineTo(-0.065, 0.06);
  headShape.lineTo(-0.132, 0.11); // lower left wicked barb
  headShape.lineTo(-0.074, 0.185);
  headShape.lineTo(-0.112, 0.255); // mid-left serrated tooth
  headShape.lineTo(-0.064, 0.325);
  headShape.lineTo(-0.088, 0.39); // upper-left serration
  headShape.lineTo(-0.042, 0.47);
  headShape.lineTo(0.0, 0.65); // sharp apex
  headShape.lineTo(0.048, 0.45);
  headShape.lineTo(0.082, 0.37); // upper-right notch
  headShape.lineTo(0.056, 0.31);
  headShape.lineTo(0.106, 0.23); // mid-right serrated tooth
  headShape.lineTo(0.07, 0.17);
  headShape.lineTo(0.122, 0.095); // lower-right barb
  headShape.lineTo(0.062, 0.055);
  headShape.lineTo(0.03, 0);
  headShape.closePath();

  const bladeDepth = 0.022;
  const headGeo = new THREE.ExtrudeGeometry(headShape, {
    depth: bladeDepth,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  headGeo.translate(0, 0, -bladeDepth * 0.5);
  headGeo.rotateX(Math.PI / 2);
  headGeo.computeVertexNormals();

  const spearHead = new THREE.Mesh(headGeo, forgedIronMat);
  spearHead.position.set(0, 0, 0.075);
  // Roll blade 22 deg so bevel edges & serrations catch sunlight from top-down 45 deg camera
  spearHead.rotation.z = 0.38;
  spearHead.castShadow = true;
  spearHead.receiveShadow = true;
  socketGroup.add(spearHead);

  // Forged central reinforcing spine ridge along blade base
  const spineGeo = new THREE.ConeGeometry(0.024, 0.36, 4);
  spineGeo.rotateX(Math.PI / 2);
  const spineMesh = new THREE.Mesh(spineGeo, darkIronMat);
  spineMesh.scale.set(0.85, 1.35, 1.0);
  spineMesh.position.set(0, 0, 0.25);
  spearHead.add(spineMesh);

  // 4. Rear counterweight conical butt spike (LatheGeometry) + hanging tribal fang & tattered rag
  const buttStart = shaftCurve.getPointAt(0.0);
  const buttTan = shaftCurve.getTangentAt(0.0);
  const buttGroup = new THREE.Group();
  buttGroup.position.copy(buttStart);
  orientRingAlongTangent(buttGroup, buttTan);
  g.add(buttGroup);

  const buttCord = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.009, 6, 10), cordMat);
  buttCord.position.set(0, 0, 0.02);
  buttGroup.add(buttCord);

  const buttSpikeGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.0, -0.23),
      new THREE.Vector2(0.022, -0.14),
      new THREE.Vector2(0.041, -0.068),
      new THREE.Vector2(0.036, -0.045),
      new THREE.Vector2(0.044, -0.012),
      new THREE.Vector2(0.032, 0.015),
    ],
    10
  );
  buttSpikeGeo.rotateX(Math.PI / 2);
  const buttSpike = new THREE.Mesh(buttSpikeGeo, darkIronMat);
  buttSpike.castShadow = true;
  buttGroup.add(buttSpike);

  // Hanging tribal talisman: suspension ring + curved bone fang + torn cloth streamer near blade junction
  const talismanAnchor = new THREE.Group();
  talismanAnchor.position.set(0.038, -0.036, 1.29);
  talismanAnchor.rotation.set(-0.35, 0.15, -0.22);
  g.add(talismanAnchor);

  const charmLoop = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.006, 6, 10), cordMat);
  charmLoop.rotation.y = Math.PI / 2;
  talismanAnchor.add(charmLoop);

  const fangCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.01, 0),
    new THREE.Vector3(0.015, -0.065, -0.02),
    new THREE.Vector3(0.01, -0.125, -0.055),
    new THREE.Vector3(-0.005, -0.165, -0.085),
  ]);
  const fangGeo = new THREE.TubeGeometry(fangCurve, 10, 0.014, 7, false);
  const fPos = fangGeo.attributes.position;
  const fPt = new THREE.Vector3();
  const fOff = new THREE.Vector3();
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    fangCurve.getPointAt(t, fPt);
    const taper = Math.max(0.14, 1 - t * 0.86);
    for (let j = 0; j <= 7; j++) {
      const idx = i * 8 + j;
      fOff.set(fPos.getX(idx) - fPt.x, fPos.getY(idx) - fPt.y, fPos.getZ(idx) - fPt.z).multiplyScalar(taper);
      fPos.setXYZ(idx, fPt.x + fOff.x, fPt.y + fOff.y, fPt.z + fOff.z);
    }
  }
  fPos.needsUpdate = true;
  fangGeo.computeVertexNormals();
  const fangMesh = new THREE.Mesh(fangGeo, boneMat);
  fangMesh.castShadow = true;
  talismanAnchor.add(fangMesh);

  // Tattered notched crimson cloth strip hanging beside the fang
  const ragShape = new THREE.Shape();
  ragShape.moveTo(-0.024, 0);
  ragShape.lineTo(0.026, 0);
  ragShape.lineTo(0.032, -0.11);
  ragShape.lineTo(0.008, -0.19);
  ragShape.lineTo(-0.002, -0.14);
  ragShape.lineTo(-0.022, -0.21);
  ragShape.lineTo(-0.03, -0.10);
  ragShape.closePath();

  const ragGeo = new THREE.ExtrudeGeometry(ragShape, {
    depth: 0.007,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.002,
    bevelSegments: 1,
  });
  const ragMesh = new THREE.Mesh(ragGeo, ragMat);
  ragMesh.position.set(-0.025, -0.015, -0.025);
  ragMesh.rotation.set(-0.42, 0.35, -0.18);
  ragMesh.castShadow = true;
  talismanAnchor.add(ragMesh);

  return g;
}

/**
 * Builds detailed ferocious Goblin models (Dagger & Spear variants) matching the mottled green skin,
 * glowing red eyes, jagged fanged jaws, ear rings, cloth wraps, and signature weapons.
 */
function createGoblinModel(variant: 'dagger' | 'spear', isElite: boolean): RigHandles {
  const root = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const baseScale = isElite ? 1.24 : 0.94;

  const skinMat = new THREE.MeshStandardMaterial({
    color: variant === 'dagger' ? 0x627744 : 0x566c3c,
    roughness: 0.74,
    metalness: 0.08,
  });
  const spotSkinMat = new THREE.MeshStandardMaterial({
    color: 0x3b4d28,
    roughness: 0.8,
    metalness: 0.06,
  });
  const ragMat = new THREE.MeshStandardMaterial({
    color: isElite ? 0x451a1a : 0x29221d,
    roughness: 0.9,
    metalness: 0.06,
  });
  const wrapMat = new THREE.MeshStandardMaterial({
    color: 0xb7a688,
    roughness: 0.88,
    metalness: 0.03,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: isElite ? 0xd97706 : 0x94a3b8,
    roughness: 0.3,
    metalness: 0.82,
  });
  const boneMat = new THREE.MeshStandardMaterial({
    color: 0xe7dec8,
    roughness: 0.45,
    metalness: 0.04,
  });
  const eyeGlowMat = new THREE.MeshStandardMaterial({
    color: 0xff4b26,
    emissive: 0xff2b00,
    emissiveIntensity: 2.35,
    roughness: 0.15,
  });
  const tongueMat = new THREE.MeshStandardMaterial({
    color: 0xb94c54,
    roughness: 0.55,
    metalness: 0.04,
  });

  const contactShadow = createContactShadow(0.68 * baseScale, 0.44);
  root.add(contactShadow);

  if (isElite) {
    const auraGeo = new THREE.RingGeometry(0.68 * baseScale, 0.86 * baseScale, 28);
    auraGeo.rotateX(-Math.PI / 2);
    const auraMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    });
    const aura = new THREE.Mesh(auraGeo, auraMat);
    aura.position.y = 0.03;
    root.add(aura);
  }

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.62 * baseScale;
  bodyPivot.scale.setScalar(baseScale);
  root.add(bodyPivot);

  // Hunched lean torso + ragged vest + bone skull necklace
  const torso = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.58, 9), skinMat), hitMeshes);
  torso.position.set(0, 0.32, 0.02);
  torso.rotation.x = 0.14;
  bodyPivot.add(torso);

  const hunch = registerShadow(new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), spotSkinMat), hitMeshes);
  hunch.position.set(0, 0.52, -0.1);
  hunch.scale.set(1.1, 0.78, 0.92);
  bodyPivot.add(hunch);

  const tunic = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.34, 0.34, 8), ragMat), hitMeshes);
  tunic.position.set(0, 0.12, 0);
  bodyPivot.add(tunic);

  // Tattered shawl & skull pendant
  const shawl = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.18, 8), ragMat), hitMeshes);
  shawl.position.set(0, 0.52, 0.01);
  bodyPivot.add(shawl);

  const pendant = registerShadow(new THREE.Mesh(new THREE.DodecahedronGeometry(0.075, 0), boneMat), hitMeshes);
  pendant.position.set(0, 0.42, 0.27);
  bodyPivot.add(pendant);

  // Head + brow ridges + hooked nose + glowing red eyes + pointed ears with ear-rings + fanged jaw
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.66, 0.14);
  bodyPivot.add(headPivot);

  const cranium = registerShadow(new THREE.Mesh(new THREE.DodecahedronGeometry(0.25, 0), skinMat), hitMeshes);
  cranium.position.set(0, 0.14, 0.02);
  cranium.scale.set(1.06, 0.92, 1.08);
  headPivot.add(cranium);

  const brow = registerShadow(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.07, 0.14), spotSkinMat), hitMeshes);
  brow.position.set(0, 0.22, 0.18);
  brow.rotation.x = 0.18;
  headPivot.add(brow);

  const nose = registerShadow(new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.22, 6), skinMat), hitMeshes);
  nose.position.set(0, 0.13, 0.28);
  nose.rotation.x = Math.PI * 0.58;
  headPivot.add(nose);

  // Glowing piercing red-orange eyes
  const eyeGeo = new THREE.SphereGeometry(0.048, 8, 8);
  const eyeL = new THREE.Mesh(eyeGeo, eyeGlowMat);
  eyeL.position.set(-0.09, 0.18, 0.22);
  const eyeR = new THREE.Mesh(eyeGeo, eyeGlowMat);
  eyeR.position.set(0.09, 0.18, 0.22);
  headPivot.add(eyeL, eyeR);

  // Pointed bat-like ears + metallic ear-rings
  const earGeo = new THREE.ConeGeometry(0.075, 0.34, 5);
  const earL = registerShadow(new THREE.Mesh(earGeo, skinMat), hitMeshes);
  earL.position.set(-0.27, 0.21, 0.0);
  earL.rotation.set(-0.18, 0, 1.05);
  const earR = registerShadow(new THREE.Mesh(earGeo, skinMat), hitMeshes);
  earR.position.set(0.27, 0.21, 0.0);
  earR.rotation.set(-0.18, 0, -1.05);
  const ringL = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.009, 6, 10), metalMat);
  ringL.position.set(-0.34, 0.16, 0.02);
  ringL.rotation.y = Math.PI / 2;
  const ringR = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.009, 6, 10), metalMat);
  ringR.position.set(0.34, 0.16, 0.02);
  ringR.rotation.y = Math.PI / 2;
  headPivot.add(earL, earR, ringL, ringR);

  // Snarling jaw with sharp teeth + tongue
  const jawPivot = new THREE.Group();
  jawPivot.position.set(0, 0.04, 0.12);
  headPivot.add(jawPivot);

  const lowerJaw = registerShadow(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.2), spotSkinMat), hitMeshes);
  lowerJaw.position.set(0, -0.02, 0.06);
  jawPivot.add(lowerJaw);

  const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 0.16), tongueMat);
  tongue.position.set(0, 0.02, 0.11);
  tongue.rotation.x = 0.2;
  jawPivot.add(tongue);

  const toothGeo = new THREE.ConeGeometry(0.02, 0.065, 4);
  [-0.075, -0.025, 0.025, 0.075].forEach((tx) => {
    const tLow = new THREE.Mesh(toothGeo, boneMat);
    tLow.position.set(tx, 0.04, 0.15);
    jawPivot.add(tLow);
    const tUp = new THREE.Mesh(toothGeo, boneMat);
    tUp.position.set(tx, 0.06, 0.24);
    tUp.rotation.x = Math.PI;
    headPivot.add(tUp);
  });

  // Arms with bandaged forearm wraps
  const armLPivot = new THREE.Group();
  armLPivot.position.set(-0.34, 0.54, 0.04);
  armLPivot.rotation.set(variant === 'spear' ? -0.34 : -0.26, 0, 0.16);
  bodyPivot.add(armLPivot);
  const armL = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.44, 7), skinMat), hitMeshes);
  armL.position.y = -0.2;
  const wrapL = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.068, 0.16, 7), wrapMat), hitMeshes);
  wrapL.position.y = -0.32;
  armLPivot.add(armL, wrapL);

  const armRPivot = new THREE.Group();
  armRPivot.position.set(0.34, 0.54, 0.04);
  armRPivot.rotation.set(variant === 'spear' ? -0.58 : -0.42, variant === 'spear' ? 0.14 : 0.1, -0.16);
  bodyPivot.add(armRPivot);
  const armR = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.44, 7), skinMat), hitMeshes);
  armR.position.y = -0.2;
  const wrapR = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.068, 0.16, 7), wrapMat), hitMeshes);
  wrapR.position.y = -0.32;
  armRPivot.add(armR, wrapR);

  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, -0.42, 0.08);
  weaponPivot.rotation.set(variant === 'spear' ? -0.52 : -0.22, variant === 'spear' ? 0.08 : 0, 0);
  armRPivot.add(weaponPivot);

  const weaponMeshGroup = variant === 'spear' ? makeGoblinSpear() : makeCurvedGoblinDagger();
  weaponMeshGroup.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const wm = obj as THREE.Mesh;
      wm.castShadow = true;
      wm.receiveShadow = true;
      hitMeshes.push(wm);
    }
  });
  weaponPivot.add(weaponMeshGroup);

  // Legs
  const legLPivot = new THREE.Group();
  legLPivot.position.set(-0.15, 0.0, 0);
  bodyPivot.add(legLPivot);
  const legL = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.065, 0.52, 7), skinMat), hitMeshes);
  legL.position.y = -0.28;
  const bootL = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.07, 0.2, 7), wrapMat), hitMeshes);
  bootL.position.y = -0.44;
  legLPivot.add(legL, bootL);

  const legRPivot = new THREE.Group();
  legRPivot.position.set(0.15, 0.0, 0);
  bodyPivot.add(legRPivot);
  const legR = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.065, 0.52, 7), skinMat), hitMeshes);
  legR.position.y = -0.28;
  const bootR = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.07, 0.2, 7), wrapMat), hitMeshes);
  bootR.position.y = -0.44;
  legRPivot.add(legR, bootR);

  // Orbiting gold stun stars above head (for spear crash stun)
  const stunStarsGroup = new THREE.Group();
  stunStarsGroup.position.set(0, 1.48 * baseScale, 0.12);
  stunStarsGroup.visible = false;
  const starMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfbbf24,
    emissiveIntensity: 2.0,
    roughness: 0.2,
  });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), starMat);
    star.scale.set(1.25, 0.45, 1.25);
    star.position.set(Math.cos(a) * 0.44, Math.sin(i * 1.4) * 0.04, Math.sin(a) * 0.44);
    stunStarsGroup.add(star);
  }
  root.add(stunStarsGroup);

  // Dropped spear lying on the ground beside the stunned sitting spear goblin
  let groundWeaponGroup: THREE.Group | undefined;
  if (variant === 'spear') {
    groundWeaponGroup = makeGoblinSpear();
    groundWeaponGroup.scale.setScalar(baseScale);
    groundWeaponGroup.position.set(0.46 * baseScale, 0.08, -0.55 * baseScale);
    groundWeaponGroup.rotation.set(0.04, 0.35, 0.12);
    groundWeaponGroup.visible = false;
    root.add(groundWeaponGroup);
  }

  return {
    root,
    bodyPivot,
    headPivot,
    armLPivot,
    armRPivot,
    legLPivot,
    legRPivot,
    weaponPivot,
    jawPivot,
    stunStarsGroup,
    groundWeaponGroup,
    hitMeshes,
    contactShadow,
    baseScale,
  };
}

let sharedCorruptedIdolTextures: {
  stoneMap: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  ironMap: THREE.CanvasTexture;
  ironBump: THREE.CanvasTexture;
} | null = null;

function getCorruptedIdolTextures(maxAnisotropy = 8) {
  if (sharedCorruptedIdolTextures) return sharedCorruptedIdolTextures;

  const size = 256;
  const tau = Math.PI * 2;

  const sCan = document.createElement('canvas');
  sCan.width = sCan.height = size;
  const sCtx = sCan.getContext('2d')!;
  const sImg = sCtx.createImageData(size, size);

  const sbCan = document.createElement('canvas');
  sbCan.width = sbCan.height = size;
  const sbCtx = sbCan.getContext('2d')!;
  const sbImg = sbCtx.createImageData(size, size);

  const iCan = document.createElement('canvas');
  iCan.width = iCan.height = size;
  const iCtx = iCan.getContext('2d')!;
  const iImg = iCtx.createImageData(size, size);

  const ibCan = document.createElement('canvas');
  ibCan.width = ibCan.height = size;
  const ibCtx = ibCan.getContext('2d')!;
  const ibImg = ibCtx.createImageData(size, size);

  for (let py = 0; py < size; py++) {
    const ny = py / size;
    for (let px = 0; px < size; px++) {
      const nx = px / size;
      const o = (py * size + px) * 4;

      // Cracked weathered stone + mossy patches + dark violet corruption veins
      const macro =
        Math.sin(nx * tau * 2 + Math.cos(ny * tau * 3) * 0.9) * 0.5 +
        Math.cos(ny * tau * 2 - Math.sin(nx * tau * 2) * 0.8) * 0.5;
      const chiselGrain =
        Math.sin(nx * tau * 14 + ny * tau * 11) * 0.4 +
        Math.cos(nx * tau * 27 - ny * tau * 23) * 0.35 +
        (hash2d(px * 0.63 + py * 2.17) - 0.5) * 0.65;

      // Sharp jagged stone fissures
      const crackFieldA = Math.abs(Math.sin((nx * 3.0 + ny * 2.0 + macro * 0.28) * Math.PI));
      const crackFieldB = Math.abs(Math.cos((nx * 2.0 - ny * 4.0 + chiselGrain * 0.08) * Math.PI));
      const crack = Math.max(
        crackFieldA < 0.085 ? 1 - crackFieldA / 0.085 : 0,
        crackFieldB < 0.075 ? 1 - crackFieldB / 0.075 : 0
      );

      const mossPatch = Math.max(0, Math.min(1, (Math.sin(nx * tau * 3 - ny * tau * 2 + 0.7) * 0.5 + macro * 0.45 - 0.05) * 1.4));
      const corruptPatch = Math.max(0, Math.min(1, (Math.cos(nx * tau * 2 + ny * tau * 3 + 1.9) * 0.5 - macro * 0.35 - 0.12) * 1.5));

      let r = 104 + macro * 18 + chiselGrain * 15 - crack * 56;
      let g = 106 + macro * 16 + chiselGrain * 14 - crack * 58;
      let b = 102 + macro * 14 + chiselGrain * 14 - crack * 52;

      // Blend ancient mossy green and sickly corrupted purple seepage
      r = r * (1 - mossPatch * 0.42) + 58 * (mossPatch * 0.42);
      g = g * (1 - mossPatch * 0.42) + 86 * (mossPatch * 0.42);
      b = b * (1 - mossPatch * 0.42) + 46 * (mossPatch * 0.42);

      r = r * (1 - corruptPatch * 0.38) + 68 * (corruptPatch * 0.38);
      g = g * (1 - corruptPatch * 0.38) + 34 * (corruptPatch * 0.38);
      b = b * (1 - corruptPatch * 0.38) + 82 * (corruptPatch * 0.38);

      sImg.data[o] = Math.max(18, Math.min(200, Math.round(r)));
      sImg.data[o + 1] = Math.max(18, Math.min(200, Math.round(g)));
      sImg.data[o + 2] = Math.max(18, Math.min(200, Math.round(b)));
      sImg.data[o + 3] = 255;

      const sbVal = Math.max(0, Math.min(255, Math.round(145 + chiselGrain * 34 + mossPatch * 22 - crack * 115)));
      sbImg.data[o] = sbImg.data[o + 1] = sbImg.data[o + 2] = sbVal;
      sbImg.data[o + 3] = 255;

      // Forged oxidized iron hook texture
      const pit = (hash2d(Math.floor(nx * 56) * 29.1 + Math.floor(ny * 56) * 71.7) - 0.5) * 26;
      const rust = Math.max(0, Math.sin(nx * tau * 4 + ny * tau * 3) * 0.5 + 0.3);
      const baseFe = 62 + chiselGrain * 12 + pit;
      iImg.data[o] = Math.max(22, Math.min(165, Math.round(baseFe + rust * 22)));
      iImg.data[o + 1] = Math.max(20, Math.min(155, Math.round(baseFe + rust * 6)));
      iImg.data[o + 2] = Math.max(22, Math.min(165, Math.round(baseFe - rust * 4 + 6)));
      iImg.data[o + 3] = 255;

      const ibVal = Math.max(0, Math.min(255, Math.round(135 + chiselGrain * 38 + pit)));
      ibImg.data[o] = ibImg.data[o + 1] = ibImg.data[o + 2] = ibVal;
      ibImg.data[o + 3] = 255;
    }
  }

  sCtx.putImageData(sImg, 0, 0);
  sbCtx.putImageData(sbImg, 0, 0);
  iCtx.putImageData(iImg, 0, 0);
  ibCtx.putImageData(ibImg, 0, 0);

  const stoneMap = new THREE.CanvasTexture(sCan);
  stoneMap.wrapS = stoneMap.wrapT = THREE.RepeatWrapping;
  stoneMap.repeat.set(1.6, 1.6);
  stoneMap.colorSpace = THREE.SRGBColorSpace;
  stoneMap.anisotropy = maxAnisotropy;
  stoneMap.needsUpdate = true;

  const stoneBump = new THREE.CanvasTexture(sbCan);
  stoneBump.wrapS = stoneBump.wrapT = THREE.RepeatWrapping;
  stoneBump.repeat.set(1.6, 1.6);
  stoneBump.colorSpace = THREE.NoColorSpace;
  stoneBump.anisotropy = maxAnisotropy;
  stoneBump.needsUpdate = true;

  const ironMap = new THREE.CanvasTexture(iCan);
  ironMap.wrapS = ironMap.wrapT = THREE.RepeatWrapping;
  ironMap.repeat.set(2, 2);
  ironMap.colorSpace = THREE.SRGBColorSpace;
  ironMap.anisotropy = maxAnisotropy;
  ironMap.needsUpdate = true;

  const ironBump = new THREE.CanvasTexture(ibCan);
  ironBump.wrapS = ironBump.wrapT = THREE.RepeatWrapping;
  ironBump.repeat.set(2, 2);
  ironBump.colorSpace = THREE.NoColorSpace;
  ironBump.anisotropy = maxAnisotropy;
  ironBump.needsUpdate = true;

  sharedCorruptedIdolTextures = { stoneMap, stoneBump, ironMap, ironBump };
  return sharedCorruptedIdolTextures;
}

/**
 * Rustic crooked bifurcated iron hook / pronged gaff carried & thrown by the Corrupted Idol.
 */
export function makeCorruptedIdolHook(): THREE.Group {
  const g = new THREE.Group();
  const tex = getCorruptedIdolTextures();

  const ironMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tex.ironMap,
    bumpMap: tex.ironBump,
    bumpScale: 0.025,
    roughness: 0.44,
    metalness: 0.78,
  });
  const bevelEdgeMat = new THREE.MeshStandardMaterial({
    color: 0x9aa6b8,
    bumpMap: tex.ironBump,
    bumpScale: 0.01,
    roughness: 0.3,
    metalness: 0.84,
  });
  const wrapMat = new THREE.MeshStandardMaterial({
    color: 0x4b2f20,
    bumpMap: tex.stoneBump,
    bumpScale: 0.02,
    roughness: 0.9,
    metalness: 0.04,
  });

  // Crooked forged iron shaft passing through grip center (0, 0, 0) along +Z
  const haftCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.01, -0.02, -0.24),
    new THREE.Vector3(0.0, 0.0, 0.0),
    new THREE.Vector3(-0.018, 0.014, 0.24),
    new THREE.Vector3(0.015, 0.032, 0.48),
    new THREE.Vector3(0.0, 0.02, 0.68),
  ]);
  const haftGeo = new THREE.TubeGeometry(haftCurve, 18, 0.028, 8, false);
  const haftMesh = new THREE.Mesh(haftGeo, ironMat);
  haftMesh.castShadow = true;
  haftMesh.receiveShadow = true;
  g.add(haftMesh);

  // Leather & cord grip wraps around hand socket
  for (let i = 0; i < 5; i++) {
    const zOff = -0.11 + i * 0.055;
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.008, 6, 10), wrapMat);
    strap.position.set(0, 0, zOff);
    strap.rotation.set(i % 2 === 0 ? 0.3 : -0.3, 0.16, 0);
    strap.castShadow = true;
    g.add(strap);
  }

  // Hammered junction socket collar where weapon splits into twin crooked hooks
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.036, 0.11, 8), ironMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.02, 0.68);
  collar.castShadow = true;
  g.add(collar);

  // Bifurcated upper & lower crooked iron hooks (ExtrudeGeometry with crisp bevels)
  const forkShape = new THREE.Shape();
  forkShape.moveTo(-0.032, 0.0);
  forkShape.lineTo(-0.075, 0.14);
  forkShape.lineTo(-0.185, 0.25); // outer left crooked hook spur
  forkShape.lineTo(-0.125, 0.41); // wicked curved tip 1
  forkShape.lineTo(-0.078, 0.27);
  forkShape.lineTo(-0.022, 0.17);
  forkShape.lineTo(0.024, 0.17);
  forkShape.lineTo(0.088, 0.29); // inner throat notch
  forkShape.lineTo(0.118, 0.47); // longer right crooked hook apex
  forkShape.lineTo(0.195, 0.31);
  forkShape.lineTo(0.095, 0.14);
  forkShape.lineTo(0.034, 0.0);
  forkShape.closePath();

  const forkDepth = 0.02;
  const forkGeo = new THREE.ExtrudeGeometry(forkShape, {
    depth: forkDepth,
    bevelEnabled: true,
    bevelThickness: 0.011,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  forkGeo.translate(0, 0, -forkDepth * 0.5);
  forkGeo.rotateX(Math.PI / 2);
  forkGeo.computeVertexNormals();
  forkGeo.computeBoundingBox();
  forkGeo.computeBoundingSphere();

  const forkMesh = new THREE.Mesh(forkGeo, [ironMat, bevelEdgeMat]);
  forkMesh.position.set(0, 0.02, 0.71);
  forkMesh.rotation.z = 0.52; // Canted so overhead 45deg camera clearly reads the twin-pronged silhouette
  forkMesh.castShadow = true;
  forkMesh.receiveShadow = true;
  g.add(forkMesh);

  // Side barb / crude counterweight spike at pommel
  const pommelHook = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.13, 5), ironMat);
  pommelHook.rotation.x = -Math.PI / 2;
  pommelHook.position.set(0.01, -0.02, -0.29);
  pommelHook.castShadow = true;
  g.add(pommelHook);

  return g;
}

/**
 * Builds the Corrupted Idol ("Ídolo Corrompido") — small, gaunt crouched stone gargoyle
 * with carved mossy cracked stone texture, oversized expressive head, pointed ears, sunken
 * corrupted glowing eyes, serrated fanged open mouth, beveled stone wings, clawed legs,
 * and a crooked bifurcated iron hook weapon.
 */
function createCorruptedIdolModel(isElite: boolean): RigHandles {
  const root = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];
  const baseScale = isElite ? 1.12 : 0.88;
  const tex = getCorruptedIdolTextures();

  const stoneMat = new THREE.MeshStandardMaterial({
    color: isElite ? 0xb5aec4 : 0xffffff,
    map: tex.stoneMap,
    bumpMap: tex.stoneBump,
    bumpScale: 0.055,
    roughness: 0.9,
    metalness: 0.06,
  });
  const darkStoneMat = new THREE.MeshStandardMaterial({
    color: 0x3b3842,
    bumpMap: tex.stoneBump,
    bumpScale: 0.045,
    roughness: 0.92,
    metalness: 0.08,
  });
  const socketMat = new THREE.MeshStandardMaterial({
    color: 0x0b0a0e,
    roughness: 0.95,
    metalness: 0.02,
  });
  const eyeGlowMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xc026d3,
    emissiveIntensity: 1.45,
    roughness: 0.2,
  });
  const toothMat = new THREE.MeshStandardMaterial({
    color: 0xc8c2b2,
    bumpMap: tex.stoneBump,
    bumpScale: 0.015,
    roughness: 0.65,
    metalness: 0.05,
  });

  const contactShadow = createContactShadow(0.66 * baseScale, 0.46);
  root.add(contactShadow);

  if (isElite) {
    const auraGeo = new THREE.RingGeometry(0.64 * baseScale, 0.82 * baseScale, 28);
    auraGeo.rotateX(-Math.PI / 2);
    const aura = new THREE.Mesh(
      auraGeo,
      new THREE.MeshBasicMaterial({ color: 0xc026d3, transparent: true, opacity: 0.72, depthWrite: false })
    );
    aura.position.y = 0.03;
    root.add(aura);
  }

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 0.56 * baseScale;
  bodyPivot.scale.setScalar(baseScale);
  root.add(bodyPivot);

  // Gaunt crouched stony torso with carved rib/spine ridges
  const torso = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.56, 8), stoneMat), hitMeshes);
  torso.position.set(0, 0.28, 0.05);
  torso.rotation.x = 0.34;
  bodyPivot.add(torso);

  const pelvis = registerShadow(new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), darkStoneMat), hitMeshes);
  pelvis.position.set(0, 0.04, -0.02);
  pelvis.scale.set(1.15, 0.75, 0.9);
  bodyPivot.add(pelvis);

  // Carved stone rib & hunchback spine plates
  for (let i = 0; i < 3; i++) {
    const rib = registerShadow(new THREE.Mesh(new THREE.BoxGeometry(0.38 - i * 0.05, 0.05, 0.26), darkStoneMat), hitMeshes);
    rib.position.set(0, 0.4 - i * 0.11, 0.07 - i * 0.02);
    rib.rotation.x = 0.34;
    bodyPivot.add(rib);
  }
  const spineCrest = registerShadow(new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.22, 5), darkStoneMat), hitMeshes);
  spineCrest.position.set(0, 0.48, -0.11);
  spineCrest.rotation.x = -0.85;
  bodyPivot.add(spineCrest);

  // Small beveled stone gargoyle wings on upper back
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0);
  wingShape.lineTo(0.32, 0.36);
  wingShape.lineTo(0.64, 0.32);
  wingShape.lineTo(0.56, 0.08);
  wingShape.lineTo(0.45, -0.14);
  wingShape.lineTo(0.28, -0.06);
  wingShape.lineTo(0.14, -0.19);
  wingShape.lineTo(0.02, -0.08);
  wingShape.closePath();

  const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.011,
    bevelSegments: 2,
  });
  wingGeo.translate(0, 0, -0.014);
  wingGeo.computeVertexNormals();
  wingGeo.computeBoundingBox();
  wingGeo.computeBoundingSphere();

  const wingLPivot = new THREE.Group();
  wingLPivot.position.set(-0.14, 0.48, -0.06);
  const wingL = registerShadow(new THREE.Mesh(wingGeo, stoneMat), hitMeshes);
  wingL.rotation.set(-0.22, Math.PI - 0.42, 0.16);
  wingLPivot.add(wingL);
  bodyPivot.add(wingLPivot);

  const wingRPivot = new THREE.Group();
  wingRPivot.position.set(0.14, 0.48, -0.06);
  const wingR = registerShadow(new THREE.Mesh(wingGeo, stoneMat), hitMeshes);
  wingR.rotation.set(-0.22, 0.42, -0.16);
  wingRPivot.add(wingR);
  bodyPivot.add(wingRPivot);

  // Oversized expressive stone head with large pointed ears, deep eye sockets, & serrated open mouth
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.56, 0.22);
  bodyPivot.add(headPivot);

  const cranium = registerShadow(new THREE.Mesh(new THREE.DodecahedronGeometry(0.29, 0), stoneMat), hitMeshes);
  cranium.position.set(0, 0.18, 0.02);
  cranium.scale.set(1.08, 0.96, 1.12);
  headPivot.add(cranium);

  const browRidge = registerShadow(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.085, 0.18), darkStoneMat), hitMeshes);
  browRidge.position.set(0, 0.29, 0.21);
  browRidge.rotation.x = 0.24;
  headPivot.add(browRidge);

  const snout = registerShadow(new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 5), stoneMat), hitMeshes);
  snout.position.set(0, 0.18, 0.31);
  snout.rotation.x = Math.PI * 0.52;
  headPivot.add(snout);

  // Deep sunken dark eye sockets + subtle glowing corrupted eyes recessed inside
  [-1, 1].forEach((side) => {
    const socket = new THREE.Mesh(new THREE.DodecahedronGeometry(0.072, 0), socketMat);
    socket.position.set(side * 0.115, 0.22, 0.235);
    socket.scale.set(1.1, 0.85, 0.65);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), eyeGlowMat);
    pupil.position.set(side * 0.115, 0.22, 0.265);
    headPivot.add(socket, pupil);
  });

  // Large beveled pointed stone gargoyle ears
  const earShape = new THREE.Shape();
  earShape.moveTo(0, -0.06);
  earShape.lineTo(0.28, 0.22);
  earShape.lineTo(0.42, 0.32);
  earShape.lineTo(0.2, 0.02);
  earShape.lineTo(0.04, -0.1);
  earShape.closePath();
  const earGeo = new THREE.ExtrudeGeometry(earShape, {
    depth: 0.026,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.009,
    bevelSegments: 1,
  });
  earGeo.translate(0, 0, -0.013);
  earGeo.computeVertexNormals();

  const earL = registerShadow(new THREE.Mesh(earGeo, stoneMat), hitMeshes);
  earL.position.set(-0.24, 0.22, -0.02);
  earL.rotation.set(-0.24, Math.PI - 0.35, 0.12);
  const earR = registerShadow(new THREE.Mesh(earGeo, stoneMat), hitMeshes);
  earR.position.set(0.24, 0.22, -0.02);
  earR.rotation.set(-0.24, 0.35, -0.12);
  headPivot.add(earL, earR);

  // Open mouth cavity + upper & lower jagged serrated teeth on hinged jawPivot
  const mouthCavity = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.1, 0.18), socketMat);
  mouthCavity.position.set(0, 0.07, 0.22);
  headPivot.add(mouthCavity);

  const jawPivot = new THREE.Group();
  jawPivot.position.set(0, 0.05, 0.14);
  jawPivot.rotation.x = 0.28; // Perpetually snarling open mouth
  headPivot.add(jawPivot);

  const lowerJaw = registerShadow(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.075, 0.22), darkStoneMat), hitMeshes);
  lowerJaw.position.set(0, -0.03, 0.08);
  jawPivot.add(lowerJaw);

  const toothGeo = new THREE.ConeGeometry(0.022, 0.072, 4);
  [-0.085, -0.03, 0.03, 0.085].forEach((tx, idx) => {
    const tLow = new THREE.Mesh(toothGeo, toothMat);
    tLow.position.set(tx, 0.032, 0.175);
    tLow.scale.set(1, idx === 0 || idx === 3 ? 1.25 : 0.92, 1);
    jawPivot.add(tLow);

    const tUp = new THREE.Mesh(toothGeo, toothMat);
    tUp.position.set(tx, 0.09, 0.29);
    tUp.rotation.x = Math.PI;
    tUp.scale.set(1, idx === 0 || idx === 3 ? 1.2 : 0.9, 1);
    headPivot.add(tUp);
  });

  // Long gaunt stone arms with clawed off-hand & bifurcated iron hook in right hand
  const armLPivot = new THREE.Group();
  armLPivot.position.set(-0.29, 0.46, 0.12);
  armLPivot.rotation.set(-0.48, 0.14, 0.18);
  bodyPivot.add(armLPivot);
  const armL = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.048, 0.58, 7), stoneMat), hitMeshes);
  armL.position.y = -0.27;
  armLPivot.add(armL);
  for (let c = -1; c <= 1; c++) {
    const claw = registerShadow(new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.14, 4), darkStoneMat), hitMeshes);
    claw.position.set(c * 0.03, -0.58, 0.04);
    claw.rotation.x = Math.PI * 0.72;
    armLPivot.add(claw);
  }

  const armRPivot = new THREE.Group();
  armRPivot.position.set(0.29, 0.46, 0.12);
  armRPivot.rotation.set(-0.62, -0.1, -0.18);
  bodyPivot.add(armRPivot);
  const armR = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.048, 0.58, 7), stoneMat), hitMeshes);
  armR.position.y = -0.27;
  armRPivot.add(armR);

  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, -0.54, 0.07);
  weaponPivot.rotation.set(-0.26, 0, 0);
  armRPivot.add(weaponPivot);

  const hookWeapon = makeCorruptedIdolHook();
  hookWeapon.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const m = obj as THREE.Mesh;
      m.castShadow = true;
      m.receiveShadow = true;
      hitMeshes.push(m);
    }
  });
  weaponPivot.add(hookWeapon);

  // Thin crouched articulated legs + splayed stone talons
  const makeClawedLeg = (side: -1 | 1): THREE.Group => {
    const lp = new THREE.Group();
    lp.position.set(side * 0.16, 0.02, -0.02);
    const thigh = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.052, 0.32, 7), stoneMat), hitMeshes);
    thigh.position.set(0, -0.13, 0.06);
    thigh.rotation.x = -0.48;
    const shin = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.038, 0.34, 7), darkStoneMat), hitMeshes);
    shin.position.set(0, -0.38, 0.02);
    shin.rotation.x = 0.44;
    lp.add(thigh, shin);
    for (let t = -1; t <= 1; t++) {
      const talon = registerShadow(new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.15, 4), darkStoneMat), hitMeshes);
      talon.position.set(t * 0.042, -0.53, 0.12);
      talon.rotation.x = Math.PI * 0.48;
      talon.rotation.z = -t * 0.2;
      lp.add(talon);
    }
    return lp;
  };
  const legLPivot = makeClawedLeg(-1);
  const legRPivot = makeClawedLeg(1);
  bodyPivot.add(legLPivot, legRPivot);

  return {
    root,
    bodyPivot,
    headPivot,
    armLPivot,
    armRPivot,
    legLPivot,
    legRPivot,
    weaponPivot,
    wingLPivot,
    wingRPivot,
    jawPivot,
    hitMeshes,
    contactShadow,
    baseScale,
  };
}

interface LivingJarTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

const sharedLivingJarTextures: Partial<Record<LivingJarVariant, LivingJarTextureSet>> = {};
let sharedJarCrackTex: THREE.CanvasTexture | null = null;

function getLivingJarCrackTexture(): THREE.CanvasTexture {
  if (sharedJarCrackTex) return sharedJarCrackTex;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, size, size);

  // Spiderweb incandescent cracks radiating from upper rim and mid-belly
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const drawCrackBranch = (
    x0: number,
    y0: number,
    angle: number,
    steps: number,
    stepLen: number,
    width: number,
    seed: number
  ) => {
    let x = x0;
    let y = y0;
    let a = angle;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < steps; s++) {
      a += (hash2d(seed + s * 17.3) - 0.5) * 0.85;
      x += Math.cos(a) * stepLen;
      y += Math.sin(a) * stepLen;
      ctx.lineTo(x, y);
      if (s > 1 && s % 3 === 0 && width > 2.2) {
        const subAngle = a + (hash2d(seed + s * 41.1) < 0.5 ? -0.75 : 0.75);
        ctx.save();
        drawCrackBranch(x, y, subAngle, Math.max(3, steps - s - 1), stepLen * 0.72, width * 0.55, seed + s * 97);
        ctx.restore();
      }
    }
    // Outer orange halo
    ctx.strokeStyle = 'rgba(255, 110, 20, 0.72)';
    ctx.lineWidth = width * 2.4;
    ctx.stroke();
    // Bright incandescent white-yellow core
    ctx.strokeStyle = 'rgba(255, 245, 195, 0.98)';
    ctx.lineWidth = width;
    ctx.stroke();
  };

  for (let i = 0; i < 11; i++) {
    const startX = ((i + 0.5) / 11) * size;
    const startY = 32 + hash2d(i * 19.7) * 90;
    drawCrackBranch(startX, startY, Math.PI * 0.5 + (hash2d(i * 7.3) - 0.5) * 0.55, 9, 34, 4.2, i * 131 + 11);
  }
  // Glowing band near upper collar
  const rimGrad = ctx.createLinearGradient(0, 0, 0, 72);
  rimGrad.addColorStop(0, 'rgba(255, 220, 120, 0.95)');
  rimGrad.addColorStop(0.5, 'rgba(255, 95, 15, 0.65)');
  rimGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = rimGrad;
  ctx.fillRect(0, 0, size, 72);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  sharedJarCrackTex = tex;
  return tex;
}

function getLivingJarCeramicTextures(variant: LivingJarVariant): LivingJarTextureSet {
  const cached = sharedLivingJarTextures[variant];
  if (cached) return cached;

  const size = 512;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const cctx = colCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  if (variant === 'warrior') {
    // Rich weathered ochre-clay warrior vessel with carved spiral motifs & kiln bands
    const grad = cctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, '#9c7353');
    grad.addColorStop(0.32, '#8b6245');
    grad.addColorStop(0.7, '#755038');
    grad.addColorStop(1, '#4c3425');
    cctx.fillStyle = grad;
    cctx.fillRect(0, 0, size, size);

    // Subtle dark kiln bands
    cctx.fillStyle = 'rgba(46, 30, 20, 0.36)';
    cctx.fillRect(0, 96, size, 24);
    cctx.fillRect(0, 316, size, 28);
    bctx.fillStyle = '#a8a8a8';
    bctx.fillRect(0, 94, size, 8);
    bctx.fillRect(0, 118, size, 8);
    bctx.fillRect(0, 314, size, 8);
    bctx.fillRect(0, 340, size, 8);

    // Embossed warrior spiral reliefs around belly (albedo + raised bump)
    const drawSpiral = (cx: number, cy: number, maxR: number) => {
      for (const [ctx, col, lw] of [
        [cctx, 'rgba(62, 40, 26, 0.65)', 10] as const,
        [cctx, 'rgba(182, 146, 108, 0.72)', 5] as const,
        [bctx, '#dcdcdc', 7] as const,
      ]) {
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let t = 0; t <= 28; t++) {
          const ang = t * 0.48;
          const r = (t / 28) * maxR;
          const px = cx + Math.cos(ang) * r;
          const py = cy + Math.sin(ang) * r;
          if (t === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    };
    for (let i = 0; i < 6; i++) {
      const sx = (i + 0.5) * (size / 6);
      drawSpiral(sx, 215, 34);
    }
    // Zig-zag carved frieze below spirals
    for (const [ctx, col, lw] of [
      [cctx, 'rgba(54, 34, 22, 0.55)', 6] as const,
      [bctx, '#c8c8c8', 5] as const,
    ]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath();
      for (let x = 0; x <= size; x += 32) {
        const y = x % 64 === 0 ? 276 : 300;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else if (variant === 'balloon') {
    // Two-tone light-gray & dark-gray stoneware ceramic (inspired by balloon jar)
    const grad = cctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, '#c0c4c8');
    grad.addColorStop(0.42, '#a2a7ad');
    grad.addColorStop(0.56, '#6e737a');
    grad.addColorStop(1, '#474c52');
    cctx.fillStyle = grad;
    cctx.fillRect(0, 0, size, size);

    // Subtle horizontal glaze seam & ash speckles
    cctx.fillStyle = 'rgba(230, 234, 238, 0.22)';
    cctx.fillRect(0, 200, size, 18);
    bctx.fillStyle = '#9a9a9a';
    bctx.fillRect(0, 200, size, 12);
    for (let i = 0; i < 240; i++) {
      const px = hash2d(i * 17.1 + 3) * size;
      const py = hash2d(i * 31.7 + 9) * size;
      const r = 1.5 + hash2d(i * 11.3) * 3.5;
      cctx.fillStyle = hash2d(i * 5.9) > 0.5 ? 'rgba(42, 46, 52, 0.26)' : 'rgba(235, 238, 242, 0.2)';
      cctx.beginPath();
      cctx.arc(px, py, r, 0, Math.PI * 2);
      cctx.fill();
    }
  } else if (variant === 'tall') {
    // Warm reddish-terracotta amphora with raw matte clay grain & shoulder bands
    const grad = cctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, '#b5563d');
    grad.addColorStop(0.45, '#9d452f');
    grad.addColorStop(0.82, '#7d3423');
    grad.addColorStop(1, '#582418');
    cctx.fillStyle = grad;
    cctx.fillRect(0, 0, size, size);

    // Carved clay shoulder grooves
    for (const gy of [118, 134, 150, 345]) {
      cctx.fillStyle = 'rgba(55, 20, 14, 0.42)';
      cctx.fillRect(0, gy, size, 5);
      bctx.fillStyle = '#4e4e4e';
      bctx.fillRect(0, gy, size, 5);
    }
  } else {
    // 'round': deep reddish glazed stoneware with warm satin streaks
    const grad = cctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, '#b34331');
    grad.addColorStop(0.35, '#983223');
    grad.addColorStop(0.75, '#762319');
    grad.addColorStop(1, '#4c1711');
    cctx.fillStyle = grad;
    cctx.fillRect(0, 0, size, size);

    // Subtle glazed kiln drip streaks
    for (let i = 0; i < 24; i++) {
      const dx = hash2d(i * 29.1) * size;
      const dw = 10 + hash2d(i * 13.7) * 22;
      const dh = 90 + hash2d(i * 41.3) * 190;
      const dg = cctx.createLinearGradient(0, 40, 0, 40 + dh);
      dg.addColorStop(0, 'rgba(220, 108, 76, 0.25)');
      dg.addColorStop(1, 'rgba(72, 18, 12, 0)');
      cctx.fillStyle = dg;
      cctx.fillRect(dx, 40, dw, dh);
    }
  }

  // Potter's wheel throwing grooves + tactile clay pitting shared across all variants
  for (let y = 0; y < size; y += 4) {
    const wave = Math.sin(y * 0.42) * 0.5 + 0.5;
    cctx.fillStyle = wave > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.045)';
    cctx.fillRect(0, y, size, 2);
    bctx.fillStyle = wave > 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.08)';
    bctx.fillRect(0, y, size, 2);
  }
  // Fine weathered speckles & tiny scratches
  for (let i = 0; i < 650; i++) {
    const x = hash2d(i * 23.7 + 1.1) * size;
    const y = hash2d(i * 53.3 + 4.7) * size;
    const sz = 1 + hash2d(i * 13.9) * 2.5;
    const dark = hash2d(i * 7.1) > 0.45;
    cctx.fillStyle = dark ? 'rgba(28, 18, 12, 0.16)' : 'rgba(240, 224, 200, 0.12)';
    cctx.fillRect(x, y, sz, sz);
    bctx.fillStyle = dark ? 'rgba(40, 40, 40, 0.22)' : 'rgba(215, 215, 215, 0.18)';
    bctx.fillRect(x, y, sz, sz);
  }

  const map = new THREE.CanvasTexture(colCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.needsUpdate = true;

  const set = { map, bumpMap };
  sharedLivingJarTextures[variant] = set;
  return set;
}

/**
 * Builds one of the 4 distinct Living Jar ("Jarro Vivo") 3D models using LatheGeometry,
 * procedural ceramic CanvasTextures + bumpMaps, retractable articulated stone/clay limbs,
 * incandescent priming crack layer, and a toggleable world-space health bar.
 */
export function createLivingJarModel(variant: LivingJarVariant = 'warrior', isElite = false): RigHandles {
  const root = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];

  const profileConfigs: Record<
    LivingJarVariant,
    {
      points: Array<[number, number]>;
      roughness: number;
      metalness: number;
      baseScale: number;
      standLiftY: number;
      jarRadius: number;
      jarHeight: number;
      armAnchorX: number;
      armAnchorY: number;
      legAnchorX: number;
      legAnchorY: number;
      limbScale: number;
      lidY: number;
      lidRadius: number;
    }
  > = {
    // 1. Jarro Guerreiro / Larga Boca — large, wide belly, thick rolled rim, red wax seal lid
    warrior: {
      points: [
        [0.01, 0.0],
        [0.34, 0.0],
        [0.44, 0.14],
        [0.57, 0.36],
        [0.61, 0.62],
        [0.55, 0.88],
        [0.46, 1.04],
        [0.52, 1.13],
        [0.51, 1.22],
        [0.43, 1.24],
        [0.41, 1.12],
      ],
      roughness: 0.78,
      metalness: 0.04,
      baseScale: isElite ? 1.38 : 1.18,
      standLiftY: 0.42,
      jarRadius: 0.62,
      jarHeight: 1.28,
      armAnchorX: 0.56,
      armAnchorY: 0.68,
      legAnchorX: 0.25,
      legAnchorY: 0.18,
      limbScale: 1.08,
      lidY: 1.22,
      lidRadius: 0.45,
    },
    // 2. Jarro Balão — medium elongated pear/gourd silhouette in light & dark gray stoneware
    balloon: {
      points: [
        [0.01, 0.0],
        [0.24, 0.0],
        [0.35, 0.16],
        [0.46, 0.42],
        [0.49, 0.72],
        [0.43, 0.98],
        [0.32, 1.16],
        [0.24, 1.27],
        [0.28, 1.34],
        [0.23, 1.36],
        [0.2, 1.25],
      ],
      roughness: 0.56,
      metalness: 0.06,
      baseScale: isElite ? 1.2 : 1.04,
      standLiftY: 0.38,
      jarRadius: 0.5,
      jarHeight: 1.38,
      armAnchorX: 0.45,
      armAnchorY: 0.74,
      legAnchorX: 0.2,
      legAnchorY: 0.16,
      limbScale: 0.95,
      lidY: 1.33,
      lidRadius: 0.24,
    },
    // 3. Jarro Alto / Gargalo — tall & slender terracotta amphora with defined narrow neck
    tall: {
      points: [
        [0.01, 0.0],
        [0.22, 0.0],
        [0.31, 0.18],
        [0.38, 0.48],
        [0.39, 0.78],
        [0.34, 1.02],
        [0.21, 1.16],
        [0.14, 1.26],
        [0.14, 1.44],
        [0.21, 1.52],
        [0.19, 1.56],
        [0.13, 1.52],
      ],
      roughness: 0.84,
      metalness: 0.03,
      baseScale: isElite ? 1.16 : 1.0,
      standLiftY: 0.38,
      jarRadius: 0.4,
      jarHeight: 1.56,
      armAnchorX: 0.37,
      armAnchorY: 0.82,
      legAnchorX: 0.18,
      legAnchorY: 0.16,
      limbScale: 0.92,
      lidY: 1.52,
      lidRadius: 0.17,
    },
    // 4. Jarro Baixo / Arredondado — small, plump reddish glazed pot
    round: {
      points: [
        [0.01, 0.0],
        [0.25, 0.0],
        [0.38, 0.12],
        [0.45, 0.32],
        [0.44, 0.52],
        [0.34, 0.69],
        [0.25, 0.77],
        [0.29, 0.83],
        [0.25, 0.86],
        [0.21, 0.78],
      ],
      roughness: 0.34,
      metalness: 0.09,
      baseScale: isElite ? 1.05 : 0.92,
      standLiftY: 0.32,
      jarRadius: 0.46,
      jarHeight: 0.88,
      armAnchorX: 0.42,
      armAnchorY: 0.44,
      legAnchorX: 0.19,
      legAnchorY: 0.13,
      limbScale: 0.82,
      lidY: 0.83,
      lidRadius: 0.23,
    },
  };

  const cfg = profileConfigs[variant];
  const baseScale = cfg.baseScale;
  const { map, bumpMap } = getLivingJarCeramicTextures(variant);

  const ceramicMat = new THREE.MeshStandardMaterial({
    map,
    bumpMap,
    bumpScale: variant === 'warrior' ? 0.065 : variant === 'round' ? 0.025 : 0.045,
    roughness: cfg.roughness,
    metalness: cfg.metalness,
  });

  const stoneLimbMat = new THREE.MeshStandardMaterial({
    color: 0x3b3532,
    bumpMap: getStoneBumpTexture(),
    bumpScale: 0.04,
    roughness: 0.88,
    metalness: 0.06,
  });
  const clawMat = new THREE.MeshStandardMaterial({
    color: 0x262220,
    roughness: 0.82,
    metalness: 0.1,
  });

  const contactShadow = createContactShadow(cfg.jarRadius * 1.15 * baseScale, 0.46);
  root.add(contactShadow);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = cfg.standLiftY * baseScale;
  bodyPivot.scale.setScalar(baseScale);
  root.add(bodyPivot);

  const potGroup = new THREE.Group();
  bodyPivot.add(potGroup);

  // Sculpted ceramic vessel via LatheGeometry
  const lathePts = cfg.points.map(([r, y]) => new THREE.Vector2(r, y));
  const potGeo = new THREE.LatheGeometry(lathePts, 28);
  const potMesh = registerShadow(new THREE.Mesh(potGeo, ceramicMat), hitMeshes);
  potGroup.add(potMesh);

  // Dark interior cavity plug so top opening looks solid from 45-degree camera
  const innerMat = new THREE.MeshStandardMaterial({
    color: 0x1e1612,
    roughness: 0.96,
    metalness: 0.0,
  });
  const innerDisk = new THREE.Mesh(new THREE.CylinderGeometry(cfg.lidRadius * 0.9, cfg.lidRadius * 0.84, 0.08, 20), innerMat);
  innerDisk.position.y = cfg.lidY - 0.05;
  potGroup.add(innerDisk);

  // Variant-specific sculpted ceramic ornament & lid
  const lidGroup = new THREE.Group();
  lidGroup.position.y = cfg.lidY;
  potGroup.add(lidGroup);

  if (variant === 'warrior') {
    // Embossed ceramic shoulder ridge + thick rim collar
    const rimTorus = registerShadow(
      new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.048, 10, 28), ceramicMat),
      hitMeshes
    );
    rimTorus.rotation.x = Math.PI / 2;
    rimTorus.position.y = 1.17;
    potGroup.add(rimTorus);

    // Crimson red wax seal lid with melted wax drips & stamped emblem (inspired by Image 1)
    const waxMat = new THREE.MeshStandardMaterial({
      color: 0x991b1b,
      roughness: 0.42,
      metalness: 0.06,
      bumpMap: getStoneBumpTexture(),
      bumpScale: 0.02,
    });
    const waxDarkMat = new THREE.MeshStandardMaterial({
      color: 0x6f1111,
      roughness: 0.5,
      metalness: 0.05,
    });
    const waxCap = registerShadow(
      new THREE.Mesh(new THREE.CylinderGeometry(cfg.lidRadius * 1.02, cfg.lidRadius * 1.08, 0.11, 24), waxMat),
      hitMeshes
    );
    waxCap.position.y = 0.03;
    lidGroup.add(waxCap);

    const waxCrest = registerShadow(
      new THREE.Mesh(new THREE.TorusGeometry(cfg.lidRadius * 0.62, 0.038, 8, 22), waxDarkMat),
      hitMeshes
    );
    waxCrest.rotation.x = Math.PI / 2;
    waxCrest.position.y = 0.095;
    lidGroup.add(waxCrest);

    const waxStamp = registerShadow(
      new THREE.Mesh(new THREE.CylinderGeometry(cfg.lidRadius * 0.34, cfg.lidRadius * 0.4, 0.05, 16), waxMat),
      hitMeshes
    );
    waxStamp.position.y = 0.1;
    lidGroup.add(waxStamp);

    // Melted wax drips spilling over the thick jar lip
    for (let d = 0; d < 7; d++) {
      const ang = (d / 7) * Math.PI * 2 + 0.3;
      const dropLen = 0.12 + hash2d(d * 19.3) * 0.16;
      const drop = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, dropLen, 4, 8), waxMat);
      drop.position.set(Math.cos(ang) * (cfg.lidRadius * 1.06), -dropLen * 0.45, Math.sin(ang) * (cfg.lidRadius * 1.06));
      lidGroup.add(drop);
    }
  } else if (variant === 'balloon') {
    // Stoneware cap & decorative twine collar
    const capMat = new THREE.MeshStandardMaterial({ color: 0x5c6066, roughness: 0.65 });
    const cap = registerShadow(
      new THREE.Mesh(new THREE.CylinderGeometry(cfg.lidRadius * 0.9, cfg.lidRadius * 1.04, 0.09, 20), capMat),
      hitMeshes
    );
    cap.position.y = 0.02;
    lidGroup.add(cap);

    const knob = registerShadow(new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), capMat), hitMeshes);
    knob.position.y = 0.085;
    lidGroup.add(knob);
  } else if (variant === 'tall') {
    // Twin amphora loop handles along upper terracotta neck + cork stopper
    const corkMat = new THREE.MeshStandardMaterial({ color: 0x6b4b32, roughness: 0.9 });
    const stopper = registerShadow(
      new THREE.Mesh(new THREE.CylinderGeometry(cfg.lidRadius * 0.72, cfg.lidRadius * 0.56, 0.11, 14), corkMat),
      hitMeshes
    );
    stopper.position.y = 0.04;
    lidGroup.add(stopper);

    for (const side of [-1, 1] as const) {
      const handleCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.16, 1.44, 0),
        new THREE.Vector3(side * 0.31, 1.36, 0),
        new THREE.Vector3(side * 0.34, 1.18, 0),
        new THREE.Vector3(side * 0.29, 1.02, 0),
      ]);
      const handleMesh = registerShadow(
        new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 12, 0.032, 8, false), ceramicMat),
        hitMeshes
      );
      potGroup.add(handleMesh);
    }
  } else {
    // 'round': glazed dark terracotta lid with rounded finial
    const lidMat = new THREE.MeshStandardMaterial({ color: 0x7a241a, roughness: 0.32, metalness: 0.08 });
    const cap = registerShadow(
      new THREE.Mesh(new THREE.CylinderGeometry(cfg.lidRadius * 0.85, cfg.lidRadius * 1.02, 0.07, 18), lidMat),
      hitMeshes
    );
    cap.position.y = 0.02;
    lidGroup.add(cap);
    const finial = registerShadow(new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 8), lidMat), hitMeshes);
    finial.position.y = 0.08;
    lidGroup.add(finial);
  }

  // Incandescent crack overlay shell (hidden during normal play, flares bright orange-red during priming)
  const crackMat = new THREE.MeshStandardMaterial({
    color: 0xff6b1a,
    emissive: 0xff4500,
    emissiveIntensity: 0,
    map: getLivingJarCrackTexture(),
    emissiveMap: getLivingJarCrackTexture(),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    roughness: 0.25,
  });
  const crackMesh = new THREE.Mesh(potGeo, crackMat);
  crackMesh.scale.set(1.022, 1.008, 1.022);
  crackMesh.renderOrder = 4;
  potGroup.add(crackMesh);

  // Glowing molten seam directly under the lid
  const lidGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffae34,
    emissive: 0xff5a12,
    emissiveIntensity: 0,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const lidGlowRing = new THREE.Mesh(new THREE.TorusGeometry(cfg.lidRadius * 0.96, 0.045, 8, 22), lidGlowMat);
  lidGlowRing.rotation.x = Math.PI / 2;
  lidGlowRing.position.y = -0.02;
  lidGroup.add(lidGlowRing);

  // Dummy headPivot (for RigHandles compatibility)
  const headPivot = new THREE.Group();
  headPivot.position.y = cfg.lidY;
  bodyPivot.add(headPivot);

  const weaponPivot = new THREE.Group();
  bodyPivot.add(weaponPivot);

  // Retractable Articulated Stone / Dried-Clay Arms (TubeGeometry + 3-claw hand)
  const buildJarArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * cfg.armAnchorX, cfg.armAnchorY, 0.04);
    const s = cfg.limbScale;

    const shoulder = registerShadow(new THREE.Mesh(new THREE.DodecahedronGeometry(0.095 * s, 0), stoneLimbMat), hitMeshes);
    pivot.add(shoulder);

    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(side * 0.22 * s, -0.08 * s, 0.06 * s),
      new THREE.Vector3(side * 0.34 * s, -0.26 * s, 0.2 * s),
      new THREE.Vector3(side * 0.3 * s, -0.36 * s, 0.36 * s),
    ]);
    const armTube = registerShadow(
      new THREE.Mesh(new THREE.TubeGeometry(armCurve, 12, 0.062 * s, 8, false), stoneLimbMat),
      hitMeshes
    );
    pivot.add(armTube);

    // Forearm rocky cuff & palm
    const palm = registerShadow(new THREE.Mesh(new THREE.DodecahedronGeometry(0.085 * s, 0), stoneLimbMat), hitMeshes);
    palm.position.set(side * 0.3 * s, -0.37 * s, 0.38 * s);
    palm.scale.set(1.1, 0.85, 1.25);
    pivot.add(palm);

    // 3 crude clay/stone claws
    for (let f = -1; f <= 1; f++) {
      const claw = registerShadow(new THREE.Mesh(new THREE.ConeGeometry(0.024 * s, 0.12 * s, 5), clawMat), hitMeshes);
      claw.position.set(side * 0.3 * s + f * 0.045 * s, -0.4 * s, 0.47 * s);
      claw.rotation.x = Math.PI * 0.44;
      claw.rotation.z = -f * 0.22;
      pivot.add(claw);
    }

    return pivot;
  };

  const armLPivot = buildJarArm(-1);
  const armRPivot = buildJarArm(1);
  bodyPivot.add(armLPivot);
  bodyPivot.add(armRPivot);

  // Retractable Articulated Stone / Dried-Clay Legs (TubeGeometry + stubby clawed feet)
  const buildJarLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * cfg.legAnchorX, cfg.legAnchorY, 0);
    const s = cfg.limbScale;

    const legCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.04 * s, 0),
      new THREE.Vector3(side * 0.05 * s, -0.18 * s, 0.06 * s),
      new THREE.Vector3(side * 0.03 * s, -0.38 * s, 0.02 * s),
      new THREE.Vector3(side * 0.03 * s, -0.52 * s, 0.05 * s),
    ]);
    const legTube = registerShadow(
      new THREE.Mesh(new THREE.TubeGeometry(legCurve, 10, 0.068 * s, 8, false), stoneLimbMat),
      hitMeshes
    );
    pivot.add(legTube);

    const foot = registerShadow(new THREE.Mesh(new THREE.BoxGeometry(0.14 * s, 0.08 * s, 0.22 * s), clawMat), hitMeshes);
    foot.position.set(side * 0.03 * s, -0.54 * s, 0.1 * s);
    pivot.add(foot);

    return pivot;
  };

  const legLPivot = buildJarLeg(-1);
  const legRPivot = buildJarLeg(1);
  bodyPivot.add(legLPivot);
  bodyPivot.add(legRPivot);

  // Crisp world-space 3D Health Bar (hidden when dormant/disguised, shown once awakened)
  const hpBarWidth = 1.05;
  const hpBarHeight = 0.13;
  const hpBarGroup = new THREE.Group();
  hpBarGroup.position.set(0, (cfg.jarHeight + cfg.standLiftY + 0.42) * baseScale, 0);
  hpBarGroup.visible = false;

  const hpBg = new THREE.Mesh(
    new THREE.PlaneGeometry(hpBarWidth + 0.07, hpBarHeight + 0.06),
    new THREE.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthTest: true })
  );
  hpBarGroup.add(hpBg);

  const hpFillGeo = new THREE.PlaneGeometry(hpBarWidth, hpBarHeight);
  const hpFillMesh = new THREE.Mesh(
    hpFillGeo,
    new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide })
  );
  hpFillMesh.position.z = 0.006;
  hpBarGroup.add(hpFillMesh);
  root.add(hpBarGroup);

  return {
    root,
    bodyPivot,
    headPivot,
    armLPivot,
    armRPivot,
    legLPivot,
    legRPivot,
    weaponPivot,
    hitMeshes,
    contactShadow,
    baseScale,
    jarRig: {
      variant,
      potGroup,
      lidGroup,
      crackMat,
      lidGlowMat,
      hpBarGroup,
      hpFillMesh,
      hpBarWidth,
      standLiftY: cfg.standLiftY,
      jarHeight: cfg.jarHeight,
      jarRadius: cfg.jarRadius,
      armAnchorX: cfg.armAnchorX,
      armAnchorY: cfg.armAnchorY,
      legAnchorX: cfg.legAnchorX,
      legAnchorY: cfg.legAnchorY,
    },
  };
}

/**
 * Builds detailed multi-part creatures for all biome enemies, Elites, Dungeon Warden, and Final Boss.
 */
export function createEnemyModel(
  archetype: EnemyArchetype,
  isElite: boolean,
  jarVariant?: LivingJarVariant
): RigHandles {
  if (archetype === 'amber_wolf' || archetype === 'dire_wolf') {
    return createWolfModel(archetype === 'dire_wolf', isElite);
  }
  if (archetype === 'goblin_dagger' || archetype === 'goblin_spear') {
    return createGoblinModel(archetype === 'goblin_spear' ? 'spear' : 'dagger', isElite);
  }
  if (archetype === 'corrupted_idol') {
    return createCorruptedIdolModel(isElite);
  }
  if (archetype === 'living_jar') {
    return createLivingJarModel(jarVariant ?? 'warrior', isElite);
  }
  if (archetype === 'cursed_avian_hero') {
    return createCursedAvianHeroModel();
  }
  if (archetype === 'desert_judge') {
    return createDesertJudgeModel();
  }
  if (archetype === 'zombie_mage') {
    return createZombieMageModel(isElite);
  }
  if (archetype === 'bastion_colossus') {
    return createBastionColossusModel();
  }
  if (archetype === 'swamp_wraith_moth') {
    return createSwampWraithMothModel(isElite);
  }
  if (archetype === 'swamp_amber_wisp') {
    return createSwampAmberWispModel(isElite);
  }
  if (archetype === 'swamp_cave_ghost') {
    return createSwampCaveGhostModel(isElite);
  }
  if (archetype === 'swamp_mire_stalker') {
    return createSwampStalkerModel(isElite);
  }
  if (archetype === 'swamp_clot_host') {
    return createSwampClotHostModel(isElite);
  }
  if (archetype === 'swamp_venom_worm') {
    return createSwampWormModel();
  }
  if (archetype === 'village_bell_giant') {
    return createBellGiantModel(isElite);
  }
  if (archetype === 'village_fishman_dagger') {
    return createFishmanDaggerModel(isElite);
  }

  const root = new THREE.Group();
  const hitMeshes: THREE.Mesh[] = [];

  const isBoss = archetype === 'final_boss';
  const isWarden = archetype === 'dungeon_warden';
  const baseScale = isBoss ? 2.6 : isWarden ? 1.65 : isElite ? 1.32 : 1.0;

  const spec: Record<
    Exclude<
      EnemyArchetype,
      | 'amber_wolf'
      | 'dire_wolf'
      | 'goblin_dagger'
      | 'goblin_spear'
      | 'corrupted_idol'
      | 'living_jar'
      | 'cursed_avian_hero'
      | 'desert_judge'
      | 'zombie_mage'
      | 'bastion_colossus'
      | 'swamp_wraith_moth'
      | 'swamp_amber_wisp'
      | 'swamp_cave_ghost'
      | 'swamp_mire_stalker'
      | 'swamp_clot_host'
      | 'swamp_venom_worm'
      | 'village_bell_giant'
      | 'village_fishman_dagger'
    >,
    { body: number; armor: number; glow: number; horns: boolean; wings: boolean; quad: boolean }
  > = {
    goblin_raider: { body: 0x4b6b3c, armor: 0x5c4028, glow: 0xf59e0b, horns: false, wings: false, quad: false },
    briar_hound: { body: 0x4d3a2c, armor: 0x2e4a27, glow: 0x84cc16, horns: true, wings: false, quad: true },
    swamp_abomination: { body: 0x364d2b, armor: 0x4e3556, glow: 0xa3e635, horns: true, wings: false, quad: false },
    plague_spitter: { body: 0x2e5446, armor: 0x1b332b, glow: 0x4ade80, horns: false, wings: false, quad: false },
    frost_revenant: { body: 0x3b5875, armor: 0x94a3b8, glow: 0x38bdf8, horns: true, wings: false, quad: false },
    ruin_sentinel: { body: 0x475569, armor: 0x1e293b, glow: 0x60a5fa, horns: true, wings: false, quad: false },
    ember_brute: { body: 0x361c17, armor: 0x1c1917, glow: 0xf97316, horns: true, wings: false, quad: false },
    magma_imp: { body: 0x6b1d14, armor: 0x292524, glow: 0xfef08a, horns: true, wings: true, quad: false },
    dungeon_warden: { body: 0x312e47, armor: 0x52525b, glow: 0xc084fc, horns: true, wings: false, quad: false },
    final_boss: { body: 0x1c1317, armor: 0x2a1a1f, glow: 0xff4500, horns: true, wings: true, quad: false },
  };
  const cfg = spec[archetype];

  const bodyMat = new THREE.MeshStandardMaterial({
    color: cfg.body,
    roughness: 0.78,
    metalness: 0.12,
  });
  const armorMat = new THREE.MeshStandardMaterial({
    color: isElite ? 0x854d0e : cfg.armor,
    roughness: 0.34,
    metalness: 0.72,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: cfg.glow,
    emissive: cfg.glow,
    emissiveIntensity: isBoss ? 2.4 : 1.7,
    roughness: 0.2,
  });

  const contactShadow = createContactShadow(0.75 * baseScale, isBoss ? 0.6 : 0.42);
  root.add(contactShadow);

  // Elite/Boss ground aura ring
  if (isElite || isBoss || isWarden) {
    const auraGeo = new THREE.RingGeometry(0.72 * baseScale, 0.9 * baseScale, 32);
    auraGeo.rotateX(-Math.PI / 2);
    const auraMat = new THREE.MeshBasicMaterial({
      color: isBoss ? 0xef4444 : isWarden ? 0xa855f7 : 0xf59e0b,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    });
    const aura = new THREE.Mesh(auraGeo, auraMat);
    aura.position.y = 0.03;
    root.add(aura);
  }

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = (cfg.quad ? 0.55 : 0.72) * baseScale;
  bodyPivot.scale.setScalar(baseScale);
  root.add(bodyPivot);

  // Torso / Carapace
  const torso = registerShadow(
    new THREE.Mesh(
      cfg.quad ? new THREE.BoxGeometry(0.55, 0.42, 0.95) : new THREE.CylinderGeometry(0.36, 0.26, 0.65, 9),
      bodyMat
    ),
    hitMeshes
  );
  torso.position.y = cfg.quad ? 0.08 : 0.35;
  bodyPivot.add(torso);

  const chestArmor = registerShadow(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.42, 0.44), armorMat), hitMeshes);
  chestArmor.position.set(0, cfg.quad ? 0.16 : 0.45, cfg.quad ? 0.2 : 0.02);
  bodyPivot.add(chestArmor);

  // Incandescent core / pustules
  const core = registerShadow(new THREE.Mesh(new THREE.OctahedronGeometry(isBoss ? 0.2 : 0.11, 0), glowMat), hitMeshes, false);
  core.position.set(0, cfg.quad ? 0.18 : 0.46, cfg.quad ? 0.42 : 0.25);
  bodyPivot.add(core);

  // Shoulder spikes for Elites/Boss
  if (isElite || isBoss || isWarden || archetype === 'ember_brute' || archetype === 'ruin_sentinel') {
    const spGeo = new THREE.ConeGeometry(0.11, 0.36, 6);
    const spL = registerShadow(new THREE.Mesh(spGeo, armorMat), hitMeshes);
    spL.position.set(-0.42, 0.74, 0);
    spL.rotation.z = 0.55;
    const spR = registerShadow(new THREE.Mesh(spGeo, armorMat), hitMeshes);
    spR.position.set(0.42, 0.74, 0);
    spR.rotation.z = -0.55;
    bodyPivot.add(spL, spR);
  }

  // Head + Horns + Glowing Eyes
  const headPivot = new THREE.Group();
  headPivot.position.set(0, cfg.quad ? 0.24 : 0.75, cfg.quad ? 0.46 : 0.06);
  bodyPivot.add(headPivot);

  const skull = registerShadow(new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), bodyMat), hitMeshes);
  skull.position.y = 0.14;
  headPivot.add(skull);

  const eyeGeo = new THREE.BoxGeometry(0.06, 0.035, 0.05);
  const eyeL = new THREE.Mesh(eyeGeo, glowMat);
  eyeL.position.set(-0.08, 0.16, 0.2);
  const eyeR = new THREE.Mesh(eyeGeo, glowMat);
  eyeR.position.set(0.08, 0.16, 0.2);
  headPivot.add(eyeL, eyeR);

  if (cfg.horns) {
    const hornGeo = new THREE.ConeGeometry(0.065, isBoss ? 0.52 : 0.28, 6);
    const hL = registerShadow(new THREE.Mesh(hornGeo, armorMat), hitMeshes);
    hL.position.set(-0.18, 0.32, 0);
    hL.rotation.z = 0.5;
    const hR = registerShadow(new THREE.Mesh(hornGeo, armorMat), hitMeshes);
    hR.position.set(0.18, 0.32, 0);
    hR.rotation.z = -0.5;
    headPivot.add(hL, hR);
  }
  if (isBoss) {
    const crown = registerShadow(new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.42, 5), glowMat), hitMeshes, false);
    crown.position.set(0, 0.44, 0);
    headPivot.add(crown);
  }

  // Optional Wing Blades (Magma Imp & Final Boss)
  let wingLPivot: THREE.Group | undefined;
  let wingRPivot: THREE.Group | undefined;
  if (cfg.wings) {
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.lineTo(0.85, 0.45);
    wingShape.lineTo(0.65, -0.35);
    wingShape.lineTo(0.15, -0.2);
    wingShape.closePath();
    const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.04, bevelEnabled: false });

    wingLPivot = new THREE.Group();
    wingLPivot.position.set(-0.22, 0.58, -0.22);
    const wL = registerShadow(new THREE.Mesh(wingGeo, isBoss ? glowMat : armorMat), hitMeshes);
    wL.rotation.y = Math.PI - 0.35;
    wingLPivot.add(wL);
    bodyPivot.add(wingLPivot);

    wingRPivot = new THREE.Group();
    wingRPivot.position.set(0.22, 0.58, -0.22);
    const wR = registerShadow(new THREE.Mesh(wingGeo, isBoss ? glowMat : armorMat), hitMeshes);
    wR.rotation.y = 0.35;
    wingRPivot.add(wR);
    bodyPivot.add(wingRPivot);
  }

  // Arms + Enemy Weapons
  const armLPivot = new THREE.Group();
  armLPivot.position.set(-0.42, cfg.quad ? 0.0 : 0.6, cfg.quad ? 0.32 : 0);
  bodyPivot.add(armLPivot);
  const armL = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.48, 7), bodyMat), hitMeshes);
  armL.position.y = -0.22;
  armLPivot.add(armL);

  const armRPivot = new THREE.Group();
  armRPivot.position.set(0.42, cfg.quad ? 0.0 : 0.6, cfg.quad ? 0.32 : 0);
  bodyPivot.add(armRPivot);
  const armR = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.48, 7), bodyMat), hitMeshes);
  armR.position.y = -0.22;
  armRPivot.add(armR);

  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0, -0.44, 0.1);
  armRPivot.add(weaponPivot);
  if (!cfg.quad) {
    const weaponBlade = registerShadow(
      new THREE.Mesh(makeBladeGeometry(isBoss ? 1.55 : 0.85, isBoss ? 0.28 : 0.16), isBoss ? glowMat : armorMat),
      hitMeshes
    );
    weaponBlade.rotation.x = Math.PI / 2;
    weaponBlade.position.z = isBoss ? 0.85 : 0.45;
    weaponPivot.add(weaponBlade);
  }

  // Legs
  const legLPivot = new THREE.Group();
  legLPivot.position.set(-0.18, 0.0, cfg.quad ? -0.34 : 0);
  bodyPivot.add(legLPivot);
  const legL = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.55, 7), armorMat), hitMeshes);
  legL.position.y = -0.32;
  legLPivot.add(legL);

  const legRPivot = new THREE.Group();
  legRPivot.position.set(0.18, 0.0, cfg.quad ? -0.34 : 0);
  bodyPivot.add(legRPivot);
  const legR = registerShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.55, 7), armorMat), hitMeshes);
  legR.position.y = -0.32;
  legRPivot.add(legR);

  return {
    root,
    bodyPivot,
    headPivot,
    armLPivot,
    armRPivot,
    legLPivot,
    legRPivot,
    weaponPivot,
    wingLPivot,
    wingRPivot,
    hitMeshes,
    contactShadow,
    baseScale,
  };
}

/**
 * Multi-part biome tree (trunk + gnarled roots + 3 layered canopies/crystals)
 */
export function createTreeGroup(biome: BiomeId, seed = 1): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({
    color: biome === 'swamp' ? 0x2b241d : biome === 'volcanic' ? 0x1c1917 : 0x4a3525,
    roughness: 0.92,
    metalness: 0.04,
  });

  if (biome === 'volcanic') {
    // Obsidian volcanic spire with glowing magma veins
    const obsidianMat = new THREE.MeshStandardMaterial({ color: 0x1c181a, roughness: 0.45, metalness: 0.35 });
    const emberMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 1.5,
      roughness: 0.3,
    });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.05, 1.8, 7), obsidianMat);
    base.position.y = 0.9;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.65, 3.6, 6), obsidianMat);
    spire.position.y = 3.2;
    const vein = new THREE.Mesh(new THREE.OctahedronGeometry(0.35, 0), emberMat);
    vein.position.set(0.35, 1.7, 0.25);
    base.castShadow = spire.castShadow = true;
    g.add(base, spire, vein);
    return g;
  }

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.42, 2.2, 8), trunkMat);
  trunk.position.y = 1.1;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  g.add(trunk);

  const rootMesh = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.7, 6), trunkMat);
  rootMesh.position.y = 0.35;
  g.add(rootMesh);

  const foliageColor =
    biome === 'plains' ? 0x2f6b36 : biome === 'swamp' ? 0x3d4d24 : 0x5c859e;
  const foliageMat = new THREE.MeshStandardMaterial({
    color: foliageColor,
    roughness: 0.78,
    metalness: 0.05,
  });

  for (let tier = 0; tier < 3; tier++) {
    const r = 1.45 - tier * 0.34;
    const h = 1.6 - tier * 0.22;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), foliageMat);
    cone.position.y = 2.1 + tier * 0.95;
    cone.rotation.y = seed + tier * 0.6;
    cone.castShadow = true;
    cone.receiveShadow = true;
    g.add(cone);
  }

  if (biome === 'frost') {
    const iceMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x0284c7,
      emissiveIntensity: 0.4,
      roughness: 0.18,
      metalness: 0.25,
    });
    const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), iceMat);
    shard.position.set(0.45, 0.7, 0.35);
    g.add(shard);
  }

  return g;
}

/**
 * Gothic Ruin Archway / Broken Pillar / Statue / Mossy Wall / Runic Altar
 */
export function createGothicRuin(
  variant: 'arch' | 'pillar' | 'statue' | 'wall' | 'altar',
  biome: BiomeId,
  region?: WorldRegionId,
  maxAnisotropy = 8
): THREE.Group {
  const g = new THREE.Group();
  const isBlossomRuin = region === 'blossom_plains' || (biome === 'plains' && !region);
  const blossomMats = isBlossomRuin ? getBlossomAncientEarthMossMaterials(maxAnisotropy) : null;

  const stoneColor =
    biome === 'frost' ? 0x64748b : biome === 'volcanic' ? 0x292524 : biome === 'swamp' ? 0x3d4435 : 0x57534e;
  const stoneMat = blossomMats
    ? blossomMats.stoneMat
    : attachWorldCloudShadow(
        new THREE.MeshStandardMaterial({
          color: stoneColor,
          roughness: 0.86,
          metalness: 0.08,
          bumpMap: getStoneBumpTexture(),
          bumpScale: 0.06,
        }),
        0.85,
        maxAnisotropy
      );
  const accentColor =
    biome === 'volcanic' ? 0xf97316 : biome === 'swamp' ? 0x84cc16 : biome === 'frost' ? 0x38bdf8 : 0x4d7c0f;
  const mossOrIceMat = blossomMats
    ? blossomMats.mossMat
    : attachWorldCloudShadow(
        new THREE.MeshStandardMaterial({
          color: accentColor,
          emissive: biome === 'plains' ? 0x000000 : accentColor,
          emissiveIntensity: biome === 'plains' ? 0 : 0.7,
          roughness: biome === 'frost' ? 0.22 : 0.85,
        }),
        0.85,
        maxAnisotropy
      );

  const addMossPatch = (x: number, y: number, z: number, sx: number, sy: number, sz: number) => {
    if (!blossomMats) return;
    const patch = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), mossOrIceMat);
    patch.position.set(x, y, z);
    patch.scale.set(sx, sy, sz);
    patch.castShadow = true;
    patch.receiveShadow = true;
    g.add(patch);
  };

  if (variant === 'pillar') {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.48, 1.5), stoneMat);
    plinth.position.y = 0.24;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.48, 2.9, 10), stoneMat);
    shaft.position.y = 1.9;
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.07, 6, 12), stoneMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 3.25;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.34, 1.18), stoneMat);
    cap.position.y = 3.52;
    const fallen = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 1.1, 8), stoneMat);
    fallen.rotation.z = Math.PI / 2 - 0.12;
    fallen.position.set(1.05, 0.34, 0.5);
    const accent = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.95), mossOrIceMat);
    accent.position.y = 3.72;
    plinth.castShadow = shaft.castShadow = band.castShadow = cap.castShadow = fallen.castShadow = accent.castShadow = true;
    plinth.receiveShadow = shaft.receiveShadow = band.receiveShadow = cap.receiveShadow = fallen.receiveShadow = accent.receiveShadow = true;
    g.add(plinth, shaft, band, cap, fallen, accent);
    addMossPatch(-0.48, 0.5, 0.46, 0.72, 0.26, 0.65);
    addMossPatch(0.92, 0.52, 0.48, 0.65, 0.24, 0.52);
    return g;
  }

  if (variant === 'wall') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.4, 0.95), stoneMat);
    base.position.y = 0.2;
    const wallL = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.2, 0.72), stoneMat);
    wallL.position.set(-1.15, 1.4, 0);
    const wallR = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.55, 0.72), stoneMat);
    wallR.position.set(1.3, 1.08, 0);
    const mossCap = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.14, 0.76), mossOrIceMat);
    mossCap.position.set(-1.15, 2.55, 0);
    const rubble1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), stoneMat);
    rubble1.position.set(0.2, 0.35, 0.45);
    base.castShadow = wallL.castShadow = wallR.castShadow = mossCap.castShadow = rubble1.castShadow = true;
    base.receiveShadow = wallL.receiveShadow = wallR.receiveShadow = mossCap.receiveShadow = rubble1.receiveShadow = true;
    g.add(base, wallL, wallR, mossCap, rubble1);
    addMossPatch(1.25, 1.88, 0, 1.15, 0.24, 0.82);
    addMossPatch(-1.35, 0.42, 0.38, 0.85, 0.28, 0.58);
    return g;
  }

  if (variant === 'statue') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.55, 1.7), stoneMat);
    base.position.y = 0.28;
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.65, 1.25), stoneMat);
    plinth.position.y = 0.88;
    const cloak = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.5, 1.5, 8), stoneMat);
    cloak.position.y = 1.95;
    const shoulders = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.34, 0.46), stoneMat);
    shoulders.position.y = 2.52;
    const helm = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.38, 8), stoneMat);
    helm.position.y = 2.88;
    const sword = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.45, 0.05), stoneMat);
    sword.position.set(0, 1.85, 0.44);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.08), stoneMat);
    guard.position.set(0, 2.38, 0.44);
    base.castShadow = plinth.castShadow = cloak.castShadow = shoulders.castShadow = helm.castShadow = sword.castShadow = guard.castShadow = true;
    base.receiveShadow = plinth.receiveShadow = cloak.receiveShadow = shoulders.receiveShadow = helm.receiveShadow = sword.receiveShadow = guard.receiveShadow = true;
    g.add(base, plinth, cloak, shoulders, helm, sword, guard);
    addMossPatch(-0.46, 0.62, 0.48, 0.68, 0.24, 0.62);
    addMossPatch(0.28, 2.68, -0.05, 0.58, 0.2, 0.46);
    return g;
  }

  if (variant === 'altar') {
    const step1 = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.35, 0.28, 8), stoneMat);
    step1.position.y = 0.14;
    const step2 = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.75, 0.24, 8), stoneMat);
    step2.position.y = 0.4;
    const table = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.72, 0.9), stoneMat);
    table.position.y = 0.88;
    const sigil = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      new THREE.MeshStandardMaterial({
        color: accentColor,
        emissive: accentColor,
        emissiveIntensity: 1.6,
        roughness: 0.2,
      })
    );
    sigil.position.y = 1.5;
    step1.castShadow = step2.castShadow = table.castShadow = true;
    step1.receiveShadow = step2.receiveShadow = table.receiveShadow = true;
    g.add(step1, step2, table, sigil);
    addMossPatch(-1.25, 0.34, 0.95, 0.85, 0.24, 0.75);
    addMossPatch(1.15, 0.56, -0.65, 0.72, 0.22, 0.65);
    return g;
  }

  // Sculpted Gothic Arch
  const baseL = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.5, 1.25), stoneMat);
  baseL.position.set(-1.65, 0.25, 0);
  const baseR = baseL.clone();
  baseR.position.x = 1.65;
  const pL = new THREE.Mesh(new THREE.BoxGeometry(0.85, 3.4, 0.85), stoneMat);
  pL.position.set(-1.65, 2.1, 0);
  const pR = pL.clone();
  pR.position.x = 1.65;
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.72, 1.08), stoneMat);
  lintel.position.set(0, 4.0, 0);
  const archTop = new THREE.Mesh(new THREE.ConeGeometry(1.45, 1.15, 4), stoneMat);
  archTop.position.set(0, 4.88, 0);
  archTop.rotation.y = Math.PI / 4;
  const keystone = new THREE.Mesh(new THREE.OctahedronGeometry(0.25, 0), mossOrIceMat);
  keystone.position.set(0, 3.85, 0.55);
  baseL.castShadow = baseR.castShadow = pL.castShadow = pR.castShadow = lintel.castShadow = archTop.castShadow = true;
  baseL.receiveShadow = baseR.receiveShadow = pL.receiveShadow = pR.receiveShadow = lintel.receiveShadow = archTop.receiveShadow = true;
  g.add(baseL, baseR, pL, pR, lintel, archTop, keystone);
  addMossPatch(-1.7, 0.54, 0.42, 0.8, 0.26, 0.65);
  addMossPatch(1.68, 0.54, -0.4, 0.78, 0.26, 0.65);
  addMossPatch(-1.15, 4.38, 0.15, 1.2, 0.25, 0.85);
  return g;
}

/**
 * Interactive POI Structures (Medieval Market Stall, Guild Contract Outpost, Dungeon Portal)
 */
export function createPoiStructure(
  type: PoiType,
  biome: BiomeId,
  maxAnisotropy = 8
): { group: THREE.Group; portalRing?: THREE.Mesh; innerRing?: THREE.Mesh; flames: THREE.Mesh[] } {
  const g = new THREE.Group();
  const flames: THREE.Mesh[] = [];

  if (type === 'merchant') {
    const m = getMerchantPbrMaterials(maxAnisotropy);
    const postPositions: [number, number, number][] = [
      [-1.92, 0.72, 2.74],
      [1.92, 0.72, 2.74],
      [-1.92, -0.95, 2.68],
      [1.92, -0.95, 2.68],
    ];

    // 4 Rustic Timber Posts + Carved Stone/Wood Corner Plinths (grounded slightly below y=0 for sloped soil)
    const plinthBaseGeo = new THREE.BoxGeometry(0.42, 0.32, 0.42);
    const plinthCapGeo = new THREE.BoxGeometry(0.32, 0.24, 0.32);
    const finialGeo = new THREE.SphereGeometry(0.11, 8, 6);
    for (const [px, pz, ph] of postPositions) {
      const pBase = new THREE.Mesh(plinthBaseGeo, m.plinthMat);
      pBase.position.set(px, 0.06, pz);
      const pCap = new THREE.Mesh(plinthCapGeo, m.darkWoodMat);
      pCap.position.set(px, 0.3, pz);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, ph, 7), m.darkWoodMat);
      post.position.set(px, ph * 0.5 + 0.1, pz);
      pBase.castShadow = pBase.receiveShadow = post.castShadow = true;
      g.add(pBase, pCap, post);
    }

    // Center Gable Uprights + Peaked Timber Ridge & Eave Beams
    const ridgePostBack = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 3.65, 7), m.darkWoodMat);
    ridgePostBack.position.set(0, 1.82, -0.95);
    ridgePostBack.castShadow = true;
    const ridgeBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 2.05, 7), m.darkWoodMat);
    ridgeBeam.rotation.x = Math.PI / 2;
    ridgeBeam.position.set(0, 3.66, -0.1);

    // Front & rear pitched eave beams meeting at peak (x=0, y=3.66) -> outer eaves (x=±2.42, y=2.56)
    const rafterLen = Math.hypot(2.44, 1.1);
    const rafterAngle = Math.atan2(1.1, 2.44);
    const rafterGeo = new THREE.BoxGeometry(rafterLen, 0.12, 0.12);
    for (const rz of [0.74, -0.1, -0.95]) {
      const rL = new THREE.Mesh(rafterGeo, m.darkWoodMat);
      rL.position.set(-1.22, 3.11, rz);
      rL.rotation.z = rafterAngle;
      const rR = new THREE.Mesh(rafterGeo, m.darkWoodMat);
      rR.position.set(1.22, 3.11, rz);
      rR.rotation.z = -rafterAngle;
      rL.castShadow = rR.castShadow = true;
      g.add(rL, rR);
    }
    const eaveBarL = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 2.0, 6), m.darkWoodMat);
    eaveBarL.rotation.x = Math.PI / 2;
    eaveBarL.position.set(-2.22, 2.66, -0.1);
    const eaveBarR = eaveBarL.clone();
    eaveBarR.position.x = 2.22;
    g.add(ridgePostBack, ridgeBeam, eaveBarL, eaveBarR);

    // Organic crooked branch knee-braces supporting left & right eaves (signature detail from ref)
    for (const side of [-1, 1] as const) {
      const brace = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.065, 1.15, 6), m.darkWoodMat);
      brace.position.set(side * 1.62, 2.18, 0.72);
      brace.rotation.z = side * 0.62;
      const outerBrace = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.058, 0.92, 6), m.darkWoodMat);
      outerBrace.position.set(side * 2.1, 2.34, 0.72);
      outerBrace.rotation.z = -side * 0.58;
      g.add(brace, outerBrace);
    }

    // Timber Finial Knobs along gable roof points (peak, mid-eaves, outer post & eave tips)
    const finialCoords: [number, number, number][] = [
      [0, 3.8, 0.75],
      [-1.16, 3.28, 0.75],
      [1.16, 3.28, 0.75],
      [-1.92, 2.92, 0.74],
      [1.92, 2.92, 0.74],
      [-2.42, 2.66, 0.75],
      [2.42, 2.66, 0.75],
    ];
    for (const [fx, fy, fz] of finialCoords) {
      const fin = new THREE.Mesh(finialGeo, m.woodMat);
      fin.position.set(fx, fy, fz);
      g.add(fin);
    }

    // Timber plank roof underside + Full-Coverage Draped Weathered Burlap Canopy Roof
    const roofDeckGeo = new THREE.BoxGeometry(rafterLen + 0.08, 0.05, 1.94);
    const deckL = new THREE.Mesh(roofDeckGeo, m.darkWoodMat);
    deckL.position.set(-1.24, 3.12, -0.1);
    deckL.rotation.z = rafterAngle;
    const deckR = new THREE.Mesh(roofDeckGeo, m.darkWoodMat);
    deckR.position.set(1.24, 3.12, -0.1);
    deckR.rotation.z = -rafterAngle;

    const canopyPanelGeo = new THREE.PlaneGeometry(rafterLen + 0.34, 2.18, 12, 6);
    const cPos = canopyPanelGeo.attributes.position;
    for (let i = 0; i < cPos.count; i++) {
      const lx = cPos.getX(i);
      const ly = cPos.getY(i);
      const u = lx / (rafterLen + 0.34) + 0.5;
      const v = ly / 2.18 + 0.5;
      const ripple = Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 0.022 + Math.sin(u * Math.PI * 4) * 0.014;
      cPos.setZ(i, ripple);
    }
    canopyPanelGeo.computeVertexNormals();
    canopyPanelGeo.rotateX(-Math.PI / 2);

    const canopyL = new THREE.Mesh(canopyPanelGeo, m.canopyMat);
    canopyL.position.set(-1.25, 3.24, -0.1);
    canopyL.rotation.z = rafterAngle;
    canopyL.castShadow = canopyL.receiveShadow = true;

    const canopyR = new THREE.Mesh(canopyPanelGeo, m.canopyMat);
    canopyR.position.set(1.25, 3.24, -0.1);
    canopyR.rotation.z = -rafterAngle;
    canopyR.castShadow = canopyR.receiveShadow = true;
    g.add(deckL, deckR, canopyL, canopyR);

    // 4 Signature Scalloped U-Shaped Front Canopy Swags pinched at eave finials
    const centerSwagGeo = makeDrapedSwagGeometry(1.18, 0.76, 0.16, 14, 6);
    const outerSwagGeo = makeDrapedSwagGeometry(1.3, 0.62, 0.14, 14, 6);

    const swagCL = new THREE.Mesh(centerSwagGeo, m.canopyMat);
    swagCL.position.set(-0.58, 3.43, 0.78);
    swagCL.rotation.z = rafterAngle * 0.94;

    const swagCR = new THREE.Mesh(centerSwagGeo, m.canopyMat);
    swagCR.position.set(0.58, 3.43, 0.78);
    swagCR.rotation.z = -rafterAngle * 0.94;

    const swagOL = new THREE.Mesh(outerSwagGeo, m.canopyMat);
    swagOL.position.set(-1.79, 2.89, 0.78);
    swagOL.rotation.z = rafterAngle * 0.92;

    const swagOR = new THREE.Mesh(outerSwagGeo, m.canopyMat);
    swagOR.position.set(1.79, 2.89, 0.78);
    swagOR.rotation.z = -rafterAngle * 0.92;

    swagCL.castShadow = swagCR.castShadow = swagOL.castShadow = swagOR.castShadow = true;
    g.add(swagCL, swagCR, swagOL, swagOR);

    // Subtle regional crest pennant pinned cleanly below front peak so biomes remain legible
    const biomePennantColor =
      biome === 'frost' ? 0x2563eb : biome === 'swamp' ? 0x4d7c0f : biome === 'volcanic' ? 0xc2410c : 0xb45309;
    const peakCrest = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.14, 0),
      new THREE.MeshStandardMaterial({
        color: biomePennantColor,
        emissive: biomePennantColor,
        emissiveIntensity: 0.45,
        roughness: 0.45,
      })
    );
    peakCrest.scale.set(1.0, 1.35, 0.45);
    peakCrest.position.set(0, 3.58, 0.84);
    g.add(peakCrest);

    // Twin Dark Espresso Draped Back Curtains parting cleanly behind the counter
    const curtainBar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 3.85, 6), m.darkWoodMat);
    curtainBar.rotation.z = Math.PI / 2;
    curtainBar.position.set(0, 2.52, -0.68);
    const backSwagGeo = makeDrapedSwagGeometry(1.74, 1.48, -0.22, 14, 6);
    const curtainL = new THREE.Mesh(backSwagGeo, m.curtainMat);
    curtainL.position.set(-0.92, 2.52, -0.66);
    const curtainR = new THREE.Mesh(backSwagGeo, m.curtainMat);
    curtainR.position.set(0.92, 2.52, -0.66);
    g.add(curtainBar, curtainL, curtainR);

    // Wide Recessed Paneled Wooden Counter with central post & foot plinth
    const counterTop = new THREE.Mesh(new THREE.BoxGeometry(4.06, 0.13, 0.94), m.darkWoodMat);
    counterTop.position.set(0, 1.05, 0.24);
    counterTop.castShadow = counterTop.receiveShadow = true;

    const counterApron = new THREE.Mesh(new THREE.BoxGeometry(3.72, 0.72, 0.72), m.woodMat);
    counterApron.position.set(0, 0.62, 0.22);
    counterApron.receiveShadow = true;

    const centerStile = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.96, 0.84), m.darkWoodMat);
    centerStile.position.set(0, 0.52, 0.24);
    const centerFoot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.92), m.plinthMat);
    centerFoot.position.set(0, 0.08, 0.24);
    const leftStile = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.96, 0.84), m.darkWoodMat);
    leftStile.position.set(-1.82, 0.52, 0.24);
    const rightStile = leftStile.clone();
    rightStile.position.x = 1.82;
    g.add(counterTop, counterApron, centerStile, centerFoot, leftStile, rightStile);

    // Left Raised Wooden Display Shelf + Stacked Plates & Lidded Ceramic Pots
    const leftShelfBoard = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.08, 0.56), m.darkWoodMat);
    leftShelfBoard.position.set(-1.12, 1.46, 0.14);
    const leftShelfLegL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.36, 0.5), m.darkWoodMat);
    leftShelfLegL.position.set(-1.74, 1.28, 0.14);
    const leftShelfLegR = leftShelfLegL.clone();
    leftShelfLegR.position.x = -0.5;
    g.add(leftShelfBoard, leftShelfLegL, leftShelfLegR);

    // Earthenware Pots on Left Shelf & Counter
    const potBigGeo = makeCeramicJarGeometry(0.18, 0.38, true);
    const potMedGeo = makeCeramicJarGeometry(0.13, 0.29, true);
    const mugGeo = new THREE.CylinderGeometry(0.06, 0.052, 0.15, 9);

    const pot1 = new THREE.Mesh(potBigGeo, m.clayMat);
    pot1.position.set(-0.76, 1.5, 0.14);
    const pot2 = new THREE.Mesh(potMedGeo, m.clayMat);
    pot2.position.set(-1.28, 1.5, 0.16);
    const pot3 = new THREE.Mesh(potBigGeo, m.clayMat);
    pot3.position.set(-0.62, 1.11, 0.38);
    pot3.scale.setScalar(0.95);
    const spice1 = new THREE.Mesh(potMedGeo, m.glazeOchreMat);
    spice1.position.set(-1.55, 1.5, 0.22);
    spice1.scale.setScalar(0.75);
    const smallLowerJar = new THREE.Mesh(potMedGeo, m.clayMat);
    smallLowerJar.position.set(-1.05, 1.11, 0.34);
    smallLowerJar.scale.setScalar(0.8);

    // Stacked ceramic plates inside lower left cubby
    for (let pl = 0; pl < 4; pl++) {
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.035, 10), m.clayMat);
      plate.position.set(-1.38, 1.14 + pl * 0.04, 0.28);
      g.add(plate);
    }

    // Center Mugs & Bowls + Right Golden Bread Loaves + 2-Tier Bottle Rack
    for (let mi = 0; mi < 4; mi++) {
      const mug = new THREE.Mesh(mugGeo, mi % 2 === 0 ? m.clayMat : m.glazeOchreMat);
      mug.position.set(-0.18 + mi * 0.19, 1.19, 0.36 + (mi % 2) * 0.06);
      g.add(mug);
    }
    const breadTray = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.04, 0.36), m.darkWoodMat);
    breadTray.position.set(0.86, 1.13, 0.38);
    g.add(breadTray);
    const loafGeo = new THREE.SphereGeometry(0.11, 8, 6);
    for (let li = 0; li < 4; li++) {
      const loaf = new THREE.Mesh(loafGeo, m.breadMat);
      loaf.scale.set(1.35, 0.68, 0.92);
      loaf.position.set(0.64 + li * 0.14, 1.19, 0.35 + (li % 2) * 0.1);
      g.add(loaf);
    }

    // Right 2-Tier Bottle & Glazed Apothecary Rack
    const rackX = 1.24;
    for (const rx of [rackX - 0.32, rackX + 0.32]) {
      const rPost = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.68, 6), m.ironMat);
      rPost.position.set(rx, 1.45, 0.12);
      g.add(rPost);
    }
    for (const ry of [1.36, 1.68]) {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.035, 0.28), m.darkWoodMat);
      shelf.position.set(rackX, ry, 0.12);
      g.add(shelf);
    }
    const bottleGeo = new THREE.CylinderGeometry(0.038, 0.055, 0.16, 8);
    const bottleMats = [m.clayMat, m.glazeRedMat, m.glassGreenMat, m.glassAmberMat];
    for (let bi = 0; bi < 4; bi++) {
      const topB = new THREE.Mesh(bottleGeo, bottleMats[bi]);
      topB.position.set(rackX - 0.22 + bi * 0.145, 1.78, 0.12);
      const botB = new THREE.Mesh(potMedGeo, bottleMats[(bi + 1) % 4]);
      botB.scale.setScalar(0.42);
      botB.position.set(rackX - 0.22 + bi * 0.145, 1.38, 0.12);
      g.add(topB, botB);
    }
    g.add(pot1, pot2, pot3, spice1, smallLowerJar);

    // Hanging Rust-Orange Cloth Banners + Right-Post Tan Burlap Pouch (distinctive visual accent)
    for (const [hx, hz, len] of [
      [1.56, 0.62, 0.68],
      [1.76, 0.56, 0.62],
    ] as [number, number, number][]) {
      const cloth = new THREE.Mesh(new THREE.ConeGeometry(0.11, len, 6), m.rustClothMat);
      cloth.rotation.x = Math.PI;
      cloth.scale.set(1.15, 1.0, 0.45);
      cloth.position.set(hx, 2.22, hz);
      g.add(cloth);
    }
    const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.36, 6), m.darkWoodMat);
    peg.rotation.z = -1.25;
    peg.position.set(2.08, 2.04, 0.72);
    const pouch = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.56, 7), m.pouchMat);
    pouch.position.set(2.2, 1.76, 0.72);
    g.add(peg, pouch);

    // Coopers' Bulging Oak Barrels Bound with Iron Hoops (left pair + right pair)
    const addBarrel = (bx: number, bz: number, radius: number, height: number, withUtensils = false) => {
      const bGeo = makeOakBarrelGeometry(radius, height);
      const barrel = new THREE.Mesh(bGeo, m.barrelWoodMat);
      barrel.position.set(bx, 0, bz);
      barrel.castShadow = barrel.receiveShadow = true;
      g.add(barrel);

      for (const [hf, rf] of [
        [0.12, 0.88],
        [0.36, 0.99],
        [0.64, 0.98],
        [0.88, 0.87],
      ]) {
        const hoop = new THREE.Mesh(new THREE.TorusGeometry(radius * rf, 0.022, 5, 16), m.ironMat);
        hoop.rotation.x = Math.PI / 2;
        hoop.position.set(bx, height * hf, bz);
        g.add(hoop);
      }

      if (withUtensils) {
        const spoonGeo = new THREE.CylinderGeometry(0.02, 0.025, 0.54, 6);
        for (let ui = 0; ui < 4; ui++) {
          const tool = new THREE.Mesh(spoonGeo, m.woodMat);
          tool.position.set(bx - 0.14 + ui * 0.09, height + 0.12, bz + (ui % 2 === 0 ? 0.05 : -0.05));
          tool.rotation.z = -0.35 + ui * 0.22;
          tool.rotation.x = (ui % 2 === 0 ? 1 : -1) * 0.15;
          g.add(tool);
        }
      }
    };
    addBarrel(-2.36, 0.88, 0.42, 0.98, true);
    addBarrel(-1.26, 0.96, 0.4, 0.94, false);
    addBarrel(0.98, 0.96, 0.26, 0.62, false);
    addBarrel(1.56, 0.82, 0.36, 0.78, false);

    // Hanging Warm Brass Lantern under front-left eave
    const lanternCage = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.24, 6), m.ironMat);
    lanternCage.position.set(-1.58, 2.38, 0.72);
    const lanternMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 2.3,
      roughness: 0.2,
    });
    const lanternFlame = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), lanternMat);
    lanternFlame.position.set(-1.58, 2.36, 0.72);
    flames.push(lanternFlame);
    g.add(lanternCage, lanternFlame);

    // Merchant Vendor NPC standing in the central curtain opening behind the counter
    const robe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.34, 1.18, 8),
      new THREE.MeshStandardMaterial({ color: 0x6b3a24, roughness: 0.84 })
    );
    robe.position.set(0.05, 0.59, -0.34);
    const apron = new THREE.Mesh(
      new THREE.CylinderGeometry(0.23, 0.31, 0.86, 8, 1, false, -0.9, 1.8),
      m.canopyMat
    );
    apron.position.set(0.05, 0.52, -0.34);
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xdfb18c, roughness: 0.7 })
    );
    head.position.set(0.05, 1.32, -0.34);
    const hatBrim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.36, 0.08, 10),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.72 })
    );
    hatBrim.position.set(0.05, 1.46, -0.34);
    const hatCrown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.2, 0.16, 10),
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.75 })
    );
    hatCrown.position.set(0.05, 1.56, -0.34);
    g.add(robe, apron, head, hatBrim, hatCrown);

    // Golden Ground Interaction Ring framing the front counter
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.55, 2.75, 36).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.65, depthWrite: false })
    );
    ring.position.y = 0.05;
    g.add(ring);
    return { group: g, flames };
  }

  if (type === 'contract') {
    const c = getContractPbrMaterials(biome, maxAnisotropy);
    const crystalColor = biome === 'volcanic' ? 0xf59e0b : biome === 'swamp' ? 0x84cc16 : 0x38bdf8;
    const runeMat = new THREE.MeshStandardMaterial({
      color: crystalColor,
      emissive: crystalColor,
      emissiveIntensity: 2.0,
      roughness: 0.18,
    });

    // Stepped Octagonal Guild Stone Plaza Pedestal (skirted below y=0 for slope safety)
    const stepOuter = new THREE.Mesh(new THREE.CylinderGeometry(1.88, 2.06, 0.34, 8), c.stoneMat);
    stepOuter.position.y = 0.08;
    const stepInner = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.62, 0.24, 8), c.stoneMat);
    stepInner.position.y = 0.32;
    stepOuter.receiveShadow = stepInner.receiveShadow = true;
    g.add(stepOuter, stepInner);

    // Sculpted Timber-Framed Quest Notice Board with Pitched Shingle Canopy Roof
    const boardGroup = new THREE.Group();
    boardGroup.position.set(0.32, 0.42, -0.18);

    for (const bx of [-0.88, 0.88]) {
      const collar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), c.stoneMat);
      collar.position.set(bx, 0.14, 0);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.095, 2.25, 7), c.woodMat);
      post.position.set(bx, 1.15, 0);
      post.castShadow = true;
      boardGroup.add(collar, post);
    }

    const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(1.74, 1.24, 0.16), c.woodMat);
    boardFrame.position.set(0, 1.38, 0);
    boardFrame.castShadow = boardFrame.receiveShadow = true;
    const boardBacking = new THREE.Mesh(new THREE.BoxGeometry(1.54, 1.04, 0.18), c.stoneMat);
    boardBacking.position.set(0, 1.38, 0.01);
    boardGroup.add(boardFrame, boardBacking);

    // Pitched Shingle Canopy Overhang protecting the parchment scrolls
    const roofL = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.1, 0.62), c.shingleMat);
    roofL.position.set(0, 2.24, 0.2);
    roofL.rotation.x = 0.48;
    const roofR = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.1, 0.62), c.shingleMat);
    roofR.position.set(0, 2.24, -0.2);
    roofR.rotation.x = -0.48;
    const ridgeCap = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 2.22, 6), c.woodMat);
    ridgeCap.rotation.z = Math.PI / 2;
    ridgeCap.position.set(0, 2.38, 0);
    roofL.castShadow = roofR.castShadow = true;
    boardGroup.add(roofL, roofR, ridgeCap);

    // 4 Inked Parchment Bounty Scrolls pinned onto both sides with Crimson Wax Seals
    const scrollGeo = new THREE.PlaneGeometry(0.32, 0.42);
    const sealGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.025, 8);
    sealGeo.rotateX(Math.PI / 2);
    const scrollSpecs: [number, number, number][] = [
      [-0.48, 1.56, 0.08],
      [-0.02, 1.52, -0.06],
      [0.44, 1.58, 0.05],
      [-0.24, 1.12, -0.07],
      [0.32, 1.1, 0.09],
    ];
    for (const [sx, sy, tilt] of scrollSpecs) {
      const sheet = new THREE.Mesh(scrollGeo, c.parchmentMat);
      sheet.position.set(sx, sy, 0.11);
      sheet.rotation.z = tilt;
      const pin = new THREE.Mesh(sealGeo, c.waxMat);
      pin.position.set(sx, sy + 0.15, 0.12);
      boardGroup.add(sheet, pin);
    }

    // Small Hanging Quest Lantern off the right gable tip
    const qLantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), runeMat);
    qLantern.position.set(0.98, 1.94, 0.34);
    flames.push(qLantern);
    boardGroup.add(qLantern);
    g.add(boardGroup);

    // Carved Runic Waystone Obelisk with Glowing Rune Strips & Spinning Arcane Halo (left side)
    const obX = -1.06;
    const obZ = -0.38;
    const obSock = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.45, 0.76), c.stoneMat);
    obSock.position.set(obX, 0.56, obZ);
    const obShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 2.35, 4), c.stoneMat);
    obShaft.position.set(obX, 1.88, obZ);
    obShaft.rotation.y = Math.PI / 4;
    obShaft.castShadow = true;

    const obRuneStrip = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.45, 0.56), runeMat);
    obRuneStrip.position.set(obX, 1.82, obZ);
    const obCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), runeMat);
    obCrystal.position.set(obX, 3.36, obZ);
    const obHalo = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.036, 6, 18), runeMat);
    obHalo.position.set(obX, 3.36, obZ);
    g.add(obSock, obShaft, obRuneStrip, obCrystal, obHalo);

    // Spear-Tipped Guild Standard Pole with Flowing Royal-Blue & Gold Heraldic Banner (right side)
    const banX = 1.56;
    const banZ = -0.42;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 3.15, 7), c.woodMat);
    pole.position.set(banX, 1.82, banZ);
    const spearTip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.28, 4), c.goldTrimMat);
    spearTip.position.set(banX, 3.52, banZ);
    const crossArm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.84, 6), c.goldTrimMat);
    crossArm.rotation.z = Math.PI / 2;
    crossArm.position.set(banX, 3.12, banZ);

    const bannerGeo = makeDrapedSwagGeometry(0.72, 1.45, 0.11, 10, 6);
    const bannerCloth = new THREE.Mesh(bannerGeo, c.bannerMat);
    bannerCloth.position.set(banX, 3.1, banZ + 0.04);
    bannerCloth.castShadow = true;
    g.add(pole, spearTip, crossArm, bannerCloth);

    // Scribe Crate & Rolled Parchment Tubes
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.44, 0.48), c.woodMat);
    crate.position.set(-0.56, 0.58, 0.52);
    crate.rotation.y = 0.25;
    crate.castShadow = true;
    for (let ri = 0; ri < 3; ri++) {
      const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.38, 7), c.parchmentMat);
      roll.rotation.z = Math.PI / 2 + ri * 0.14;
      roll.position.set(-0.54 + (ri - 1) * 0.08, 0.84, 0.52);
      g.add(roll);
    }
    g.add(crate);

    // Guild Herald NPC standing right-front holding an open contract scroll
    const hBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.3, 1.16, 8),
      new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.72 })
    );
    hBody.position.set(1.06, 0.88, 0.58);
    const hSash = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 6, 12), c.goldTrimMat);
    hSash.rotation.x = Math.PI / 2;
    hSash.position.set(1.06, 1.36, 0.58);
    const hHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xe2b798, roughness: 0.7 })
    );
    hHead.position.set(1.06, 1.6, 0.58);
    const heldScroll = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.04), c.parchmentMat);
    heldScroll.position.set(0.9, 1.1, 0.82);
    heldScroll.rotation.set(-0.35, 0.35, 0.1);
    g.add(hBody, hSash, hHead, heldScroll);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.15, 2.38, 36).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65, depthWrite: false })
    );
    ring.position.y = 0.05;
    g.add(ring);

    return { group: g, portalRing: obHalo, flames };
  }

  const stoneMat = attachWorldCloudShadow(
    new THREE.MeshStandardMaterial({
      color: biome === 'frost' ? 0x64748b : biome === 'volcanic' ? 0x2c2624 : 0x57534e,
      roughness: 0.85,
      bumpMap: getStoneBumpTexture(),
      bumpScale: 0.05,
    }),
    0.85,
    maxAnisotropy
  );

  // Epic Sculpted Gothic Dungeon Portal (Stepped Plinth, Segmented Rune Pillars, Flaming Braziers, Swirling Multi-Ring Vortex)
  const portalColor = biome === 'volcanic' ? 0xf97316 : biome === 'swamp' ? 0x22c55e : biome === 'frost' ? 0x38bdf8 : 0xa855f7;
  const runeGlowMat = new THREE.MeshStandardMaterial({
    color: portalColor,
    emissive: portalColor,
    emissiveIntensity: 2.1,
    roughness: 0.2,
  });

  const step1 = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.28, 3.0), stoneMat);
  step1.position.y = 0.14;
  const step2 = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.24, 2.3), stoneMat);
  step2.position.y = 0.4;
  step1.castShadow = step2.castShadow = true;
  step1.receiveShadow = step2.receiveShadow = true;

  const colL = new THREE.Mesh(new THREE.BoxGeometry(0.85, 3.9, 0.95), stoneMat);
  colL.position.set(-1.7, 2.25, 0);
  const colR = colL.clone();
  colR.position.x = 1.7;

  // Engraved glowing rune tablets on front of pillars
  const runeL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.4, 0.08), runeGlowMat);
  runeL.position.set(-1.7, 2.2, 0.5);
  const runeR = runeL.clone();
  runeR.position.x = 1.7;

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.78, 1.18), stoneMat);
  lintel.position.set(0, 4.35, 0);
  const archCrown = new THREE.Mesh(new THREE.ConeGeometry(1.5, 1.15, 4), stoneMat);
  archCrown.position.set(0, 5.2, 0);
  archCrown.rotation.y = Math.PI / 4;
  colL.castShadow = colR.castShadow = lintel.castShadow = archCrown.castShadow = true;
  colL.receiveShadow = colR.receiveShadow = lintel.receiveShadow = archCrown.receiveShadow = true;

  // Twin Flaming Braziers flanking steps
  [-2.35, 2.35].forEach((bx) => {
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.18, 0.55, 8), stoneMat);
    bowl.position.set(bx, 0.55, 1.05);
    bowl.castShadow = bowl.receiveShadow = true;
    const fireMat = new THREE.MeshStandardMaterial({
      color: portalColor,
      emissive: portalColor,
      emissiveIntensity: 2.4,
      roughness: 0.2,
    });
    const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), fireMat);
    flame.position.set(bx, 1.05, 1.05);
    flames.push(flame);
    g.add(bowl, flame);
  });

  // Swirling Outer Rune Ring + Inner Magic Vortex
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.11, 8, 28), runeGlowMat);
  outerRing.position.set(0, 2.25, 0);

  const vortexMat = new THREE.MeshStandardMaterial({
    color: portalColor,
    emissive: portalColor,
    emissiveIntensity: 1.9,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
  });
  const vortex = new THREE.Mesh(new THREE.CircleGeometry(1.28, 24), vortexMat);
  vortex.position.set(0, 2.25, 0);

  const groundRing = new THREE.Mesh(
    new THREE.RingGeometry(2.5, 2.78, 32).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: portalColor, transparent: true, opacity: 0.75, depthWrite: false })
  );
  groundRing.position.y = 0.04;

  g.add(step1, step2, colL, colR, runeL, runeR, lintel, archCrown, outerRing, vortex, groundRing);
  return { group: g, portalRing: vortex, innerRing: outerRing, flames };
}

/**
 * Collectible Loot Drop Beacon with Rarity Pillar
 */
export function createLootDropMesh(
  rarity: Rarity,
  kind: 'weapon' | 'ring' | 'gold' | 'potion' | 'cosmetic'
): THREE.Group {
  const g = new THREE.Group();
  const colorHex =
    kind === 'gold'
      ? 0xfbbf24
      : new THREE.Color(RARITY_COLORS[rarity]).getHex();

  const orbMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: kind === 'gold' ? 1.4 : 1.9,
    roughness: kind === 'gold' ? 0.25 : 0.2,
    metalness: kind === 'gold' ? 0.85 : 0.5,
  });
  if (kind === 'gold') {
    const coinBottom = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 12), orbMat);
    coinBottom.position.y = 0.22;
    const coinTop = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 12), orbMat);
    coinTop.position.set(0.06, 0.34, 0.04);
    coinTop.rotation.z = 0.22;
    g.add(coinBottom, coinTop);
  } else {
    const orb = new THREE.Mesh(
      kind === 'ring'
        ? new THREE.TorusGeometry(0.2, 0.06, 8, 16)
        : kind === 'cosmetic'
        ? new THREE.DodecahedronGeometry(0.26, 0)
        : new THREE.OctahedronGeometry(0.24, 0),
      orbMat
    );
    orb.position.y = 0.45;
    g.add(orb);
  }

  if (kind !== 'gold') {
    const beamMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.25, 2.15, 10, 1, true), beamMat);
    beam.position.y = 1.05;
    g.add(beam);
  }
  return g;
}

export interface TreasureChestHandles {
  root: THREE.Group;
  lidPivot: THREE.Group;
  auraRing: THREE.Mesh;
  auraMat: THREE.MeshBasicMaterial;
  auraBeam: THREE.Mesh;
  beamMat: THREE.MeshBasicMaterial;
  gemMat: THREE.MeshStandardMaterial;
  interiorGlowMat: THREE.MeshStandardMaterial;
  chestLight: THREE.PointLight;
}

let cachedChestWoodTex: THREE.CanvasTexture | null = null;
function getChestWoodTexture(): THREE.CanvasTexture {
  if (cachedChestWoodTex) return cachedChestWoodTex;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#5c361c';
    ctx.fillRect(0, 0, 256, 256);
    const plankCount = 4;
    const plankH = 256 / plankCount;
    for (let i = 0; i < plankCount; i++) {
      const y = i * plankH;
      ctx.fillStyle = i % 2 === 0 ? '#693f22' : '#533018';
      ctx.fillRect(0, y + 2, 256, plankH - 4);
      // Wood grain streaks
      for (let g = 0; g < 18; g++) {
        const gy = y + 4 + ((g * 17 + i * 29) % (plankH - 8));
        ctx.fillStyle = g % 2 === 0 ? 'rgba(34, 17, 7, 0.28)' : 'rgba(145, 95, 52, 0.16)';
        ctx.fillRect(0, gy, 256, 2);
      }
      // Plank seam
      ctx.fillStyle = '#241207';
      ctx.fillRect(0, y, 256, 3);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedChestWoodTex = tex;
  return tex;
}

/**
 * Interactive 3D Medieval Treasure Chest for the Dungeon 1 Vault Room.
 * Front faces local +Z (rotate root.rotation.y = -Math.PI/2 to face West toward the vault door).
 */
export function createTreasureChestModel(): TreasureChestHandles {
  const root = new THREE.Group();

  const woodTex = getChestWoodTexture();
  const woodMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    color: 0xffffff,
    roughness: 0.72,
    metalness: 0.08,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({
    color: 0x2c180b,
    roughness: 0.84,
    metalness: 0.05,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x333a45,
    roughness: 0.36,
    metalness: 0.82,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xe2b44c,
    emissive: 0x452d06,
    emissiveIntensity: 0.25,
    roughness: 0.26,
    metalness: 0.88,
  });
  const gemMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x22c55e,
    emissiveIntensity: 1.5,
    roughness: 0.18,
    metalness: 0.25,
  });
  const interiorGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0x22c55e,
    emissiveIntensity: 0.85,
    roughness: 0.25,
    metalness: 0.72,
  });

  // Low stone plinth beneath the chest so it sits ceremonially in the vault room
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 0.12, 1.55),
    new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.9, metalness: 0.08 })
  );
  plinth.position.y = 0.06;
  plinth.receiveShadow = true;
  root.add(plinth);

  const chestBaseY = 0.12;
  const W = 1.56;
  const D = 1.02;
  const H = 0.64;

  // Main wooden chest body (hollowed appearance via thick walls + inner gold bed)
  const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(W, H - 0.12, D), woodMat);
  lowerBody.position.y = chestBaseY + (H - 0.12) * 0.5;
  lowerBody.castShadow = true;
  lowerBody.receiveShadow = true;
  root.add(lowerBody);

  // Upper wooden rim walls around the treasure interior
  const rimH = 0.14;
  const wallT = 0.1;
  const rimY = chestBaseY + H - rimH * 0.5;
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(W, rimH, wallT), woodMat);
  frontWall.position.set(0, rimY, D * 0.5 - wallT * 0.5);
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(W, rimH, wallT), woodMat);
  backWall.position.set(0, rimY, -D * 0.5 + wallT * 0.5);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, rimH, D - wallT * 2), woodMat);
  leftWall.position.set(-W * 0.5 + wallT * 0.5, rimY, 0);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, rimH, D - wallT * 2), woodMat);
  rightWall.position.set(W * 0.5 - wallT * 0.5, rimY, 0);
  root.add(frontWall, backWall, leftWall, rightWall);

  // Dark lining + gleaming gold coin & emerald bed inside chest
  const innerFloor = new THREE.Mesh(new THREE.BoxGeometry(W - 0.18, 0.06, D - 0.18), darkWoodMat);
  innerFloor.position.y = chestBaseY + H - 0.13;
  root.add(innerFloor);

  const coinMound = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52),
    interiorGlowMat
  );
  coinMound.scale.set(1.25, 0.34, 0.72);
  coinMound.position.set(0, chestBaseY + H - 0.11, 0);
  root.add(coinMound);

  // Scattered interior emerald & gold gems
  const crystalPositions: [number, number, number][] = [
    [-0.36, 0.04, 0.12],
    [0.02, 0.09, -0.04],
    [0.34, 0.05, 0.08],
    [-0.14, 0.07, -0.18],
    [0.2, 0.06, -0.14],
  ];
  for (let i = 0; i < crystalPositions.length; i++) {
    const [cx, cy, cz] = crystalPositions[i];
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(i === 1 ? 0.11 : 0.075, 0),
      i % 2 === 0 ? gemMat : brassMat
    );
    gem.position.set(cx, chestBaseY + H - 0.04 + cy, cz);
    gem.rotation.set(i * 0.7, i * 1.1, i * 0.4);
    root.add(gem);
  }

  // Forged iron vertical corner & center straps on the base
  const strapXs = [-W * 0.5 + 0.04, -0.34, 0.34, W * 0.5 - 0.04];
  for (const sx of strapXs) {
    const isCorner = Math.abs(sx) > 0.5;
    const strap = new THREE.Mesh(
      new THREE.BoxGeometry(isCorner ? 0.11 : 0.09, H + 0.02, D + 0.04),
      ironMat
    );
    strap.position.set(sx, chestBaseY + H * 0.5, 0);
    strap.castShadow = true;
    root.add(strap);
  }

  // Bottom horizontal iron trim & brass corner rivets
  const bottomTrim = new THREE.Mesh(new THREE.BoxGeometry(W + 0.05, 0.09, D + 0.05), ironMat);
  bottomTrim.position.y = chestBaseY + 0.045;
  root.add(bottomTrim);

  // Brass side carry rings
  for (const side of [-1, 1]) {
    const mount = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.14), ironMat);
    mount.position.set(side * (W * 0.5 + 0.02), chestBaseY + H * 0.55, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.024, 8, 14), brassMat);
    ring.position.set(side * (W * 0.5 + 0.06), chestBaseY + H * 0.46, 0);
    ring.rotation.y = Math.PI * 0.5;
    root.add(mount, ring);
  }

  // Front gilded brass lockplate & glowing emerald jewel
  const lockPlate = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.32, 0.08), brassMat);
  lockPlate.position.set(0, chestBaseY + H - 0.12, D * 0.5 + 0.03);
  const lockGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), gemMat);
  lockGem.position.set(0, chestBaseY + H - 0.12, D * 0.5 + 0.085);
  root.add(lockPlate, lockGem);

  // Hinged barrel-vaulted lid pivot at rear top edge
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, chestBaseY + H, -D * 0.5);
  root.add(lidPivot);

  // Vaulted half-cylinder lid oriented along X axis (theta 0..PI -> local +X -> rotated to +Y via rotation.z = PI/2)
  const lidRadius = D * 0.5;
  const lidBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(lidRadius, lidRadius, W, 14, 1, false, 0, Math.PI),
    woodMat
  );
  lidBarrel.rotation.z = Math.PI * 0.5;
  lidBarrel.scale.set(0.76, 1, 1);
  lidBarrel.position.set(0, 0, D * 0.5);
  lidBarrel.castShadow = true;
  lidPivot.add(lidBarrel);

  // Flat iron lip along bottom edge of lid
  const lidLip = new THREE.Mesh(new THREE.BoxGeometry(W + 0.03, 0.07, D + 0.03), ironMat);
  lidLip.position.set(0, 0.035, D * 0.5);
  lidPivot.add(lidLip);

  // Arched iron bands over the vaulted lid
  for (const sx of strapXs) {
    const archBand = new THREE.Mesh(
      new THREE.CylinderGeometry(lidRadius + 0.024, lidRadius + 0.024, 0.1, 14, 1, false, 0, Math.PI),
      ironMat
    );
    archBand.rotation.z = Math.PI * 0.5;
    archBand.scale.set(0.78, 1, 1);
    archBand.position.set(sx, 0, D * 0.5);
    lidPivot.add(archBand);
  }

  // Front brass clasp hanging from the lid lip
  const lidClasp = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.07), brassMat);
  lidClasp.position.set(0, 0.02, D + 0.03);
  lidPivot.add(lidClasp);

  // Subtle magical emerald-gold shimmer ring & beacon while unopened
  const auraMat = new THREE.MeshBasicMaterial({
    color: 0x22c55e,
    transparent: true,
    opacity: 0.45,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const auraRing = new THREE.Mesh(new THREE.RingGeometry(1.18, 1.42, 28), auraMat);
  auraRing.rotation.x = -Math.PI * 0.5;
  auraRing.position.y = 0.05;
  root.add(auraRing);

  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x4ade80,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const auraBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.82, 2.8, 16, 1, true), beamMat);
  auraBeam.position.y = 1.55;
  root.add(auraBeam);

  // Warm emerald-gold highlight point light so the chest pops cleanly in the dim vault room
  const chestLight = new THREE.PointLight(0x86efac, 2.2, 8.5, 1.7);
  chestLight.position.set(0, 1.45, 0.35);
  root.add(chestLight);

  return {
    root,
    lidPivot,
    auraRing,
    auraMat,
    auraBeam,
    beamMat,
    gemMat,
    interiorGlowMat,
    chestLight,
  };
}

const ELEMENT_HEX_PALETTE: Record<ElementType, { core: number; glow: number; metal: number }> = {
  physical: { core: 0x94a3b8, glow: 0xcbd5e1, metal: 0x64748b },
  arcane: { core: 0x38bdf8, glow: 0x7dd3fc, metal: 0x334155 },
  shadow: { core: 0x7c3aed, glow: 0xc084fc, metal: 0x1e1b2e },
  light: { core: 0xfde047, glow: 0xfef08a, metal: 0xd4af37 },
  poison: { core: 0x65a30d, glow: 0xa3e635, metal: 0x2e3b24 },
  ice: { core: 0x0ea5e9, glow: 0xbae6fd, metal: 0x64748b },
  fire: { core: 0xea580c, glow: 0xfb923c, metal: 0x292524 },
  water: { core: 0x0284c7, glow: 0x38bdf8, metal: 0x475569 },
  lightning: { core: 0xeab308, glow: 0xfef08a, metal: 0x334155 },
  earth: { core: 0xa16207, glow: 0xd97706, metal: 0x44403c },
  darkness: { core: 0x16161d, glow: 0xd4d4d8, metal: 0x2c2c35 },
};

export function createWeaponPreviewModel(weapon: WeaponItem): THREE.Group {
  const g = new THREE.Group();
  const pal = ELEMENT_HEX_PALETTE[weapon.element];
  const rarityHex = new THREE.Color(RARITY_COLORS[weapon.rarity]).getHex();

  const metalMat = new THREE.MeshStandardMaterial({
    color: weapon.id === 'wp_aether_calamity' ? 0xf59e0b : pal.metal,
    metalness: 0.72,
    roughness: 0.28,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: weapon.rarity === 'common' ? 0xb48a3e : rarityHex,
    metalness: 0.78,
    roughness: 0.24,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x4b3120,
    roughness: 0.82,
    metalness: 0.05,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: pal.glow,
    emissive: pal.core,
    emissiveIntensity: 1.55,
    roughness: 0.2,
    metalness: 0.15,
  });

  if (weapon.id === 'wp_shadow_kunai') {
    for (const side of [-1, 1] as const) {
      const dg = new THREE.Group();
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.28, 8), woodMat);
      grip.position.y = -0.35;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.016, 6, 12), trimMat);
      ring.position.y = -0.53;
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.07), trimMat);
      guard.position.y = -0.2;
      const blade = new THREE.Mesh(makeBladeGeometry(0.74, 0.14), metalMat);
      blade.position.y = 0.2;
      const rune = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.44, 0.08), glowMat);
      rune.position.y = 0.14;
      dg.add(grip, ring, guard, blade, rune);
      dg.position.set(side * 0.22, 0, side * 0.04);
      dg.rotation.z = side * -0.28;
      g.add(dg);
    }
    return g;
  }

  if (weapon.id === 'wp_rusted_colossus_club') {
    const club = createRustedColossusClubModel();
    club.scale.setScalar(0.56);
    club.position.set(0, -0.34, 0);
    g.add(club);
    g.rotation.z = -0.32;
    g.rotation.y = 0.35;
    return g;
  }

  if (weapon.id === 'wp_dawn_hammer') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.048, 1.38, 8), woodMat);
    shaft.position.y = -0.1;
    const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.07, 0), trimMat);
    pommel.position.y = -0.8;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.3, 0.32), metalMat);
    head.position.y = 0.56;
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 0.14), trimMat);
    band.position.y = 0.56;
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), glowMat);
    core.position.set(0, 0.56, 0.16);
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.26, 4), trimMat);
    spike.position.y = 0.82;
    g.add(shaft, pommel, head, band, core, spike);
    g.rotation.z = -0.26;
    return g;
  }

  if (weapon.id === 'wp_glacier_halberd') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 1.85, 8), woodMat);
    shaft.position.y = -0.15;
    const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.22, 8), trimMat);
    ferrule.position.y = 0.45;
    const axeBlade = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.06), metalMat);
    axeBlade.position.set(0.2, 0.58, 0);
    axeBlade.rotation.z = -0.15;
    const frostEdge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.5, 0.075), glowMat);
    frostEdge.position.set(0.38, 0.58, 0);
    frostEdge.rotation.z = -0.15;
    const spear = new THREE.Mesh(makeBladeGeometry(0.46, 0.14), glowMat);
    spear.position.y = 0.96;
    const backHook = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.26, 4), metalMat);
    backHook.rotation.z = Math.PI / 2;
    backHook.position.set(-0.16, 0.58, 0);
    g.add(shaft, ferrule, axeBlade, frostEdge, spear, backHook);
    g.rotation.z = -0.24;
    return g;
  }

  if (weapon.kind === 'magic') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.046, 1.56, 8), woodMat);
    shaft.position.y = -0.18;
    const gripBand = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.2, 8), trimMat);
    gripBand.position.y = -0.2;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.06, 0.16, 8), trimMat);
    collar.position.y = 0.62;
    g.add(shaft, gripBand, collar);

    if (weapon.id === 'wp_ember_brazier' || weapon.id === 'wp_cinder_codex') {
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.11, 0.22, 8), metalMat);
      bowl.position.y = 0.78;
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.028, 6, 16), trimMat);
      halo.position.y = 0.96;
      const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 0), glowMat);
      flame.scale.set(1, 1.35, 1);
      flame.position.y = 0.98;
      g.add(bowl, halo, flame);
    } else if (weapon.id === 'wp_frost_obelisk') {
      for (const ang of [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3]) {
        const prong = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.42, 4), trimMat);
        prong.position.set(Math.cos(ang) * 0.14, 0.84, Math.sin(ang) * 0.14);
        prong.rotation.z = -Math.cos(ang) * 0.25;
        prong.rotation.x = Math.sin(ang) * 0.25;
        g.add(prong);
      }
      const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), glowMat);
      shard.scale.set(0.85, 1.5, 0.85);
      shard.position.y = 0.92;
      g.add(shard);
    } else {
      const cradle = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.032, 7, 16), trimMat);
      cradle.position.y = 0.88;
      const orb = new THREE.Mesh(
        weapon.id === 'wp_marsh_focus' ? new THREE.DodecahedronGeometry(0.15, 0) : new THREE.OctahedronGeometry(0.16, 0),
        glowMat
      );
      orb.position.y = 0.88;
      g.add(cradle, orb);
    }
    g.rotation.z = -0.24;
    return g;
  }

  if (weapon.id === 'wp_iron_greatsword') {
    const knightSword = createKnightStraightSwordModel();
    knightSword.rotation.x = -Math.PI / 2;
    knightSword.scale.setScalar(0.88);
    knightSword.position.y = -0.68;
    g.add(knightSword);
    g.rotation.z = -0.34;
    g.rotation.y = 0.24;
    return g;
  }

  const commonSword = createCommonStraightSwordModel(weapon.id);
  if (commonSword) {
    commonSword.rotation.x = -Math.PI / 2;
    const scale = weapon.id === 'wp_longsword_common' ? 0.78 : weapon.id === 'wp_rusty_sword' ? 0.96 : 0.86;
    commonSword.scale.setScalar(scale);
    commonSword.position.y = weapon.id === 'wp_longsword_common' ? -0.74 : -0.62;
    g.add(commonSword);
    g.rotation.z = -0.34;
    g.rotation.y = 0.24;
    return g;
  }

  const commonSpear = createCommonSpearModel(weapon.id);
  if (commonSpear) {
    commonSpear.rotation.x = -Math.PI / 2;
    commonSpear.scale.setScalar(0.68);
    commonSpear.position.y = -0.22;
    g.add(commonSpear);
    g.rotation.z = -0.34;
    g.rotation.y = 0.24;
    return g;
  }

  const uncommonSpear = createUncommonSpearModel(weapon.id);
  if (uncommonSpear) {
    uncommonSpear.rotation.x = -Math.PI / 2;
    uncommonSpear.scale.setScalar(weapon.id === 'wp_partisan' ? 0.64 : 0.67);
    uncommonSpear.position.y = weapon.id === 'wp_partisan' ? -0.24 : -0.2;
    g.add(uncommonSpear);
    g.rotation.z = -0.34;
    g.rotation.y = 0.24;
    return g;
  }

  const rareSpear = createRareSpearModel(weapon.id);
  if (rareSpear) {
    rareSpear.rotation.x = -Math.PI / 2;
    const scale =
      weapon.id === 'wp_gargoyle_spear'
        ? 0.6
        : weapon.id === 'wp_inquisitor_candlestick'
        ? 0.62
        : 0.66;
    rareSpear.scale.setScalar(scale);
    rareSpear.position.y = weapon.id === 'wp_twinblade_spear' ? -0.02 : -0.22;
    g.add(rareSpear);
    g.rotation.z = -0.34;
    g.rotation.y = 0.24;
    return g;
  }

  const commonAxe = createCommonAxeModel(weapon.id);
  if (commonAxe) {
    commonAxe.rotation.x = -Math.PI / 2;
    const scale =
      weapon.id === 'wp_hand_axe' || weapon.id === 'wp_forked_hatchet'
        ? 1.05
        : weapon.id === 'wp_battle_axe'
        ? 0.9
        : 0.94;
    commonAxe.scale.setScalar(scale);
    commonAxe.position.y = weapon.id === 'wp_hand_axe' ? -0.32 : -0.44;
    g.add(commonAxe);
    g.rotation.z = -0.34;
    g.rotation.y = 0.22;
    return g;
  }

  const uncommonAxe = createUncommonAxeModel(weapon.id);
  if (uncommonAxe) {
    uncommonAxe.rotation.x = -Math.PI / 2;
    const scale =
      weapon.id === 'wp_long_metal_axe'
        ? 0.72
        : weapon.id === 'wp_sacred_axe'
        ? 0.8
        : weapon.id === 'wp_double_bladed_axe'
        ? 0.82
        : 0.88;
    uncommonAxe.scale.setScalar(scale);
    uncommonAxe.position.y = weapon.id === 'wp_long_metal_axe' ? -0.36 : -0.44;
    g.add(uncommonAxe);
    g.rotation.z = -0.34;
    g.rotation.y = 0.22;
    return g;
  }

  const rareAxe = createRareAxeModel(weapon.id);
  if (rareAxe) {
    rareAxe.rotation.x = -Math.PI / 2;
    const scale =
      weapon.id === 'wp_royal_axe'
        ? 0.78
        : weapon.id === 'wp_great_mace' || weapon.id === 'wp_morning_star'
        ? 0.82
        : 0.84;
    rareAxe.scale.setScalar(scale);
    rareAxe.position.y = -0.44;
    g.add(rareAxe);
    g.rotation.z = -0.34;
    g.rotation.y = 0.22;
    return g;
  }

  const uncommonSword = createUncommonSwordModel(weapon.id);
  if (uncommonSword) {
    uncommonSword.rotation.x = -Math.PI / 2;
    const scale =
      weapon.id === 'wp_royal_rapier'
        ? 0.76
        : weapon.id === 'wp_the_hook'
        ? 0.78
        : weapon.id === 'wp_scimitar'
        ? 0.8
        : 0.84;
    uncommonSword.scale.setScalar(scale);
    uncommonSword.position.y =
      weapon.id === 'wp_royal_rapier' ? -0.58 : weapon.id === 'wp_the_hook' ? -0.66 : -0.64;
    if (weapon.id === 'wp_the_hook') {
      uncommonSword.position.x = 0.14;
    }
    g.add(uncommonSword);
    g.rotation.z = -0.32;
    g.rotation.y = 0.22;
    return g;
  }

  const commonDagger = createCommonDaggerModel(weapon.id);
  if (commonDagger) {
    commonDagger.rotation.x = -Math.PI / 2;
    const scale =
      weapon.id === 'wp_ivory_dagger'
        ? 1.48
        : weapon.id === 'wp_butcher_knife'
        ? 1.42
        : 1.52;
    commonDagger.scale.setScalar(scale);
    commonDagger.position.y = weapon.id === 'wp_ivory_dagger' ? -0.3 : -0.36;
    if (weapon.id === 'wp_old_iron_dagger' || weapon.id === 'wp_butcher_knife' || weapon.id === 'wp_ivory_dagger') {
      commonDagger.rotation.y = Math.PI / 2;
    }
    g.add(commonDagger);
    g.rotation.z = -0.34;
    g.rotation.y = 0.24;
    return g;
  }

  const uncommonDagger = createUncommonDaggerModel(weapon.id);
  if (uncommonDagger) {
    uncommonDagger.rotation.x = -Math.PI / 2;
    uncommonDagger.rotation.y = Math.PI / 2;
    uncommonDagger.scale.setScalar(weapon.id === 'wp_curved_dagger' ? 1.46 : 1.5);
    uncommonDagger.position.y = -0.32;
    g.add(uncommonDagger);
    g.rotation.z = -0.34;
    g.rotation.y = 0.24;
    return g;
  }

  const rareDagger = createRareDaggerModel(weapon.id);
  if (rareDagger) {
    rareDagger.rotation.x = -Math.PI / 2;
    rareDagger.rotation.y = Math.PI / 2;
    rareDagger.scale.setScalar(weapon.id === 'wp_umbral_dagger' ? 1.44 : 1.5);
    rareDagger.position.y = -0.32;
    g.add(rareDagger);
    g.rotation.z = -0.34;
    g.rotation.y = 0.24;
    return g;
  }

  const commonStaff = createCommonStaffModel(weapon.id);
  if (commonStaff) {
    commonStaff.rotation.x = -Math.PI / 2;
    commonStaff.scale.setScalar(0.84);
    commonStaff.position.y = -0.36;
    g.add(commonStaff);
    g.rotation.z = -0.32;
    g.rotation.y = 0.22;
    return g;
  }

  const uncommonStaff = createUncommonStaffModel(weapon.id);
  if (uncommonStaff) {
    uncommonStaff.rotation.x = -Math.PI / 2;
    uncommonStaff.scale.setScalar(0.84);
    uncommonStaff.position.y = -0.36;
    g.add(uncommonStaff);
    g.rotation.z = -0.32;
    g.rotation.y = 0.22;
    return g;
  }

  const rareSword = createRareSwordModel(weapon.id);
  if (rareSword) {
    rareSword.rotation.x = -Math.PI / 2;
    const scale =
      weapon.id === 'wp_zweihander'
        ? 0.64
        : weapon.id === 'wp_frozen_rapier'
        ? 0.74
        : weapon.id === 'wp_katana'
        ? 0.76
        : 0.78;
    rareSword.scale.setScalar(scale);
    rareSword.position.y = weapon.id === 'wp_zweihander' ? -0.46 : -0.58;
    if (weapon.id === 'wp_eel_tooth_sword') {
      rareSword.position.x = -0.1;
    }
    g.add(rareSword);
    g.rotation.z = -0.32;
    g.rotation.y = 0.22;
    return g;
  }

  // Greatswords / Melee Blades (`wp_obsidian_reaver`, `wp_aether_calamity`)
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.046, 0.36, 8), woodMat);
  grip.position.y = -0.68;
  const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), glowMat);
  pommel.position.y = -0.9;
  const guardW =
    weapon.id === 'wp_aether_calamity'
      ? 0.62
      : weapon.meleeCategory === 'greatsword'
      ? 0.54
      : 0.44;
  const guard = new THREE.Mesh(new THREE.BoxGeometry(guardW, 0.08, 0.11), trimMat);
  guard.position.y = -0.47;

  const bladeLen =
    weapon.id === 'wp_aether_calamity' || weapon.id === 'wp_obsidian_reaver' || weapon.meleeCategory === 'greatsword'
      ? 1.45
      : 1.24;
  const blade = new THREE.Mesh(makeBladeGeometry(bladeLen, 0.24), metalMat);
  blade.position.y = -0.44 + bladeLen * 0.5;

  const fuller = new THREE.Mesh(new THREE.BoxGeometry(0.055, bladeLen * 0.72, 0.075), glowMat);
  fuller.position.y = -0.44 + bladeLen * 0.44;
  g.add(grip, pommel, guard, blade, fuller);

  if (weapon.id === 'wp_aether_calamity') {
    const sunHalo = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 6, 16), glowMat);
    sunHalo.position.y = -0.42;
    g.add(sunHalo);
  } else if (weapon.id === 'wp_obsidian_reaver') {
    for (let t = 0; t < 3; t++) {
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 4), glowMat);
      tooth.rotation.z = -Math.PI / 2;
      tooth.position.set(0.13, -0.05 + t * 0.3, 0);
      g.add(tooth);
    }
  }

  g.rotation.z = -0.3;
  return g;
}

export function createConsumablePreviewModel(id: ConsumableType): THREE.Group {
  const g = new THREE.Group();
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    roughness: 0.18,
    metalness: 0.12,
    transparent: true,
    opacity: 0.55,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xd4a035, metalness: 0.8, roughness: 0.25 });
  const corkMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.88 });

  if (id === 'arcane_bomb') {
    const shellMat = new THREE.MeshStandardMaterial({ color: 0x262936, metalness: 0.65, roughness: 0.35 });
    const runeMat = new THREE.MeshStandardMaterial({
      color: 0xc084fc,
      emissive: 0x9333ea,
      emissiveIntensity: 1.8,
      roughness: 0.2,
    });
    const sparkMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf97316,
      emissiveIntensity: 2.2,
      roughness: 0.2,
    });
    const sphere = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), shellMat);
    const bandA = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.038, 6, 20), runeMat);
    const bandB = bandA.clone();
    bandB.rotation.y = Math.PI / 2;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.12, 8), trimMat);
    cap.position.y = 0.42;
    const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.22, 6), corkMat);
    wick.position.set(0.05, 0.56, 0);
    wick.rotation.z = -0.35;
    const spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), sparkMat);
    spark.position.set(0.12, 0.68, 0);
    g.add(sphere, bandA, bandB, cap, wick, spark);
    return g;
  }

  const liquidHex = id === 'hp_potion' ? 0xef4444 : id === 'mp_potion' ? 0x3b82f6 : 0xeab308;
  const liquidMat = new THREE.MeshStandardMaterial({
    color: liquidHex,
    emissive: liquidHex,
    emissiveIntensity: 1.15,
    roughness: 0.2,
  });

  const pts = [
    new THREE.Vector2(0.01, -0.45),
    new THREE.Vector2(0.32, -0.45),
    new THREE.Vector2(0.42, -0.18),
    new THREE.Vector2(0.36, 0.08),
    new THREE.Vector2(0.14, 0.26),
    new THREE.Vector2(0.14, 0.45),
    new THREE.Vector2(0.19, 0.49),
    new THREE.Vector2(0.13, 0.52),
  ];
  const flask = new THREE.Mesh(new THREE.LatheGeometry(pts, 14), glassMat);
  const liquid = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), liquidMat);
  liquid.scale.set(1, 0.82, 1);
  liquid.position.y = -0.16;
  const neckBand = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.028, 6, 14), trimMat);
  neckBand.rotation.x = Math.PI / 2;
  neckBand.position.y = 0.34;
  const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.18, 9), corkMat);
  cork.position.y = 0.56;
  const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), liquidMat);
  crest.position.set(0, -0.12, 0.38);
  g.add(flask, liquid, neckBand, cork, crest);

  if (id === 'antidote') {
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.022, 6, 18), trimMat);
    halo.rotation.x = 0.4;
    g.add(halo);
  }
  return g;
}

export function createRingPreviewModel(ring: RingItem): THREE.Group {
  const g = new THREE.Group();
  const effectPal: Record<RingItem['effect'], { gem: number; band: number }> = {
    mana_regen: { gem: 0x38bdf8, band: 0x94a3b8 },
    move_speed: { gem: 0x22c55e, band: 0xb4c6d4 },
    lifesteal: { gem: 0xef4444, band: 0x475569 },
    damage_reduction: { gem: 0x60a5fa, band: 0x9ca3af },
    crit_chance: { gem: 0xf97316, band: 0xd97706 },
    max_hp: { gem: 0xfbbf24, band: 0xeab308 },
  };
  const pal = effectPal[ring.effect];
  const bandMat = new THREE.MeshStandardMaterial({
    color: pal.band,
    metalness: 0.82,
    roughness: 0.22,
  });
  const gemMat = new THREE.MeshStandardMaterial({
    color: pal.gem,
    emissive: pal.gem,
    emissiveIntensity: 1.4,
    roughness: 0.16,
    metalness: 0.2,
  });

  const band = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.09, 10, 24), bandMat);
  band.rotation.x = Math.PI * 0.22;
  const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.12, 6), bandMat);
  bezel.position.set(0, 0.42, -0.14);
  bezel.rotation.x = -0.35;
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.19, 0), gemMat);
  gem.position.set(0, 0.5, -0.17);
  gem.scale.set(1.15, 0.9, 1.15);
  const sideGemL = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), gemMat);
  sideGemL.position.set(-0.28, 0.36, -0.1);
  const sideGemR = sideGemL.clone();
  sideGemR.position.x = 0.28;
  g.add(band, bezel, gem, sideGemL, sideGemR);
  return g;
}

export function createCosmeticPreviewModel(item: CosmeticItem): THREE.Group {
  const g = new THREE.Group();
  const standMat = new THREE.MeshStandardMaterial({ color: 0x262c3b, roughness: 0.72, metalness: 0.25 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.1, 12), standMat);
  base.position.y = -0.52;
  g.add(base);

  // Build hero rig briefly to harvest authentic cosmetic anchor meshes on the preview stand
  const dummy = createHeroModel('warrior', false);
  const equipMap: Record<CosmeticSlot, CosmeticItem | null> = {
    head: item.slot === 'head' ? item : null,
    cloak: item.slot === 'cloak' ? item : null,
    shoulders: item.slot === 'shoulders' ? item : null,
  };
  applyCosmeticMeshes(dummy, equipMap);

  const bustHead = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), standMat);
  const bustTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.56, 10), standMat);

  if (item.slot === 'head' && dummy.cosmeticAnchors) {
    bustTorso.position.y = -0.22;
    bustHead.position.y = 0.16;
    const holder = dummy.cosmeticAnchors.headSocket;
    holder.position.y = 0.0;
    g.add(bustTorso, bustHead, holder);
  } else if (item.slot === 'cloak' && dummy.cosmeticAnchors) {
    bustTorso.position.y = -0.12;
    const holder = dummy.cosmeticAnchors.cloakSocket;
    holder.position.set(0, 0.36, 0.08);
    g.add(bustTorso, holder);
  } else if (item.slot === 'shoulders' && dummy.cosmeticAnchors) {
    bustTorso.position.y = -0.16;
    const sL = dummy.cosmeticAnchors.shoulderLSocket;
    const sR = dummy.cosmeticAnchors.shoulderRSocket;
    sL.position.set(-0.34, 0.08, 0);
    sR.position.set(0.34, 0.08, 0);
    g.add(bustTorso, sL, sR);
  }

  dummy.root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const m = obj as THREE.Mesh;
      m.geometry?.dispose();
      if (Array.isArray(m.material)) {
        m.material.forEach((mat) => mat.dispose());
      } else {
        m.material?.dispose();
      }
    }
  });
  return g;
}

/**
 * Swaps the hero's 3D held weapon visual when equipping custom weapons
 * (such as the 5 Common Straight Swords or Malgor's greatclub), or restores the class default.
 * When `hideInHand` is true (e.g. Rusty Sword thrown/embedded in an enemy), the hand appears empty.
 */
export function applyHeroEquippedWeaponVisual(
  rig: RigHandles,
  weapon: WeaponItem,
  hideInHand = false
): void {
  const defaultGroup = rig.weaponPivot.getObjectByName('defaultClassWeapon');
  const existingSpecial = rig.weaponPivot.getObjectByName('specialEquippedWeapon');
  if (existingSpecial) {
    rig.weaponPivot.remove(existingSpecial);
  }

  if (hideInHand) {
    if (defaultGroup) defaultGroup.visible = false;
    return;
  }

  if (weapon.id === 'wp_rusted_colossus_club') {
    if (defaultGroup) defaultGroup.visible = false;
    const holder = new THREE.Group();
    holder.name = 'specialEquippedWeapon';
    const club = createRustedColossusClubModel();
    // Orient shaft along +Z (matching hero weaponPivot forward strike axis) at imposing oversized scale
    club.rotation.x = Math.PI * 0.5;
    club.scale.setScalar(0.64);
    club.position.set(0, 0, 0.36);
    holder.add(club);
    rig.weaponPivot.add(holder);
    return;
  }

  const commonSword = createCommonStraightSwordModel(weapon.id);
  if (commonSword) {
    if (defaultGroup) defaultGroup.visible = false;
    const holder = new THREE.Group();
    holder.name = 'specialEquippedWeapon';
    holder.add(commonSword);
    rig.weaponPivot.add(holder);
    return;
  }

  const commonSpear = createCommonSpearModel(weapon.id);
  if (commonSpear) {
    if (defaultGroup) defaultGroup.visible = false;
    const holder = new THREE.Group();
    holder.name = 'specialEquippedWeapon';
    holder.add(commonSpear);
    rig.weaponPivot.add(holder);
    return;
  }

  const uncommonSpear = createUncommonSpearModel(weapon.id);
  if (uncommonSpear) {
    if (defaultGroup) defaultGroup.visible = false;
    const holder = new THREE.Group();
    holder.name = 'specialEquippedWeapon';
    holder.add(uncommonSpear);
    rig.weaponPivot.add(holder);
    return;
  }

  const rareSpear = createRareSpearModel(weapon.id);
  if (rareSpear) {
    if (defaultGroup) defaultGroup.visible = false;
    const holder = new THREE.Group();
    holder.name = 'specialEquippedWeapon';
    holder.add(rareSpear);
    rig.weaponPivot.add(holder);
    return;
  }

  const commonAxe = createCommonAxeModel(weapon.id);
  if (commonAxe) {
    if (defaultGroup) defaultGroup.visible = false;
    const holder = new THREE.Group();
    holder.name = 'specialEquippedWeapon';
    holder.add(commonAxe);
    rig.weaponPivot.add(holder);
    return;
  }

  const uncommonAxe = createUncommonAxeModel(weapon.id);
  if (uncommonAxe) {
    if (defaultGroup) defaultGroup.visible = false;
    const holder = new THREE.Group();
    holder.name = 'specialEquippedWeapon';
    holder.add(uncommonAxe);
    rig.weaponPivot.add(holder);
    return;
  }

  const rareAxe = createRareAxeModel(weapon.id);
  if (rareAxe) {
    if (defaultGroup) defaultGroup.visible = false;
    const holder = new THREE.Group();
    holder.name = 'specialEquippedWeapon';
    holder.add(rareAxe);
    rig.weaponPivot.add(holder);
    return;
  }

  const uncommonSword = createUncommonSwordModel(weapon.id);
  if (uncommonSword) {
    if (defaultGroup) defaultGroup.visible = false;
    const holder = new THREE.Group();
    holder.name = 'specialEquippedWeapon';
    holder.add(uncommonSword);
    rig.weaponPivot.add(holder);
    return;
  }

  const commonDagger = createCommonDaggerModel(weapon.id);
  if (commonDagger) {
    if (defaultGroup) defaultGroup.visible = false;
    const holder = new THREE.Group();
    holder.name = 'specialEquippedWeapon';
    holder.add(commonDagger);
    rig.weaponPivot.add(holder);
    return;
  }

  const uncommonDagger = createUncommonDaggerModel(weapon.id);
  if (uncommonDagger) {
    if (defaultGroup) defaultGroup.visible = false;
    const holder = new THREE.Group();
    holder.name = 'specialEquippedWeapon';
    holder.add(uncommonDagger);
    rig.weaponPivot.add(holder);
    return;
  }

  const rareDagger = createRareDaggerModel(weapon.id);
  if (rareDagger) {
    if (defaultGroup) defaultGroup.visible = false;
    const holder = new THREE.Group();
    holder.name = 'specialEquippedWeapon';
    holder.add(rareDagger);
    rig.weaponPivot.add(holder);
    return;
  }

  const commonStaff = createCommonStaffModel(weapon.id);
  if (commonStaff) {
    if (defaultGroup) defaultGroup.visible = false;
    const holder = new THREE.Group();
    holder.name = 'specialEquippedWeapon';
    holder.add(commonStaff);
    rig.weaponPivot.add(holder);
    return;
  }

  const uncommonStaff = createUncommonStaffModel(weapon.id);
  if (uncommonStaff) {
    if (defaultGroup) defaultGroup.visible = false;
    const holder = new THREE.Group();
    holder.name = 'specialEquippedWeapon';
    holder.add(uncommonStaff);
    rig.weaponPivot.add(holder);
    return;
  }

  const rareSword = createRareSwordModel(weapon.id);
  if (rareSword) {
    if (defaultGroup) defaultGroup.visible = false;
    const holder = new THREE.Group();
    holder.name = 'specialEquippedWeapon';
    holder.add(rareSword);
    rig.weaponPivot.add(holder);
    return;
  }

  if (defaultGroup) defaultGroup.visible = true;
}

export function createBacklogModel(
  kind: 'weapon' | 'consumable' | 'ring' | 'cosmetic' | 'enemy',
  id: string
): THREE.Group {
  if (kind === 'weapon') {
    const w = WEAPONS_CATALOG.find((x) => x.id === id) || WEAPONS_CATALOG[0];
    return createWeaponPreviewModel(w);
  }
  if (kind === 'consumable') {
    return createConsumablePreviewModel(id as ConsumableType);
  }
  if (kind === 'ring') {
    const r = RINGS_CATALOG.find((x) => x.id === id) || RINGS_CATALOG[0];
    return createRingPreviewModel(r);
  }
  if (kind === 'cosmetic') {
    const c = COSMETICS_CATALOG.find((x) => x.id === id) || COSMETICS_CATALOG[0];
    return createCosmeticPreviewModel(c);
  }
  const rig = createEnemyModel(id as EnemyArchetype, false);
  // Remove ground contact shadow disc & hidden state helpers from floating 3D catalog preview
  if (rig.contactShadow) {
    rig.root.remove(rig.contactShadow);
  }
  if (rig.stunStarsGroup) {
    rig.root.remove(rig.stunStarsGroup);
  }
  if (rig.groundWeaponGroup) {
    rig.root.remove(rig.groundWeaponGroup);
  }
  if (rig.jarRig) {
    rig.root.remove(rig.jarRig.hpBarGroup);
  }
  return rig.root;
}

