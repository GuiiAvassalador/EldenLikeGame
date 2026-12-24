/**
 * Pure data & mathematical geometry blueprint for the rebuilt organic Dark Fantasy
 * coastal harbor ("Porto da Península Sul") wrapping along the southern coastline
 * of Vila da Península Sul from the west fishermen's cove to the SE breakwater lighthouse.
 *
 * Zero Three.js or worldMap imports so worldMap.ts, terrain.ts, southVillageData.ts,
 * engine.ts, and southHarbor.ts all share a single source of truth without circular deps.
 */

export type SouthHarborZone =
  | 'quay'
  | 'stairs'
  | 'pier'
  | 'catwalk'
  | 'trapiche'
  | 'mole'
  | 'gangplank'
  | 'ship_deck';

/** Axis-aligned rectangle kept for fast broad checks & legacy exports. */
export interface HarborRect {
  x1: number;
  x2: number;
  z1: number;
  z2: number;
  y: number;
  zone: SouthHarborZone;
}

/**
 * Oriented deck segment (centered at cx, cz, rotated by yaw around +Y).
 * Local X spans [-halfW, +halfW], local Z spans [-halfD, +halfD].
 * If yStart/yEnd are provided, elevation interpolates linearly along local Z
 * from -halfD (yStart) to +halfD (yEnd).
 */
export interface HarborOBB {
  id: string;
  cx: number;
  cz: number;
  halfW: number;
  halfD: number;
  yaw: number;
  y: number;
  zone: SouthHarborZone;
  yStart?: number;
  yEnd?: number;
  /** Which local edges are open to adjacent decks (no inset blocking walkability). */
  openNorth?: boolean; // -halfD
  openSouth?: boolean; // +halfD
  openWest?: boolean;  // -halfW
  openEast?: boolean;  // +halfW
  /** Optional surface style hint for the 3D builder & minimap. */
  material: 'stone' | 'wood' | 'cobble' | 'rough_stone';
  /** If true, adds wooden pilings down into the seabed. */
  pilings?: boolean;
  /** If true, adds low safety rail posts along closed sides. */
  railings?: boolean;
}

export interface HarborCollider {
  x: number;
  z: number;
  r: number;
}

export interface HarborPropPlacement {
  x: number;
  z: number;
  y: number;
  rot: number;
  scale: number;
  kind: 'barrel' | 'crate' | 'sack' | 'rope' | 'bollard' | 'anchor' | 'basket';
  collides: boolean;
}

export interface HarborBuildingSpec {
  id: string;
  x: number;
  z: number;
  y: number;
  yaw: number;
  width: number;
  depth: number;
  kind: 'warehouse' | 'fisherman_cabin' | 'lighthouse' | 'stall';
  colorVariant?: number;
}

export interface HarborCraneSpec {
  x: number;
  z: number;
  y: number;
  yaw: number;
  boomLen: number;
}

export interface HarborLanternSpec {
  x: number;
  z: number;
  y: number;
  yaw: number;
  height: number;
}

export interface HarborRowboatSpec {
  x: number;
  z: number;
  yaw: number;
  scale: number;
  phase: number;
}

export interface HarborNetRackSpec {
  x: number;
  z: number;
  y: number;
  yaw: number;
  width: number;
}

export interface HarborBoulderSpec {
  x: number;
  z: number;
  y: number;
  rx: number;
  ry: number;
  rz: number;
  yaw: number;
  moss: boolean;
}

// ---------------------------------------------------------------------------
// Core Harbor Elevation Constants
// IMPORTANT: Matches the rendered ocean plane in terrain.ts (-0.58 ± 0.035)
// so rowboats, foam rings, waterline pilings, and hull sit accurately ON water!
// ---------------------------------------------------------------------------
export const HARBOR_WATER_LEVEL = -0.58;
export const HARBOR_QUAY_Y = 0.72;
export const HARBOR_WEST_QUAY_Y = 0.44;
export const HARBOR_PIER_Y = 0.36;
export const HARBOR_TRAPICHE_Y = 0.16;
export const HARBOR_MOLE_Y = 0.62;
export const HARBOR_SHIP_DECK_Y = 1.04;

// Broad bounding box used by worldMap.ts for seabed carving & water-basin locking
export const HARBOR_BASIN_BOUNDS = {
  xMin: -48,
  xMax: 37,
  zNorthWall: 294.5,
  zBasinEnd: 338.0,
} as const;

// ---------------------------------------------------------------------------
// Oriented Deck Helpers
// ---------------------------------------------------------------------------
export function toOBBLocal(o: HarborOBB, wx: number, wz: number): { lx: number; lz: number } {
  const dx = wx - o.cx;
  const dz = wz - o.cz;
  const c = Math.cos(o.yaw);
  const s = Math.sin(o.yaw);
  // Inverse of Three.js Y rotation (x' = lx*c + lz*s, z' = -lx*s + lz*c)
  return {
    lx: dx * c - dz * s,
    lz: dx * s + dz * c,
  };
}

export function fromOBBLocal(o: HarborOBB, lx: number, lz: number): { x: number; z: number } {
  const c = Math.cos(o.yaw);
  const s = Math.sin(o.yaw);
  return {
    x: o.cx + lx * c + lz * s,
    z: o.cz - lx * s + lz * c,
  };
}

function getOBBY(o: HarborOBB, lz: number): number {
  if (o.yStart !== undefined && o.yEnd !== undefined) {
    const t = Math.max(0, Math.min(1, (lz + o.halfD) / Math.max(0.001, o.halfD * 2)));
    return o.yStart + (o.yEnd - o.yStart) * t;
  }
  return o.y;
}

export function getOBBCorners(o: HarborOBB): Array<{ x: number; z: number }> {
  return [
    fromOBBLocal(o, -o.halfW, -o.halfD),
    fromOBBLocal(o, o.halfW, -o.halfD),
    fromOBBLocal(o, o.halfW, o.halfD),
    fromOBBLocal(o, -o.halfW, o.halfD),
  ];
}

