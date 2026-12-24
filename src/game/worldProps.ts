import { INITIAL_POIS } from './data';
import { isHazardZoneAt } from './rules';
import { BiomeId, PoiData } from './types';
import {
  BRIDGES,
  DUNGEON_HALF_SIZE,
  DUNGEON_ORIGIN_X,
  DUNGEON_ORIGIN_Z,
  PRAIA_DISTANTE_TP,
  ROADS,
  SPAWN_X,
  SPAWN_Z,
  WORLD_HALF_X,
  WORLD_HALF_Z,
  WorldRegionId,
  distToSegment,
  groundHeightAt,
  isWalkableAt,
  resolveWalkableMove,
  sampleWorldGeo,
} from './worldMap';
import { resolveDungeon1Move } from './dungeon1';
import { resolveSwampCaveMove } from './swampCave';
import {
  DISTANT_BEACH_CRAB_HOMES,
  DISTANT_BEACH_WHALE,
  DISTANT_BEACH_WHALE_COLLIDERS,
} from './distantBeach';
import {
  getSouthVillageLayout,
  isPointBlockedForVillageGrass,
  isPointInSouthVillage,
} from './southVillageData';
import { getSoutheastDesertLayout } from './southeastDesert';
import {
  WOUNDED_KNIGHT_CAMP_CLEARANCE,
  WOUNDED_KNIGHT_CAMP_POS,
  WOUNDED_KNIGHT_CAMP_YAW,
} from './woundedKnightNpc';

export interface ObstacleCircle {
  x: number;
  z: number;
  r: number;
}

export interface RuinPlacement {
  kind: 'ruin' | 'torch';
  variant: 'arch' | 'pillar' | 'statue' | 'wall' | 'altar';
  biome: BiomeId;
  region: WorldRegionId;
  x: number;
  z: number;
  yaw: number;
}

export interface TreePlacement {
  x: number;
  z: number;
  region: WorldRegionId;
  scale: number;
  rot: number;
  isBlossom: boolean;
}

export interface PinePlacement {
  x: number;
  z: number;
  scale: number;
  rot: number;
}

export interface RockPlacement {
  x: number;
  z: number;
  biome: BiomeId;
  scale: number;
  rot: number;
}

export interface TombPlacement {
  x: number;
  z: number;
  rot: number;
}

export interface ScatterPlacement {
  x: number;
  z: number;
  color: number;
  scale: number;
  rot: number;
}

export interface SwampPoolPlacement {
  x: number;
  z: number;
  radius: number;
  rot: number;
  seed: number;
}

export interface SwampRootPlacement {
  points: Array<[number, number]>;
  radius: number;
}

export interface SwampCrowPlacement {
  x: number;
  z: number;
  yaw: number;
  perchKind: 'branch' | 'log';
  treeIdx: number;
}

export interface BeachPalmPlacement {
  x: number;
  z: number;
  scale: number;
  rot: number;
  lean: number;
}

export interface WorldLayoutData {
  ruins: RuinPlacement[];
  trees: TreePlacement[];
  pines: PinePlacement[];
  rocks: RockPlacement[];
  tombs: TombPlacement[];
  grass: ScatterPlacement[];
  flowers: ScatterPlacement[];
  mushrooms: ScatterPlacement[];
  pebbles: ScatterPlacement[];
  leafPiles: ScatterPlacement[];
  shoreReeds: ScatterPlacement[];
  swampPools: SwampPoolPlacement[];
  swampSurfaceRoots: SwampRootPlacement[];
  swampFerns: ScatterPlacement[];
  swampReeds: ScatterPlacement[];
  swampShrubs: ScatterPlacement[];
  swampLilyPads: ScatterPlacement[];
  swampCrows: SwampCrowPlacement[];
  beachPalms: BeachPalmPlacement[];
  obstacles: ObstacleCircle[];
  collider: WorldObstacleIndex;
}

function seeded(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

const GRID_CELL = 12;

function cellHash(cx: number, cz: number): number {
  return ((cx + 512) << 12) | (cz + 512);
}

export class WorldObstacleIndex {
  private cells = new Map<number, ObstacleCircle[]>();
  private maxRadius = 2.0;

  public add(c: ObstacleCircle): void {
    if (c.r > this.maxRadius) this.maxRadius = c.r;
    const minX = Math.floor((c.x - c.r) / GRID_CELL);
    const maxX = Math.floor((c.x + c.r) / GRID_CELL);
    const minZ = Math.floor((c.z - c.r) / GRID_CELL);
    const maxZ = Math.floor((c.z + c.r) / GRID_CELL);
    for (let gx = minX; gx <= maxX; gx++) {
      for (let gz = minZ; gz <= maxZ; gz++) {
        const key = cellHash(gx, gz);
        let bucket = this.cells.get(key);
        if (!bucket) {
          bucket = [];
          this.cells.set(key, bucket);
        }
        bucket.push(c);
      }
    }
  }

  public hasOverlap(x: number, z: number, radius: number): boolean {
    const searchR = radius + this.maxRadius;
    const minX = Math.floor((x - searchR) / GRID_CELL);
    const maxX = Math.floor((x + searchR) / GRID_CELL);
    const minZ = Math.floor((z - searchR) / GRID_CELL);
    const maxZ = Math.floor((z + searchR) / GRID_CELL);

    for (let gx = minX; gx <= maxX; gx++) {
      for (let gz = minZ; gz <= maxZ; gz++) {
        const bucket = this.cells.get(cellHash(gx, gz));
        if (!bucket) continue;
        for (let i = 0; i < bucket.length; i++) {
          const ob = bucket[i];
          const minDist = ob.r + radius;
          const dx = x - ob.x;
          const dz = z - ob.z;
          if (dx * dx + dz * dz < minDist * minDist) {
            return true;
          }
        }
      }
    }
    return false;
  }

  public resolvePointInto(x: number, z: number, actorRadius: number, out: { x: number; z: number }): { x: number; z: number } {
    let px = x;
    let pz = z;
    const searchR = actorRadius + this.maxRadius + 0.5;

    for (let pass = 0; pass < 3; pass++) {
      const minX = Math.floor((px - searchR) / GRID_CELL);
      const maxX = Math.floor((px + searchR) / GRID_CELL);
      const minZ = Math.floor((pz - searchR) / GRID_CELL);
      const maxZ = Math.floor((pz + searchR) / GRID_CELL);

      for (let gx = minX; gx <= maxX; gx++) {
        for (let gz = minZ; gz <= maxZ; gz++) {
          const bucket = this.cells.get(cellHash(gx, gz));
          if (!bucket) continue;
          for (let i = 0; i < bucket.length; i++) {
            const ob = bucket[i];
            const minDist = ob.r + actorRadius;
            const dx = px - ob.x;
            const dz = pz - ob.z;
            const distSq = dx * dx + dz * dz;
            if (distSq < minDist * minDist) {
              const dist = Math.sqrt(distSq);
              if (dist > 0.0001) {
                const push = minDist - dist + 0.001;
                px += (dx / dist) * push;
                pz += (dz / dist) * push;
              } else {
                px += minDist;
              }
            }
          }
        }
      }
    }
    out.x = px;
    out.z = pz;
    return out;
  }

  public resolvePoint(x: number, z: number, actorRadius: number): { x: number; z: number } {
    return this.resolvePointInto(x, z, actorRadius, { x, z });
  }
}

const DUNGEON_PILLARS: ObstacleCircle[] = [
  { x: DUNGEON_ORIGIN_X - 9, z: DUNGEON_ORIGIN_Z - 9, r: 1.05 },
  { x: DUNGEON_ORIGIN_X + 9, z: DUNGEON_ORIGIN_Z - 9, r: 1.05 },
  { x: DUNGEON_ORIGIN_X - 9, z: DUNGEON_ORIGIN_Z + 9, r: 1.05 },
  { x: DUNGEON_ORIGIN_X + 9, z: DUNGEON_ORIGIN_Z + 9, r: 1.05 },
];

let flatArenaBoundsHalfSize: number | null = null;

export function setFlatArenaBoundsOverride(halfSize: number | null): void {
  flatArenaBoundsHalfSize = halfSize;
}

const _pushTmp = { x: 0, z: 0 };

export function resolveEntityWorldMove(
  collider: WorldObstacleIndex | null,
  curX: number,
  curZ: number,
  nextX: number,
  nextZ: number,
  actorRadius: number,
  inDungeon: boolean,
  closedDoorIds?: ReadonlySet<string>
): { x: number; z: number } {
  if (flatArenaBoundsHalfSize !== null) {
    const limit = Math.max(2, flatArenaBoundsHalfSize - actorRadius);
    return {
      x: Math.max(-limit, Math.min(limit, nextX)),
      z: Math.max(-limit, Math.min(limit, nextZ)),
    };
  }
  if (inDungeon) {
    if (curX > 1650 || nextX > 1650) {
      return resolveSwampCaveMove(curX, curZ, nextX, nextZ, actorRadius, closedDoorIds);
    }
    if (curX > 1300 || nextX > 1300) {
      return resolveDungeon1Move(curX, curZ, nextX, nextZ, actorRadius, closedDoorIds);
    }
    const minX = DUNGEON_ORIGIN_X - DUNGEON_HALF_SIZE + 1.1 + actorRadius;
    const maxX = DUNGEON_ORIGIN_X + DUNGEON_HALF_SIZE - 1.1 - actorRadius;
    const minZ = DUNGEON_ORIGIN_Z - DUNGEON_HALF_SIZE + 1.1 + actorRadius;
    const maxZ = DUNGEON_ORIGIN_Z + DUNGEON_HALF_SIZE - 1.1 - actorRadius;
    let px = Math.max(minX, Math.min(maxX, nextX));
    let pz = Math.max(minZ, Math.min(maxZ, nextZ));

    for (const pil of DUNGEON_PILLARS) {
      const dx = px - pil.x;
      const dz = pz - pil.z;
      const minDist = pil.r + actorRadius;
      const dSq = dx * dx + dz * dz;
      if (dSq < minDist * minDist) {
        const d = Math.max(0.001, Math.sqrt(dSq));
        const push = minDist - d + 0.001;
        px += (dx / d) * push;
        pz += (dz / d) * push;
      }
    }
    return {
      x: Math.max(minX, Math.min(maxX, px)),
      z: Math.max(minZ, Math.min(maxZ, pz)),
    };
  }

  const walk1 = resolveWalkableMove(curX, curZ, nextX, nextZ);
  if (!collider) return walk1;

  collider.resolvePointInto(walk1.x, walk1.z, actorRadius, _pushTmp);
  if (_pushTmp.x === walk1.x && _pushTmp.z === walk1.z) return walk1;

  return resolveWalkableMove(curX, curZ, _pushTmp.x, _pushTmp.z);
}

export function findFreeWalkablePoint(
  collider: WorldObstacleIndex | null,
  x: number,
  z: number,
  actorRadius = 0.65,
  maxRadius = 40
): { x: number; z: number } {
  const clampX = (v: number) => Math.max(-WORLD_HALF_X + 8, Math.min(WORLD_HALF_X - 8, v));
  const clampZ = (v: number) => Math.max(-WORLD_HALF_Z + 8, Math.min(WORLD_HALF_Z - 8, v));
  const cx = clampX(x);
  const cz = clampZ(z);

  const isFree = (tx: number, tz: number) =>
    isWalkableAt(tx, tz) && (!collider || !collider.hasOverlap(tx, tz, actorRadius));

  if (isFree(cx, cz)) return { x: cx, z: cz };

  for (let r = 2; r <= maxRadius; r += 2) {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const tx = clampX(cx + Math.cos(a) * r);
      const tz = clampZ(cz + Math.sin(a) * r);
      if (isFree(tx, tz)) return { x: tx, z: tz };
    }
  }
  return { x: SPAWN_X, z: SPAWN_Z };
}

