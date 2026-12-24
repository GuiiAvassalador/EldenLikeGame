import type { RoadSegment } from './worldMap';
import { getSouthHarborColliders, isPointBlockedForHarbor } from './southHarborData';

export const SOUTH_VILLAGE_NAME = 'Vila da Península Sul';
export const SOUTH_VILLAGE_RARITY = 'rare' as const;

export const SOUTH_VILLAGE_CENTER = { x: -16, z: 238 } as const;
export const SOUTH_VILLAGE_PLAZA = { x: -42, z: 246, radius: 11.5 } as const;
export const SOUTH_VILLAGE_CROSSROADS = { x: -16, z: 234, radius: 9.5 } as const;

/**
 * Organic branching road network across the South Peninsula (inspired by the branching village plan):
 * Main NW-SE spine with wide lateral streets, residential spurs, and open combat loops.
 */
export const SOUTH_VILLAGE_ROADS: RoadSegment[] = [
  // Main Spine (NW entrance -> heart -> SE overlook)
  { x1: -44, z1: 180, x2: -30, z2: 206, width: 7.4 },
  { x1: -30, z1: 206, x2: -16, z2: 234, width: 7.8 },
  { x1: -16, z1: 234, x2: -4, z2: 264, width: 7.8 },
  { x1: -4, z1: 264, x2: 6, z2: 292, width: 6.8 },

  // West Branch, Landmark Plaza & Bridge Approach to Praia Distante
  { x1: -30, z1: 206, x2: -54, z2: 222, width: 6.2 },
  { x1: -16, z1: 234, x2: -42, z2: 246, width: 7.4 },
  { x1: -42, z1: 246, x2: -66, z2: 254, width: 6.8 },
  { x1: -66, z1: 254, x2: -84, z2: 258, width: 6.4 },
  { x1: -42, z1: 246, x2: -30, z2: 274, width: 6.4 },
  { x1: -30, z1: 274, x2: -4, z2: 264, width: 6.4 },

  // East Branch (fanning across the east peninsula lobe toward SE Desert Ruins)
  { x1: -30, z1: 206, x2: 10, z2: 212, width: 6.8 },
  { x1: 10, z1: 212, x2: 38, z2: 216, width: 6.6 },
  { x1: 38, z1: 216, x2: 68, z2: 184, width: 6.0 },
  { x1: -16, z1: 234, x2: 14, z2: 236, width: 6.6 },
  { x1: 14, z1: 236, x2: 38, z2: 216, width: 6.2 },

  // South-East Quarter Branch
  { x1: -4, z1: 264, x2: 18, z2: 268, width: 6.2 },
  { x1: 14, z1: 236, x2: 18, z2: 268, width: 6.0 },
];

export type VillageHouseVariant = 'longhouse' | 'cottage' | 'workshop' | 'hut';

export interface VillageHouseSpec {
  id: string;
  x: number;
  z: number;
  yaw: number; // rotation around Y (front door faces +Z in local space)
  variant: VillageHouseVariant;
  width: number;  // local X span
  depth: number;  // local Z span
  scale: number;
}

export interface VillageLandmarkSpec {
  x: number;
  z: number;
  yaw: number;
  width: number;
  depth: number;
}

export interface VillageFenceRunSpec {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  kind: 'wood' | 'stone';
}

export interface VillageCampfireSpec {
  x: number;
  z: number;
  hasCauldron: boolean;
}

export interface VillageLanternSpec {
  x: number;
  z: number;
  mount: 'barrel' | 'post';
  hasLight: boolean;
}

export interface VillageCartSpec {
  x: number;
  z: number;
  yaw: number;
}

export interface VillageChestSpec {
  id: string;
  x: number;
  z: number;
  yaw: number;
  label: string;
}

export interface VillageBoardwalkSpec {
  x: number;
  z: number;
  yaw: number;
  width: number;
  plankCount: number;
}

