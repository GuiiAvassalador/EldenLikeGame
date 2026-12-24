import * as THREE from 'three';
import type { EnemyArchetype, Rarity } from './types';
import type { FogGateDoorSpec } from './bossFogGate';

/**
 * Overworld coordinates for the Swamp Cave Dungeon ("Caverna do Pântano")
 * Positioned in Floresta & Pântano, west of the main swamp road and just NW of the blue marker.
 */
export const SWAMP_CAVE_X = -158;
export const SWAMP_CAVE_Z = -76;
export const SWAMP_CAVE_EXTERIOR_DOOR_Z = 2.6;
export const SWAMP_CAVE_RETURN_Z = 6.2;

/**
 * Underground coordinate origin (isolated from Overworld and Dungeon 1 at X=1400).
 */
export const SWAMP_CAVE_ORIGIN_X = 1800;
export const SWAMP_CAVE_ORIGIN_Z = 0;

export const SWAMP_CAVE_BOUNDS = {
  minX: -60,
  maxX: 62,
  minZ: -46,
  maxZ: 46,
} as const;

export const SWAMP_CAVE_EXIT_LOCAL = { x: -30.5, z: 40.5 };
export const SWAMP_CAVE_SPAWN_LOCAL = { x: -34.0, z: 34.5 };
export const SWAMP_CAVE_ALTAR_LOCAL = { x: -2.0, z: -13.0 };
export const SWAMP_CAVE_ALTAR_CHEST_LOCAL = { x: -2.0, y: 1.73, z: -14.35 };
export const SWAMP_CAVE_POOL_CHEST_LOCAL = { x: 52.8, y: 0.24, z: -38.4, yaw: -Math.PI * 0.72 };
export const SWAMP_CAVE_BOSS_CENTER_LOCAL = { x: 34.5, z: -20.5 };
export const SWAMP_CAVE_BOSS_FLAME_LOCAL = { x: 32.5, z: -16.5 };

export interface CaveCapsule {
  ax: number;
  az: number;
  bx: number;
  bz: number;
  r: number;
  zone?: 'normal' | 'biolum' | 'roots' | 'ruins' | 'boss';
}

export interface CaveChamber {
  cx: number;
  cz: number;
  r: number;
  zone?: 'normal' | 'biolum' | 'roots' | 'ruins' | 'boss';
}

export interface CaveWaterPool {
  cx: number;
  cz: number;
  rx: number;
  rz: number;
  rot?: number;
}

export interface CaveBrazierSpec {
  lx: number;
  lz: number;
  scale?: number;
}

export interface CavePlankBridgeSpec {
  lx: number;
  lz: number;
  length: number;
  width: number;
  yaw: number;
}

export interface SwampCaveEnemySpawn {
  id: string;
  archetype: EnemyArchetype;
  lx: number;
  lz: number;
  isElite?: boolean;
}

export interface SwampCaveTreasureSpec {
  id: string;
  lx: number;
  lz: number;
  kind: 'loot' | 'gold' | 'potion';
  rarity: Rarity;
  amount?: number;
}

/**
 * Organic interconnected cave tunnel capsules (navigable layout preserved intact).
 */
export const SWAMP_CAVE_CAPSULES: CaveCapsule[] = [
  // SW entrance tunnel & camp
  { ax: -30.5, az: 41.5, bx: -34.5, bz: 33.5, r: 4.0 },
  { ax: -34.5, az: 33.5, bx: -46.5, bz: 30.5, r: 4.8 },
  { ax: -46.5, az: 30.5, bx: -48.5, bz: 37.0, r: 3.6 },
  { ax: -36.0, az: 32.0, bx: -38.5, bz: 12.5, r: 3.9 },
  { ax: -38.5, az: 12.5, bx: -46.0, bz: 2.0, r: 4.1 },

  // Western climb into NW bioluminescent emerald wing
  { ax: -46.0, az: 2.0, bx: -44.5, bz: -12.0, r: 4.0, zone: 'biolum' },
  { ax: -44.5, az: -12.0, bx: -49.5, bz: -26.0, r: 4.4, zone: 'biolum' },
  { ax: -49.5, az: -26.0, bx: -45.5, bz: -36.0, r: 4.6, zone: 'biolum' },
  { ax: -45.5, az: -36.0, bx: -31.0, bz: -37.5, r: 4.5, zone: 'biolum' },
  { ax: -31.0, az: -37.5, bx: -21.5, bz: -33.0, r: 4.6, zone: 'biolum' },
  // NW inner loop (around rock island)
  { ax: -44.5, az: -15.5, bx: -32.5, bz: -21.0, r: 4.2, zone: 'biolum' },
  { ax: -32.5, az: -21.0, bx: -24.5, bz: -32.5, r: 4.3, zone: 'biolum' },
  // NW-to-Root connector
  { ax: -21.5, az: -33.0, bx: -11.0, bz: -31.5, r: 3.5, zone: 'roots' },
  { ax: -11.0, az: -31.5, bx: -2.0, bz: -26.0, r: 3.6, zone: 'roots' },

  // West-central branch to flooded basin
  { ax: -38.5, az: 12.5, bx: -23.5, bz: 4.5, r: 3.8 },
  { ax: -23.5, az: 4.5, bx: -19.5, bz: -12.0, r: 3.7 },
  // Root tunnels curving NE from flooded basin
  { ax: -19.5, az: -12.0, bx: -11.5, bz: -22.5, r: 4.2, zone: 'roots' },
  { ax: -11.5, az: -22.5, bx: 1.5, bz: -30.5, r: 4.4, zone: 'roots' },
  { ax: 1.5, az: -30.5, bx: 13.0, bz: -36.5, r: 4.6, zone: 'roots' },
  { ax: -6.5, az: -22.5, bx: 7.5, bz: -20.5, r: 3.9, zone: 'roots' },
  { ax: 7.5, az: -20.5, bx: 18.5, bz: -23.5, r: 3.8, zone: 'roots' },
  { ax: 13.0, az: -36.5, bx: 24.5, bz: -29.0, r: 4.5, zone: 'boss' },

  // SW-to-South-Central flooded cross tunnel
  { ax: -36.5, az: 16.5, bx: -21.0, bz: 26.5, r: 3.6 },
  { ax: -21.0, az: 26.5, bx: -6.0, bz: 25.0, r: 3.7 },
  // Southern curved under-loop
  { ax: -16.5, az: 35.5, bx: -4.0, bz: 38.5, r: 3.7 },
  { ax: -4.0, az: 38.5, bx: 9.0, bz: 34.5, r: 3.8 },
  { ax: 9.0, az: 34.5, bx: 17.0, bz: 26.5, r: 3.6 },
  { ax: 17.0, az: 26.5, bx: 31.5, bz: 22.5, r: 3.8 },

  // Central ancient ruins corridor & stepped altar spur
  { ax: 0.5, az: 34.5, bx: 0.5, bz: 15.0, r: 4.4, zone: 'ruins' },
  { ax: 0.5, az: 15.0, bx: -2.0, bz: -11.0, r: 4.2, zone: 'ruins' },

  // Central-east plank bridge camp island
  { ax: 24.5, az: -11.5, bx: 23.0, bz: -2.0, r: 3.2 },
  { ax: 23.0, az: -2.0, bx: 15.5, bz: 11.5, r: 4.6 },
  { ax: 21.5, az: 7.5, bx: 33.5, bz: 6.5, r: 3.3 },
  { ax: 33.5, az: 6.5, bx: 41.5, bz: 14.5, r: 3.6 },

  // NE Boss Chamber & upper-east stone annex
  { ax: 24.5, az: -29.0, bx: 41.5, bz: -27.0, r: 6.4, zone: 'boss' },
  { ax: 33.0, az: -26.0, bx: 35.5, bz: -14.5, r: 7.0, zone: 'boss' },
  { ax: 41.5, az: -27.0, bx: 48.0, bz: -34.5, r: 4.4, zone: 'ruins' },
  { ax: 48.0, az: -34.5, bx: 55.0, bz: -40.5, r: 3.4, zone: 'ruins' },

  // Eastern gallery connecting NE boss flank to SE ancient ruin hall
  { ax: 43.0, az: -22.5, bx: 50.0, bz: -10.5, r: 3.6 },
  { ax: 50.0, az: -10.5, bx: 51.0, bz: 6.5, r: 4.0, zone: 'ruins' },
  { ax: 51.0, az: 6.5, bx: 44.5, bz: 18.5, r: 4.4, zone: 'ruins' },
  { ax: 44.5, az: 18.5, bx: 41.5, bz: 33.5, r: 5.5, zone: 'ruins' },
];

export const SWAMP_CAVE_CHAMBERS: CaveChamber[] = [
  { cx: -43.0, cz: 32.5, r: 6.6 },
  { cx: -33.5, cz: 35.0, r: 5.4 },
  { cx: -46.0, cz: -31.0, r: 6.2, zone: 'biolum' },
  { cx: -27.0, cz: -34.5, r: 6.0, zone: 'biolum' },
  { cx: -32.5, cz: -21.0, r: 5.2, zone: 'biolum' },
  { cx: -22.0, cz: 3.5, r: 8.6 },
  { cx: -2.0, cz: -8.5, r: 6.4, zone: 'ruins' },
  { cx: 1.5, cz: 27.5, r: 6.8, zone: 'ruins' },
  { cx: 11.5, cz: -33.5, r: 6.2, zone: 'roots' },
  { cx: 18.0, cz: 7.0, r: 6.8 },
  { cx: 34.5, cz: -20.5, r: 10.6, zone: 'boss' },
  { cx: 29.0, cz: -26.5, r: 7.4, zone: 'boss' },
  { cx: 43.0, cz: -32.5, r: 6.2, zone: 'ruins' },
  { cx: 41.5, cz: 23.0, r: 7.8, zone: 'ruins' },
  { cx: 39.5, cz: 34.5, r: 6.6, zone: 'ruins' },
];

export const SWAMP_CAVE_WATER_POOLS: CaveWaterPool[] = [
  { cx: -22.0, cz: 3.5, rx: 10.5, rz: 9.2, rot: 0.25 },
  { cx: -38.0, cz: -24.0, rx: 7.2, rz: 6.0, rot: -0.35 },
  { cx: -46.5, cz: -14.5, rx: 4.8, rz: 6.2, rot: 0.15 },
  { cx: -28.0, cz: 21.5, rx: 6.5, rz: 4.2, rot: 0.48 },
  { cx: -14.0, cz: 27.0, rx: 6.0, rz: 4.5, rot: -0.2 },
  { cx: -5.5, cz: 38.0, rx: 9.2, rz: 4.6, rot: 0.1 },
  { cx: 14.5, cz: 30.0, rx: 7.5, rz: 5.0, rot: -0.45 },
  { cx: 26.5, cz: 24.0, rx: 6.8, rz: 4.8, rot: -0.2 },
  { cx: 3.8, cz: -4.0, rx: 4.4, rz: 6.2, rot: 0.12 },
  { cx: 23.8, cz: -4.5, rx: 4.8, rz: 4.4, rot: 0.2 },
  { cx: 29.0, cz: 7.2, rx: 4.5, rz: 3.8, rot: -0.25 },
  { cx: 14.2, cz: 12.2, rx: 4.2, rz: 3.6, rot: 0.3 },
  { cx: 15.5, cz: -22.5, rx: 6.0, rz: 4.6, rot: -0.3 },
  { cx: 48.0, cz: -15.0, rx: 5.5, rz: 7.5, rot: 0.18 },
  { cx: 50.5, cz: -36.0, rx: 5.2, rz: 4.4, rot: 0.35 },
  { cx: 49.5, cz: 22.5, rx: 6.2, rz: 9.5, rot: -0.1 },
];

export const SWAMP_CAVE_BRAZIERS: CaveBrazierSpec[] = [];

export interface CaveFloorRockSpec {
  lx: number;
  lz: number;
  radius: number;
  height: number;
  kind: 'boulder' | 'pointed' | 'cluster';
  yaw: number;
  colliderRadius: number;
}

/**
 * Curated standalone floor boulders & pointed rock spires placed inside wider chambers
 * and open bends (carefully clear of spawn, exit, altar, bridges, and narrow paths).
 */
export const SWAMP_CAVE_FLOOR_ROCKS: CaveFloorRockSpec[] = [
  // SW entrance & camp chambers
  { lx: -41.4, lz: 35.8, radius: 1.25, height: 1.75, kind: 'pointed', yaw: 0.4, colliderRadius: 1.05 },
  { lx: -38.8, lz: 29.4, radius: 1.38, height: 1.15, kind: 'boulder', yaw: 1.7, colliderRadius: 1.15 },
  { lx: -44.2, lz: 29.0, radius: 1.05, height: 1.45, kind: 'cluster', yaw: 2.4, colliderRadius: 0.9 },
  // Western corridor & NW bioluminescent chambers
  { lx: -41.2, lz: 15.8, radius: 1.1, height: 1.55, kind: 'pointed', yaw: 0.9, colliderRadius: 0.9 },
  { lx: -43.0, lz: -28.0, radius: 1.35, height: 1.9, kind: 'pointed', yaw: 2.1, colliderRadius: 1.1 },
  { lx: -29.4, lz: -36.8, radius: 1.45, height: 1.25, kind: 'boulder', yaw: 0.5, colliderRadius: 1.2 },
  { lx: -35.2, lz: -22.6, radius: 1.15, height: 1.6, kind: 'cluster', yaw: 3.8, colliderRadius: 0.95 },
  // West-central flooded basin (emerging moss-topped rocks)
  { lx: -25.2, lz: 1.2, radius: 1.55, height: 1.45, kind: 'boulder', yaw: 1.2, colliderRadius: 1.28 },
  { lx: -18.0, lz: 6.2, radius: 1.3, height: 1.85, kind: 'pointed', yaw: 2.9, colliderRadius: 1.05 },
  { lx: -20.8, lz: -1.4, radius: 1.15, height: 1.1, kind: 'cluster', yaw: 4.5, colliderRadius: 0.95 },
  // Southern loop & central-south chamber
  { lx: -1.8, lz: 25.2, radius: 1.42, height: 1.2, kind: 'boulder', yaw: 0.8, colliderRadius: 1.18 },
  { lx: 4.9, lz: 29.4, radius: 1.28, height: 1.82, kind: 'pointed', yaw: 1.9, colliderRadius: 1.05 },
  { lx: -12.8, lz: 37.2, radius: 1.12, height: 1.55, kind: 'pointed', yaw: 3.1, colliderRadius: 0.92 },
  // Central altar chamber flanks (well clear of altar & center path)
  { lx: -5.6, lz: -9.0, radius: 1.25, height: 1.75, kind: 'pointed', yaw: 0.3, colliderRadius: 1.02 },
  { lx: 2.1, lz: -7.4, radius: 1.32, height: 1.18, kind: 'boulder', yaw: 2.5, colliderRadius: 1.08 },
  { lx: -2.6, lz: 12.6, radius: 1.1, height: 1.45, kind: 'cluster', yaw: 1.4, colliderRadius: 0.9 },
  // Northern root chamber
  { lx: 10.4, lz: -31.6, radius: 1.48, height: 1.32, kind: 'boulder', yaw: 3.4, colliderRadius: 1.22 },
  { lx: 14.5, lz: -35.8, radius: 1.22, height: 1.78, kind: 'pointed', yaw: 0.7, colliderRadius: 1.0 },
  { lx: -7.5, lz: -28.4, radius: 1.12, height: 1.52, kind: 'pointed', yaw: 4.1, colliderRadius: 0.92 },
  // Central-east island chamber
  { lx: 20.0, lz: 4.2, radius: 1.45, height: 1.25, kind: 'boulder', yaw: 1.6, colliderRadius: 1.2 },
  { lx: 14.6, lz: 5.4, radius: 1.2, height: 1.68, kind: 'pointed', yaw: 2.8, colliderRadius: 0.98 },
  // NE Boss Chamber perimeter landmarks (leaving center arena open for combat)
  { lx: 26.8, lz: -22.2, radius: 1.48, height: 2.05, kind: 'pointed', yaw: 0.6, colliderRadius: 1.22 },
  { lx: 38.8, lz: -27.2, radius: 1.55, height: 1.42, kind: 'boulder', yaw: 2.2, colliderRadius: 1.28 },
  { lx: 41.2, lz: -16.8, radius: 1.42, height: 1.98, kind: 'pointed', yaw: 3.9, colliderRadius: 1.15 },
  { lx: 30.8, lz: -12.8, radius: 1.35, height: 1.28, kind: 'cluster', yaw: 1.1, colliderRadius: 1.12 },
  { lx: 35.0, lz: -29.4, radius: 1.25, height: 1.72, kind: 'pointed', yaw: 5.0, colliderRadius: 1.02 },
  // NE annex & eastern gallery
  { lx: 45.4, lz: -30.6, radius: 1.28, height: 1.8, kind: 'pointed', yaw: 1.8, colliderRadius: 1.04 },
  { lx: 48.2, lz: 4.5, radius: 1.18, height: 1.55, kind: 'cluster', yaw: 3.3, colliderRadius: 0.95 },
  // SE chamber
  { lx: 37.2, lz: 21.6, radius: 1.52, height: 1.38, kind: 'boulder', yaw: 0.9, colliderRadius: 1.24 },
  { lx: 45.0, lz: 25.4, radius: 1.36, height: 1.92, kind: 'pointed', yaw: 2.6, colliderRadius: 1.12 },
  { lx: 40.0, lz: 17.8, radius: 1.2, height: 1.48, kind: 'cluster', yaw: 4.4, colliderRadius: 0.98 },
  { lx: 44.0, lz: 32.2, radius: 1.28, height: 1.76, kind: 'pointed', yaw: 1.3, colliderRadius: 1.04 },
];

export const SWAMP_CAVE_PLANK_BRIDGES: CavePlankBridgeSpec[] = [
  { lx: 23.6, lz: -4.2, length: 5.4, width: 2.35, yaw: 0.18 },
  { lx: 28.6, lz: 7.0, length: 5.2, width: 2.25, yaw: Math.PI * 0.5 - 0.12 },
  { lx: -31.8, lz: -21.2, length: 4.0, width: 1.85, yaw: 0.65 },
];

export const SWAMP_CAVE_BOSS_FOG_GATES: FogGateDoorSpec[] = [
  {
    id: 'swamp_boss_gate_west',
    worldX: SWAMP_CAVE_ORIGIN_X + 18.0,
    worldZ: SWAMP_CAVE_ORIGIN_Z - 23.5,
    span: 7.4,
    height: 4.4,
    orientation: 'z',
  },
  {
    id: 'swamp_boss_gate_nw',
    worldX: SWAMP_CAVE_ORIGIN_X + 21.5,
    worldZ: SWAMP_CAVE_ORIGIN_Z - 31.5,
    span: 7.6,
    height: 4.4,
    orientation: 'z',
  },
  {
    id: 'swamp_boss_gate_south',
    worldX: SWAMP_CAVE_ORIGIN_X + 24.5,
    worldZ: SWAMP_CAVE_ORIGIN_Z - 9.5,
    span: 6.4,
    height: 4.4,
    orientation: 'x',
  },
  {
    id: 'swamp_boss_gate_east',
    worldX: SWAMP_CAVE_ORIGIN_X + 46.5,
    worldZ: SWAMP_CAVE_ORIGIN_Z - 14.5,
    span: 6.8,
    height: 4.4,
    orientation: 'x',
  },
];

export const SWAMP_CAVE_BOSS_TRIGGER_BOUNDS = {
  minLocalX: 23.0,
  maxLocalX: 46.5,
  minLocalZ: -31.5,
  maxLocalZ: -10.5,
} as const;

