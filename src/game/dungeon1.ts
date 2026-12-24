import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { EnemyArchetype, LivingJarVariant, Rarity } from './types';
import { attachWorldCloudShadow } from './cloudShadows';

export const DUNGEON_1_ORIGIN_X = 1400;
export const DUNGEON_1_ORIGIN_Z = 0;

export const PLAINS_BASTION_X = -96;
export const PLAINS_BASTION_Z = 154;

export const DUNGEON_1_SPAWN_LOCAL = { x: -28, z: 25.5 };
export const DUNGEON_1_EXIT_LOCAL = { x: -28, z: 29.3 };
export const DUNGEON_1_BOSS_LOCAL = { x: 43, z: -5 };

export interface DungeonRect {
  id: string;
  x1: number;
  x2: number;
  z1: number;
  z2: number;
  isDoor?: boolean;
  label?: string;
}

export interface DungeonObstacle {
  x: number; // local X relative to DUNGEON_1_ORIGIN_X
  z: number; // local Z relative to DUNGEON_1_ORIGIN_Z
  r: number;
  kind: 'pillar' | 'round_pillar' | 'basin' | 'rubble';
}

export interface DungeonEnemySpawn {
  archetype: EnemyArchetype;
  lx: number;
  lz: number;
  isElite?: boolean;
  jarVariant?: LivingJarVariant;
}

export interface DungeonTreasureSpot {
  lx: number;
  lz: number;
  rarity: Rarity;
  kind: 'loot' | 'gold' | 'potion';
  amount?: number;
}

export const DUNGEON_1_RECTS: DungeonRect[] = [
  // 2. Spawn dos Jogadores (South-West Vestibule) + West Alcove + East Guard Room
  { id: 'spawn_room', x1: -34, x2: -22, z1: 20, z2: 30, label: 'Entrada' },
  { id: 'door_spawn_west', x1: -36, x2: -33, z1: 23, z2: 27, isDoor: true },
  { id: 'spawn_west_alcove', x1: -43, x2: -35, z1: 19, z2: 29 },
  { id: 'door_spawn_east', x1: -23, x2: -19, z1: 23, z2: 27, isDoor: true },
  { id: 'spawn_east_room', x1: -20, x2: -11, z1: 20, z2: 29 },
  { id: 'door_spawn_north', x1: -31, x2: -25, z1: 17, z2: 21, isDoor: true },

  // Entry Foyer + NW Ruined Chamber + Transition Gallery
  { id: 'entry_foyer', x1: -34, x2: -22, z1: 9, z2: 18 },
  { id: 'door_foyer_nw', x1: -31, x2: -26, z1: 5, z2: 10, isDoor: true },
  { id: 'nw_chamber', x1: -35, x2: -23, z1: -5, z2: 6 },
  { id: 'door_foyer_east', x1: -23, x2: -18, z1: 11, z2: 16, isDoor: true },
  { id: 'transition_gallery', x1: -19, x2: -9, z1: 7, z2: 17 },
  { id: 'door_trans_central', x1: -10, x2: -5, z1: 10, z2: 15, isDoor: true },

  // Grand Central Pillared Hall + South-East Twin Crypt Rooms
  { id: 'central_hall', x1: -6, x2: 12, z1: 4, z2: 21 },
  { id: 'door_central_se', x1: 11, x2: 15, z1: 10, z2: 15, isDoor: true },
  { id: 'se_crypt_1', x1: 14, x2: 22, z1: 8, z2: 19 },
  { id: 'door_se_1_2', x1: 21, x2: 25, z1: 11, z2: 16, isDoor: true },
  { id: 'se_crypt_2', x1: 24, x2: 35, z1: 7, z2: 21 },

  // Central Crossroads + Circular Basin Rotunda + Boss Antechamber
  { id: 'door_central_north', x1: 0, x2: 6, z1: 0, z2: 5, isDoor: true },
  { id: 'crossroads', x1: -3, x2: 9, z1: -7, z2: 1 },
  { id: 'door_cross_basin', x1: 8, x2: 13, z1: -6, z2: 0, isDoor: true },
  { id: 'basin_rotunda', x1: 12, x2: 22, z1: -8, z2: 1 },
  { id: 'door_basin_ante', x1: 21, x2: 25, z1: -6, z2: 0, isDoor: true },
  { id: 'boss_antechamber', x1: 24, x2: 32, z1: -8, z2: 1 },

  // Northern Loop (West Ruin + Top Pillared Crypt + East Loop to Upper Guard Room)
  { id: 'north_corridor_w', x1: 0, x2: 6, z1: -23, z2: -6 },
  { id: 'door_nc_w', x1: -4, x2: 1, z1: -20, z2: -14, isDoor: true },
  { id: 'north_west_room', x1: -13, x2: -3, z1: -23, z2: -13 },
  { id: 'door_nc_top', x1: 0, x2: 6, z1: -27, z2: -22, isDoor: true },
  { id: 'north_pillared_hall', x1: -2, x2: 13, z1: -36, z2: -26 },
  { id: 'north_corridor_e', x1: 9, x2: 14, z1: -27, z2: -15 },
  { id: 'north_bridge_e', x1: 13, x2: 20, z1: -20, z2: -15 },
  { id: 'upper_guard_room', x1: 17, x2: 29, z1: -18, z2: -10 },
  { id: 'door_upper_ante', x1: 24, x2: 29, z1: -11, z2: -7, isDoor: true },

  // 1. Sala do Boss + East Treasury Vault Alcove
  { id: 'door_boss', x1: 31, x2: 36, z1: -6, z2: -1, isDoor: true },
  { id: 'boss_room', x1: 35, x2: 51, z1: -13, z2: 3, label: 'Sala do Boss' },
  { id: 'door_boss_vault', x1: 50, x2: 54, z1: -8, z2: -2, isDoor: true },
  { id: 'boss_vault', x1: 53, x2: 61, z1: -10, z2: 0 },
];

export const DUNGEON_1_OBSTACLES: DungeonObstacle[] = [
  // Grand Central Hall 4 stone pillars
  { x: -0.5, z: 8.5, r: 0.92, kind: 'pillar' },
  { x: 6.5, z: 8.5, r: 0.92, kind: 'pillar' },
  { x: -0.5, z: 16.5, r: 0.92, kind: 'pillar' },
  { x: 6.5, z: 16.5, r: 0.92, kind: 'pillar' },

  // Circular Stone Basin in Basin Rotunda
  { x: 17.0, z: -3.5, r: 1.55, kind: 'basin' },

  // 8 Round Pillars in Northern Pillared Crypt (2 rows matching top of Dungeon 1 blueprint)
  { x: 1.5, z: -33.2, r: 0.62, kind: 'round_pillar' },
  { x: 4.5, z: -33.2, r: 0.62, kind: 'round_pillar' },
  { x: 7.5, z: -33.2, r: 0.62, kind: 'round_pillar' },
  { x: 10.2, z: -33.2, r: 0.62, kind: 'round_pillar' },
  { x: 1.5, z: -28.8, r: 0.62, kind: 'round_pillar' },
  { x: 4.5, z: -28.8, r: 0.62, kind: 'round_pillar' },
  { x: 7.5, z: -28.8, r: 0.62, kind: 'round_pillar' },
  { x: 10.2, z: -28.8, r: 0.62, kind: 'round_pillar' },

  // Scattered interior rubble boulders in corners / ruin alcoves (clear of all doorway lanes)
  { x: -41.2, z: 20.6, r: 0.72, kind: 'rubble' },
  { x: -33.2, z: -3.2, r: 0.75, kind: 'rubble' },
  { x: 32.8, z: 18.6, r: 0.8, kind: 'rubble' },
  { x: -11.2, z: -21.2, r: 0.72, kind: 'rubble' },
  { x: 38.2, z: -10.8, r: 0.85, kind: 'rubble' },
  { x: 38.2, z: 0.8, r: 0.85, kind: 'rubble' },
];

export type Dungeon1RoomId =
  | 'room_spawn'
  | 'room_foyer'
  | 'room_gallery'
  | 'room_central'
  | 'room_se_crypt'
  | 'room_crossroads'
  | 'room_basin'
  | 'room_north_crypt'
  | 'room_upper_guard'
  | 'room_boss_ante'
  | 'room_boss'
  | 'room_vault';

export interface Dungeon1RoomDef {
  id: Dungeon1RoomId;
  name: string;
  order: number;
  x1: number;
  x2: number;
  z1: number;
  z2: number;
}

export interface Dungeon1DoorDef {
  id: string;
  fromRoom: Dungeon1RoomId;
  toRoom: Dungeon1RoomId;
  orientation: 'x' | 'z';
  cx: number;
  cz: number;
  span: number;
  x1: number;
  x2: number;
  z1: number;
  z2: number;
}

export interface Dungeon1DoorRuntime {
  def: Dungeon1DoorDef;
  group: THREE.Group;
  leftLeaf: THREE.Group;
  rightLeaf: THREE.Group;
  lockGroup: THREE.Group;
  lockMat: THREE.MeshStandardMaterial;
  mistCurtain: THREE.Mesh;
  isOpen: boolean;
  openProgress: number;
}

export interface Dungeon1RoomShroud {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  opacity: number;
}

export interface Dungeon1TorchSpot {
  x: number;
  y: number;
  z: number;
  color: number;
  roomId: Dungeon1RoomId;
}

export const DUNGEON_1_ROOMS: Dungeon1RoomDef[] = [
  { id: 'room_spawn', name: 'Vestíbulo de Entrada', order: 0, x1: -43, x2: -11, z1: 19, z2: 30 },
  { id: 'room_foyer', name: 'Foyer e Câmara Noroeste', order: 1, x1: -35, x2: -22, z1: -5, z2: 18 },
  { id: 'room_gallery', name: 'Galeria da Matilha', order: 2, x1: -19, x2: -9, z1: 7, z2: 17 },
  { id: 'room_central', name: 'Salão Central dos Pilares', order: 3, x1: -6, x2: 12, z1: 4, z2: 21 },
  { id: 'room_se_crypt', name: 'Cripta Sudeste', order: 4, x1: 14, x2: 35, z1: 7, z2: 21 },
  { id: 'room_crossroads', name: 'Encruzilhada em Ruínas', order: 5, x1: -13, x2: 9, z1: -23, z2: 1 },
  { id: 'room_basin', name: 'Rotunda da Fonte', order: 6, x1: 12, x2: 22, z1: -8, z2: 1 },
  { id: 'room_north_crypt', name: 'Cripta dos Pilares Norte', order: 7, x1: -2, x2: 14, z1: -36, z2: -15 },
  { id: 'room_upper_guard', name: 'Guarita Superior', order: 8, x1: 16, x2: 29, z1: -20, z2: -10 },
  { id: 'room_boss_ante', name: 'Ante-Sala do Guardião', order: 9, x1: 24, x2: 32, z1: -8, z2: 1 },
  { id: 'room_boss', name: 'Sala do Guardião', order: 10, x1: 35, x2: 51, z1: -13, z2: 3 },
  { id: 'room_vault', name: 'Cofre do Tesouro', order: 11, x1: 53, x2: 61, z1: -10, z2: 0 },
];