// ---------------------------------------------------------------------------
// 1. Central Curved Stone Promenade & Coastal Ramps (NO straight wall!)
// ---------------------------------------------------------------------------
export const HARBOR_QUAY_SEGMENTS: HarborOBB[] = [
  // West curved shoulder sloping gracefully toward Enseada dos Pescadores
  {
    id: 'quay_west_curve',
    cx: -24.5,
    cz: 296.4,
    halfW: 7.4,
    halfD: 4.9,
    yaw: 0.28,
    y: HARBOR_QUAY_Y,
    zone: 'quay',
    material: 'cobble',
    openNorth: true,
    openSouth: true,
    openEast: true,
    openWest: true,
  },
  // Broad Central Calçadão / Praça do Cais (main hub with warehouse & stalls)
  {
    id: 'quay_center_plaza',
    cx: -6.5,
    cz: 297.2,
    halfW: 13.8,
    halfD: 5.5,
    yaw: -0.05,
    y: HARBOR_QUAY_Y,
    zone: 'quay',
    material: 'cobble',
    openNorth: true,
    openSouth: true,
    openEast: true,
    openWest: true,
  },
  // South-Central quay bulge receiving main village spine road (x≈6, z≈292)
  {
    id: 'quay_main_bulge',
    cx: 8.8,
    cz: 298.2,
    halfW: 10.6,
    halfD: 5.8,
    yaw: -0.14,
    y: HARBOR_QUAY_Y,
    zone: 'quay',
    material: 'cobble',
    openNorth: true,
    openSouth: true,
    openEast: true,
    openWest: true,
  },
  // East coastal shoulder bending toward the stone breakwater mole
  {
    id: 'quay_east_shoulder',
    cx: 20.6,
    cz: 298.8,
    halfW: 5.8,
    halfD: 4.8,
    yaw: -0.46,
    y: HARBOR_QUAY_Y,
    zone: 'quay',
    material: 'cobble',
    openNorth: true,
    openSouth: true,
    openEast: true,
    openWest: true,
  },
  // Lowered West Cove landing terrace (Enseada dos Pescadores)
  {
    id: 'quay_west_cove',
    cx: -32.8,
    cz: 298.6,
    halfW: 5.2,
    halfD: 4.2,
    yaw: 0.44,
    y: HARBOR_WEST_QUAY_Y,
    zone: 'quay',
    material: 'rough_stone',
    openNorth: true,
    openSouth: true,
    openEast: true,
    openWest: true,
  },
];

// Wide stone stairways & ramps organically blending village dirt streets -> quay
export const HARBOR_STAIR_RAMPS: HarborOBB[] = [
  // West village access path descending smoothly toward warehouse square & cove
  {
    id: 'ramp_village_west',
    cx: -21.2,
    cz: 290.8,
    halfW: 4.2,
    halfD: 2.8,
    yaw: 0.28,
    y: HARBOR_QUAY_Y,
    yStart: 1.05,
    yEnd: HARBOR_QUAY_Y,
    zone: 'stairs',
    material: 'stone',
    openNorth: true,
    openSouth: true,
    openEast: true,
    openWest: true,
  },
  // Central wide plaza ramp continuing the village main spine road (x≈6, z≈292)
  {
    id: 'ramp_village_main',
    cx: 5.2,
    cz: 291.2,
    halfW: 6.2,
    halfD: 3.1,
    yaw: -0.06,
    y: HARBOR_QUAY_Y,
    yStart: 1.04,
    yEnd: HARBOR_QUAY_Y,
    zone: 'stairs',
    material: 'stone',
    openNorth: true,
    openSouth: true,
    openEast: true,
    openWest: true,
  },
  // East gentle ramp descending from the SE village branch
  {
    id: 'ramp_village_east',
    cx: 17.6,
    cz: 292.6,
    halfW: 4.0,
    halfD: 2.9,
    yaw: -0.32,
    y: HARBOR_QUAY_Y,
    yStart: 0.96,
    yEnd: HARBOR_QUAY_Y,
    zone: 'stairs',
    material: 'stone',
    openNorth: true,
    openSouth: true,
    openEast: true,
    openWest: true,
  },
  // Step ramp from west quay shoulder (0.72) down to west fishermen's terrace (0.44)
  {
    id: 'ramp_west_cove_step',
    cx: -28.6,
    cz: 297.2,
    halfW: 2.4,
    halfD: 2.5,
    yaw: 1.18,
    y: HARBOR_WEST_QUAY_Y,
    yStart: HARBOR_QUAY_Y,
    yEnd: HARBOR_WEST_QUAY_Y,
    zone: 'stairs',
    material: 'stone',
    openNorth: true,
    openSouth: true,
    openEast: true,
    openWest: true,
  },
];

// ---------------------------------------------------------------------------
// 2. West Coast — Enseada dos Pescadores (Lowered L-shaped Wooden Trapiche)
// ---------------------------------------------------------------------------
export const HARBOR_TRAPICHE_SEGMENTS: HarborOBB[] = [
  // Sloped wooden ramp from west stone terrace (0.44) down to lowered trapiche (0.16)
  {
    id: 'trapiche_ramp',
    cx: -33.2,
    cz: 302.5,
    halfW: 2.35,
    halfD: 2.1,
    yaw: 0.25,
    y: HARBOR_TRAPICHE_Y,
    yStart: HARBOR_WEST_QUAY_Y,
    yEnd: HARBOR_TRAPICHE_Y,
    zone: 'stairs',
    material: 'wood',
    pilings: true,
    openNorth: true,
    openSouth: true,
  },
  // North-West leg hugging Fisherman's Cabin porch
  {
    id: 'trapiche_cabin_arm',
    cx: -35.8,
    cz: 300.6,
    halfW: 3.1,
    halfD: 2.15,
    yaw: 0.56,
    y: HARBOR_TRAPICHE_Y,
    zone: 'trapiche',
    material: 'wood',
    pilings: true,
    openEast: true,
    openSouth: true,
    openNorth: true,
  },
  // Main lowered leg curving out into the calm fishermen's cove
  {
    id: 'trapiche_outer_leg',
    cx: -32.2,
    cz: 308.4,
    halfW: 2.35,
    halfD: 5.4,
    yaw: -0.18,
    y: HARBOR_TRAPICHE_Y,
    zone: 'trapiche',
    material: 'wood',
    pilings: true,
    openNorth: true,
    openSouth: true,
    openEast: true,
  },
  // Lower "L" return elbow extending east toward moored rowboats & net racks
  {
    id: 'trapiche_elbow',
    cx: -27.2,
    cz: 313.2,
    halfW: 4.5,
    halfD: 2.25,
    yaw: -0.06,
    y: HARBOR_TRAPICHE_Y,
    zone: 'trapiche',
    material: 'wood',
    pilings: true,
    openWest: true,
    openNorth: true,
  },
];

