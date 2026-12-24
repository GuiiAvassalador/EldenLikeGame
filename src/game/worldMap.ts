import { BiomeId } from './types';
import {
  SOUTH_VILLAGE_CROSSROADS,
  SOUTH_VILLAGE_PLAZA,
  SOUTH_VILLAGE_ROADS,
  getSouthVillageFlattenWeight,
} from './southVillageData';
import {
  getSouthHarborSurfaceAt,
  isInSouthHarborBasinLock,
  isPointInSouthHarborWalkable,
} from './southHarborData';

export const WORLD_HALF_X = 210;
export const WORLD_HALF_Z = 340;
export const WORLD_HALF_SIZE = 340;

export const DUNGEON_ORIGIN_X = 1200;
export const DUNGEON_ORIGIN_Z = 0;
export const DUNGEON_HALF_SIZE = 18;
export const DUNGEON_THRESHOLD_X = 900;

export const SPAWN_X = -68;
export const SPAWN_Z = 48;

export const PRAIA_DISTANTE_TP = { x: -134, z: 262 } as const;

export const WATER_LEVEL = -1.15;

export type WorldRegionId =
  | 'ocean'
  | 'frost'
  | 'steppes'
  | 'swamp_forest'
  | 'abyss_island'
  | 'canyon'
  | 'volcanic'
  | 'blossom_plains'
  | 'archipelago'
  | 'desert_ruins'
  | 'south_plains'
  | 'sw_highlands'
  | 'atoll';

export interface BridgeDef {
  id: string;
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  width: number;
  style: 'stone' | 'wood' | 'obsidian';
}

export interface RoadSegment {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  width: number;
}

/**
 * Bridges connecting islands, straits, and the Abyssal Crater Island across real ocean channels.
 * Every bridge starts and ends firmly on walkable shore ground and spans open water in between.
 */
export const BRIDGES: BridgeDef[] = [
  // Abyssal Crater Island bridges (Upper-Center dark bay)
  { id: 'br_abyss_west', x1: -105, z1: -148, x2: -47, z2: -148, width: 8.5, style: 'obsidian' },
  { id: 'br_abyss_east', x1: 3, z1: -148, x2: 50, z2: -148, width: 8.5, style: 'obsidian' },
  { id: 'br_abyss_south', x1: -24, z1: -124, x2: -24, z2: -55, width: 8.5, style: 'obsidian' },
  // Central Blossom Plains -> Central Archipelago -> Canyon/Volcanic
  { id: 'br_arch_1', x1: -34, z1: 38, x2: -1, z2: 36, width: 8.5, style: 'wood' },
  { id: 'br_arch_2', x1: 26, z1: 26, x2: 60, z2: 2, width: 8.5, style: 'stone' },
  // Central Archipelago -> SE Desert Ruins Peninsula
  { id: 'br_arch_se', x1: 31, z1: 69, x2: 49, z2: 99, width: 8.5, style: 'stone' },
  // Southern Peninsula -> SW Highlands Island
  { id: 'br_sw_island', x1: -84, z1: 258, x2: -108, z2: 261, width: 8.5, style: 'wood' },
  // SE Desert Ruins -> Crescent Atoll Island
  { id: 'br_atoll', x1: 115, z1: 205, x2: 137, z2: 236, width: 7.5, style: 'wood' },
];