/**
 * Primary Village Landmark: Great Stone & Dark-Slate Hall overlooking the West Plaza
 * (equivalent to the large slate-gray building highlighted in the reference town map).
 */
export const SOUTH_VILLAGE_LANDMARK: VillageLandmarkSpec = {
  x: -56.5,
  z: 239.0,
  yaw: 1.18, // Front doors open directly toward the open West Plaza (-42, 246)
  width: 12.6,
  depth: 7.4,
};

/**
 * 2 Rare (Blue) Treasure Chests tucked in rewarding plazas & courtyards across the village.
 */
export const SOUTH_VILLAGE_CHESTS: VillageChestSpec[] = [
  {
    id: 'south_village_chest_hall',
    x: -49.2,
    z: 249.8,
    yaw: 0.72,
    label: 'Baú Raro do Grande Salão',
  },
  {
    id: 'south_village_chest_east',
    x: 34.5,
    z: 225.2,
    yaw: -2.4,
    label: 'Baú Raro do Bairro Leste',
  },
];

/**
 * Helper to check if a world coordinate falls within the South Peninsula village footprint.
 * Covers the vast majority of the South Peninsula (south_plains).
 */
export function isPointInSouthVillage(x: number, z: number): boolean {
  // Multi-lobe union matching the village neighborhoods across the South Peninsula
  const dxMain = (x - -14) / 56;
  const dzMain = (z - 240) / 58;
  if (dxMain * dxMain + dzMain * dzMain <= 1.0) return true;

  const dxWest = (x - -58) / 28;
  const dzWest = (z - 248) / 26;
  if (dxWest * dxWest + dzWest * dzWest <= 1.0) return true;

  const dxEast = (x - 32) / 26;
  const dzEast = (z - 220) / 24;
  if (dxEast * dxEast + dzEast * dzEast <= 1.0) return true;

  const dxSouth = (x - -2) / 34;
  const dzSouth = (z - 278) / 26;
  if (dxSouth * dxSouth + dzSouth * dzSouth <= 1.0) return true;

  return false;
}

/**
 * Computes a smooth 0..1 village elevation flattening factor so streets & houses sit on gentle terrain.
 */
export function getSouthVillageFlattenWeight(x: number, z: number): number {
  const d1 = Math.hypot((x - -14) / 58, (z - 240) / 60);
  const d2 = Math.hypot((x - -58) / 30, (z - 248) / 28);
  const d3 = Math.hypot((x - 32) / 28, (z - 220) / 26);
  const d4 = Math.hypot((x - -2) / 36, (z - 278) / 28);
  const d = Math.min(d1, d2, d3, d4);
  if (d >= 1.15) return 0;
  if (d <= 0.78) return 1;
  const t = (1.15 - d) / (1.15 - 0.78);
  return t * t * (3 - 2 * t);
}

const VARIANT_DIMS: Record<VillageHouseVariant, { width: number; depth: number }> = {
  longhouse: { width: 7.4, depth: 4.5 },
  cottage: { width: 5.8, depth: 4.3 },
  workshop: { width: 6.6, depth: 4.7 },
  hut: { width: 4.9, depth: 3.9 },
};