export const SWAMP_CAVE_ENEMY_SPAWNS: SwampCaveEnemySpawn[] = [
  // Entrance & West Flooded Basin (1 Ghost + pair of Clot Hosts)
  { id: 'sc_ghost_entrance', archetype: 'swamp_cave_ghost', lx: -37.2, lz: 19.5 },
  { id: 'sc_clot_west_1', archetype: 'swamp_clot_host', lx: -24.0, lz: 5.2 },
  { id: 'sc_clot_west_2', archetype: 'swamp_clot_host', lx: -21.0, lz: 1.8 },
  // NW Bioluminescent Chambers (1 Ghost + pair of Clot Hosts)
  { id: 'sc_ghost_nw', archetype: 'swamp_cave_ghost', lx: -32.5, lz: -21.0 },
  { id: 'sc_clot_nw_1', archetype: 'swamp_clot_host', lx: -33.2, lz: -33.5 },
  { id: 'sc_clot_nw_2', archetype: 'swamp_clot_host', lx: -27.8, lz: -32.2 },
  // Southern Chamber, Altar & Northern Roots (1 Ghost + 3 Clot Hosts)
  { id: 'sc_clot_south_1', archetype: 'swamp_clot_host', lx: 1.2, lz: 26.8 },
  { id: 'sc_clot_south_2', archetype: 'swamp_clot_host', lx: -0.6, lz: 29.6 },
  { id: 'sc_ghost_altar', archetype: 'swamp_cave_ghost', lx: -2.0, lz: -2.5 },
  { id: 'sc_clot_roots', archetype: 'swamp_clot_host', lx: 10.6, lz: -34.2 },
  // Central-East Island & SE Ruins Chamber (1 Ghost + 3 Clot Hosts)
  { id: 'sc_clot_island', archetype: 'swamp_clot_host', lx: 18.2, lz: 8.8 },
  { id: 'sc_ghost_east', archetype: 'swamp_cave_ghost', lx: 41.2, lz: 23.0 },
  { id: 'sc_clot_se_1', archetype: 'swamp_clot_host', lx: 42.6, lz: 21.2 },
  { id: 'sc_clot_se_2', archetype: 'swamp_clot_host', lx: 38.6, lz: 25.0 },
];

export const SWAMP_CAVE_TREASURES: SwampCaveTreasureSpec[] = [
  { id: 'sc_tr_sw_camp', lx: -47.0, lz: 34.0, kind: 'gold', rarity: 'common', amount: 38 },
  { id: 'sc_tr_nw_fungi', lx: -46.5, lz: -32.0, kind: 'loot', rarity: 'rare' },
  { id: 'sc_tr_nw_nook', lx: -27.8, lz: -22.2, kind: 'potion', rarity: 'common' },
  { id: 'sc_tr_altar', lx: -2.0, lz: -7.2, kind: 'loot', rarity: 'rare' },
  { id: 'sc_tr_island', lx: 15.8, lz: 10.0, kind: 'gold', rarity: 'common', amount: 55 },
  { id: 'sc_tr_se_gazebo', lx: 39.2, lz: 33.8, kind: 'loot', rarity: 'epic' },
  { id: 'sc_tr_ne_annex', lx: 50.8, lz: -36.8, kind: 'gold', rarity: 'common', amount: 65 },
];

// ---------------------------------------------------------------------------
// Analytical Cave & Water SDFs (100% preserved navigation + smooth water contour)
// ---------------------------------------------------------------------------

function sdSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const pax = px - ax;
  const paz = pz - az;
  const bax = bx - ax;
  const baz = bz - az;
  const denom = bax * bax + baz * baz;
  const h = denom > 0.0001 ? Math.max(0, Math.min(1, (pax * bax + paz * baz) / denom)) : 0;
  return Math.hypot(pax - bax * h, paz - baz * h);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export function sampleSwampCaveSDF(lx: number, lz: number): number {
  let d = 999;

  for (let i = 0; i < SWAMP_CAVE_CAPSULES.length; i++) {
    const c = SWAMP_CAVE_CAPSULES[i];
    const cd = sdSegment(lx, lz, c.ax, c.az, c.bx, c.bz) - c.r;
    if (cd < d) d = cd;
  }
  for (let i = 0; i < SWAMP_CAVE_CHAMBERS.length; i++) {
    const ch = SWAMP_CAVE_CHAMBERS[i];
    const cd = Math.hypot(lx - ch.cx, lz - ch.cz) - ch.r;
    if (cd < d) d = cd;
  }

  const wobble =
    Math.sin(lx * 0.43 + lz * 0.37) * 0.42 +
    Math.cos(lx * 0.81 - lz * 0.67) * 0.22;

  return d + wobble;
}

export function isPointInSwampCaveLocal(lx: number, lz: number, margin = 0): boolean {
  return sampleSwampCaveSDF(lx, lz) <= -margin;
}

/**
 * Smooth continuous normalized water distance (< 0 inside pool, > 0 outside pool).
 * Eliminates all square grid stair-steps along water margins.
 */
function sampleWaterFieldLocal(lx: number, lz: number): number {
  const wobble =
    Math.sin(lx * 0.48 - lz * 0.41) * 0.13 +
    Math.cos(lx * 0.88 + lz * 0.73) * 0.07 +
    Math.sin(lx * 1.45 + lz * 1.2) * 0.035;
  let minVal = 99;
  for (let i = 0; i < SWAMP_CAVE_WATER_POOLS.length; i++) {
    const p = SWAMP_CAVE_WATER_POOLS[i];
    let dx = lx - p.cx;
    let dz = lz - p.cz;
    if (p.rot) {
      const c = Math.cos(p.rot);
      const s = Math.sin(p.rot);
      const rx = dx * c - dz * s;
      const rz = dx * s + dz * c;
      dx = rx;
      dz = rz;
    }
    const q = Math.sqrt((dx * dx) / (p.rx * p.rx) + (dz * dz) / (p.rz * p.rz)) - 1.0 + wobble;
    if (q < minVal) minVal = q;
  }
  return minVal;
}

/**
 * Analytical sculpted cave floor & rock cliff surface elevation at local (lx, lz).
 * Used identically by terrain mesh, wall rocks, tree roots, floor boulders, and grass so nothing floats.
 */
function sampleSwampCaveSurfaceY(lx: number, lz: number): number {
  const sdf = sampleSwampCaveSDF(lx, lz);
  const micro =
    Math.sin(lx * 0.68 + lz * 0.52) * 0.04 + Math.cos(lx * 1.15 - lz * 0.88) * 0.025;
  if (sdf <= 0) {
    const waterField = sampleWaterFieldLocal(lx, lz);
    const waterDepth = smoothstep(0.16, -0.35, waterField);
    return -0.22 * waterDepth + micro * (0.45 - waterDepth * 0.25);
  }
  if (sdf < 3.6) {
    const t = Math.min(1, sdf / 2.2);
    const crag =
      Math.sin(lx * 0.78 - lz * 0.62) * 0.34 +
      Math.cos(lx * 1.35 + lz * 1.05) * 0.20;
    return Math.pow(t, 0.65) * 3.9 + crag * t;
  }
  return 3.4;
}

export function isPointInSwampCaveWaterLocal(lx: number, lz: number): boolean {
  if (sampleSwampCaveSDF(lx, lz) > 0.35) return false;
  for (let i = 0; i < SWAMP_CAVE_PLANK_BRIDGES.length; i++) {
    const b = SWAMP_CAVE_PLANK_BRIDGES[i];
    const dx = lx - b.lx;
    const dz = lz - b.lz;
    const cos = Math.cos(-b.yaw);
    const sin = Math.sin(-b.yaw);
    const rx = dx * cos - dz * sin;
    const rz = dx * sin + dz * cos;
    if (Math.abs(rx) <= b.width * 0.56 && Math.abs(rz) <= b.length * 0.52) {
      return false;
    }
  }
  return sampleWaterFieldLocal(lx, lz) < 0;
}

export function isPointInSwampCaveWater(wx: number, wz: number): boolean {
  if (Math.abs(wx - SWAMP_CAVE_ORIGIN_X) > 75) return false;
  return isPointInSwampCaveWaterLocal(wx - SWAMP_CAVE_ORIGIN_X, wz - SWAMP_CAVE_ORIGIN_Z);
}

interface SwampCaveRockCollider {
  x: number;
  z: number;
  r: number;
  qId: number;
}

const SWAMP_CAVE_COLLIDER_CELL = 4.0;
const swampCaveRockGrid = new Map<number, SwampCaveRockCollider[]>();
let swampCaveRockColliderCount = 0;
let swampCaveRockQuerySeq = 0;

function swampCaveCellKey(cx: number, cz: number): number {
  return (cx + 256) * 1024 + (cz + 256);
}

function resetSwampCaveRockColliders(): void {
  swampCaveRockGrid.clear();
  swampCaveRockColliderCount = 0;
  swampCaveRockQuerySeq = 0;
}

function registerSwampCaveRockCollider(x: number, z: number, r: number): void {
  if (r <= 0.15) return;
  const col: SwampCaveRockCollider = { x, z, r, qId: 0 };
  const minCx = Math.floor((x - r) / SWAMP_CAVE_COLLIDER_CELL);
  const maxCx = Math.floor((x + r) / SWAMP_CAVE_COLLIDER_CELL);
  const minCz = Math.floor((z - r) / SWAMP_CAVE_COLLIDER_CELL);
  const maxCz = Math.floor((z + r) / SWAMP_CAVE_COLLIDER_CELL);
  for (let cz = minCz; cz <= maxCz; cz++) {
    for (let cx = minCx; cx <= maxCx; cx++) {
      const key = swampCaveCellKey(cx, cz);
      let bucket = swampCaveRockGrid.get(key);
      if (!bucket) {
        bucket = [];
        swampCaveRockGrid.set(key, bucket);
      }
      bucket.push(col);
    }
  }
  swampCaveRockColliderCount++;
}

function resolveRockGridPush(
  lx: number,
  lz: number,
  actorRadius: number
): { lx: number; lz: number; worstPen: number } {
  let outX = lx;
  let outZ = lz;
  let worstPen = 0;

  const qId = ++swampCaveRockQuerySeq;
  const baseCx = Math.floor(outX / SWAMP_CAVE_COLLIDER_CELL);
  const baseCz = Math.floor(outZ / SWAMP_CAVE_COLLIDER_CELL);

  for (let dzCell = -1; dzCell <= 1; dzCell++) {
    for (let dxCell = -1; dxCell <= 1; dxCell++) {
      const bucket = swampCaveRockGrid.get(swampCaveCellKey(baseCx + dxCell, baseCz + dzCell));
      if (!bucket) continue;
      for (let i = 0; i < bucket.length; i++) {
        const ob = bucket[i];
        if (ob.qId === qId) continue;
        ob.qId = qId;

        const dx = outX - ob.x;
        const dz = outZ - ob.z;
        const minD = ob.r + actorRadius;
        const dSq = dx * dx + dz * dz;
        if (dSq < minD * minD) {
          const d = Math.max(0.001, Math.sqrt(dSq));
          const pen = minD - d;
          if (pen > worstPen) worstPen = pen;
          const push = pen + 0.004;
          outX += (dx / d) * push;
          outZ += (dz / d) * push;
        }
      }
    }
  }

  return { lx: outX, lz: outZ, worstPen };
}

function isPointEmbeddedInRockGrid(lx: number, lz: number, actorRadius: number, tolerance = 0.14): boolean {
  const qId = ++swampCaveRockQuerySeq;
  const baseCx = Math.floor(lx / SWAMP_CAVE_COLLIDER_CELL);
  const baseCz = Math.floor(lz / SWAMP_CAVE_COLLIDER_CELL);
  for (let dzCell = -1; dzCell <= 1; dzCell++) {
    for (let dxCell = -1; dxCell <= 1; dxCell++) {
      const bucket = swampCaveRockGrid.get(swampCaveCellKey(baseCx + dxCell, baseCz + dzCell));
      if (!bucket) continue;
      for (let i = 0; i < bucket.length; i++) {
        const ob = bucket[i];
        if (ob.qId === qId) continue;
        ob.qId = qId;
        const dx = lx - ob.x;
        const dz = lz - ob.z;
        const minD = Math.max(0.05, ob.r + actorRadius - tolerance);
        if (dx * dx + dz * dz < minD * minD) return true;
      }
    }
  }
  return false;
}

export function resolveSwampCaveMove(
  curX: number,
  curZ: number,
  nextX: number,
  nextZ: number,
  actorRadius: number,
  sealedGateIds?: ReadonlySet<string>
): { x: number; z: number } {
  let lx = nextX - SWAMP_CAVE_ORIGIN_X;
  let lz = nextZ - SWAMP_CAVE_ORIGIN_Z;
  const curLx = curX - SWAMP_CAVE_ORIGIN_X;
  const curLz = curZ - SWAMP_CAVE_ORIGIN_Z;

  if (sealedGateIds && sealedGateIds.size > 0) {
    for (let i = 0; i < SWAMP_CAVE_BOSS_FOG_GATES.length; i++) {
      const gate = SWAMP_CAVE_BOSS_FOG_GATES[i];
      if (!sealedGateIds.has(gate.id)) continue;
      const glx = gate.worldX - SWAMP_CAVE_ORIGIN_X;
      const glz = gate.worldZ - SWAMP_CAVE_ORIGIN_Z;
      const halfSpan = gate.span * 0.54;
      const halfThick = 0.55 + actorRadius;
      if (gate.orientation === 'x') {
        if (Math.abs(lx - glx) < halfSpan && Math.abs(lz - glz) < halfThick) {
          lz = curLz >= glz ? glz + halfThick : glz - halfThick;
        }
      } else {
        if (Math.abs(lz - glz) < halfSpan && Math.abs(lx - glx) < halfThick) {
          lx = curLx >= glx ? glx + halfThick : glx - halfThick;
        }
      }
    }
  }

  const useSpatialGrid = swampCaveRockColliderCount > 0;
  let fallbackProps: Array<{ x: number; z: number; r: number }> | null = null;
  if (!useSpatialGrid) {
    fallbackProps = [{ x: SWAMP_CAVE_ALTAR_LOCAL.x, z: SWAMP_CAVE_ALTAR_LOCAL.z - 1.2, r: 2.2 }];
    for (let i = 0; i < SWAMP_CAVE_FLOOR_ROCKS.length; i++) {
      const rk = SWAMP_CAVE_FLOOR_ROCKS[i];
      fallbackProps.push({ x: rk.lx, z: rk.lz, r: rk.colliderRadius });
    }
  }

  const eps = 0.22;
  const margin = actorRadius + 0.2;
  for (let pass = 0; pass < 5; pass++) {
    if (useSpatialGrid) {
      const pushed = resolveRockGridPush(lx, lz, actorRadius);
      lx = pushed.lx;
      lz = pushed.lz;
    } else if (fallbackProps) {
      for (let i = 0; i < fallbackProps.length; i++) {
        const ob = fallbackProps[i];
        const dx = lx - ob.x;
        const dz = lz - ob.z;
        const minD = ob.r + actorRadius;
        const dSq = dx * dx + dz * dz;
        if (dSq < minD * minD) {
          const d = Math.max(0.001, Math.sqrt(dSq));
          const push = minD - d + 0.004;
          lx += (dx / d) * push;
          lz += (dz / d) * push;
        }
      }
    }

    const d = sampleSwampCaveSDF(lx, lz);
    if (d > -margin) {
      const gx = sampleSwampCaveSDF(lx + eps, lz) - sampleSwampCaveSDF(lx - eps, lz);
      const gz = sampleSwampCaveSDF(lx, lz + eps) - sampleSwampCaveSDF(lx, lz - eps);
      const gLen = Math.hypot(gx, gz);
      if (gLen > 0.0001) {
        const push = d + margin + 0.015;
        lx -= (gx / gLen) * push;
        lz -= (gz / gLen) * push;
      } else {
        lx = curLx;
        lz = curLz;
        break;
      }
    }
  }

  const nextTooDeepWall = sampleSwampCaveSDF(lx, lz) > -actorRadius * 0.5;
  const curValidWall = sampleSwampCaveSDF(curLx, curLz) <= 0.1;
  if (nextTooDeepWall && curValidWall) {
    return { x: curX, z: curZ };
  }
  if (
    useSpatialGrid &&
    isPointEmbeddedInRockGrid(lx, lz, actorRadius, 0.16) &&
    !isPointEmbeddedInRockGrid(curLx, curLz, actorRadius, 0.16)
  ) {
    return { x: curX, z: curZ };
  }

  return {
    x: SWAMP_CAVE_ORIGIN_X + lx,
    z: SWAMP_CAVE_ORIGIN_Z + lz,
  };
}

/**
 * Wall-phasing movement resolver for Fantasma Espadachim inside Swamp Cave:
 * - Ignores interior rock walls, boulders, and props so the ghost glides freely through cave stone.
 * - Clamps strictly inside the safe outer Swamp Cave perimeter so it never escapes the map.
 * - Respects active boss arena fog gates if any are sealed.
 * - Reports `insideRock` whenever phasing through solid stone to drive misty translucency VFX.
 */
export function resolveSwampCaveGhostMove(
  curX: number,
  curZ: number,
  nextX: number,
  nextZ: number,
  actorRadius: number,
  sealedGateIds?: ReadonlySet<string>
): { x: number; z: number; insideRock: boolean } {
  const pad = 2.6 + actorRadius;
  let lx = Math.max(
    SWAMP_CAVE_BOUNDS.minX + pad,
    Math.min(SWAMP_CAVE_BOUNDS.maxX - pad, nextX - SWAMP_CAVE_ORIGIN_X)
  );
  let lz = Math.max(
    SWAMP_CAVE_BOUNDS.minZ + pad,
    Math.min(SWAMP_CAVE_BOUNDS.maxZ - pad, nextZ - SWAMP_CAVE_ORIGIN_Z)
  );
  const curLx = curX - SWAMP_CAVE_ORIGIN_X;
  const curLz = curZ - SWAMP_CAVE_ORIGIN_Z;

  // Always respect active boss arena fog gates
  if (sealedGateIds && sealedGateIds.size > 0) {
    for (let i = 0; i < SWAMP_CAVE_BOSS_FOG_GATES.length; i++) {
      const gate = SWAMP_CAVE_BOSS_FOG_GATES[i];
      if (!sealedGateIds.has(gate.id)) continue;
      const glx = gate.worldX - SWAMP_CAVE_ORIGIN_X;
      const glz = gate.worldZ - SWAMP_CAVE_ORIGIN_Z;
      const halfSpan = gate.span * 0.56;
      const halfThick = 0.6 + actorRadius;
      if (gate.orientation === 'x') {
        if (Math.abs(lx - glx) < halfSpan && Math.abs(lz - glz) < halfThick) {
          lz = curLz >= glz ? glz + halfThick : glz - halfThick;
        }
      } else {
        if (Math.abs(lz - glz) < halfSpan && Math.abs(lx - glx) < halfThick) {
          lx = curLx >= glx ? glx + halfThick : glx - halfThick;
        }
      }
    }
  }

  let insideRock = sampleSwampCaveSDF(lx, lz) > 0.1;
  if (!insideRock && swampCaveRockColliderCount > 0) {
    insideRock = isPointEmbeddedInRockGrid(lx, lz, actorRadius * 0.55, 0.08);
  } else if (!insideRock) {
    for (let i = 0; i < SWAMP_CAVE_FLOOR_ROCKS.length; i++) {
      const rk = SWAMP_CAVE_FLOOR_ROCKS[i];
      const d = Math.hypot(lx - rk.lx, lz - rk.lz);
      if (d < rk.colliderRadius + actorRadius * 0.6) {
        insideRock = true;
        break;
      }
    }
  }

  return {
    x: SWAMP_CAVE_ORIGIN_X + lx,
    z: SWAMP_CAVE_ORIGIN_Z + lz,
    insideRock,
  };
}