export const ROADS: RoadSegment[] = [
  // Spawn hub outward across Blossom Plains
  { x1: -68, z1: 48, x2: -112, z2: 14, width: 6.5 },
  { x1: -68, z1: 48, x2: -34, z2: 38, width: 6.5 },
  { x1: -68, z1: 48, x2: -96, z2: 106, width: 6.5 },
  { x1: -68, z1: 48, x2: -48, z2: 168, width: 6.5 },
  { x1: -48, z1: 168, x2: -44, z2: 180, width: 6.8 },
  // NW Swamp Forest trails (natural land pass at -115, -4)
  { x1: -112, z1: 14, x2: -116, z2: -22, width: 6.5 },
  { x1: -116, z1: -22, x2: -138, z2: -96, width: 6.0 },
  { x1: -138, z1: -96, x2: -105, z2: -148, width: 6.0 },
  { x1: -138, z1: -96, x2: -132, z2: -186, width: 6.0 },
  // Northern Frost & NE Steppes trails
  { x1: -132, z1: -186, x2: -90, z2: -238, width: 6.5 },
  { x1: -90, z1: -238, x2: 38, z2: -232, width: 6.5 },
  { x1: 38, z1: -232, x2: 118, z2: -216, width: 6.0 },
  { x1: 38, z1: -232, x2: 52, z2: -148, width: 6.0 },
  // Canyon -> Volcanic -> Steppes
  { x1: 50, z1: -148, x2: 112, z2: -158, width: 6.0 },
  { x1: 60, z1: 2, x2: 52, z2: -64, width: 6.5 },
  { x1: 52, z1: -64, x2: 128, z2: -62, width: 6.5 },
  { x1: 128, z1: -62, x2: 112, z2: -158, width: 6.0 },
  // South Peninsula Village (Rare Blue Zone) organic branching streets + SE Ruins connectors
  ...SOUTH_VILLAGE_ROADS,
  { x1: -108, z1: 261, x2: -142, z2: 264, width: 6.0 },
  { x1: 49, z1: 99, x2: 110, z2: 156, width: 6.0 },
  { x1: 68, z1: 184, x2: 110, z2: 156, width: 6.0 },
  { x1: 110, z1: 156, x2: 115, z2: 205, width: 6.0 },
];

interface LandBlob {
  cx: number;
  cz: number;
  rx: number;
  rz: number;
  rot?: number;
  weight?: number;
  regionHint?: WorldRegionId;
}

/**
 * Continent blobs modeled faithfully after the user's portrait map sketch:
 * X in [-210, +210], Z in [-340, +340]
 */
