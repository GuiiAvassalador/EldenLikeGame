import * as THREE from 'three';
import { Rarity } from './types';
import {
  BRIDGES,
  WorldSample,
  distToSegment,
  groundHeightAt,
  sampleWorldGeo,
} from './worldMap';
import { JUDGE_SEAT_CENTER, JUDGE_SEAT_TOP_Y } from './rules';

export const SOUTHEAST_DESERT_NAME = 'Deserto do Sudeste';
export const SOUTHEAST_DESERT_RARITY: Rarity = 'epic';

export interface DesertChestSpec {
  id: string;
  label: string;
  x: number;
  z: number;
  yaw: number;
}

/**
 * Curated Epic (Purple) treasure chests positioned at scenic desert landmarks
 * (northern stratified mesa overlook, central fossil dunes, southeastern red spire).
 */
export const SOUTHEAST_DESERT_CHESTS: readonly DesertChestSpec[] = [
  {
    id: 'desert_chest_north_mesa',
    label: 'Baú Épico das Mesas do Norte',
    x: 124,
    z: 104,
    yaw: 2.55,
  },
  {
    id: 'desert_chest_fossil_basin',
    label: 'Baú Épico das Dunas Fósseis',
    x: 84,
    z: 136,
    yaw: 0.72,
  },
  {
    id: 'desert_chest_south_spire',
    label: 'Baú Épico da Agulha Rubra',
    x: 132,
    z: 170,
    yaw: -2.18,
  },
];

export interface DesertMesaPlacement {
  x: number;
  z: number;
  radiusX: number;
  radiusZ: number;
  height: number;
  yaw: number;
  kind: 'mesa' | 'peak' | 'ridge_cluster';
  seed: number;
  colliderRadius: number;
}

export interface DesertPillarPlacement {
  x: number;
  z: number;
  radius: number;
  height: number;
  yaw: number;
  tiltX: number;
  tiltZ: number;
  kind: 'tall_broken' | 'stump' | 'tilted';
  hasFallenBlocks: boolean;
  seed: number;
  colliderRadius: number;
}

export interface DesertColonnadePlacement {
  x: number;
  z: number;
  yaw: number;
  columnCount: number;
  spacing: number;
  columnHeight: number;
  hasStairs: boolean;
  seed: number;
}

export interface DesertObeliskPlacement {
  x: number;
  z: number;
  baseWidth: number;
  height: number;
  yaw: number;
  tiltX: number;
  tiltZ: number;
  colliderRadius: number;
}

export interface DesertRockPlacement {
  x: number;
  z: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  yaw: number;
  pitch: number;
  variant: 0 | 1 | 2;
  color: number;
  colliderRadius: number;
}

export interface DesertScrubPlacement {
  x: number;
  z: number;
  scale: number;
  yaw: number;
  color: number;
}

export interface DesertCactusPlacement {
  x: number;
  z: number;
  scale: number;
  yaw: number;
  armCount: 1 | 2;
  seed: number;
  colliderRadius: number;
}

export interface DesertFossilPlacement {
  x: number;
  z: number;
  yaw: number;
  scale: number;
  kind: 'ribcage' | 'skull';
  colliderRadius: number;
}

export interface DesertCollider {
  x: number;
  z: number;
  r: number;
}

export interface SoutheastDesertLayout {
  mesas: DesertMesaPlacement[];
  pillars: DesertPillarPlacement[];
  colonnades: DesertColonnadePlacement[];
  obelisks: DesertObeliskPlacement[];
  rocks: DesertRockPlacement[];
  scrubs: DesertScrubPlacement[];
  cacti: DesertCactusPlacement[];
  fossils: DesertFossilPlacement[];
  colliders: DesertCollider[];
}