// ---------------------------------------------------------------------------
// Seamless Multi-Octave Value Noise & High-Fidelity Procedural PBR Textures
// (ZERO repetitive scribble lines!)
// ---------------------------------------------------------------------------

function makeSeededRand(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s * 1664525 + 1013904223) | 0;
    return ((s >>> 0) % 100000) / 100000;
  };
}

function hash2Periodic(ix: number, iy: number, period: number, seed: number): number {
  const x = ((ix % period) + period) % period;
  const y = ((iy % period) + period) % period;
  let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function tileableValueNoise(u: number, v: number, period: number, seed: number): number {
  const x = u * period;
  const y = v * period;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const n00 = hash2Periodic(ix, iy, period, seed);
  const n10 = hash2Periodic(ix + 1, iy, period, seed);
  const n01 = hash2Periodic(ix, iy + 1, period, seed);
  const n11 = hash2Periodic(ix + 1, iy + 1, period, seed);
  const nx0 = n00 + (n10 - n00) * sx;
  const nx1 = n01 + (n11 - n01) * sx;
  return nx0 + (nx1 - nx0) * sy;
}

function tileableFbm(u: number, v: number, basePeriod: number, octaves: number, seed: number): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let period = basePeriod;
  for (let o = 0; o < octaves; o++) {
    sum += tileableValueNoise(u, v, period, seed + o * 73) * amp;
    norm += amp;
    amp *= 0.5;
    period *= 2;
  }
  return sum / norm;
}

function tileableRidged(u: number, v: number, basePeriod: number, seed: number): number {
  const n = tileableValueNoise(u, v, basePeriod, seed);
  return 1 - Math.abs(n * 2 - 1);
}

/**
 * Damp dark slate-grey stone texture + matching height bumpMap (calibrated mid-slate luminance so rocks never crush to pitch black).
 */
function createSlateRockTextures(
  maxAniso: number,
  darkInterior: boolean
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 256;
  const cColor = document.createElement('canvas');
  cColor.width = size;
  cColor.height = size;
  const ctxC = cColor.getContext('2d')!;
  const imgC = ctxC.createImageData(size, size);

  const cBump = document.createElement('canvas');
  cBump.width = size;
  cBump.height = size;
  const ctxB = cBump.getContext('2d')!;
  const imgB = ctxB.createImageData(size, size);

  const seed = darkInterior ? 311 : 739;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      // Layered rock strata + multi-octave mineral fBM
      const strata = tileableFbm(u, v * 1.9 + tileableValueNoise(u, v, 4, seed + 5) * 0.16, 4, 4, seed);
      const grain = tileableFbm(u, v, 16, 3, seed + 19);
      const fine = tileableValueNoise(u, v, 64, seed + 41);

      // Subtle natural rock cleavage ridge (softly shaded mineral fractures)
      const cleftA = tileableRidged(u + strata * 0.09, v - grain * 0.06, 6, seed + 91);
      const cleftB = tileableRidged(u - grain * 0.06, v + strata * 0.09, 10, seed + 127);
      const crevice = smoothstep(0.89, 0.995, Math.max(cleftA, cleftB));

      // Calibrated natural wet slate-grey stone (visible rock strata & crevices, never pitch black!)
      const baseLum = darkInterior ? 108 : 114;
      const contrast = darkInterior ? 62 : 66;
      const heightVal = Math.max(
        0,
        Math.min(1, strata * 0.56 + grain * 0.30 + fine * 0.14 - crevice * 0.38)
      );

      let r = baseLum + (heightVal - 0.5) * contrast;
      let g = baseLum + 3 + (heightVal - 0.5) * contrast;
      let b = baseLum + 7 + (heightVal - 0.5) * (contrast + 4);

      // Subtle quartz/mineral flecks catching cavern light
      if (fine > 0.86) {
        const fleck = (fine - 0.86) * 145;
        r += fleck;
        g += fleck;
        b += fleck * 1.06;
      }

      const idx = (y * size + x) * 4;
      imgC.data[idx] = Math.max(24, Math.min(242, Math.round(r)));
      imgC.data[idx + 1] = Math.max(26, Math.min(242, Math.round(g)));
      imgC.data[idx + 2] = Math.max(28, Math.min(246, Math.round(b)));
      imgC.data[idx + 3] = 255;

      const bByte = Math.max(0, Math.min(255, Math.round(heightVal * 255)));
      imgB.data[idx] = bByte;
      imgB.data[idx + 1] = bByte;
      imgB.data[idx + 2] = bByte;
      imgB.data[idx + 3] = 255;
    }
  }

  ctxC.putImageData(imgC, 0, 0);
  ctxB.putImageData(imgB, 0, 0);

  const map = new THREE.CanvasTexture(cColor);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = Math.min(8, maxAniso);

  const bumpMap = new THREE.CanvasTexture(cBump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = Math.min(4, maxAniso);

  return { map, bumpMap };
}

/**
 * Unified seamless cavern floor texture: organic damp dark cave soil, fine wet grit, and subtle slate mineral grain (ZERO polka-dots or tile seams).
 */
function createCaveFloorTextures(
  maxAniso: number
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 256;
  const cColor = document.createElement('canvas');
  cColor.width = size;
  cColor.height = size;
  const ctxC = cColor.getContext('2d')!;
  const imgC = ctxC.createImageData(size, size);

  const cBump = document.createElement('canvas');
  cBump.width = size;
  cBump.height = size;
  const ctxB = cBump.getContext('2d')!;
  const imgB = ctxB.createImageData(size, size);

  const seed = 607;
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      // Domain-warped organic fBM so there is ZERO repetitive spotted pattern
      const warpX = tileableFbm(u, v, 3, 2, seed + 11) * 0.14;
      const warpY = tileableFbm(u, v, 3, 2, seed + 23) * 0.14;
      const macro = tileableFbm(u + warpX, v + warpY, 3, 4, seed);
      const gravel = tileableFbm(u, v, 14, 3, seed + 33);
      const pebble = tileableValueNoise(u, v, 48, seed + 79);

      const h = macro * 0.42 + gravel * 0.38 + pebble * 0.2;

      // Cohesive damp cave earth & dark crushed slate grit (smooth, subtle organic modulation)
      const rockMix = smoothstep(0.32, 0.76, macro) * 0.48;
      const er = 56 + (gravel - 0.5) * 20 + (pebble - 0.5) * 12;
      const eg = 54 + (gravel - 0.5) * 19 + (pebble - 0.5) * 12;
      const eb = 48 + (gravel - 0.5) * 17 + (pebble - 0.5) * 10;

      const sr = 68 + (gravel - 0.5) * 24 + (pebble - 0.5) * 14;
      const sg = 72 + (gravel - 0.5) * 24 + (pebble - 0.5) * 14;
      const sb = 74 + (gravel - 0.5) * 25 + (pebble - 0.5) * 14;

      const r = er + (sr - er) * rockMix;
      const g = eg + (sg - eg) * rockMix;
      const b = eb + (sb - eb) * rockMix;

      const idx = (y * size + x) * 4;
      imgC.data[idx] = Math.max(20, Math.min(220, Math.round(r)));
      imgC.data[idx + 1] = Math.max(22, Math.min(220, Math.round(g)));
      imgC.data[idx + 2] = Math.max(22, Math.min(225, Math.round(b)));
      imgC.data[idx + 3] = 255;

      const bByte = Math.max(0, Math.min(255, Math.round(h * 255)));
      imgB.data[idx] = bByte;
      imgB.data[idx + 1] = bByte;
      imgB.data[idx + 2] = bByte;
      imgB.data[idx + 3] = 255;
    }
  }

  ctxC.putImageData(imgC, 0, 0);
  ctxB.putImageData(imgB, 0, 0);

  const map = new THREE.CanvasTexture(cColor);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = Math.min(8, maxAniso);

  const bumpMap = new THREE.CanvasTexture(cBump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = Math.min(4, maxAniso);

  return { map, bumpMap };
}


/**
 * Muddy packed swamp earth texture + organic ragged radial alphaMap for exterior entrance blending.
 */
function createMuddyApproachTextures(
  maxAniso: number
): { map: THREE.CanvasTexture; alphaMap: THREE.CanvasTexture } {
  const size = 256;
  const cColor = document.createElement('canvas');
  cColor.width = size;
  cColor.height = size;
  const ctxC = cColor.getContext('2d')!;
  const imgC = ctxC.createImageData(size, size);

  const cAlpha = document.createElement('canvas');
  cAlpha.width = size;
  cAlpha.height = size;
  const ctxA = cAlpha.getContext('2d')!;
  const imgA = ctxA.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    const ny = v * 2 - 1;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const nx = u * 2 - 1;
      const n1 = tileableFbm(u, v, 5, 4, 211);
      const n2 = tileableFbm(u, v, 14, 3, 277);
      const damp = smoothstep(0.35, 0.75, n1);

      // Dark muddy swamp earth with wet pebble & leaf-litter tone variation
      const r = 46 + (n1 - 0.5) * 28 + (n2 - 0.5) * 18 - damp * 8;
      const g = 42 + (n1 - 0.5) * 24 + (n2 - 0.5) * 16 - damp * 6;
      const b = 32 + (n1 - 0.5) * 18 + (n2 - 0.5) * 12 - damp * 4;

      const idx = (y * size + x) * 4;
      imgC.data[idx] = Math.max(18, Math.min(180, Math.round(r)));
      imgC.data[idx + 1] = Math.max(18, Math.min(180, Math.round(g)));
      imgC.data[idx + 2] = Math.max(14, Math.min(160, Math.round(b)));
      imgC.data[idx + 3] = 255;

      // Irregular organic radial alpha mask fading smoothly into swamp grass
      const radial = Math.hypot(nx * 0.92, ny * 1.04);
      const edgeNoise = (n1 - 0.5) * 0.42 + (n2 - 0.5) * 0.18;
      const alpha = smoothstep(0.94, 0.42, radial + edgeNoise);
      const aByte = Math.round(alpha * 255);
      imgA.data[idx] = aByte;
      imgA.data[idx + 1] = aByte;
      imgA.data[idx + 2] = aByte;
      imgA.data[idx + 3] = 255;
    }
  }
  ctxC.putImageData(imgC, 0, 0);
  ctxA.putImageData(imgA, 0, 0);

  const map = new THREE.CanvasTexture(cColor);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = Math.min(4, maxAniso);

  const alphaMap = new THREE.CanvasTexture(cAlpha);
  return { map, alphaMap };
}

/**
 * Dual-layer realistic cave water textures (deep petrol-teal base + fine specular surface ripples)
 * and smooth continuous 512x384 SDF water alpha mask & shoreline sheen mask (ZERO square edges!).
 */
function createCaveWaterAssets(
  maxAniso: number,
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number
): {
  baseTex: THREE.CanvasTexture;
  rippleTex: THREE.CanvasTexture;
  waterAlphaMap: THREE.CanvasTexture;
  shoreSheenMap: THREE.CanvasTexture;
} {
  const size = 256;

  // 1. Deep petrol-blue / abyssal teal base water texture
  const cBase = document.createElement('canvas');
  cBase.width = size;
  cBase.height = size;
  const ctxBase = cBase.getContext('2d')!;
  const imgBase = ctxBase.createImageData(size, size);

  // 2. Translucent fine animated ripple & caustic reflection texture
  const cRip = document.createElement('canvas');
  cRip.width = size;
  cRip.height = size;
  const ctxRip = cRip.getContext('2d')!;
  const imgRip = ctxRip.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const swell = tileableFbm(u, v, 5, 3, 811);
      const caustA = tileableRidged(u + swell * 0.08, v - swell * 0.06, 8, 823);
      const caustB = tileableRidged(u - swell * 0.07, v + swell * 0.09, 12, 857);
      const caustic = smoothstep(0.76, 0.98, caustA * 0.55 + caustB * 0.45);

      const idx = (y * size + x) * 4;
      // Rich dark petrol-blue / abyssal teal
      imgBase.data[idx] = Math.round(14 + swell * 22 + caustic * 36);
      imgBase.data[idx + 1] = Math.round(58 + swell * 38 + caustic * 62);
      imgBase.data[idx + 2] = Math.round(74 + swell * 44 + caustic * 70);
      imgBase.data[idx + 3] = 255;

      // Fine bright teal-cyan ripple sheen
      const rippleRidge = smoothstep(0.66, 0.96, tileableRidged(u * 1.4, v * 0.8 + swell * 0.1, 10, 881));
      const sparkle = Math.min(1, rippleRidge * 0.72 + caustic * 0.55);
      imgRip.data[idx] = Math.round(115 + sparkle * 115);
      imgRip.data[idx + 1] = Math.round(188 + sparkle * 62);
      imgRip.data[idx + 2] = Math.round(205 + sparkle * 48);
      imgRip.data[idx + 3] = Math.round(sparkle * 210);
    }
  }
  ctxBase.putImageData(imgBase, 0, 0);
  ctxRip.putImageData(imgRip, 0, 0);

  const baseTex = new THREE.CanvasTexture(cBase);
  baseTex.wrapS = THREE.RepeatWrapping;
  baseTex.wrapT = THREE.RepeatWrapping;
  baseTex.colorSpace = THREE.SRGBColorSpace;
  baseTex.repeat.set(11, 9);
  baseTex.anisotropy = Math.min(4, maxAniso);

  const rippleTex = new THREE.CanvasTexture(cRip);
  rippleTex.wrapS = THREE.RepeatWrapping;
  rippleTex.wrapT = THREE.RepeatWrapping;
  rippleTex.colorSpace = THREE.SRGBColorSpace;
  rippleTex.repeat.set(14, 11);
  rippleTex.anisotropy = Math.min(4, maxAniso);

  // 3. High-resolution smooth SDF water mask & shoreline contact rim glow (ZERO square grid corners!)
  const mw = 512;
  const mh = 384;
  const cMask = document.createElement('canvas');
  cMask.width = mw;
  cMask.height = mh;
  const ctxMask = cMask.getContext('2d')!;
  const imgMask = ctxMask.createImageData(mw, mh);

  const cShore = document.createElement('canvas');
  cShore.width = mw;
  cShore.height = mh;
  const ctxShore = cShore.getContext('2d')!;
  const imgShore = ctxShore.createImageData(mw, mh);

  for (let py = 0; py < mh; py++) {
    const lz = minZ + (py / (mh - 1)) * (maxZ - minZ);
    for (let px = 0; px < mw; px++) {
      const lx = minX + (px / (mw - 1)) * (maxX - minX);
      const caveSdf = sampleSwampCaveSDF(lx, lz);
      const waterField = sampleWaterFieldLocal(lx, lz);

      // Smoothly feather water edge and clip softly into rock wall base
      const inPool = smoothstep(0.14, -0.18, waterField);
      const insideCave = smoothstep(0.85, -0.15, caveSdf);
      const alpha = inPool * insideCave;

      // Subtle pale teal highlight rim right along the water shoreline & rock contact
      const poolEdgeBand = smoothstep(0.16, -0.02, waterField) * smoothstep(-0.24, -0.02, waterField);
      const rockEdgeBand = inPool * smoothstep(-0.55, 0.25, caveSdf) * smoothstep(0.85, 0.15, caveSdf);
      const shoreHighlight = Math.min(1, poolEdgeBand * 0.85 + rockEdgeBand * 0.95) * insideCave;

      const idx = (py * mw + px) * 4;
      const aByte = Math.round(alpha * 255);
      imgMask.data[idx] = aByte;
      imgMask.data[idx + 1] = aByte;
      imgMask.data[idx + 2] = aByte;
      imgMask.data[idx + 3] = 255;

      const sByte = Math.round(shoreHighlight * 255);
      imgShore.data[idx] = sByte;
      imgShore.data[idx + 1] = sByte;
      imgShore.data[idx + 2] = sByte;
      imgShore.data[idx + 3] = 255;
    }
  }
  ctxMask.putImageData(imgMask, 0, 0);
  ctxShore.putImageData(imgShore, 0, 0);

  const waterAlphaMap = new THREE.CanvasTexture(cMask);
  waterAlphaMap.minFilter = THREE.LinearFilter;
  waterAlphaMap.magFilter = THREE.LinearFilter;

  const shoreSheenMap = new THREE.CanvasTexture(cShore);
  shoreSheenMap.minFilter = THREE.LinearFilter;
  shoreSheenMap.magFilter = THREE.LinearFilter;

  return { baseTex, rippleTex, waterAlphaMap, shoreSheenMap };
}

/**
 * Weathered gnarled swamp-cypress bark texture + bumpMap for substantial tree roots.
 */
function createBarkTextures(
  maxAniso: number
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 256;
  const cC = document.createElement('canvas');
  cC.width = size;
  cC.height = size;
  const ctxC = cC.getContext('2d')!;
  const imgC = ctxC.createImageData(size, size);

  const cB = document.createElement('canvas');
  cB.width = size;
  cB.height = size;
  const ctxB = cB.getContext('2d')!;
  const imgB = ctxB.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const fiber = tileableFbm(u * 0.65, v * 3.5, 6, 3, 419);
      const ridge = tileableRidged(u * 1.15 + fiber * 0.1, v * 2.2, 10, 443);
      const groove = smoothstep(0.75, 0.98, ridge);

      // Warm weathered dark-umber bark so gnarled roots read clearly as wood
      const r = 82 + ridge * 46 + (fiber - 0.5) * 24 - groove * 24;
      const g = 63 + ridge * 34 + (fiber - 0.5) * 18 - groove * 18;
      const b = 45 + ridge * 24 + (fiber - 0.5) * 14 - groove * 14;

      const idx = (y * size + x) * 4;
      imgC.data[idx] = Math.max(24, Math.min(210, Math.round(r)));
      imgC.data[idx + 1] = Math.max(18, Math.min(190, Math.round(g)));
      imgC.data[idx + 2] = Math.max(14, Math.min(170, Math.round(b)));
      imgC.data[idx + 3] = 255;

      const bVal = Math.round(Math.max(0, Math.min(1, ridge * 0.72 + fiber * 0.28 - groove * 0.35)) * 255);
      imgB.data[idx] = bVal;
      imgB.data[idx + 1] = bVal;
      imgB.data[idx + 2] = bVal;
      imgB.data[idx + 3] = 255;
    }
  }
  ctxC.putImageData(imgC, 0, 0);
  ctxB.putImageData(imgB, 0, 0);

  const map = new THREE.CanvasTexture(cC);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = Math.min(6, maxAniso);

  const bumpMap = new THREE.CanvasTexture(cB);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  return { map, bumpMap };
}

/**
 * Weathered tattered dark canvas texture + ragged hem alphaMap for the SE ruined camp tent.
 */