const LAND_BLOBS: LandBlob[] = [
  // 1. Northern Frost Mountains & Glacier Shelf
  { cx: -118, cz: -272, rx: 68, rz: 44, rot: -0.15, regionHint: 'frost' },
  { cx: -20, cz: -278, rx: 86, rz: 48, rot: 0.05, regionHint: 'frost' },
  { cx: 56, cz: -260, rx: 56, rz: 44, rot: 0.2, regionHint: 'frost' },
  { cx: -135, cz: -222, rx: 46, rz: 36, rot: 0.25, regionHint: 'frost' },

  // 2. North-East Highland Steppes & Dry Plateau
  { cx: 108, cz: -246, rx: 56, rz: 48, rot: -0.25, regionHint: 'steppes' },
  { cx: 148, cz: -196, rx: 46, rz: 44, rot: 0.15, regionHint: 'steppes' },
  { cx: 66, cz: -180, rx: 46, rz: 48, rot: -0.1, regionHint: 'steppes' },

  // 3. North-West Dark Forest & Emerald Swamp
  { cx: -144, cz: -158, rx: 52, rz: 52, rot: 0.2, regionHint: 'swamp_forest' },
  { cx: -136, cz: -92, rx: 56, rz: 58, rot: -0.12, regionHint: 'swamp_forest' },
  { cx: -148, cz: -38, rx: 42, rz: 38, rot: 0.1, regionHint: 'swamp_forest' },
  { cx: -116, cz: -22, rx: 28, rz: 24, rot: 0, regionHint: 'swamp_forest' },

  // 4. Upper-Center Dark Abyssal Flame Island (Inside the dark bay!)
  { cx: -24, cz: -148, rx: 32, rz: 32, rot: 0, weight: 1.15, regionHint: 'abyss_island' },

  // 5. Mid-East Burnt-Orange Volcanic Wastes
  { cx: 132, cz: -94, rx: 58, rz: 56, rot: -0.2, regionHint: 'volcanic' },
  { cx: 146, cz: -28, rx: 52, rz: 54, rot: 0.18, regionHint: 'volcanic' },
  { cx: 106, cz: -16, rx: 42, rz: 42, rot: 0, regionHint: 'volcanic' },

  // 6. Central-East Sunken Canyon Crater Basin
  { cx: 52, cz: -60, rx: 46, rz: 52, rot: 0.08, regionHint: 'canyon' },
  { cx: 66, cz: -4, rx: 32, rz: 26, rot: -0.2, regionHint: 'canyon' },

  // 7. Central-West Huge Golden Blossom Plains (Main Heartland & Spawn)
  { cx: -84, cz: 26, rx: 64, rz: 52, rot: -0.25, regionHint: 'blossom_plains' },
  { cx: -48, cz: -32, rx: 48, rz: 48, rot: 0.15, regionHint: 'blossom_plains' },
  { cx: -124, cz: 78, rx: 58, rz: 48, rot: 0.2, regionHint: 'blossom_plains' },
  { cx: -70, cz: 94, rx: 64, rz: 58, rot: -0.18, regionHint: 'blossom_plains' },
  { cx: -16, cz: 98, rx: 26, rz: 25, rot: 0.35, regionHint: 'blossom_plains' },
  { cx: -102, cz: 148, rx: 48, rz: 42, rot: 0.25, regionHint: 'blossom_plains' },
  { cx: -46, cz: 164, rx: 44, rz: 42, rot: -0.1, regionHint: 'blossom_plains' },

  // 8. Central Sea Archipelago Islands (Stepping-stone Islands!)
  { cx: 16, cz: 36, rx: 24, rz: 22, rot: 0.2, regionHint: 'archipelago' },
  { cx: 24, cz: 62, rx: 22, rz: 20, rot: -0.3, regionHint: 'archipelago' },

  // 9. South-East Sandy Desert Ruins Peninsula
  { cx: 74, cz: 118, rx: 48, rz: 44, rot: -0.35, regionHint: 'desert_ruins' },
  { cx: 128, cz: 108, rx: 44, rz: 40, rot: 0.2, regionHint: 'desert_ruins' },
  { cx: 112, cz: 164, rx: 56, rz: 48, rot: -0.25, regionHint: 'desert_ruins' },
  { cx: 68, cz: 184, rx: 32, rz: 28, rot: 0.1, regionHint: 'desert_ruins' },

  // 10. Bottom-Right Crescent Atoll Island
  { cx: 146, cz: 256, rx: 30, rz: 32, rot: 0.3, regionHint: 'atoll' },

  // 11. Southern Peninsula (Lush Coast)
  { cx: -24, cz: 214, rx: 56, rz: 46, rot: 0.15, regionHint: 'south_plains' },
  { cx: -4, cz: 274, rx: 48, rz: 44, rot: -0.2, regionHint: 'south_plains' },
  { cx: 36, cz: 218, rx: 34, rz: 32, rot: 0.1, regionHint: 'south_plains' },
  { cx: -64, cz: 252, rx: 32, rz: 28, rot: -0.1, regionHint: 'south_plains' },

  // 12. South-West Rocky Highland Island
  { cx: -134, cz: 266, rx: 46, rz: 48, rot: -0.25, regionHint: 'sw_highlands' },
  { cx: -152, cz: 222, rx: 28, rz: 26, rot: 0.3, regionHint: 'sw_highlands' },
];

export function distToSegment(px: number, pz: number, x1: number, z1: number, x2: number, z2: number): { dist: number; t: number } {
  const vx = x2 - x1;
  const vz = z2 - z1;
  const lenSq = vx * vx + vz * vz;
  if (lenSq < 0.0001) return { dist: Math.hypot(px - x1, pz - z1), t: 0 };
  const t = Math.max(0, Math.min(1, ((px - x1) * vx + (pz - z1) * vz) / lenSq));
  const cx = x1 + vx * t;
  const cz = z1 + vz * t;
  return { dist: Math.hypot(px - cx, pz - cz), t };
}