function isNearBridgeOrEnd(x: number, z: number): boolean {
  for (const br of BRIDGES) {
    const seg = distToSegment(x, z, br.x1, br.z1, br.x2, br.z2);
    if (seg.dist < br.width * 0.72 + 3.2) return true;
    if (Math.hypot(x - br.x1, z - br.z1) < 7.5) return true;
    if (Math.hypot(x - br.x2, z - br.z2) < 7.5) return true;
  }
  return false;
}

const BLOSSOM_CLEARINGS: ReadonlyArray<{ x: number; z: number; rx: number; rz: number }> = [
  { x: -94, z: 68, rx: 11, rz: 9 },
  { x: -46, z: 18, rx: 10, rz: 10 },
  { x: -118, z: 42, rx: 11, rz: 12 },
  { x: -72, z: -12, rx: 10, rz: 9 },
  { x: -82, z: 118, rx: 12, rz: 10 },
  { x: -116, z: 144, rx: 9, rz: 9 },
  { x: -48, z: 148, rx: 10, rz: 9 },
];

/**
 * Returns true inside the few concentrated bare clearings within Blossom Plains
 * where tall grass intentionally gives way to open sunlit ground.
 */
export function isBlossomClearing(x: number, z: number): boolean {
  const wobble = Math.sin(x * 0.24 + z * 0.19) * 0.16 + Math.cos(x * 0.17 - z * 0.27) * 0.1;
  for (let i = 0; i < BLOSSOM_CLEARINGS.length; i++) {
    const c = BLOSSOM_CLEARINGS[i];
    const nx = (x - c.x) / c.rx;
    const nz = (z - c.z) / c.rz;
    if (nx * nx + nz * nz < 1.0 + wobble) {
      return true;
    }
  }
  return false;
}

let cachedLayout: WorldLayoutData | null = null;

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function isSolidDryPoiSpot(x: number, z: number): boolean {
  if (!isWalkableAt(x, z)) return false;
  const center = sampleWorldGeo(x, z);
  if (!center.isLand || center.onBridge || center.landValue < 0.62) return false;
  if (center.roadFactor > 0.28) return false;
  if (isNearBridgeOrEnd(x, z)) return false;
  if (Math.hypot(x - WOUNDED_KNIGHT_CAMP_POS.x, z - WOUNDED_KNIGHT_CAMP_POS.z) < 13.5) return false;
  if (isHazardZoneAt(x, z) !== null) return false;
  if (
    center.region === 'abyss_island' ||
    center.region === 'archipelago' ||
    center.region === 'atoll' ||
    center.region === 'ocean'
  ) {
    return false;
  }

  const villageLayout = getSouthVillageLayout((sx, sz) => sampleWorldGeo(sx, sz));
  for (let i = 0; i < villageLayout.colliders.length; i++) {
    const vc = villageLayout.colliders[i];
    const minD = vc.r + 5.2;
    const dx = x - vc.x;
    const dz = z - vc.z;
    if (dx * dx + dz * dz < minD * minD) return false;
  }

  // Ensure the entire 4.6m tent / post footprint + interaction ring sit strictly on solid dry inland ground
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const sx = x + Math.cos(a) * 4.5;
    const sz = z + Math.sin(a) * 4.5;
    if (!isWalkableAt(sx, sz)) return false;
    const ns = sampleWorldGeo(sx, sz);
    if (!ns.isLand || ns.onBridge || ns.landValue < 0.56) return false;
    if (isHazardZoneAt(sx, sz) !== null) return false;
  }
  return true;
}

/**
 * Generates randomized, widely separated solid-land positions for merchant shops
 * and contract posts while keeping dungeon portals at their fixed landmark sites.
 */