// ---------------------------------------------------------------------------
// 3. Asymmetric Interconnected Wooden Dock Network & Angled Catwalk
// ---------------------------------------------------------------------------
export const HARBOR_PIER_SEGMENTS: HarborOBB[] = [
  // Ramp from Central Quay (0.72) -> West-Center Service Jetty (0.36)
  {
    id: 'pier_west_ramp',
    cx: -14.2,
    cz: 302.4,
    halfW: 2.55,
    halfD: 1.8,
    yaw: -0.2,
    y: HARBOR_PIER_Y,
    yStart: HARBOR_QUAY_Y,
    yEnd: HARBOR_PIER_Y,
    zone: 'stairs',
    material: 'wood',
    pilings: true,
    openNorth: true,
    openSouth: true,
  },
  // West-Center Angled Service Jetty (creates sheltered dark cove basin!)
  {
    id: 'pier_west_jetty',
    cx: -15.4,
    cz: 308.4,
    halfW: 2.75,
    halfD: 5.6,
    yaw: -0.2,
    y: HARBOR_PIER_Y,
    zone: 'pier',
    material: 'wood',
    pilings: true,
    openNorth: true,
    openSouth: true,
    openEast: true,
  },
  // Angled Diagonal Catwalk / Passarela linking West-Center Jetty -> Main Cargo Platform
  {
    id: 'catwalk_diagonal',
    cx: -6.8,
    cz: 313.4,
    halfW: 7.4,
    halfD: 1.95,
    yaw: -0.14,
    y: HARBOR_PIER_Y,
    zone: 'catwalk',
    material: 'wood',
    pilings: true,
    railings: true,
    openWest: true,
    openEast: true,
  },
  // Ramp from Main Quay Bulge (0.72) -> Main Cargo Pier (0.36)
  {
    id: 'pier_main_ramp',
    cx: 6.4,
    cz: 303.2,
    halfW: 3.45,
    halfD: 1.8,
    yaw: -0.05,
    y: HARBOR_PIER_Y,
    yStart: HARBOR_QUAY_Y,
    yEnd: HARBOR_PIER_Y,
    zone: 'stairs',
    material: 'wood',
    pilings: true,
    openNorth: true,
    openSouth: true,
  },
  // Main Wide Cargo Pier spine (gentle angle, wide combat corridor!)
  {
    id: 'pier_main_spine',
    cx: 6.2,
    cz: 309.6,
    halfW: 3.65,
    halfD: 5.8,
    yaw: -0.04,
    y: HARBOR_PIER_Y,
    zone: 'pier',
    material: 'wood',
    pilings: true,
    openNorth: true,
    openSouth: true,
    openWest: true,
    openEast: true,
  },
  // Large Asymmetric "L/T" Cargo Platform alongside the docked ship
  {
    id: 'pier_cargo_platform',
    cx: 8.8,
    cz: 316.2,
    halfW: 9.6,
    halfD: 3.65,
    yaw: -0.03,
    y: HARBOR_PIER_Y,
    zone: 'pier',
    material: 'wood',
    pilings: true,
    openNorth: true,
    openSouth: true,
    openWest: true,
    openEast: true,
  },
  // Short secondary step-bridge linking East Cargo Platform -> SE Stone Breakwater Mole
  {
    id: 'catwalk_to_mole',
    cx: 21.6,
    cz: 313.6,
    halfW: 4.8,
    halfD: 2.0,
    yaw: 0.44,
    y: HARBOR_PIER_Y,
    yStart: HARBOR_PIER_Y,
    yEnd: HARBOR_MOLE_Y,
    zone: 'stairs',
    material: 'wood',
    pilings: true,
    railings: true,
    openWest: true,
    openEast: true,
  },
];

// ---------------------------------------------------------------------------
// 4. SE Stone Breakwater / Molhe de Pedra leading to Watchtower Lighthouse
// ---------------------------------------------------------------------------
export const HARBOR_MOLE_SEGMENTS: HarborOBB[] = [
  {
    id: 'mole_ramp_from_quay',
    cx: 23.6,
    cz: 301.2,
    halfW: 2.65,
    halfD: 2.2,
    yaw: -0.52,
    y: HARBOR_MOLE_Y,
    yStart: HARBOR_QUAY_Y,
    yEnd: HARBOR_MOLE_Y,
    zone: 'stairs',
    material: 'rough_stone',
    openNorth: true,
    openSouth: true,
    openWest: true,
    openEast: true,
  },
  {
    id: 'mole_arm_upper',
    cx: 26.2,
    cz: 305.4,
    halfW: 2.75,
    halfD: 4.6,
    yaw: -0.44,
    y: HARBOR_MOLE_Y,
    zone: 'mole',
    material: 'rough_stone',
    openNorth: true,
    openSouth: true,
    openWest: true,
  },
  {
    id: 'mole_head_terrace',
    cx: 29.0,
    cz: 311.8,
    halfW: 4.2,
    halfD: 4.4,
    yaw: -0.18,
    y: HARBOR_MOLE_Y,
    zone: 'mole',
    material: 'rough_stone',
    openNorth: true,
    openWest: true,
  },
];

// ---------------------------------------------------------------------------
// 5. Wide Sturdy Boarding Gangplank (Main Cargo Platform -> Ship Upper Deck)
// ---------------------------------------------------------------------------
export const HARBOR_GANGPLANK_OBB: HarborOBB = {
  id: 'ship_gangplank',
  cx: 9.2,
  cz: 321.4,
  halfW: 2.15,
  halfD: 2.3,
  yaw: 0.0,
  y: HARBOR_PIER_Y,
  yStart: HARBOR_PIER_Y,
  yEnd: HARBOR_SHIP_DECK_Y,
  zone: 'gangplank',
  material: 'wood',
  railings: true,
  openNorth: true,
  openSouth: true,
};

// Backwards-compatible rect exports used by minimap/terrain code
export const HARBOR_GANGPLANK = {
  x1: HARBOR_GANGPLANK_OBB.cx - HARBOR_GANGPLANK_OBB.halfW,
  x2: HARBOR_GANGPLANK_OBB.cx + HARBOR_GANGPLANK_OBB.halfW,
  z1: HARBOR_GANGPLANK_OBB.cz - HARBOR_GANGPLANK_OBB.halfD,
  z2: HARBOR_GANGPLANK_OBB.cz + HARBOR_GANGPLANK_OBB.halfD,
  y1: HARBOR_PIER_Y,
  y2: HARBOR_SHIP_DECK_Y,
  zone: 'gangplank' as const,
};