export function getBridgeDeckY(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 0.72 + Math.sin(clamped * Math.PI) * 0.72;
}

export function getBridgeAt(x: number, z: number): { bridge: BridgeDef; t: number; dist: number } | null {
  for (const bridge of BRIDGES) {
    const { dist, t } = distToSegment(x, z, bridge.x1, bridge.z1, bridge.x2, bridge.z2);
    if (dist <= bridge.width * 0.5) {
      return { bridge, t, dist };
    }
  }
  return null;
}

export interface WorldSample {
  landValue: number;
  isLand: boolean;
  onBridge: boolean;
  bridge: BridgeDef | null;
  region: WorldRegionId;
  biome: BiomeId;
  elevation: number;
  roadFactor: number;
  lakeFactor: number;
  mountainFactor: number;
}

export function sampleWorldGeo(x: number, z: number): WorldSample {
  if (x > DUNGEON_THRESHOLD_X) {
    return {
      landValue: 1,
      isLand: true,
      onBridge: false,
      bridge: null,
      region: 'frost',
      biome: 'frost',
      elevation: 0,
      roadFactor: 0,
      lakeFactor: 0,
      mountainFactor: 0,
    };
  }

  // Organic coastline wobble so islands & peninsulas look natural rather than smooth ovals
  const coastNoise =
    Math.sin(x * 0.052 + z * 0.038) * 0.14 +
    Math.cos(x * 0.11 - z * 0.09) * 0.08 +
    Math.sin(x * 0.21 + z * 0.17) * 0.04;

  let maxField = 0;
  let bestRegion: WorldRegionId = 'blossom_plains';
  let desertField = 0;
  let otherField = 0;

  for (const b of LAND_BLOBS) {
    let dx = x - b.cx;
    let dz = z - b.cz;
    if (b.rot) {
      const c = Math.cos(b.rot);
      const s = Math.sin(b.rot);
      const rx = dx * c - dz * s;
      const rz = dx * s + dz * c;
      dx = rx;
      dz = rz;
    }
    const q = (dx * dx) / (b.rx * b.rx) + (dz * dz) / (b.rz * b.rz);
    const w = b.weight ?? 1.0;
    const field = Math.exp(-q * 1.15) * w;
    if (b.regionHint === 'desert_ruins') {
      if (field > desertField) desertField = field;
    } else if (field > otherField) {
      otherField = field;
    }
    if (field > maxField) {
      maxField = field;
      if (b.regionHint) bestRegion = b.regionHint;
    }
  }

  // Carve the Northern Frozen Lake inside the snowfields (like the top-center lake in the sketch!)
  const lakeDx = (x - -16) / 28;
  const lakeDz = (z - -272) / 14;
  const lakeDist = Math.hypot(lakeDx + Math.sin(z * 0.1) * 0.15, lakeDz);
  const lakeFactor = Math.max(0, Math.min(1, (1.0 - lakeDist) * 2.2));
  if (lakeFactor > 0.48) {
    maxField -= (lakeFactor - 0.48) * 1.4;
  }

  // Carve the crescent lagoon inside Bottom-Right Atoll
  const atollDx = x - 150;
  const atollDz = z - 254;
  const atollLagoon = Math.hypot(atollDx, atollDz);
  if (atollLagoon < 13) {
    maxField -= (1 - atollLagoon / 13) * 0.85;
  }

  // Road mask strengthens land continuity and shapes natural organic-edged dirt roads
  const roadWobble =
    Math.sin(x * 0.31 + z * 0.27) * 0.95 +
    Math.cos(x * 0.67 - z * 0.59) * 0.52 +
    Math.sin(x * 1.25 + z * 1.15) * 0.25;
  let roadFactor = 0;
  for (const r of ROADS) {
    const { dist } = distToSegment(x, z, r.x1, r.z1, r.x2, r.z2);
    const effDist = Math.max(0, dist + roadWobble * 0.85);
    const halfW = r.width * 0.68;
    if (effDist < halfW) {
      const f = 1 - effDist / halfW;
      if (f > roadFactor) roadFactor = f;
    }
  }
  // Open packed-earth village plazas (Great Hall Square & Crossroads Square)
  const plazaDist = Math.hypot(x - SOUTH_VILLAGE_PLAZA.x, z - SOUTH_VILLAGE_PLAZA.z) + roadWobble * 0.85;
  if (plazaDist < SOUTH_VILLAGE_PLAZA.radius) {
    const pf = (1 - plazaDist / SOUTH_VILLAGE_PLAZA.radius) * 0.92;
    if (pf > roadFactor) roadFactor = pf;
  }
  const crossDist =
    Math.hypot(x - SOUTH_VILLAGE_CROSSROADS.x, z - SOUTH_VILLAGE_CROSSROADS.z) + roadWobble * 0.7;
  if (crossDist < SOUTH_VILLAGE_CROSSROADS.radius) {
    const cf = (1 - crossDist / SOUTH_VILLAGE_CROSSROADS.radius) * 0.85;
    if (cf > roadFactor) roadFactor = cf;
  }
  // Packed-earth dirt approach pad in front of Caverna do Pântano (-158, -76)
  const cavePadDist = Math.hypot((x - -158) * 0.9, z - -73.2) + roadWobble * 0.45;
  if (cavePadDist < 8.4) {
    const cpf = (1 - cavePadDist / 8.4) * 0.88;
    if (cpf > roadFactor) roadFactor = cpf;
  }

  const landValue = maxField + coastNoise * 0.52;
  const isLand = landValue >= 0.42;

  const bridgeHit = getBridgeAt(x, z);
  const onBridge = bridgeHit !== null;

  const region: WorldRegionId = isLand ? bestRegion : 'ocean';

  // Map rich visual sub-regions cleanly to the 4 core RPG progression biomes
  let biome: BiomeId = 'plains';
  if (region === 'frost') biome = 'frost';
  else if (region === 'swamp_forest') biome = 'swamp';
  else if (region === 'volcanic' || region === 'abyss_island' || region === 'canyon') biome = 'volcanic';
  else biome = 'plains';

  // Elevation sculpting (continuous C0 slope across coastline into shallow seabed)
  const shallowT = Math.min(1, Math.max(0, (landValue - 0.22) / 0.2));
  const shallowSmooth = shallowT * shallowT * (3 - 2 * shallowT);
  let elevation = WATER_LEVEL - 1.35 * (1 - shallowSmooth);
  let mountainFactor = 0;

  if (isLand) {
    const rawShore = Math.min(1, Math.max(0, (landValue - 0.42) / 0.22));
    const shoreBlend = rawShore * rawShore * (3 - 2 * rawShore) * 0.35 + rawShore * 0.65;
    const rolling =
      (Math.sin(x * 0.032) * Math.cos(z * 0.031) * 1.1 +
        Math.sin(x * 0.08 + z * 0.07) * 0.42 +
        Math.cos(x * 0.16 - z * 0.14) * 0.16) *
      (1 - roadFactor * 0.65);

    // Flatten spawn plaza cleanly
    const distFromSpawn = Math.hypot(x - SPAWN_X, z - SPAWN_Z);
    const spawnFlat = Math.min(1, Math.max(0, (distFromSpawn - 14) / 14));

    // Flatten Blossom Plains Ruined Bastion courtyard cleanly at (-96, 154)
    const distFromBastion = Math.hypot(x - -96, z - 154);
    const bastionFlat = Math.min(1, Math.max(0, (distFromBastion - 14.5) / 10.5));

    // Flatten Caverna do Pântano entrance clearing cleanly at (-158, -76)
    const distFromSwampCave = Math.hypot(x - -158, z - -76);
    const swampCaveFlat = Math.min(1, Math.max(0, (distFromSwampCave - 10.5) / 9.5));

    // Gently level the Wounded Knight's eastern headland camp at (-15, 98) so campfire & props sit flush
    const distFromKnightCamp = Math.hypot(x - -15, z - 98);
    const knightCampFlat = Math.min(1, Math.max(0, (distFromKnightCamp - 6.5) / 8.5));

    // Gently level rolling slopes across the South Peninsula village so houses & plazas sit naturally flush
    const villageFlat = 1 - getSouthVillageFlattenWeight(x, z) * 0.82;

    let baseH = 0.35 + shoreBlend * 0.65 + rolling * spawnFlat * bastionFlat * swampCaveFlat * knightCampFlat * villageFlat;

    // Northern Frost Alpine Rim & Peaks
    if (region === 'frost') {
      const ridge = Math.max(0, 1 - Math.abs(z - -228) / 18) * (x < 40 ? 1 : 0.4);
      const peakNoise = Math.abs(Math.sin(x * 0.07) * Math.cos(z * 0.08));
      mountainFactor = Math.min(1, ridge * 0.8 + peakNoise * 0.35);
      baseH += mountainFactor * 2.4;
    }
    // Central Canyon Crater rim & recessed floor
    if (region === 'canyon') {
      const cDist = Math.hypot((x - 52) / 40, (z - -60) / 46);
      if (cDist > 0.58 && cDist < 0.95) {
        mountainFactor = Math.sin(((cDist - 0.58) / 0.37) * Math.PI);
        baseH += mountainFactor * 2.2;
      } else if (cDist <= 0.58) {
        baseH -= 0.35;
      }
    }
    // Abyssal Flame Island raised obsidian rim
    if (region === 'abyss_island') {
      const aDist = Math.hypot(x - -24, z - -148);
      baseH = 0.85 + Math.max(0, 1 - aDist / 26) * 0.45;
    }

    // Smoothly blend sculpted, dramatic playable desert dunes across the Southeast Desert
    // (sweeping wind-carved crests, lower valleys/basins, gentle walkable ramps, and smooth falloff along borders, shorelines, bridges & chest pads)
    const desertRaw = Math.max(0, Math.min(1, (desertField - otherField + 0.06) / 0.24));
    const desertInterior = Math.max(0, Math.min(1, (landValue - 0.44) / 0.16));
    const desertWeight =
      desertRaw * desertRaw * (3 - 2 * desertRaw) * desertInterior * desertInterior * (3 - 2 * desertInterior);
    if (desertWeight > 0.001) {
      // Gently level immediate Epic chest pads so chests sit flush on natural terraces without tilting
      let chestPadFlat = 1;
      const chestPads: ReadonlyArray<readonly [number, number]> = [
        [124, 104],
        [84, 136],
        [132, 170],
      ];
      for (let i = 0; i < chestPads.length; i++) {
        const d = Math.hypot(x - chestPads[i][0], z - chestPads[i][1]);
        if (d < 7.8) {
          const t = Math.max(0, Math.min(1, (d - 2.8) / 5.0));
          const smooth = t * t * (3 - 2 * t);
          if (smooth < chestPadFlat) chestPadFlat = smooth;
        }
      }

      // Smoothly taper dune amplitude approaching the two Southeast Desert bridges
      let bridgeDamp = 1;
      for (const brId of ['br_arch_se', 'br_atoll']) {
        const br = BRIDGES.find((b) => b.id === brId);
        if (!br) continue;
        const dEnd = Math.min(
          Math.hypot(x - br.x1, z - br.z1),
          Math.hypot(x - br.x2, z - br.z2)
        );
        if (dEnd < 18) {
          const t = Math.max(0, Math.min(1, (dEnd - 6) / 12));
          const smooth = t * t * (3 - 2 * t);
          if (smooth < bridgeDamp) bridgeDamp = smooth;
        }
      }

      // Diagonal wind-aligned sculpted dunes (curved sweeping ridges + asymmetric slip-faces + deeper basins)
      const uDune = x * 0.76 + z * 0.65;
      const vDune = -x * 0.65 + z * 0.76;

      const phase1 =
        uDune * 0.092 +
        Math.sin(vDune * 0.046) * 1.48 +
        Math.cos(uDune * 0.029 - vDune * 0.031) * 0.56;
      const s1 = Math.sin(phase1);
      const c1 = Math.cos(phase1);
      // Asymmetric wind-carved profile: gradual windward rise, slightly steeper sunlit leeward face
      const primaryDune = (s1 + 0.28 * Math.sin(phase1 * 2 - 0.52)) * 1.48;
      // Softly rounded curving ridge crests catching low-angle golden sunlight
      const ridgeCrest = (1 - Math.sqrt(c1 * c1 + 0.16)) * 0.92;

      // Cross-sweeping secondary dunes breaking uniformity into organic valleys
      const phase2 = vDune * 0.068 - uDune * 0.032 + Math.cos(uDune * 0.039) * 0.92;
      const secondaryDune = Math.sin(phase2) * 0.88;

      // Broad valley-to-ridge macro relief (high northern/eastern dune ridges sloping into sunken central basins)
      const basinSwell =
        Math.cos((x - 102) * 0.037 + Math.sin((z - 142) * 0.033) * 0.85) * 0.85 +
        Math.max(0, Math.min(1, (165 - z) / 95)) * 0.48;

      const reliefAmp = (0.28 + 0.72 * chestPadFlat) * (1 - roadFactor * 0.25) * bridgeDamp;
      const desertDuneH = Math.max(
        0.35,
        2.05 + (primaryDune + ridgeCrest + secondaryDune + basinSwell) * reliefAmp
      );
      const targetDesertH = 0.42 + shoreBlend * 0.7 + desertDuneH * shoreBlend;
      baseH = baseH * (1 - desertWeight) + targetDesertH * desertWeight;
    }

    elevation = WATER_LEVEL * (1 - shoreBlend) + baseH * shoreBlend;

    // Smoothly align coastal land around bridge abutments so ground never cuts through bridge decks
    let nearBridge: { bridge: BridgeDef; t: number; dist: number } | null = null;
    for (const br of BRIDGES) {
      const seg = distToSegment(x, z, br.x1, br.z1, br.x2, br.z2);
      if (seg.dist < br.width * 0.95) {
        nearBridge = { bridge: br, t: seg.t, dist: seg.dist };
        break;
      }
    }
    if (nearBridge) {
      const deckY = getBridgeDeckY(nearBridge.t);
      const radialBlend = Math.max(0, 1 - nearBridge.dist / (nearBridge.bridge.width * 0.95));
      if (nearBridge.t <= 0.14 || nearBridge.t >= 0.86) {
        // Approach pad smoothly meets the bridge entrance height
        const target = deckY - 0.04;
        elevation = elevation * (1 - radialBlend) + target * radialBlend;
      } else {
        // Interior shoreline under bridge never rises above the bridge slab
        const capped = Math.min(elevation, deckY - 0.18);
        elevation = elevation * (1 - radialBlend) + capped * radialBlend;
      }
    }
  }

  // Carve the expanded South Harbor basin seabed smoothly beneath the curved stone quay,
  // west fishermen's cove trapiche, angled piers, diagonal catwalk, and SE breakwater cove
  // so coastal dirt/grass banks never poke through wooden decks or sheltered coves.
  if (x >= -46.5 && x <= 36.0 && z >= 295.0 && z <= 324.0) {
    const xFadeIn = Math.max(0, Math.min(1, (x - -46.5) / 4.2));
    const xFadeOut = Math.max(0, Math.min(1, (36.0 - x) / 4.2));
    const zFadeIn = Math.max(0, Math.min(1, (z - 295.0) / 4.0));
    const zFadeOut = Math.max(0, Math.min(1, (324.0 - z) / 4.0));
    const basinW = Math.min(xFadeIn, xFadeOut) * Math.min(zFadeIn, zFadeOut);
    if (basinW > 0) {
      const targetBed = WATER_LEVEL - 0.72;
      elevation = Math.min(elevation, elevation * (1 - basinW) + targetBed * basinW);
    }
  }

  return {
    landValue,
    isLand,
    onBridge,
    bridge: bridgeHit ? bridgeHit.bridge : null,
    region,
    biome,
    elevation,
    roadFactor,
    lakeFactor,
    mountainFactor,
  };
}