function seeded(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * Computes how much a world point lies inside the Southeast Desert's chest pads
 * so dunes gently level under the 3 Epic chests without abrupt steps.
 */
export function getDesertChestFlattenWeight(x: number, z: number): number {
  let maxW = 0;
  for (let i = 0; i < SOUTHEAST_DESERT_CHESTS.length; i++) {
    const ch = SOUTHEAST_DESERT_CHESTS[i];
    const d = Math.hypot(x - ch.x, z - ch.z);
    if (d < 6.5) {
      const t = 1 - Math.max(0, (d - 2.6) / 3.9);
      const smooth = t * t * (3 - 2 * t);
      if (smooth > maxW) maxW = smooth;
    }
  }
  return maxW;
}

function isNearDesertBridge(x: number, z: number, pad = 11): boolean {
  for (let i = 0; i < BRIDGES.length; i++) {
    const br = BRIDGES[i];
    if (br.id !== 'br_arch_se' && br.id !== 'br_atoll') continue;
    const seg = distToSegment(x, z, br.x1, br.z1, br.x2, br.z2);
    if (seg.dist < br.width * 0.65 + pad) return true;
    if (Math.hypot(x - br.x1, z - br.z1) < pad + 4) return true;
    if (Math.hypot(x - br.x2, z - br.z2) < pad + 4) return true;
  }
  return false;
}

function isNearDesertChest(x: number, z: number, pad: number): boolean {
  for (let i = 0; i < SOUTHEAST_DESERT_CHESTS.length; i++) {
    const ch = SOUTHEAST_DESERT_CHESTS[i];
    if (Math.hypot(x - ch.x, z - ch.z) < pad) return true;
  }
  return false;
}

function isNearJudgeSeat(x: number, z: number, pad: number): boolean {
  return Math.hypot(x - JUDGE_SEAT_CENTER.x, z - JUDGE_SEAT_CENTER.z) < pad;
}

let cachedDesertLayout: SoutheastDesertLayout | null = null;

/**
 * Generates deterministic, well-spaced placements for the Southeast Desert:
 * - Monumental burnt-terracotta sandstone mountain massifs framing perimeter & valley dividers
 * - Semi-buried ancient pillars, 4 ruined colonnades/terraces with lintels & cracked stairs, and 2 towering obelisks
 * - 4 widely spaced giant animal fossils half-buried in dunes
 * - Moderate stylized 3D cacti, sparse weathered rock clusters, and dry scrub tufts
 * Keeps open combat sightlines and never blocks the 45-degree camera over paths or chests.
 */
export function getSoutheastDesertLayout(
  sampleGeo: (x: number, z: number) => WorldSample = sampleWorldGeo
): SoutheastDesertLayout {
  if (cachedDesertLayout) return cachedDesertLayout;

  const mesas: DesertMesaPlacement[] = [];
  const pillars: DesertPillarPlacement[] = [];
  const colonnades: DesertColonnadePlacement[] = [];
  const obelisks: DesertObeliskPlacement[] = [];
  const rocks: DesertRockPlacement[] = [];
  const scrubs: DesertScrubPlacement[] = [];
  const cacti: DesertCactusPlacement[] = [];
  const fossils: DesertFossilPlacement[] = [];
  const colliders: DesertCollider[] = [];

  const overlapsCollider = (x: number, z: number, radius: number, extraPad = 0): boolean => {
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (Math.hypot(x - c.x, z - c.z) < c.r + radius + extraPad) return true;
    }
    return false;
  };

  // 1. Register Epic chest base colliders first so props never overlap chests
  for (let i = 0; i < SOUTHEAST_DESERT_CHESTS.length; i++) {
    const ch = SOUTHEAST_DESERT_CHESTS[i];
    colliders.push({ x: ch.x, z: ch.z, r: 0.95 });
  }
  // Reserve solid boulder collider for O Juiz's sandstone seat in the open clearing beside the northern mesa chest
  colliders.push({ x: JUDGE_SEAT_CENTER.x, z: JUDGE_SEAT_CENTER.z, r: 1.48 });

  // 2. Monumental Sandstone Mountain Massifs, Stepped Broken Mesas & Angular Peaks
  // Massive dramatic silhouettes line North, East & West edges + 3 natural valley dividers inside.
  // Immediate south side of walkable paths stays low/open so the 45° south-facing camera never occludes players.
  const rawMesas: Array<Omit<DesertMesaPlacement, 'colliderRadius'>> = [
    // Northern towering sandstone skyline wall (hero backdrop vista)
    { x: 76, z: 80, radiusX: 11.5, radiusZ: 8.4, height: 18.2, yaw: 0.28, kind: 'ridge_cluster', seed: 11 },
    { x: 103, z: 78, radiusX: 9.2, radiusZ: 7.2, height: 15.6, yaw: -0.42, kind: 'peak', seed: 23 },
    { x: 132, z: 78, radiusX: 13.4, radiusZ: 9.4, height: 21.4, yaw: 0.14, kind: 'mesa', seed: 37 },
    { x: 154, z: 92, radiusX: 10.8, radiusZ: 8.6, height: 17.8, yaw: -0.52, kind: 'ridge_cluster', seed: 41 },
    // Eastern escarpments & angular crags
    { x: 162, z: 120, radiusX: 10.4, radiusZ: 8.4, height: 16.5, yaw: 0.85, kind: 'mesa', seed: 53 },
    { x: 159, z: 150, radiusX: 11.8, radiusZ: 8.8, height: 18.4, yaw: -0.26, kind: 'ridge_cluster', seed: 67 },
    { x: 154, z: 182, radiusX: 9.6, radiusZ: 7.6, height: 12.6, yaw: 0.44, kind: 'peak', seed: 71 },
    // Western flank outcrops (leaving br_arch_se at 49,99 wide open)
    { x: 40, z: 126, radiusX: 9.8, radiusZ: 7.6, height: 14.8, yaw: 0.62, kind: 'mesa', seed: 83 },
    { x: 48, z: 158, radiusX: 8.2, radiusZ: 6.8, height: 12.4, yaw: -0.75, kind: 'peak', seed: 97 },
    { x: 45, z: 188, radiusX: 8.6, radiusZ: 6.8, height: 8.4, yaw: 0.18, kind: 'mesa', seed: 109 },
    // Low southern coastal outcrops (kept compact so the 45° camera stays clear)
    { x: 84, z: 205, radiusX: 7.2, radiusZ: 5.2, height: 5.4, yaw: -0.22, kind: 'peak', seed: 127 },
    { x: 138, z: 200, radiusX: 6.6, radiusZ: 5.0, height: 5.2, yaw: 0.35, kind: 'peak', seed: 139 },
    // Interior valley-divider rock formations (shaping winding dune paths & open combat arenas)
    { x: 102, z: 118, radiusX: 7.8, radiusZ: 6.4, height: 12.2, yaw: -0.34, kind: 'ridge_cluster', seed: 151 },
    { x: 126, z: 148, radiusX: 8.4, radiusZ: 6.8, height: 11.4, yaw: 0.48, kind: 'mesa', seed: 163 },
    { x: 64, z: 142, radiusX: 5.8, radiusZ: 4.8, height: 7.8, yaw: -0.64, kind: 'peak', seed: 179 },
  ];

  for (let i = 0; i < rawMesas.length; i++) {
    const m = rawMesas[i];
    const geo = sampleGeo(m.x, m.z);
    if (!geo.isLand || geo.region !== 'desert_ruins' || geo.landValue < 0.42) continue;
    if (isNearDesertBridge(m.x, m.z, 10.0) || isNearDesertChest(m.x, m.z, 9.6)) continue;
    const colR = Math.max(m.radiusX, m.radiusZ) * 0.72;
    if (overlapsCollider(m.x, m.z, colR, 1.8)) continue;
    mesas.push({ ...m, colliderRadius: colR });
    colliders.push({ x: m.x, z: m.z, r: colR });
  }

  // 2b. Monumental Weathered Sandstone Obelisks (high-ground skyline landmarks)
  const rawObelisks: Array<DesertObeliskPlacement> = [
    { x: 92, z: 88, baseWidth: 2.35, height: 15.8, yaw: 0.32, tiltX: 0.04, tiltZ: -0.05, colliderRadius: 1.55 },
    { x: 144, z: 108, baseWidth: 2.1, height: 13.6, yaw: -0.45, tiltX: -0.03, tiltZ: 0.06, colliderRadius: 1.4 },
  ];
  for (let i = 0; i < rawObelisks.length; i++) {
    const ob = rawObelisks[i];
    const geo = sampleGeo(ob.x, ob.z);
    if (!geo.isLand || geo.region !== 'desert_ruins' || geo.landValue < 0.48) continue;
    if (isNearDesertBridge(ob.x, ob.z, 9) || isNearDesertChest(ob.x, ob.z, 7.5)) continue;
    if (overlapsCollider(ob.x, ob.z, ob.colliderRadius, 2.2)) continue;
    obelisks.push(ob);
    colliders.push({ x: ob.x, z: ob.z, r: ob.colliderRadius });
  }

  // 2c. Four Semi-Buried Ancient Ruined Colonnades / Terraces (lintels, cracked stairs & fallen blocks)
  // Positioned along dune slopes/valleys and gently framing Epic chest vistas without blocking access.
  const rawColonnades: DesertColonnadePlacement[] = [
    // Backdrop colonnade framing Northern Epic Chest (124, 104)
    { x: 124, z: 95.5, yaw: 0.08, columnCount: 4, spacing: 3.15, columnHeight: 5.2, hasStairs: true, seed: 211 },
    // Partially buried temple wing west of central fossil basin chest (84, 136)
    { x: 75.5, z: 134, yaw: 1.18, columnCount: 4, spacing: 3.05, columnHeight: 4.8, hasStairs: true, seed: 227 },
    // Eroded gallery overlooking Southeastern Epic Chest (132, 170)
    { x: 137.5, z: 162.5, yaw: -0.62, columnCount: 4, spacing: 3.1, columnHeight: 4.9, hasStairs: false, seed: 241 },
    // Sunken colonnade arch along central dune valley trail
    { x: 105, z: 162, yaw: 0.42, columnCount: 3, spacing: 3.3, columnHeight: 5.4, hasStairs: true, seed: 257 },
  ];

  for (let i = 0; i < rawColonnades.length; i++) {
    const colDef = rawColonnades[i];
    const geo = sampleGeo(colDef.x, colDef.z);
    if (!geo.isLand || geo.region !== 'desert_ruins' || geo.landValue < 0.5) continue;
    if (isNearDesertBridge(colDef.x, colDef.z, 10.5)) continue;
    const halfSpan = ((colDef.columnCount - 1) * colDef.spacing) * 0.5;
    const cosY = Math.cos(colDef.yaw);
    const sinY = Math.sin(colDef.yaw);

    let blocked = false;
    const colPositions: Array<[number, number]> = [];
    for (let c = 0; c < colDef.columnCount; c++) {
      const localX = -halfSpan + c * colDef.spacing;
      const wx = colDef.x + localX * cosY;
      const wz = colDef.z - localX * sinY;
      if (isNearDesertChest(wx, wz, 4.4) || overlapsCollider(wx, wz, 0.92, 0.6)) {
        blocked = true;
        break;
      }
      colPositions.push([wx, wz]);
    }
    if (blocked) continue;
    colonnades.push(colDef);
    for (let c = 0; c < colPositions.length; c++) {
      colliders.push({ x: colPositions[c][0], z: colPositions[c][1], r: 0.78 });
    }
  }

  // 2d. Clusters of Semi-Buried Ancient Carved Pillars (tall broken, dune-crest stumps, tilted + fallen rubble)
  const rawPillars: Array<Omit<DesertPillarPlacement, 'colliderRadius'>> = [
    // Entryway ruin marker near br_arch_se landing
    { x: 60, z: 102, radius: 0.72, height: 4.8, yaw: 0.5, tiltX: 0.04, tiltZ: -0.06, kind: 'tall_broken', hasFallenBlocks: true, seed: 301 },
    { x: 64.5, z: 105.5, radius: 0.66, height: 2.3, yaw: 1.4, tiltX: 0.14, tiltZ: 0.08, kind: 'stump', hasFallenBlocks: false, seed: 307 },
    // Northern dune ridge ancient avenue
    { x: 86, z: 102, radius: 0.78, height: 5.8, yaw: 0.9, tiltX: -0.05, tiltZ: 0.04, kind: 'tall_broken', hasFallenBlocks: true, seed: 311 },
    { x: 93, z: 106, radius: 0.68, height: 2.6, yaw: 2.1, tiltX: 0.08, tiltZ: -0.1, kind: 'stump', hasFallenBlocks: true, seed: 317 },
    { x: 112, z: 96, radius: 0.74, height: 5.1, yaw: -0.8, tiltX: 0.22, tiltZ: 0.12, kind: 'tilted', hasFallenBlocks: true, seed: 323 },
    // Central ridge sentinel stumps & leaning pillars
    { x: 92, z: 129, radius: 0.72, height: 4.4, yaw: 0.3, tiltX: 0.06, tiltZ: 0.09, kind: 'tall_broken', hasFallenBlocks: false, seed: 331 },
    { x: 97, z: 134, radius: 0.68, height: 2.2, yaw: 1.7, tiltX: -0.18, tiltZ: 0.07, kind: 'stump', hasFallenBlocks: true, seed: 337 },
    { x: 115, z: 132, radius: 0.76, height: 5.9, yaw: 2.6, tiltX: -0.04, tiltZ: -0.06, kind: 'tall_broken', hasFallenBlocks: true, seed: 343 },
    { x: 119, z: 127, radius: 0.64, height: 2.5, yaw: 0.2, tiltX: 0.26, tiltZ: -0.14, kind: 'tilted', hasFallenBlocks: false, seed: 349 },
    // Eastern sand-buried sanctuary columns
    { x: 146, z: 138, radius: 0.78, height: 6.2, yaw: -0.5, tiltX: 0.05, tiltZ: 0.03, kind: 'tall_broken', hasFallenBlocks: true, seed: 353 },
    { x: 142, z: 144, radius: 0.66, height: 2.4, yaw: 1.1, tiltX: 0.12, tiltZ: -0.12, kind: 'stump', hasFallenBlocks: true, seed: 359 },
    // Southern valley ruins leading toward br_atoll
    { x: 82, z: 158, radius: 0.74, height: 5.0, yaw: 0.7, tiltX: -0.06, tiltZ: 0.05, kind: 'tall_broken', hasFallenBlocks: true, seed: 367 },
    { x: 87, z: 162, radius: 0.65, height: 2.1, yaw: 2.4, tiltX: 0.15, tiltZ: 0.18, kind: 'tilted', hasFallenBlocks: false, seed: 373 },
    { x: 117, z: 179, radius: 0.72, height: 4.5, yaw: -1.1, tiltX: 0.04, tiltZ: -0.08, kind: 'tall_broken', hasFallenBlocks: true, seed: 379 },
    { x: 109, z: 185, radius: 0.66, height: 2.3, yaw: 0.4, tiltX: -0.1, tiltZ: 0.06, kind: 'stump', hasFallenBlocks: true, seed: 389 },
  ];

  for (let i = 0; i < rawPillars.length; i++) {
    const p = rawPillars[i];
    const geo = sampleGeo(p.x, p.z);
    if (!geo.isLand || geo.region !== 'desert_ruins' || geo.landValue < 0.49) continue;
    if (isNearDesertBridge(p.x, p.z, 8.2) || isNearDesertChest(p.x, p.z, 4.8)) continue;
    const colR = p.radius * 1.12;
    if (overlapsCollider(p.x, p.z, colR, 1.4)) continue;
    pillars.push({ ...p, colliderRadius: colR });
    colliders.push({ x: p.x, z: p.z, r: colR });
  }

  // 3. Four Widely Spaced Giant Sun-Bleached Animal Fossils (2 giant ribcage arches, 2 horned ancient skulls)
  const rawFossils: Array<Omit<DesertFossilPlacement, 'colliderRadius'>> = [
    { x: 76, z: 120, yaw: 0.42, scale: 1.12, kind: 'ribcage' },
    { x: 136, z: 126, yaw: -0.68, scale: 1.05, kind: 'skull' },
    { x: 96, z: 176, yaw: 2.35, scale: 1.18, kind: 'ribcage' },
    { x: 71, z: 170, yaw: 1.05, scale: 0.96, kind: 'skull' },
  ];

  for (let i = 0; i < rawFossils.length; i++) {
    const f = rawFossils[i];
    const geo = sampleGeo(f.x, f.z);
    if (!geo.isLand || geo.region !== 'desert_ruins' || geo.landValue < 0.52) continue;
    if (isNearDesertBridge(f.x, f.z, 10) || isNearDesertChest(f.x, f.z, 6.8)) continue;
    const colR = f.kind === 'skull' ? 2.15 * f.scale : 1.75 * f.scale;
    if (overlapsCollider(f.x, f.z, colR, 2.4)) continue;
    fossils.push({ ...f, colliderRadius: colR });
    colliders.push({ x: f.x, z: f.z, r: colR });
  }

  // 4. Stylized 3D Cacti — moderate count (~24), cleanly spaced across the open dunes
  for (let i = 0; i < 420 && cacti.length < 24; i++) {
    const cx = 42 + seeded(i * 17 + 701) * 124;
    const cz = 80 + seeded(i * 19 + 702) * 124;
    const geo = sampleGeo(cx, cz);
    if (!geo.isLand || geo.region !== 'desert_ruins' || geo.landValue < 0.54) continue;
    if (geo.roadFactor > 0.32) continue;
    if (isNearDesertBridge(cx, cz, 8.5) || isNearDesertChest(cx, cz, 5.5) || isNearJudgeSeat(cx, cz, 6.2)) continue;
    if (overlapsCollider(cx, cz, 1.4, 3.8)) continue;
    let tooCloseToCactus = false;
    for (let j = 0; j < cacti.length; j++) {
      if (Math.hypot(cx - cacti[j].x, cz - cacti[j].z) < 9.5) {
        tooCloseToCactus = true;
        break;
      }
    }
    if (tooCloseToCactus) continue;

    const scale = 0.86 + seeded(i * 23 + 709) * 0.42;
    const colR = 0.56 * scale;
    cacti.push({
      x: cx,
      z: cz,
      scale,
      yaw: seeded(i * 29 + 713) * Math.PI * 2,
      armCount: seeded(i * 31 + 719) > 0.34 ? 2 : 1,
      seed: i + 1,
      colliderRadius: colR,
    });
    colliders.push({ x: cx, z: cz, r: colR });
  }

  // 5. Sparse Weathered Desert Rock Clusters (warm matte ochre-light & soft-terracotta tint multipliers)
  const rockPalette = [0xf2e4d2, 0xead4be, 0xdfc1a5, 0xf6ecdc, 0xe3c3a4];
  for (let i = 0; i < 520 && rocks.length < 44; i++) {
    const rx = 38 + seeded(i * 13 + 901) * 130;
    const rz = 76 + seeded(i * 17 + 902) * 132;
    const geo = sampleGeo(rx, rz);
    if (!geo.isLand || geo.region !== 'desert_ruins' || geo.landValue < 0.49) continue;
    if (geo.roadFactor > 0.38) continue;
    if (isNearDesertBridge(rx, rz, 7.2) || isNearDesertChest(rx, rz, 4.4) || isNearJudgeSeat(rx, rz, 5.8)) continue;

    const mainScale = 0.58 + seeded(i * 29 + 911) * 0.78;
    const colR = mainScale > 0.92 ? 0.68 * mainScale : 0;
    if (overlapsCollider(rx, rz, Math.max(0.75, colR), 1.9)) continue;

    const color = rockPalette[Math.floor(seeded(i * 37 + 917) * rockPalette.length)];
    const variant = (i % 3) as 0 | 1 | 2;
    rocks.push({
      x: rx,
      z: rz,
      scaleX: mainScale * (0.95 + seeded(i * 41 + 919) * 0.52),
      scaleY: mainScale * (0.48 + seeded(i * 43 + 921) * 0.36),
      scaleZ: mainScale * (0.85 + seeded(i * 47 + 923) * 0.45),
      yaw: seeded(i * 53 + 925) * Math.PI * 2,
      pitch: (seeded(i * 59 + 927) - 0.5) * 0.24,
      variant,
      color,
      colliderRadius: colR,
    });
    if (colR > 0) {
      colliders.push({ x: rx, z: rz, r: colR });
    }

    // Companion smaller stone nested beside larger rock (cluster feel)
    if (mainScale > 0.85 && rocks.length < 44) {
      const ang = seeded(i * 61 + 929) * Math.PI * 2;
      const dist = mainScale * 0.95 + 0.42;
      const sx = rx + Math.cos(ang) * dist;
      const sz = rz + Math.sin(ang) * dist;
      const sGeo = sampleGeo(sx, sz);
      if (sGeo.isLand && sGeo.region === 'desert_ruins' && sGeo.landValue >= 0.48) {
        const subScale = mainScale * (0.44 + seeded(i * 67 + 931) * 0.24);
        rocks.push({
          x: sx,
          z: sz,
          scaleX: subScale * 1.15,
          scaleY: subScale * 0.52,
          scaleZ: subScale * 0.95,
          yaw: seeded(i * 71 + 933) * Math.PI * 2,
          pitch: (seeded(i * 73 + 935) - 0.5) * 0.28,
          variant: ((i + 1) % 3) as 0 | 1 | 2,
          color: rockPalette[(i + 2) % rockPalette.length],
          colliderRadius: 0,
        });
      }
    }
  }

  // 6. Sparse Dry Arid Scrub & Small Desert Bushes (clustered near rocks, mountain skirts & ruins; non-blocking)
  const scrubPalette = [0x788052, 0x8d8858, 0xa29563, 0x6f754a, 0x9b8756];
  for (let i = 0; i < rocks.length && scrubs.length < 28; i += 2) {
    const rk = rocks[i];
    const ang = seeded(i * 31 + 1103) * Math.PI * 2;
    const dist = Math.max(rk.scaleX, rk.scaleZ) * 0.9 + 0.65 + seeded(i * 37 + 1109) * 1.1;
    const sx = rk.x + Math.cos(ang) * dist;
    const sz = rk.z + Math.sin(ang) * dist;
    const geo = sampleGeo(sx, sz);
    if (!geo.isLand || geo.region !== 'desert_ruins' || geo.landValue < 0.5) continue;
    if (overlapsCollider(sx, sz, 0.35, 0.3)) continue;
    scrubs.push({
      x: sx,
      z: sz,
      scale: 0.74 + seeded(i * 41 + 1117) * 0.48,
      yaw: seeded(i * 43 + 1123) * Math.PI * 2,
      color: scrubPalette[i % scrubPalette.length],
    });
  }
  for (let i = 0; i < mesas.length && scrubs.length < 44; i++) {
    const m = mesas[i];
    for (let k = 0; k < 2 && scrubs.length < 44; k++) {
      const ang = seeded(i * 47 + k * 19 + 1201) * Math.PI * 2;
      const dist = m.colliderRadius + 1.45 + seeded(i * 53 + k * 23 + 1207) * 2.4;
      const sx = m.x + Math.cos(ang) * dist;
      const sz = m.z + Math.sin(ang) * dist;
      const geo = sampleGeo(sx, sz);
      if (!geo.isLand || geo.region !== 'desert_ruins' || geo.landValue < 0.49) continue;
      if (isNearDesertChest(sx, sz, 3.2)) continue;
      scrubs.push({
        x: sx,
        z: sz,
        scale: 0.8 + seeded(i * 59 + k * 29 + 1213) * 0.52,
        yaw: seeded(i * 61 + k * 31 + 1217) * Math.PI * 2,
        color: scrubPalette[(i + k) % scrubPalette.length],
      });
    }
  }
  for (let i = 0; i < 240 && scrubs.length < 62; i++) {
    const sx = 42 + seeded(i * 23 + 1301) * 124;
    const sz = 82 + seeded(i * 29 + 1303) * 122;
    const geo = sampleGeo(sx, sz);
    if (!geo.isLand || geo.region !== 'desert_ruins' || geo.landValue < 0.52) continue;
    if (geo.roadFactor > 0.34) continue;
    if (isNearDesertBridge(sx, sz, 6.5) || isNearDesertChest(sx, sz, 3.5) || isNearJudgeSeat(sx, sz, 5.4)) continue;
    if (overlapsCollider(sx, sz, 0.45, 0.8)) continue;
    scrubs.push({
      x: sx,
      z: sz,
      scale: 0.68 + seeded(i * 31 + 1307) * 0.44,
      yaw: seeded(i * 37 + 1309) * Math.PI * 2,
      color: scrubPalette[i % scrubPalette.length],
    });
  }

  cachedDesertLayout = { mesas, pillars, colonnades, obelisks, rocks, scrubs, cacti, fossils, colliders };
  return cachedDesertLayout;
}