export const DUNGEON_1_DOORS: Dungeon1DoorDef[] = [
  { id: 'door_spawn_north', fromRoom: 'room_spawn', toRoom: 'room_foyer', orientation: 'x', cx: -28, cz: 19.0, span: 6.0, x1: -31.2, x2: -24.8, z1: 18.2, z2: 19.8 },
  { id: 'door_foyer_east', fromRoom: 'room_foyer', toRoom: 'room_gallery', orientation: 'z', cx: -20.5, cz: 13.5, span: 5.0, x1: -21.3, x2: -19.7, z1: 10.8, z2: 16.2 },
  { id: 'door_trans_central', fromRoom: 'room_gallery', toRoom: 'room_central', orientation: 'z', cx: -7.5, cz: 12.5, span: 5.0, x1: -8.3, x2: -6.7, z1: 9.8, z2: 15.2 },
  { id: 'door_central_se', fromRoom: 'room_central', toRoom: 'room_se_crypt', orientation: 'z', cx: 13.0, cz: 12.5, span: 5.0, x1: 12.2, x2: 13.8, z1: 9.8, z2: 15.2 },
  { id: 'door_central_north', fromRoom: 'room_central', toRoom: 'room_crossroads', orientation: 'x', cx: 3.0, cz: 2.5, span: 6.0, x1: -0.2, x2: 6.2, z1: 1.7, z2: 3.3 },
  { id: 'door_cross_basin', fromRoom: 'room_crossroads', toRoom: 'room_basin', orientation: 'z', cx: 10.5, cz: -3.0, span: 6.0, x1: 9.7, x2: 11.3, z1: -6.2, z2: 0.2 },
  { id: 'door_nc_top', fromRoom: 'room_crossroads', toRoom: 'room_north_crypt', orientation: 'x', cx: 3.0, cz: -24.5, span: 6.0, x1: -0.2, x2: 6.2, z1: -25.3, z2: -23.7 },
  { id: 'door_basin_ante', fromRoom: 'room_basin', toRoom: 'room_boss_ante', orientation: 'z', cx: 23.0, cz: -3.0, span: 6.0, x1: 22.2, x2: 23.8, z1: -6.2, z2: 0.2 },
  { id: 'door_north_bridge', fromRoom: 'room_north_crypt', toRoom: 'room_upper_guard', orientation: 'z', cx: 15.5, cz: -17.5, span: 5.0, x1: 14.7, x2: 16.3, z1: -20.2, z2: -14.8 },
  { id: 'door_upper_ante', fromRoom: 'room_upper_guard', toRoom: 'room_boss_ante', orientation: 'x', cx: 26.5, cz: -9.0, span: 5.0, x1: 23.8, x2: 29.2, z1: -9.8, z2: -8.2 },
  { id: 'door_boss', fromRoom: 'room_boss_ante', toRoom: 'room_boss', orientation: 'z', cx: 33.5, cz: -3.5, span: 5.0, x1: 32.7, x2: 34.3, z1: -6.2, z2: -0.8 },
  { id: 'door_boss_vault', fromRoom: 'room_boss', toRoom: 'room_vault', orientation: 'z', cx: 52.0, cz: -5.0, span: 6.0, x1: 51.2, x2: 52.8, z1: -8.2, z2: -1.8 },
];

const ROOM_BY_RECT_ID: Record<string, Dungeon1RoomId> = {
  spawn_room: 'room_spawn',
  door_spawn_west: 'room_spawn',
  spawn_west_alcove: 'room_spawn',
  door_spawn_east: 'room_spawn',
  spawn_east_room: 'room_spawn',
  entry_foyer: 'room_foyer',
  door_foyer_nw: 'room_foyer',
  nw_chamber: 'room_foyer',
  transition_gallery: 'room_gallery',
  central_hall: 'room_central',
  se_crypt_1: 'room_se_crypt',
  door_se_1_2: 'room_se_crypt',
  se_crypt_2: 'room_se_crypt',
  crossroads: 'room_crossroads',
  north_corridor_w: 'room_crossroads',
  door_nc_w: 'room_crossroads',
  north_west_room: 'room_crossroads',
  basin_rotunda: 'room_basin',
  north_pillared_hall: 'room_north_crypt',
  north_corridor_e: 'room_north_crypt',
  north_bridge_e: 'room_upper_guard',
  upper_guard_room: 'room_upper_guard',
  boss_antechamber: 'room_boss_ante',
  boss_room: 'room_boss',
  boss_vault: 'room_vault',
};

const DOOR_BY_ID = new Map<string, Dungeon1DoorDef>(DUNGEON_1_DOORS.map((d) => [d.id, d]));
const ROOM_ORDER = new Map<Dungeon1RoomId, number>(DUNGEON_1_ROOMS.map((r) => [r.id, r.order]));

export function getDungeon1RoomForRect(rectId: string): Dungeon1RoomId | null {
  return ROOM_BY_RECT_ID[rectId] ?? null;
}

export function getDungeon1RoomDef(roomId: Dungeon1RoomId): Dungeon1RoomDef {
  return DUNGEON_1_ROOMS.find((r) => r.id === roomId) ?? DUNGEON_1_ROOMS[0];
}

export function getDungeon1RoomAtLocal(lx: number, lz: number): Dungeon1RoomId {
  for (const r of DUNGEON_1_RECTS) {
    if (r.isDoor) continue;
    if (lx >= r.x1 && lx <= r.x2 && lz >= r.z1 && lz <= r.z2) {
      if (r.id === 'north_bridge_e') {
        return lx < 15.5 ? 'room_north_crypt' : 'room_upper_guard';
      }
      const rid = ROOM_BY_RECT_ID[r.id];
      if (rid) return rid;
    }
  }
  const d = DUNGEON_1_DOORS.find(
    (gate) => lx >= gate.x1 - 2 && lx <= gate.x2 + 2 && lz >= gate.z1 - 2 && lz <= gate.z2 + 2
  );
  if (d) {
    return d.orientation === 'x'
      ? lz >= d.cz
        ? d.fromRoom
        : d.toRoom
      : lx <= d.cx
      ? d.fromRoom
      : d.toRoom;
  }
  let bestRoom: Dungeon1RoomId = 'room_spawn';
  let bestDist = Infinity;
  for (const r of DUNGEON_1_RECTS) {
    const rid = ROOM_BY_RECT_ID[r.id];
    if (!rid) continue;
    const cx = Math.max(r.x1, Math.min(r.x2, lx));
    const cz = Math.max(r.z1, Math.min(r.z2, lz));
    const dist = Math.hypot(lx - cx, lz - cz);
    if (dist < bestDist) {
      bestDist = dist;
      bestRoom = rid;
    }
  }
  return bestRoom;
}

export function getDungeon1RoomAt(wx: number, wz: number): Dungeon1RoomId {
  return getDungeon1RoomAtLocal(wx - DUNGEON_1_ORIGIN_X, wz - DUNGEON_1_ORIGIN_Z);
}

export const DUNGEON_1_ALLOWED_ARCHETYPES = [
  'corrupted_idol',
  'living_jar',
  'zombie_mage',
] as const;

export type Dungeon1AllowedArchetype = (typeof DUNGEON_1_ALLOWED_ARCHETYPES)[number];

const LIVING_JAR_VARIANTS: LivingJarVariant[] = ['warrior', 'balloon', 'tall', 'round'];

interface RoomSpawnConfig {
  minCount: number;
  maxCount: number;
  eliteChance: number;
  guaranteedElites?: number;
  points: { lx: number; lz: number }[];
}

export const DUNGEON_1_ROOM_SPAWN_POINTS: Record<Dungeon1RoomId, RoomSpawnConfig> = {
  room_spawn: {
    minCount: 2,
    maxCount: 3,
    eliteChance: 0,
    points: [
      { lx: -25.4, lz: 21.8 },
      { lx: -15.5, lz: 24.5 },
      { lx: -14.2, lz: 21.8 },
    ],
  },
  room_foyer: {
    minCount: 3,
    maxCount: 5,
    eliteChance: 0,
    points: [
      { lx: -31.8, lz: 15.6 },
      { lx: -24.2, lz: 15.2 },
      { lx: -27.6, lz: 12.2 },
      { lx: -31.6, lz: 10.6 },
      { lx: -26.4, lz: 2.5 },
      { lx: -29.0, lz: -0.5 },
    ],
  },
  room_gallery: {
    minCount: 2,
    maxCount: 3,
    eliteChance: 0.1,
    points: [
      { lx: -15.8, lz: 14.6 },
      { lx: -13.8, lz: 11.8 },
      { lx: -11.5, lz: 9.6 },
    ],
  },
  room_central: {
    minCount: 3,
    maxCount: 4,
    eliteChance: 0.18,
    points: [
      { lx: 1.5, lz: 10.0 },
      { lx: 4.5, lz: 15.0 },
      { lx: 3.0, lz: 12.5 },
      { lx: 9.2, lz: 12.2 },
    ],
  },
  room_se_crypt: {
    minCount: 3,
    maxCount: 5,
    eliteChance: 0.2,
    points: [
      { lx: 17.5, lz: 13.5 },
      { lx: 16.8, lz: 16.8 },
      { lx: 27.0, lz: 11.5 },
      { lx: 29.5, lz: 14.5 },
      { lx: 26.5, lz: 18.2 },
    ],
  },
  room_crossroads: {
    minCount: 3,
    maxCount: 4,
    eliteChance: 0.22,
    points: [
      { lx: 2.5, lz: -3.0 },
      { lx: 3.2, lz: -13.5 },
      { lx: -6.8, lz: -16.5 },
      { lx: -8.5, lz: -18.5 },
    ],
  },
  room_basin: {
    minCount: 3,
    maxCount: 4,
    eliteChance: 0.22,
    points: [
      { lx: 14.2, lz: -5.8 },
      { lx: 19.6, lz: -5.8 },
      { lx: 14.4, lz: -1.2 },
      { lx: 19.6, lz: -1.2 },
    ],
  },
  room_north_crypt: {
    minCount: 3,
    maxCount: 4,
    eliteChance: 0.28,
    points: [
      { lx: 5.8, lz: -31.0 },
      { lx: 2.5, lz: -31.0 },
      { lx: 9.0, lz: -31.0 },
      { lx: 11.5, lz: -21.0 },
    ],
  },
  room_upper_guard: {
    minCount: 2,
    maxCount: 3,
    eliteChance: 0.25,
    points: [
      { lx: 20.0, lz: -15.6 },
      { lx: 23.2, lz: -13.5 },
      { lx: 26.4, lz: -15.2 },
    ],
  },
  room_boss_ante: {
    minCount: 2,
    maxCount: 3,
    eliteChance: 0.32,
    points: [
      { lx: 26.5, lz: -5.2 },
      { lx: 29.2, lz: -2.0 },
      { lx: 28.0, lz: -5.5 },
    ],
  },
  room_boss: {
    minCount: 4,
    maxCount: 5,
    eliteChance: 0.5,
    guaranteedElites: 1,
    points: [
      { lx: 41.2, lz: -8.2 },
      { lx: 41.2, lz: -1.8 },
      { lx: 45.0, lz: -5.0 },
      { lx: 47.2, lz: -7.8 },
      { lx: 47.2, lz: -2.2 },
    ],
  },
  room_vault: {
    minCount: 0,
    maxCount: 0,
    eliteChance: 0,
    points: [],
  },
};

function pickRandom<T>(arr: readonly T[], rng: () => number): T {
  const idx = Math.min(arr.length - 1, Math.floor(rng() * arr.length));
  return arr[idx];
}