function seeded(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function segDist(px: number, pz: number, x1: number, z1: number, x2: number, z2: number): number {
  const vx = x2 - x1;
  const vz = z2 - z1;
  const lenSq = vx * vx + vz * vz;
  if (lenSq < 0.0001) return Math.hypot(px - x1, pz - z1);
  const t = Math.max(0, Math.min(1, ((px - x1) * vx + (pz - z1) * vz) / lenSq));
  return Math.hypot(px - (x1 + vx * t), pz - (z1 + vz * t));
}

export interface SouthVillageLayout {
  houses: VillageHouseSpec[];
  landmark: VillageLandmarkSpec;
  fences: VillageFenceRunSpec[];
  campfires: VillageCampfireSpec[];
  lanterns: VillageLanternSpec[];
  carts: VillageCartSpec[];
  boardwalks: VillageBoardwalkSpec[];
  barrels: Array<{ x: number; z: number; scale: number; yaw: number }>;
  crates: Array<{ x: number; z: number; scale: number; yaw: number }>;
  firewood: Array<{ x: number; z: number; yaw: number }>;
  yardTrees: Array<{ x: number; z: number; scale: number; rot: number }>;
  wallGrass: Array<{ x: number; z: number; scale: number; rot: number; color: number }>;
  colliders: Array<{ x: number; z: number; r: number }>;
}

/**
 * Generates rectangular circle-packed collision hulls for an oriented building footprint.
 */
function appendBoxColliders(
  out: Array<{ x: number; z: number; r: number }>,
  cx: number,
  cz: number,
  yaw: number,
  width: number,
  depth: number
): void {
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  const radius = Math.max(1.5, depth * 0.48);
  const usableW = Math.max(0, width - radius * 1.45);
  const steps = Math.max(1, Math.ceil(usableW / (radius * 1.15)) + 1);
  for (let i = 0; i < steps; i++) {
    const lx = steps === 1 ? 0 : -usableW * 0.5 + (i / (steps - 1)) * usableW;
    // Rotate local (lx, 0) by Y rotation `yaw`: x' = lx*cos, z' = -lx*sin
    const wx = cx + lx * cos;
    const wz = cz - lx * sin;
    out.push({ x: wx, z: wz, r: radius });
  }
}

let cachedVillageLayout: SouthVillageLayout | null = null;

/**
 * Deterministically builds the entire South Peninsula Village blueprint:
 * ~38-44 houses aligned organically along both sides of branching streets,
 * 1 monumental slate-roofed Great Hall on an open square, fences, props, boardwalks, and solid colliders.
 * Validates every single placement against terrain walkability & street clearances.
 */
export function getSouthVillageLayout(
  sampleWalkable?: (x: number, z: number) => { isLand: boolean; landValue: number; onBridge: boolean; region: string }
): SouthVillageLayout {
  if (cachedVillageLayout && !sampleWalkable) return cachedVillageLayout;

  const houses: VillageHouseSpec[] = [];
  const colliders: Array<{ x: number; z: number; r: number }> = [];
  const occupied: Array<{ x: number; z: number; r: number }> = [];

  const isLandOk = (x: number, z: number, minLand = 0.52): boolean => {
    if (isPointBlockedForHarbor(x, z, 0.4)) return false;
    if (!sampleWalkable) return true;
    const s = sampleWalkable(x, z);
    return s.isLand && !s.onBridge && s.region === 'south_plains' && s.landValue >= minLand;
  };

  // Reserve landmark hall footprint & front plaza clearance
  const lm = SOUTH_VILLAGE_LANDMARK;
  appendBoxColliders(colliders, lm.x, lm.z, lm.yaw, lm.width, lm.depth);
  occupied.push({ x: lm.x, z: lm.z, r: 8.4 });
  // Reserve front entrance space of Landmark Hall
  const lmFrontX = lm.x + Math.sin(lm.yaw) * 6.5;
  const lmFrontZ = lm.z + Math.cos(lm.yaw) * 6.5;
  occupied.push({ x: lmFrontX, z: lmFrontZ, r: 5.5 });

  // Reserve open plazas & chest spots so streets/squares stay generous for co-op combat
  const openClearances = [
    { x: SOUTH_VILLAGE_PLAZA.x, z: SOUTH_VILLAGE_PLAZA.z, r: 9.2 },
    { x: SOUTH_VILLAGE_CROSSROADS.x, z: SOUTH_VILLAGE_CROSSROADS.z, r: 7.4 },
    { x: -30, z: 206, r: 6.2 },
    { x: -4, z: 264, r: 6.4 },
    { x: 14, z: 236, r: 5.6 },
    { x: 38, z: 216, r: 5.8 },
    ...SOUTH_VILLAGE_CHESTS.map((c) => ({ x: c.x, z: c.z, r: 3.4 })),
  ];

  const overlapsRoad = (x: number, z: number, pad: number): boolean => {
    for (const r of SOUTH_VILLAGE_ROADS) {
      if (segDist(x, z, r.x1, r.z1, r.x2, r.z2) < r.width * 0.5 + pad) {
        return true;
      }
    }
    return false;
  };

  const overlapsOccupied = (x: number, z: number, r: number): boolean => {
    for (const o of occupied) {
      const minD = o.r + r;
      const dx = x - o.x;
      const dz = z - o.z;
      if (dx * dx + dz * dz < minD * minD) return true;
    }
    return false;
  };

  const overlapsOpenSpace = (x: number, z: number, r: number): boolean => {
    for (const o of openClearances) {
      const minD = o.r + r;
      const dx = x - o.x;
      const dz = z - o.z;
      if (dx * dx + dz * dz < minD * minD) return true;
    }
    return false;
  };

  // Generate rows of houses organically lining both sides of every branching village road
  const variants: VillageHouseVariant[] = ['longhouse', 'cottage', 'workshop', 'hut'];
  let lotSeed = 101;
  let houseIdx = 0;

  for (let rIdx = 0; rIdx < SOUTH_VILLAGE_ROADS.length; rIdx++) {
    const road = SOUTH_VILLAGE_ROADS[rIdx];
    // Skip very narrow bridge approach tip & far SE desert transition
    if (rIdx === 7 || rIdx === 12) continue;

    const dx = road.x2 - road.x1;
    const dz = road.z2 - road.z1;
    const len = Math.hypot(dx, dz);
    if (len < 12) continue;

    const dirX = dx / len;
    const dirZ = dz / len;
    // Perpendicular unit vector pointing left/right of road direction
    const perpX = -dirZ;
    const perpZ = dirX;

    const step = 9.4;
    const count = Math.floor((len - 4.5) / step);

    for (let sIdx = 0; sIdx <= count; sIdx++) {
      const distAlong = 3.5 + sIdx * step + (seeded(lotSeed++) - 0.5) * 1.4;
      if (distAlong > len - 2.5) continue;
      const bx = road.x1 + dirX * distAlong;
      const bz = road.z1 + dirZ * distAlong;

      for (const side of [-1, 1] as const) {
        // Leave occasional organic yard/alley gaps between houses (like Image 1)
        if (seeded(lotSeed * 1.7 + rIdx * 13 + sIdx * 7 + side) < 0.14) continue;

        const vRoll = seeded(lotSeed * 2.3 + houseIdx * 5.1);
        const variant: VillageHouseVariant =
          vRoll < 0.28
            ? variants[0]
            : vRoll < 0.58
            ? variants[1]
            : vRoll < 0.8
            ? variants[2]
            : variants[3];
        const dims = VARIANT_DIMS[variant];
        const scale = 0.94 + seeded(lotSeed * 3.1 + 7) * 0.14;
        const w = dims.width * scale;
        const d = dims.depth * scale;

        // Setback from road center so wide street + narrow front yard remain clear
        const setback = road.width * 0.5 + d * 0.5 + 2.35 + seeded(lotSeed * 4.3) * 0.95;
        const hx = bx + perpX * side * setback;
        const hz = bz + perpZ * side * setback;

        // Face the street: front door (+Z local) points along (-perpX * side, -perpZ * side)
        const faceX = -perpX * side;
        const faceZ = -perpZ * side;
        const yaw = Math.atan2(faceX, faceZ) + (seeded(lotSeed * 5.7) - 0.5) * 0.12;

        const checkR = Math.hypot(w * 0.5, d * 0.5) + 0.7;
        if (!isLandOk(hx, hz, 0.51)) continue;
        // Also check 4 corners of the house sit firmly on walkable land
        const cosY = Math.cos(yaw);
        const sinY = Math.sin(yaw);
        let cornersOk = true;
        for (const cx of [-w * 0.45, w * 0.45]) {
          for (const cz of [-d * 0.45, d * 0.45]) {
            const wx = hx + cx * cosY + cz * sinY;
            const wz = hz - cx * sinY + cz * cosY;
            if (!isLandOk(wx, wz, 0.48)) {
              cornersOk = false;
              break;
            }
          }
          if (!cornersOk) break;
        }
        if (!cornersOk) continue;

        if (overlapsRoad(hx, hz, d * 0.48 + 0.6)) continue;
        if (overlapsOpenSpace(hx, hz, Math.max(w, d) * 0.46)) continue;
        if (overlapsOccupied(hx, hz, checkR)) continue;

        houses.push({
          id: `sv_house_${houseIdx++}`,
          x: hx,
          z: hz,
          yaw,
          variant,
          width: w,
          depth: d,
          scale,
        });
        occupied.push({ x: hx, z: hz, r: checkR });
        appendBoxColliders(colliders, hx, hz, yaw, w, d);
      }
    }
  }

  // Boardwalk timber planks laid transversely across muddy stretches of the roads (as in Image 2)
  const boardwalks: VillageBoardwalkSpec[] = [];
  for (let rIdx = 0; rIdx < SOUTH_VILLAGE_ROADS.length; rIdx++) {
    const road = SOUTH_VILLAGE_ROADS[rIdx];
    const dx = road.x2 - road.x1;
    const dz = road.z2 - road.z1;
    const len = Math.hypot(dx, dz);
    if (len < 16) continue;
    const roadYaw = Math.atan2(dx, dz);
    const placements = len > 28 ? [0.3, 0.68] : [0.5];
    for (const frac of placements) {
      const px = road.x1 + dx * frac;
      const pz = road.z1 + dz * frac;
      if (!isLandOk(px, pz, 0.49)) continue;
      boardwalks.push({
        x: px,
        z: pz,
        yaw: roadYaw,
        width: Math.min(3.6, road.width * 0.54),
        plankCount: 6 + ((rIdx * 3 + Math.round(frac * 10)) % 4),
      });
    }
  }

  // Props along facades, yard edges, and intersections
  const fences: VillageFenceRunSpec[] = [];
  const barrels: Array<{ x: number; z: number; scale: number; yaw: number }> = [];
  const crates: Array<{ x: number; z: number; scale: number; yaw: number }> = [];
  const firewood: Array<{ x: number; z: number; yaw: number }> = [];
  const lanterns: VillageLanternSpec[] = [];
  const wallGrass: Array<{ x: number; z: number; scale: number; rot: number; color: number }> = [];

  const grassTints = [0x8ea336, 0x6f8f32, 0x527a2d, 0x658a31, 0x99a63d];
  let propSeed = 401;

  for (let hIdx = 0; hIdx < houses.length; hIdx++) {
    const h = houses[hIdx];
    const cosY = Math.cos(h.yaw);
    const sinY = Math.sin(h.yaw);
    const toWorld = (lx: number, lz: number): [number, number] => [
      h.x + lx * cosY + lz * sinY,
      h.z - lx * sinY + lz * cosY,
    ];

    // Front-corner barrels & heavy crates tucked tight beside facade (out of street traffic)
    const sideSign = hIdx % 2 === 0 ? 1 : -1;
    const [bx, bz] = toWorld(sideSign * (h.width * 0.36), h.depth * 0.5 + 0.55);
    if (!overlapsRoad(bx, bz, 0.55) && isLandOk(bx, bz, 0.49)) {
      barrels.push({
        x: bx,
        z: bz,
        scale: 0.92 + seeded(propSeed++) * 0.18,
        yaw: seeded(propSeed++) * Math.PI * 2,
      });
      // Every ~3rd house gets a warm glowing lantern resting atop the barrel (just like Image 2!)
      if (hIdx % 3 === 0) {
        lanterns.push({
          x: bx,
          z: bz,
          mount: 'barrel',
          hasLight: false,
        });
      }
      // Adjacent heavy crate next to the barrel
      const [cx, cz] = toWorld(sideSign * (h.width * 0.36 - sideSign * 0.92), h.depth * 0.5 + 0.6);
      if (!overlapsRoad(cx, cz, 0.6) && isLandOk(cx, cz, 0.49)) {
        crates.push({
          x: cx,
          z: cz,
          scale: 0.9 + seeded(propSeed++) * 0.2,
          yaw: h.yaw + (seeded(propSeed++) - 0.5) * 0.35,
        });
        colliders.push({ x: (bx + cx) * 0.5, z: (bz + cz) * 0.5, r: 0.85 });
      }
    }

    // Firewood stack tucked along opposite wall
    if (hIdx % 2 === 0) {
      const [fx, fz] = toWorld(-sideSign * (h.width * 0.5 + 0.52), 0.15);
      if (!overlapsRoad(fx, fz, 0.5) && isLandOk(fx, fz, 0.49)) {
        firewood.push({ x: fx, z: fz, yaw: h.yaw + Math.PI * 0.5 });
      }
    }

    // Rustic wooden stake fence or low stone wall framing one side of the front yard
    if (hIdx % 2 === 1) {
      const [f1x, f1z] = toWorld(-h.width * 0.46, h.depth * 0.5 + 1.15);
      const [f2x, f2z] = toWorld(-h.width * 0.08, h.depth * 0.5 + 1.15);
      const midX = (f1x + f2x) * 0.5;
      const midZ = (f1z + f2z) * 0.5;
      if (!overlapsRoad(midX, midZ, 0.65) && !overlapsOpenSpace(midX, midZ, 1.0) && isLandOk(midX, midZ, 0.49)) {
        const kind = hIdx % 4 === 1 ? 'wood' : 'stone';
        fences.push({ x1: f1x, z1: f1z, x2: f2x, z2: f2z, kind });
        colliders.push({ x: midX, z: midZ, r: Math.hypot(f2x - f1x, f2z - f1z) * 0.42 });
      }
    }

    // Tufts of grass & low shrubs hugging house stone walls
    for (let g = 0; g < 4; g++) {
      const sideEdge = g < 2 ? 1 : -1;
      const lx = (seeded(propSeed++) - 0.5) * (h.width + 0.6);
      const lz = sideEdge * (h.depth * 0.5 + 0.35 + seeded(propSeed++) * 0.55);
      const [gx, gz] = toWorld(lx, lz);
      if (!overlapsRoad(gx, gz, 0.2) && isLandOk(gx, gz, 0.48)) {
        wallGrass.push({
          x: gx,
          z: gz,
          scale: 0.8 + seeded(propSeed++) * 0.55,
          rot: seeded(propSeed++) * Math.PI * 2,
          color: grassTints[(hIdx + g) % grassTints.length],
        });
      }
    }
  }

  // Strategic crossroads & plaza lantern posts (only 5 real PointLights total to keep GPU fast!)
  const keyLanternSpots: Array<{ x: number; z: number; hasLight: boolean }> = [
    { x: -46.8, z: 243.5, hasLight: true }, // Landmark Hall left flank
    { x: -49.6, z: 235.8, hasLight: true }, // Landmark Hall right flank
    { x: -12.0, z: 231.0, hasLight: true }, // Central Crossroads
    { x: -26.5, z: 204.2, hasLight: true }, // Northern Village Gate
    { x: -1.5, z: 261.2, hasLight: true },  // Southern Square
    { x: 16.5, z: 232.8, hasLight: false }, // East Quarter
    { x: 35.2, z: 213.4, hasLight: false }, // East Lobe
    { x: -64.5, z: 250.8, hasLight: false }, // West Causeway
  ];
  for (const lp of keyLanternSpots) {
    if (!overlapsRoad(lp.x, lp.z, -0.4) && isLandOk(lp.x, lp.z, 0.49)) {
      lanterns.push({ x: lp.x, z: lp.z, mount: 'post', hasLight: lp.hasLight });
      colliders.push({ x: lp.x, z: lp.z, r: 0.35 });
    }
  }

  // Small campfires with dark iron cauldrons & light smoke at key social hubs (matching Image 2)
  const rawCampfires: VillageCampfireSpec[] = [
    { x: -40.5, z: 251.2, hasCauldron: true }, // Landmark Hall Plaza
    { x: -19.5, z: 238.5, hasCauldron: true }, // Crossroads Square
    { x: 12.2, z: 216.6, hasCauldron: true },  // North-East Market
    { x: -8.6, z: 267.8, hasCauldron: true },  // South Square
    { x: 31.8, z: 219.2, hasCauldron: false }, // East Outpost
  ];
  const campfires: VillageCampfireSpec[] = [];
  for (const cf of rawCampfires) {
    if (isLandOk(cf.x, cf.z, 0.5)) {
      campfires.push(cf);
      colliders.push({ x: cf.x, z: cf.z, r: 0.72 });
    }
  }

  // Wooden carts parked cleanly along street margins & yards
  const rawCarts: VillageCartSpec[] = [
    { x: -37.2, z: 241.0, yaw: 0.45 },
    { x: -24.0, z: 212.5, yaw: -0.6 },
    { x: -9.8, z: 255.0, yaw: 1.9 },
    { x: 22.8, z: 217.5, yaw: 0.2 },
    { x: 8.6, z: 241.6, yaw: -1.4 },
    { x: -51.5, z: 254.0, yaw: 0.85 },
  ];
  const carts: VillageCartSpec[] = [];
  for (const ct of rawCarts) {
    if (isLandOk(ct.x, ct.z, 0.5) && !overlapsOccupied(ct.x, ct.z, 1.8) && !overlapsRoad(ct.x, ct.z, 0.6)) {
      carts.push(ct);
      occupied.push({ x: ct.x, z: ct.z, r: 2.0 });
      colliders.push({ x: ct.x, z: ct.z, r: 1.35 });
    }
  }

  // Scattered green village yard trees (giving the organic leafy clusters seen in Image 1!)
  const yardTrees: Array<{ x: number; z: number; scale: number; rot: number }> = [];
  for (let i = 0; i < 240 && yardTrees.length < 52; i++) {
    const tx = -78 + seeded(i * 19.3 + 811) * 130;
    const tz = 186 + seeded(i * 23.7 + 829) * 116;
    if (!isPointInSouthVillage(tx, tz)) continue;
    if (!isLandOk(tx, tz, 0.5)) continue;
    if (overlapsRoad(tx, tz, 2.2)) continue;
    if (overlapsOpenSpace(tx, tz, 2.2)) continue;
    if (overlapsOccupied(tx, tz, 2.5)) continue;

    const scale = 0.88 + seeded(i * 31.1 + 857) * 0.45;
    yardTrees.push({
      x: tx,
      z: tz,
      scale,
      rot: seeded(i * 41.3 + 877) * Math.PI * 2,
    });
    occupied.push({ x: tx, z: tz, r: 2.6 * scale });
    colliders.push({ x: tx, z: tz, r: 0.58 * scale });
  }

  // Add Rare chest colliders
  for (const ch of SOUTH_VILLAGE_CHESTS) {
    colliders.push({ x: ch.x, z: ch.z, r: 0.72 });
  }

  // Add South Harbor retaining wall, crane, lantern & edge-prop colliders
  const harborColliders = getSouthHarborColliders();
  for (let i = 0; i < harborColliders.length; i++) {
    colliders.push(harborColliders[i]);
  }

  const layout: SouthVillageLayout = {
    houses,
    landmark: lm,
    fences,
    campfires,
    lanterns,
    carts,
    boardwalks,
    barrels,
    crates,
    firewood,
    yardTrees,
    wallGrass,
    colliders,
  };

  if (!sampleWalkable) {
    cachedVillageLayout = layout;
  }
  return layout;
}

/**
 * Returns true if (x, z) falls inside a South Village road, packed-earth plaza,
 * oriented building footprint (Great Hall or houses), boardwalk, campfire, or chest,
 * keeping dense swaying meadow grass strictly outside structures and streets.
 */
export function isPointBlockedForVillageGrass(
  x: number,
  z: number,
  layout: SouthVillageLayout
): boolean {
  // 1. Packed-earth plazas
  for (const plaza of [SOUTH_VILLAGE_PLAZA, SOUTH_VILLAGE_CROSSROADS]) {
    const dx = x - plaza.x;
    const dz = z - plaza.z;
    const r = plaza.radius * 0.9;
    if (dx * dx + dz * dz < r * r) return true;
  }

  // 2. Village muddy streets & branches
  for (let i = 0; i < SOUTH_VILLAGE_ROADS.length; i++) {
    const rd = SOUTH_VILLAGE_ROADS[i];
    if (segDist(x, z, rd.x1, rd.z1, rd.x2, rd.z2) < rd.width * 0.62) {
      return true;
    }
  }

  // 3. Landmark Great Hall exact oriented footprint + stone front steps
  {
    const lm = layout.landmark;
    const dx = x - lm.x;
    const dz = z - lm.z;
    if (dx * dx + dz * dz < 115) {
      const cosY = Math.cos(lm.yaw);
      const sinY = Math.sin(lm.yaw);
      const lx = dx * cosY - dz * sinY;
      const lz = dx * sinY + dz * cosY;
      if (Math.abs(lx) < lm.width * 0.5 + 0.65 && Math.abs(lz) < lm.depth * 0.5 + 0.65) {
        return true;
      }
      if (lz > 0 && lz < lm.depth * 0.5 + 2.6 && Math.abs(lx) < 2.85) {
        return true;
      }
    }
  }

  // 4. All village houses exact oriented footprints + front step/porch
  for (let i = 0; i < layout.houses.length; i++) {
    const h = layout.houses[i];
    const dx = x - h.x;
    const dz = z - h.z;
    if (dx * dx + dz * dz > 42) continue;
    const cosY = Math.cos(h.yaw);
    const sinY = Math.sin(h.yaw);
    const lx = dx * cosY - dz * sinY;
    const lz = dx * sinY + dz * cosY;
    if (Math.abs(lx) < h.width * 0.5 + 0.48 && Math.abs(lz) < h.depth * 0.5 + 0.48) {
      return true;
    }
    if (lz > 0 && lz < h.depth * 0.5 + 1.15 && Math.abs(lx) < 1.25) {
      return true;
    }
  }

  // 5. Campfires & Rare Chests
  for (let i = 0; i < layout.campfires.length; i++) {
    const cf = layout.campfires[i];
    const dx = x - cf.x;
    const dz = z - cf.z;
    if (dx * dx + dz * dz < 1.85 * 1.85) return true;
  }
  for (let i = 0; i < SOUTH_VILLAGE_CHESTS.length; i++) {
    const ch = SOUTH_VILLAGE_CHESTS[i];
    const dx = x - ch.x;
    const dz = z - ch.z;
    if (dx * dx + dz * dz < 1.35 * 1.35) return true;
  }

  // 6. Keep meadow grass off the stone quay & coastal stairways
  if (isPointBlockedForHarbor(x, z, 0.55)) return true;

  return false;
}