// ---------------------------------------------------------------------------
// 6. Large Docked Ship (100% Walkable Upper Deck, East–West Bow = +X)
// ---------------------------------------------------------------------------
export const HARBOR_SHIP = {
  centerX: 6.2,
  centerZ: 327.15,
  sternX: -8.0,
  midStartX: -3.6,
  midEndX: 14.2,
  bowX: 21.8,
  halfWidth: 4.55,
  bulwarkInset: 0.48,
  deckY: HARBOR_SHIP_DECK_Y,
  gangplankGapX1: 7.0,
  gangplankGapX2: 11.4,
} as const;

export function getShipOuterHalfWidthAtX(x: number): number {
  const s = HARBOR_SHIP;
  if (x < s.sternX || x > s.bowX) return 0;
  if (x < s.midStartX) {
    const t = (x - s.sternX) / (s.midStartX - s.sternX);
    return s.halfWidth * (0.44 + 0.56 * Math.sin(t * Math.PI * 0.5));
  }
  if (x <= s.midEndX) {
    return s.halfWidth;
  }
  const t = (x - s.midEndX) / (s.bowX - s.midEndX);
  return s.halfWidth * Math.pow(Math.max(0, 1 - t * t), 0.72);
}

export function getShipWalkableHalfWidthAtX(x: number): number {
  const outer = getShipOuterHalfWidthAtX(x);
  return Math.max(0, outer - HARBOR_SHIP.bulwarkInset);
}

export function isPointOnShipDeck(x: number, z: number, extraPad = 0): boolean {
  const s = HARBOR_SHIP;
  if (x < s.sternX + 0.65 + extraPad || x > s.bowX - 0.9 - extraPad) return false;
  const hw = getShipWalkableHalfWidthAtX(x) - extraPad;
  if (hw <= 0.15) return false;
  return Math.abs(z - s.centerZ) <= hw;
}

// ---------------------------------------------------------------------------
// 7. All Walkable OBB Deck Lists (Unified!)
// ---------------------------------------------------------------------------
export const HARBOR_ALL_OBBS: HarborOBB[] = [
  ...HARBOR_QUAY_SEGMENTS,
  ...HARBOR_STAIR_RAMPS,
  ...HARBOR_TRAPICHE_SEGMENTS,
  ...HARBOR_PIER_SEGMENTS,
  ...HARBOR_MOLE_SEGMENTS,
  HARBOR_GANGPLANK_OBB,
];

// ---------------------------------------------------------------------------
// 8. Harbor Buildings (Warehouse, Fisherman's Cabin, Market Stalls, Lighthouse)
// ---------------------------------------------------------------------------
export const HARBOR_BUILDINGS: HarborBuildingSpec[] = [
  // Central Harbor Warehouse / Galpão Portuário (north side of promenade, facing sea)
  {
    id: 'harbor_warehouse',
    x: -13.2,
    z: 292.6,
    y: HARBOR_QUAY_Y,
    yaw: -0.1,
    width: 9.2,
    depth: 5.0,
    kind: 'warehouse',
  },
  // West Cove Fisherman's Cabin on stilts
  {
    id: 'harbor_fisherman_cabin',
    x: -39.6,
    z: 298.8,
    y: HARBOR_WEST_QUAY_Y + 0.1,
    yaw: 0.56,
    width: 5.8,
    depth: 4.3,
    kind: 'fisherman_cabin',
  },
  // Low Stone & Timber Watchtower / Harbor Lighthouse on SE stone breakwater tip
  {
    id: 'harbor_lighthouse',
    x: 31.4,
    z: 314.0,
    y: HARBOR_MOLE_Y,
    yaw: -0.45,
    width: 4.2,
    depth: 4.2,
    kind: 'lighthouse',
  },
  // 3 Torn-Canvas Fish & Cargo Market Stalls tucked cleanly around Praça do Cais
  {
    id: 'harbor_stall_fish',
    x: -2.4,
    z: 293.3,
    y: HARBOR_QUAY_Y,
    yaw: 0.12,
    width: 4.4,
    depth: 2.5,
    kind: 'stall',
    colorVariant: 0,
  },
  {
    id: 'harbor_stall_rope',
    x: 14.6,
    z: 294.2,
    y: HARBOR_QUAY_Y,
    yaw: -0.34,
    width: 4.0,
    depth: 2.4,
    kind: 'stall',
    colorVariant: 1,
  },
  {
    id: 'harbor_stall_cargo',
    x: 21.6,
    z: 296.8,
    y: HARBOR_QUAY_Y,
    yaw: -0.78,
    width: 3.6,
    depth: 2.2,
    kind: 'stall',
    colorVariant: 2,
  },
];

// ---------------------------------------------------------------------------
// 9. One Well-Proportioned Wooden Cargo Crane (on Main Cargo Platform East)
// ---------------------------------------------------------------------------
export const HARBOR_CRANES: HarborCraneSpec[] = [
  { x: 15.8, z: 316.2, y: HARBOR_PIER_Y, yaw: 2.38, boomLen: 6.4 },
];

// ---------------------------------------------------------------------------
// 10. Fisherman's Wooden Drying Racks with Hanging Nets (West Cove)
// ---------------------------------------------------------------------------
export const HARBOR_NET_RACKS: HarborNetRackSpec[] = [
  { x: -34.2, z: 295.8, y: HARBOR_WEST_QUAY_Y, yaw: 0.52, width: 3.4 },
  { x: -33.4, z: 306.8, y: HARBOR_TRAPICHE_Y, yaw: 1.38, width: 2.8 },
  { x: -24.4, z: 314.7, y: HARBOR_TRAPICHE_Y, yaw: -0.06, width: 2.6 },
];