function groundMinY(x: number, z: number, radius: number): number {
  let minY = groundHeightAt(x, z);
  const s1 = groundHeightAt(x + radius, z);
  const s2 = groundHeightAt(x - radius, z);
  const s3 = groundHeightAt(x, z + radius);
  const s4 = groundHeightAt(x, z - radius);
  if (s1 < minY) minY = s1;
  if (s2 < minY) minY = s2;
  if (s3 < minY) minY = s3;
  if (s4 < minY) minY = s4;
  return minY;
}

/**
 * Deterministic spatial displacement computed solely from rounded vertex position (x, y, z) + seed.
 * Ensures coincident vertices on non-indexed polyhedra (Dodecahedron/Icosahedron/Octahedron)
 * always receive the exact same offset so triangle faces NEVER split or tear open.
 */
function rockSpatialNoise(x: number, y: number, z: number, seed: number): number {
  const qx = Math.round(x * 1000) * 0.001;
  const qy = Math.round(y * 1000) * 0.001;
  const qz = Math.round(z * 1000) * 0.001;
  const n1 = Math.sin(qx * 2.6 + qy * 1.9 + qz * 2.3 + seed * 1.37);
  const n2 = Math.cos(qx * 4.1 - qy * 3.2 + qz * 1.8 - seed * 0.91);
  const n3 = Math.sin(qx * 1.7 - qy * 4.5 - qz * 3.1 + seed * 2.43);
  return n1 * 0.48 + n2 * 0.34 + n3 * 0.18;
}

/**
 * Generates seamless 256x256 procedural sandstone albedo + bump CanvasTextures.
 * Features only soft, gently undulating horizontal sedimentary strata, fine mineral grain,
 * and subtle wind-erosion dust mottling (ZERO vertical lines, ZERO dark grid cracks).
 */
function buildSandstoneRockTextures(maxAnisotropy: number): {
  colorTex: THREE.CanvasTexture;
  bumpTex: THREE.CanvasTexture;
} {
  const size = 256;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const colCtx = colCanvas.getContext('2d')!;
  const colImg = colCtx.createImageData(size, size);
  const cd = colImg.data;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext('2d')!;
  const bumpImg = bumpCtx.createImageData(size, size);
  const bd = bumpImg.data;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    const vAng = v * Math.PI * 2;

    for (let x = 0; x < size; x++) {
      const u = x / size;
      const uAng = u * Math.PI * 2;

      // Gentle horizontal wave warp so sedimentary layers flow naturally around cliffs
      const hWarp =
        Math.sin(uAng * 1.0 + vAng * 1.0) * 0.032 +
        Math.cos(uAng * 2.0 - vAng * 1.0) * 0.018 +
        Math.sin(uAng * 3.0 + 0.8) * 0.008;
      const wAng = (v + hWarp) * Math.PI * 2;

      // Soft multi-octave horizontal sedimentary strata (zero harsh black lines)
      const strata =
        Math.sin(wAng * 2.0) * 0.34 +
        Math.sin(wAng * 5.0 + 1.1) * 0.24 +
        Math.cos(wAng * 9.0 - 0.6) * 0.14 +
        Math.sin(wAng * 14.0 + 2.3) * 0.07;

      // Broad, soft wind-erosion / dust variation (isotropic, no vertical stripes)
      const dustPatch =
        Math.sin(uAng * 2.0 + Math.cos(vAng * 2.0) * 0.9) *
        Math.cos(vAng * 3.0 - Math.sin(uAng * 2.0) * 0.6) *
        0.11;

      // Fine matte mineral grain (low contrast, organic stone feel)
      const grain =
        (seeded(x * 73 + y * 151) - 0.5) * 0.075 +
        (seeded((x >> 1) * 193 + (y >> 1) * 97) - 0.5) * 0.055;

      // Harmonious warm desert sandstone ramp:
      // soft terracotta (#9b5d3b) -> warm light brown (#a77249) -> sandy ochre (#c18d5c) -> dusty beige (#cfa97e)
      const t = Math.max(0, Math.min(1, 0.52 + strata * 0.44 + dustPatch + grain));
      let r: number;
      let g: number;
      let b: number;
      if (t < 0.34) {
        const k = t / 0.34;
        r = 155 + (167 - 155) * k;
        g = 93 + (114 - 93) * k;
        b = 59 + (73 - 59) * k;
      } else if (t < 0.68) {
        const k = (t - 0.34) / 0.34;
        r = 167 + (193 - 167) * k;
        g = 114 + (141 - 114) * k;
        b = 73 + (92 - 73) * k;
      } else {
        const k = (t - 0.68) / 0.32;
        r = 193 + (207 - 193) * k;
        g = 141 + (169 - 141) * k;
        b = 92 + (126 - 92) * k;
      }

      const idx = (y * size + x) * 4;
      cd[idx] = Math.max(60, Math.min(238, Math.round(r)));
      cd[idx + 1] = Math.max(45, Math.min(220, Math.round(g)));
      cd[idx + 2] = Math.max(32, Math.min(198, Math.round(b)));
      cd[idx + 3] = 255;

      // Soft sedimentary relief + fine mineral grit for bump map (no dark grid lines)
      const bumpVal = Math.max(
        76,
        Math.min(192, Math.round(134 + strata * 34 + dustPatch * 28 + grain * 110))
      );
      bd[idx] = bumpVal;
      bd[idx + 1] = bumpVal;
      bd[idx + 2] = bumpVal;
      bd[idx + 3] = 255;
    }
  }

  colCtx.putImageData(colImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);

  const colorTex = new THREE.CanvasTexture(colCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.wrapS = THREE.RepeatWrapping;
  colorTex.wrapT = THREE.RepeatWrapping;
  colorTex.repeat.set(1, 1);
  colorTex.anisotropy = maxAnisotropy;

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;
  bumpTex.repeat.set(1, 1);
  bumpTex.anisotropy = maxAnisotropy;

  return { colorTex, bumpTex };
}

/**
 * Generates seamless procedural carved weathered sandstone textures for ancient pillars,
 * lintels, cracked stairways, and obelisks (harmonized burnt-terracotta / dark-stone palette).
 */