let flatArenaGroundOverride = false;

export function setFlatArenaGroundOverride(enabled: boolean): void {
  flatArenaGroundOverride = enabled;
}

export function getBiomeAt(x: number, z: number): BiomeId {
  if (flatArenaGroundOverride) return 'plains';
  if (x > DUNGEON_THRESHOLD_X) return 'frost';
  return sampleWorldGeo(x, z).biome;
}

export function groundHeightAt(x: number, z: number): number {
  if (flatArenaGroundOverride) return 0;
  if (x > DUNGEON_THRESHOLD_X) return 0;
  const harbor = getSouthHarborSurfaceAt(x, z);
  if (harbor) return harbor.y;
  const s = sampleWorldGeo(x, z);
  if (s.onBridge) {
    const hit = getBridgeAt(x, z);
    if (hit) {
      return Math.max(s.elevation, getBridgeDeckY(hit.t));
    }
  }
  return s.elevation;
}

export function isWalkableAt(x: number, z: number): boolean {
  if (flatArenaGroundOverride) return Math.abs(x) <= 25.5 && Math.abs(z) <= 25.5;
  if (x > DUNGEON_THRESHOLD_X) return true;
  if (Math.abs(x) > WORLD_HALF_X - 4 || Math.abs(z) > WORLD_HALF_Z - 4) return false;
  if (isInSouthHarborBasinLock(x, z)) {
    return isPointInSouthHarborWalkable(x, z);
  }
  if (isPointInSouthHarborWalkable(x, z)) return true;
  const s = sampleWorldGeo(x, z);
  if (s.onBridge) return true;
  return s.isLand && s.landValue >= 0.44;
}