// ---------------------------------------------------------------------------
// 11. Harbor Lantern Posts (Emissive Amber Glass + Glow Sprite, ZERO PointLight!)
// ---------------------------------------------------------------------------
export const HARBOR_LANTERNS: HarborLanternSpec[] = [
  { x: -29.2, z: 296.4, y: HARBOR_WEST_QUAY_Y, yaw: 0.4, height: 2.75 },
  { x: -19.2, z: 296.8, y: HARBOR_QUAY_Y, yaw: 0.25, height: 3.0 },
  { x: 1.4, z: 294.2, y: HARBOR_QUAY_Y, yaw: 0.0, height: 3.05 },
  { x: 11.4, z: 294.6, y: HARBOR_QUAY_Y, yaw: -0.2, height: 3.05 },
  { x: 22.8, z: 299.6, y: HARBOR_QUAY_Y, yaw: -0.5, height: 2.95 },
  // West Cove trapiche tip
  { x: -29.6, z: 314.4, y: HARBOR_TRAPICHE_Y, yaw: 0.3, height: 2.65 },
  // West-Center jetty end
  { x: -16.8, z: 312.6, y: HARBOR_PIER_Y, yaw: -0.2, height: 2.75 },
  // Main Cargo Platform gangplank flanks
  { x: 6.4, z: 318.8, y: HARBOR_PIER_Y, yaw: 0.1, height: 2.9 },
  { x: 12.2, z: 318.8, y: HARBOR_PIER_Y, yaw: -0.1, height: 2.9 },
  // SE Stone Breakwater approach
  { x: 26.8, z: 309.2, y: HARBOR_MOLE_Y, yaw: -0.4, height: 2.85 },
  // Subtle ship deck stern & bow lanterns (keep 45° camera wide open)
  { x: -5.8, z: 330.3, y: HARBOR_SHIP_DECK_Y, yaw: 1.05, height: 2.1 },
  { x: 15.8, z: 330.1, y: HARBOR_SHIP_DECK_Y, yaw: -0.95, height: 2.1 },
];

// ---------------------------------------------------------------------------
// 12. Small Wooden Rowboats floating ON the real ocean surface (-0.58)
// ---------------------------------------------------------------------------
export const HARBOR_ROWBOATS: HarborRowboatSpec[] = [
  // West cove right beside Fisherman's Cabin
  { x: -39.4, z: 308.6, yaw: 0.42, scale: 1.06, phase: 0.3 },
  // Cove between West trapiche elbow & West-Center jetty
  { x: -22.2, z: 308.4, yaw: -0.26, scale: 0.96, phase: 1.8 },
  // Sheltered basin north of diagonal catwalk
  { x: -6.2, z: 306.8, yaw: 0.18, scale: 1.02, phase: 3.1 },
  // Drifting off the docked ship's stern
  { x: -13.6, z: 326.8, yaw: 0.32, scale: 1.0, phase: 4.5 },
];

// ---------------------------------------------------------------------------
// 13. Rugged Coastal Boulders & Breakwater Rocks (organic coastline framing)
// ---------------------------------------------------------------------------
export const HARBOR_BOULDERS: HarborBoulderSpec[] = [
  // West shoreline rocks softening transition from village grass to cove
  { x: -42.5, z: 294.0, y: HARBOR_WATER_LEVEL + 0.18, rx: 2.4, ry: 1.15, rz: 1.8, yaw: 0.4, moss: true },
  { x: -37.2, z: 293.4, y: HARBOR_WATER_LEVEL + 0.25, rx: 1.6, ry: 0.85, rz: 1.3, yaw: 1.1, moss: true },
  { x: -44.6, z: 299.2, y: HARBOR_WATER_LEVEL + 0.05, rx: 2.1, ry: 0.95, rz: 1.7, yaw: 2.0, moss: true },
  { x: -29.0, z: 293.5, y: HARBOR_QUAY_Y - 0.18, rx: 1.5, ry: 0.72, rz: 1.1, yaw: 0.7, moss: true },
  // Quay shoreline pockets
  { x: -20.6, z: 301.8, y: HARBOR_WATER_LEVEL + 0.12, rx: 1.5, ry: 0.78, rz: 1.25, yaw: 0.2, moss: true },
  { x: -0.6, z: 302.4, y: HARBOR_WATER_LEVEL + 0.08, rx: 1.3, ry: 0.65, rz: 1.15, yaw: 1.5, moss: true },
  { x: 18.8, z: 302.8, y: HARBOR_WATER_LEVEL + 0.15, rx: 1.8, ry: 0.88, rz: 1.4, yaw: -0.4, moss: true },
  // Seaward flank of SE stone breakwater mole (rugged Dark Fantasy rock armoring)
  { x: 27.6, z: 301.0, y: HARBOR_WATER_LEVEL + 0.22, rx: 2.3, ry: 1.1, rz: 1.9, yaw: 0.3, moss: true },
  { x: 30.8, z: 305.2, y: HARBOR_WATER_LEVEL + 0.28, rx: 2.5, ry: 1.28, rz: 2.0, yaw: 1.2, moss: true },
  { x: 32.8, z: 309.8, y: HARBOR_WATER_LEVEL + 0.2, rx: 2.1, ry: 1.05, rz: 1.8, yaw: 2.1, moss: true },
  { x: 35.0, z: 314.8, y: HARBOR_WATER_LEVEL + 0.22, rx: 2.4, ry: 1.25, rz: 2.1, yaw: -0.8, moss: true },
  { x: 32.6, z: 318.2, y: HARBOR_WATER_LEVEL + 0.14, rx: 2.2, ry: 1.0, rz: 1.9, yaw: 0.6, moss: false },
  { x: 28.0, z: 317.4, y: HARBOR_WATER_LEVEL + 0.08, rx: 1.7, ry: 0.82, rz: 1.4, yaw: 1.9, moss: true },
];