function shuffleCopy<T>(arr: readonly T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Generates a randomized squad of Dungeon 1's exclusive enemies
 * (Ídolo Corrompido, Jarro Vivo, and Zumbi Mago) whenever a new room is opened.
 */
export function generateDungeon1RoomSpawns(
  roomId: Dungeon1RoomId,
  rng: () => number = Math.random
): DungeonEnemySpawn[] {
  if (roomId === 'room_boss') {
    return [{ archetype: 'bastion_colossus', lx: 44.5, lz: -5.0 }];
  }
  const cfg = DUNGEON_1_ROOM_SPAWN_POINTS[roomId];
  if (!cfg || cfg.points.length === 0 || cfg.maxCount <= 0) return [];

  const span = Math.max(0, cfg.maxCount - cfg.minCount);
  const count = Math.min(cfg.points.length, cfg.minCount + Math.floor(rng() * (span + 1)));
  const chosenPoints = shuffleCopy(cfg.points, rng).slice(0, count);

  // Pick varied encounter archetypes exclusively from Dungeon 1's 3 custom enemies
  const archetypes: Dungeon1AllowedArchetype[] = [];
  const patternRoll = rng();
  if (count >= 3 && patternRoll < 0.28) {
    // Coordinated Corrupted Idol duo + randomized support (Zumbi Mago or Jarro Vivo)
    archetypes.push('corrupted_idol', 'corrupted_idol');
    while (archetypes.length < count) {
      archetypes.push(rng() < 0.55 ? 'zombie_mage' : 'living_jar');
    }
  } else if (count >= 3 && patternRoll < 0.52) {
    // Ambush of Living Jars + Zumbi Mago support
    archetypes.push('living_jar', 'living_jar');
    while (archetypes.length < count) {
      archetypes.push(pickRandom(DUNGEON_1_ALLOWED_ARCHETYPES, rng));
    }
  } else {
    // Fully randomized mix across Corrupted Idol, Living Jar, and Zumbi Mago
    for (let i = 0; i < count; i++) {
      archetypes.push(pickRandom(DUNGEON_1_ALLOWED_ARCHETYPES, rng));
    }
  }

  const jarVariantOrder = shuffleCopy(LIVING_JAR_VARIANTS, rng);
  let jarCursor = 0;
  let elitesAssigned = 0;
  const guaranteedElites = cfg.guaranteedElites ?? 0;

  return chosenPoints.map((pt, idx) => {
    const archetype = archetypes[idx];
    const isElite =
      elitesAssigned < guaranteedElites ||
      (elitesAssigned === 0 && rng() < cfg.eliteChance);
    if (isElite) elitesAssigned++;

    if (archetype === 'living_jar') {
      const jarVariant = jarVariantOrder[jarCursor % jarVariantOrder.length];
      jarCursor++;
      return {
        archetype,
        jarVariant,
        lx: pt.lx,
        lz: pt.lz,
        isElite,
      };
    }

    return {
      archetype,
      lx: pt.lx,
      lz: pt.lz,
      isElite,
    };
  });
}

// Reference/baseline Dungeon 1 roster containing exclusively the 3 Dungeon 1 enemies
export const DUNGEON_1_ENEMIES: DungeonEnemySpawn[] = [
  // Sala 1: Vestíbulo de Entrada (`room_spawn`)
  { archetype: 'zombie_mage', lx: -25.4, lz: 21.8 },
  { archetype: 'living_jar', jarVariant: 'warrior', lx: -15.5, lz: 24.5 },
  // Sala 2: Foyer e Câmara Noroeste (`room_foyer`)
  { archetype: 'living_jar', jarVariant: 'warrior', lx: -31.8, lz: 15.6 },
  { archetype: 'living_jar', jarVariant: 'balloon', lx: -24.2, lz: 15.2 },
  { archetype: 'living_jar', jarVariant: 'tall', lx: -31.6, lz: 10.6 },
  { archetype: 'living_jar', jarVariant: 'round', lx: -26.4, lz: 2.5 },
  // Sala 3: Galeria da Matilha (`room_gallery`)
  { archetype: 'zombie_mage', lx: -15.8, lz: 14.6 },
  { archetype: 'living_jar', jarVariant: 'round', lx: -11.5, lz: 9.6 },
  // Sala 4: Salão Central dos Pilares (`room_central`)
  { archetype: 'corrupted_idol', lx: 1.5, lz: 10.0 },
  { archetype: 'corrupted_idol', lx: 4.5, lz: 15.0 },
  // Sala 5: Cripta Sudeste (`room_se_crypt`)
  { archetype: 'zombie_mage', lx: 27.0, lz: 11.5 },
  { archetype: 'living_jar', jarVariant: 'warrior', lx: 26.5, lz: 18.2 },
  { archetype: 'living_jar', jarVariant: 'round', lx: 16.8, lz: 16.8 },
  // Sala 6: Encruzilhada em Ruínas (`room_crossroads`)
  { archetype: 'zombie_mage', lx: -6.8, lz: -16.5 },
  { archetype: 'corrupted_idol', lx: 2.5, lz: -3.0 },
  // Sala 7: Rotunda da Fonte (`room_basin`)
  { archetype: 'living_jar', jarVariant: 'balloon', lx: 14.2, lz: -5.8 },
  { archetype: 'living_jar', jarVariant: 'tall', lx: 19.6, lz: -5.8 },
  { archetype: 'zombie_mage', lx: 14.4, lz: -1.2 },
  // Sala 8: Cripta dos Pilares Norte (`room_north_crypt`)
  { archetype: 'corrupted_idol', lx: 5.8, lz: -31.0, isElite: true },
  { archetype: 'zombie_mage', lx: 2.5, lz: -31.0 },
  // Sala 9: Guarita Superior (`room_upper_guard`)
  { archetype: 'zombie_mage', lx: 20.0, lz: -15.6 },
  { archetype: 'living_jar', jarVariant: 'warrior', lx: 26.4, lz: -15.2 },
  // Sala 10: Ante-Sala do Guardião (`room_boss_ante`)
  { archetype: 'corrupted_idol', lx: 26.5, lz: -5.2 },
  { archetype: 'zombie_mage', lx: 29.2, lz: -2.0 },
  // Sala 11: Sala do Guardião (`room_boss`) — Boss da Primeira Dungeon
  { archetype: 'bastion_colossus', lx: 44.5, lz: -5.0 },
];

export const DUNGEON_1_VAULT_CHEST_LOCAL = { x: 58.2, z: -5.0 };

export const DUNGEON_1_TREASURES: DungeonTreasureSpot[] = [
  { lx: -39.0, lz: 24.0, rarity: 'common', kind: 'potion' },
  { lx: -29.0, lz: -2.0, rarity: 'common', kind: 'gold', amount: 45 },
  { lx: 30.5, lz: 14.5, rarity: 'common', kind: 'loot' },
  { lx: 6.0, lz: -31.0, rarity: 'common', kind: 'loot' },
  { lx: 56.5, lz: -7.5, rarity: 'common', kind: 'gold', amount: 85 },
];

function seeded(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function rectsOverlap(a: DungeonRect, b: DungeonRect): boolean {
  return a.x1 < b.x2 && a.x2 > b.x1 && a.z1 < b.z2 && a.z2 > b.z1;
}

interface NavEdge {
  to: number;
  cx: number;
  cz: number;
}

const ADJACENCY: NavEdge[][] = (() => {
  const adj: NavEdge[][] = DUNGEON_1_RECTS.map(() => []);
  for (let i = 0; i < DUNGEON_1_RECTS.length; i++) {
    for (let j = i + 1; j < DUNGEON_1_RECTS.length; j++) {
      const a = DUNGEON_1_RECTS[i];
      const b = DUNGEON_1_RECTS[j];
      if (!rectsOverlap(a, b)) continue;
      const ox1 = Math.max(a.x1, b.x1);
      const ox2 = Math.min(a.x2, b.x2);
      const oz1 = Math.max(a.z1, b.z1);
      const oz2 = Math.min(a.z2, b.z2);
      const cx = (ox1 + ox2) * 0.5;
      const cz = (oz1 + oz2) * 0.5;
      adj[i].push({ to: j, cx, cz });
      adj[j].push({ to: i, cx, cz });
    }
  }
  return adj;
})();

export function getDungeon1RectAt(lx: number, lz: number): number {
  let bestIdx = -1;
  let bestMargin = -Infinity;
  for (let i = 0; i < DUNGEON_1_RECTS.length; i++) {
    const r = DUNGEON_1_RECTS[i];
    if (lx >= r.x1 && lx <= r.x2 && lz >= r.z1 && lz <= r.z2) {
      const margin = Math.min(lx - r.x1, r.x2 - lx, lz - r.z1, r.z2 - lz);
      if (margin > bestMargin) {
        bestMargin = margin;
        bestIdx = i;
      }
    }
  }
  if (bestIdx >= 0) return bestIdx;

  // Nearest rect center fallback if right on an edge
  let nearIdx = 0;
  let nearD = Infinity;
  for (let i = 0; i < DUNGEON_1_RECTS.length; i++) {
    const r = DUNGEON_1_RECTS[i];
    const cx = Math.max(r.x1, Math.min(r.x2, lx));
    const cz = Math.max(r.z1, Math.min(r.z2, lz));
    const d = Math.hypot(lx - cx, lz - cz);
    if (d < nearD) {
      nearD = d;
      nearIdx = i;
    }
  }
  return nearIdx;
}

function isBlockedByClosedDoorLocal(
  lx: number,
  lz: number,
  closedDoorIds?: ReadonlySet<string>
): boolean {
  if (!closedDoorIds || closedDoorIds.size === 0) return false;
  for (const id of closedDoorIds) {
    const d = DOOR_BY_ID.get(id);
    if (!d) continue;
    if (lx >= d.x1 && lx <= d.x2 && lz >= d.z1 && lz <= d.z2) {
      return true;
    }
  }
  return false;
}

export function isPointInDungeon1(
  wx: number,
  wz: number,
  margin = 0,
  closedDoorIds?: ReadonlySet<string>
): boolean {
  const lx = wx - DUNGEON_1_ORIGIN_X;
  const lz = wz - DUNGEON_1_ORIGIN_Z;

  const insideRaw = (px: number, pz: number): boolean => {
    if (isBlockedByClosedDoorLocal(px, pz, closedDoorIds)) return false;
    for (let i = 0; i < DUNGEON_1_RECTS.length; i++) {
      const r = DUNGEON_1_RECTS[i];
      if (px >= r.x1 && px <= r.x2 && pz >= r.z1 && pz <= r.z2) return true;
    }
    return false;
  };

  if (!insideRaw(lx, lz)) return false;
  if (margin <= 0) return true;

  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    if (!insideRaw(lx + Math.cos(a) * margin, lz + Math.sin(a) * margin)) {
      return false;
    }
  }
  return true;
}

export function hasDungeon1LineOfSight(
  wx1: number,
  wz1: number,
  wx2: number,
  wz2: number,
  margin = 0.48,
  closedDoorIds?: ReadonlySet<string>
): boolean {
  const dist = Math.hypot(wx2 - wx1, wz2 - wz1);
  if (dist < 0.1) return true;
  const steps = Math.max(2, Math.ceil(dist / 0.55));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const sx = wx1 + (wx2 - wx1) * t;
    const sz = wz1 + (wz2 - wz1) * t;
    if (!isPointInDungeon1(sx, sz, margin, closedDoorIds)) return false;
  }
  return true;
}

export function resolveDungeon1Move(
  curX: number,
  curZ: number,
  nextX: number,
  nextZ: number,
  actorRadius: number,
  closedDoorIds?: ReadonlySet<string>
): { x: number; z: number } {
  const wallMargin = Math.max(0.35, Math.min(0.65, actorRadius));
  const canStepSegment = (tx: number, tz: number): boolean => {
    if (!isPointInDungeon1(tx, tz, wallMargin, closedDoorIds)) return false;
    const dist = Math.hypot(tx - curX, tz - curZ);
    if (dist > 0.4) {
      const steps = Math.ceil(dist / 0.4);
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        if (
          !isPointInDungeon1(
            curX + (tx - curX) * t,
            curZ + (tz - curZ) * t,
            wallMargin * 0.85,
            closedDoorIds
          )
        ) {
          return false;
        }
      }
    }
    return true;
  };

  let px = curX;
  let pz = curZ;

  if (canStepSegment(nextX, nextZ)) {
    px = nextX;
    pz = nextZ;
  } else if (canStepSegment(nextX, curZ)) {
    px = nextX;
  } else if (canStepSegment(curX, nextZ)) {
    pz = nextZ;
  }

  let lx = px - DUNGEON_1_ORIGIN_X;
  let lz = pz - DUNGEON_1_ORIGIN_Z;

  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < DUNGEON_1_OBSTACLES.length; i++) {
      const ob = DUNGEON_1_OBSTACLES[i];
      const dx = lx - ob.x;
      const dz = lz - ob.z;
      const minDist = ob.r + actorRadius;
      const dSq = dx * dx + dz * dz;
      if (dSq < minDist * minDist) {
        const d = Math.sqrt(dSq);
        const dirX = d > 0.001 ? dx / d : (curX - DUNGEON_1_ORIGIN_X - ob.x < 0 ? -1 : 1);
        const dirZ = d > 0.001 ? dz / d : 0;
        const push = minDist - d + 0.002;
        const candX = DUNGEON_1_ORIGIN_X + lx + dirX * push;
        const candZ = DUNGEON_1_ORIGIN_Z + lz + dirZ * push;
        if (isPointInDungeon1(candX, candZ, wallMargin * 0.75, closedDoorIds)) {
          lx = candX - DUNGEON_1_ORIGIN_X;
          lz = candZ - DUNGEON_1_ORIGIN_Z;
        }
      }
    }
  }

  return { x: DUNGEON_1_ORIGIN_X + lx, z: DUNGEON_1_ORIGIN_Z + lz };
}

/**
 * Room-graph BFS waypoint navigation for P2 Bot & dungeon monsters so they cleanly
 * pass through open doorways and corridors without getting snagged on walls or closed doors.
 */