function createTatteredCanvasTextures(
  maxAniso: number
): { map: THREE.CanvasTexture; alphaMap: THREE.CanvasTexture } {
  const size = 256;
  const cC = document.createElement('canvas');
  cC.width = size;
  cC.height = size;
  const ctxC = cC.getContext('2d')!;
  const imgC = ctxC.createImageData(size, size);

  const cA = document.createElement('canvas');
  cA.width = size;
  cA.height = size;
  const ctxA = cA.getContext('2d')!;
  const imgA = ctxA.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = y / size; // 0 = top peak, 1 = bottom ragged hem
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const weave = (Math.sin(u * 260) * 0.5 + 0.5) * 0.06 + (Math.sin(v * 260) * 0.5 + 0.5) * 0.06;
      const stain = tileableFbm(u, v, 6, 3, 911);
      const dampBottom = smoothstep(0.62, 0.98, v);
      const seam = Math.abs(((u * 8) % 1) - 0.5) > 0.485 ? -16 : 0;

      const r = 92 + (stain - 0.5) * 34 - dampBottom * 24 + weave * 35 + seam;
      const g = 82 + (stain - 0.5) * 30 - dampBottom * 18 + weave * 30 + seam;
      const b = 66 + (stain - 0.5) * 24 - dampBottom * 18 + weave * 24 + seam;

      const idx = (y * size + x) * 4;
      imgC.data[idx] = Math.max(20, Math.min(200, Math.round(r)));
      imgC.data[idx + 1] = Math.max(20, Math.min(190, Math.round(g)));
      imgC.data[idx + 2] = Math.max(16, Math.min(170, Math.round(b)));
      imgC.data[idx + 3] = 255;

      // Tattered ragged hem at bottom + torn front entrance gap & small weathered holes
      const hemTear = 0.84 + tileableFbm(u, 0.2, 8, 3, 937) * 0.16;
      const frontGap = u > 0.62 && u < 0.86 && v > 0.38 ? 0 : 1;
      const rotHole = tileableFbm(u, v, 10, 2, 953) > 0.78 && v > 0.55 ? 0 : 1;
      const a = v < hemTear ? frontGap * rotHole : 0;
      const aByte = a > 0.5 ? 255 : 0;
      imgA.data[idx] = aByte;
      imgA.data[idx + 1] = aByte;
      imgA.data[idx + 2] = aByte;
      imgA.data[idx + 3] = 255;
    }
  }
  ctxC.putImageData(imgC, 0, 0);
  ctxA.putImageData(imgA, 0, 0);

  const map = new THREE.CanvasTexture(cC);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = Math.min(4, maxAniso);

  const alphaMap = new THREE.CanvasTexture(cA);
  return { map, alphaMap };
}

function createWoodPlankTexture(maxAniso: number): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = makeSeededRand(3311);
  ctx.fillStyle = '#3b2b1d';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 6; i++) {
    const y = (i / 6) * size;
    const shade = 54 + Math.floor(rand() * 24);
    ctx.fillStyle = `rgb(${shade + 12}, ${shade - 2}, ${shade - 16})`;
    ctx.fillRect(0, y + 1, size, size / 6 - 2);
    ctx.fillStyle = 'rgba(14, 10, 7, 0.65)';
    ctx.fillRect(0, y, size, 1.5);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, maxAniso);
  return tex;
}

function createSoftRadialGlowTexture(innerRgba: string, midRgba: string): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, innerRgba);
  grad.addColorStop(0.45, midRgba);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}


// ---------------------------------------------------------------------------
// World-Space Integrated Top-Surface Moss Shader Injector (ZERO floating green blobs!)
// ---------------------------------------------------------------------------

interface TopMossShaderOptions {
  strength: number;
  minWorldY?: number;
  noiseScale?: number;
  slopeStart?: number;
  slopeEnd?: number;
}

/**
 * Enhances a MeshStandardMaterial so natural textured forest moss grows organically directly
 * on upward-facing surfaces of rocks, cave walls, and tree roots (works on both Mesh & InstancedMesh).
 */