export function randomizeOverworldPois(seed = Math.floor(Math.random() * 0x7fffffff)): PoiData[] {
  const rng = mulberry32(seed);

  // Reachable 6m land BFS from Spawn so every randomized shop/contract is reachable on foot
  const step = 6;
  const key = (gx: number, gz: number) => `${gx},${gz}`;
  const startX = Math.round(SPAWN_X / step) * step;
  const startZ = Math.round(SPAWN_Z / step) * step;
  const visited = new Set<string>([key(startX, startZ)]);
  const queue: [number, number][] = [[startX, startZ]];
  const candidates: Array<{ x: number; z: number; biome: BiomeId; region: WorldRegionId }> = [];

  while (queue.length > 0) {
    const [cx, cz] = queue.shift()!;
    const s = sampleWorldGeo(cx, cz);
    if (isSolidDryPoiSpot(cx, cz)) {
      candidates.push({ x: cx, z: cz, biome: s.biome, region: s.region });
    }
    const dirs = [
      [step, 0],
      [-step, 0],
      [0, step],
      [0, -step],
    ];
    for (const [dx, dz] of dirs) {
      const nx = cx + dx;
      const nz = cz + dz;
      if (Math.abs(nx) > WORLD_HALF_X - 10 || Math.abs(nz) > WORLD_HALF_Z - 10) continue;
      const k = key(nx, nz);
      if (visited.has(k)) continue;
      if (isWalkableAt(nx, nz)) {
        visited.add(k);
        queue.push([nx, nz]);
      }
    }
  }

  // Shuffle candidate pool deterministically from seed
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = candidates[i];
    candidates[i] = candidates[j];
    candidates[j] = tmp;
  }

  // Start with fixed dungeon landmarks in placement list
  const placed: PoiData[] = INITIAL_POIS.filter((p) => p.type === 'dungeon').map((p) => ({ ...p }));
  const dynamicPois = INITIAL_POIS.filter((p) => p.type !== 'dungeon');

  const preferredRegionsForPoi = (poi: PoiData): WorldRegionId[] => {
    if (poi.id === 'poi_merchant_plains') return ['blossom_plains'];
    if (poi.id === 'poi_contract_plains') return ['blossom_plains', 'desert_ruins'];
    if (poi.id === 'poi_merchant_south') return ['south_plains'];
    if (poi.id === 'poi_merchant_swamp' || poi.id === 'poi_contract_swamp') return ['swamp_forest'];
    if (poi.id === 'poi_contract_frost') return ['frost'];
    if (poi.id === 'poi_merchant_volcanic') return ['canyon', 'volcanic'];
    if (poi.id === 'poi_contract_volcanic') return ['volcanic', 'canyon'];
    return [];
  };

  for (const poi of dynamicPois) {
    const prefRegions = preferredRegionsForPoi(poi);
    let chosen: { x: number; z: number } | null = null;

    // Try strict separation first (76m between POIs, 52m from Spawn), relaxing gently only if needed
    const tiers: Array<{ minPoiDist: number; minSpawnDist: number; requirePrefRegion: boolean }> = [
      { minPoiDist: 76, minSpawnDist: 52, requirePrefRegion: true },
      { minPoiDist: 64, minSpawnDist: 48, requirePrefRegion: true },
      { minPoiDist: 56, minSpawnDist: 44, requirePrefRegion: false },
    ];

    for (const tier of tiers) {
      for (const c of candidates) {
        if (c.biome !== poi.biome) continue;
        // Never allow any merchant shop to spawn on Praia Distante (sw_highlands)
        if (poi.type === 'merchant' && c.region === 'sw_highlands') continue;
        if (tier.requirePrefRegion && prefRegions.length > 0 && !prefRegions.includes(c.region)) continue;
        if (Math.hypot(c.x - SPAWN_X, c.z - SPAWN_Z) < tier.minSpawnDist) continue;
        if (placed.some((other) => Math.hypot(c.x - other.x, c.z - other.z) < tier.minPoiDist)) continue;
        chosen = { x: c.x, z: c.z };
        break;
      }
      if (chosen) break;
    }

    placed.push({
      ...poi,
      x: chosen ? chosen.x : poi.x,
      z: chosen ? chosen.z : poi.z,
    });
  }

  // Preserve original POI ordering
  return INITIAL_POIS.map((orig) => placed.find((p) => p.id === orig.id) || { ...orig });
}

/**
 * Generates deterministic, strictly non-overlapping ruins, trees, rocks, tombstones,
 * dense blossom-plains grass with concentrated clearings, flowers, and mushrooms.
 */