export function findDungeon1NextWaypoint(
  fromX: number,
  fromZ: number,
  toX: number,
  toZ: number,
  closedDoorIds?: ReadonlySet<string>
): { x: number; z: number } {
  if (hasDungeon1LineOfSight(fromX, fromZ, toX, toZ, 0.56, closedDoorIds)) {
    return { x: toX, z: toZ };
  }

  const startLx = fromX - DUNGEON_1_ORIGIN_X;
  const startLz = fromZ - DUNGEON_1_ORIGIN_Z;
  const goalLx = toX - DUNGEON_1_ORIGIN_X;
  const goalLz = toZ - DUNGEON_1_ORIGIN_Z;

  const startNode = getDungeon1RectAt(startLx, startLz);
  const goalNode = getDungeon1RectAt(goalLx, goalLz);
  if (startNode === goalNode) {
    return { x: toX, z: toZ };
  }

  const visited = new Uint8Array(DUNGEON_1_RECTS.length);
  const parent = new Int16Array(DUNGEON_1_RECTS.length).fill(-1);
  const parentEdgeX = new Float32Array(DUNGEON_1_RECTS.length);
  const parentEdgeZ = new Float32Array(DUNGEON_1_RECTS.length);
  const queue: number[] = [startNode];
  visited[startNode] = 1;

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur === goalNode) break;
    const edges = ADJACENCY[cur];
    for (let i = 0; i < edges.length; i++) {
      const e = edges[i];
      if (visited[e.to]) continue;
      if (closedDoorIds && closedDoorIds.size > 0) {
        const curRect = DUNGEON_1_RECTS[cur];
        const nextRect = DUNGEON_1_RECTS[e.to];
        if (closedDoorIds.has(curRect.id) || closedDoorIds.has(nextRect.id)) continue;
        if (isBlockedByClosedDoorLocal(e.cx, e.cz, closedDoorIds)) continue;
      }
      visited[e.to] = 1;
      parent[e.to] = cur;
      parentEdgeX[e.to] = e.cx;
      parentEdgeZ[e.to] = e.cz;
      queue.push(e.to);
    }
  }

  if (!visited[goalNode]) {
    return { x: toX, z: toZ };
  }

  const waypoints: Array<{ x: number; z: number }> = [];
  let trace = goalNode;
  while (trace !== startNode && parent[trace] >= 0) {
    const r = DUNGEON_1_RECTS[trace];
    waypoints.push({
      x: DUNGEON_1_ORIGIN_X + (r.x1 + r.x2) * 0.5,
      z: DUNGEON_1_ORIGIN_Z + (r.z1 + r.z2) * 0.5,
    });
    waypoints.push({
      x: DUNGEON_1_ORIGIN_X + parentEdgeX[trace],
      z: DUNGEON_1_ORIGIN_Z + parentEdgeZ[trace],
    });
    trace = parent[trace];
  }
  waypoints.reverse();
  waypoints.push({ x: toX, z: toZ });

  // Pick the furthest visible waypoint along the room chain for natural corner-cutting
  for (let i = waypoints.length - 1; i >= 0; i--) {
    if (hasDungeon1LineOfSight(fromX, fromZ, waypoints[i].x, waypoints[i].z, 0.52, closedDoorIds)) {
      return waypoints[i];
    }
  }
  return waypoints[0] || { x: toX, z: toZ };
}

// ---------- Procedural Stone, Wood, Crack & Cobweb Textures ----------

function buildOldStoneTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const tau = Math.PI * 2;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const cCtx = colCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const cImg = cCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);
  const cd = cImg.data;
  const bd = bImg.data;

  const rows = 6;
  const rowH = size / rows;

  for (let py = 0; py < size; py++) {
    const ny = py / size;
    const rowIdx = Math.floor(py / rowH);
    const localY = py - rowIdx * rowH;
    const cols = rowIdx % 2 === 0 ? 4 : 5;
    const colW = size / cols;
    const shiftX = (rowIdx % 2) * (colW * 0.5);

    for (let px = 0; px < size; px++) {
      const nx = px / size;
      const sx = (px + shiftX) % size;
      const colIdx = Math.floor(sx / colW);
      const localX = sx - colIdx * colW;

      // Subtle periodic weathering & pitted stone grain
      const w1 = Math.sin(nx * tau * 3 + ny * tau * 4) * Math.cos(nx * tau * 5 - ny * tau * 3);
      const w2 = Math.sin(nx * tau * 13 + ny * tau * 11) * Math.cos(nx * tau * 17 - ny * tau * 15);
      const w3 = Math.sin(nx * tau * 29 - ny * tau * 23) * 0.5;
      const blockTone = (seeded(rowIdx * 31 + colIdx * 17 + 3) - 0.5) * 26;

      // Recessed mortar seams
      const seamY = Math.min(localY, rowH - localY);
      const seamX = Math.min(localX, colW - localX);
      const minSeam = Math.min(seamX, seamY);
      const mortar = minSeam < 3.6 ? (1 - minSeam / 3.6) : 0;

      // Mossy/damp discoloration speckles
      const mossPatch = Math.max(0, Math.sin(nx * tau * 2 + 0.8) * Math.cos(ny * tau * 2 - 0.4) - 0.42);

      const base = 114 + blockTone + w1 * 12 + w2 * 9 + w3 * 6 - mortar * 54;
      const r = Math.max(24, Math.min(220, Math.round(base * (1 - mossPatch * 0.18))));
      const g = Math.max(26, Math.min(220, Math.round((base + 2) * (1 + mossPatch * 0.1))));
      const b = Math.max(28, Math.min(224, Math.round((base + 6) * (1 - mossPatch * 0.2))));

      const bump = Math.max(12, Math.min(248, Math.round(145 + w2 * 38 + w3 * 24 - mortar * 115)));

      const o = (py * size + px) * 4;
      cd[o] = r;
      cd[o + 1] = g;
      cd[o + 2] = b;
      cd[o + 3] = 255;

      bd[o] = bump;
      bd[o + 1] = bump;
      bd[o + 2] = bump;
      bd[o + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  // Paint jagged branching cracks across the stone blocks (seamless wrap)
  for (let c = 0; c < 18; c++) {
    let cx = seeded(c * 19.7 + 1) * size;
    let cy = seeded(c * 29.3 + 4) * size;
    let ang = seeded(c * 11.1) * tau;
    const steps = 6 + Math.floor(seeded(c * 7.3) * 8);

    const pts: Array<[number, number]> = [[cx, cy]];
    for (let s = 0; s < steps; s++) {
      ang += (seeded(c * 43 + s * 7.1) - 0.5) * 1.15;
      const segLen = 9 + seeded(c * 17 + s * 3.9) * 14;
      cx += Math.cos(ang) * segLen;
      cy += Math.sin(ang) * segLen;
      pts.push([cx, cy]);
    }

    for (let oy = -1; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        for (const ctx of [cCtx, bCtx]) {
          ctx.save();
          ctx.translate(ox * size, oy * size);
          ctx.strokeStyle = ctx === cCtx ? 'rgba(26, 28, 34, 0.78)' : 'rgba(18, 18, 18, 0.9)';
          ctx.lineWidth = 1.6 + seeded(c * 5.1) * 1.6;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(pts[0][0], pts[0][1]);
          for (let s = 1; s < pts.length; s++) {
            ctx.lineTo(pts[s][0], pts[s][1]);
          }
          ctx.stroke();
          ctx.restore();
        }
      }
    }
  }

  const map = new THREE.CanvasTexture(colCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.anisotropy = maxAnisotropy;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

function applyBoxWorldUVs(geo: THREE.BufferGeometry, texMeters = 2.8): THREE.BufferGeometry {
  if (!geo.attributes.normal) {
    geo.computeVertexNormals();
  }
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  let uv = geo.attributes.uv;
  if (!uv || uv.count !== pos.count) {
    uv = new THREE.BufferAttribute(new Float32Array(pos.count * 2), 2);
    geo.setAttribute('uv', uv);
  }
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ax = Math.abs(norm.getX(i));
    const ay = Math.abs(norm.getY(i));
    const az = Math.abs(norm.getZ(i));
    let u = 0;
    let v = 0;
    if (ay >= ax && ay >= az) {
      u = x / texMeters;
      v = z / texMeters;
    } else if (ax >= az) {
      u = z / texMeters;
      v = y / texMeters;
    } else {
      u = x / texMeters;
      v = y / texMeters;
    }
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;
  return geo;
}

function buildOldWoodTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const d = img.data;
  const plankCount = 4;
  const plankW = size / plankCount;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const pIdx = Math.floor(x / plankW);
      const localX = x - pIdx * plankW;
      const seam = Math.min(localX, plankW - localX);
      const grain = Math.sin((y / size) * Math.PI * 12 + Math.sin((x / size) * Math.PI * 14) * 1.4);
      const tone = (seeded(pIdx * 17 + 5) - 0.5) * 18;
      const gap = seam < 2.2 ? (1 - seam / 2.2) * 42 : 0;
      const base = 92 + tone + grain * 10 - gap;
      const o = (y * size + x) * 4;
      d[o] = Math.max(20, Math.min(180, Math.round(base * 1.06)));
      d[o + 1] = Math.max(16, Math.min(160, Math.round(base * 0.78)));
      d[o + 2] = Math.max(12, Math.min(140, Math.round(base * 0.56)));
      d[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function buildDungeonWaterTexture(maxAnisotropy: number, withAlphaMask: boolean): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const d = img.data;
  const half = size * 0.5;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x - half) / half;
      const dy = (y - half) / half;
      const angle = Math.atan2(dy, dx);
      const dist = Math.hypot(dx, dy);
      const edgeNoise =
        0.12 * Math.sin(angle * 3.0 + 0.7) +
        0.07 * Math.cos(angle * 5.0 - 1.2) +
        0.04 * Math.sin(angle * 8.0 + 2.1);
      const radial = dist / (0.86 + edgeNoise);

      const ripple =
        Math.sin(dist * 24.0 + Math.sin(angle * 4.0) * 1.1) * 0.5 +
        Math.cos((x * 0.08 + y * 0.06)) * 0.5;
      const mossMix = Math.max(0, Math.min(1, (radial - 0.58) * 2.2 + ripple * 0.12));

      const r = Math.round(32 + mossMix * 24 + ripple * 6);
      const g = Math.round(58 + mossMix * 28 + ripple * 8);
      const b = Math.round(62 + (1 - mossMix) * 10 + ripple * 7);

      let alpha = 255;
      if (withAlphaMask) {
        if (radial >= 1.0) alpha = 0;
        else if (radial > 0.72) alpha = Math.round(215 * (1 - (radial - 0.72) / 0.28));
        else alpha = 215;
      }

      const o = (y * size + x) * 4;
      d[o] = Math.max(0, Math.min(255, r));
      d[o + 1] = Math.max(0, Math.min(255, g));
      d[o + 2] = Math.max(0, Math.min(255, b));
      d[o + 3] = alpha;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function buildCobwebTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  // Corner-anchored radial cobweb (anchor at top-left (8, 8), fanning cleanly across 90 degrees)
  const ox = 8;
  const oy = 8;

  // Subtle dusty silk sheen in the corner anchor
  const grad = ctx.createRadialGradient(ox, oy, 8, ox, oy, size * 0.88);
  grad.addColorStop(0, 'rgba(225, 228, 232, 0.26)');
  grad.addColorStop(0.55, 'rgba(220, 222, 226, 0.08)');
  grad.addColorStop(1, 'rgba(220, 222, 226, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(ox, oy);
  ctx.arc(ox, oy, size * 0.9, 0, Math.PI * 0.5);
  ctx.closePath();
  ctx.fill();

  const spokeCount = 9;
  const spokeAngles: number[] = [];
  for (let i = 0; i < spokeCount; i++) {
    const a = (i / (spokeCount - 1)) * (Math.PI * 0.48) + 0.02;
    spokeAngles.push(a);
    const len = size * (0.88 + (i % 2) * 0.06);
    ctx.strokeStyle = 'rgba(240, 240, 236, 0.92)';
    ctx.lineWidth = i === 0 || i === spokeCount - 1 ? 3.8 : 2.7;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(ox + Math.cos(a) * len, oy + Math.sin(a) * len);
    ctx.stroke();
  }

  // Sagging concentric silk threads between spokes
  const rings = [28, 54, 82, 114, 148, 184, 218];
  for (let rIdx = 0; rIdx < rings.length; rIdx++) {
    const r = rings[rIdx];
    ctx.strokeStyle = `rgba(236, 236, 232, ${0.86 - rIdx * 0.05})`;
    ctx.lineWidth = 2.3;
    for (let s = 0; s < spokeAngles.length - 1; s++) {
      if ((rIdx + s) % 7 === 4) continue; // broken torn cobweb gap
      const a0 = spokeAngles[s];
      const a1 = spokeAngles[s + 1];
      const x0 = ox + Math.cos(a0) * r;
      const y0 = oy + Math.sin(a0) * r;
      const x1 = ox + Math.cos(a1) * r;
      const y1 = oy + Math.sin(a1) * r;
      const amid = (a0 + a1) * 0.5;
      const sagR = r * 0.86;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(ox + Math.cos(amid) * sagR, oy + Math.sin(amid) * sagR, x1, y1);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function buildTorchAssembly(
  state: 'lit' | 'unlit' | 'fallen_unlit' | 'fallen_ember',
  woodMat: THREE.Material,
  ironMat: THREE.Material,
  flameMat: THREE.Material,
  emberMat: THREE.Material,
  animatedFlames: THREE.Mesh[],
  torchSpots?: Array<{ x: number; y: number; z: number; color: number }>,
  worldX = 0,
  worldY = 0,
  worldZ = 0
): THREE.Group {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.042, 0.82, 6), woodMat);
  shaft.position.y = 0.41;
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.06, 0.14, 7), ironMat);
  cup.position.y = 0.82;
  const charTip = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.085, 0),
    new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.96 })
  );
  charTip.position.y = 0.91;
  g.add(shaft, cup, charTip);

  if (state === 'lit') {
    const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), flameMat);
    flame.scale.set(0.95, 1.55, 0.95);
    flame.position.y = 1.07;
    animatedFlames.push(flame);
    g.add(flame);
    if (torchSpots) {
      torchSpots.push({ x: worldX, y: worldY + 1.15, z: worldZ, color: 0xf97316 });
    }
  } else if (state === 'fallen_ember') {
    const ember = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), emberMat);
    ember.scale.set(1.0, 0.7, 1.0);
    ember.position.y = 0.96;
    animatedFlames.push(ember);
    g.add(ember);
  }

  return g;
}