// ---------------------------------------------------------------------------
// 14. Rich Harbor Props (tucked tight along edges so combat lanes stay wide!)
// ---------------------------------------------------------------------------
export const HARBOR_PROPS: HarborPropPlacement[] = [
  // Warehouse cargo overhang cluster
  { x: -17.0, z: 295.6, y: HARBOR_QUAY_Y, rot: 0.35, scale: 1.02, kind: 'crate', collides: true },
  { x: -15.6, z: 295.4, y: HARBOR_QUAY_Y, rot: 0.9, scale: 0.98, kind: 'barrel', collides: true },
  { x: -14.2, z: 295.8, y: HARBOR_QUAY_Y, rot: 1.2, scale: 1.06, kind: 'sack', collides: true },
  { x: -10.8, z: 295.9, y: HARBOR_QUAY_Y, rot: 0.4, scale: 0.96, kind: 'rope', collides: false },
  { x: -9.4, z: 295.6, y: HARBOR_QUAY_Y, rot: -0.25, scale: 1.0, kind: 'crate', collides: true },

  // Promenade coastal edge bollards, iron anchors & ropes
  { x: -24.2, z: 300.0, y: HARBOR_QUAY_Y, rot: 0.3, scale: 1.0, kind: 'bollard', collides: false },
  { x: -8.6, z: 301.8, y: HARBOR_QUAY_Y, rot: 0.1, scale: 1.0, kind: 'bollard', collides: false },
  { x: -4.2, z: 301.7, y: HARBOR_QUAY_Y, rot: 0.85, scale: 1.12, kind: 'anchor', collides: true },
  { x: 1.8, z: 302.1, y: HARBOR_QUAY_Y, rot: 0.2, scale: 1.0, kind: 'bollard', collides: false },
  { x: 12.6, z: 302.4, y: HARBOR_QUAY_Y, rot: -0.2, scale: 1.0, kind: 'bollard', collides: false },
  { x: 17.6, z: 301.4, y: HARBOR_QUAY_Y, rot: 1.3, scale: 1.0, kind: 'rope', collides: false },

  // Market stall adjacent props
  { x: -4.8, z: 294.6, y: HARBOR_QUAY_Y, rot: 0.5, scale: 0.92, kind: 'basket', collides: false },
  { x: -0.2, z: 294.8, y: HARBOR_QUAY_Y, rot: 1.1, scale: 0.96, kind: 'barrel', collides: true },
  { x: 16.6, z: 295.4, y: HARBOR_QUAY_Y, rot: 0.4, scale: 0.95, kind: 'sack', collides: true },
  { x: 12.8, z: 295.8, y: HARBOR_QUAY_Y, rot: 0.9, scale: 0.92, kind: 'rope', collides: false },

  // West Cove Fisherman's props & baskets
  { x: -35.8, z: 298.8, y: HARBOR_WEST_QUAY_Y, rot: 0.5, scale: 0.98, kind: 'basket', collides: false },
  { x: -34.2, z: 299.6, y: HARBOR_WEST_QUAY_Y, rot: 1.4, scale: 0.95, kind: 'barrel', collides: true },
  { x: -33.4, z: 311.2, y: HARBOR_TRAPICHE_Y, rot: 0.3, scale: 0.92, kind: 'basket', collides: false },
  { x: -25.0, z: 311.8, y: HARBOR_TRAPICHE_Y, rot: 0.8, scale: 0.95, kind: 'rope', collides: false },
  { x: -23.6, z: 313.6, y: HARBOR_TRAPICHE_Y, rot: 0.0, scale: 1.0, kind: 'bollard', collides: false },

  // West-Center Jetty
  { x: -17.2, z: 306.8, y: HARBOR_PIER_Y, rot: 0.4, scale: 0.92, kind: 'barrel', collides: true },
  { x: -13.8, z: 306.2, y: HARBOR_PIER_Y, rot: 1.2, scale: 0.92, kind: 'rope', collides: false },
  { x: -14.2, z: 312.8, y: HARBOR_PIER_Y, rot: 0.0, scale: 1.0, kind: 'bollard', collides: false },

  // Main Cargo Pier & Platform (leave wide gangplank corridor clear!)
  { x: 3.4, z: 307.4, y: HARBOR_PIER_Y, rot: 0.25, scale: 0.95, kind: 'barrel', collides: true },
  { x: 3.5, z: 308.8, y: HARBOR_PIER_Y, rot: 1.1, scale: 0.95, kind: 'rope', collides: false },
  { x: 9.0, z: 308.2, y: HARBOR_PIER_Y, rot: -0.35, scale: 0.96, kind: 'crate', collides: true },
  { x: 1.2, z: 314.2, y: HARBOR_PIER_Y, rot: 0.5, scale: 1.02, kind: 'crate', collides: true },
  { x: 2.6, z: 314.0, y: HARBOR_PIER_Y, rot: 0.9, scale: 0.98, kind: 'sack', collides: true },
  { x: 1.6, z: 318.6, y: HARBOR_PIER_Y, rot: 0.0, scale: 1.0, kind: 'bollard', collides: false },
  { x: 14.0, z: 313.6, y: HARBOR_PIER_Y, rot: 0.4, scale: 1.0, kind: 'crate', collides: true },
  { x: 15.6, z: 313.4, y: HARBOR_PIER_Y, rot: 1.2, scale: 1.02, kind: 'barrel', collides: true },
  { x: 17.2, z: 314.0, y: HARBOR_PIER_Y, rot: 0.65, scale: 1.05, kind: 'sack', collides: true },
  { x: 17.4, z: 318.6, y: HARBOR_PIER_Y, rot: 0.1, scale: 1.0, kind: 'bollard', collides: false },

  // SE Stone Breakwater Mole props
  { x: 26.8, z: 314.4, y: HARBOR_MOLE_Y, rot: -0.6, scale: 1.15, kind: 'anchor', collides: true },
  { x: 28.4, z: 310.6, y: HARBOR_MOLE_Y, rot: 0.5, scale: 0.95, kind: 'rope', collides: false },
  { x: 26.2, z: 304.2, y: HARBOR_MOLE_Y, rot: 0.2, scale: 0.96, kind: 'barrel', collides: true },

  // Ship Upper Deck props (strictly hugging low bulwark — center stays wide open!)
  { x: -4.2, z: 323.7, y: HARBOR_SHIP_DECK_Y, rot: 0.35, scale: 0.96, kind: 'barrel', collides: true },
  { x: -2.6, z: 323.6, y: HARBOR_SHIP_DECK_Y, rot: 1.0, scale: 0.92, kind: 'rope', collides: false },
  { x: -3.2, z: 330.6, y: HARBOR_SHIP_DECK_Y, rot: -0.2, scale: 1.02, kind: 'sack', collides: true },
  { x: -1.4, z: 330.5, y: HARBOR_SHIP_DECK_Y, rot: 0.45, scale: 0.96, kind: 'crate', collides: true },
  { x: 2.2, z: 323.5, y: HARBOR_SHIP_DECK_Y, rot: 0.85, scale: 0.94, kind: 'crate', collides: true },
  { x: 4.0, z: 330.5, y: HARBOR_SHIP_DECK_Y, rot: 0.65, scale: 1.0, kind: 'sack', collides: true },
  { x: 5.8, z: 330.6, y: HARBOR_SHIP_DECK_Y, rot: 0.2, scale: 0.96, kind: 'barrel', collides: true },
  { x: 14.4, z: 323.7, y: HARBOR_SHIP_DECK_Y, rot: 0.55, scale: 0.94, kind: 'rope', collides: false },
  { x: 16.2, z: 329.5, y: HARBOR_SHIP_DECK_Y, rot: -0.45, scale: 0.96, kind: 'sack', collides: true },
];