/**
 * Slides movement along coastlines/bridges so players & enemies never fall into deep ocean.
 */
export function resolveWalkableMove(
  curX: number,
  curZ: number,
  nextX: number,
  nextZ: number
): { x: number; z: number } {
  const cx = Math.max(-WORLD_HALF_X + 5, Math.min(WORLD_HALF_X - 5, nextX));
  const cz = Math.max(-WORLD_HALF_Z + 5, Math.min(WORLD_HALF_Z - 5, nextZ));

  if (isWalkableAt(cx, cz)) {
    return { x: cx, z: cz };
  }
  if (isWalkableAt(cx, curZ)) {
    return { x: cx, z: curZ };
  }
  if (isWalkableAt(curX, cz)) {
    return { x: curX, z: cz };
  }
  return { x: curX, z: curZ };
}

/**
 * Finds the nearest walkable land coordinate around a target point (useful for Boss/Enemy spawning).
 */
export function findNearestWalkablePoint(x: number, z: number, maxRadius = 48): { x: number; z: number } {
  const clampedX = Math.max(-WORLD_HALF_X + 8, Math.min(WORLD_HALF_X - 8, x));
  const clampedZ = Math.max(-WORLD_HALF_Z + 8, Math.min(WORLD_HALF_Z - 8, z));
  if (isWalkableAt(clampedX, clampedZ)) return { x: clampedX, z: clampedZ };

  for (let r = 4; r <= maxRadius; r += 4) {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const tx = Math.max(-WORLD_HALF_X + 8, Math.min(WORLD_HALF_X - 8, clampedX + Math.cos(a) * r));
      const tz = Math.max(-WORLD_HALF_Z + 8, Math.min(WORLD_HALF_Z - 8, clampedZ + Math.sin(a) * r));
      if (isWalkableAt(tx, tz)) return { x: tx, z: tz };
    }
  }
  return { x: SPAWN_X, z: SPAWN_Z };
}