export function getContinentWorldLayout(pois: PoiData[] = INITIAL_POIS): WorldLayoutData {
  if (pois === INITIAL_POIS && cachedLayout) return cachedLayout;

  const collider = new WorldObstacleIndex();
  const placementGrid = new WorldObstacleIndex();
  const obstacles: ObstacleCircle[] = [];

  const registerObstacle = (x: number, z: number, r: number, placementR: number) => {
    const ob = { x, z, r };
    obstacles.push(ob);
    collider.add(ob);
    placementGrid.add({ x, z, r: placementR });
  };

  // 1. Register Spawn Landmark Collision (Sanctuary Arch pillars + twin statues)
  registerObstacle(SPAWN_X - 2.4, SPAWN_Z - 10, 0.85, 2.2);
  registerObstacle(SPAWN_X + 2.4, SPAWN_Z - 10, 0.85, 2.2);
  registerObstacle(SPAWN_X - 6, SPAWN_Z - 5, 0.95, 2.0);
  registerObstacle(SPAWN_X + 6, SPAWN_Z - 5, 0.95, 2.0);

  // 2. Register Abyssal Crater Island 6 Flame Spires
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    registerObstacle(-24 + Math.cos(a) * 14, -148 + Math.sin(a) * 14, 1.0, 2.5);
  }

  // 3. Register POI Solid Footprints (leaving front interaction area open)
  for (const poi of pois) {
    if (poi.type === 'merchant') {
      registerObstacle(poi.x - 1.05, poi.z - 0.3, 1.35, 4.5);
      registerObstacle(poi.x + 1.05, poi.z - 0.3, 1.35, 4.5);
      placementGrid.add({ x: poi.x, z: poi.z, r: 9.2 });
    } else if (poi.type === 'contract') {
      registerObstacle(poi.x, poi.z - 0.25, 1.35, 9.0);
    } else if (poi.id === 'poi_dungeon_plains') {
      // Enlarged ruined stone bastion walls & towers leaving the front center doorway (|dx| < 2.0, dz > 2.0) clearly open
      // Front flanking towers & gatehouse jambs (z ~ +4.35)
      registerObstacle(poi.x - 7.1, poi.z + 4.35, 2.05, 6.2);
      registerObstacle(poi.x - 4.5, poi.z + 4.35, 1.85, 6.0);
      registerObstacle(poi.x - 2.95, poi.z + 4.55, 0.95, 5.8);
      registerObstacle(poi.x + 7.1, poi.z + 4.35, 2.05, 6.2);
      registerObstacle(poi.x + 4.5, poi.z + 4.35, 1.85, 6.0);
      registerObstacle(poi.x + 2.95, poi.z + 4.55, 0.95, 5.8);
      // Thick West & East curtain walls (x = ±7.725, z in [-6.1, +2.7])
      registerObstacle(poi.x - 7.75, poi.z + 1.35, 1.55, 6.5);
      registerObstacle(poi.x + 7.75, poi.z + 1.35, 1.55, 6.5);
      registerObstacle(poi.x - 7.75, poi.z - 1.35, 1.45, 5.2);
      registerObstacle(poi.x + 7.75, poi.z - 1.35, 1.45, 5.2);
      registerObstacle(poi.x - 7.75, poi.z - 4.45, 1.6, 7.0);
      registerObstacle(poi.x + 7.75, poi.z - 4.45, 1.6, 7.0);
      // Tall Rear curtain wall (z = -6.975, x in [-8.55, +8.55])
      registerObstacle(poi.x - 6.3, poi.z - 6.95, 1.85, 7.5);
      registerObstacle(poi.x - 3.3, poi.z - 6.95, 1.8, 7.2);
      registerObstacle(poi.x, poi.z - 6.95, 1.85, 6.8);
      registerObstacle(poi.x + 3.3, poi.z - 6.95, 1.8, 7.2);
      registerObstacle(poi.x + 6.3, poi.z - 6.95, 1.85, 7.5);
      placementGrid.add({ x: poi.x, z: poi.z, r: 16.5 });
    } else if (poi.id === 'poi_dungeon_swamp') {
      // Natural mossy rocky cliff buttresses flanking the cave arch, keeping central tunnel mouth open
      registerObstacle(poi.x - 4.75, poi.z - 0.1, 2.35, 6.2);
      registerObstacle(poi.x - 2.65, poi.z + 1.1, 1.05, 5.2);
      registerObstacle(poi.x + 4.75, poi.z - 0.1, 2.35, 6.2);
      registerObstacle(poi.x + 2.75, poi.z + 1.25, 1.1, 5.2);
      registerObstacle(poi.x - 2.5, poi.z - 3.9, 2.35, 6.8);
      registerObstacle(poi.x, poi.z - 4.4, 2.55, 7.0);
      registerObstacle(poi.x + 2.5, poi.z - 3.9, 2.35, 6.8);
      placementGrid.add({ x: poi.x, z: poi.z, r: 13.5 });
    } else {
      // Dungeon gate left & right pillars so hero can step right into the portal center
      registerObstacle(poi.x - 2.3, poi.z, 0.95, 4.5);
      registerObstacle(poi.x + 2.3, poi.z, 0.95, 4.5);
      placementGrid.add({ x: poi.x, z: poi.z, r: 8.5 });
    }
  }

  // 3b. Register South Peninsula Village solid colliders (Great Hall, houses, fences, carts, crates, campfires, chests & yard trees)
  const southVillageLayout = getSouthVillageLayout((sx, sz) => sampleWorldGeo(sx, sz));
  for (let i = 0; i < southVillageLayout.colliders.length; i++) {
    const vc = southVillageLayout.colliders[i];
    registerObstacle(vc.x, vc.z, vc.r, vc.r + 1.4);
  }

  // 3b-ii. Register Southeast Desert solid colliders (stratified mesas, jagged spires, cacti, giant fossils, medium rocks & Epic chests)
  const southeastDesertLayout = getSoutheastDesertLayout((sx, sz) => sampleWorldGeo(sx, sz));
  for (let i = 0; i < southeastDesertLayout.colliders.length; i++) {
    const dc = southeastDesertLayout.colliders[i];
    registerObstacle(dc.x, dc.z, dc.r, dc.r + 1.2);
  }

  // 3c. Register Wounded Knight roadside camp colliders & clear vegetation/ruins footprint
  {
    const cx = WOUNDED_KNIGHT_CAMP_POS.x;
    const cz = WOUNDED_KNIGHT_CAMP_POS.z;
    const campYaw = WOUNDED_KNIGHT_CAMP_YAW;
    const cosY = Math.cos(campYaw);
    const sinY = Math.sin(campYaw);
    const toWorld = (lx: number, lz: number): [number, number] => [
      cx + lx * cosY + lz * sinY,
      cz - lx * sinY + lz * cosY,
    ];
    // Seated knight collider
    const [kx, kz] = toWorld(-0.08, -0.32);
    registerObstacle(kx, kz, 0.82, 2.2);
    // Campfire stone ring collider
    const [fx, fz] = toWorld(0.08, 1.38);
    registerObstacle(fx, fz, 0.85, 2.2);
    // Rear rustic fence colliders
    for (const flx of [-1.7, -0.5, 0.7, 1.85]) {
      const [px, pz] = toWorld(flx, -1.55);
      registerObstacle(px, pz, 0.55, 1.8);
    }
    placementGrid.add({ x: cx, z: cz, r: WOUNDED_KNIGHT_CAMP_CLEARANCE });
  }

  const ruins: RuinPlacement[] = [];
  const ruinVariants: RuinPlacement['variant'][] = ['pillar', 'wall', 'statue', 'altar', 'arch'];

  const isInsideBastionClearance = (x: number, z: number, pad = 0): boolean => {
    const bastion = pois.find((p) => p.id === 'poi_dungeon_plains');
    if (!bastion) return false;
    return (
      (Math.abs(x - bastion.x) < 10.6 + pad && z >= bastion.z - 9.4 - pad && z <= bastion.z + 9.0 + pad) ||
      (Math.abs(x - bastion.x) < 5.0 + pad && z >= bastion.z + 5.0 && z <= bastion.z + 11.8 + pad)
    );
  };

  const isInsideSwampCaveClearance = (x: number, z: number, pad = 0): boolean => {
    const cave = pois.find((p) => p.id === 'poi_dungeon_swamp');
    if (!cave) return false;
    return (
      (Math.abs(x - cave.x) < 8.8 + pad && z >= cave.z - 7.8 - pad && z <= cave.z + 7.5 + pad) ||
      (Math.abs(x - cave.x) < 4.6 + pad && z >= cave.z + 3.0 && z <= cave.z + 10.5 + pad)
    );
  };

  const isBlockedZone = (x: number, z: number, margin: number): boolean => {
    if (!isWalkableAt(x, z)) return true;
    const s = sampleWorldGeo(x, z);
    if (!s.isLand || s.onBridge || s.roadFactor > 0.25) return true;
    if (s.landValue < 0.47) return true; // Keep props cleanly off water edge
    if (Math.hypot(x - SPAWN_X, z - SPAWN_Z) < 13 + margin) return true;
    if (
      Math.hypot(x - WOUNDED_KNIGHT_CAMP_POS.x, z - WOUNDED_KNIGHT_CAMP_POS.z) <
      WOUNDED_KNIGHT_CAMP_CLEARANCE + margin
    ) {
      return true;
    }
    if (isInsideBastionClearance(x, z, 2.8 + margin)) return true;
    if (isInsideSwampCaveClearance(x, z, 2.0 + margin)) return true;
    if (pois.some((p) => Math.hypot(x - p.x, z - p.z) < 9.0 + margin)) return true;
    if (isNearBridgeOrEnd(x, z)) return true;
    return false;
  };

  // 4. Place Gothic Ruins & Torch Sconces (strictly non-overlapping)
  for (let i = 0; i < 240 && ruins.length < 135; i++) {
    const rx = (seeded(i * 5 + 11) - 0.5) * (WORLD_HALF_X * 1.9);
    const rz = (seeded(i * 5 + 12) - 0.5) * (WORLD_HALF_Z * 1.9);
    if (isBlockedZone(rx, rz, 1.5)) continue;

    const geoSample = sampleWorldGeo(rx, rz);
    if (
      geoSample.region === 'sw_highlands' ||
      geoSample.region === 'desert_ruins' ||
      isPointInSouthVillage(rx, rz)
    ) {
      continue;
    }
    const roll = seeded(i * 9 + 7);
    const yaw = seeded(i * 17) * Math.PI * 2;

    if (roll < 0.72) {
      const variant = ruinVariants[i % ruinVariants.length];

      const clearance =
        variant === 'arch'
          ? 3.2
          : variant === 'wall'
          ? 3.0
          : variant === 'altar'
          ? 2.2
          : 1.9;

      if (placementGrid.hasOverlap(rx, rz, clearance)) continue;

      ruins.push({ kind: 'ruin', variant, biome: geoSample.biome, region: geoSample.region, x: rx, z: rz, yaw });

      const c = Math.cos(yaw);
      const s = Math.sin(yaw);
      if (variant === 'arch') {
        registerObstacle(rx - c * 2.1, rz + s * 2.1, 0.82, 2.2);
        registerObstacle(rx + c * 2.1, rz - s * 2.1, 0.82, 2.2);
        placementGrid.add({ x: rx, z: rz, r: 3.0 });
      } else if (variant === 'wall') {
        for (const off of [-1.4, 0, 1.4]) {
          registerObstacle(rx + c * off, rz - s * off, 0.85, 2.2);
        }
      } else if (variant === 'altar') {
        registerObstacle(rx, rz, 1.15, 2.2);
      } else if (variant === 'statue') {
        registerObstacle(rx, rz, 0.92, 1.9);
      } else {
        registerObstacle(rx, rz, 0.82, 1.8);
      }
    } else {
      if (placementGrid.hasOverlap(rx, rz, 1.3)) continue;
      ruins.push({ kind: 'torch', variant: 'pillar', biome: geoSample.biome, region: geoSample.region, x: rx, z: rz, yaw });
      registerObstacle(rx, rz, 0.42, 1.3);
    }
  }

  // 5. Place Instanced Trees, Frost Pines, Rocks, Tombstones & Non-Blocking Ground Scatter
  const trees: TreePlacement[] = [];
  const pines: PinePlacement[] = [];
  const rocks: RockPlacement[] = [];
  const tombs: TombPlacement[] = [];
  const grass: ScatterPlacement[] = [];
  const flowers: ScatterPlacement[] = [];
  const mushrooms: ScatterPlacement[] = [];
  const pebbles: ScatterPlacement[] = [];
  const leafPiles: ScatterPlacement[] = [];
  const shoreReeds: ScatterPlacement[] = [];

  // Pre-populate dense monumental mangrove trees exclusively inside swamp_forest
  // before rocks/pebbles/scatter so ground props cleanly respect every giant trunk collider
  let swampTreeCount = 0;
  for (let i = 0; i < 950 && swampTreeCount < 76; i++) {
    const rx = -196 + seeded(i * 19 + 1401) * 116;
    const rz = -202 + seeded(i * 23 + 1402) * 204;
    if (Math.hypot(rx - -136, rz - -98) < 4.6) continue;
    if (isBlockedZone(rx, rz, 0.8)) continue;
    const s = sampleWorldGeo(rx, rz);
    if (s.region !== 'swamp_forest' || s.landValue < 0.51) continue;
    if (isHazardZoneAt(rx, rz) === 'poison') continue;
    const scale = 1.05 + seeded(i * 31 + 1409) * 0.55;
    const clearance = 3.65 * scale;
    if (placementGrid.hasOverlap(rx, rz, clearance)) continue;
    trees.push({
      x: rx,
      z: rz,
      region: 'swamp_forest',
      scale,
      rot: seeded(i * 37 + 1411) * Math.PI * 2,
      isBlossom: false,
    });
    registerObstacle(rx, rz, 0.58 * scale, clearance);
    swampTreeCount++;
  }

  for (let i = 0; i < 6500; i++) {
    const rx = (seeded(i * 5 + 1) - 0.5) * (WORLD_HALF_X * 1.92);
    const rz = (seeded(i * 5 + 2) - 0.5) * (WORLD_HALF_Z * 1.92);
    if (isBlockedZone(rx, rz, 0)) continue;

    const s = sampleWorldGeo(rx, rz);
    const roll = seeded(i * 7 + 3);

    if (i < 1100) {
      // Praia Distante (sw_highlands), Deserto do Sudeste (desert_ruins) and Vila da Península Sul use dedicated curated ecosystems
      if (s.region === 'sw_highlands' || s.region === 'desert_ruins' || isPointInSouthVillage(rx, rz)) continue;
      const scale = 0.9 + seeded(i + 9) * 0.65;
      const clearance = 2.35 * scale;
      if (placementGrid.hasOverlap(rx, rz, clearance)) continue;

      if (s.region === 'frost') {
        pines.push({ x: rx, z: rz, scale, rot: seeded(i + 12) * 6.28 });
        registerObstacle(rx, rz, 0.58 * scale, clearance);
      } else {
        const isBlossom = s.region === 'blossom_plains' && roll < 0.58;
        trees.push({
          x: rx,
          z: rz,
          region: s.region,
          scale,
          rot: seeded(i + 12) * 6.28,
          isBlossom,
        });
        registerObstacle(rx, rz, 0.58 * scale, clearance);
      }
    } else if (i < 2200) {
      // Praia Distante, Deserto do Sudeste and Vila da Península Sul use dedicated stonework instead of random inland boulders
      if (s.region === 'sw_highlands' || s.region === 'desert_ruins' || isPointInSouthVillage(rx, rz)) continue;
      const scale = 0.75 + seeded(i + 40) * 1.35;
      const clearance = 1.28 * scale;
      if (placementGrid.hasOverlap(rx, rz, clearance)) continue;
      rocks.push({ x: rx, z: rz, biome: s.biome, scale, rot: seeded(i + 41) * 6.28 });
      registerObstacle(rx, rz, 0.72 * scale, clearance);
    } else if (
      i < 2600 &&
      (s.region === 'frost' || s.region === 'swamp_forest' || s.region === 'abyss_island')
    ) {
      if (placementGrid.hasOverlap(rx, rz, 1.15)) continue;
      tombs.push({ x: rx, z: rz, rot: seeded(i + 70) * 6.28 });
      registerObstacle(rx, rz, 0.52, 1.15);
    } else if (
      i < 5800 &&
      (s.region === 'archipelago' || s.region === 'steppes')
    ) {
      if (s.landValue < 0.535 || groundHeightAt(rx, rz) < -0.12) continue;
      if (collider.hasOverlap(rx, rz, 0.55)) continue;
      const grassCol =
        s.region === 'steppes'
          ? roll < 0.5
            ? 0xa18f45
            : 0x8a7836
          : roll < 0.45
          ? 0x9c8b34
          : roll < 0.8
          ? 0x768534
          : 0x527330;
      grass.push({
        x: rx,
        z: rz,
        color: grassCol,
        scale: 0.88 + seeded(i + 21) * 0.48,
        rot: seeded(i + 22) * 6.28,
      });
      if (roll > 0.86 && !collider.hasOverlap(rx + 0.35, rz + 0.25, 0.4)) {
        const fColors = [0xfbbf24, 0xfef3c7, 0xfb923c];
        flowers.push({
          x: rx + 0.35,
          z: rz + 0.25,
          color: fColors[i % fColors.length],
          scale: 0.72 + seeded(i + 30) * 0.28,
          rot: seeded(i + 31) * 6.28,
        });
      }
    } else if (s.region === 'swamp_forest' || s.region === 'blossom_plains') {
      if (collider.hasOverlap(rx, rz, 0.5)) continue;
      mushrooms.push({
        x: rx,
        z: rz,
        color: s.region === 'swamp_forest' ? 0xa3e635 : 0xf472b6,
        scale: 0.9 + seeded(i + 50) * 0.8,
        rot: 0,
      });
    }
  }

  // 6. Dedicated Dense Knee-Height Grass Meadow + Petite Scattered Flowers across Blossom Plains
  // Carpets most of the biome while preserving a few concentrated bare clearings, roads & plazas.
  let bpIdx = 0;
  const blossomStep = 1.35;
  for (let gx = -188; gx <= 16; gx += blossomStep) {
    for (let gz = -84; gz <= 210; gz += blossomStep) {
      bpIdx++;
      const jx = gx + (seeded(bpIdx * 13 + 3) - 0.5) * 1.18;
      const jz = gz + (seeded(bpIdx * 13 + 7) - 0.5) * 1.18;
      if (!isWalkableAt(jx, jz)) continue;

      const s = sampleWorldGeo(jx, jz);
      if (s.region !== 'blossom_plains' || s.onBridge || s.landValue < 0.535) continue;
      if (groundHeightAt(jx, jz) < -0.12) continue;
      if (s.roadFactor > 0.54) continue;
      if (Math.hypot(jx - SPAWN_X, jz - SPAWN_Z) < 8.4) continue;
      if (Math.hypot(jx - WOUNDED_KNIGHT_CAMP_POS.x, jz - WOUNDED_KNIGHT_CAMP_POS.z) < 2.85) continue;
      if (isInsideBastionClearance(jx, jz, 0.4)) continue;
      if (pois.some((p) => Math.hypot(jx - p.x, jz - p.z) < 6.4)) continue;
      if (isNearBridgeOrEnd(jx, jz)) continue;
      if (isBlossomClearing(jx, jz)) continue;
      if (collider.hasOverlap(jx, jz, 0.38)) continue;

      const rCol = seeded(bpIdx * 19 + 1);
      const grassCol =
        rCol < 0.34
          ? 0x8ea336
          : rCol < 0.68
          ? 0x6f8f32
          : rCol < 0.88
          ? 0x527a2d
          : 0xaab042;

      grass.push({
        x: jx,
        z: jz,
        color: grassCol,
        scale: 0.94 + seeded(bpIdx * 23 + 5) * 0.42,
        rot: seeded(bpIdx * 29 + 11) * 6.28,
      });

      // Small wildflowers scattered here and there (~5% of tufts)
      const fRoll = seeded(bpIdx * 31 + 17);
      if (fRoll > 0.948) {
        const fx = jx + (seeded(bpIdx * 37 + 2) - 0.5) * 0.85;
        const fz = jz + (seeded(bpIdx * 37 + 9) - 0.5) * 0.85;
        if (!collider.hasOverlap(fx, fz, 0.32)) {
          const bpFlowerColors = [0xf472b6, 0xfde047, 0xffffff, 0xf9a8d4, 0xc084fc];
          flowers.push({
            x: fx,
            z: fz,
            color: bpFlowerColors[bpIdx % bpFlowerColors.length],
            scale: 0.78 + seeded(bpIdx * 41 + 3) * 0.28,
            rot: seeded(bpIdx * 43 + 8) * 6.28,
          });
        }
      }
    }
  }

  // 6b. Dedicated Dense Knee-Height Swaying Grass Meadow across South Peninsula & Vila da Península Sul
  // Carpets village yards, gardens & peninsula meadows while keeping roads, plazas & house footprints clear.
  let spIdx = 0;
  const southStep = 1.38;
  for (let gx = -102; gx <= 78; gx += southStep) {
    for (let gz = 160; gz <= 324; gz += southStep) {
      spIdx++;
      const jx = gx + (seeded(spIdx * 17 + 5) - 0.5) * 1.16;
      const jz = gz + (seeded(spIdx * 17 + 11) - 0.5) * 1.16;
      if (!isWalkableAt(jx, jz)) continue;

      const s = sampleWorldGeo(jx, jz);
      if (s.region !== 'south_plains' || s.onBridge || s.landValue < 0.525) continue;
      if (groundHeightAt(jx, jz) < -0.1) continue;
      if (s.roadFactor > 0.42) continue;
      if (pois.some((p) => Math.hypot(jx - p.x, jz - p.z) < 5.6)) continue;
      if (isNearBridgeOrEnd(jx, jz)) continue;
      if (isPointBlockedForVillageGrass(jx, jz, southVillageLayout)) continue;
      if (collider.hasOverlap(jx, jz, 0.38)) continue;

      const rCol = seeded(spIdx * 23 + 3);
      const grassCol =
        rCol < 0.34
          ? 0x8ea336
          : rCol < 0.68
          ? 0x6f8f32
          : rCol < 0.88
          ? 0x527a2d
          : 0xaab042;

      grass.push({
        x: jx,
        z: jz,
        color: grassCol,
        scale: 0.9 + seeded(spIdx * 29 + 7) * 0.42,
        rot: seeded(spIdx * 31 + 13) * 6.28,
      });

      // Subtle meadow wildflowers scattered lightly across yards & grassy edges (~3%)
      const fRoll = seeded(spIdx * 37 + 19);
      if (fRoll > 0.97) {
        const fx = jx + (seeded(spIdx * 41 + 2) - 0.5) * 0.75;
        const fz = jz + (seeded(spIdx * 41 + 9) - 0.5) * 0.75;
        if (
          !isPointBlockedForVillageGrass(fx, fz, southVillageLayout) &&
          !collider.hasOverlap(fx, fz, 0.32)
        ) {
          const spFlowerColors = [0xfde047, 0xffffff, 0xfef3c7, 0xf472b6];
          flowers.push({
            x: fx,
            z: fz,
            color: spFlowerColors[spIdx % spFlowerColors.length],
            scale: 0.74 + seeded(spIdx * 43 + 5) * 0.24,
            rot: seeded(spIdx * 47 + 8) * 6.28,
          });
        }
      }
    }
  }

  // 7. Roadside Small Pebbles & Stones along Dirt Road Shoulders (matching battlemap reference)
  let pbIdx = 0;
  for (let rIdx = 0; rIdx < ROADS.length; rIdx++) {
    const r = ROADS[rIdx];
    const segLen = Math.hypot(r.x2 - r.x1, r.z2 - r.z1);
    const steps = Math.max(6, Math.round(segLen / 3.2));
    const nx = -(r.z2 - r.z1) / Math.max(1, segLen);
    const nz = (r.x2 - r.x1) / Math.max(1, segLen);

    for (let k = 0; k <= steps; k++) {
      pbIdx++;
      const t = (k + (seeded(pbIdx * 7 + 1) - 0.5) * 0.65) / steps;
      const clampedT = Math.max(0.03, Math.min(0.97, t));
      const side = pbIdx % 2 === 0 ? 1 : -1;
      const lat = side * (r.width * 0.56 + (seeded(pbIdx * 11 + 3) - 0.35) * 1.4);
      const px = r.x1 + (r.x2 - r.x1) * clampedT + nx * lat;
      const pz = r.z1 + (r.z2 - r.z1) * clampedT + nz * lat;

      if (!isWalkableAt(px, pz)) continue;
      const s = sampleWorldGeo(px, pz);
      if (!s.isLand || s.onBridge || s.landValue < 0.5 || s.region === 'desert_ruins') continue;
      if (Math.hypot(px - SPAWN_X, pz - SPAWN_Z) < 8.0) continue;
      if (collider.hasOverlap(px, pz, 0.28)) continue;

      const pebbleCol =
        s.biome === 'volcanic'
          ? 0x4b423f
          : s.biome === 'frost'
          ? 0x8ea0b2
          : pbIdx % 3 === 0
          ? 0x8c8273
          : pbIdx % 3 === 1
          ? 0xa19684
          : 0x736b5e;
      pebbles.push({
        x: px,
        z: pz,
        color: pebbleCol,
        scale: 0.72 + seeded(pbIdx * 17 + 5) * 0.85,
        rot: seeded(pbIdx * 23 + 9) * 6.28,
      });
    }
  }

  // 8. Scattered Small Ground Leaf Piles across Leafy Biomes (Blossom Plains, Swamp, South Plains, Steppes)
  for (let i = 0; i < 1800 && leafPiles.length < 520; i++) {
    const lx = (seeded(i * 11 + 501) - 0.5) * (WORLD_HALF_X * 1.9);
    const lz = (seeded(i * 11 + 502) - 0.5) * (WORLD_HALF_Z * 1.9);
    if (!isWalkableAt(lx, lz)) continue;

    const s = sampleWorldGeo(lx, lz);
    if (!s.isLand || s.onBridge || s.landValue < 0.52) continue;
    if (
      s.region !== 'blossom_plains' &&
      s.region !== 'swamp_forest' &&
      s.region !== 'south_plains' &&
      s.region !== 'archipelago' &&
      s.region !== 'steppes'
    ) {
      continue;
    }
    if (s.roadFactor > 0.68) continue; // Keep center of dirt roads clear while allowing edges
    if (isPointInSouthVillage(lx, lz)) continue;
    if (Math.hypot(lx - SPAWN_X, lz - SPAWN_Z) < 8.2) continue;
    if (isInsideBastionClearance(lx, lz, 0.5)) continue;
    if (pois.some((p) => Math.hypot(lx - p.x, lz - p.z) < 6.5)) continue;
    if (isNearBridgeOrEnd(lx, lz)) continue;
    if (collider.hasOverlap(lx, lz, 0.45)) continue;

    const lRoll = seeded(i * 17 + 77);
    let leafColor = 0xd97706;
    if (s.region === 'blossom_plains') {
      leafColor =
        lRoll < 0.28
          ? 0xe879a8
          : lRoll < 0.56
          ? 0xd97706
          : lRoll < 0.8
          ? 0xca8a04
          : 0x9a6b32;
    } else if (s.region === 'swamp_forest') {
      leafColor = lRoll < 0.5 ? 0x5c6b2d : 0x6b5335;
    } else {
      leafColor = lRoll < 0.5 ? 0xb47b2b : 0x8d6e38;
    }

    leafPiles.push({
      x: lx,
      z: lz,
      color: leafColor,
      scale: 1.05 + seeded(i * 19 + 3) * 0.6,
      rot: seeded(i * 29 + 7) * 6.28,
    });
  }

  // 9. Shoreline Reeds, Sedges & Smooth Riverbank Pebbles along gentle river & coastal margins
  for (let i = 0; i < 14000 && shoreReeds.length < 480; i++) {
    const sx = (seeded(i * 13 + 901) - 0.5) * (WORLD_HALF_X * 1.9);
    const sz = (seeded(i * 13 + 902) - 0.5) * (WORLD_HALF_Z * 1.9);
    if (!isWalkableAt(sx, sz)) continue;
    const s = sampleWorldGeo(sx, sz);
    if (!s.isLand || s.onBridge || s.roadFactor > 0.25) continue;
    // Target exact gentle walkable riverbank transition strip
    if (s.landValue < 0.44 || s.landValue > 0.505) continue;
    if (isNearBridgeOrEnd(sx, sz)) continue;
    if (collider.hasOverlap(sx, sz, 0.35)) continue;

    const rRoll = seeded(i * 17 + 907);
    if (
      s.region !== 'frost' &&
      s.region !== 'volcanic' &&
      s.region !== 'abyss_island' &&
      s.region !== 'sw_highlands' &&
      rRoll < 0.66
    ) {
      const reedCol =
        s.region === 'swamp_forest'
          ? 0x3b6928
          : rRoll < 0.33
          ? 0x4d7c2b
          : 0x6b8e36;
      shoreReeds.push({
        x: sx,
        z: sz,
        color: reedCol,
        scale: 0.78 + seeded(i * 23 + 3) * 0.52,
        rot: seeded(i * 29 + 5) * 6.28,
      });
    } else if (pebbles.length < 1100) {
      const pCol =
        s.biome === 'volcanic'
          ? 0x3d3533
          : s.biome === 'frost'
          ? 0x8da0b4
          : rRoll < 0.82
          ? 0x8a8478
          : 0xa49b89;
      pebbles.push({
        x: sx,
        z: sz,
        color: pCol,
        scale: 0.95 + seeded(i * 31 + 11) * 1.15,
        rot: seeded(i * 37 + 13) * 6.28,
      });
    }
  }

  // 10. Dedicated Dense Forest & Swamp Ecosystem Layout (Giant Mangrove Trees, Poison Pools, Roots, 3D Plants & Crow Perches)
  const swampPools: SwampPoolPlacement[] = [];
  const swampSurfaceRoots: SwampRootPlacement[] = [];
  const swampFerns: ScatterPlacement[] = [];
  const swampReeds: ScatterPlacement[] = [];
  const swampShrubs: ScatterPlacement[] = [];
  const swampLilyPads: ScatterPlacement[] = [];
  const swampCrows: SwampCrowPlacement[] = [];

  // 10b. Sculpted Poison Pools aligned with isHazardZoneAt === 'poison' across swamp_forest
  const poolCandidates: Array<[number, number]> = [];
  for (let gx = -196; gx <= -80; gx += 12) {
    for (let gz = -204; gz <= 4; gz += 12) {
      if (isHazardZoneAt(gx, gz) === 'poison') {
        poolCandidates.push([gx, gz]);
      }
    }
  }
  for (let idx = 0; idx < poolCandidates.length; idx++) {
    const [gx, gz] = poolCandidates[idx];
    const s = sampleWorldGeo(gx, gz);
    if (!s.isLand || s.onBridge || s.region !== 'swamp_forest' || s.roadFactor > 0.24 || s.landValue < 0.5) continue;
    if (pois.some((p) => Math.hypot(gx - p.x, gz - p.z) < 8.5)) continue;
    if (isInsideSwampCaveClearance(gx, gz, 2.5)) continue;
    if (Math.hypot(gx - -136, gz - -98) < 4.5) continue;
    if (swampPools.some((p) => Math.hypot(gx - p.x, gz - p.z) < 8.0)) continue;
    if (collider.hasOverlap(gx, gz, 1.35)) continue;
    swampPools.push({
      x: gx,
      z: gz,
      radius: 2.55 + seeded(idx * 43 + 1501) * 0.9,
      rot: seeded(idx * 29 + 1507) * Math.PI * 2,
      seed: idx * 17.3 + 5.1,
    });
  }

  // 10c. Serpentine Surface Roots snaking between giant mangrove trees and poison pools
  const swampTreeIndices: number[] = [];
  for (let i = 0; i < trees.length; i++) {
    if (trees[i].region === 'swamp_forest') swampTreeIndices.push(i);
  }
  for (let k = 0; k < swampTreeIndices.length && swampSurfaceRoots.length < 64; k++) {
    const t = trees[swampTreeIndices[k]];
    const rootsForTree = k % 2 === 0 ? 2 : 1;
    for (let rIdx = 0; rIdx < rootsForTree; rIdx++) {
      let ang = t.rot + rIdx * 2.65 + (seeded(k * 17 + rIdx * 31) - 0.5) * 0.9;
      const pts: Array<[number, number]> = [[t.x + Math.cos(ang) * 0.65, t.z + Math.sin(ang) * 0.65]];
      let cx = pts[0][0];
      let cz = pts[0][1];
      let valid = true;
      for (let seg = 1; seg <= 4; seg++) {
        ang += (seeded(k * 53 + rIdx * 19 + seg * 11) - 0.5) * 0.78;
        const step = 1.15 + seeded(k * 61 + seg * 7) * 0.55;
        cx += Math.cos(ang) * step;
        cz += Math.sin(ang) * step;
        const sample = sampleWorldGeo(cx, cz);
        if (!sample.isLand || sample.region !== 'swamp_forest' || sample.roadFactor > 0.34) {
          valid = seg >= 3;
          break;
        }
        pts.push([cx, cz]);
      }
      if (valid && pts.length >= 4) {
        swampSurfaceRoots.push({
          points: pts,
          radius: 0.14 + seeded(k * 23 + rIdx * 41) * 0.09,
        });
      }
    }
  }

  // 10d. Dense 3D Swamp Ferns, Low Shrubs, Bog Reeds & Floating Lily Pads
  const fernPalette = [0x2c5c26, 0x1f4520, 0x455f25, 0x345228, 0x264b22];
  const reedPalette = [0x335a24, 0x476828, 0x284b20, 0x566c2b];
  const shrubPalette = [0x23441d, 0x2f5322, 0x3c5823, 0x1b3818];
  const lilyPalette = [0x2e6426, 0x3b722b, 0x245420, 0x4b772e];

  // Cluster lush ferns & low shrubs around swamp tree roots and trunks
  for (let k = 0; k < swampTreeIndices.length; k++) {
    const t = trees[swampTreeIndices[k]];
    const fernRing = 5 + (k % 3);
    for (let f = 0; f < fernRing && swampFerns.length < 760; f++) {
      const ang = (f / fernRing) * Math.PI * 2 + seeded(k * 31 + f * 13) * 0.7;
      const dist = 1.45 * t.scale + seeded(k * 17 + f * 29) * 2.4;
      const fx = t.x + Math.cos(ang) * dist;
      const fz = t.z + Math.sin(ang) * dist;
      const s = sampleWorldGeo(fx, fz);
      if (!s.isLand || s.region !== 'swamp_forest' || s.roadFactor > 0.34 || s.landValue < 0.49) continue;
      if (isHazardZoneAt(fx, fz) === 'poison') continue;
      if (collider.hasOverlap(fx, fz, 0.32)) continue;
      swampFerns.push({
        x: fx,
        z: fz,
        color: fernPalette[(k + f) % fernPalette.length],
        scale: 0.82 + seeded(k * 41 + f * 7) * 0.72,
        rot: seeded(k * 53 + f * 19) * Math.PI * 2,
      });
    }

    for (let sh = 0; sh < 2 && swampShrubs.length < 320; sh++) {
      const ang = t.rot + sh * 3.1 + seeded(k * 67 + sh * 11) * 1.1;
      const dist = 1.85 * t.scale + seeded(k * 71 + sh * 23) * 2.2;
      const sx = t.x + Math.cos(ang) * dist;
      const sz = t.z + Math.sin(ang) * dist;
      const s = sampleWorldGeo(sx, sz);
      if (!s.isLand || s.region !== 'swamp_forest' || s.roadFactor > 0.3 || s.landValue < 0.5) continue;
      if (isHazardZoneAt(sx, sz) === 'poison') continue;
      if (collider.hasOverlap(sx, sz, 0.5)) continue;
      swampShrubs.push({
        x: sx,
        z: sz,
        color: shrubPalette[(k + sh) % shrubPalette.length],
        scale: 0.78 + seeded(k * 73 + sh * 17) * 0.68,
        rot: seeded(k * 79 + sh * 31) * Math.PI * 2,
      });
    }
  }

  // Fill additional forest floor ferns & shrubs organically between trees (keeping trails clear)
  for (let i = 0; i < 1600 && swampFerns.length < 860; i++) {
    const fx = -196 + seeded(i * 29 + 1601) * 116;
    const fz = -202 + seeded(i * 37 + 1602) * 204;
    const s = sampleWorldGeo(fx, fz);
    if (!s.isLand || s.onBridge || s.region !== 'swamp_forest' || s.roadFactor > 0.34 || s.landValue < 0.5) continue;
    if (isHazardZoneAt(fx, fz) === 'poison') continue;
    if (pois.some((p) => Math.hypot(fx - p.x, fz - p.z) < 6.4)) continue;
    if (collider.hasOverlap(fx, fz, 0.38)) continue;
    if (i % 4 === 0 && swampShrubs.length < 340) {
      swampShrubs.push({
        x: fx,
        z: fz,
        color: shrubPalette[i % shrubPalette.length],
        scale: 0.75 + seeded(i * 43 + 9) * 0.7,
        rot: seeded(i * 47 + 3) * Math.PI * 2,
      });
    } else {
      swampFerns.push({
        x: fx,
        z: fz,
        color: fernPalette[i % fernPalette.length],
        scale: 0.78 + seeded(i * 53 + 11) * 0.78,
        rot: seeded(i * 59 + 5) * Math.PI * 2,
      });
    }
  }

  // Ring every poison pool with marsh reeds, tall bog grass & floating lily pads
  for (let pIdx = 0; pIdx < swampPools.length; pIdx++) {
    const pool = swampPools[pIdx];
    const reedCount = 14 + (pIdx % 5);
    for (let r = 0; r < reedCount && swampReeds.length < 780; r++) {
      const ang = (r / reedCount) * Math.PI * 2 + (seeded(pIdx * 31 + r * 17) - 0.5) * 0.32;
      const radMult = 0.78 + seeded(pIdx * 41 + r * 13) * 0.42;
      const rx = pool.x + Math.cos(ang) * pool.radius * radMult;
      const rz = pool.z + Math.sin(ang) * pool.radius * radMult;
      const s = sampleWorldGeo(rx, rz);
      if (!s.isLand || s.region !== 'swamp_forest' || s.roadFactor > 0.36) continue;
      if (collider.hasOverlap(rx, rz, 0.25)) continue;
      swampReeds.push({
        x: rx,
        z: rz,
        color: reedPalette[(pIdx + r) % reedPalette.length],
        scale: 0.88 + seeded(pIdx * 47 + r * 19) * 0.65,
        rot: seeded(pIdx * 53 + r * 23) * Math.PI * 2,
      });
    }

    const padCount = 6 + (pIdx % 4);
    for (let lp = 0; lp < padCount && swampLilyPads.length < 260; lp++) {
      const ang = (lp / padCount) * Math.PI * 2 + seeded(pIdx * 61 + lp * 29) * 0.8;
      const dist = pool.radius * (0.16 + seeded(pIdx * 67 + lp * 11) * 0.58);
      swampLilyPads.push({
        x: pool.x + Math.cos(ang) * dist,
        z: pool.z + Math.sin(ang) * dist,
        color: lilyPalette[(pIdx + lp) % lilyPalette.length],
        scale: 0.72 + seeded(pIdx * 71 + lp * 17) * 0.62,
        rot: seeded(pIdx * 79 + lp * 13) * Math.PI * 2,
      });
    }
  }

  // Extra scattered marsh reed clumps in damp bog margins
  for (let i = 0; i < 600 && swampReeds.length < 860; i++) {
    const rx = -196 + seeded(i * 61 + 1701) * 116;
    const rz = -202 + seeded(i * 67 + 1702) * 204;
    const s = sampleWorldGeo(rx, rz);
    if (!s.isLand || s.onBridge || s.region !== 'swamp_forest' || s.roadFactor > 0.34) continue;
    if (s.landValue > 0.62 && isHazardZoneAt(rx, rz) !== 'poison') continue;
    if (collider.hasOverlap(rx, rz, 0.32)) continue;
    swampReeds.push({
      x: rx,
      z: rz,
      color: reedPalette[i % reedPalette.length],
      scale: 0.82 + seeded(i * 71 + 7) * 0.62,
      rot: seeded(i * 73 + 11) * Math.PI * 2,
    });
  }

  // 10e. Interactive Crows perched on low giant-tree branches & fallen mossy swamp logs
  const sortedSwampTreeIndices = [...swampTreeIndices].sort(
    (a, b) =>
      Math.hypot(trees[a].x - -136, trees[a].z - -98) - Math.hypot(trees[b].x - -136, trees[b].z - -98)
  );
  for (let i = 0; i < sortedSwampTreeIndices.length && swampCrows.length < 10; i++) {
    const tIdx = sortedSwampTreeIndices[i];
    const t = trees[tIdx];
    if (swampCrows.some((c) => Math.hypot(c.x - t.x, c.z - t.z) < 12.5)) continue;
    const yaw = Math.atan2(-136 - t.x, -98 - t.z) + (seeded(i * 37 + 1801) - 0.5) * 0.9;
    swampCrows.push({
      x: t.x,
      z: t.z,
      yaw,
      perchKind: 'branch',
      treeIdx: tIdx,
    });
  }
  for (let i = 0; i < 320 && swampCrows.length < 16; i++) {
    const lx = -188 + seeded(i * 41 + 1901) * 102;
    const lz = -190 + seeded(i * 43 + 1902) * 184;
    if (Math.hypot(lx - -136, lz - -98) < 4.5) continue;
    const s = sampleWorldGeo(lx, lz);
    if (!s.isLand || s.onBridge || s.region !== 'swamp_forest' || s.roadFactor > 0.34 || s.landValue < 0.53) continue;
    if (isHazardZoneAt(lx, lz) === 'poison') continue;
    if (pois.some((p) => Math.hypot(lx - p.x, lz - p.z) < 9.5)) continue;
    if (collider.hasOverlap(lx, lz, 1.85)) continue;
    if (swampCrows.some((c) => Math.hypot(c.x - lx, c.z - lz) < 14.0)) continue;
    swampCrows.push({
      x: lx,
      z: lz,
      yaw: seeded(i * 53 + 1907) * Math.PI * 2,
      perchKind: 'log',
      treeIdx: -1,
    });
  }

  // 11. Dedicated Praia Distante (sw_highlands) Coastal Palm Clusters & Giant Beached Whale Colliders
  const beachPalms: BeachPalmPlacement[] = [];
  for (let w = 0; w < DISTANT_BEACH_WHALE_COLLIDERS.length; w++) {
    const wc = DISTANT_BEACH_WHALE_COLLIDERS[w];
    registerObstacle(wc.x, wc.z, wc.r, wc.r + 1.2);
  }

  // Curated palm grove clusters positioned around the sandy outer rim so the central combat area stays open
  const palmClusterCenters: ReadonlyArray<[number, number, number]> = [
    [-158, 258, 3], // Western sandy dune rim
    [-156, 276, 3], // South-west sandy margin
    [-147, 232, 3], // North-west coastal pocket
    [-132, 224, 3], // North sandy cove overlooking the sea
    [-123, 240, 3], // North-east rim overlooking the shipwreck cove
    [-117, 276, 3], // South-east beach edge near the whale & bridge
  ];
  let palmSeedIdx = 0;
  for (let c = 0; c < palmClusterCenters.length; c++) {
    const [cx, cz, targetInCluster] = palmClusterCenters[c];
    let placedInCluster = 0;
    for (let attempt = 0; attempt < 28 && placedInCluster < targetInCluster; attempt++) {
      palmSeedIdx++;
      const ang = (attempt / 7) * Math.PI * 2 + seeded(palmSeedIdx * 19.3 + 2101) * 1.4;
      const dist = attempt === 0 ? 0.8 : 2.8 + seeded(palmSeedIdx * 23.7 + 2107) * 5.2;
      const px = cx + Math.cos(ang) * dist;
      const pz = cz + Math.sin(ang) * dist;

      if (!isWalkableAt(px, pz)) continue;
      const s = sampleWorldGeo(px, pz);
      if (!s.isLand || s.onBridge || s.region !== 'sw_highlands') continue;
      if (s.roadFactor > 0.24) continue;
      if (groundHeightAt(px, pz) < 0.08) continue;
      if (Math.hypot(px - PRAIA_DISTANTE_TP.x, pz - PRAIA_DISTANTE_TP.z) < 8.4) continue;
      if (Math.hypot(px - DISTANT_BEACH_WHALE.x, pz - DISTANT_BEACH_WHALE.z) < 9.2) continue;
      if (DISTANT_BEACH_CRAB_HOMES.some((ch) => Math.hypot(px - ch.x, pz - ch.z) < 2.4)) continue;
      if (pois.some((p) => Math.hypot(px - p.x, pz - p.z) < 7.0)) continue;
      if (isNearBridgeOrEnd(px, pz)) continue;
      if (placementGrid.hasOverlap(px, pz, 3.05)) continue;

      const scale = 0.86 + seeded(palmSeedIdx * 31.1 + 2113) * 0.34;
      const lean = 0.6 + seeded(palmSeedIdx * 37.9 + 2119) * 0.85;
      // Gently bias palm lean outward toward the ocean rim
      const outYaw = Math.atan2(px - -138, pz - 256) + (seeded(palmSeedIdx * 41.3) - 0.5) * 1.1;
      beachPalms.push({
        x: px,
        z: pz,
        scale,
        rot: outYaw,
        lean,
      });
      registerObstacle(px, pz, 0.52 * scale, 3.05);
      placedInCluster++;
    }
  }

  const layout: WorldLayoutData = {
    ruins,
    trees,
    pines,
    rocks,
    tombs,
    grass,
    flowers,
    mushrooms,
    pebbles,
    leafPiles,
    shoreReeds,
    swampPools,
    swampSurfaceRoots,
    swampFerns,
    swampReeds,
    swampShrubs,
    swampLilyPads,
    swampCrows,
    beachPalms,
    obstacles,
    collider,
  };
  if (pois === INITIAL_POIS) {
    cachedLayout = layout;
  }
  return layout;
}