/**
 * Exterior Ruined Stone Bastion for Blossom Plains (`poi_dungeon_plains` at -96, 154).
 * Medium-sized ancient cracked gray stone fortress with broken battlements, wall breaches/holes,
 * a fallen left door leaf on the threshold, and a crooked hanging right door leaf leaving an open inviting entrance.
 * Uses strictly disjoint box volumes + world-space box UVs so zero coplanar faces ever z-fight.
 */
export const PLAINS_BASTION_EXTERIOR_DOOR_Z = 4.4;
export const PLAINS_BASTION_RETURN_Z = 9.4;

export function createBastionExterior(maxAnisotropy = 8): {
  group: THREE.Group;
  flames: THREE.Mesh[];
  portalRing: THREE.Mesh;
} {
  const g = new THREE.Group();
  const flames: THREE.Mesh[] = [];

  const { map: stoneTex, bumpMap: stoneBump } = buildOldStoneTextures(maxAnisotropy);
  stoneTex.repeat.set(1, 1);
  stoneBump.repeat.set(1, 1);
  const woodTex = buildOldWoodTexture(maxAnisotropy);

  const stoneMat = attachWorldCloudShadow(
    new THREE.MeshStandardMaterial({
      color: 0xaab0bb,
      map: stoneTex,
      bumpMap: stoneBump,
      bumpScale: 0.12,
      roughness: 0.9,
      metalness: 0.06,
    }),
    0.88,
    maxAnisotropy
  );
  const darkStoneMat = attachWorldCloudShadow(
    new THREE.MeshStandardMaterial({
      color: 0x767c88,
      map: stoneTex,
      bumpMap: stoneBump,
      bumpScale: 0.14,
      roughness: 0.92,
      metalness: 0.08,
    }),
    0.88,
    maxAnisotropy
  );
  const crackMat = new THREE.MeshStandardMaterial({
    color: 0x1a1d24,
    roughness: 0.98,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const mossMat = attachWorldCloudShadow(
    new THREE.MeshStandardMaterial({
      color: 0x4b6e2c,
      map: stoneTex,
      roughness: 0.94,
    }),
    0.9,
    maxAnisotropy
  );
  const doorWoodMat = attachWorldCloudShadow(
    new THREE.MeshStandardMaterial({
      color: 0x9e8268,
      map: woodTex,
      roughness: 0.88,
    }),
    0.85,
    maxAnisotropy
  );
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x2f333a, metalness: 0.65, roughness: 0.48 });
  const flameMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xf97316,
    emissiveIntensity: 2.3,
    roughness: 0.2,
  });
  const emberMat = new THREE.MeshStandardMaterial({
    color: 0xea580c,
    emissive: 0xc2410c,
    emissiveIntensity: 1.4,
    roughness: 0.35,
  });

  const webTex = buildCobwebTexture(maxAnisotropy);
  const webMat = new THREE.MeshBasicMaterial({
    map: webTex,
    color: 0xe7e5e4,
    transparent: true,
    alphaTest: 0.12,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const addStoneBox = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    mat: THREE.Material = stoneMat,
    ry = 0,
    rz = 0,
    cast = true
  ) => {
    const geo = new THREE.BoxGeometry(w, h, d);
    if (rz !== 0) geo.rotateZ(rz);
    if (ry !== 0) geo.rotateY(ry);
    geo.translate(x, y, z);
    applyBoxWorldUVs(geo, 2.75);
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = cast;
    m.receiveShadow = true;
    g.add(m);
    return m;
  };

  // 1. Grand Stone Courtyard Base & Non-Overlapping Entrance Steps (clean Y & Z bounds, zero z-fighting!)
  // Courtyard occupies x in [-7.4, 7.4], z in [-6.4, 5.95], top y = 0.30
  addStoneBox(0, -0.1, -0.225, 14.8, 0.8, 12.35, darkStoneMat, 0, 0, false);
  // Step 2 (upper threshold): z in [5.95, 6.95], top y = 0.21
  addStoneBox(0, -0.04, 6.45, 5.4, 0.5, 1.0, stoneMat, 0, 0, false);
  // Step 1 (lower): z in [6.95, 8.10], top y = 0.11
  addStoneBox(0, -0.09, 7.525, 6.8, 0.4, 1.15, stoneMat, 0, 0, false);

  // 2. Towering Front Gatehouse Flanking Bastions & Grand Archway (clear 4.20m entrance gap x in [-2.10, 2.10])
  // Left corner tower base: x in [-8.60, -3.20], y in [-0.4, 5.80], z in [2.70, 6.00]
  addStoneBox(-5.9, 2.7, 4.35, 5.4, 6.2, 3.3, stoneMat);
  // Left upper ruined tier (inset slightly on Z, seated cleanly on y=5.80): x in [-8.54, -5.20], y in [5.80, 7.65]
  addStoneBox(-6.87, 6.725, 4.35, 3.34, 1.85, 3.16, darkStoneMat);
  // Left broken shoulder stone: x in [-5.18, -3.32], y in [5.80, 6.92]
  addStoneBox(-4.25, 6.36, 4.38, 1.86, 1.12, 2.86, stoneMat, 0, -0.045);
  // Left tower crenellation merlons cleanly seated on top y=7.65 -> peak 8.55m
  addStoneBox(-8.04, 8.1, 5.42, 0.92, 0.9, 0.92, stoneMat);
  addStoneBox(-6.4, 8.02, 5.42, 0.88, 0.74, 0.88, darkStoneMat);
  addStoneBox(-8.04, 8.05, 3.28, 0.9, 0.8, 0.9, darkStoneMat);
  // Left front tower projecting corner buttress (x in [-9.25, -8.61], z in [3.20, 5.50])
  addStoneBox(-8.93, 2.15, 4.35, 0.64, 5.1, 2.3, darkStoneMat);

  // Right corner tower base: x in [3.20, 8.60], y in [-0.4, 3.60], z in [2.70, 6.00]
  addStoneBox(5.9, 1.6, 4.35, 5.4, 4.0, 3.3, stoneMat);
  // Right tower outer & inner piers flanking an open masonry breach hole at x in [4.65, 6.20], y in [3.60, 5.55]
  addStoneBox(7.38, 4.575, 4.35, 2.32, 1.95, 3.18, stoneMat);
  addStoneBox(3.94, 4.55, 4.35, 1.38, 1.9, 3.06, darkStoneMat);
  // Upper cap bridging above the breach hole: y in [5.55, 7.15]
  addStoneBox(5.9, 6.35, 4.35, 5.28, 1.6, 3.08, stoneMat, 0, 0.028);
  // Right tower merlons seated on y=7.15 -> peak 8.05m
  addStoneBox(7.92, 7.6, 5.38, 0.92, 0.9, 0.92, stoneMat);
  addStoneBox(5.85, 7.52, 5.38, 0.86, 0.74, 0.86, darkStoneMat);
  addStoneBox(7.92, 7.54, 3.34, 0.88, 0.78, 0.88, darkStoneMat);
  // Right front tower projecting corner buttress
  addStoneBox(8.93, 2.05, 4.35, 0.64, 4.9, 2.3, darkStoneMat);

  // Grand Gatehouse Jambs (touching x = ±3.20 with zero overlap) & Cracked Lintel above y = 5.45
  addStoneBox(-2.65, 2.525, 4.55, 1.1, 5.85, 2.2, darkStoneMat);
  addStoneBox(2.65, 2.525, 4.55, 1.1, 5.85, 2.2, darkStoneMat);
  addStoneBox(-1.62, 6.08, 4.55, 3.24, 1.24, 2.28, stoneMat, 0, 0.02);
  addStoneBox(1.68, 5.96, 4.55, 3.08, 1.12, 2.2, darkStoneMat, 0, -0.045);
  // Broken gatehouse parapet battlements above lintel
  addStoneBox(-2.35, 7.02, 5.05, 1.05, 0.72, 0.88, darkStoneMat);
  addStoneBox(2.25, 6.86, 5.05, 0.98, 0.68, 0.86, stoneMat);

  // Dark Interior Entrance Recess Backdrop behind doorway (cleanly clear of jambs z=3.45)
  const voidBack = new THREE.Mesh(
    new THREE.PlaneGeometry(4.24, 5.45),
    new THREE.MeshBasicMaterial({ color: 0x0b0c12 })
  );
  voidBack.position.set(0, 2.75, 3.22);
  g.add(voidBack);

  // 3. Tall, Thick Side & Rear Ruined Stone Curtain Walls (strictly behind z=2.68 and inset 0.04m inside corners!)
  // Left Side Wall: x in [-8.55, -6.90], thickness 1.65m, heights up to 7.55m
  addStoneBox(-7.725, 2.85, 1.44, 1.65, 6.5, 2.48, stoneMat);
  addStoneBox(-7.725, 6.52, 1.95, 1.56, 0.85, 1.02, darkStoneMat); // Wall merlon
  addStoneBox(-7.725, 1.1, -1.18, 1.58, 3.0, 2.72, darkStoneMat); // Dramatic side wall breach
  addStoneBox(-7.725, 3.1, -4.32, 1.65, 7.0, 3.5, stoneMat);
  addStoneBox(-7.725, 7.12, -4.85, 1.56, 1.15, 2.15, darkStoneMat); // Upper rear side battlement
  addStoneBox(-7.725, 8.05, -5.35, 1.42, 0.76, 0.96, stoneMat);
  // Heavy outer buttresses reinforcing the tall West curtain wall
  addStoneBox(-8.86, 2.4, 1.25, 0.6, 5.6, 1.15, darkStoneMat);
  addStoneBox(-8.86, 2.65, -4.35, 0.6, 6.1, 1.25, darkStoneMat);

  // Right Side Wall: x in [6.90, 8.55], thickness 1.65m, heights up to 7.35m
  addStoneBox(7.725, 2.75, 1.36, 1.65, 6.3, 2.64, stoneMat);
  addStoneBox(7.725, 6.32, 1.85, 1.56, 0.84, 1.04, darkStoneMat);
  addStoneBox(7.725, 0.98, -1.35, 1.58, 2.76, 2.76, darkStoneMat); // Dramatic side wall breach
  addStoneBox(7.725, 3.025, -4.42, 1.65, 6.85, 3.32, stoneMat);
  addStoneBox(7.725, 6.95, -4.95, 1.56, 1.08, 2.05, stoneMat);
  addStoneBox(7.725, 7.82, -5.45, 1.42, 0.72, 0.92, darkStoneMat);
  // Heavy outer buttresses reinforcing the tall East curtain wall
  addStoneBox(8.86, 2.3, 1.2, 0.6, 5.4, 1.15, darkStoneMat);
  addStoneBox(8.86, 2.55, -4.45, 0.6, 5.9, 1.25, darkStoneMat);

  // Back Fortress Curtain Wall: z in [-7.85, -6.10] (cleanly behind side wall z = -6.08!), heights up to 8.95m
  addStoneBox(-5.35, 3.35, -6.975, 6.4, 7.5, 1.75, stoneMat);
  addStoneBox(-6.45, 7.72, -6.975, 3.7, 1.25, 1.65, darkStoneMat);
  addStoneBox(-7.7, 8.75, -6.975, 1.1, 0.82, 1.48, stoneMat);
  addStoneBox(-5.35, 8.68, -6.975, 1.02, 0.72, 1.44, stoneMat);
  // Collapsed center rear breach (tall enough to feel monumental, low enough to frame the ruin)
  addStoneBox(0.0, 1.32, -6.975, 4.26, 3.44, 1.62, darkStoneMat);
  addStoneBox(5.35, 3.2, -6.975, 6.4, 7.2, 1.75, stoneMat);
  addStoneBox(6.48, 7.42, -6.975, 3.55, 1.24, 1.65, stoneMat);
  addStoneBox(7.65, 8.42, -6.975, 1.08, 0.78, 1.48, darkStoneMat);
  addStoneBox(5.4, 8.36, -6.975, 0.98, 0.68, 1.44, darkStoneMat);
  // Rear outer masonry buttresses
  addStoneBox(-5.6, 2.9, -8.16, 1.25, 6.6, 0.6, darkStoneMat);
  addStoneBox(5.6, 2.75, -8.16, 1.25, 6.3, 0.6, darkStoneMat);

  // 4. Proud Dark Cracks on Wall Faces (cleanly offset outside faces + polygonOffset so zero flicker)
  const crackSpecs: Array<[number, number, number, number, number, number, number]> = [
    [-5.05, 3.4, 6.03, 0.11, 2.1, 0.04, 0.26],
    [-4.55, 2.25, 6.03, 0.1, 1.35, 0.04, -0.4],
    [3.8, 2.2, 6.03, 0.11, 1.75, 0.04, 0.34],
    [7.2, 4.45, 5.98, 0.11, 1.5, 0.04, -0.28],
    [-0.12, 6.02, 5.71, 0.12, 1.15, 0.04, 0.16],
    [-8.58, 3.25, -3.7, 0.04, 1.95, 0.11, 0.24],
    [8.58, 3.1, -3.85, 0.04, 1.8, 0.11, -0.22],
  ];
  for (const [cx, cy, cz, cw, ch, cd, rotZ] of crackSpecs) {
    const cr = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, cd), crackMat);
    cr.position.set(cx, cy, cz);
    cr.rotation.z = rotZ;
    g.add(cr);
  }

  // 5. Left Door Fallen/Toppled Forward on Steps (`porta caída / tombada`, scaled for grand entrance)
  const fallenDoorGroup = new THREE.Group();
  fallenDoorGroup.position.set(-1.62, 0.26, 6.35);
  fallenDoorGroup.rotation.set(-1.39, 0.24, 0.14);
  const fPlank = new THREE.Mesh(new THREE.BoxGeometry(1.98, 3.85, 0.2), doorWoodMat);
  fPlank.position.set(0.92, 1.92, 0);
  fPlank.castShadow = fPlank.receiveShadow = true;
  fallenDoorGroup.add(fPlank);
  for (const by of [0.65, 1.92, 3.22]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.18, 0.25), ironMat);
    strap.position.set(0.92, by, 0);
    strap.castShadow = strap.receiveShadow = true;
    fallenDoorGroup.add(strap);
  }
  g.add(fallenDoorGroup);

  // 6. Right Door Hanging Crookedly on Bent Hinges (`porta suspensa / torta`)
  const crookedDoorGroup = new THREE.Group();
  crookedDoorGroup.position.set(2.08, 0.56, 5.18);
  crookedDoorGroup.rotation.set(0.08, -0.82, 0.22);
  const cPlank = new THREE.Mesh(new THREE.BoxGeometry(1.92, 3.72, 0.19), doorWoodMat);
  cPlank.position.set(-0.96, 1.86, 0);
  cPlank.castShadow = cPlank.receiveShadow = true;
  crookedDoorGroup.add(cPlank);
  for (const by of [0.6, 1.86, 3.15]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.17, 0.24), ironMat);
    strap.position.set(-0.96, by, 0);
    strap.castShadow = strap.receiveShadow = true;
    crookedDoorGroup.add(strap);
  }
  g.add(crookedDoorGroup);

  // 7. Fallen Stone Rubble Chunks & Grounded Mossy Plinth Accents (zero wall overlap!)
  const rubbleCoords: Array<[number, number, number, number]> = [
    [-3.95, 0.34, 6.75, 0.72],
    [4.15, 0.32, 6.65, 0.68],
    [5.65, 0.38, 6.42, 0.58],
    [-9.45, 0.38, -1.05, 0.85],
    [9.42, 0.36, -1.45, 0.8],
    [-0.35, 0.42, -8.55, 0.95],
    [2.4, 0.32, -8.4, 0.68],
  ];
  for (let i = 0; i < rubbleCoords.length; i++) {
    const [rx, ry, rz, rad] = rubbleCoords[i];
    const rbGeo = new THREE.DodecahedronGeometry(rad, 0);
    rbGeo.scale(1.2, 0.72, 1.0);
    rbGeo.rotateX(i * 0.4);
    rbGeo.rotateY(i * 1.1);
    rbGeo.rotateZ(0.2);
    applyBoxWorldUVs(rbGeo, 2.2);
    const rb = new THREE.Mesh(rbGeo, i % 2 === 0 ? stoneMat : darkStoneMat);
    rb.position.set(rx, ry, rz);
    rb.castShadow = rb.receiveShadow = true;
    g.add(rb);
  }

  // Moss plinth accents placed cleanly outside tower fronts (z in [6.04, 6.68], never overlapping tower faces)
  addStoneBox(-6.35, 0.2, 6.36, 2.85, 0.4, 0.64, mossMat, 0, 0, false);
  addStoneBox(6.35, 0.19, 6.36, 2.75, 0.38, 0.64, mossMat, 0, 0, false);

  // 8. Cobwebs in Upper Doorway Corners & Tower Breach
  const webGeo = new THREE.PlaneGeometry(1.65, 1.65);
  const wL = new THREE.Mesh(webGeo, webMat);
  wL.position.set(-1.42, 4.65, 4.88);
  const wR = new THREE.Mesh(webGeo, webMat);
  wR.position.set(1.42, 4.62, 4.88);
  wR.rotation.y = Math.PI;
  const wHole = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 1.65), webMat);
  wHole.position.set(5.42, 4.72, 5.65);
  g.add(wL, wR, wHole);

  // 9. Exterior Torches (left flickering welcoming torch, right unlit sconce, fallen ember torch near step)
  const litTorch = buildTorchAssembly('lit', doorWoodMat, ironMat, flameMat, emberMat, flames);
  litTorch.position.set(-3.65, 2.9, 6.14);
  litTorch.rotation.x = 0.26;
  litTorch.scale.setScalar(1.25);
  const unlitTorch = buildTorchAssembly('unlit', doorWoodMat, ironMat, flameMat, emberMat, flames);
  unlitTorch.position.set(3.65, 2.9, 6.14);
  unlitTorch.rotation.x = 0.26;
  unlitTorch.scale.setScalar(1.25);
  const fallenTorch = buildTorchAssembly('fallen_ember', doorWoodMat, ironMat, flameMat, emberMat, flames);
  fallenTorch.position.set(2.85, 0.24, 7.25);
  fallenTorch.rotation.set(1.42, 0.45, 0.35);
  fallenTorch.scale.setScalar(1.2);
  g.add(litTorch, unlitTorch, fallenTorch);

  // 10. Inviting Threshold Entry Glow Strip & Pulsing Ring cleanly above courtyard y=0.30
  const thresholdGlow = new THREE.Mesh(
    new THREE.RingGeometry(1.65, 1.95, 32).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.65, depthWrite: false })
  );
  thresholdGlow.position.set(0, 0.33, 4.95);
  const portalSpin = new THREE.Mesh(
    new THREE.RingGeometry(1.02, 1.26, 24).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.55, depthWrite: false })
  );
  portalSpin.position.set(0, 0.345, 4.95);
  g.add(thresholdGlow, portalSpin);

  return { group: g, flames, portalRing: portalSpin };
}