// ---------------------------------------------------------------------------
// 15. Height & Walkability Queries (called by worldMap.ts)
// ---------------------------------------------------------------------------
function evalOBBSurface(o: HarborOBB, x: number, z: number, pad = 0): number | null {
  const { lx, lz } = toOBBLocal(o, x, z);
  if (Math.abs(lx) > o.halfW + pad || Math.abs(lz) > o.halfD + pad) return null;
  return getOBBY(o, lz);
}

/**
 * Returns the harbor deck height and zone at (x, z), or null if outside all structures.
 */
export function getSouthHarborSurfaceAt(
  x: number,
  z: number
): { y: number; zone: SouthHarborZone } | null {
  if (x < -46 || x > 38 || z < 286 || z > 336) return null;

  // Ship deck (highest elevation over water)
  if (isPointOnShipDeck(x, z, -0.35)) {
    return { y: HARBOR_SHIP_DECK_Y, zone: 'ship_deck' };
  }

  // Boarding gangplank
  const gpY = evalOBBSurface(HARBOR_GANGPLANK_OBB, x, z, 0.08);
  if (gpY !== null) {
    return { y: gpY, zone: 'gangplank' };
  }

  // Check wooden piers / catwalk / trapiche / mole / ramps / quay
  // Prioritize ramps slightly on overlaps for smooth slopes, then decks.
  let bestY: number | null = null;
  let bestZone: SouthHarborZone = 'quay';

  for (let i = 0; i < HARBOR_ALL_OBBS.length - 1; i++) {
    const o = HARBOR_ALL_OBBS[i];
    const y = evalOBBSurface(o, x, z, 0.04);
    if (y !== null) {
      if (bestY === null || (o.zone === 'stairs' && bestZone !== 'stairs') || y > bestY) {
        bestY = y;
        bestZone = o.zone;
      }
    }
  }

  if (bestY !== null) return { y: bestY, zone: bestZone };
  return null;
}

/**
 * Strict inset walkability check so players, J2 AI, and enemies stay safely on decks,
 * stairs, catwalks, breakwater, gangplank, and ship without stepping into the sea.
 */
export function isPointInSouthHarborWalkable(x: number, z: number): boolean {
  if (x < -46 || x > 37 || z < 286.5 || z > 334.5) return false;
  const inset = 0.42;

  // Ship deck (stay cleanly inside low bulwark)
  if (isPointOnShipDeck(x, z, 0.34)) return true;

  // Seamless passage across boarding gangplank onto ship deck & cargo platform
  {
    const { lx, lz } = toOBBLocal(HARBOR_GANGPLANK_OBB, x, z);
    if (
      Math.abs(lx) <= HARBOR_GANGPLANK_OBB.halfW - 0.36 &&
      Math.abs(lz) <= HARBOR_GANGPLANK_OBB.halfD + 0.45
    ) {
      return true;
    }
  }

  for (let i = 0; i < HARBOR_ALL_OBBS.length - 1; i++) {
    const o = HARBOR_ALL_OBBS[i];
    const { lx, lz } = toOBBLocal(o, x, z);
    const xMin = o.openWest ? -o.halfW - 0.32 : -o.halfW + inset;
    const xMax = o.openEast ? o.halfW + 0.32 : o.halfW - inset;
    const zMin = o.openNorth ? -o.halfD - 0.38 : -o.halfD + inset;
    const zMax = o.openSouth ? o.halfD + 0.38 : o.halfD - inset;
    if (lx >= xMin && lx <= xMax && lz >= zMin && lz <= zMax) {
      return true;
    }
  }

  return false;
}

/**
 * Locks raw coastal terrain walkability inside the harbor basin so players/enemies
 * can never wade into the coves beneath the docks, trapiche, or ship.
 */
export function isInSouthHarborBasinLock(x: number, z: number): boolean {
  // West fisherman's cove basin
  if (x >= -46 && x <= -20 && z >= 298.5 && z <= 320.0) return true;
  // Main harbor basin (south of curved quay edges)
  if (x >= -24 && x <= 35 && z >= 301.0 && z <= HARBOR_BASIN_BOUNDS.zBasinEnd) return true;
  return false;
}

/**
 * Keeps village houses, fences, carts, yard trees, and meadow grass cleanly clear
 * of the organic harbor promenade, warehouse, stalls, fisherman's cabin, and water.
 */
export function isPointBlockedForHarbor(x: number, z: number, pad = 0): boolean {
  if (x < -46 - pad || x > 37 + pad || z < 286.5 - pad || z > 338 + pad) return false;
  if (z >= 294.5 - pad) return true;

  // Check proximity to village ramps, warehouse, stalls, and cabin
  for (const b of HARBOR_BUILDINGS) {
    const r = Math.hypot(b.width * 0.5, b.depth * 0.5) + 1.4 + pad;
    if (Math.hypot(x - b.x, z - b.z) < r) return true;
  }
  for (const r of HARBOR_STAIR_RAMPS) {
    const { lx, lz } = toOBBLocal(r, x, z);
    if (Math.abs(lx) <= r.halfW + 1.2 + pad && Math.abs(lz) <= r.halfD + 1.2 + pad) return true;
  }
  for (const q of HARBOR_QUAY_SEGMENTS) {
    const { lx, lz } = toOBBLocal(q, x, z);
    if (Math.abs(lx) <= q.halfW + 1.0 + pad && Math.abs(lz) <= q.halfD + 1.0 + pad) return true;
  }
  return false;
}

/**
 * Solid cylinder colliders for warehouse walls, cabin, lighthouse, stalls, crane,
 * lantern posts, net racks, and solid props (leaving every walkway & combat lane open).
 */