function applyWorldSpaceTopMoss(
  material: THREE.MeshStandardMaterial,
  opts: TopMossShaderOptions
): void {
  const strength = opts.strength;
  const minWorldY = opts.minWorldY ?? -10.0;
  const noiseScale = opts.noiseScale ?? 0.38;
  const slopeStart = opts.slopeStart ?? 0.34;
  const slopeEnd = opts.slopeEnd ?? 0.72;

  material.customProgramCacheKey = () =>
    `swamp-top-moss-${strength.toFixed(2)}-${minWorldY.toFixed(2)}-${noiseScale.toFixed(2)}`;

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uMossStrength = { value: strength };
    shader.uniforms.uMossMinY = { value: minWorldY };
    shader.uniforms.uMossNoiseScale = { value: noiseScale };
    shader.uniforms.uMossSlopeStart = { value: slopeStart };
    shader.uniforms.uMossSlopeEnd = { value: slopeEnd };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vMossWorldPos;
        varying vec3 vMossWorldNormal;`
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vec4 mossWp = vec4( transformed, 1.0 );
        vec3 mossWn = objectNormal;
        #ifdef USE_INSTANCING
          mossWp = instanceMatrix * mossWp;
          mossWn = mat3( instanceMatrix ) * mossWn;
        #endif
        mossWp = modelMatrix * mossWp;
        vMossWorldPos = mossWp.xyz;
        vMossWorldNormal = normalize( mat3( modelMatrix ) * mossWn );`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uMossStrength;
        uniform float uMossMinY;
        uniform float uMossNoiseScale;
        uniform float uMossSlopeStart;
        uniform float uMossSlopeEnd;
        varying vec3 vMossWorldPos;
        varying vec3 vMossWorldNormal;

        float mossHash2(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * 0.1031);
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.x + p3.y) * p3.z);
        }

        float mossNoise2(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = mossHash2(i);
          float b = mossHash2(i + vec2(1.0, 0.0));
          float c = mossHash2(i + vec2(0.0, 1.0));
          float d = mossHash2(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }`
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        float mossUpMask = 0.0;
        {
          vec3 wNorm = normalize(vMossWorldNormal);
          if (wNorm.y > uMossSlopeStart - 0.36 && vMossWorldPos.y > uMossMinY) {
            vec2 wp2 = vMossWorldPos.xz + vec2(vMossWorldPos.y * 0.43, -vMossWorldPos.y * 0.37);
            float n1 = mossNoise2(wp2 * uMossNoiseScale);
            float n2 = mossNoise2(wp2 * (uMossNoiseScale * 2.35) + vec2(17.3, -9.1));
            float n3 = mossNoise2(wp2 * (uMossNoiseScale * 6.4) + vec2(-5.7, 23.4));
            float macroN = n1 * 0.62 + n2 * 0.38;
            float heightGate = smoothstep(uMossMinY, uMossMinY + 0.55, vMossWorldPos.y);
            float upVal = wNorm.y + (macroN - 0.48) * 0.50 + (n3 - 0.5) * 0.20;
            mossUpMask = smoothstep(uMossSlopeStart, uMossSlopeEnd, upVal) * heightGate;
            if (mossUpMask > 0.005) {
              // Preserve underlying rock/bark texture grain inside the moss so it merges organically
              float texLum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
              vec3 deepMoss = vec3(0.085, 0.155, 0.068);
              vec3 midMoss = vec3(0.165, 0.275, 0.112);
              vec3 brightMoss = vec3(0.245, 0.365, 0.145);
              vec3 mossTone = mix(deepMoss, midMoss, clamp(macroN * 0.8 + n2 * 0.35, 0.0, 1.0));
              mossTone = mix(mossTone, brightMoss, smoothstep(0.60, 0.90, n3 * 0.65 + macroN * 0.45) * 0.55);
              mossTone *= (0.62 + texLum * 1.15);
              // Subtle damp crevice edge darkening right where moss fringes meet bare wet slate
              float edgeRim = smoothstep(0.08, 0.42, mossUpMask) * (1.0 - smoothstep(0.42, 0.82, mossUpMask));
              diffuseColor.rgb *= (1.0 - edgeRim * 0.24);
              diffuseColor.rgb = mix(diffuseColor.rgb, mossTone, mossUpMask * uMossStrength);
            }
          }
        }`
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor + mossUpMask * uMossStrength * 0.15, 0.04, 1.0);`
      );
  };
}

// ---------------------------------------------------------------------------
// Organic 3D Geometry Builders (Natural Stratified Cliffs, Pointed Crags,
// Weathered Boulders, Thick Gnarled Tree Roots, Instanced Grass Clumps & Ferns)
// ---------------------------------------------------------------------------

function makeCraggyRockGeo(
  radius: number,
  detail: number,
  seed: number,
  sx = 1,
  sy = 1,
  sz = 1
): THREE.BufferGeometry {
  const geo = new THREE.DodecahedronGeometry(radius, detail);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const n =
      1 +
      Math.sin(vx * 2.1 + seed) * 0.17 +
      Math.cos(vy * 2.4 - seed * 0.7) * 0.14 +
      Math.sin(vz * 2.2 + vx * 1.4 + seed * 1.3) * 0.11;
    const yMul = vy < 0 ? sy * 0.85 : sy;
    pos.setXYZ(i, vx * n * sx, vy * n * yMul, vz * n * sz);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Stratified angular cliff rock formation (broad grounded base, stepped sedimentary ledges, natural crevices — never a uniform ball).
 */
function makeStratifiedCliffRockGeo(seed: number): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(1.0, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const ang = Math.atan2(vz, vx);
    // Broaden lower skirt so rock merges solidly into cave walls/floor, slightly narrow crest with terraced ledges
    const skirtFlare = vy < 0.15 ? 1.18 + (0.15 - vy) * 0.38 : 1.0 - (vy - 0.15) * 0.24;
    const strata = Math.sin(vy * 6.5 + seed) * 0.085;
    const angularFacet =
      Math.cos(ang * 3.0 + seed * 0.7) * 0.16 +
      Math.sin(ang * 5.0 - vy * 2.4 + seed * 1.3) * 0.11;
    const warp = 1.0 + strata + angularFacet;
    // Slightly terrace top shoulder so moss catches naturally along horizontal ledges
    const yTerraced = vy > 0.55 ? 0.55 + (vy - 0.55) * 0.62 : vy < -0.2 ? -0.2 + (vy + 0.2) * 0.55 : vy;
    pos.setXYZ(i, vx * skirtFlare * warp, (yTerraced + 0.28) * (1.0 + strata * 0.4), vz * skirtFlare * warp);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Angular pointed crag / jagged stalagmite spire geometry (bottom-centered at y=0, tapering to a sculpted rock ridge peak).
 */
function makePointedCragGeo(seed: number): THREE.BufferGeometry {
  const radialSegs = 7;
  const heightSegs = 6;
  const geo = new THREE.CylinderGeometry(0.14, 1.0, 2.2, radialSegs, heightSegs, false);
  geo.translate(0, 0.95, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const t = Math.max(0, Math.min(1, (vy + 0.15) / 2.2));
    const ang = Math.atan2(vz, vx);
    // Sharp angular ridges & subtle organic curve lean toward peak
    const ridge =
      1.0 +
      Math.sin(ang * 3.0 + seed) * 0.22 +
      Math.cos(ang * 5.0 - t * 2.2 + seed * 1.4) * 0.12;
    const taperBoost = t > 0.78 ? 1.0 - (t - 0.78) * 1.9 : 1.0;
    const leanX = Math.sin(seed * 1.9) * 0.24 * t * t;
    const leanZ = Math.cos(seed * 2.3) * 0.24 * t * t;
    const shelf = Math.sin(t * Math.PI * 3.0 + seed) * 0.07;
    pos.setXYZ(
      i,
      vx * ridge * Math.max(0.18, taperBoost) + leanX,
      vy + shelf * (1.0 - t * 0.5),
      vz * ridge * Math.max(0.18, taperBoost) + leanZ
    );
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Weathered standalone floor boulder with grounded flat bottom and moss-friendly upper shelves (bottom-centered near y=0).
 */
function makeWeatheredBoulderGeo(seed: number): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(1.0, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const n1 = Math.sin(vx * 2.6 + seed) * 0.14 + Math.cos(vz * 2.9 - seed * 0.8) * 0.13;
    const n2 = Math.sin((vx + vz) * 4.2 + vy * 3.1 + seed) * 0.06;
    const yFlat = vy > 0.42 ? 0.42 + (vy - 0.42) * 0.48 : vy < -0.25 ? -0.25 + (vy + 0.25) * 0.35 : vy;
    const baseWiden = vy < 0 ? 1.15 : 1.0 - vy * 0.12;
    pos.setXYZ(
      i,
      vx * (1 + n1 + n2) * baseWiden,
      (yFlat + 0.34) * (1 + n2 * 0.6),
      vz * (1 + n1 - n2) * baseWiden
    );
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpted thick gnarled tree root geometry along a 3D wall-to-floor spline.
 * Features organic bark flutes, knotty swellings, and visible tapered volume (NEVER paper-thin scratches!).
 */
function createGnarledTreeRootGeometry(
  points: THREE.Vector3[],
  startRadius: number,
  endRadius: number,
  tubularSegments = 26,
  radialSegments = 7,
  seed = 1
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const pt = new THREE.Vector3();
  const nVec = new THREE.Vector3();
  const bVec = new THREE.Vector3();

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    curve.getPointAt(t, pt);
    nVec.copy(frames.normals[i]);
    bVec.copy(frames.binormals[i]);

    // Natural buttress flare near wall origin, organic gnarled knots, gradual taper to solid root tip
    const buttress = t < 0.15 ? 1.0 + Math.pow((0.15 - t) / 0.15, 2) * 0.32 : 1.0;
    const taper = Math.pow(1 - t, 0.72);
    const knot = 1 + Math.sin(t * Math.PI * 5.5 + seed) * 0.15 + Math.cos(t * Math.PI * 11 + seed * 1.7) * 0.06;
    const rad = Math.max(0.065, (endRadius + (startRadius - endRadius) * taper) * buttress * knot);

    for (let j = 0; j <= radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2;
      const cosV = Math.cos(v);
      const sinV = Math.sin(v);
      // Twisted woody root fluting running longitudinally along the bark
      const flute = 1 + Math.sin(v * 3.0 + t * 8.0 + seed) * 0.16 + Math.cos(v * 5.0 - t * 5.0) * 0.06;
      const r = rad * flute;
      const vx = pt.x + r * (cosV * nVec.x + sinV * bVec.x);
      const vy = pt.y + r * (cosV * nVec.y + sinV * bVec.y);
      const vz = pt.z + r * (cosV * nVec.z + sinV * bVec.z);
      positions.push(vx, vy, vz);
      uvs.push(j / radialSegments, t * 7.5);
    }
  }

  const stride = radialSegments + 1;
  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Curved tapered grass/reed ribbon geometry (used for exterior reeds).
 */
function createCurvedReedBladeGeometry(width = 0.08, height = 0.92, bend = 0.28): THREE.BufferGeometry {
  const segs = 4;
  const positions: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const w = width * (1 - t * 0.92);
    const y = t * height;
    const z = t * t * bend;
    positions.push(-w * 0.5, y, z, w * 0.5, y, z);
  }
  for (let i = 0; i < segs; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, c, b, d, c);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Multi-blade lush curved cave grass clump baked into a single BufferGeometry with root-to-tip vertex shading
 * so hundreds of clumps render in 1 InstancedMesh draw call!
 */
function createGrassClumpGeometry(bladeCount = 9, seed = 41): THREE.BufferGeometry {
  const rand = makeSeededRand(seed);
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const segs = 3;

  let vertOffset = 0;
  for (let b = 0; b < bladeCount; b++) {
    const yaw = (b / bladeCount) * Math.PI * 2 + (rand() - 0.5) * 0.6;
    const dist = 0.04 + rand() * 0.24;
    const ox = Math.cos(yaw) * dist;
    const oz = Math.sin(yaw) * dist;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);

    const bladeW = 0.055 + rand() * 0.042;
    const bladeH = 0.34 + rand() * 0.36;
    const bend = 0.14 + rand() * 0.22;
    const shadeVar = 0.86 + rand() * 0.28;

    for (let s = 0; s <= segs; s++) {
      const t = s / segs;
      const w = bladeW * (1 - t * 0.92);
      const localY = t * bladeH - 0.02;
      const localZ = t * t * bend;
      // Rotate local (-w/2..+w/2, localY, localZ) around Y by yaw
      const lx0 = -w * 0.5;
      const lx1 = w * 0.5;
      const wx0 = ox + lx0 * cosY - localZ * sinY;
      const wz0 = oz + lx0 * sinY + localZ * cosY;
      const wx1 = ox + lx1 * cosY - localZ * sinY;
      const wz1 = oz + lx1 * sinY + localZ * cosY;

      positions.push(wx0, localY, wz0, wx1, localY, wz1);

      // Darker earthy-olive roots transitioning to richer sunlit mossy tips
      const cr = (0.34 + t * 0.38) * shadeVar;
      const cg = (0.48 + t * 0.44) * shadeVar;
      const cb = (0.28 + t * 0.24) * shadeVar;
      colors.push(cr, cg, cb, cr, cg, cb);
    }

    for (let s = 0; s < segs; s++) {
      const a = vertOffset + s * 2;
      const bIdx = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, bIdx, c, bIdx, d, c);
    }
    vertOffset += (segs + 1) * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Multi-frond arching cave fern rosette baked into one BufferGeometry for single-draw-call InstancedMesh rendering.
 */
function createFernClusterGeometry(frondCount = 6, seed = 73): THREE.BufferGeometry {
  const rand = makeSeededRand(seed);
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const segs = 4;

  let vertOffset = 0;
  for (let f = 0; f < frondCount; f++) {
    const yaw = (f / frondCount) * Math.PI * 2 + (rand() - 0.5) * 0.45;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const len = 0.58 + rand() * 0.32;
    const maxW = 0.16 + rand() * 0.08;
    const archH = 0.28 + rand() * 0.18;
    const tint = 0.85 + rand() * 0.3;

    for (let s = 0; s <= segs; s++) {
      const t = s / segs;
      // Leaf silhouette: widens quickly then tapers to graceful drooping tip
      const w = maxW * Math.sin(Math.pow(t, 0.72) * Math.PI) * (1 - t * 0.25) + 0.015;
      const localZ = t * len;
      const localY = Math.sin(t * Math.PI * 0.78) * archH + 0.02;

      const lx0 = -w * 0.5;
      const lx1 = w * 0.5;
      const wx0 = lx0 * cosY - localZ * sinY;
      const wz0 = lx0 * sinY + localZ * cosY;
      const wx1 = lx1 * cosY - localZ * sinY;
      const wz1 = lx1 * sinY + localZ * cosY;
      positions.push(wx0, localY, wz0, wx1, localY, wz1);

      const cr = (0.28 + t * 0.32) * tint;
      const cg = (0.44 + t * 0.42) * tint;
      const cb = (0.24 + t * 0.22) * tint;
      colors.push(cr, cg, cb, cr, cg, cb);
    }

    for (let s = 0; s < segs; s++) {
      const a = vertOffset + s * 2;
      const bIdx = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, bIdx, c, bIdx, d, c);
    }
    vertOffset += (segs + 1) * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Graceful arching 3D swamp fern frond group (used on exterior cave arch).
 */
function createFernTuftGroup(
  frondGeo: THREE.BufferGeometry,
  mat: THREE.Material,
  frondCount: number,
  scale: number,
  seed: number
): THREE.Group {
  const g = new THREE.Group();
  const rand = makeSeededRand(seed);
  for (let i = 0; i < frondCount; i++) {
    const yaw = (i / frondCount) * Math.PI * 2 + (rand() - 0.5) * 0.45;
    const frond = new THREE.Mesh(frondGeo, mat);
    frond.rotation.order = 'YXZ';
    frond.rotation.y = yaw;
    frond.rotation.x = 0.48 + rand() * 0.42;
    const sc = scale * (0.72 + rand() * 0.45);
    frond.scale.set(sc * 1.65, sc, sc);
    g.add(frond);
  }
  return g;
}

// ---------------------------------------------------------------------------
// 1. EXTERIOR SWAMP CAVE ENTRANCE (NO TORCHES · INTEGRATED TOP MOSS · NATURAL SLATE)
// ---------------------------------------------------------------------------

export function createSwampCaveExterior(maxAniso: number): { group: THREE.Group } {
  const group = new THREE.Group();

  const { map: rockMap, bumpMap: rockBump } = createSlateRockTextures(maxAniso, false);
  rockMap.repeat.set(1.8, 1.8);
  rockBump.repeat.set(1.8, 1.8);

  const slateCliffMat = new THREE.MeshStandardMaterial({
    color: 0x9aa2a6,
    map: rockMap,
    bumpMap: rockBump,
    bumpScale: 0.14,
    roughness: 0.9,
    metalness: 0.05,
  });
  applyWorldSpaceTopMoss(slateCliffMat, { strength: 0.88, minWorldY: 0.25, noiseScale: 0.42 });

  const deepSlateMat = new THREE.MeshStandardMaterial({
    color: 0x7e878c,
    map: rockMap,
    bumpMap: rockBump,
    bumpScale: 0.16,
    roughness: 0.93,
    metalness: 0.04,
  });
  applyWorldSpaceTopMoss(deepSlateMat, { strength: 0.82, minWorldY: 0.35, noiseScale: 0.38 });

  const { map: mudMap, alphaMap: mudAlpha } = createMuddyApproachTextures(maxAniso);
  const muddyGroundMat = new THREE.MeshStandardMaterial({
    map: mudMap,
    alphaMap: mudAlpha,
    transparent: true,
    roughness: 0.96,
    metalness: 0.02,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });

  const voidMat = new THREE.MeshBasicMaterial({ color: 0x040606 });
  const darkMouthFadeTex = createSoftRadialGlowTexture(
    'rgba(4, 6, 6, 0.98)',
    'rgba(10, 14, 12, 0.65)'
  );
  const mouthFloorShadowMat = new THREE.MeshBasicMaterial({
    map: darkMouthFadeTex,
    transparent: true,
    depthWrite: false,
  });

  const reedMat = new THREE.MeshStandardMaterial({
    color: 0x3a4d2c,
    roughness: 0.88,
    side: THREE.DoubleSide,
  });
  const fernMat = new THREE.MeshStandardMaterial({
    color: 0x2e4526,
    roughness: 0.86,
    side: THREE.DoubleSide,
  });

  // 1a. Organic feathered muddy-earth ground patch
  const muddyApproach = new THREE.Mesh(new THREE.PlaneGeometry(14.5, 13.5), muddyGroundMat);
  muddyApproach.rotation.x = -Math.PI / 2;
  muddyApproach.position.set(0, 0.045, 2.2);
  muddyApproach.receiveShadow = true;
  muddyApproach.renderOrder = 1;
  group.add(muddyApproach);

  const mouthShadowFloor = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 7.2), mouthFloorShadowMat);
  mouthShadowFloor.rotation.x = -Math.PI / 2;
  mouthShadowFloor.position.set(0, 0.06, -0.75);
  mouthShadowFloor.renderOrder = 2;
  group.add(mouthShadowFloor);

  // Deep organic arched tunnel recess receding into pitch darkness
  const tunnelArchShape = new THREE.Shape();
  tunnelArchShape.moveTo(-2.35, -0.1);
  tunnelArchShape.lineTo(-2.15, 1.85);
  tunnelArchShape.quadraticCurveTo(-1.35, 3.25, 0.05, 3.35);
  tunnelArchShape.quadraticCurveTo(1.55, 3.12, 2.2, 1.72);
  tunnelArchShape.lineTo(2.35, -0.1);
  tunnelArchShape.closePath();

  const tunnelDepth = new THREE.Mesh(
    new THREE.ExtrudeGeometry(tunnelArchShape, { depth: 4.5, bevelEnabled: false }),
    voidMat
  );
  tunnelDepth.position.set(0, 0.0, -4.1);
  group.add(tunnelDepth);

  const mouthBack = new THREE.Mesh(new THREE.ShapeGeometry(tunnelArchShape), voidMat);
  mouthBack.position.set(0, 0.0, -0.55);
  group.add(mouthBack);

  // 1b. Tightly layered irregular slate-grey stone arch (moss integrated directly via top-moss shader)
  const archBlocks: Array<[number, number, number, number, number, number, number, number]> = [
    [-2.55, 0.65, 1.25, 1.15, 1.15, 0.95, 1.35, 1.1],
    [-2.55, 1.65, 0.95, 1.12, 1.1, 1.05, 1.4, 2.2],
    [-2.15, 2.58, 0.65, 1.12, 1.15, 1.0, 1.48, 3.4],
    [-1.35, 3.3, 0.45, 1.18, 1.32, 0.92, 1.62, 4.5],
    [-0.15, 3.75, 0.25, 1.32, 1.5, 0.88, 1.72, 5.7],
    [1.05, 3.45, 0.42, 1.25, 1.38, 0.94, 1.62, 6.8],
    [2.05, 2.55, 0.82, 1.2, 1.18, 1.1, 1.45, 7.9],
    [2.65, 1.52, 1.18, 1.24, 1.22, 1.12, 1.42, 8.9],
    [2.95, 0.58, 1.58, 1.12, 1.3, 0.82, 1.32, 9.7],
    [-2.15, 1.3, -0.35, 1.0, 0.95, 1.4, 1.25, 10.4],
    [2.15, 1.3, -0.35, 1.0, 0.95, 1.4, 1.25, 10.9],
    [0.0, 3.35, -0.75, 1.35, 1.7, 0.85, 1.35, 11.4],
  ];

  for (let i = 0; i < archBlocks.length; i++) {
    const [bx, by, bz, r, sx, sy, sz, sd] = archBlocks[i];
    const m = new THREE.Mesh(
      makeCraggyRockGeo(r, 2, sd, sx, sy, sz),
      i % 2 === 0 ? slateCliffMat : deepSlateMat
    );
    m.position.set(bx, by, bz);
    m.rotation.set(Math.sin(sd) * 0.16, Math.cos(sd) * 0.42, Math.sin(sd * 1.7) * 0.18);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
  }

  // Towering flanking slate cliff masses & rocky hillside mound behind the cave arch
  const cliffMasses: Array<[number, number, number, number, number, number, number, number]> = [
    [4.65, 2.65, -0.35, 2.38, 1.18, 1.52, 1.38, 12.2],
    [6.15, 1.35, 0.92, 1.88, 1.18, 1.12, 1.28, 13.6],
    [5.25, 3.95, -2.15, 2.45, 1.25, 1.45, 1.35, 14.8],
    [4.2, 0.65, 2.35, 1.35, 1.25, 0.72, 1.15, 15.2],
    [-4.85, 2.8, -0.15, 2.35, 1.15, 1.62, 1.38, 16.1],
    [-6.15, 1.42, 1.05, 1.82, 1.18, 1.12, 1.25, 17.4],
    [-4.65, 3.85, -2.45, 2.4, 1.22, 1.4, 1.38, 18.9],
    [-4.2, 0.65, 2.25, 1.3, 1.22, 0.72, 1.15, 19.2],
    [-1.4, 4.35, -3.05, 2.7, 1.38, 1.35, 1.45, 20.3],
    [1.8, 4.55, -3.15, 2.75, 1.38, 1.4, 1.48, 21.6],
    [0.0, 2.6, -4.75, 3.45, 1.72, 1.18, 1.3, 22.8],
    [-3.4, 2.1, -4.55, 2.65, 1.38, 1.12, 1.25, 24.1],
    [3.5, 2.2, -4.45, 2.65, 1.38, 1.12, 1.25, 25.4],
  ];

  for (let i = 0; i < cliffMasses.length; i++) {
    const [cx, cy, cz, r, sx, sy, sz, sd] = cliffMasses[i];
    const rock = new THREE.Mesh(
      makeCraggyRockGeo(r, 2, sd, sx, sy, sz),
      i % 3 === 0 ? deepSlateMat : slateCliffMat
    );
    rock.position.set(cx, cy, cz);
    rock.rotation.set(Math.sin(sd) * 0.14, Math.cos(sd) * 0.55, Math.sin(sd * 0.8) * 0.12);
    rock.castShadow = true;
    rock.receiveShadow = true;
    group.add(rock);
  }

  // Scattered loose stones & muddy pebbles around the cave approach trail
  const pebbleRand = makeSeededRand(6119);
  const scatterStones: Array<[number, number, number]> = [
    [-2.8, 3.1, 0.48],
    [-3.6, 3.7, 0.35],
    [-1.9, 4.2, 0.28],
    [2.4, 3.2, 0.44],
    [3.5, 3.8, 0.52],
    [1.8, 4.4, 0.32],
    [4.5, 3.4, 0.38],
    [-4.6, 3.2, 0.42],
    [-2.4, 2.2, 0.34],
    [2.6, 2.4, 0.36],
    [0.9, 4.8, 0.24],
    [-1.1, 5.1, 0.26],
  ];
  for (let i = 0; i < scatterStones.length; i++) {
    const [sx, sz, r] = scatterStones[i];
    const st = new THREE.Mesh(
      makeCraggyRockGeo(r, 1, 50 + i * 1.7, 1.15, 0.52, 0.95),
      i % 2 === 0 ? slateCliffMat : deepSlateMat
    );
    st.position.set(sx, r * 0.22, sz);
    st.rotation.y = pebbleRand() * Math.PI * 2;
    group.add(st);
  }

  // Realistic curved swamp reed/grass blade tufts & 3D fern fronds
  const reedBladeGeo = createCurvedReedBladeGeometry(0.065, 0.92, 0.32);
  const fernFrondGeo = createCurvedReedBladeGeometry(0.18, 1.05, 0.46);
  const vegRand = makeSeededRand(8812);

  const reedSpots: Array<[number, number, number]> = [
    [2.7, 2.45, 1.05],
    [3.55, 2.85, 1.18],
    [4.55, 2.4, 1.1],
    [5.4, 2.2, 0.95],
    [3.9, 3.45, 0.95],
    [-2.95, 2.35, 1.05],
    [-3.85, 2.75, 1.15],
    [-4.85, 2.3, 1.05],
    [-5.65, 2.7, 0.92],
  ];
  for (const [tx, tz, sc] of reedSpots) {
    const tuft = new THREE.Group();
    tuft.position.set(tx, 0.02, tz);
    for (let b = 0; b < 10; b++) {
      const blade = new THREE.Mesh(reedBladeGeo, reedMat);
      blade.position.set((vegRand() - 0.5) * 0.65, 0, (vegRand() - 0.5) * 0.65);
      blade.rotation.set((vegRand() - 0.5) * 0.25, vegRand() * Math.PI * 2, (vegRand() - 0.5) * 0.25);
      blade.scale.setScalar(sc * (0.65 + vegRand() * 0.58));
      tuft.add(blade);
    }
    group.add(tuft);
  }

  const fernSpots: Array<[number, number, number, number]> = [
    [3.15, 0.05, 2.15, 0.95],
    [4.95, 0.05, 2.75, 1.08],
    [-3.35, 0.05, 2.1, 0.92],
    [-5.1, 0.05, 2.5, 1.05],
    [-2.05, 3.25, 0.25, 0.72],
    [2.15, 2.95, 0.35, 0.75],
  ];
  for (let i = 0; i < fernSpots.length; i++) {
    const [fx, fy, fz, sc] = fernSpots[i];
    const fern = createFernTuftGroup(fernFrondGeo, fernMat, 6, sc, 700 + i * 31);
    fern.position.set(fx, fy, fz);
    group.add(fern);
  }

  return { group };
}

// ---------------------------------------------------------------------------
// 2. INTERIOR SWAMP CAVE DUNGEON (Art-Direction Overhaul)
// ---------------------------------------------------------------------------

export interface SwampCaveInteriorHandle {
  group: THREE.Group;
  update: (dt: number, elapsedTime: number) => void;
  spawnWaterRipple: (wx: number, wz: number) => void;
  setExitSealed: (sealed: boolean) => void;
}

export function buildSwampCaveInterior(maxAniso: number): SwampCaveInteriorHandle {
  const group = new THREE.Group();
  group.position.set(SWAMP_CAVE_ORIGIN_X, 0, SWAMP_CAVE_ORIGIN_Z);

  const minX = -62;
  const maxX = 64;
  const minZ = -48;
  const maxZ = 48;

  // High-fidelity procedural texture suites (unified earth floor + calibrated slate rock + weathered bark)
  const { map: floorMap, bumpMap: floorBump } = createCaveFloorTextures(maxAniso);
  floorMap.repeat.set(18, 14);
  floorBump.repeat.set(18, 14);

  const { map: slateMap, bumpMap: slateBump } = createSlateRockTextures(maxAniso, true);
  slateMap.repeat.set(1.6, 1.6);
  slateBump.repeat.set(1.6, 1.6);

  const { baseTex: waterBaseTex, rippleTex: waterRippleTex, waterAlphaMap, shoreSheenMap } =
    createCaveWaterAssets(maxAniso, minX, maxX, minZ, maxZ);

  const { map: barkMap, bumpMap: barkBump } = createBarkTextures(maxAniso);
  const { map: canvasMap, alphaMap: canvasAlpha } = createTatteredCanvasTextures(maxAniso);
  const woodTex = createWoodPlankTexture(maxAniso);

  const mistTex = createSoftRadialGlowTexture(
    'rgba(118, 166, 188, 0.22)',
    'rgba(62, 108, 128, 0.07)'
  );
  const exitHaloTex = createSoftRadialGlowTexture(
    'rgba(90, 225, 240, 0.72)',
    'rgba(36, 158, 188, 0.20)'
  );

  // 2a. Deep dark underground void backdrop plane
  const voidPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 210),
    new THREE.MeshBasicMaterial({ color: 0x040709 })
  );
  voidPlane.rotation.x = -Math.PI / 2;
  voidPlane.position.set(0, -0.7, 0);
  group.add(voidPlane);

  // 2b. Continuous sculpted damp cave floor + solid overlapping slate rock walls with integrated top moss
  const step = 1.0;
  const nx = Math.round((maxX - minX) / step);
  const nz = Math.round((maxZ - minZ) / step);
  const vertsX = nx + 1;
  const vertsZ = nz + 1;

  const positions = new Float32Array(vertsX * vertsZ * 3);
  const colors = new Float32Array(vertsX * vertsZ * 3);
  const uvs = new Float32Array(vertsX * vertsZ * 2);
  const sdfGrid = new Float32Array(vertsX * vertsZ);

  const cCol = new THREE.Color();
  for (let iz = 0; iz < vertsZ; iz++) {
    const lz = minZ + iz * step;
    for (let ix = 0; ix < vertsX; ix++) {
      const lx = minX + ix * step;
      const idx = iz * vertsX + ix;
      const sdf = sampleSwampCaveSDF(lx, lz);
      sdfGrid[idx] = sdf;

      const waterField = sampleWaterFieldLocal(lx, lz);
      const waterDepth = smoothstep(0.16, -0.35, waterField);
      const shoreWet = smoothstep(0.45, -0.05, waterField);
      const micro =
        Math.sin(lx * 0.68 + lz * 0.52) * 0.04 + Math.cos(lx * 1.15 - lz * 0.88) * 0.025;
      const y = sampleSwampCaveSurfaceY(lx, lz);

      if (sdf <= 0) {
        // Unified damp cave earth & fine wet stone grit floor (no artificial green spotlights!)
        const wallFootAo = smoothstep(-2.4, 0.0, sdf) * 0.14;
        const base = 0.86 + micro * 1.4 - wallFootAo;
        let r = base * 0.90;
        let g = base * 0.92;
        let b = base * 0.91;

        if (shoreWet > 0.01) {
          r = r * (1 - shoreWet * 0.36) + 0.19 * shoreWet;
          g = g * (1 - shoreWet * 0.28) + 0.25 * shoreWet;
          b = b * (1 - shoreWet * 0.22) + 0.29 * shoreWet;
        }
        if (waterDepth > 0.01) {
          r = r * (1 - waterDepth * 0.45) + 0.14 * waterDepth;
          g = g * (1 - waterDepth * 0.32) + 0.28 * waterDepth;
          b = b * (1 - waterDepth * 0.25) + 0.34 * waterDepth;
        }
        cCol.setRGB(r, g, b);
      } else if (sdf < 3.6) {
        const t = Math.min(1, sdf / 2.2);
        const fade = sdf > 2.35 ? Math.max(0, 1 - (sdf - 2.35) / 1.25) : 1.0;
        const shade = (0.58 + t * 0.16 + micro * 1.4) * fade;
        cCol.setRGB(shade * 0.92, shade * 0.97, shade * 1.04);
      } else {
        cCol.setRGB(0.015, 0.025, 0.032);
      }

      positions[idx * 3] = lx;
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = lz;
      colors[idx * 3] = cCol.r;
      colors[idx * 3 + 1] = cCol.g;
      colors[idx * 3 + 2] = cCol.b;
      uvs[idx * 2] = (lx - minX) / (maxX - minX);
      uvs[idx * 2 + 1] = (lz - minZ) / (maxZ - minZ);
    }
  }

  const indices: number[] = [];
  for (let iz = 0; iz < nz; iz++) {
    for (let ix = 0; ix < nx; ix++) {
      const a = iz * vertsX + ix;
      const b = a + 1;
      const c = a + vertsX;
      const d = c + 1;
      const minCellSdf = Math.min(sdfGrid[a], sdfGrid[b], sdfGrid[c], sdfGrid[d]);
      if (minCellSdf > 3.55) continue;
      indices.push(a, c, b, b, c, d);
    }
  }

  const caveGeo = new THREE.BufferGeometry();
  caveGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  caveGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  caveGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  caveGeo.setIndex(indices);
  caveGeo.computeVertexNormals();

  const caveMat = new THREE.MeshStandardMaterial({
    map: floorMap,
    bumpMap: floorBump,
    bumpScale: 0.1,
    vertexColors: true,
    roughness: 0.9,
    metalness: 0.05,
  });
  // Natural moss grows organically along upward-facing upper cliff ledges of the cave terrain
  applyWorldSpaceTopMoss(caveMat, {
    strength: 0.82,
    minWorldY: 0.52,
    noiseScale: 0.30,
    slopeStart: 0.36,
    slopeEnd: 0.74,
  });

  const caveMesh = new THREE.Mesh(caveGeo, caveMat);
  caveMesh.receiveShadow = true;
  group.add(caveMesh);

  // Shared integrated top-moss slate rock material for ALL cave cliff rocks, pointed crags & floor boulders
  // (Calibrated neutral slate + world-space textured moss directly on top — ZERO floating green moss caps!)
  const mossyRockMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: slateMap,
    bumpMap: slateBump,
    bumpScale: 0.16,
    roughness: 0.88,
    metalness: 0.06,
  });
  applyWorldSpaceTopMoss(mossyRockMat, {
    strength: 0.94,
    minWorldY: 0.08,
    noiseScale: 0.42,
    slopeStart: 0.32,
    slopeEnd: 0.70,
  });

  // 2c. Natural Grounded Stratified Cliff Outcrops embedded seamlessly into cave walls
  const rand = makeSeededRand(14829);
  const rimRocks: Array<{
    x: number;
    y: number;
    z: number;
    sx: number;
    sy: number;
    sz: number;
    rx: number;
    ry: number;
    rz: number;
    color: number;
  }> = [];

  const naturalSlateTints = [0x929ca2, 0x859096, 0x9ea8ae, 0x8a9599, 0x7e888f];

  for (let lz = minZ + 1.5; lz <= maxZ - 1.5; lz += 2.25) {
    for (let lx = minX + 1.5; lx <= maxX - 1.5; lx += 2.25) {
      const jx = lx + (rand() - 0.5) * 1.25;
      const jz = lz + (rand() - 0.5) * 1.25;
      const d = sampleSwampCaveSDF(jx, jz);
      if (d > 0.42 && d < 2.35) {
        const surfY = sampleSwampCaveSurfaceY(jx, jz);
        const sx = 1.45 + rand() * 1.4;
        const sy = 1.25 + rand() * 1.35;
        const sz = 1.45 + rand() * 1.4;
        // Seat rock firmly deep inside the sculpted wall slope so it reads as solid bedrock, not dropped balls
        const yPos = surfY - sy * 0.42 + rand() * 0.25;
        const col = naturalSlateTints[Math.floor(rand() * naturalSlateTints.length)];
        rimRocks.push({
          x: jx,
          y: yPos,
          z: jz,
          sx,
          sy,
          sz,
          rx: (rand() - 0.5) * 0.24,
          ry: rand() * Math.PI * 2,
          rz: (rand() - 0.5) * 0.24,
          color: col,
        });
      }
    }
  }

  if (rimRocks.length > 0) {
    const cliffGeo = makeStratifiedCliffRockGeo(5.4);
    const inst = new THREE.InstancedMesh(cliffGeo, mossyRockMat, rimRocks.length);
    const dummy = new THREE.Object3D();
    const tmpCol = new THREE.Color();
    for (let i = 0; i < rimRocks.length; i++) {
      const r = rimRocks[i];
      dummy.position.set(r.x, r.y, r.z);
      dummy.rotation.set(r.rx, r.ry, r.rz);
      dummy.scale.set(r.sx, r.sy, r.sz);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
      tmpCol.setHex(r.color);
      inst.setColorAt(i, tmpCol);
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.computeBoundingSphere();
    group.add(inst);
  }

  // 2c-ii. Pointed Jagged Border Crags / Stalagmite Spires framing cave edges & walls
  const isNearReservedSpot = (lx: number, lz: number, pad = 2.6): boolean => {
    if (Math.hypot(lx - SWAMP_CAVE_EXIT_LOCAL.x, lz - SWAMP_CAVE_EXIT_LOCAL.z) < pad + 1.8) return true;
    if (Math.hypot(lx - SWAMP_CAVE_SPAWN_LOCAL.x, lz - SWAMP_CAVE_SPAWN_LOCAL.z) < pad + 1.4) return true;
    if (Math.hypot(lx - SWAMP_CAVE_ALTAR_LOCAL.x, lz - SWAMP_CAVE_ALTAR_LOCAL.z) < pad + 3.2) return true;
    if (Math.hypot(lx - 38.2, lz - 34.4) < pad + 3.6) return true; // SE tent
    for (let i = 0; i < SWAMP_CAVE_PLANK_BRIDGES.length; i++) {
      const br = SWAMP_CAVE_PLANK_BRIDGES[i];
      if (Math.hypot(lx - br.lx, lz - br.lz) < br.length * 0.62 + pad * 0.5) return true;
    }
    return false;
  };

  const borderSpireRand = makeSeededRand(31907);
  const borderSpires: Array<{
    x: number;
    y: number;
    z: number;
    sx: number;
    sy: number;
    sz: number;
    rx: number;
    ry: number;
    rz: number;
    color: number;
  }> = [];

  for (let lz = minZ + 2; lz <= maxZ - 2; lz += 3.1) {
    for (let lx = minX + 2; lx <= maxX - 2; lx += 3.1) {
      const jx = lx + (borderSpireRand() - 0.5) * 2.1;
      const jz = lz + (borderSpireRand() - 0.5) * 2.1;
      const d = sampleSwampCaveSDF(jx, jz);
      // Right along cave wall borders (outer edge of floor & foot of rock wall)
      if (d < -0.35 || d > 1.05) continue;
      if (borderSpireRand() > 0.52) continue;
      if (isNearReservedSpot(jx, jz, 2.2)) continue;

      const surfY = sampleSwampCaveSurfaceY(jx, jz);
      const eps = 0.25;
      const gx = sampleSwampCaveSDF(jx + eps, jz) - sampleSwampCaveSDF(jx - eps, jz);
      const gz = sampleSwampCaveSDF(jx, jz + eps) - sampleSwampCaveSDF(jx, jz - eps);
      const gLen = Math.max(0.001, Math.hypot(gx, gz));
      // Subtle natural tilt leaning slightly away from or toward the cavern
      const lean = (borderSpireRand() - 0.35) * 0.28;
      const sx = 0.62 + borderSpireRand() * 0.72;
      const sy = 0.85 + borderSpireRand() * 1.15;
      const sz = 0.62 + borderSpireRand() * 0.72;

      borderSpires.push({
        x: jx,
        y: surfY - 0.22,
        z: jz,
        sx,
        sy,
        sz,
        rx: (gz / gLen) * lean,
        ry: borderSpireRand() * Math.PI * 2,
        rz: -(gx / gLen) * lean,
        color: naturalSlateTints[Math.floor(borderSpireRand() * naturalSlateTints.length)],
      });
    }
  }

  // 2c-iii. Larger Standalone Floor Boulders, Pointed Floor Spires & Multi-Rock Clusters
  const pointedGeo = makePointedCragGeo(11.3);
  const boulderGeo = makeWeatheredBoulderGeo(7.7);

  const floorBoulders: Array<{
    x: number;
    y: number;
    z: number;
    sx: number;
    sy: number;
    sz: number;
    rx: number;
    ry: number;
    rz: number;
    color: number;
  }> = [];

  const floorSpireInstances: typeof borderSpires = [...borderSpires];
  const flRand = makeSeededRand(74219);

  for (let i = 0; i < SWAMP_CAVE_FLOOR_ROCKS.length; i++) {
    const rk = SWAMP_CAVE_FLOOR_ROCKS[i];
    const surfY = sampleSwampCaveSurfaceY(rk.lx, rk.lz);
    const col = naturalSlateTints[i % naturalSlateTints.length];

    if (rk.kind === 'pointed') {
      // Main tall pointed rock spire + 1–2 flanking smaller angled crags & grounded shoulder stone
      floorSpireInstances.push({
        x: rk.lx,
        y: surfY - 0.16,
        z: rk.lz,
        sx: rk.radius * 0.72,
        sy: rk.height * 0.62,
        sz: rk.radius * 0.68,
        rx: (flRand() - 0.5) * 0.18,
        ry: rk.yaw,
        rz: (flRand() - 0.5) * 0.18,
        color: col,
      });
      floorSpireInstances.push({
        x: rk.lx + Math.cos(rk.yaw + 0.8) * rk.radius * 0.42,
        y: surfY - 0.18,
        z: rk.lz + Math.sin(rk.yaw + 0.8) * rk.radius * 0.42,
        sx: rk.radius * 0.46,
        sy: rk.height * 0.38,
        sz: rk.radius * 0.44,
        rx: 0.22 * Math.sin(rk.yaw),
        ry: rk.yaw + 1.9,
        rz: -0.22 * Math.cos(rk.yaw),
        color: naturalSlateTints[(i + 1) % naturalSlateTints.length],
      });
      floorBoulders.push({
        x: rk.lx + Math.cos(rk.yaw + 3.4) * rk.radius * 0.45,
        y: surfY - 0.12,
        z: rk.lz + Math.sin(rk.yaw + 3.4) * rk.radius * 0.45,
        sx: rk.radius * 0.55,
        sy: rk.height * 0.28,
        sz: rk.radius * 0.5,
        rx: 0.08,
        ry: rk.yaw + 2.4,
        rz: -0.06,
        color: naturalSlateTints[(i + 2) % naturalSlateTints.length],
      });
    } else if (rk.kind === 'boulder') {
      // Substantial grounded weathered mossy boulder + companion low rock beside it
      floorBoulders.push({
        x: rk.lx,
        y: surfY - 0.14,
        z: rk.lz,
        sx: rk.radius * 1.02,
        sy: rk.height * 0.86,
        sz: rk.radius * 0.92,
        rx: (flRand() - 0.5) * 0.12,
        ry: rk.yaw,
        rz: (flRand() - 0.5) * 0.12,
        color: col,
      });
      floorBoulders.push({
        x: rk.lx + Math.cos(rk.yaw + 1.1) * rk.radius * 0.72,
        y: surfY - 0.14,
        z: rk.lz + Math.sin(rk.yaw + 1.1) * rk.radius * 0.72,
        sx: rk.radius * 0.48,
        sy: rk.height * 0.42,
        sz: rk.radius * 0.45,
        rx: 0.05,
        ry: rk.yaw + 1.4,
        rz: -0.05,
        color: naturalSlateTints[(i + 2) % naturalSlateTints.length],
      });
    } else {
      // Sculpted mixed cluster: boulder base + angled pointed crag + low accent stone
      floorBoulders.push({
        x: rk.lx,
        y: surfY - 0.14,
        z: rk.lz,
        sx: rk.radius * 0.88,
        sy: rk.height * 0.55,
        sz: rk.radius * 0.82,
        rx: 0.06,
        ry: rk.yaw,
        rz: -0.06,
        color: col,
      });
      floorSpireInstances.push({
        x: rk.lx + Math.cos(rk.yaw + 2.2) * rk.radius * 0.35,
        y: surfY - 0.15,
        z: rk.lz + Math.sin(rk.yaw + 2.2) * rk.radius * 0.35,
        sx: rk.radius * 0.52,
        sy: rk.height * 0.56,
        sz: rk.radius * 0.48,
        rx: 0.15,
        ry: rk.yaw + 1.2,
        rz: -0.14,
        color: naturalSlateTints[(i + 3) % naturalSlateTints.length],
      });
    }
  }

  // Additional scattered medium floor edge stones tucked right along cave walls (non-blocking visual density)
  for (let lz = minZ + 2; lz <= maxZ - 2; lz += 2.6) {
    for (let lx = minX + 2; lx <= maxX - 2; lx += 2.6) {
      const jx = lx + (flRand() - 0.5) * 1.8;
      const jz = lz + (flRand() - 0.5) * 1.8;
      const d = sampleSwampCaveSDF(jx, jz);
      if (d < -1.15 || d > -0.15) continue;
      if (flRand() > 0.38) continue;
      if (isNearReservedSpot(jx, jz, 1.8)) continue;
      const surfY = sampleSwampCaveSurfaceY(jx, jz);
      const r = 0.36 + flRand() * 0.44;
      floorBoulders.push({
        x: jx,
        y: surfY - 0.08,
        z: jz,
        sx: r * (1.0 + flRand() * 0.5),
        sy: r * (0.48 + flRand() * 0.42),
        sz: r * (0.9 + flRand() * 0.45),
        rx: (flRand() - 0.5) * 0.2,
        ry: flRand() * Math.PI * 2,
        rz: (flRand() - 0.5) * 0.2,
        color: naturalSlateTints[Math.floor(flRand() * naturalSlateTints.length)],
      });
    }
  }

  // Register exact spatial rock colliders matching ALL border outcrops, border spires, floor boulders & edge stones
  // (Zero visual changes — strictly aligns collision boundaries with the rendered rock geometry!)
  resetSwampCaveRockColliders();
  registerSwampCaveRockCollider(SWAMP_CAVE_ALTAR_LOCAL.x, SWAMP_CAVE_ALTAR_LOCAL.z - 1.2, 2.2);

  const clampColliderRadiusClearOfCriticalPaths = (rx: number, rz: number, desiredR: number): number => {
    let maxAllowed = desiredR;
    const keepClear = (px: number, pz: number, clearance: number) => {
      const dist = Math.hypot(rx - px, rz - pz);
      if (dist - clearance < maxAllowed) {
        maxAllowed = Math.max(0, dist - clearance);
      }
    };
    keepClear(SWAMP_CAVE_SPAWN_LOCAL.x, SWAMP_CAVE_SPAWN_LOCAL.z, 1.8);
    keepClear(SWAMP_CAVE_EXIT_LOCAL.x, SWAMP_CAVE_EXIT_LOCAL.z, 2.0);
    for (let i = 0; i < SWAMP_CAVE_PLANK_BRIDGES.length; i++) {
      const br = SWAMP_CAVE_PLANK_BRIDGES[i];
      keepClear(br.lx, br.lz, br.width * 0.65 + 0.85);
    }
    for (let i = 0; i < SWAMP_CAVE_BOSS_FOG_GATES.length; i++) {
      const gate = SWAMP_CAVE_BOSS_FOG_GATES[i];
      keepClear(gate.worldX - SWAMP_CAVE_ORIGIN_X, gate.worldZ - SWAMP_CAVE_ORIGIN_Z, 2.1);
    }
    return maxAllowed;
  };

  // 1) Protruding stratified cliff wall rocks along cave borders (rimRocks)
  for (let i = 0; i < rimRocks.length; i++) {
    const r = rimRocks[i];
    const d = sampleSwampCaveSDF(r.x, r.z);
    // Stratified cliff geometry widens slightly at player waist/base (~1.08x average horizontal scale)
    const visR = ((r.sx + r.sz) * 0.5) * 1.08;
    // Register every rim cliff rock whose visual base reaches near or into the walkable floor
    if (d - visR < 0.25) {
      // Cap inward intrusion at 1.85m past wall SDF so narrow r>=3.2m corridors always keep >=2.7m clear passage
      const safeR = clampColliderRadiusClearOfCriticalPaths(r.x, r.z, Math.min(visR, d + 1.85));
      if (safeR >= 0.38) {
        registerSwampCaveRockCollider(r.x, r.z, safeR);
      }
    }
  }

  // 2) Pointed jagged border crags & floor spire instances (floorSpireInstances includes borderSpires + floor spires)
  for (let i = 0; i < floorSpireInstances.length; i++) {
    const s = floorSpireInstances[i];
    const visR = ((s.sx + s.sz) * 0.5) * 0.92;
    const safeR = clampColliderRadiusClearOfCriticalPaths(s.x, s.z, visR);
    if (safeR >= 0.32) {
      registerSwampCaveRockCollider(s.x, s.z, safeR);
    }
  }

  // 3) Standalone floor boulders, companion rocks, and knee/waist-high border edge boulders
  for (let i = 0; i < floorBoulders.length; i++) {
    const b = floorBoulders[i];
    if (Math.max(b.sx, b.sz) < 0.5) continue;
    // Weathered boulder geometry widens at its base (baseWiden = 1.15)
    const visR = ((b.sx + b.sz) * 0.5) * 1.02;
    const safeR = clampColliderRadiusClearOfCriticalPaths(b.x, b.z, visR);
    if (safeR >= 0.34) {
      registerSwampCaveRockCollider(b.x, b.z, safeR);
    }
  }

  if (floorSpireInstances.length > 0) {
    const spireInst = new THREE.InstancedMesh(pointedGeo, mossyRockMat, floorSpireInstances.length);
    const dummy = new THREE.Object3D();
    const tmpCol = new THREE.Color();
    for (let i = 0; i < floorSpireInstances.length; i++) {
      const s = floorSpireInstances[i];
      dummy.position.set(s.x, s.y, s.z);
      dummy.rotation.set(s.rx, s.ry, s.rz);
      dummy.scale.set(s.sx, s.sy, s.sz);
      dummy.updateMatrix();
      spireInst.setMatrixAt(i, dummy.matrix);
      tmpCol.setHex(s.color);
      spireInst.setColorAt(i, tmpCol);
    }
    spireInst.instanceMatrix.needsUpdate = true;
    if (spireInst.instanceColor) spireInst.instanceColor.needsUpdate = true;
    spireInst.computeBoundingSphere();
    group.add(spireInst);
  }

  if (floorBoulders.length > 0) {
    const bInst = new THREE.InstancedMesh(boulderGeo, mossyRockMat, floorBoulders.length);
    const dummy = new THREE.Object3D();
    const tmpCol = new THREE.Color();
    for (let i = 0; i < floorBoulders.length; i++) {
      const b = floorBoulders[i];
      dummy.position.set(b.x, b.y, b.z);
      dummy.rotation.set(b.rx, b.ry, b.rz);
      dummy.scale.set(b.sx, b.sy, b.sz);
      dummy.updateMatrix();
      bInst.setMatrixAt(i, dummy.matrix);
      tmpCol.setHex(b.color);
      bInst.setColorAt(i, tmpCol);
    }
    bInst.instanceMatrix.needsUpdate = true;
    if (bInst.instanceColor) bInst.instanceColor.needsUpdate = true;
    bInst.computeBoundingSphere();
    group.add(bInst);
  }

  // Flat weathered mossy stone plinth in the NE annex pool alcove so the hidden green chest rests cleanly above water
  const poolPlinth = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.32, 0.54, 9), mossyRockMat);
  poolPlinth.position.set(
    SWAMP_CAVE_POOL_CHEST_LOCAL.x,
    SWAMP_CAVE_POOL_CHEST_LOCAL.y - 0.27,
    SWAMP_CAVE_POOL_CHEST_LOCAL.z
  );
  poolPlinth.rotation.y = 0.4;
  poolPlinth.receiveShadow = true;
  poolPlinth.castShadow = true;
  group.add(poolPlinth);
  registerSwampCaveRockCollider(SWAMP_CAVE_POOL_CHEST_LOCAL.x, SWAMP_CAVE_POOL_CHEST_LOCAL.z, 0.72);

  // 2d. Realistic Two-Layer Animated Cave Water (Smooth SDF Contoured Alpha)
  const spanW = maxX - minX;
  const spanH = maxZ - minZ;
  const centerX = (minX + maxX) * 0.5;
  const centerZ = (minZ + maxZ) * 0.5;
  const waterPlaneGeo = new THREE.PlaneGeometry(spanW, spanH, 1, 1);

  const waterBaseMat = new THREE.MeshStandardMaterial({
    color: 0x165e74,
    map: waterBaseTex,
    alphaMap: waterAlphaMap,
    transparent: true,
    opacity: 0.72,
    roughness: 0.18,
    metalness: 0.24,
    depthWrite: false,
  });
  const waterBaseMesh = new THREE.Mesh(waterPlaneGeo, waterBaseMat);
  waterBaseMesh.rotation.x = -Math.PI / 2;
  waterBaseMesh.position.set(centerX, 0.055, centerZ);
  waterBaseMesh.renderOrder = 2;
  group.add(waterBaseMesh);

  const waterRippleMat = new THREE.MeshBasicMaterial({
    color: 0x76c8de,
    map: waterRippleTex,
    alphaMap: waterAlphaMap,
    transparent: true,
    opacity: 0.34,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const waterRippleMesh = new THREE.Mesh(waterPlaneGeo, waterRippleMat);
  waterRippleMesh.rotation.x = -Math.PI / 2;
  waterRippleMesh.position.set(centerX, 0.072, centerZ);
  waterRippleMesh.renderOrder = 3;
  group.add(waterRippleMesh);

  const shoreSheenMat = new THREE.MeshBasicMaterial({
    color: 0x7cc8d8,
    alphaMap: shoreSheenMap,
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const shoreSheenMesh = new THREE.Mesh(waterPlaneGeo, shoreSheenMat);
  shoreSheenMesh.rotation.x = -Math.PI / 2;
  shoreSheenMesh.position.set(centerX, 0.078, centerZ);
  shoreSheenMesh.renderOrder = 3;
  group.add(shoreSheenMesh);

  // Shoreline Pebbles, River Stones & Submerged Gravel along water margins
  const shoreStones: Array<{ x: number; y: number; z: number; sx: number; sy: number; sz: number; ry: number; col: number }> = [];
  const pRand = makeSeededRand(55213);
  for (let lz = minZ + 2; lz <= maxZ - 2; lz += 1.65) {
    for (let lx = minX + 2; lx <= maxX - 2; lx += 1.65) {
      const jx = lx + (pRand() - 0.5) * 1.25;
      const jz = lz + (pRand() - 0.5) * 1.25;
      const cSdf = sampleSwampCaveSDF(jx, jz);
      if (cSdf > -0.15) continue;
      const wf = sampleWaterFieldLocal(jx, jz);
      const isShore = wf > -0.16 && wf < 0.24;
      const isSubmerged = wf <= -0.16 && pRand() < 0.26;
      if (!isShore && !isSubmerged) continue;
      if (isShore && pRand() > 0.52) continue;

      const r = isShore ? 0.16 + pRand() * 0.28 : 0.12 + pRand() * 0.2;
      shoreStones.push({
        x: jx,
        y: isSubmerged ? -0.14 : -0.02 + pRand() * 0.06,
        z: jz,
        sx: r * (1.0 + pRand() * 0.6),
        sy: r * (0.42 + pRand() * 0.25),
        sz: r * (0.9 + pRand() * 0.5),
        ry: pRand() * Math.PI * 2,
        col: isSubmerged ? 0x3a4e56 : pRand() > 0.35 ? 0x6c757a : 0x566454,
      });
    }
  }
  if (shoreStones.length > 0) {
    const pebGeo = makeCraggyRockGeo(1.0, 1, 18.4, 1, 1, 1);
    const pebMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: slateMap,
      roughness: 0.72,
      metalness: 0.08,
    });
    const pebInst = new THREE.InstancedMesh(pebGeo, pebMat, shoreStones.length);
    const dummy = new THREE.Object3D();
    const tmpCol = new THREE.Color();
    for (let i = 0; i < shoreStones.length; i++) {
      const st = shoreStones[i];
      dummy.position.set(st.x, st.y, st.z);
      dummy.rotation.set((pRand() - 0.5) * 0.2, st.ry, (pRand() - 0.5) * 0.2);
      dummy.scale.set(st.sx, st.sy, st.sz);
      dummy.updateMatrix();
      pebInst.setMatrixAt(i, dummy.matrix);
      tmpCol.setHex(st.col);
      pebInst.setColorAt(i, tmpCol);
    }
    pebInst.instanceMatrix.needsUpdate = true;
    if (pebInst.instanceColor) pebInst.instanceColor.needsUpdate = true;
    pebInst.computeBoundingSphere();
    group.add(pebInst);
  }

  // 2f. Central Stepped Ruined Stone Altar (carved natural mossy slate — NO mismatched floor brick decals!)
  {
    const altarGroup = new THREE.Group();
    altarGroup.position.set(SWAMP_CAVE_ALTAR_LOCAL.x, 0, SWAMP_CAVE_ALTAR_LOCAL.z);
    const altarStoneMat = new THREE.MeshStandardMaterial({
      color: 0x868f94,
      map: slateMap,
      bumpMap: slateBump,
      bumpScale: 0.12,
      roughness: 0.88,
      metalness: 0.06,
    });
    applyWorldSpaceTopMoss(altarStoneMat, { strength: 0.72, minWorldY: 0.1, noiseScale: 0.45 });

    const darkAltarMat = new THREE.MeshStandardMaterial({
      color: 0x626b70,
      map: slateMap,
      bumpMap: slateBump,
      bumpScale: 0.14,
      roughness: 0.92,
    });
    applyWorldSpaceTopMoss(darkAltarMat, { strength: 0.65, minWorldY: 0.2, noiseScale: 0.48 });

    for (let s = 0; s < 4; s++) {
      const w = 5.4 - s * 0.45;
      const stepMesh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.34, 1.12), altarStoneMat);
      stepMesh.position.set(0, 0.17 + s * 0.3, 1.8 - s * 0.95);
      stepMesh.castShadow = true;
      stepMesh.receiveShadow = true;
      altarGroup.add(stepMesh);
    }
    const dais = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.55, 2.2), darkAltarMat);
    dais.position.set(0, 0.78, -1.6);
    altarGroup.add(dais);

    const capSlab = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.24, 2.45), altarStoneMat);
    capSlab.position.set(0, 1.62, -1.6);
    altarGroup.add(capSlab);

    const lintelLeft = new THREE.Mesh(new THREE.BoxGeometry(0.76, 2.45, 0.86), altarStoneMat);
    lintelLeft.position.set(-2.35, 1.22, -0.35);
    altarGroup.add(lintelLeft);
    const lintelRight = new THREE.Mesh(new THREE.BoxGeometry(0.76, 2.05, 0.86), altarStoneMat);
    lintelRight.position.set(2.35, 1.02, -0.35);
    lintelRight.rotation.z = -0.05;
    altarGroup.add(lintelRight);

    group.add(altarGroup);
  }

  // 2g. SE Weathered Tattered Rustic Camp Tent
  {
    const tent = new THREE.Group();
    tent.position.set(38.2, 0.02, 34.4);

    const baseStoneMat = new THREE.MeshStandardMaterial({
      color: 0x7e878b,
      map: slateMap,
      bumpMap: slateBump,
      bumpScale: 0.12,
      roughness: 0.92,
    });
    applyWorldSpaceTopMoss(baseStoneMat, { strength: 0.7, minWorldY: 0.04, noiseScale: 0.5 });

    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const slab = new THREE.Mesh(makeCraggyRockGeo(1.35, 1, 80 + i * 2.3, 1.35, 0.14, 1.1), baseStoneMat);
      slab.position.set(Math.cos(a) * 1.9, 0.08, Math.sin(a) * 1.9);
      slab.rotation.y = a + 0.4;
      tent.add(slab);
    }

    const darkWoodMat = new THREE.MeshStandardMaterial({
      color: 0x4b3826,
      map: barkMap,
      bumpMap: barkBump,
      bumpScale: 0.09,
      roughness: 0.93,
    });
    const postRadius = 3.15;
    for (let i = 0; i < 8; i++) {
      if (i === 2) continue;
      const a = (i / 8) * Math.PI * 2;
      const px = Math.cos(a) * postRadius;
      const pz = Math.sin(a) * postRadius;
      const h = i === 5 ? 1.55 : 2.55 + (i % 2) * 0.2;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, h, 6), darkWoodMat);
      post.position.set(px, h * 0.5, pz);
      post.rotation.z = i % 3 === 0 ? 0.06 : -0.04;
      tent.add(post);

      if (i !== 5) {
        const rafterLen = Math.hypot(postRadius, 1.45);
        const rafter = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, rafterLen, 5), darkWoodMat);
        rafter.position.set(px * 0.5, h + 0.55, pz * 0.5);
        rafter.lookAt(0.12, 3.85, -0.1);
        rafter.rotateX(Math.PI * 0.5);
        tent.add(rafter);
      }
    }

    const canopyGeo = new THREE.ConeGeometry(3.65, 2.05, 16, 4, true);
    const cPos = canopyGeo.attributes.position;
    for (let i = 0; i < cPos.count; i++) {
      const vx = cPos.getX(i);
      const vy = cPos.getY(i);
      const vz = cPos.getZ(i);
      const angle = Math.atan2(vz, vx);
      const normY = (vy + 1.025) / 2.05;
      const sag = Math.sin(angle * 8) * 0.11 * (1 - normY);
      const droop = -Math.sin(normY * Math.PI) * 0.18;
      cPos.setXYZ(i, vx + Math.cos(angle) * sag, vy + droop, vz + Math.sin(angle) * sag);
    }
    canopyGeo.computeVertexNormals();

    const canopyMat = new THREE.MeshStandardMaterial({
      map: canvasMap,
      alphaMap: canvasAlpha,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
      roughness: 0.94,
      metalness: 0.02,
    });
    const canopy = new THREE.Mesh(canopyGeo, canopyMat);
    canopy.position.set(0.08, 3.18, -0.06);
    canopy.rotation.y = -0.35;
    tent.add(canopy);

    const centerTip = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.85, 6), darkWoodMat);
    centerTip.position.set(0.08, 4.15, -0.06);
    centerTip.rotation.z = 0.08;
    tent.add(centerTip);

    group.add(tent);
  }

  // 2h. Rustic Wooden Plank Bridges across narrow crevices
  const plankMat = new THREE.MeshStandardMaterial({
    color: 0x6f553b,
    map: woodTex,
    roughness: 0.92,
  });
  const beamMat = new THREE.MeshStandardMaterial({ color: 0x3a2c1e, roughness: 0.95 });

  for (const br of SWAMP_CAVE_PLANK_BRIDGES) {
    const bg = new THREE.Group();
    bg.position.set(br.lx, 0.14, br.lz);
    bg.rotation.y = br.yaw;

    for (const sx of [-br.width * 0.34, br.width * 0.34]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, br.length), beamMat);
      beam.position.set(sx, -0.02, 0);
      bg.add(beam);
    }
    const plankCount = Math.max(6, Math.round(br.length * 1.9));
    for (let p = 0; p < plankCount; p++) {
      const t = (p / (plankCount - 1) - 0.5) * (br.length - 0.35);
      const pw = br.width * (0.94 + Math.sin(p * 3.1) * 0.06);
      const plank = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.09, 0.36), plankMat);
      plank.position.set(Math.sin(p * 2.3) * 0.06, 0.06, t);
      plank.rotation.y = Math.sin(p * 4.7) * 0.035;
      plank.receiveShadow = true;
      bg.add(plank);
    }
    group.add(bg);
  }

  // 2i. Wooden Crates & Barrels in explorable alcoves (ALL flat green bedroll squares removed!)
  const crateGeo = new THREE.BoxGeometry(0.88, 0.82, 0.88);
  const barrelGeo = new THREE.CylinderGeometry(0.36, 0.4, 0.92, 8);

  const campProps: Array<{ x: number; z: number; kind: 'crate' | 'barrel'; ry: number; sc?: number }> = [
    { x: -46.8, z: 36.2, kind: 'crate', ry: 0.35 },
    { x: -45.7, z: 36.7, kind: 'crate', ry: -0.25, sc: 0.82 },
    { x: -44.8, z: 35.8, kind: 'barrel', ry: 0.1 },
    { x: -27.2, z: -20.5, kind: 'crate', ry: 0.55 },
    { x: -26.4, z: -21.2, kind: 'barrel', ry: 0.2 },
    { x: 14.5, z: 7.5, kind: 'crate', ry: 0.15 },
    { x: 20.4, z: 10.6, kind: 'barrel', ry: 0.4 },
    { x: 39.2, z: 15.2, kind: 'crate', ry: 0.2 },
    { x: 40.3, z: 15.0, kind: 'barrel', ry: 0.8 },
    { x: 42.8, z: 24.5, kind: 'crate', ry: -0.35, sc: 1.15 },
  ];
  for (const cp of campProps) {
    const mesh = new THREE.Mesh(cp.kind === 'crate' ? crateGeo : barrelGeo, plankMat);
    const sc = cp.sc ?? 1;
    mesh.scale.setScalar(sc);
    mesh.position.set(cp.x, 0.42 * sc, cp.z);
    mesh.rotation.y = cp.ry;
    group.add(mesh);
  }

  // 2j. Whole-Cave Sculpted Gnarled Tree Roots cascading down ALL cave walls & snaking across the entire cave floor!
  // (COMPLETELY replaces the thin brown floor scratches!)
  const rootBarkMat = new THREE.MeshStandardMaterial({
    color: 0x9c7b5c,
    map: barkMap,
    bumpMap: barkBump,
    bumpScale: 0.16,
    roughness: 0.91,
    metalness: 0.03,
  });
  applyWorldSpaceTopMoss(rootBarkMat, {
    strength: 0.56,
    minWorldY: -0.04,
    noiseScale: 0.55,
    slopeStart: 0.42,
    slopeEnd: 0.80,
  });

  const rootRand = makeSeededRand(82411);
  const rootAnchors: Array<{ x: number; z: number; ix: number; iz: number }> = [];

  // Sample well-spaced wall anchors around the ENTIRE cavern perimeter (walls of every chamber & tunnel)
  for (let lz = minZ + 3; lz <= maxZ - 3; lz += 3.2) {
    for (let lx = minX + 3; lx <= maxX - 3; lx += 3.2) {
      const jx = lx + (rootRand() - 0.5) * 2.2;
      const jz = lz + (rootRand() - 0.5) * 2.2;
      const d = sampleSwampCaveSDF(jx, jz);
      if (d < 1.15 || d > 2.05) continue;
      if (isNearReservedSpot(jx, jz, 3.0)) continue;

      // Enforce healthy spacing so roots weave naturally everywhere without clumping
      let tooClose = false;
      for (let k = 0; k < rootAnchors.length; k++) {
        const a = rootAnchors[k];
        if (Math.hypot(jx - a.x, jz - a.z) < 6.4) {
          tooClose = true;
          break;
        }
      }
      if (tooClose) continue;

      // Compute inward wall normal pointing down the cliff face into the cave floor
      const eps = 0.28;
      const gx = sampleSwampCaveSDF(jx + eps, jz) - sampleSwampCaveSDF(jx - eps, jz);
      const gz = sampleSwampCaveSDF(jx, jz + eps) - sampleSwampCaveSDF(jx, jz - eps);
      const gLen = Math.hypot(gx, gz);
      if (gLen < 0.001) continue;
      rootAnchors.push({ x: jx, z: jz, ix: -gx / gLen, iz: -gz / gLen });
    }
  }

  // Helper to build a single terrain-hugging wall-to-floor gnarled root spline
  const buildRootSpline = (
    startX: number,
    startZ: number,
    dirX: number,
    dirZ: number,
    steps: number,
    stepLen: number,
    startRad: number,
    endRad: number,
    seed: number,
    isBranch: boolean
  ): THREE.Vector3[] => {
    const pts: THREE.Vector3[] = [];
    let cx = startX;
    let cz = startZ;
    let heading = Math.atan2(dirZ, dirX);
    const curveBias = (rootRand() - 0.5) * 0.24;
    const waveFreq = 0.65 + rootRand() * 0.55;
    const wavePhase = rootRand() * Math.PI * 2 + seed;

    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const sdf = sampleSwampCaveSDF(cx, cz);
      const surfY = sampleSwampCaveSurfaceY(cx, cz);
      const approxRad = endRad + (startRad - endRad) * Math.pow(1 - t, 0.72);

      let py: number;
      if (sdf > 0.15) {
        // Cascading tightly down the rocky cave wall face
        py = surfY + approxRad * (isBranch ? 0.18 : 0.28);
      } else {
        // Snaking half-embedded across the cave floor with subtle organic gnarled arches
        const arch = Math.max(0, Math.sin(t * Math.PI * 2.5 + wavePhase)) * (isBranch ? 0.05 : 0.09);
        const sinkTip = t > 0.82 ? -((t - 0.82) / 0.18) * approxRad * 0.95 : 0;
        py = surfY + approxRad * 0.32 + arch + sinkTip;
      }

      pts.push(new THREE.Vector3(cx, py, cz));

      // Advance forward with organic S-curve meandering
      const turn = curveBias + Math.sin(s * waveFreq + wavePhase) * 0.28;
      heading += turn;
      const nxPos = cx + Math.cos(heading) * stepLen;
      const nzPos = cz + Math.sin(heading) * stepLen;

      // Stop gracefully before punching back deep into an opposite wall or reserved landmark
      if (s >= 3) {
        const nextSdf = sampleSwampCaveSDF(nxPos, nzPos);
        if (nextSdf > 0.95) {
          // Climb slightly into the opposite rock wall foot and finish cleanly!
          const endY = sampleSwampCaveSurfaceY(nxPos, nzPos) + endRad * 0.2;
          pts.push(new THREE.Vector3(nxPos, endY, nzPos));
          break;
        }
        if (isNearReservedSpot(nxPos, nzPos, 1.5)) break;
      }
      cx = nxPos;
      cz = nzPos;
    }
    return pts;
  };

  const rootGeos: THREE.BufferGeometry[] = [];
  for (let i = 0; i < rootAnchors.length; i++) {
    const anchor = rootAnchors[i];
    const startRad = 0.28 + rootRand() * 0.16;
    const endRad = 0.09 + rootRand() * 0.045;
    const steps = 6 + Math.floor(rootRand() * 5);
    const stepLen = 1.15 + rootRand() * 0.45;

    const mainPts = buildRootSpline(
      anchor.x,
      anchor.z,
      anchor.ix,
      anchor.iz,
      steps,
      stepLen,
      startRad,
      endRad,
      i * 3.7 + 1.1,
      false
    );
    if (mainPts.length >= 4) {
      rootGeos.push(
        createGnarledTreeRootGeometry(
          mainPts,
          startRad,
          endRad,
          Math.max(16, mainPts.length * 3),
          7,
          i * 2.9
        )
      );

      // Spawn 1–2 gnarled branching roots splitting off along the wall base and floor!
      const branchCount = rootRand() < 0.72 ? 2 : 1;
      for (let b = 0; b < branchCount; b++) {
        const splitIdx = Math.min(mainPts.length - 2, 1 + b + Math.floor(rootRand() * 2));
        const pSplit = mainPts[splitIdx];
        const pNext = mainPts[Math.min(mainPts.length - 1, splitIdx + 1)];
        const baseAng = Math.atan2(pNext.z - pSplit.z, pNext.x - pSplit.x);
        const sideSign = b % 2 === 0 ? 1 : -1;
        const forkAng = baseAng + sideSign * (0.45 + rootRand() * 0.55);
        const bStartR = startRad * (0.58 - b * 0.1);
        const bEndR = 0.068 + rootRand() * 0.03;

        const branchPts = buildRootSpline(
          pSplit.x,
          pSplit.z,
          Math.cos(forkAng),
          Math.sin(forkAng),
          3 + Math.floor(rootRand() * 3),
          0.95 + rootRand() * 0.35,
          bStartR,
          bEndR,
          i * 7.1 + b * 13.3,
          true
        );
        if (branchPts.length >= 3) {
          rootGeos.push(
            createGnarledTreeRootGeometry(
              branchPts,
              bStartR,
              bEndR,
              Math.max(10, branchPts.length * 3),
              6,
              i * 5.3 + b * 4.1
            )
          );
        }
      }
    }
  }

  // Merge all gnarled wall & floor tree roots into a single BufferGeometry (1 draw call!)
  if (rootGeos.length > 0) {
    let totalVerts = 0;
    let totalIndices = 0;
    for (let i = 0; i < rootGeos.length; i++) {
      totalVerts += rootGeos[i].attributes.position.count;
      const idxAttr = rootGeos[i].getIndex();
      totalIndices += idxAttr ? idxAttr.count : rootGeos[i].attributes.position.count;
    }
    const mergedPos = new Float32Array(totalVerts * 3);
    const mergedNorm = new Float32Array(totalVerts * 3);
    const mergedUv = new Float32Array(totalVerts * 2);
    const mergedIdx = new Uint32Array(totalIndices);
    let vOff = 0;
    let iOff = 0;
    for (let i = 0; i < rootGeos.length; i++) {
      const g = rootGeos[i];
      const posArr = g.attributes.position.array as Float32Array;
      const normArr = g.attributes.normal.array as Float32Array;
      const uvArr = g.attributes.uv.array as Float32Array;
      const vCount = g.attributes.position.count;
      mergedPos.set(posArr, vOff * 3);
      mergedNorm.set(normArr, vOff * 3);
      mergedUv.set(uvArr, vOff * 2);
      const idxAttr = g.getIndex();
      if (idxAttr) {
        for (let k = 0; k < idxAttr.count; k++) {
          mergedIdx[iOff++] = idxAttr.getX(k) + vOff;
        }
      } else {
        for (let k = 0; k < vCount; k++) {
          mergedIdx[iOff++] = k + vOff;
        }
      }
      vOff += vCount;
      g.dispose();
    }
    const mergedRootsGeo = new THREE.BufferGeometry();
    mergedRootsGeo.setAttribute('position', new THREE.BufferAttribute(mergedPos, 3));
    mergedRootsGeo.setAttribute('normal', new THREE.BufferAttribute(mergedNorm, 3));
    mergedRootsGeo.setAttribute('uv', new THREE.BufferAttribute(mergedUv, 2));
    mergedRootsGeo.setIndex(new THREE.BufferAttribute(mergedIdx, 1));
    mergedRootsGeo.computeBoundingSphere();

    const rootsMesh = new THREE.Mesh(mergedRootsGeo, rootBarkMat);
    rootsMesh.receiveShadow = true;
    group.add(rootsMesh);
  }

  // 2k. Lush Spread of Cave Grass Clumps & Arching Cave Ferns across the ENTIRE Cave Floor!
  const vegRand = makeSeededRand(63913);
  const grassInstances: Array<{ x: number; y: number; z: number; sx: number; sy: number; sz: number; ry: number; col: number }> = [];
  const fernInstances: Array<{ x: number; y: number; z: number; sc: number; ry: number; col: number }> = [];

  const grassPalette = [0x6f8e48, 0x5c7a3d, 0x7a9650, 0x4f6d37, 0x678143, 0x567139];
  const fernPalette = [0x466b38, 0x3b5d30, 0x537841, 0x36542b];

  const isInsideFloorRock = (lx: number, lz: number): boolean => {
    for (let i = 0; i < SWAMP_CAVE_FLOOR_ROCKS.length; i++) {
      const rk = SWAMP_CAVE_FLOOR_ROCKS[i];
      if (Math.hypot(lx - rk.lx, lz - rk.lz) < rk.colliderRadius * 0.88) return true;
    }
    return false;
  };

  for (let lz = minZ + 2; lz <= maxZ - 2; lz += 1.45) {
    for (let lx = minX + 2; lx <= maxX - 2; lx += 1.45) {
      const jx = lx + (vegRand() - 0.5) * 1.25;
      const jz = lz + (vegRand() - 0.5) * 1.25;
      const sdf = sampleSwampCaveSDF(jx, jz);
      if (sdf > -0.18) continue;
      if (isInsideFloorRock(jx, jz)) continue;
      if (isNearReservedSpot(jx, jz, 1.4)) continue;

      const wf = sampleWaterFieldLocal(jx, jz);
      // Skip deep water centers, allow lush grass along dry floor and damp shorelines!
      if (wf < -0.04) continue;

      // Natural organic clustering noise so grass forms lush patches across the whole cave floor
      const patchNoise =
        Math.sin(jx * 0.28 + jz * 0.21) * 0.5 +
        Math.cos(jx * 0.52 - jz * 0.44) * 0.35 +
        Math.sin(jx * 0.14 - jz * 0.18) * 0.25;
      const nearWall = sdf > -1.7;
      const nearShore = wf < 0.34;
      const spawnChance = nearWall ? 0.58 : nearShore ? 0.52 : patchNoise > -0.08 ? 0.36 : 0.14;

      if (vegRand() < spawnChance) {
        const surfY = sampleSwampCaveSurfaceY(jx, jz);
        const baseScale = nearWall ? 0.95 + vegRand() * 0.65 : 0.72 + vegRand() * 0.62;
        grassInstances.push({
          x: jx,
          y: surfY,
          z: jz,
          sx: baseScale * (0.9 + vegRand() * 0.32),
          sy: baseScale * (0.85 + vegRand() * 0.45),
          sz: baseScale * (0.9 + vegRand() * 0.32),
          ry: vegRand() * Math.PI * 2,
          col: grassPalette[Math.floor(vegRand() * grassPalette.length)],
        });
      }

      // Lush arching ferns tucked near walls, damp banks, and open mossy pockets
      const fernChance = nearWall ? 0.16 : nearShore ? 0.11 : patchNoise > 0.32 ? 0.065 : 0.015;
      if (vegRand() < fernChance) {
        const surfY = sampleSwampCaveSurfaceY(jx, jz);
        fernInstances.push({
          x: jx + (vegRand() - 0.5) * 0.35,
          y: surfY,
          z: jz + (vegRand() - 0.5) * 0.35,
          sc: 0.72 + vegRand() * 0.58,
          ry: vegRand() * Math.PI * 2,
          col: fernPalette[Math.floor(vegRand() * fernPalette.length)],
        });
      }
    }
  }

  // Extra ring of grass clumps & ferns framing the bases of our larger standalone floor boulders!
  for (let i = 0; i < SWAMP_CAVE_FLOOR_ROCKS.length; i++) {
    const rk = SWAMP_CAVE_FLOOR_ROCKS[i];
    const tuftCount = 4 + (i % 3);
    for (let t = 0; t < tuftCount; t++) {
      const ang = (t / tuftCount) * Math.PI * 2 + vegRand() * 0.65;
      const dist = rk.colliderRadius * (1.02 + vegRand() * 0.42);
      const gx = rk.lx + Math.cos(ang) * dist;
      const gz = rk.lz + Math.sin(ang) * dist;
      if (sampleSwampCaveSDF(gx, gz) > -0.15) continue;
      if (sampleWaterFieldLocal(gx, gz) < -0.05) continue;
      const surfY = sampleSwampCaveSurfaceY(gx, gz);
      const sc = 0.88 + vegRand() * 0.58;
      grassInstances.push({
        x: gx,
        y: surfY,
        z: gz,
        sx: sc,
        sy: sc * (0.9 + vegRand() * 0.35),
        sz: sc,
        ry: vegRand() * Math.PI * 2,
        col: grassPalette[Math.floor(vegRand() * grassPalette.length)],
      });
    }
    // 1–2 ferns nestled right against the boulder edge
    const fAng = rk.yaw + 0.7;
    const fx = rk.lx + Math.cos(fAng) * (rk.colliderRadius + 0.25);
    const fz = rk.lz + Math.sin(fAng) * (rk.colliderRadius + 0.25);
    if (sampleSwampCaveSDF(fx, fz) < -0.2 && sampleWaterFieldLocal(fx, fz) > -0.04) {
      fernInstances.push({
        x: fx,
        y: sampleSwampCaveSurfaceY(fx, fz),
        z: fz,
        sc: 0.85 + vegRand() * 0.4,
        ry: vegRand() * Math.PI * 2,
        col: fernPalette[i % fernPalette.length],
      });
    }
  }

  if (grassInstances.length > 0) {
    const grassGeo = createGrassClumpGeometry(9, 41);
    const grassMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.86,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
    const grassInst = new THREE.InstancedMesh(grassGeo, grassMat, grassInstances.length);
    const dummy = new THREE.Object3D();
    const tmpCol = new THREE.Color();
    for (let i = 0; i < grassInstances.length; i++) {
      const g = grassInstances[i];
      dummy.position.set(g.x, g.y, g.z);
      dummy.rotation.set(0, g.ry, 0);
      dummy.scale.set(g.sx, g.sy, g.sz);
      dummy.updateMatrix();
      grassInst.setMatrixAt(i, dummy.matrix);
      tmpCol.setHex(g.col);
      grassInst.setColorAt(i, tmpCol);
    }
    grassInst.instanceMatrix.needsUpdate = true;
    if (grassInst.instanceColor) grassInst.instanceColor.needsUpdate = true;
    grassInst.computeBoundingSphere();
    group.add(grassInst);
  }

  if (fernInstances.length > 0) {
    const fernGeo = createFernClusterGeometry(6, 73);
    const fernMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.84,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
    const fernInst = new THREE.InstancedMesh(fernGeo, fernMat, fernInstances.length);
    const dummy = new THREE.Object3D();
    const tmpCol = new THREE.Color();
    for (let i = 0; i < fernInstances.length; i++) {
      const f = fernInstances[i];
      dummy.position.set(f.x, f.y, f.z);
      dummy.rotation.set(0, f.ry, 0);
      dummy.scale.setScalar(f.sc);
      dummy.updateMatrix();
      fernInst.setMatrixAt(i, dummy.matrix);
      tmpCol.setHex(f.col);
      fernInst.setColorAt(i, tmpCol);
    }
    fernInst.instanceMatrix.needsUpdate = true;
    if (fernInst.instanceColor) fernInst.instanceColor.needsUpdate = true;
    fernInst.computeBoundingSphere();
    group.add(fernInst);
  }

  // 2l. Subtle Natural Cave Mushroom Clusters in the NW Wing (organic props, NO bright green spotlight halos!)
  const capMat = new THREE.MeshStandardMaterial({
    color: 0x3b7a62,
    emissive: 0x11382a,
    emissiveIntensity: 0.55,
    roughness: 0.62,
  });
  const capInnerMat = new THREE.MeshStandardMaterial({
    color: 0x529c7e,
    emissive: 0x1a523e,
    emissiveIntensity: 0.72,
    roughness: 0.55,
  });
  const stemMat = new THREE.MeshStandardMaterial({
    color: 0x38463e,
    roughness: 0.88,
  });

  const biolumSpots: Array<[number, number, number]> = [
    [-49.5, -34.5, 1.15],
    [-44.0, -39.5, 1.05],
    [-34.5, -40.0, 1.12],
    [-25.0, -37.5, 1.2],
    [-20.5, -31.0, 0.98],
    [-48.5, -23.0, 1.05],
    [-43.5, -13.5, 0.95],
    [-35.0, -18.5, 1.08],
    [-29.5, -24.5, 1.12],
  ];
  const haloPlaneGeo = new THREE.PlaneGeometry(1, 1);
  const mushRand = makeSeededRand(9941);
  for (let i = 0; i < biolumSpots.length; i++) {
    const [bx, bz, sc] = biolumSpots[i];
    const cluster = new THREE.Group();
    cluster.position.set(bx, sampleSwampCaveSurfaceY(bx, bz), bz);

    const count = 4 + (i % 3);
    for (let m = 0; m < count; m++) {
      const ang = (m / count) * Math.PI * 2 + mushRand() * 0.5;
      const dist = (0.14 + mushRand() * 0.55) * sc;
      const ox = Math.cos(ang) * dist;
      const oz = Math.sin(ang) * dist;
      const h = (0.24 + (m === 0 ? 0.38 : mushRand() * 0.3)) * sc;
      const leanX = Math.cos(ang) * 0.12;
      const leanZ = Math.sin(ang) * 0.12;

      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.038 * sc, 0.068 * sc, h, 6),
        stemMat
      );
      stem.position.set(ox + leanX * 0.5, h * 0.5, oz + leanZ * 0.5);
      stem.rotation.set(leanZ * 1.1, 0, -leanX * 1.1);
      cluster.add(stem);

      const capR = (0.15 + (m === 0 ? 0.14 : mushRand() * 0.1)) * sc;
      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(capR, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.55),
        m % 2 === 0 ? capMat : capInnerMat
      );
      cap.scale.set(1.18, 0.68, 1.18);
      cap.position.set(ox + leanX, h - 0.02, oz + leanZ);
      cap.rotation.set(leanZ * 0.9, 0, -leanX * 0.9);
      cluster.add(cap);
    }
    group.add(cluster);
  }

  // 2o. Exit Threshold Marker at SW Cave Entrance + Collapsed Seal Group (shown only during Venom Worm boss fight)
  const animatedGlows: Array<{ mesh: THREE.Mesh; baseOpacity: number; phase: number; baseScale: number }> = [];
  let exitSealed = false;
  const exitRing = new THREE.Mesh(
    new THREE.RingGeometry(1.35, 1.82, 28),
    new THREE.MeshBasicMaterial({
      color: 0x5eead4,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  exitRing.rotation.x = -Math.PI / 2;
  exitRing.position.set(SWAMP_CAVE_EXIT_LOCAL.x, 0.1, SWAMP_CAVE_EXIT_LOCAL.z);
  exitRing.renderOrder = 4;
  group.add(exitRing);

  const exitGlow = new THREE.Mesh(
    haloPlaneGeo,
    new THREE.MeshBasicMaterial({
      map: exitHaloTex,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  exitGlow.rotation.x = -Math.PI / 2;
  exitGlow.scale.set(4.8, 4.8, 1);
  exitGlow.position.set(SWAMP_CAVE_EXIT_LOCAL.x, 0.09, SWAMP_CAVE_EXIT_LOCAL.z);
  exitGlow.renderOrder = 3;
  group.add(exitGlow);
  animatedGlows.push({ mesh: exitGlow, baseOpacity: 0.42, phase: 2.1, baseScale: 4.8 });

  const exitSealGroup = new THREE.Group();
  exitSealGroup.position.set(SWAMP_CAVE_EXIT_LOCAL.x, 0, SWAMP_CAVE_EXIT_LOCAL.z);
  const sealRockGeo = new THREE.DodecahedronGeometry(1.25, 0);
  const sealRockMat = new THREE.MeshStandardMaterial({
    color: 0x2f3535,
    roughness: 0.94,
    metalness: 0.06,
  });
  const sealOffsets: Array<[number, number, number, number, number, number]> = [
    [0.0, 0.85, 0.0, 1.45, 1.15, 1.15],
    [-1.4, 0.65, -0.4, 1.05, 0.95, 1.1],
    [1.35, 0.72, 0.35, 1.12, 1.0, 0.95],
    [-0.75, 1.85, 0.2, 0.92, 0.82, 0.88],
    [0.75, 1.75, -0.3, 0.96, 0.85, 0.92],
    [0.0, 0.38, 1.25, 0.75, 0.55, 0.78],
    [-1.8, 0.4, 0.9, 0.68, 0.48, 0.72],
    [1.7, 0.44, -0.85, 0.72, 0.52, 0.68],
  ];
  for (let i = 0; i < sealOffsets.length; i++) {
    const [bx, by, bz, sx, sy, sz] = sealOffsets[i];
    const bMesh = new THREE.Mesh(sealRockGeo, sealRockMat);
    bMesh.position.set(bx, by, bz);
    bMesh.scale.set(sx, sy, sz);
    bMesh.rotation.set(i * 0.7, i * 1.13, i * 0.42);
    bMesh.castShadow = true;
    bMesh.receiveShadow = true;
    exitSealGroup.add(bMesh);
  }
  // Dense dark mist veil masking the collapsed passage
  const sealMistMat = new THREE.MeshBasicMaterial({
    map: mistTex,
    color: 0x262926,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (let m = 0; m < 3; m++) {
    const plane = new THREE.Mesh(haloPlaneGeo, sealMistMat);
    plane.position.set((m - 1) * 0.95, 1.35 + (m % 2) * 0.45, 0.6 + m * 0.2);
    plane.scale.set(4.6, 3.1, 1);
    plane.rotation.y = (m - 1) * 0.32;
    plane.renderOrder = 6;
    exitSealGroup.add(plane);
  }
  exitSealGroup.visible = false;
  group.add(exitSealGroup);

  const setExitSealed = (sealed: boolean): void => {
    exitSealed = sealed;
    exitRing.visible = !sealed;
    exitGlow.visible = !sealed;
    exitSealGroup.visible = sealed;
  };

  // 2p. Low drifting translucent mist hovering lazily over flooded basins
  const mistPlanes: Array<{ mesh: THREE.Mesh; baseX: number; baseZ: number; phase: number }> = [];
  const mistAnchors: Array<[number, number, number]> = [
    [-22.0, 3.5, 14.0],
    [-25.0, 6.2, 10.5],
    [-38.0, -24.5, 10.0],
    [-6.0, 37.5, 11.0],
    [15.0, 29.0, 10.0],
    [48.5, 21.5, 11.0],
    [47.5, -14.5, 9.5],
    [15.5, -22.5, 9.0],
  ];
  for (let i = 0; i < mistAnchors.length; i++) {
    const [mx, mz, sc] = mistAnchors[i];
    const mMat = new THREE.MeshBasicMaterial({
      map: mistTex,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    });
    const mist = new THREE.Mesh(haloPlaneGeo, mMat);
    mist.rotation.x = -Math.PI / 2;
    mist.scale.set(sc, sc * 0.85, 1);
    mist.position.set(mx, 0.36 + (i % 3) * 0.08, mz);
    mist.renderOrder = 5;
    group.add(mist);
    mistPlanes.push({ mesh: mist, baseX: mx, baseZ: mz, phase: i * 1.15 });
  }

  // 2q. Pooled shallow-water footstep ripple rings
  const ripplePool: Array<{
    mesh: THREE.Mesh;
    mat: THREE.MeshBasicMaterial;
    age: number;
    maxAge: number;
    active: boolean;
  }> = [];
  const rippleGeo = new THREE.RingGeometry(0.18, 0.34, 18);
  for (let i = 0; i < 14; i++) {
    const rMat = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const rMesh = new THREE.Mesh(rippleGeo, rMat);
    rMesh.rotation.x = -Math.PI / 2;
    rMesh.visible = false;
    rMesh.renderOrder = 6;
    group.add(rMesh);
    ripplePool.push({ mesh: rMesh, mat: rMat, age: 0, maxAge: 0.58, active: false });
  }
  let nextRippleIdx = 0;

  const spawnWaterRipple = (wx: number, wz: number): void => {
    const slot = ripplePool[nextRippleIdx];
    nextRippleIdx = (nextRippleIdx + 1) % ripplePool.length;
    slot.mesh.position.set(wx - SWAMP_CAVE_ORIGIN_X, 0.088, wz - SWAMP_CAVE_ORIGIN_Z);
    slot.mesh.scale.setScalar(0.55);
    slot.age = 0;
    slot.active = true;
    slot.mesh.visible = true;
    slot.mat.opacity = 0.52;
  };

  const update = (dt: number, elapsedTime: number): void => {
    waterBaseTex.offset.x = (waterBaseTex.offset.x + dt * 0.012) % 1;
    waterBaseTex.offset.y = (waterBaseTex.offset.y + dt * 0.008) % 1;
    waterRippleTex.offset.x = (waterRippleTex.offset.x - dt * 0.019) % 1;
    waterRippleTex.offset.y = (waterRippleTex.offset.y + dt * 0.014) % 1;
    shoreSheenMat.opacity = 0.18 + Math.sin(elapsedTime * 1.9) * 0.05;

    for (let i = 0; i < animatedGlows.length; i++) {
      const g = animatedGlows[i];
      if (exitSealed && g.mesh === exitGlow) continue;
      const pulse =
        Math.sin(elapsedTime * 2.6 + g.phase) * 0.09 +
        Math.sin(elapsedTime * 5.2 + g.phase * 2) * 0.035;
      (g.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(
        0.1,
        g.baseOpacity + pulse * 0.22
      );
      const s = g.baseScale * (1 + pulse * 0.07);
      g.mesh.scale.set(s, s, 1);
    }

    for (let i = 0; i < mistPlanes.length; i++) {
      const m = mistPlanes[i];
      m.mesh.position.x = m.baseX + Math.sin(elapsedTime * 0.28 + m.phase) * 1.4;
      m.mesh.position.z = m.baseZ + Math.cos(elapsedTime * 0.22 + m.phase * 1.3) * 1.1;
      (m.mesh.material as THREE.MeshBasicMaterial).opacity =
        0.19 + 0.08 * Math.sin(elapsedTime * 0.65 + m.phase);
    }

    for (let i = 0; i < ripplePool.length; i++) {
      const r = ripplePool[i];
      if (!r.active) continue;
      r.age += dt;
      const t = r.age / r.maxAge;
      if (t >= 1) {
        r.active = false;
        r.mesh.visible = false;
      } else {
        const sc = 0.55 + t * 2.45;
        r.mesh.scale.setScalar(sc);
        r.mat.opacity = 0.52 * (1 - t) * (1 - t);
      }
    }
  };

  return { group, update, spawnWaterRipple, setExitSealed };
}