function buildCarvedRuinStoneTextures(maxAnisotropy: number): {
  colorTex: THREE.CanvasTexture;
  bumpTex: THREE.CanvasTexture;
} {
  const size = 256;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const colCtx = colCanvas.getContext('2d')!;
  const colImg = colCtx.createImageData(size, size);
  const cd = colImg.data;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext('2d')!;
  const bumpImg = bumpCtx.createImageData(size, size);
  const bd = bumpImg.data;

  const rows = 6;
  const cols = 3;
  for (let y = 0; y < size; y++) {
    const v = y / size;
    const rowIdx = Math.floor(v * rows);
    const rowFrac = (v * rows) % 1;
    const hSeam = Math.min(rowFrac, 1 - rowFrac) < 0.045 ? 1 : 0;

    for (let x = 0; x < size; x++) {
      const u = x / size;
      const offsetU = (u + (rowIdx % 2) * 0.5) % 1;
      const colIdx = Math.floor(offsetU * cols);
      const colFrac = (offsetU * cols) % 1;
      const vSeam = Math.min(colFrac, 1 - colFrac) < 0.032 ? 1 : 0;

      const blockTint = (seeded(rowIdx * 37 + colIdx * 91) - 0.5) * 0.14;
      const grit = (seeded(x * 59 + y * 113) - 0.5) * 0.12;
      const dustStreak = Math.sin(u * Math.PI * 10 + Math.sin(v * Math.PI * 4) * 0.8) * 0.04;
      const seamDark = hSeam || vSeam ? 0.42 : 0;

      // Slightly darker weathered ochre-terracotta stone so carved ruins pop clearly against golden dunes
      const shade = 1 + blockTint + grit + dustStreak - seamDark;
      const r = 132 * shade;
      const g = 74 * shade;
      const b = 45 * shade;

      const idx = (y * size + x) * 4;
      cd[idx] = Math.max(24, Math.min(220, Math.round(r)));
      cd[idx + 1] = Math.max(16, Math.min(180, Math.round(g)));
      cd[idx + 2] = Math.max(12, Math.min(140, Math.round(b)));
      cd[idx + 3] = 255;

      const bv = Math.max(16, Math.min(244, Math.round(145 + blockTint * 50 + grit * 90 - seamDark * 130)));
      bd[idx] = bv;
      bd[idx + 1] = bv;
      bd[idx + 2] = bv;
      bd[idx + 3] = 255;
    }
  }

  colCtx.putImageData(colImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);

  const colorTex = new THREE.CanvasTexture(colCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.wrapS = THREE.RepeatWrapping;
  colorTex.wrapT = THREE.RepeatWrapping;
  colorTex.anisotropy = maxAnisotropy;

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;
  bumpTex.anisotropy = maxAnisotropy;

  return { colorTex, bumpTex };
}

/**
 * Builds a reusable unit-scale monumental stepped sandstone plateau/butte geometry
 * (closed deterministic mesh, natural horizontal ledges, clean UVs, and deep buried skirt y = -0.42).
 */
function buildSandstoneMassifGeometry(seed: number, stepped: boolean): THREE.BufferGeometry {
  const radialSegs = 20;
  const heightSegs = 12;
  const positions: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const col = new THREE.Color();

  const yMin = -0.42; // deep buried skirt below dune floor when scaled up
  const yMax = 1.0;

  for (let iy = 0; iy <= heightSegs; iy++) {
    const v = iy / heightSegs;
    const y = yMin + v * (yMax - yMin);
    const hNorm = Math.max(0, y / yMax);

    let profile: number;
    if (v < 0.25) {
      const t = v / 0.25;
      profile = 1.34 - 0.34 * (t * t * (3 - 2 * t));
    } else if (v < 0.86) {
      const t = (v - 0.25) / 0.61;
      // Clean stepped sandstone terrace ledges (natural plateaus)
      const ledge = stepped
        ? (t > 0.62 ? -0.14 : t > 0.34 ? -0.06 : 0) + Math.sin(t * Math.PI * 3.0) * 0.025
        : Math.sin(t * Math.PI * 2.0) * 0.045;
      profile = 1.0 - 0.19 * t + ledge;
    } else {
      const t = (v - 0.86) / 0.14;
      profile = (stepped ? 0.67 : 0.79) - 0.09 * t;
    }

    for (let ix = 0; ix <= radialSegs; ix++) {
      const u = ix / radialSegs;
      const theta = u * Math.PI * 2;
      // Smooth closed deterministic silhouette (seam vertices u=0 and u=1 share exact sin/cos)
      const macro =
        1.0 +
        Math.sin(theta * 3 + seed * 0.9) * 0.16 +
        Math.cos(theta * 5 - seed * 1.4) * 0.09 +
        Math.sin(theta * 7 + seed * 2.1 + v * 1.4) * 0.045;
      const rScale = Math.max(0.22, profile * macro);

      const px = Math.cos(theta) * rScale;
      const pz = Math.sin(theta) * rScale;
      const rimWave =
        iy === heightSegs
          ? Math.sin(theta * 3 + seed) * 0.045 + Math.cos(theta * 5 - seed * 1.2) * 0.025
          : 0;

      positions.push(px, y + rimWave, pz);
      // Clean un-stretched cylindrical UV mapping matching the 256x256 horizontal strata texture
      uvs.push(u, v);

      // Gentle ambient occlusion at base & subtle warm sunlit lift toward plateau rim
      const ao = 0.76 + hNorm * 0.24;
      col.setRGB(
        Math.max(0.55, Math.min(1.04, ao * 1.02)),
        Math.max(0.52, Math.min(1.0, ao * 0.97)),
        Math.max(0.48, Math.min(0.96, ao * 0.91))
      );
      colors.push(col.r, col.g, col.b);
    }
  }

  const rowStride = radialSegs + 1;
  for (let iy = 0; iy < heightSegs; iy++) {
    for (let ix = 0; ix < radialSegs; ix++) {
      const a = iy * rowStride + ix;
      const b = a + 1;
      const c = (iy + 1) * rowStride + ix;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  // Solid closed plateau top cap
  const topCenterIdx = positions.length / 3;
  positions.push(0, yMax + 0.02, 0);
  uvs.push(0.5, 0.92);
  colors.push(1.0, 0.95, 0.88);
  const capRingStart = positions.length / 3;
  const topRowBase = heightSegs * rowStride;
  for (let ix = 0; ix <= radialSegs; ix++) {
    const srcIdx = (topRowBase + ix) * 3;
    const theta = (ix / radialSegs) * Math.PI * 2;
    positions.push(positions[srcIdx], positions[srcIdx + 1], positions[srcIdx + 2]);
    uvs.push(0.5 + Math.cos(theta) * 0.25, 0.88 + Math.sin(theta) * 0.08);
    colors.push(0.98, 0.92, 0.84);
  }
  for (let ix = 0; ix < radialSegs; ix++) {
    indices.push(topCenterIdx, capRingStart + ix + 1, capRingStart + ix);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a reusable unit-scale stepped angular sandstone peak / crag geometry
 * (closed deterministic mesh, clean horizontal strata UVs, deeply buried base y = -0.42).
 */
function buildSandstonePeakGeometry(seed: number): THREE.BufferGeometry {
  const radialSegs = 16;
  const heightSegs = 10;
  const positions: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const yMin = -0.42;

  for (let iy = 0; iy <= heightSegs; iy++) {
    const v = iy / heightSegs;
    const y = yMin + v * (1.0 - yMin);
    const hNorm = Math.max(0, y);
    const baseTaper =
      v < 0.26
        ? 1.28 - 0.34 * (v / 0.26)
        : 0.94 * Math.pow(1 - ((v - 0.26) / 0.74) * 0.88, 0.92);
    const shelf = v > 0.45 && v < 0.65 ? -0.055 : 0;
    const profile = Math.max(0.08, baseTaper + shelf);

    for (let ix = 0; ix <= radialSegs; ix++) {
      const u = ix / radialSegs;
      const theta = u * Math.PI * 2;
      const angular =
        1.0 +
        Math.sin(theta * 3 + seed * 1.1) * 0.19 +
        Math.cos(theta * 5 - seed * 0.7 + v * 1.2) * 0.11;
      const rScale = Math.max(0.06, profile * angular);
      positions.push(Math.cos(theta) * rScale, y, Math.sin(theta) * rScale);
      uvs.push(u, v);
      const ao = 0.74 + hNorm * 0.26;
      colors.push(
        Math.min(1.04, ao * 1.02),
        Math.min(1.0, ao * 0.96),
        Math.min(0.95, ao * 0.89)
      );
    }
  }

  const rowStride = radialSegs + 1;
  for (let iy = 0; iy < heightSegs; iy++) {
    for (let ix = 0; ix < radialSegs; ix++) {
      const a = iy * rowStride + ix;
      const b = a + 1;
      const c = (iy + 1) * rowStride + ix;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const apexIdx = positions.length / 3;
  positions.push(0.05, 1.04, -0.04);
  uvs.push(0.5, 0.96);
  colors.push(1.0, 0.95, 0.86);
  const topRowBase = heightSegs * rowStride;
  for (let ix = 0; ix < radialSegs; ix++) {
    indices.push(apexIdx, topRowBase + ix + 1, topRowBase + ix);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a 100% closed, solid sandstone boulder/slab mold using deterministic position-based
 * displacement (coincident vertices NEVER separate). Used for talus blocks, ruin rubble,
 * O Juiz's seat rock, and reusable small/medium desert rock variants.
 */
function buildClosedRockMoldGeometry(
  base: 'dodeca' | 'icosa' | 'dodeca_hi',
  radius: number,
  seed: number,
  sx = 1.0,
  sy = 1.0,
  sz = 1.0,
  bottomFlatten = 0.62,
  displacementAmp = 0.16
): THREE.BufferGeometry {
  const geo =
    base === 'icosa'
      ? new THREE.IcosahedronGeometry(radius, 0)
      : base === 'dodeca_hi'
      ? new THREE.DodecahedronGeometry(radius, 1)
      : new THREE.DodecahedronGeometry(radius, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const n = rockSpatialNoise(vx, vy, vz, seed);
    const scale = 1.0 + n * displacementAmp;
    const ny = vy < 0 ? vy * bottomFlatten * scale : vy * scale;
    pos.setXYZ(i, vx * scale * sx, ny * sy, vz * scale * sz);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a reusable eroded sandstone boulder/slab for mountain talus skirts, ruin rubble,
 * and O Juiz's sandstone seat rock (100% closed mesh).
 */
function buildTalusBlockGeometry(seed: number): THREE.BufferGeometry {
  return buildClosedRockMoldGeometry('dodeca_hi', 1.0, seed, 1.18, 0.64, 0.94, 0.68, 0.17);
}

/**
 * Builds a reusable fluted carved sandstone column drum (normalized height 1.0, buried bottom -0.35).
 */
function buildCarvedColumnGeometry(jaggedTop: boolean): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(0.92, 1.04, 1.35, 12, 3, false);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i) + 0.325; // shift so bottom = -0.35, top = 1.0
    const vz = pos.getZ(i);
    const ang = Math.atan2(vz, vx);
    // Subtle carved vertical fluting on sides
    const flute = 1 - Math.abs(Math.sin(ang * 6)) * 0.045;
    let ny = vy;
    if (jaggedTop && vy > 0.88) {
      ny = vy + Math.sin(ang * 3 + 0.8) * 0.09 + Math.cos(ang * 5 - 0.5) * 0.05;
    }
    pos.setXYZ(i, vx * flute, ny, vz * flute);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a monumental tapering faceted sandstone obelisk/monolith geometry (pivot at base, buried skirt -0.25).
 */
function buildWeatheredObeliskGeometry(): THREE.BufferGeometry {
  const shaft = new THREE.CylinderGeometry(0.46, 1.0, 1.08, 4, 4);
  const pos = shaft.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vy = pos.getY(i) + 0.36; // bottom = -0.18, top = 0.90
    let vx = pos.getX(i);
    let vz = pos.getZ(i);
    if (vy > 0.86) {
      // Taper gently toward pyramidion base
      vx *= 0.98;
      vz *= 0.98;
    } else if (vy > 0.1) {
      const chip = rockSpatialNoise(vx, vy, vz, 7) * 0.025;
      vx += chip;
      vz -= chip;
    }
    pos.setXYZ(i, vx, vy, vz);
  }
  shaft.rotateY(Math.PI * 0.25);
  shaft.computeVertexNormals();
  return shaft;
}

/**
 * Assembles a composite stylized 3D Saguaro Cactus (fluted main trunk + dome cap + 1–2 rounded arms + ribs).
 */
function buildStylizedCactusGroup(
  armCount: 1 | 2,
  seed: number,
  bodyMat: THREE.MeshLambertMaterial,
  ribMat: THREE.MeshLambertMaterial
): THREE.Group {
  const group = new THREE.Group();

  // Primary fluted columnar trunk (bottom-center pivot, slightly sunk into sand)
  const trunkH = 2.65 + seeded(seed * 13) * 0.85;
  const trunkR = 0.24 + seeded(seed * 17) * 0.05;
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(trunkR * 0.94, trunkR * 1.12, trunkH, 10),
    bodyMat
  );
  trunk.position.y = trunkH * 0.5 - 0.14;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  group.add(trunk);

  // Rounded dome top
  const dome = new THREE.Mesh(new THREE.SphereGeometry(trunkR * 0.94, 10, 8), bodyMat);
  dome.position.y = trunkH - 0.14;
  dome.castShadow = true;
  group.add(dome);

  // 4 subtle vertical cactus ridge ribs along the trunk for stylized silhouette depth
  for (let r = 0; r < 4; r++) {
    const a = (r / 4) * Math.PI * 2 + 0.35;
    const rib = new THREE.Mesh(
      new THREE.CylinderGeometry(trunkR * 0.22, trunkR * 0.26, trunkH * 0.9, 5),
      ribMat
    );
    rib.position.set(Math.cos(a) * trunkR * 0.88, trunkH * 0.48 - 0.14, Math.sin(a) * trunkR * 0.88);
    group.add(rib);
  }

  // Curved rounded cactus arms (using smooth TubeGeometry + spherical tip cap)
  const buildArm = (side: number, heightFrac: number, reach: number, rise: number, yawOff: number) => {
    const startY = trunkH * heightFrac;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, startY, 0),
      new THREE.Vector3(side * reach * 0.65, startY - 0.04, yawOff * 0.2),
      new THREE.Vector3(side * reach, startY + 0.26, yawOff * 0.35),
      new THREE.Vector3(side * reach * 0.98, startY + rise, yawOff * 0.38),
    ]);
    const armR = trunkR * 0.72;
    const armMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, armR, 8, false), bodyMat);
    armMesh.castShadow = true;
    armMesh.receiveShadow = true;
    group.add(armMesh);

    const tip = new THREE.Mesh(new THREE.SphereGeometry(armR * 0.98, 8, 7), bodyMat);
    tip.position.set(side * reach * 0.98, startY + rise, yawOff * 0.38);
    tip.castShadow = true;
    group.add(tip);
  };

  buildArm(1, 0.44 + seeded(seed * 23) * 0.12, 0.72 + seeded(seed * 29) * 0.18, 1.05 + seeded(seed * 31) * 0.35, 0.12);
  if (armCount === 2) {
    buildArm(
      -1,
      0.56 + seeded(seed * 37) * 0.12,
      0.66 + seeded(seed * 41) * 0.18,
      0.92 + seeded(seed * 43) * 0.32,
      -0.18
    );
  }

  return group;
}

/**
 * Builds a giant sun-bleached ancient creature ribcage half-buried in a desert dune.
 */
function buildGiantRibcageFossil(
  boneMat: THREE.MeshLambertMaterial,
  darkBoneMat: THREE.MeshLambertMaterial
): THREE.Group {
  const group = new THREE.Group();

  // Half-buried curved spinal vertebrae ridge
  const spineCount = 7;
  for (let i = 0; i < spineCount; i++) {
    const t = i / (spineCount - 1) - 0.5;
    const z = t * 7.6;
    const x = Math.sin(t * 2.2) * 0.75;
    const y = 0.22 - Math.abs(t) * 0.32;

    const vert = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.54, 0.72, 7), darkBoneMat);
    vert.rotation.x = Math.PI * 0.5;
    vert.rotation.z = t * 0.35;
    vert.position.set(x, y, z);
    vert.castShadow = true;
    vert.receiveShadow = true;
    group.add(vert);

    // Dorsal fin notch
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.52, 0.44), boneMat);
    fin.position.set(x, y + 0.45, z);
    fin.rotation.x = -0.25;
    group.add(fin);

    // Paired huge curved ribs arching up and out of the sand
    const ribScale = 1.0 - Math.abs(t) * 0.46;
    for (const side of [-1, 1]) {
      // Skip one broken rib on one side for weathered natural look
      if (i === 5 && side === 1) continue;
      const ribH = (2.45 + (i % 2) * 0.22) * ribScale;
      const ribSpread = (2.35 + (i % 3) * 0.18) * ribScale;
      const brokenTip = i === 1 && side === -1 ? 0.68 : 1.0;

      const pts = [
        new THREE.Vector3(x + side * 0.28, y - 0.45, z),
        new THREE.Vector3(x + side * (ribSpread * 0.72), y + ribH * 0.46, z + side * 0.14),
        new THREE.Vector3(x + side * (ribSpread * 0.96), y + ribH * 0.88, z + side * 0.28),
        new THREE.Vector3(
          x + side * (ribSpread * (0.62 + (1 - brokenTip) * 0.35)),
          y + ribH * (1.02 * brokenTip),
          z + side * 0.36
        ),
      ];
      const curve = new THREE.CatmullRomCurve3(pts);
      const ribGeo = new THREE.TubeGeometry(curve, 12, 0.16 * ribScale, 6, false);
      const rib = new THREE.Mesh(ribGeo, boneMat);
      rib.castShadow = true;
      rib.receiveShadow = true;
      group.add(rib);
    }
  }

  return group;
}

/**
 * Builds a half-buried monumental sun-bleached desert beast skull with weathered horns & trailing vertebrae.
 */
function buildGiantSkullFossil(
  boneMat: THREE.MeshLambertMaterial,
  darkBoneMat: THREE.MeshLambertMaterial,
  hollowMat: THREE.MeshLambertMaterial
): THREE.Group {
  const group = new THREE.Group();

  // Slightly tilted half-submerged cranium assembly
  const skull = new THREE.Group();
  skull.position.set(0, 0.35, 0);
  skull.rotation.set(0.18, 0, -0.14);

  // Broad cranium dome
  const cranium = new THREE.Mesh(new THREE.DodecahedronGeometry(1.42, 1), boneMat);
  cranium.scale.set(1.08, 0.78, 1.24);
  cranium.position.set(0, 0.52, -0.35);
  cranium.castShadow = true;
  cranium.receiveShadow = true;
  skull.add(cranium);

  // Elongated beast snout bridge
  const snout = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.72, 2.25), boneMat);
  snout.position.set(0, 0.28, 1.28);
  snout.rotation.x = 0.14;
  snout.castShadow = true;
  snout.receiveShadow = true;
  skull.add(snout);

  // Nasal ridge & cheekbone arches
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 2.15), darkBoneMat);
  ridge.position.set(0, 0.68, 1.15);
  ridge.rotation.x = 0.16;
  skull.add(ridge);

  for (const side of [-1, 1]) {
    // Deep recessed dark eye socket
    const socket = new THREE.Mesh(new THREE.SphereGeometry(0.36, 8, 7), hollowMat);
    socket.scale.set(0.85, 0.78, 1.05);
    socket.position.set(side * 0.76, 0.54, 0.42);
    skull.add(socket);

    // Heavy brow ridge over socket
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.24, 0.88), boneMat);
    brow.position.set(side * 0.82, 0.86, 0.36);
    brow.rotation.z = -side * 0.25;
    skull.add(brow);

    // Sweeping giant weathered fossil horn emerging out and upward
    const hornCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.86, 0.78, -0.68),
      new THREE.Vector3(side * 1.95, 1.18, -1.25),
      new THREE.Vector3(side * 2.55, 1.85, -0.55),
      new THREE.Vector3(side * 2.15, 2.38, 0.32),
    ]);
    const horn = new THREE.Mesh(new THREE.TubeGeometry(hornCurve, 14, 0.24, 7, false), darkBoneMat);
    horn.castShadow = true;
    horn.receiveShadow = true;
    skull.add(horn);

    // Broken fossil fangs along upper jaw
    for (let t = 0; t < 3; t++) {
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.44, 5), boneMat);
      fang.rotation.x = Math.PI;
      fang.position.set(side * (0.48 - t * 0.06), -0.06, 0.85 + t * 0.55);
      skull.add(fang);
    }
  }

  group.add(skull);

  // 3 partially buried neck vertebrae trailing into the sand behind the skull
  for (let v = 0; v < 3; v++) {
    const vert = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.62, 7), darkBoneMat);
    vert.rotation.x = Math.PI * 0.48;
    vert.rotation.z = 0.16 * v;
    vert.position.set(0.35 * v, 0.12 - v * 0.1, -2.35 - v * 1.15);
    vert.castShadow = true;
    vert.receiveShadow = true;
    group.add(vert);
  }

  return group;
}