export function getSouthHarborColliders(): HarborCollider[] {
  const out: HarborCollider[] = [];

  for (const b of HARBOR_BUILDINGS) {
    if (b.kind === 'lighthouse') {
      out.push({ x: b.x, z: b.z, r: 2.35 });
      continue;
    }
    const c = Math.cos(b.yaw);
    const s = Math.sin(b.yaw);
    const rad = Math.max(0.85, b.depth * 0.44);
    const usableW = Math.max(0, b.width - rad * 1.4);
    const steps = Math.max(2, Math.ceil(usableW / (rad * 1.05)) + 1);
    for (let i = 0; i < steps; i++) {
      const lx = steps === 1 ? 0 : -usableW * 0.5 + (i / (steps - 1)) * usableW;
      out.push({
        x: b.x + lx * c,
        z: b.z - lx * s,
        r: rad,
      });
    }
  }

  for (const cr of HARBOR_CRANES) {
    out.push({ x: cr.x, z: cr.z, r: 0.96 });
  }

  for (const l of HARBOR_LANTERNS) {
    out.push({ x: l.x, z: l.z, r: 0.25 });
  }

  for (const nr of HARBOR_NET_RACKS) {
    const c = Math.cos(nr.yaw);
    const s = Math.sin(nr.yaw);
    out.push({ x: nr.x - nr.width * 0.42 * c, z: nr.z + nr.width * 0.42 * s, r: 0.28 });
    out.push({ x: nr.x + nr.width * 0.42 * c, z: nr.z - nr.width * 0.42 * s, r: 0.28 });
  }

  for (const p of HARBOR_PROPS) {
    if (!p.collides) continue;
    const r =
      p.kind === 'crate'
        ? 0.56 * p.scale
        : p.kind === 'sack'
          ? 0.58 * p.scale
          : p.kind === 'anchor'
            ? 0.62 * p.scale
            : 0.42 * p.scale;
    out.push({ x: p.x, z: p.z, r });
  }

  return out;
}

/**
 * Lightweight smart waypoint routing for J2 AI Partner across the expanded
 * organic harbor (village <-> curved promenade <-> west trapiche <-> catwalk <-> cargo platform <-> gangplank <-> ship <-> breakwater).
 */
export function getSouthHarborBotWaypoint(
  curX: number,
  curZ: number,
  goalX: number,
  goalZ: number
): { x: number; z: number } | null {
  const curSurf = getSouthHarborSurfaceAt(curX, curZ);
  const goalSurf = getSouthHarborSurfaceAt(goalX, goalZ);

  const curZone =
    curSurf?.zone ?? (curZ < 294 && curX > -46 && curX < 36 ? 'village' : 'other');
  const goalZone =
    goalSurf?.zone ?? (goalZ < 294 && goalX > -46 && goalX < 36 ? 'village' : 'other');

  if (curZone === 'other' && goalZone === 'other') return null;

  const isMainHub = (z: string) => z === 'quay' || z === 'stairs' || z === 'village';
  if (curZone === goalZone && (curZone === 'ship_deck' || curZone === 'quay' || curZone === 'trapiche' || curZone === 'mole')) {
    return null;
  }

  // Case A: Heading TO ship deck
  if (goalZone === 'ship_deck') {
    if (curZone === 'gangplank') return { x: 9.2, z: 324.4 };
    if (curZone === 'pier' && curX > -2 && curZ > 312.5) return { x: 9.2, z: 319.2 };
    if (curZone === 'pier' && curX > 2) return { x: 7.4, z: 315.4 };
    if (curZone === 'catwalk' || (curZone === 'pier' && curX <= -2)) return { x: 3.4, z: 314.6 };
    if (curZone === 'trapiche') return { x: -31.8, z: 300.2 };
    if (curZone === 'mole') return { x: 24.4, z: 311.8 };
    if (curZone === 'quay') {
      if (Math.hypot(curX - 6.4, curZ - 301.2) > 4.0) return { x: 6.4, z: 300.4 };
      return { x: 6.4, z: 305.8 };
    }
    // From village -> pass down central plaza ramp (avoiding warehouse/stalls)
    if (curZ < 295.0) {
      if (Math.abs(curX - 5.2) > 4.0) return { x: 5.2, z: 288.2 };
      return { x: 5.8, z: 298.8 };
    }
    return { x: 6.4, z: 304.8 };
  }

  // Case B: Currently ON ship deck, heading off ship
  if (curZone === 'ship_deck') {
    if (goalZone === 'gangplank') return { x: 9.2, z: 321.4 };
    if (Math.abs(curX - 9.2) > 2.6 || curZ > 325.0) return { x: 9.2, z: 324.2 };
    return { x: 9.2, z: 318.2 };
  }

  // Case C: Currently ON gangplank
  if (curZone === 'gangplank') {
    return goalZ > 321.2 ? { x: 9.2, z: 324.5 } : { x: 9.2, z: 317.6 };
  }

  // Case D: Heading TO west trapiche
  if (goalZone === 'trapiche') {
    if (curZone === 'pier' || curZone === 'catwalk') return { x: -14.2, z: 301.2 };
    if (curZone === 'mole') return { x: 21.6, z: 298.6 };
    if (curZone === 'quay') {
      if (curX > -27.5) return { x: -29.0, z: 297.6 };
      return { x: -33.2, z: 303.6 };
    }
    return { x: -21.2, z: 291.2 };
  }

  // Case E: Leaving west trapiche toward main plaza/east
  if (curZone === 'trapiche' && (isMainHub(goalZone) || goalZone === 'pier' || goalZone === 'mole')) {
    return { x: -32.2, z: 298.8 };
  }

  // Case F: Heading TO breakwater mole / lighthouse
  if (goalZone === 'mole') {
    if (curZone === 'pier') return { x: 18.2, z: 315.4 };
    if (curZone === 'quay') return { x: 22.8, z: 300.2 };
    return { x: 17.6, z: 293.0 };
  }

  // Case G: Heading TO pier / cargo platform
  if (goalZone === 'pier') {
    if (goalX < -6) {
      if (curZone === 'quay') return { x: -14.2, z: 302.4 };
      return { x: -14.2, z: 299.6 };
    }
    if (curZone === 'quay') return { x: 6.4, z: 303.2 };
    return { x: 6.2, z: 298.8 };
  }

  // Case H: Leaving pier / catwalk back toward quay or village
  if ((curZone === 'pier' || curZone === 'catwalk') && isMainHub(goalZone)) {
    if (curX < -8) return { x: -14.2, z: 300.2 };
    return { x: 6.4, z: 300.8 };
  }

  return null;
}