/**
 * Builds the complete interior of Dungeon 1 (Bastilha das Planícies) centered at (DUNGEON_1_ORIGIN_X, DUNGEON_1_ORIGIN_Z),
 * matching the layout of Dungeon 1 with fully textured old gray cracked stone across ALL floors, walls, parapets,
 * pillars, arches, dais, and rubble, zero coplanar overlaps, cobwebs in corners/arches, and lit/unlit/fallen torches.
 */
export function buildDungeon1Interior(
  scene: THREE.Scene,
  maxAnisotropy = 8
): {
  animatedFlames: THREE.Mesh[];
  torchSpots: Dungeon1TorchSpot[];
  exitRing: THREE.Mesh;
  roomGroups: Record<Dungeon1RoomId, THREE.Group>;
  roomShrouds: Record<Dungeon1RoomId, Dungeon1RoomShroud>;
  doorGates: Dungeon1DoorRuntime[];
} {
  const ox = DUNGEON_1_ORIGIN_X;
  const oz = DUNGEON_1_ORIGIN_Z;
  const animatedFlames: THREE.Mesh[] = [];
  const torchSpots: Dungeon1TorchSpot[] = [];

  const roomGroups = {} as Record<Dungeon1RoomId, THREE.Group>;
  const roomShrouds = {} as Record<Dungeon1RoomId, Dungeon1RoomShroud>;
  for (const r of DUNGEON_1_ROOMS) {
    const rg = new THREE.Group();
    rg.name = `dungeon1_${r.id}`;
    scene.add(rg);
    roomGroups[r.id] = rg;

    const rw = Math.max(1, r.x2 - r.x1);
    const rd = Math.max(1, r.z2 - r.z1);
    const sMat = new THREE.MeshBasicMaterial({
      color: 0x05060a,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const sMesh = new THREE.Mesh(new THREE.BoxGeometry(rw, 3.6, rd), sMat);
    sMesh.position.set(ox + (r.x1 + r.x2) * 0.5, 1.8, oz + (r.z1 + r.z2) * 0.5);
    sMesh.visible = false;
    scene.add(sMesh);
    roomShrouds[r.id] = { mesh: sMesh, mat: sMat, opacity: 0 };
  }

  const gateGroups = new Map<string, THREE.Group>();
  for (const d of DUNGEON_1_DOORS) {
    const gg = new THREE.Group();
    gg.name = `dungeon1_gate_geo_${d.id}`;
    scene.add(gg);
    gateGroups.set(d.id, gg);
  }

  const { map: stoneTex, bumpMap: stoneBump } = buildOldStoneTextures(maxAnisotropy);
  stoneTex.repeat.set(1, 1);
  stoneBump.repeat.set(1, 1);
  const woodTex = buildOldWoodTexture(maxAnisotropy);

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0xb2b8c4,
    map: stoneTex,
    bumpMap: stoneBump,
    bumpScale: 0.1,
    roughness: 0.9,
    metalness: 0.06,
  });
  const wallStoneMat = new THREE.MeshStandardMaterial({
    color: 0x9aa1ae,
    map: stoneTex,
    bumpMap: stoneBump,
    bumpScale: 0.12,
    roughness: 0.92,
    metalness: 0.06,
  });
  const darkStoneMat = new THREE.MeshStandardMaterial({
    color: 0x777d89,
    map: stoneTex,
    bumpMap: stoneBump,
    bumpScale: 0.12,
    roughness: 0.93,
    metalness: 0.08,
  });
  const crackMat = new THREE.MeshStandardMaterial({
    color: 0x181a20,
    roughness: 0.98,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const mossMat = new THREE.MeshStandardMaterial({
    color: 0x4b6e2c,
    map: stoneTex,
    roughness: 0.92,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x9e8268,
    map: woodTex,
    roughness: 0.88,
  });
  const gateWoodMat = new THREE.MeshStandardMaterial({
    color: 0x6d523a,
    map: woodTex,
    roughness: 0.86,
    metalness: 0.08,
  });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x2c3038, metalness: 0.65, roughness: 0.48 });
  const flameMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xf97316,
    emissiveIntensity: 2.35,
    roughness: 0.18,
  });
  const emberMat = new THREE.MeshStandardMaterial({
    color: 0xea580c,
    emissive: 0xc2410c,
    emissiveIntensity: 1.5,
    roughness: 0.35,
  });

  const webTex = buildCobwebTexture(maxAnisotropy);
  const puddleTex = buildDungeonWaterTexture(maxAnisotropy, true);
  const basinWaterTex = buildDungeonWaterTexture(maxAnisotropy, false);
  const webMat = new THREE.MeshBasicMaterial({
    map: webTex,
    color: 0xf1f5f9,
    transparent: true,
    alphaTest: 0.04,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  // 1. Occupancy grid over integer [x, z] tiles matching DUNGEON_1_RECTS identically
  const minX = -46;
  const maxX = 63;
  const minZ = -38;
  const maxZ = 33;
  const gw = maxX - minX + 1;
  const gh = maxZ - minZ + 1;
  const occ = new Uint8Array(gw * gh);
  const cellOwner = new Array<string | null>(gw * gh).fill(null);

  for (const r of DUNGEON_1_RECTS) {
    for (let x = r.x1; x < r.x2; x++) {
      for (let z = r.z1; z < r.z2; z++) {
        const ix = x - minX;
        const iz = z - minZ;
        if (ix >= 0 && ix < gw && iz >= 0 && iz < gh) {
          occ[iz * gw + ix] = 1;
        }
      }
    }
  }
  const hasCell = (x: number, z: number): boolean => {
    const ix = x - minX;
    const iz = z - minZ;
    if (ix < 0 || ix >= gw || iz < 0 || iz >= gh) return false;
    return occ[iz * gw + ix] === 1;
  };
  const getGateOwnerForTile = (lx: number, lz: number): string | null => {
    for (const d of DUNGEON_1_DOORS) {
      if (d.orientation === 'x') {
        if (lx >= d.cx - d.span * 0.5 - 0.1 && lx <= d.cx + d.span * 0.5 + 0.1 && Math.abs(lz - d.cz) <= 0.65) {
          return `gate:${d.id}`;
        }
      } else {
        if (lz >= d.cz - d.span * 0.5 - 0.1 && lz <= d.cz + d.span * 0.5 + 0.1 && Math.abs(lx - d.cx) <= 0.65) {
          return `gate:${d.id}`;
        }
      }
    }
    return null;
  };

  for (let z = minZ; z <= maxZ; z++) {
    for (let x = minX; x <= maxX; x++) {
      if (!hasCell(x, z)) continue;
      const lx = x + 0.5;
      const lz = z + 0.5;
      const owner = getGateOwnerForTile(lx, lz) ?? getDungeon1RoomAtLocal(lx, lz);
      cellOwner[(z - minZ) * gw + (x - minX)] = owner;
    }
  }

  // 2. Non-overlapping floor slabs + strictly disjoint 1m perimeter wall columns partitioned by room/gate owner
  interface GeoBucket {
    floorGeos: THREE.BufferGeometry[];
    wallGeos: THREE.BufferGeometry[];
    darkGeos: THREE.BufferGeometry[];
    crackGeos: THREE.BufferGeometry[];
  }
  const buckets = new Map<string, GeoBucket>();
  const getBucket = (owner: string): GeoBucket => {
    let b = buckets.get(owner);
    if (!b) {
      b = { floorGeos: [], wallGeos: [], darkGeos: [], crackGeos: [] };
      buckets.set(owner, b);
    }
    return b;
  };

  const pushBox = (
    arr: THREE.BufferGeometry[],
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rz = 0,
    ry = 0
  ) => {
    const b = new THREE.BoxGeometry(w, h, d);
    if (rz !== 0) b.rotateZ(rz);
    if (ry !== 0) b.rotateY(ry);
    b.translate(x, y, z);
    arr.push(b);
  };

  const isExitOpening = (gx: number, gz: number) =>
    gz === 30 && gx >= Math.floor(DUNGEON_1_EXIT_LOCAL.x - 1.5) && gx <= Math.floor(DUNGEON_1_EXIT_LOCAL.x + 0.5);

  const pickWallOwner = (x: number, z: number): string => {
    let bestRoom: Dungeon1RoomId | null = null;
    let bestOrder = Infinity;
    let fallbackGate: string | null = null;
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dz === 0) continue;
        const nx = x + dx - minX;
        const nz = z + dz - minZ;
        if (nx < 0 || nx >= gw || nz < 0 || nz >= gh) continue;
        const o = cellOwner[nz * gw + nx];
        if (!o) continue;
        if (o.startsWith('gate:')) {
          if (!fallbackGate) fallbackGate = o;
        } else {
          const rid = o as Dungeon1RoomId;
          const ord = ROOM_ORDER.get(rid) ?? 99;
          if (ord < bestOrder) {
            bestOrder = ord;
            bestRoom = rid;
          }
        }
      }
    }
    return bestRoom ?? fallbackGate ?? 'room_spawn';
  };

  for (let z = minZ; z <= maxZ; z++) {
    for (let x = minX; x <= maxX; x++) {
      const cx = ox + x + 0.5;
      const cz = oz + z + 0.5;

      if (hasCell(x, z)) {
        const owner = cellOwner[(z - minZ) * gw + (x - minX)] ?? 'room_spawn';
        const bucket = getBucket(owner);
        const hJitter = (seeded(x * 17.3 + z * 31.7) - 0.5) * 0.028;
        pushBox(bucket.floorGeos, cx, -0.2 + hJitter, cz, 1.0, 0.4, 1.0);

        if (seeded(x * 73.1 + z * 19.3) > 0.91) {
          pushBox(
            bucket.crackGeos,
            cx + (seeded(x + z * 3) - 0.5) * 0.28,
            0.026,
            cz + (seeded(x * 5 - z) - 0.5) * 0.28,
            0.07,
            0.014,
            0.62,
            0,
            seeded(x * 11 + z) * Math.PI
          );
        }
        continue;
      }

      const adjN = hasCell(x, z - 1);
      const adjS = hasCell(x, z + 1);
      const adjW = hasCell(x - 1, z);
      const adjE = hasCell(x + 1, z);
      const adjDiag =
        hasCell(x - 1, z - 1) || hasCell(x + 1, z - 1) || hasCell(x - 1, z + 1) || hasCell(x + 1, z + 1);

      if (!adjN && !adjS && !adjW && !adjE && !adjDiag) continue;
      if (isExitOpening(x, z)) continue;

      const wallOwner = pickWallOwner(x, z);
      const bucket = getBucket(wallOwner);
      const roll = seeded(x * 29.7 + z * 43.1 + 7);
      const isSouthCutaway = adjN && !adjS && !adjW && !adjE;

      if (isSouthCutaway) {
        const sh = roll > 0.82 ? 0.72 : 1.08 + roll * 0.34;
        pushBox(bucket.darkGeos, cx, sh * 0.5, cz, 1.0, sh, 1.0);
        if (roll > 0.85) {
          pushBox(bucket.crackGeos, cx, sh * 0.5, cz - 0.51, 0.06, sh * 0.55, 0.03, 0.22);
        }
      } else if (adjS && roll > 0.88) {
        pushBox(bucket.wallGeos, cx, 0.65, cz, 1.0, 1.3, 1.0);
        if (roll > 0.94) {
          pushBox(bucket.darkGeos, cx, 3.25, cz, 1.0, 0.68, 0.94);
        }
        pushBox(bucket.darkGeos, cx + 0.18, 0.18, cz + 0.72, 0.42, 0.34, 0.42, 0.18, 0.5);
      } else if (roll > 0.9) {
        pushBox(bucket.wallGeos, cx, 0.68, cz, 1.0, 1.36, 1.0);
      } else {
        const wh = 2.65 + roll * 1.45;
        pushBox(bucket.wallGeos, cx, wh * 0.5, cz, 1.0, wh, 1.0);
        if (adjS && roll > 0.64) {
          pushBox(bucket.crackGeos, cx, wh * 0.46, cz + 0.51, 0.07, wh * 0.5, 0.03, (roll - 0.7) * 0.55);
        }
      }
    }
  }

  const addMergedToParent = (
    parent: THREE.Object3D,
    geos: THREE.BufferGeometry[],
    mat: THREE.Material,
    shadows = true,
    applyWorldUvs = true
  ) => {
    if (geos.length === 0) return;
    const merged = mergeGeometries(geos);
    if (!merged) return;
    if (applyWorldUvs) applyBoxWorldUVs(merged, 2.75);
    const mesh = new THREE.Mesh(merged, mat);
    mesh.receiveShadow = true;
    mesh.castShadow = shadows;
    parent.add(mesh);
  };

  for (const [owner, bucket] of buckets.entries()) {
    const parent = owner.startsWith('gate:')
      ? gateGroups.get(owner.slice(5)) ?? roomGroups.room_spawn
      : roomGroups[owner as Dungeon1RoomId] ?? roomGroups.room_spawn;
    addMergedToParent(parent, bucket.floorGeos, stoneMat, false, true);
    addMergedToParent(parent, bucket.wallGeos, wallStoneMat, true, true);
    addMergedToParent(parent, bucket.darkGeos, darkStoneMat, true, true);
    addMergedToParent(parent, bucket.crackGeos, crackMat, false, false);
  }

  // 3. Special Blueprint Landmarks parented into their exact room groups
  const puddle = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 3.1).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({
      map: puddleTex,
      transparent: true,
      roughness: 0.14,
      metalness: 0.18,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  puddle.position.set(ox - 24.6, 0.032, oz + 27.6);
  roomGroups.room_spawn.add(puddle);

  const daisGeo = new THREE.CylinderGeometry(2.4, 2.7, 0.24, 18, 1, false, -Math.PI * 0.5, Math.PI);
  daisGeo.rotateY(Math.PI * 0.5);
  daisGeo.translate(ox - 33.4, 0.13, oz + 13.5);
  applyBoxWorldUVs(daisGeo, 2.75);
  const dais = new THREE.Mesh(daisGeo, darkStoneMat);
  dais.receiveShadow = true;
  dais.castShadow = true;
  roomGroups.room_foyer.add(dais);

  // C) South Exit Doorway in `room_spawn`
  const exitX = ox + DUNGEON_1_EXIT_LOCAL.x;
  const exitZ = oz + 30.35;
  for (const sx of [-1.75, 1.75]) {
    const jGeo = new THREE.BoxGeometry(0.68, 2.7, 0.72);
    jGeo.translate(exitX + sx, 1.35, exitZ);
    applyBoxWorldUVs(jGeo, 2.75);
    const jamb = new THREE.Mesh(jGeo, wallStoneMat);
    jamb.castShadow = jamb.receiveShadow = true;
    roomGroups.room_spawn.add(jamb);
  }
  const exitFallenDoor = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.0, 0.14), woodMat);
  exitFallenDoor.position.set(exitX - 0.9, 0.15, exitZ - 0.95);
  exitFallenDoor.rotation.set(1.42, 0.18, -0.15);
  const exitCrookedDoor = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.1, 0.14), woodMat);
  exitCrookedDoor.position.set(exitX + 1.05, 1.15, exitZ - 0.45);
  exitCrookedDoor.rotation.set(0.08, -0.75, 0.2);
  const exitGlow = new THREE.Mesh(
    new THREE.RingGeometry(1.15, 1.38, 28).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72, depthWrite: false })
  );
  exitGlow.position.set(exitX, 0.045, oz + DUNGEON_1_EXIT_LOCAL.z);
  const exitRing = new THREE.Mesh(
    new THREE.RingGeometry(0.68, 0.86, 20).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.62, depthWrite: false })
  );
  exitRing.position.set(exitX, 0.058, oz + DUNGEON_1_EXIT_LOCAL.z);
  roomGroups.room_spawn.add(exitFallenDoor, exitCrookedDoor, exitGlow, exitRing);

  // D) Progression Door Gates (Stone Archway + Hinged Double Oak/Iron Doors + Runic Lock + Fog Curtain)
  const doorGates: Dungeon1DoorRuntime[] = [];
  const mistMat = new THREE.MeshBasicMaterial({
    color: 0x05060a,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 1.0,
    depthWrite: true,
  });

  const buildDoorGate = (def: Dungeon1DoorDef): Dungeon1DoorRuntime => {
    const gateHost = gateGroups.get(def.id) ?? new THREE.Group();
    if (!gateGroups.has(def.id)) scene.add(gateHost);

    const frame = new THREE.Group();
    frame.position.set(ox + def.cx, 0, oz + def.cz);
    frame.rotation.y = def.orientation === 'x' ? 0 : -Math.PI / 2;

    const pHalf = def.span * 0.5 - 0.28;
    const pLGeo = new THREE.BoxGeometry(0.62, 3.25, 0.78);
    pLGeo.translate(-pHalf, 1.625, 0);
    applyBoxWorldUVs(pLGeo, 2.75);
    const pL = new THREE.Mesh(pLGeo, wallStoneMat);

    const pRGeo = new THREE.BoxGeometry(0.62, 3.15, 0.78);
    pRGeo.translate(pHalf, 1.575, 0);
    applyBoxWorldUVs(pRGeo, 2.75);
    const pR = new THREE.Mesh(pRGeo, wallStoneMat);

    const lintelGeo = new THREE.BoxGeometry(def.span + 0.3, 0.58, 0.84);
    lintelGeo.translate(0, 3.42, 0);
    applyBoxWorldUVs(lintelGeo, 2.75);
    const lintel = new THREE.Mesh(lintelGeo, darkStoneMat);
    pL.castShadow = pR.castShadow = lintel.castShadow = true;
    pL.receiveShadow = pR.receiveShadow = lintel.receiveShadow = true;
    frame.add(pL, pR, lintel);

    const innerSpan = Math.max(2.6, def.span - 1.15);
    const leafW = innerSpan * 0.5 - 0.03;
    const buildLeaf = (isRight: boolean): THREE.Group => {
      const pivot = new THREE.Group();
      pivot.position.set(isRight ? innerSpan * 0.5 : -innerSpan * 0.5, 0, 0);
      const dir = isRight ? -1 : 1;

      const plank = new THREE.Mesh(new THREE.BoxGeometry(leafW, 2.95, 0.18), gateWoodMat);
      plank.position.set(dir * leafW * 0.5, 1.48, 0);
      plank.castShadow = plank.receiveShadow = true;
      pivot.add(plank);

      for (const sy of [0.55, 1.48, 2.42]) {
        const strap = new THREE.Mesh(new THREE.BoxGeometry(leafW * 0.94, 0.12, 0.22), ironMat);
        strap.position.set(dir * leafW * 0.5, sy, 0);
        strap.castShadow = true;
        pivot.add(strap);
      }

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 6, 12), ironMat);
      ring.position.set(dir * (leafW - 0.22), 1.3, 0.13);
      pivot.add(ring);

      return pivot;
    };

    const leftLeaf = buildLeaf(false);
    const rightLeaf = buildLeaf(true);
    frame.add(leftLeaf, rightLeaf);

    const lockGroup = new THREE.Group();
    lockGroup.position.set(0, 1.48, 0.14);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(innerSpan * 0.72, 0.15, 0.14), ironMat);
    bar.castShadow = true;
    const lockMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 1.65,
      roughness: 0.25,
      metalness: 0.4,
    });
    const sigil = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), lockMat);
    sigil.scale.set(1, 1.25, 0.55);
    sigil.position.set(0, 0, 0.06);
    lockGroup.add(bar, sigil);
    frame.add(lockGroup);

    const mistCurtain = new THREE.Mesh(new THREE.PlaneGeometry(def.span + 0.4, 3.65), mistMat.clone());
    mistCurtain.position.set(0, 1.82, -0.22);
    frame.add(mistCurtain);

    gateHost.add(frame);
    return {
      def,
      group: gateHost,
      leftLeaf,
      rightLeaf,
      lockGroup,
      lockMat,
      mistCurtain,
      isOpen: false,
      openProgress: 0,
    };
  };

  for (const d of DUNGEON_1_DOORS) {
    doorGates.push(buildDoorGate(d));
  }

  // E) Interior Pillars, Circular Basin & Fallen Stone Rubble parented to their owning rooms
  for (let i = 0; i < DUNGEON_1_OBSTACLES.length; i++) {
    const ob = DUNGEON_1_OBSTACLES[i];
    const roomId = getDungeon1RoomAtLocal(ob.x, ob.z);
    const targetGroup = roomGroups[roomId];
    const px = ox + ob.x;
    const pz = oz + ob.z;

    if (ob.kind === 'pillar') {
      const baseGeo = new THREE.BoxGeometry(1.45, 0.4, 1.45);
      baseGeo.translate(px, 0.2, pz);
      applyBoxWorldUVs(baseGeo, 2.75);
      const base = new THREE.Mesh(baseGeo, darkStoneMat);

      const colH = 2.6 + (i % 2) * 0.8;
      const shaftGeo = new THREE.BoxGeometry(1.0, colH, 1.0);
      shaftGeo.translate(px, 0.4 + colH * 0.5, pz);
      applyBoxWorldUVs(shaftGeo, 2.75);
      const shaft = new THREE.Mesh(shaftGeo, wallStoneMat);

      const mossGeo = new THREE.BoxGeometry(0.95, 0.14, 0.95);
      mossGeo.translate(px, 0.4 + colH + 0.07, pz);
      applyBoxWorldUVs(mossGeo, 2.5);
      const moss = new THREE.Mesh(mossGeo, mossMat);

      base.receiveShadow = shaft.castShadow = shaft.receiveShadow = true;
      targetGroup.add(base, shaft, moss);
    } else if (ob.kind === 'round_pillar') {
      const h = 2.5 + (i % 3) * 0.45;
      const colGeo = new THREE.CylinderGeometry(0.42, 0.48, h, 12);
      colGeo.translate(px, h * 0.5, pz);
      applyBoxWorldUVs(colGeo, 2.75);
      const col = new THREE.Mesh(colGeo, wallStoneMat);

      const capGeo = new THREE.CylinderGeometry(0.56, 0.44, 0.28, 12);
      capGeo.translate(px, h + 0.14, pz);
      applyBoxWorldUVs(capGeo, 2.75);
      const cap = new THREE.Mesh(capGeo, darkStoneMat);

      col.castShadow = col.receiveShadow = cap.castShadow = cap.receiveShadow = true;
      targetGroup.add(col, cap);
    } else if (ob.kind === 'basin') {
      const rimGeo = new THREE.CylinderGeometry(1.5, 1.62, 0.65, 18, 1, true);
      rimGeo.translate(px, 0.325, pz);
      applyBoxWorldUVs(rimGeo, 2.75);
      const rim = new THREE.Mesh(rimGeo, wallStoneMat);

      const inner = new THREE.Mesh(
        new THREE.CircleGeometry(1.42, 18).rotateX(-Math.PI / 2),
        new THREE.MeshStandardMaterial({ map: basinWaterTex, roughness: 0.16, metalness: 0.22 })
      );
      inner.position.set(px, 0.36, pz);

      const coreGeo = new THREE.CylinderGeometry(0.32, 0.44, 1.15, 10);
      coreGeo.translate(px, 0.58, pz);
      applyBoxWorldUVs(coreGeo, 2.75);
      const core = new THREE.Mesh(coreGeo, darkStoneMat);

      rim.castShadow = rim.receiveShadow = core.castShadow = core.receiveShadow = true;
      targetGroup.add(rim, inner, core);
    } else {
      const rbGeo = new THREE.DodecahedronGeometry(ob.r * 0.85, 0);
      rbGeo.scale(1.15, 0.68, 0.95);
      rbGeo.rotateX(i * 0.3);
      rbGeo.rotateY(i * 1.4);
      rbGeo.rotateZ(0.2);
      applyBoxWorldUVs(rbGeo, 2.2);
      const rb = new THREE.Mesh(rbGeo, darkStoneMat);
      rb.position.set(px, ob.r * 0.42, pz);
      rb.castShadow = rb.receiveShadow = true;
      targetGroup.add(rb);
    }
  }

  // F) Cobwebs in Room Corners & Ruined Breaches (parented per room)
  const cobwebSpecs: Array<[number, number, number, number, number]> = [
    [-33.2, 2.55, 20.6, 0.0, 1.4],
    [-22.8, 2.55, 20.6, Math.PI * 0.5, 1.3],
    [-42.2, 2.45, 19.6, 0.0, 1.3],
    [-34.2, 2.65, -4.3, 0.0, 1.5],
    [-23.8, 2.65, -4.3, Math.PI * 0.5, 1.4],
    [-18.3, 2.55, 7.6, 0.0, 1.25],
    [-5.2, 2.8, 4.6, 0.0, 1.6],
    [11.2, 2.8, 4.6, Math.PI * 0.5, 1.6],
    [24.8, 2.6, 7.6, 0.0, 1.4],
    [34.2, 2.6, 7.6, Math.PI * 0.5, 1.4],
    [-2.2, 2.75, -6.3, 0.0, 1.35],
    [12.8, 2.65, -7.3, 0.0, 1.3],
    [-12.2, 2.55, -22.3, 0.0, 1.45],
    [-1.2, 2.85, -35.2, 0.0, 1.65],
    [12.2, 2.85, -35.2, Math.PI * 0.5, 1.65],
    [17.8, 2.65, -17.2, 0.0, 1.35],
    [24.8, 2.65, -7.3, 0.0, 1.35],
    [35.8, 2.9, -12.2, 0.0, 1.7],
    [49.8, 2.9, -12.2, Math.PI * 0.5, 1.7],
    [59.6, 2.65, -9.2, Math.PI * 0.5, 1.4],
  ];
  const webQuad = new THREE.PlaneGeometry(1, 1);
  for (const [wx, wy, wz, ry, sc] of cobwebSpecs) {
    const web = new THREE.Mesh(webQuad, webMat);
    web.scale.setScalar(sc);
    web.position.set(ox + wx, wy, oz + wz);
    web.rotation.set(-0.18, ry, 0);
    roomGroups[getDungeon1RoomAtLocal(wx, wz)].add(web);
  }

  // G) Torches Across the Dungeon (parented per room & tagged with roomId for fog-gated dynamic light)
  const torchPlacements: Array<{
    lx: number;
    ly: number;
    lz: number;
    state: 'lit' | 'unlit' | 'fallen_unlit' | 'fallen_ember';
    rx?: number;
    ry?: number;
    rz?: number;
  }> = [
    // Spawn & Foyer
    { lx: -32.8, ly: 1.65, lz: 20.6, state: 'lit', rx: 0.25 },
    { lx: -23.2, ly: 1.65, lz: 20.6, state: 'unlit', rx: 0.25 },
    { lx: -39.2, ly: 0.12, lz: 26.5, state: 'fallen_unlit', rx: 1.48, ry: 0.8, rz: 0.2 },
    { lx: -16.0, ly: 1.65, lz: 20.6, state: 'lit', rx: 0.25 },
    { lx: -32.5, ly: 1.7, lz: 9.6, state: 'lit', rx: 0.24 },
    { lx: -29.0, ly: 0.12, lz: 2.2, state: 'fallen_ember', rx: 1.46, ry: -0.6, rz: 0.3 },
    { lx: -24.2, ly: 1.7, lz: -4.2, state: 'unlit', rx: 0.24 },
    // Transition & Grand Central Hall
    { lx: -14.0, ly: 1.65, lz: 7.6, state: 'lit', rx: 0.24 },
    { lx: -3.2, ly: 1.75, lz: 4.6, state: 'lit', rx: 0.24 },
    { lx: 8.8, ly: 1.75, lz: 4.6, state: 'unlit', rx: 0.24 },
    { lx: 3.0, ly: 0.12, lz: 15.8, state: 'fallen_ember', rx: 1.45, ry: 1.1, rz: -0.2 },
    { lx: 18.2, ly: 1.65, lz: 8.6, state: 'unlit', rx: 0.24 },
    { lx: 29.5, ly: 1.65, lz: 7.6, state: 'lit', rx: 0.24 },
    // Crossroads, Basin & Northern Loop
    { lx: -1.6, ly: 1.7, lz: -6.4, state: 'lit', rx: 0.24 },
    { lx: 17.0, ly: 1.7, lz: -7.4, state: 'lit', rx: 0.24 },
    { lx: 14.2, ly: 0.12, lz: -1.8, state: 'fallen_unlit', rx: 1.48, ry: 2.1, rz: 0.1 },
    { lx: -9.5, ly: 1.65, lz: -22.2, state: 'unlit', rx: 0.24 },
    { lx: 1.5, ly: 1.75, lz: -35.2, state: 'lit', rx: 0.24 },
    { lx: 10.2, ly: 1.75, lz: -35.2, state: 'lit', rx: 0.24 },
    { lx: 6.0, ly: 0.12, lz: -29.2, state: 'fallen_unlit', rx: 1.49, ry: -1.2, rz: 0.15 },
    { lx: 22.8, ly: 1.65, lz: -17.2, state: 'unlit', rx: 0.24 },
    { lx: 28.0, ly: 1.65, lz: -7.2, state: 'lit', rx: 0.24 },
    // Sala do Boss & Vault
    { lx: 39.5, ly: 1.8, lz: -12.2, state: 'lit', rx: 0.24 },
    { lx: 47.5, ly: 1.8, lz: -12.2, state: 'lit', rx: 0.24 },
    { lx: 42.2, ly: 0.12, lz: 0.6, state: 'fallen_ember', rx: 1.46, ry: 0.3, rz: -0.25 },
    { lx: 48.0, ly: 0.12, lz: -1.2, state: 'fallen_unlit', rx: 1.48, ry: 2.6, rz: 0.15 },
    { lx: 56.5, ly: 1.65, lz: -9.2, state: 'lit', rx: 0.24 },
  ];

  for (const tp of torchPlacements) {
    const roomId = getDungeon1RoomAtLocal(tp.lx, tp.lz);
    const wx = ox + tp.lx;
    const wy = tp.ly;
    const wz = oz + tp.lz;
    const rawSpots: Array<{ x: number; y: number; z: number; color: number }> = [];
    const torch = buildTorchAssembly(
      tp.state,
      woodMat,
      ironMat,
      flameMat,
      emberMat,
      animatedFlames,
      rawSpots,
      wx,
      wy,
      wz
    );
    for (const sp of rawSpots) {
      torchSpots.push({ ...sp, roomId });
    }
    torch.position.set(wx, wy, wz);
    torch.rotation.set(tp.rx ?? 0, tp.ry ?? 0, tp.rz ?? 0);
    roomGroups[roomId].add(torch);
  }

  return { animatedFlames, torchSpots, exitRing, roomGroups, roomShrouds, doorGates };
}