/**
 * Builds a single dry scrub tuft geometry (clustered branching crooked twigs + low arid foliage blades)
 * suitable for high-FPS InstancedMesh rendering.
 */
function buildDryScrubGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];
  let vOff = 0;

  const branchCount = 9;
  for (let i = 0; i < branchCount; i++) {
    const a = (i / branchCount) * Math.PI * 2 + seeded(i * 17 + 3) * 0.45;
    const lean = 0.42 + seeded(i * 23 + 7) * 0.45;
    const h = 0.56 + seeded(i * 29 + 11) * 0.42;
    const w = 0.16 + seeded(i * 31 + 13) * 0.08;

    const dx = Math.cos(a);
    const dz = Math.sin(a);
    const px = -dz * w;
    const pz = dx * w;

    const tipX = dx * lean;
    const tipZ = dz * lean;

    // 4-vertex tapered crossed arid tuft blade
    const pts = [
      [-px * 0.5, -0.06, -pz * 0.5],
      [px * 0.5, -0.06, pz * 0.5],
      [tipX + px * 0.9, h * 0.62, tipZ + pz * 0.9],
      [tipX - px * 0.9, h * 0.62, tipZ - pz * 0.9],
      [tipX * 1.25, h, tipZ * 1.25],
    ];
    for (let k = 0; k < pts.length; k++) {
      positions.push(pts[k][0], pts[k][1], pts[k][2]);
      normals.push(dx * 0.4, 0.85, dz * 0.4);
    }
    indices.push(vOff + 0, vOff + 1, vOff + 2);
    indices.push(vOff + 0, vOff + 2, vOff + 3);
    indices.push(vOff + 3, vOff + 2, vOff + 4);
    vOff += 5;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a soft circular dust sprite texture for lightweight blowing desert sand motes.
 */
function buildDustMoteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 244, 214, 0.95)');
  grad.addColorStop(0.42, 'rgba(236, 212, 162, 0.55)');
  grad.addColorStop(1, 'rgba(220, 192, 138, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a wide, ultra-soft wispy radial dust cloud texture for low desert sand veils.
 */
function buildDustVeilTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  // Soft overlapping horizontal puffs so each low veil reads like drifting wind-blown sand
  const puffs = [
    { x: 0.5, y: 0.5, rx: 0.46, ry: 0.42, a: 0.55 },
    { x: 0.3, y: 0.54, rx: 0.28, ry: 0.32, a: 0.36 },
    { x: 0.72, y: 0.47, rx: 0.26, ry: 0.30, a: 0.34 },
  ];
  for (let i = 0; i < puffs.length; i++) {
    const p = puffs[i];
    ctx.save();
    ctx.translate(p.x * w, p.y * h);
    ctx.scale(1, p.ry / p.rx);
    const r = p.rx * w;
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, r);
    g.addColorStop(0, `rgba(242, 214, 164, ${p.a})`);
    g.addColorStop(0.5, `rgba(226, 190, 134, ${p.a * 0.48})`);
    g.addColorStop(1, 'rgba(214, 174, 114, 0.0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface SoutheastDesertStormState {
  intensity: number;
  gust: number;
}

export interface SoutheastDesertEcosystem {
  group: THREE.Group;
  update: (
    dt: number,
    elapsed: number,
    focusX: number,
    focusZ: number,
    inDesert: boolean
  ) => SoutheastDesertStormState;
  dispose: () => void;
}

/**
 * Builds the complete Southeast Desert 3D ecosystem (monumental burnt-terracotta sandstone mountains,
 * semi-buried ancient pillars/colonnades/obelisks, weathered rocks, dry scrub bushes,
 * stylized 3D cacti, 4 giant sun-bleached fossils, and lightweight drifting dust).
 * Reuses procedural geometries & CanvasTextures across formations. Zero dynamic PointLights are created.
 */
export function buildSoutheastDesertEcosystem(
  scene: THREE.Scene,
  maxAnisotropy: number
): SoutheastDesertEcosystem {
  const layout = getSoutheastDesertLayout(sampleWorldGeo);
  const group = new THREE.Group();
  group.name = 'southeast_desert_ecosystem';

  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];
  const disposableTex: THREE.Texture[] = [];

  // Shared procedural CanvasTextures (burnt terracotta / dark ochre / rust-brown sandstone + carved ruin stone)
  const sandstoneTex = buildSandstoneRockTextures(maxAnisotropy);
  const ruinStoneTex = buildCarvedRuinStoneTextures(maxAnisotropy);
  disposableTex.push(
    sandstoneTex.colorTex,
    sandstoneTex.bumpTex,
    ruinStoneTex.colorTex,
    ruinStoneTex.bumpTex
  );

  const rockMat = new THREE.MeshLambertMaterial({
    color: 0xffffff,
    map: sandstoneTex.colorTex,
    vertexColors: true,
    flatShading: true,
  });
  const ruinMat = new THREE.MeshLambertMaterial({
    color: 0xffffff,
    map: ruinStoneTex.colorTex
  });
  disposableMats.push(rockMat, ruinMat);

  // Reusable mountain & ruin geometries
  const massifGeoA = buildSandstoneMassifGeometry(17, true);
  const massifGeoB = buildSandstoneMassifGeometry(43, false);
  const peakGeoA = buildSandstonePeakGeometry(29);
  const peakGeoB = buildSandstonePeakGeometry(61);
  const talusGeo = buildTalusBlockGeometry(13);
  const colBrokenGeo = buildCarvedColumnGeometry(true);
  const colIntactGeo = buildCarvedColumnGeometry(false);
  const obeliskShaftGeo = buildWeatheredObeliskGeometry();
  const obeliskCapGeo = new THREE.ConeGeometry(0.47, 0.22, 4);
  obeliskCapGeo.rotateY(Math.PI * 0.25);
  const lintelGeo = new THREE.BoxGeometry(1, 0.85, 1.35);
  const slabGeo = new THREE.BoxGeometry(1, 0.55, 1);
  const ringGeo = new THREE.CylinderGeometry(1.12, 1.18, 0.36, 10);
  disposableGeos.push(
    massifGeoA,
    massifGeoB,
    peakGeoA,
    peakGeoB,
    talusGeo,
    colBrokenGeo,
    colIntactGeo,
    obeliskShaftGeo,
    obeliskCapGeo,
    lintelGeo,
    slabGeo,
    ringGeo
  );

  // 1. Monumental Sandstone Mountain Massifs (bases deeply sunk below lowest dune neighbor)
  for (let i = 0; i < layout.mesas.length; i++) {
    const m = layout.mesas[i];
    const baseY = groundMinY(m.x, m.z, m.colliderRadius * 0.85);
    const holder = new THREE.Group();
    holder.position.set(m.x, baseY, m.z);
    holder.rotation.y = m.yaw;

    if (m.kind === 'mesa') {
      const mainMesh = new THREE.Mesh(i % 2 === 0 ? massifGeoA : massifGeoB, rockMat);
      mainMesh.scale.set(m.radiusX, m.height, m.radiusZ);
      mainMesh.castShadow = true;
      mainMesh.receiveShadow = true;
      holder.add(mainMesh);

      // Stepped secondary escarpment shoulder
      const shMesh = new THREE.Mesh(massifGeoB, rockMat);
      shMesh.position.set(m.radiusX * 0.52, -0.6, m.radiusZ * 0.24);
      shMesh.rotation.y = m.seed * 0.3;
      shMesh.scale.set(m.radiusX * 0.56, m.height * 0.64, m.radiusZ * 0.62);
      shMesh.castShadow = true;
      shMesh.receiveShadow = true;
      holder.add(shMesh);

      // Flanking crag spire
      const crag = new THREE.Mesh(peakGeoA, rockMat);
      crag.position.set(-m.radiusX * 0.48, -0.8, -m.radiusZ * 0.26);
      crag.rotation.y = -m.seed * 0.4;
      crag.scale.set(m.radiusX * 0.42, m.height * 0.72, m.radiusZ * 0.44);
      crag.castShadow = true;
      crag.receiveShadow = true;
      holder.add(crag);
    } else if (m.kind === 'ridge_cluster') {
      const mainMesh = new THREE.Mesh(massifGeoA, rockMat);
      mainMesh.scale.set(m.radiusX * 0.92, m.height, m.radiusZ * 0.88);
      mainMesh.castShadow = true;
      mainMesh.receiveShadow = true;
      holder.add(mainMesh);

      const peak1 = new THREE.Mesh(peakGeoA, rockMat);
      peak1.position.set(m.radiusX * 0.44, -0.6, -m.radiusZ * 0.22);
      peak1.rotation.y = m.seed * 0.21;
      peak1.scale.set(m.radiusX * 0.54, m.height * 0.84, m.radiusZ * 0.52);
      peak1.castShadow = true;
      peak1.receiveShadow = true;
      holder.add(peak1);

      const peak2 = new THREE.Mesh(peakGeoB, rockMat);
      peak2.position.set(-m.radiusX * 0.42, -0.8, m.radiusZ * 0.3);
      peak2.rotation.y = -m.seed * 0.33;
      peak2.scale.set(m.radiusX * 0.48, m.height * 0.58, m.radiusZ * 0.46);
      peak2.castShadow = true;
      peak2.receiveShadow = true;
      holder.add(peak2);
    } else {
      const mainPeak = new THREE.Mesh(i % 2 === 0 ? peakGeoA : peakGeoB, rockMat);
      mainPeak.scale.set(m.radiusX * 0.94, m.height, m.radiusZ * 0.88);
      mainPeak.castShadow = true;
      mainPeak.receiveShadow = true;
      holder.add(mainPeak);

      const sideButtress = new THREE.Mesh(massifGeoB, rockMat);
      sideButtress.position.set(-m.radiusX * 0.44, -0.7, m.radiusZ * 0.18);
      sideButtress.rotation.y = m.seed * 0.5;
      sideButtress.scale.set(m.radiusX * 0.48, m.height * 0.46, m.radiusZ * 0.5);
      sideButtress.castShadow = true;
      sideButtress.receiveShadow = true;
      holder.add(sideButtress);
    }

    // Half-buried eroded talus blocks around mountain base
    for (let t = 0; t < 3; t++) {
      const ang = m.seed * 0.7 + t * 2.15;
      const dist = Math.max(m.radiusX, m.radiusZ) * 0.82;
      const blk = new THREE.Mesh(talusGeo, ruinMat);
      blk.position.set(Math.cos(ang) * dist, -0.15, Math.sin(ang) * dist);
      blk.rotation.set(seeded(m.seed + t * 11) * 0.4, ang, seeded(m.seed + t * 7) * 0.35);
      const bs = 1.15 + seeded(m.seed + t * 17) * 1.4;
      blk.scale.set(bs * 1.25, bs * 0.75, bs);
      blk.receiveShadow = true;
      holder.add(blk);
    }

    group.add(holder);
  }

  // 1b. Monumental Weathered Sandstone Obelisks (skyline landmarks)
  for (let i = 0; i < layout.obelisks.length; i++) {
    const ob = layout.obelisks[i];
    const gy = groundMinY(ob.x, ob.z, ob.baseWidth * 0.7);
    const holder = new THREE.Group();
    holder.position.set(ob.x, gy - 0.6, ob.z);
    holder.rotation.set(ob.tiltX, ob.yaw, ob.tiltZ);

    const shaft = new THREE.Mesh(obeliskShaftGeo, ruinMat);
    shaft.scale.set(ob.baseWidth, ob.height, ob.baseWidth);
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    holder.add(shaft);

    const cap = new THREE.Mesh(obeliskCapGeo, ruinMat);
    cap.position.y = ob.height * 0.99;
    cap.scale.set(ob.baseWidth, ob.height, ob.baseWidth);
    cap.castShadow = true;
    holder.add(cap);

    // Wide half-buried stepped plinth base
    const plinth = new THREE.Mesh(slabGeo, ruinMat);
    plinth.position.y = 0.25;
    plinth.scale.set(ob.baseWidth * 2.1, 2.8, ob.baseWidth * 2.1);
    plinth.receiveShadow = true;
    holder.add(plinth);

    group.add(holder);
  }

  // 1c. Four Semi-Buried Ancient Ruined Colonnades / Terraces (lintels, cracked stairs & fallen blocks)
  for (let i = 0; i < layout.colonnades.length; i++) {
    const colDef = layout.colonnades[i];
    const halfSpan = ((colDef.columnCount - 1) * colDef.spacing) * 0.5;
    const cosY = Math.cos(colDef.yaw);
    const sinY = Math.sin(colDef.yaw);

    // Compute a shared lintel elevation slightly above the tallest column base so horizontal architrave sits naturally level
    let maxColBaseY = -Infinity;
    const colBases: number[] = [];
    for (let c = 0; c < colDef.columnCount; c++) {
      const localX = -halfSpan + c * colDef.spacing;
      const wx = colDef.x + localX * cosY;
      const wz = colDef.z - localX * sinY;
      const by = groundMinY(wx, wz, 0.72);
      colBases.push(by);
      if (by > maxColBaseY) maxColBaseY = by;
    }
    const topLintelY = maxColBaseY + colDef.columnHeight;

    for (let c = 0; c < colDef.columnCount; c++) {
      const localX = -halfSpan + c * colDef.spacing;
      const wx = colDef.x + localX * cosY;
      const wz = colDef.z - localX * sinY;
      const isBrokenEnd = c === colDef.columnCount - 1;
      const colH = isBrokenEnd ? colDef.columnHeight * 0.58 : Math.max(2.6, topLintelY - colBases[c]);

      const colMesh = new THREE.Mesh(isBrokenEnd ? colBrokenGeo : colIntactGeo, ruinMat);
      colMesh.position.set(wx, colBases[c], wz);
      colMesh.scale.set(0.72, colH, 0.72);
      colMesh.rotation.y = colDef.yaw + c * 0.55;
      colMesh.castShadow = true;
      colMesh.receiveShadow = true;
      group.add(colMesh);

      // Carved capital ring on intact columns holding the lintel
      if (!isBrokenEnd) {
        const cap = new THREE.Mesh(ringGeo, ruinMat);
        cap.position.set(wx, topLintelY - 0.14, wz);
        cap.scale.set(0.76, 1.0, 0.76);
        cap.castShadow = true;
        group.add(cap);
      }
    }

    // Weathered stone lintel spanning the intact columns
    const intactCount = colDef.columnCount - 1;
    if (intactCount >= 2) {
      const spanLen = (intactCount - 1) * colDef.spacing + 1.8;
      const centerLocalX = -halfSpan + ((intactCount - 1) * colDef.spacing) * 0.5;
      const lintel = new THREE.Mesh(lintelGeo, ruinMat);
      lintel.position.set(
        colDef.x + centerLocalX * cosY,
        topLintelY + 0.36,
        colDef.z - centerLocalX * sinY
      );
      lintel.rotation.y = colDef.yaw;
      lintel.scale.set(spanLen, 1.0, 1.15);
      lintel.castShadow = true;
      lintel.receiveShadow = true;
      group.add(lintel);

      // Upper cracked cornice slab slightly offset
      const cornice = new THREE.Mesh(slabGeo, ruinMat);
      cornice.position.set(
        colDef.x + (centerLocalX - 0.8) * cosY,
        topLintelY + 0.96,
        colDef.z - (centerLocalX - 0.8) * sinY
      );
      cornice.rotation.set(0.02, colDef.yaw + 0.03, -0.02);
      cornice.scale.set(spanLen * 0.68, 0.72, 1.8);
      cornice.castShadow = true;
      cornice.receiveShadow = true;
      group.add(cornice);
    }

    // Half-buried cracked ancient stairway / terrace slabs descending into the dune slope
    if (colDef.hasStairs) {
      const stepCount = 4;
      for (let st = 0; st < stepCount; st++) {
        const localZ = 2.0 + st * 1.15;
        const wx = colDef.x + localZ * sinY;
        const wz = colDef.z + localZ * cosY;
        const sy = groundHeightAt(wx, wz);
        const step = new THREE.Mesh(slabGeo, ruinMat);
        step.position.set(wx, sy + 0.05 - st * 0.04, wz);
        step.rotation.set((seeded(colDef.seed + st * 7) - 0.5) * 0.09, colDef.yaw + (seeded(colDef.seed + st * 11) - 0.5) * 0.08, (seeded(colDef.seed + st * 13) - 0.5) * 0.08);
        step.scale.set(5.4 - st * 0.35, 1.0, 1.35);
        step.receiveShadow = true;
        group.add(step);
      }
    }

    // Scattered fallen carved rubble near broken end
    for (let rb = 0; rb < 3; rb++) {
      const localX = halfSpan + (seeded(colDef.seed + rb * 19) - 0.25) * 2.8;
      const localZ = (seeded(colDef.seed + rb * 23) - 0.5) * 3.2;
      const wx = colDef.x + localX * cosY + localZ * sinY;
      const wz = colDef.z - localX * sinY + localZ * cosY;
      const rMesh = new THREE.Mesh(talusGeo, ruinMat);
      rMesh.position.set(wx, groundHeightAt(wx, wz) - 0.05, wz);
      rMesh.rotation.set(seeded(rb + colDef.seed) * 0.8, seeded(rb * 7 + colDef.seed) * 3.1, 0.25);
      const rs = 0.55 + seeded(rb * 13 + colDef.seed) * 0.6;
      rMesh.scale.set(rs * 1.3, rs * 0.65, rs);
      rMesh.receiveShadow = true;
      group.add(rMesh);
    }
  }

  // 1d. Semi-Buried Eroded Ancient Pillars (tall broken, dune-crest stumps & leaning columns + fallen rubble)
  for (let i = 0; i < layout.pillars.length; i++) {
    const p = layout.pillars[i];
    const baseY = groundMinY(p.x, p.z, p.radius);
    const holder = new THREE.Group();
    holder.position.set(p.x, baseY, p.z);
    holder.rotation.set(p.tiltX, p.yaw, p.tiltZ);

    const mesh = new THREE.Mesh(colBrokenGeo, ruinMat);
    mesh.scale.set(p.radius, p.height, p.radius);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    holder.add(mesh);

    // Optional carved base collar emerging from sand
    if (p.kind !== 'stump') {
      const collar = new THREE.Mesh(ringGeo, ruinMat);
      collar.position.y = 0.22;
      collar.scale.set(p.radius * 1.02, 1.0, p.radius * 1.02);
      collar.receiveShadow = true;
      holder.add(collar);
    }

    group.add(holder);

    // Fallen carved stone blocks half-buried beside pillar
    if (p.hasFallenBlocks) {
      const blkCount = p.kind === 'tall_broken' ? 2 : 1;
      for (let b = 0; b < blkCount; b++) {
        const ang = p.seed * 0.9 + b * 2.4;
        const dist = p.radius + 0.95 + b * 0.6;
        const bx = p.x + Math.cos(ang) * dist;
        const bz = p.z + Math.sin(ang) * dist;
        const blk = new THREE.Mesh(talusGeo, ruinMat);
        blk.position.set(bx, groundHeightAt(bx, bz) - 0.08, bz);
        blk.rotation.set(0.3 + b * 0.2, ang + 0.7, -0.2);
        const bs = 0.48 + seeded(p.seed + b * 17) * 0.42;
        blk.scale.set(bs * 1.35, bs * 0.68, bs * 0.95);
        blk.receiveShadow = true;
        group.add(blk);
      }
    }
  }

  // 2. Weathered Small/Medium Desert Rocks (4 pre-generated 100% closed solid molds, InstancedMesh)
  if (layout.rocks.length > 0) {
    const smallRockMolds = [
      buildClosedRockMoldGeometry('dodeca', 0.85, 11, 1.08, 0.9, 0.94, 0.62, 0.16),
      buildClosedRockMoldGeometry('icosa', 0.84, 29, 0.96, 0.84, 1.12, 0.6, 0.15),
      buildClosedRockMoldGeometry('dodeca_hi', 0.82, 47, 1.15, 0.78, 0.9, 0.58, 0.17),
      buildClosedRockMoldGeometry('dodeca', 0.8, 73, 0.92, 1.02, 0.98, 0.64, 0.14),
    ];
    disposableGeos.push(...smallRockMolds);

    const smallRockMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      map: sandstoneTex.colorTex,
      flatShading: true,
    });
    disposableMats.push(smallRockMat);

    // Bucket rocks across the 4 closed molds to vary silhouettes while staying at 4 draw calls total
    const buckets: typeof layout.rocks[] = [[], [], [], []];
    for (let i = 0; i < layout.rocks.length; i++) {
      buckets[i % smallRockMolds.length].push(layout.rocks[i]);
    }

    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    for (let m = 0; m < smallRockMolds.length; m++) {
      const list = buckets[m];
      if (list.length === 0) continue;
      const rockInst = new THREE.InstancedMesh(smallRockMolds[m], smallRockMat, list.length);
      rockInst.castShadow = true;
      rockInst.receiveShadow = true;

      for (let i = 0; i < list.length; i++) {
        const rk = list[i];
        const gy = groundMinY(rk.x, rk.z, Math.max(rk.scaleX, rk.scaleZ) * 0.55);
        // Seat rock base firmly inside sand dunes so nothing floats
        dummy.position.set(rk.x, gy + rk.scaleY * 0.04 - 0.18, rk.z);
        dummy.rotation.set(rk.pitch * 0.75, rk.yaw, rk.pitch * 0.45);
        dummy.scale.set(rk.scaleX, rk.scaleY, rk.scaleZ);
        dummy.updateMatrix();
        rockInst.setMatrixAt(i, dummy.matrix);
        col.setHex(rk.color);
        rockInst.setColorAt(i, col);
      }
      rockInst.instanceMatrix.needsUpdate = true;
      if (rockInst.instanceColor) rockInst.instanceColor.needsUpdate = true;
      rockInst.computeBoundingSphere();
      group.add(rockInst);
    }
  }

  // 3. Dry Scrub & Small Arid Desert Bushes (InstancedMesh, preserved)
  if (layout.scrubs.length > 0) {
    const scrubGeo = buildDryScrubGeometry();
    disposableGeos.push(scrubGeo);

    const scrubMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
    });
    disposableMats.push(scrubMat);

    const scrubInst = new THREE.InstancedMesh(scrubGeo, scrubMat, layout.scrubs.length);
    scrubInst.receiveShadow = true;
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    for (let i = 0; i < layout.scrubs.length; i++) {
      const sc = layout.scrubs[i];
      const gy = groundHeightAt(sc.x, sc.z);
      dummy.position.set(sc.x, gy - 0.08, sc.z);
      dummy.rotation.set(0, sc.yaw, 0);
      dummy.scale.set(sc.scale, sc.scale * (0.85 + seeded(i * 11) * 0.3), sc.scale);
      dummy.updateMatrix();
      scrubInst.setMatrixAt(i, dummy.matrix);
      col.setHex(sc.color);
      scrubInst.setColorAt(i, col);
    }
    scrubInst.instanceMatrix.needsUpdate = true;
    if (scrubInst.instanceColor) scrubInst.instanceColor.needsUpdate = true;
    scrubInst.computeBoundingSphere();
    group.add(scrubInst);
  }

  // 4. Stylized 3D Cacti (matte desert green with rib highlights, preserved)
  const cactusBodyMat = new THREE.MeshLambertMaterial({
    color: 0x527347
  });
  const cactusRibMat = new THREE.MeshLambertMaterial({
    color: 0x678855
  });
  disposableMats.push(cactusBodyMat, cactusRibMat);

  for (let i = 0; i < layout.cacti.length; i++) {
    const c = layout.cacti[i];
    const cactusGroup = buildStylizedCactusGroup(c.armCount, c.seed, cactusBodyMat, cactusRibMat);
    const gy = groundHeightAt(c.x, c.z);
    cactusGroup.position.set(c.x, gy - 0.14, c.z);
    cactusGroup.rotation.y = c.yaw;
    cactusGroup.scale.setScalar(c.scale);
    group.add(cactusGroup);
  }

  // 5. Giant Sun-Bleached Animal Fossils (4 widely spaced landmarks half-buried in dunes, preserved)
  const boneMat = new THREE.MeshLambertMaterial({
    color: 0xdfd5be
  });
  const darkBoneMat = new THREE.MeshLambertMaterial({
    color: 0xc2b396
  });
  const hollowMat = new THREE.MeshLambertMaterial({
    color: 0x3b3228
  });
  disposableMats.push(boneMat, darkBoneMat, hollowMat);

  for (let i = 0; i < layout.fossils.length; i++) {
    const f = layout.fossils[i];
    const fossilGroup =
      f.kind === 'ribcage'
        ? buildGiantRibcageFossil(boneMat, darkBoneMat)
        : buildGiantSkullFossil(boneMat, darkBoneMat, hollowMat);
    const gy = groundMinY(f.x, f.z, f.colliderRadius * 0.9);
    fossilGroup.position.set(f.x, gy - 0.12, f.z);
    fossilGroup.rotation.y = f.yaw;
    fossilGroup.scale.setScalar(f.scale);
    group.add(fossilGroup);
  }

  // 5b. O Juiz Setpiece (sandstone seat rock, open burlap weapon sack, chained fallen dwarf corpse)
  // Purely aesthetic props synced precisely to real dune groundHeightAt(); zero PointLights.
  {
    const seatGroup = new THREE.Group();
    seatGroup.name = 'desert_judge_seat_setpiece';
    const sx = JUDGE_SEAT_CENTER.x;
    const sz = JUDGE_SEAT_CENTER.z;
    const sYaw = JUDGE_SEAT_CENTER.yaw;
    const cosY = Math.cos(sYaw);
    const sinY = Math.sin(sYaw);
    const toWorld = (lx: number, lz: number): [number, number] => [
      sx + lx * cosY + lz * sinY,
      sz - lx * sinY + lz * cosY,
    ];
    const seatGroundY = groundHeightAt(sx, sz);

    // 1) Irregular weathered sandstone seat rock (matching desert mountain palette & natural strata)
    const seatMat = new THREE.MeshLambertMaterial({
      color: 0xedd6be,
      map: sandstoneTex.colorTex,
      flatShading: true,
    });
    disposableMats.push(seatMat);

    const mainRockGeo = buildTalusBlockGeometry(91);
    const subRockGeo = buildTalusBlockGeometry(137);
    disposableGeos.push(mainRockGeo, subRockGeo);

    const mainRock = new THREE.Mesh(mainRockGeo, seatMat);
    const [mrX, mrZ] = toWorld(0, -0.36);
    mainRock.position.set(mrX, seatGroundY - 0.10, mrZ);
    mainRock.rotation.y = sYaw + 0.08;
    mainRock.scale.set(0.96, 0.96, 0.72);
    mainRock.castShadow = true;
    mainRock.receiveShadow = true;
    seatGroup.add(mainRock);

    // Flat weathered stone slab cap positioned squarely beneath O Juiz's hips (front rim stops behind calves)
    const topCapGeo = new THREE.CylinderGeometry(0.94, 1.08, 0.22, 9);
    disposableGeos.push(topCapGeo);
    const [tcX, tcZ] = toWorld(0, -0.26);
    const topCap = new THREE.Mesh(topCapGeo, seatMat);
    topCap.position.set(tcX, seatGroundY + JUDGE_SEAT_TOP_Y - 0.15, tcZ);
    topCap.scale.set(1.06, 1, 0.66);
    topCap.rotation.y = sYaw;
    topCap.castShadow = false;
    topCap.receiveShadow = true;
    seatGroup.add(topCap);

    // Side buttress stone slab on the rear-left (well clear of both O Juiz and the weapon sack)
    const [bx, bz] = toWorld(-1.18, -0.78);
    const bRock = new THREE.Mesh(subRockGeo, seatMat);
    bRock.position.set(bx, seatGroundY - 0.12, bz);
    bRock.rotation.set(0.06, sYaw - 0.58, -0.04);
    bRock.scale.set(0.58, 0.56, 0.56);
    bRock.castShadow = false;
    bRock.receiveShadow = true;
    seatGroup.add(bRock);

    // Low rear backrest ridge rock placed cleanly behind O Juiz's back/coat tail
    const [rxBack, rzBack] = toWorld(0.04, -1.06);
    const backRock = new THREE.Mesh(subRockGeo, seatMat);
    backRock.position.set(rxBack, seatGroundY + 0.20, rzBack);
    backRock.rotation.set(-0.14, sYaw + 0.22, 0.05);
    backRock.scale.set(0.98, 0.72, 0.44);
    backRock.castShadow = false;
    backRock.receiveShadow = true;
    seatGroup.add(backRock);

    // 2) Open Burlap Weapon Sack (left side of rock, local -X) clearly separated from the boulder
    const [sackX, sackZ] = toWorld(-2.78, 0.72);
    const sackY =
      Math.max(
        groundHeightAt(sackX, sackZ),
        groundHeightAt(sackX - 0.45, sackZ),
        groundHeightAt(sackX + 0.45, sackZ),
        groundHeightAt(sackX, sackZ + 0.35),
        groundHeightAt(sackX, sackZ - 0.35)
      ) - 0.04;
    const sackGroup = new THREE.Group();
    sackGroup.position.set(sackX, sackY, sackZ);
    sackGroup.rotation.y = sYaw + 0.42;

    // Coarse burlap woven CanvasTexture
    const burlapCanvas = document.createElement('canvas');
    burlapCanvas.width = 128;
    burlapCanvas.height = 128;
    const bCtx = burlapCanvas.getContext('2d')!;
    bCtx.fillStyle = '#8b6f47';
    bCtx.fillRect(0, 0, 128, 128);
    for (let p = 0; p < 128; p += 4) {
      bCtx.fillStyle = p % 8 === 0 ? 'rgba(62, 46, 28, 0.28)' : 'rgba(182, 148, 102, 0.18)';
      bCtx.fillRect(0, p, 128, 2);
      bCtx.fillRect(p, 0, 2, 128);
    }
    const burlapTex = new THREE.CanvasTexture(burlapCanvas);
    burlapTex.wrapS = THREE.RepeatWrapping;
    burlapTex.wrapT = THREE.RepeatWrapping;
    burlapTex.colorSpace = THREE.SRGBColorSpace;
    disposableTex.push(burlapTex);

    const burlapMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      map: burlapTex
    });
    const sackInnerMat = new THREE.MeshLambertMaterial({
      color: 0x261d14,
      side: THREE.DoubleSide,
    });
    const steelBladeMat = new THREE.MeshLambertMaterial({
      color: 0x9aa3ad
    });
    const wornIronMat = new THREE.MeshLambertMaterial({
      color: 0x5c6066
    });
    const darkLeatherMat = new THREE.MeshLambertMaterial({
      color: 0x3b2718
    });
    const brassMat = new THREE.MeshLambertMaterial({
      color: 0x9a7b3f
    });
    disposableMats.push(burlapMat, sackInnerMat, steelBladeMat, wornIronMat, darkLeatherMat, brassMat);

    // Collapsed burlap sack body lying sideways cleanly atop the sand
    const sackBodyGeo = new THREE.SphereGeometry(0.68, 14, 10);
    const sackMouthGeo = new THREE.CylinderGeometry(0.46, 0.56, 0.42, 12, 1, true);
    const sackRimGeo = new THREE.TorusGeometry(0.45, 0.065, 8, 14);
    disposableGeos.push(sackBodyGeo, sackMouthGeo, sackRimGeo);

    const sackBody = new THREE.Mesh(sackBodyGeo, burlapMat);
    sackBody.scale.set(1.32, 0.62, 0.95);
    sackBody.position.set(-0.22, 0.36, 0);
    sackBody.castShadow = false;
    sackBody.receiveShadow = true;
    sackGroup.add(sackBody);

    const sackMouth = new THREE.Mesh(sackMouthGeo, sackInnerMat);
    sackMouth.rotation.z = -Math.PI * 0.44;
    sackMouth.position.set(0.48, 0.38, 0.02);
    sackGroup.add(sackMouth);

    const sackRim = new THREE.Mesh(sackRimGeo, burlapMat);
    sackRim.rotation.y = Math.PI * 0.5;
    sackRim.rotation.x = 0.22;
    sackRim.scale.set(1.05, 0.72, 1);
    sackRim.position.set(0.64, 0.38, 0.02);
    sackRim.castShadow = false;
    sackGroup.add(sackRim);

    // Reusable low-poly weapon blade/guard/hilt geometries
    const swordBladeGeo = new THREE.BoxGeometry(1.18, 0.028, 0.11);
    const daggerBladeGeo = new THREE.BoxGeometry(0.64, 0.024, 0.075);
    const broadBladeGeo = new THREE.BoxGeometry(1.02, 0.036, 0.17);
    const guardGeo = new THREE.BoxGeometry(0.055, 0.05, 0.28);
    const hiltGeo = new THREE.CylinderGeometry(0.032, 0.036, 0.28, 6);
    hiltGeo.rotateZ(Math.PI * 0.5);
    const pommelGeo = new THREE.SphereGeometry(0.048, 6, 6);
    disposableGeos.push(swordBladeGeo, daggerBladeGeo, broadBladeGeo, guardGeo, hiltGeo, pommelGeo);

    const addSackWeapon = (
      kind: 'sword' | 'dagger' | 'broad',
      px: number,
      py: number,
      pz: number,
      rx: number,
      ry: number,
      rz: number,
      iron: boolean
    ) => {
      const wg = new THREE.Group();
      wg.position.set(px, py, pz);
      wg.rotation.set(rx, ry, rz);
      const bladeGeo = kind === 'sword' ? swordBladeGeo : kind === 'dagger' ? daggerBladeGeo : broadBladeGeo;
      const bladeLen = kind === 'sword' ? 1.18 : kind === 'dagger' ? 0.64 : 1.02;
      const blade = new THREE.Mesh(bladeGeo, iron ? wornIronMat : steelBladeMat);
      blade.position.x = bladeLen * 0.5;
      blade.castShadow = false;
      wg.add(blade);
      const guard = new THREE.Mesh(guardGeo, iron ? wornIronMat : brassMat);
      guard.scale.z = kind === 'dagger' ? 0.72 : 1.0;
      wg.add(guard);
      const hilt = new THREE.Mesh(hiltGeo, darkLeatherMat);
      hilt.position.x = -0.15;
      hilt.scale.x = kind === 'dagger' ? 0.78 : 1.0;
      wg.add(hilt);
      const pommel = new THREE.Mesh(pommelGeo, brassMat);
      pommel.position.x = kind === 'dagger' ? -0.26 : -0.30;
      wg.add(pommel);
      sackGroup.add(wg);
    };

    // Protruding tightly out of the open burlap mouth
    addSackWeapon('sword', 0.45, 0.44, -0.12, 0.14, 0.28, 0.26, false);
    addSackWeapon('broad', 0.42, 0.48, 0.08, -0.18, -0.14, 0.36, true);
    addSackWeapon('dagger', 0.52, 0.42, 0.24, 0.22, -0.45, 0.18, false);
    addSackWeapon('sword', 0.46, 0.52, -0.02, 0.05, 0.08, 0.44, true);
    addSackWeapon('dagger', 0.56, 0.32, -0.22, -0.08, 0.58, 0.12, true);
    seatGroup.add(sackGroup);

    // Additional spilled weapons lying flat directly on the dune sand in front of the sack mouth
    const spilledSpecs: Array<{ lx: number; lz: number; yaw: number; kind: 'sword' | 'dagger' | 'broad'; iron: boolean }> = [
      { lx: -1.88, lz: 1.56, yaw: 0.42, kind: 'sword', iron: false },
      { lx: -2.26, lz: 1.98, yaw: -0.68, kind: 'dagger', iron: true },
      { lx: -1.62, lz: 2.04, yaw: 1.18, kind: 'broad', iron: true },
      { lx: -2.58, lz: 1.62, yaw: 0.12, kind: 'dagger', iron: false },
    ];
    for (let i = 0; i < spilledSpecs.length; i++) {
      const sp = spilledSpecs[i];
      const [wx, wz] = toWorld(sp.lx, sp.lz);
      const wy = groundHeightAt(wx, wz) + 0.04;
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      wg.rotation.set(0.03, sYaw + sp.yaw, 0.04);
      const bladeGeo = sp.kind === 'sword' ? swordBladeGeo : sp.kind === 'dagger' ? daggerBladeGeo : broadBladeGeo;
      const bladeLen = sp.kind === 'sword' ? 1.18 : sp.kind === 'dagger' ? 0.64 : 1.02;
      const blade = new THREE.Mesh(bladeGeo, sp.iron ? wornIronMat : steelBladeMat);
      blade.position.x = bladeLen * 0.5;
      blade.castShadow = false;
      blade.receiveShadow = true;
      wg.add(blade);
      const guard = new THREE.Mesh(guardGeo, sp.iron ? wornIronMat : brassMat);
      wg.add(guard);
      const hilt = new THREE.Mesh(hiltGeo, darkLeatherMat);
      hilt.position.x = -0.15;
      wg.add(hilt);
      const pommel = new THREE.Mesh(pommelGeo, brassMat);
      pommel.position.x = -0.29;
      wg.add(pommel);
      seatGroup.add(wg);
    }

    // 3) Fallen lifeless dwarf man (right side of stone, local +X) with iron collar & chain draped on sand
    const [dwarfX, dwarfZ] = toWorld(2.58, 0.92);
    const dwarfY = groundHeightAt(dwarfX, dwarfZ);
    const dwarfGroup = new THREE.Group();
    dwarfGroup.position.set(dwarfX, dwarfY, dwarfZ);
    dwarfGroup.rotation.y = sYaw - 0.58;

    const dwarfSkinMat = new THREE.MeshLambertMaterial({
      color: 0xb9a896
    });
    const dwarfTunicMat = new THREE.MeshLambertMaterial({
      color: 0x5c4736
    });
    const dwarfPantsMat = new THREE.MeshLambertMaterial({
      color: 0x36312d
    });
    const dwarfHairMat = new THREE.MeshLambertMaterial({
      color: 0x4b3828
    });
    const chainIronMat = new THREE.MeshLambertMaterial({
      color: 0x3a3e44
    });
    disposableMats.push(dwarfSkinMat, dwarfTunicMat, dwarfPantsMat, dwarfHairMat, chainIronMat);

    // Compact stocky corpse lying flat on its side/back in the sand
    const dTorsoGeo = new THREE.BoxGeometry(0.46, 0.30, 0.56);
    const dHeadGeo = new THREE.SphereGeometry(0.175, 10, 10);
    const dBeardGeo = new THREE.ConeGeometry(0.135, 0.22, 8);
    const dArmGeo = new THREE.CylinderGeometry(0.072, 0.062, 0.42, 8);
    const dLegGeo = new THREE.CylinderGeometry(0.088, 0.072, 0.40, 8);
    const dBootGeo = new THREE.BoxGeometry(0.13, 0.11, 0.20);
    const collarGeo = new THREE.TorusGeometry(0.145, 0.032, 8, 14);
    const linkGeo = new THREE.TorusGeometry(0.075, 0.02, 6, 10);
    disposableGeos.push(dTorsoGeo, dHeadGeo, dBeardGeo, dArmGeo, dLegGeo, dBootGeo, collarGeo, linkGeo);

    const dTorso = new THREE.Mesh(dTorsoGeo, dwarfTunicMat);
    dTorso.position.set(0, 0.16, 0);
    dTorso.rotation.z = 0.18;
    dTorso.castShadow = true;
    dTorso.receiveShadow = true;
    dwarfGroup.add(dTorso);

    const dHead = new THREE.Mesh(dHeadGeo, dwarfSkinMat);
    dHead.position.set(0.04, 0.18, -0.40);
    dHead.castShadow = true;
    dwarfGroup.add(dHead);

    const dHair = new THREE.Mesh(dHeadGeo, dwarfHairMat);
    dHair.scale.set(1.04, 0.72, 0.92);
    dHair.position.set(0.02, 0.22, -0.46);
    dwarfGroup.add(dHair);

    const dBeard = new THREE.Mesh(dBeardGeo, dwarfHairMat);
    dBeard.rotation.x = Math.PI * 0.56;
    dBeard.rotation.z = -0.35;
    dBeard.position.set(0.11, 0.12, -0.31);
    dwarfGroup.add(dBeard);

    // Sprawled lifeless arms
    const dArmL = new THREE.Mesh(dArmGeo, dwarfTunicMat);
    dArmL.rotation.set(0.12, 0.45, Math.PI * 0.48);
    dArmL.position.set(-0.34, 0.12, -0.10);
    dArmL.castShadow = true;
    dwarfGroup.add(dArmL);

    const dArmR = new THREE.Mesh(dArmGeo, dwarfTunicMat);
    dArmR.rotation.set(-0.18, -0.62, Math.PI * 0.46);
    dArmR.position.set(0.36, 0.11, 0.08);
    dArmR.castShadow = true;
    dwarfGroup.add(dArmR);

    // Short sturdy legs bent weakly on the sand
    const dLegL = new THREE.Mesh(dLegGeo, dwarfPantsMat);
    dLegL.rotation.set(Math.PI * 0.48, -0.18, 0.06);
    dLegL.position.set(-0.14, 0.12, 0.44);
    dLegL.castShadow = true;
    dwarfGroup.add(dLegL);

    const dLegR = new THREE.Mesh(dLegGeo, dwarfPantsMat);
    dLegR.rotation.set(Math.PI * 0.48, 0.32, -0.05);
    dLegR.position.set(0.18, 0.12, 0.43);
    dLegR.castShadow = true;
    dwarfGroup.add(dLegR);

    const dBootL = new THREE.Mesh(dBootGeo, darkLeatherMat);
    dBootL.position.set(-0.19, 0.08, 0.65);
    dBootL.rotation.y = -0.35;
    dwarfGroup.add(dBootL);

    const dBootR = new THREE.Mesh(dBootGeo, darkLeatherMat);
    dBootR.position.set(0.28, 0.08, 0.62);
    dBootR.rotation.y = 0.48;
    dwarfGroup.add(dBootR);

    // Heavy iron collar riveted around the dwarf's neck
    const collar = new THREE.Mesh(collarGeo, chainIronMat);
    collar.position.set(0.03, 0.16, -0.26);
    collar.rotation.y = 0.16;
    collar.castShadow = true;
    dwarfGroup.add(collar);
    seatGroup.add(dwarfGroup);

    // Chain links draping naturally across real dune sand from stone side anchor -> dwarf neck collar
    const [anchorX, anchorZ] = toWorld(1.26, 0.25);
    const [collarWX, collarWZ] = toWorld(2.38, 0.72);
    const linkCount = 13;
    const chainDirX = collarWX - anchorX;
    const chainDirZ = collarWZ - anchorZ;
    const chainYaw = Math.atan2(chainDirX, chainDirZ);
    for (let i = 0; i < linkCount; i++) {
      const t = i / (linkCount - 1);
      const curveArc = Math.sin(t * Math.PI) * 0.34;
      const lx = THREE.MathUtils.lerp(anchorX, collarWX, t) + Math.cos(chainYaw) * curveArc * 0.4;
      const lz = THREE.MathUtils.lerp(anchorZ, collarWZ, t) - Math.sin(chainYaw) * curveArc * 0.4;
      const ly = groundHeightAt(lx, lz) + 0.035 + (i === 0 ? 0.14 : i === linkCount - 1 ? 0.11 : 0);
      const link = new THREE.Mesh(linkGeo, chainIronMat);
      link.position.set(lx, ly, lz);
      link.rotation.set(i % 2 === 0 ? Math.PI * 0.45 : 0.22, chainYaw, i % 2 === 0 ? 0 : Math.PI * 0.5);
      link.castShadow = false;
      seatGroup.add(link);
    }

    // Iron ring bolt hammered into the side of the sandstone seat rock
    const rockRing = new THREE.Mesh(collarGeo, chainIronMat);
    rockRing.scale.setScalar(0.75);
    rockRing.position.set(anchorX, groundHeightAt(anchorX, anchorZ) + 0.26, anchorZ);
    rockRing.rotation.y = sYaw + Math.PI * 0.5;
    seatGroup.add(rockRing);

    group.add(seatGroup);
  }

  // 6. Lightweight Atmospheric Sandstorm (192 wind-blown grains + 20 low dust veils, ZERO PointLights)
  const stormGroup = new THREE.Group();
  stormGroup.name = 'desert_sandstorm_fx';
  stormGroup.visible = false;
  group.add(stormGroup);

  const grainCount = 192;
  const grainPositions = new Float32Array(grainCount * 3);
  const grainColors = new Float32Array(grainCount * 3);
  const grainSizes = new Float32Array(grainCount);
  const grainAlphas = new Float32Array(grainCount);
  const grainParams = new Float32Array(grainCount * 4); // ox, oy, oz, speed

  const grainHalfW = 36;
  const grainHalfD = 30;
  const grainPalette = [
    new THREE.Color(0xf6e6c4), // pale sunlit sand
    new THREE.Color(0xe6c17d), // warm golden-ochre
    new THREE.Color(0xdcc296), // soft translucent beige
  ];

  for (let i = 0; i < grainCount; i++) {
    const ox = (seeded(i * 11 + 1) - 0.5) * grainHalfW * 2;
    const oy = 0.25 + seeded(i * 13 + 2) * 6.2;
    const oz = (seeded(i * 17 + 3) - 0.5) * grainHalfD * 2;
    const spd = 11.5 + seeded(i * 19 + 4) * 10.5;
    grainParams[i * 4 + 0] = ox;
    grainParams[i * 4 + 1] = oy;
    grainParams[i * 4 + 2] = oz;
    grainParams[i * 4 + 3] = spd;

    grainPositions[i * 3 + 0] = 104 + ox;
    grainPositions[i * 3 + 1] = 1.5 + oy;
    grainPositions[i * 3 + 2] = 142 + oz;

    const pal = grainPalette[i % grainPalette.length];
    grainColors[i * 3 + 0] = pal.r;
    grainColors[i * 3 + 1] = pal.g;
    grainColors[i * 3 + 2] = pal.b;

    grainSizes[i] = 0.26 + seeded(i * 23 + 7) * 0.52;
    grainAlphas[i] = 0.32 + seeded(i * 29 + 9) * 0.44;
  }

  const grainGeo = new THREE.BufferGeometry();
  grainGeo.setAttribute('position', new THREE.BufferAttribute(grainPositions, 3));
  grainGeo.setAttribute('aColor', new THREE.BufferAttribute(grainColors, 3));
  grainGeo.setAttribute('aSize', new THREE.BufferAttribute(grainSizes, 1));
  grainGeo.setAttribute('aAlpha', new THREE.BufferAttribute(grainAlphas, 1));
  disposableGeos.push(grainGeo);

  const dustTex = buildDustMoteTexture();
  disposableTex.push(dustTex);

  const grainMat = new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: dustTex },
      uOpacity: { value: 0 },
      uPixelRatio: { value: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1 },
    },
    vertexShader: `
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aAlpha;
      varying vec3 vColor;
      varying float vAlpha;
      uniform float uPixelRatio;
      void main() {
        vColor = aColor;
        vAlpha = aAlpha;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        float dist = max(1.0, -mvPosition.z);
        gl_PointSize = clamp(aSize * uPixelRatio * (340.0 / dist), 1.8, 18.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform float uOpacity;
      varying vec3 vColor;
      varying float vAlpha;
      void main() {
        vec4 texel = texture2D(uMap, gl_PointCoord);
        float alpha = texel.a * vAlpha * uOpacity;
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(vColor * texel.rgb, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
  });
  disposableMats.push(grainMat);

  const dustPoints = new THREE.Points(grainGeo, grainMat);
  dustPoints.frustumCulled = false;
  stormGroup.add(dustPoints);

  // 20 low, wide, very translucent sand dust veils gliding over dune crests and pillars
  const veilTex = buildDustVeilTexture();
  disposableTex.push(veilTex);

  const veilMatLight = new THREE.SpriteMaterial({
    map: veilTex,
    color: 0xf0d6a4,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const veilMatWarm = new THREE.SpriteMaterial({
    map: veilTex,
    color: 0xdebc84,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  disposableMats.push(veilMatLight, veilMatWarm);

  const veilCount = 20;
  const veilHalfW = 42;
  const veilHalfD = 36;
  const veilSprites: THREE.Sprite[] = [];
  const veilOffsets = new Float32Array(veilCount * 4); // ox, oy, oz, speed
  const veilScales = new Float32Array(veilCount * 2); // sx, sy

  for (let i = 0; i < veilCount; i++) {
    const ox = (seeded(i * 31 + 5) - 0.5) * veilHalfW * 2;
    const oy = 0.55 + seeded(i * 37 + 11) * 1.15;
    const oz = (seeded(i * 41 + 17) - 0.5) * veilHalfD * 2;
    const spd = 6.2 + seeded(i * 43 + 23) * 4.8;
    const sx = 8.0 + seeded(i * 47 + 29) * 6.5;
    const sy = 2.0 + seeded(i * 53 + 31) * 1.4;
    veilOffsets[i * 4 + 0] = ox;
    veilOffsets[i * 4 + 1] = oy;
    veilOffsets[i * 4 + 2] = oz;
    veilOffsets[i * 4 + 3] = spd;
    veilScales[i * 2 + 0] = sx;
    veilScales[i * 2 + 1] = sy;

    const sp = new THREE.Sprite(i % 2 === 0 ? veilMatLight : veilMatWarm);
    sp.scale.set(sx, sy, 1);
    sp.frustumCulled = false;
    stormGroup.add(sp);
    veilSprites.push(sp);
  }

  scene.add(group);

  let stormIntensity = 0;
  let windPhase = 0;
  const stormState: SoutheastDesertStormState = { intensity: 0, gust: 0 };

  const update = (
    dt: number,
    elapsed: number,
    focusX: number,
    focusZ: number,
    inDesert: boolean
  ): SoutheastDesertStormState => {
    const targetIntensity = inDesert ? 1 : 0;
    // Smooth ~1.7s fade in/out at desert boundaries
    stormIntensity += (targetIntensity - stormIntensity) * (1 - Math.exp(-1.75 * dt));

    if (!inDesert && stormIntensity < 0.005) {
      stormIntensity = 0;
      stormGroup.visible = false;
      stormState.intensity = 0;
      stormState.gust = 0;
      return stormState;
    }

    // Slow organic wind gust modulation cycling between light breeze and gentle sandy gusts
    const gust = THREE.MathUtils.clamp(
      0.5 + 0.5 * (Math.sin(elapsed * 0.38) * 0.62 + Math.sin(elapsed * 0.91 + 1.4) * 0.38),
      0,
      1
    );
    // Advance wind phase monotonically so particles accelerate/decelerate smoothly with gusts
    windPhase += dt * (0.72 + gust * 0.88);

    stormGroup.visible = true;
    const densityPulse = 0.78 + gust * 0.34;
    grainMat.uniforms.uOpacity.value = Math.min(0.88, stormIntensity * 0.68 * densityPulse);
    veilMatLight.opacity = stormIntensity * (0.095 + gust * 0.048);
    veilMatWarm.opacity = stormIntensity * (0.075 + gust * 0.042);

    const posAttr = grainGeo.attributes.position as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const baseY = groundHeightAt(focusX, focusZ);
    const grainSpanW = grainHalfW * 2;
    const grainSpanD = grainHalfD * 2;

    for (let i = 0; i < grainCount; i++) {
      const spd = grainParams[i * 4 + 3];
      // Fast diagonal sweep (+X / +Z) across the 45-degree camera box
      const rawX = grainParams[i * 4 + 0] + windPhase * spd * 0.94;
      const rawZ = grainParams[i * 4 + 2] + windPhase * spd * 0.34;
      const wx = ((((rawX + grainHalfW) % grainSpanW) + grainSpanW) % grainSpanW) - grainHalfW;
      const wz = ((((rawZ + grainHalfD) % grainSpanD) + grainSpanD) % grainSpanD) - grainHalfD;
      const wobbleY =
        grainParams[i * 4 + 1] +
        Math.sin(elapsed * 1.9 + i * 0.73) * 0.36 +
        Math.cos(elapsed * 1.15 + i * 1.1) * 0.18;

      arr[i * 3 + 0] = focusX + wx;
      arr[i * 3 + 1] = baseY + wobbleY;
      arr[i * 3 + 2] = focusZ + wz;
    }
    posAttr.needsUpdate = true;

    const veilSpanW = veilHalfW * 2;
    const veilSpanD = veilHalfD * 2;
    for (let i = 0; i < veilCount; i++) {
      const spd = veilOffsets[i * 4 + 3];
      const rawX = veilOffsets[i * 4 + 0] + windPhase * spd * 0.94;
      const rawZ = veilOffsets[i * 4 + 2] + windPhase * spd * 0.34;
      const wx = focusX + (((((rawX + veilHalfW) % veilSpanW) + veilSpanW) % veilSpanW) - veilHalfW);
      const wz = focusZ + (((((rawZ + veilHalfD) % veilSpanD) + veilSpanD) % veilSpanD) - veilHalfD);
      const gy = groundHeightAt(wx, wz);
      const bobY = veilOffsets[i * 4 + 1] + Math.sin(elapsed * 0.9 + i * 1.3) * 0.18;
      const sp = veilSprites[i];
      sp.position.set(wx, gy + bobY, wz);
      const stretch = 1 + gust * 0.18;
      sp.scale.set(veilScales[i * 2 + 0] * stretch, veilScales[i * 2 + 1], 1);
    }

    stormState.intensity = stormIntensity;
    stormState.gust = gust;
    return stormState;
  };

  const dispose = (): void => {
    scene.remove(group);
    for (let i = 0; i < disposableGeos.length; i++) disposableGeos[i].dispose();
    for (let i = 0; i < disposableMats.length; i++) disposableMats[i].dispose();
    for (let i = 0; i < disposableTex.length; i++) disposableTex[i].dispose();
  };

  return { group, update, dispose };
}
