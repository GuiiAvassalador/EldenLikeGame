import { HERO_CLASSES, MELEE_WEAPON_CATEGORIES, RINGS_CATALOG, WEAPONS_CATALOG } from './data';
import {
  DUNGEON_THRESHOLD_X,
  getBiomeAt as mapGetBiomeAt,
  groundHeightAt as mapGroundHeightAt,
  sampleWorldGeo,
} from './worldMap';
import {
  ActiveContract,
  BiomeId,
  CosmeticItem,
  CosmeticSlot,
  DayPhase,
  ElementType,
  EnemyArchetype,
  HeroClassId,
  MeleeWeaponCategory,
  MeleeWeaponCategorySpec,
  Rarity,
  RingItem,
  WeaponItem,
} from './types';

export const MIN_LEVEL = 1;
export const MAX_LEVEL = 12;
export const MAX_ACTIVE_CONTRACTS = 3;

export const DAY_DURATION_SEC = 300; // 5 minutes
export const AFTERNOON_DURATION_SEC = 180; // 3 minutes
export const NIGHT_DURATION_SEC = 300; // 5 minutes
export const FULL_DAY_CYCLE_SEC = DAY_DURATION_SEC + AFTERNOON_DURATION_SEC + NIGHT_DURATION_SEC; // 13 minutes (780s)

export function getBiomeAt(x: number, z: number): BiomeId {
  return mapGetBiomeAt(x, z);
}

export function groundHeightAt(x: number, z: number): number {
  return mapGroundHeightAt(x, z);
}

export function applyCosmeticSlot(
  current: Record<CosmeticSlot, CosmeticItem | null>,
  item: CosmeticItem | null,
  slot: CosmeticSlot
): Record<CosmeticSlot, CosmeticItem | null> {
  return {
    ...current,
    [slot]: item,
  };
}

export function xpRequiredForLevel(level: number): number {
  if (level >= MAX_LEVEL) return 999999;
  return Math.round(90 * Math.pow(1.36, level - 1));
}

export interface ComputedStats {
  maxHp: number;
  maxMp: number;
  attack: number;
  defense: number;
  moveSpeed: number;
  critChance: number;
  lifesteal: number;
  damageReduction: number;
  manaRegen: number;
  attackRange: number;
}

export function computeHeroStats(
  classId: HeroClassId,
  level: number,
  weapon: WeaponItem,
  rings: (RingItem | null)[]
): ComputedStats {
  const def = HERO_CLASSES[classId];
  const clampedLevel = Math.max(MIN_LEVEL, Math.min(MAX_LEVEL, level));
  const lvlDelta = clampedLevel - 1;

  let maxHp = def.maxHpBase + lvlDelta * def.hpPerLevel;
  let maxMp = def.maxMpBase + lvlDelta * def.mpPerLevel;
  const weaponPower = def.isRanged ? weapon.magicBonus : weapon.attackBonus + weapon.magicBonus * 0.4;
  let attack = Math.round(def.attackBase + lvlDelta * def.attackPerLevel + weaponPower);
  const defense = def.defenseBase + Math.floor(lvlDelta * 1.4);
  let moveSpeed = def.moveSpeed;
  let critChance = 0.08 + weapon.critBonus;
  let lifesteal = 0;
  let damageReduction = 0;
  let manaRegen = 0;
  const attackRange = def.attackRange + weapon.rangeBonus;

  for (const ring of rings) {
    if (!ring) continue;
    switch (ring.effect) {
      case 'max_hp':
        maxHp += ring.value;
        break;
      case 'mana_regen':
        manaRegen += ring.value;
        break;
      case 'move_speed':
        moveSpeed += ring.value;
        break;
      case 'lifesteal':
        lifesteal += ring.value;
        break;
      case 'damage_reduction':
        damageReduction = Math.min(0.65, damageReduction + ring.value);
        break;
      case 'crit_chance':
        critChance = Math.min(0.85, critChance + ring.value);
        break;
    }
  }

  return {
    maxHp: Math.round(maxHp),
    maxMp: Math.round(maxMp),
    attack,
    defense,
    moveSpeed,
    critChance,
    lifesteal,
    damageReduction,
    manaRegen,
    attackRange,
  };
}

export function applyXpGain(
  currentLevel: number,
  currentXp: number,
  gainedXp: number
): { level: number; xp: number; leveledUp: boolean } {
  let level = Math.max(MIN_LEVEL, Math.min(MAX_LEVEL, currentLevel));
  let xp = currentXp + Math.max(0, gainedXp);
  let leveledUp = false;

  while (level < MAX_LEVEL) {
    const req = xpRequiredForLevel(level);
    if (xp >= req) {
      xp -= req;
      level += 1;
      leveledUp = true;
    } else {
      break;
    }
  }

  if (level >= MAX_LEVEL) {
    xp = 0;
  }

  return { level, xp, leveledUp };
}

/**
 * Level-up preserves current HP/MP values without regenerating them to max.
 */
export function applyLevelUpResources(
  currentHp: number,
  currentMp: number,
  newMaxHp: number,
  newMaxMp: number
): { hp: number; mp: number } {
  return {
    hp: Math.max(1, Math.min(newMaxHp, Math.round(currentHp))),
    mp: Math.max(0, Math.min(newMaxMp, Math.round(currentMp))),
  };
}

export type EnemyDropCategory = 'gold' | 'item' | 'equipment';

/**
 * Standard enemies drop mostly gold (60%), occasional items/consumables (30%),
 * and rarely equipment (10%).
 */
export function rollEnemyDropCategory(
  roll: number,
  isElite = false,
  isWarden = false
): EnemyDropCategory {
  if (isWarden) {
    if (roll < 0.45) return 'gold';
    if (roll < 0.75) return 'item';
    return 'equipment';
  }
  if (isElite) {
    if (roll < 0.55) return 'gold';
    if (roll < 0.85) return 'item';
    return 'equipment';
  }
  if (roll < 0.6) return 'gold';
  if (roll < 0.9) return 'item';
  return 'equipment';
}

export const ENEMY_GREEN_DROP_CHANCE = 0.05;
export const VAULT_CHEST_BONUS_GRAY_WEAPON_CHANCE = 0.1;

export type ResolvedEnemyLoot =
  | { kind: 'gold' }
  | { kind: 'green_any'; rarity: 'uncommon' }
  | { kind: 'item'; rarity: 'common' | 'uncommon' }
  | { kind: 'equipment'; rarity: Rarity };

/**
 * Resolves enemy drop outcome according to area & archetype rules:
 * - Wolves (`amber_wolf`, `dire_wolf`) drop ONLY gold (never items/equipment).
 * - All other enemies have a 5% chance to drop a random green ('uncommon') item of any type.
 * - In Area 1 ('plains', including Dungeon 1), regular item/equipment drops are strictly gray ('common').
 * - In later biomes, regular drops follow biome/elite/warden rarity scaling.
 */
export function resolveEnemyLootDrop(params: {
  archetype: EnemyArchetype;
  biome: BiomeId;
  region?: string;
  isElite?: boolean;
  isWarden?: boolean;
  greenRoll: number;
  categoryRoll: number;
  rarityRoll: number;
}): ResolvedEnemyLoot {
  if (isWolfArchetype(params.archetype)) {
    return { kind: 'gold' };
  }

  // Deserto do Sudeste (Epic / Purple loot zone): equipment and item drops upgrade to Epic (Purple)
  if (params.region === 'desert_ruins') {
    const category = rollEnemyDropCategory(
      params.categoryRoll,
      Boolean(params.isElite),
      Boolean(params.isWarden)
    );
    if (category === 'gold') {
      return { kind: 'gold' };
    }
    return { kind: 'equipment', rarity: 'epic' };
  }

  if (params.greenRoll < ENEMY_GREEN_DROP_CHANCE) {
    return { kind: 'green_any', rarity: 'uncommon' };
  }

  const category = rollEnemyDropCategory(
    params.categoryRoll,
    Boolean(params.isElite),
    Boolean(params.isWarden)
  );

  if (category === 'gold') {
    return { kind: 'gold' };
  }

  if (category === 'item') {
    return {
      kind: 'item',
      rarity: params.biome === 'plains' ? 'common' : 'uncommon',
    };
  }

  // Area 1 (Blossom Plains & Dungeon 1): regular equipment drops are strictly gray ('common')
  if (params.biome === 'plains') {
    return { kind: 'equipment', rarity: 'common' };
  }

  const r = params.rarityRoll;
  const rarity: Rarity = params.isWarden
    ? r < 0.25
      ? 'epic'
      : 'rare'
    : params.isElite
    ? params.biome === 'volcanic'
      ? r < 0.2
        ? 'epic'
        : 'rare'
      : r < 0.3
      ? 'rare'
      : 'uncommon'
    : params.biome === 'volcanic'
    ? r < 0.25
      ? 'rare'
      : 'uncommon'
    : params.biome === 'frost'
    ? r < 0.3
      ? 'uncommon'
      : 'common'
    : 'common';

  return { kind: 'equipment', rarity };
}

export interface Dungeon1VaultChestLootRoll {
  guaranteedRarity: 'uncommon';
  bonusCommonWeapon: boolean;
}

/**
 * Dungeon 1 final vault chest always yields 1 random green ('uncommon') item
 * and has a 10% chance to also yield an additional gray ('common') weapon.
 */
export function rollDungeon1VaultChestLoot(bonusWeaponRoll: number): Dungeon1VaultChestLootRoll {
  return {
    guaranteedRarity: 'uncommon',
    bonusCommonWeapon: bonusWeaponRoll < VAULT_CHEST_BONUS_GRAY_WEAPON_CHANCE,
  };
}

/**
 * Death penalty rule: dying drops 1 level, never below level 1.
 */
export function applyDeathLevelPenalty(currentLevel: number): number {
  return Math.max(MIN_LEVEL, currentLevel - 1);
}

export function calculateDamage(params: {
  rawAttack: number;
  multiplier?: number;
  defenderDefense: number;
  damageReduction?: number;
  critChance?: number;
  roll?: number;
}): { damage: number; isCrit: boolean } {
  const mult = params.multiplier ?? 1;
  const critChance = params.critChance ?? 0;
  const roll = params.roll ?? Math.random();
  const isCrit = roll < critChance;
  const critMult = isCrit ? 1.65 : 1.0;

  const mitigated = Math.max(
    4,
    params.rawAttack * mult * critMult - params.defenderDefense * 0.55
  );
  const reduction = Math.min(0.75, Math.max(0, params.damageReduction ?? 0));
  const finalDamage = Math.max(2, Math.round(mitigated * (1 - reduction)));
  return { damage: finalDamage, isCrit };
}

export function advanceRunTimer(
  remainingSeconds: number,
  dt: number,
  inDungeon: boolean,
  bossSpawned: boolean
): { nextRemaining: number; shouldSpawnBoss: boolean } {
  if (inDungeon || bossSpawned) {
    return { nextRemaining: remainingSeconds, shouldSpawnBoss: false };
  }
  const next = Math.max(0, remainingSeconds - dt);
  return {
    nextRemaining: next,
    shouldSpawnBoss: next <= 0,
  };
}

export function evaluateRunOutcome(params: {
  bossSpawned: boolean;
  bossHp: number;
  p1Alive: boolean;
  p2Alive: boolean;
}): 'playing' | 'victory' | 'defeat' {
  if (!params.bossSpawned) return 'playing';
  if (params.bossHp <= 0) return 'victory';
  if (!params.p1Alive && !params.p2Alive) return 'defeat';
  return 'playing';
}

export function updateContractProgress(
  contracts: ActiveContract[],
  event: { kind: 'kill'; biome: BiomeId; isElite: boolean } | { kind: 'dungeon_clear'; biome: BiomeId }
): ActiveContract[] {
  return contracts.map((c) => {
    if (c.completed) return c;
    if (event.kind === 'kill') {
      const biomeMatches = c.biome === event.biome;
      if (!biomeMatches) return c;
      if (c.targetType === 'kills' || (c.targetType === 'elites' && event.isElite)) {
        const nextProgress = Math.min(c.targetCount, c.progress + 1);
        return {
          ...c,
          progress: nextProgress,
          completed: nextProgress >= c.targetCount,
        };
      }
    }
    if (event.kind === 'dungeon_clear' && c.targetType === 'dungeon' && c.biome === event.biome) {
      return { ...c, progress: c.targetCount, completed: true };
    }
    return c;
  });
}

export function formatRunClock(seconds: number): string {
  const clamped = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function isHazardZoneAt(x: number, z: number): 'poison' | 'frost' | 'lava' | null {
  if (x > DUNGEON_THRESHOLD_X) return null;
  const s = sampleWorldGeo(x, z);
  if (!s.isLand || s.onBridge) return null;
  if (s.region === 'swamp_forest') {
    const v = Math.sin(x * 0.24) * Math.cos(z * 0.24);
    if (v > 0.64) return 'poison';
  } else if (s.region === 'frost') {
    const v = Math.sin(x * 0.19 + 1.1) * Math.cos(z * 0.21);
    if (v > 0.66) return 'frost';
  } else if (s.region === 'volcanic' || s.region === 'abyss_island') {
    const v = Math.sin(x * 0.22 - 0.7) * Math.sin(z * 0.23 + 0.4);
    if (v > 0.65) return 'lava';
  }
  return null;
}

export function canAcceptContract(
  activeContracts: ActiveContract[],
  contractId: string,
  maxActive = MAX_ACTIVE_CONTRACTS
): { ok: boolean; reason?: string } {
  if (activeContracts.some((c) => c.id === contractId)) {
    return { ok: false, reason: 'Contrato deste local já foi aceito.' };
  }
  const unclaimedCount = activeContracts.filter((c) => !c.claimed).length;
  if (unclaimedCount >= maxActive) {
    return { ok: false, reason: `Limite máximo de ${maxActive} contratos ativos atingido.` };
  }
  return { ok: true };
}

export function getShopInventoryForBiome(biome: BiomeId): {
  weapons: WeaponItem[];
  rings: RingItem[];
} {
  const weaponRarityByBiome: Record<BiomeId, Rarity[]> = {
    plains: ['common', 'uncommon'],
    swamp: ['uncommon', 'rare'],
    frost: ['rare', 'epic'],
    volcanic: ['epic', 'legendary'],
  };
  const ringRarityByBiome: Record<BiomeId, Rarity[]> = {
    plains: ['uncommon'],
    swamp: ['uncommon', 'rare'],
    frost: ['rare', 'epic'],
    volcanic: ['epic', 'legendary'],
  };
  const allowedWeaponRarities = weaponRarityByBiome[biome];
  const allowedRingRarities = ringRarityByBiome[biome];
  const weapons = WEAPONS_CATALOG.filter((w) => allowedWeaponRarities.includes(w.rarity));
  const rings = RINGS_CATALOG.filter((r) => allowedRingRarities.includes(r.rarity));
  return { weapons, rings };
}

export interface DayNightState {
  phase: DayPhase;
  label: string;
  normalizedTime: number; // 0..1 across full 13-min cycle
  cycleSeconds: number; // 0..780
  sunDir: [number, number, number];
  sunElevation: number;
  sunAzimuth: number;
  sunColor: number;
  sunIntensity: number;
  hemiSkyColor: number;
  hemiGroundColor: number;
  hemiIntensity: number;
  rimColor: number;
  rimIntensity: number;
  fogTint: number;
  fogTintWeight: number;
  exposure: number;
  nightFactor: number; // 0 in full day -> 1 in deep night
}

interface DayKeyframe {
  t: number;
  azimuth: number;
  elevation: number;
  sunColor: number;
  sunIntensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  rimColor: number;
  rimIntensity: number;
  fogTint: number;
  fogWeight: number;
  exposure: number;
  nightFactor: number;
}

const DAY_KEYFRAMES: DayKeyframe[] = [
  {
    t: 0,
    azimuth: -1.24,
    elevation: 0.56,
    sunColor: 0xffe4bd,
    sunIntensity: 1.92,
    hemiSky: 0x9ac3f0,
    hemiGround: 0x413326,
    hemiIntensity: 0.88,
    rimColor: 0x7dd3fc,
    rimIntensity: 0.54,
    fogTint: 0x4b627d,
    fogWeight: 0.14,
    exposure: 1.2,
    nightFactor: 0.08,
  },
  {
    t: 55,
    azimuth: -0.78,
    elevation: 0.88,
    sunColor: 0xfff3db,
    sunIntensity: 2.26,
    hemiSky: 0xaad2fc,
    hemiGround: 0x3d3328,
    hemiIntensity: 0.98,
    rimColor: 0x60a5fa,
    rimIntensity: 0.54,
    fogTint: 0x6c93b8,
    fogWeight: 0.06,
    exposure: 1.24,
    nightFactor: 0.0,
  },
  {
    t: 150,
    azimuth: -0.02,
    elevation: 1.18,
    sunColor: 0xfffaf0,
    sunIntensity: 2.42,
    hemiSky: 0xb6dbff,
    hemiGround: 0x42382b,
    hemiIntensity: 1.04,
    rimColor: 0x60a5fa,
    rimIntensity: 0.52,
    fogTint: 0x7ca6cc,
    fogWeight: 0.04,
    exposure: 1.26,
    nightFactor: 0.0,
  },
  {
    t: 285,
    azimuth: 0.78,
    elevation: 0.74,
    sunColor: 0xffe3b0,
    sunIntensity: 2.15,
    hemiSky: 0x9ec1e8,
    hemiGround: 0x443426,
    hemiIntensity: 0.93,
    rimColor: 0xf59e0b,
    rimIntensity: 0.6,
    fogTint: 0x705d54,
    fogWeight: 0.18,
    exposure: 1.22,
    nightFactor: 0.06,
  },
  {
    t: 350,
    azimuth: 1.1,
    elevation: 0.48,
    sunColor: 0xffa64d,
    sunIntensity: 1.85,
    hemiSky: 0xeb8c4c,
    hemiGround: 0x452618,
    hemiIntensity: 0.78,
    rimColor: 0xfb923c,
    rimIntensity: 0.82,
    fogTint: 0xa64e2e,
    fogWeight: 0.46,
    exposure: 1.14,
    nightFactor: 0.3,
  },
  {
    t: 435,
    azimuth: 1.38,
    elevation: 0.27,
    sunColor: 0xff6b2b,
    sunIntensity: 1.38,
    hemiSky: 0xb04a4a,
    hemiGround: 0x331b16,
    hemiIntensity: 0.56,
    rimColor: 0xf97316,
    rimIntensity: 0.88,
    fogTint: 0x6b2c3d,
    fogWeight: 0.64,
    exposure: 1.04,
    nightFactor: 0.56,
  },
  {
    t: 478,
    azimuth: 1.54,
    elevation: 0.2,
    sunColor: 0xc95561,
    sunIntensity: 0.72,
    hemiSky: 0x412d5c,
    hemiGround: 0x161221,
    hemiIntensity: 0.42,
    rimColor: 0x818cf8,
    rimIntensity: 0.72,
    fogTint: 0x22193d,
    fogWeight: 0.76,
    exposure: 0.92,
    nightFactor: 0.84,
  },
  {
    t: 492,
    azimuth: 0.2,
    elevation: 0.35,
    sunColor: 0x6f8ad4,
    sunIntensity: 0.36,
    hemiSky: 0x243463,
    hemiGround: 0x0f1526,
    hemiIntensity: 0.32,
    rimColor: 0x60a5fa,
    rimIntensity: 0.64,
    fogTint: 0x0c132b,
    fogWeight: 0.84,
    exposure: 0.86,
    nightFactor: 0.95,
  },
  {
    t: 515,
    azimuth: -1.06,
    elevation: 0.54,
    sunColor: 0x7aa8ff,
    sunIntensity: 0.72,
    hemiSky: 0x1e356b,
    hemiGround: 0x0c1121,
    hemiIntensity: 0.31,
    rimColor: 0x38bdf8,
    rimIntensity: 0.64,
    fogTint: 0x070e21,
    fogWeight: 0.86,
    exposure: 0.84,
    nightFactor: 1.0,
  },
  {
    t: 630,
    azimuth: 0.0,
    elevation: 0.86,
    sunColor: 0x8cb8ff,
    sunIntensity: 0.82,
    hemiSky: 0x223b78,
    hemiGround: 0x0e1426,
    hemiIntensity: 0.34,
    rimColor: 0x38bdf8,
    rimIntensity: 0.68,
    fogTint: 0x060b1c,
    fogWeight: 0.88,
    exposure: 0.86,
    nightFactor: 1.0,
  },
  {
    t: 745,
    azimuth: 1.06,
    elevation: 0.52,
    sunColor: 0x7ba4ed,
    sunIntensity: 0.7,
    hemiSky: 0x1e3366,
    hemiGround: 0x0d1221,
    hemiIntensity: 0.31,
    rimColor: 0x60a5fa,
    rimIntensity: 0.62,
    fogTint: 0x091024,
    fogWeight: 0.84,
    exposure: 0.85,
    nightFactor: 0.94,
  },
  {
    t: 766,
    azimuth: -0.25,
    elevation: 0.4,
    sunColor: 0xb58bc4,
    sunIntensity: 0.58,
    hemiSky: 0x4b578a,
    hemiGround: 0x211f30,
    hemiIntensity: 0.54,
    rimColor: 0x93c5fd,
    rimIntensity: 0.58,
    fogTint: 0x292f4f,
    fogWeight: 0.52,
    exposure: 1.02,
    nightFactor: 0.5,
  },
  {
    t: 780,
    azimuth: -1.24,
    elevation: 0.56,
    sunColor: 0xffe4bd,
    sunIntensity: 1.92,
    hemiSky: 0x9ac3f0,
    hemiGround: 0x413326,
    hemiIntensity: 0.88,
    rimColor: 0x7dd3fc,
    rimIntensity: 0.54,
    fogTint: 0x4b627d,
    fogWeight: 0.14,
    exposure: 1.2,
    nightFactor: 0.08,
  },
];

function lerpHexColor(a: number, b: number, t: number): number {
  const ar = (a >> 16) & 0xff;
  const ag = (a >> 8) & 0xff;
  const ab = a & 0xff;
  const br = (b >> 16) & 0xff;
  const bg = (b >> 8) & 0xff;
  const bb = b & 0xff;
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return (r << 16) | (g << 8) | bl;
}

export function formatDayPhaseLabel(phase: DayPhase): string {
  if (phase === 'day') return 'Dia';
  if (phase === 'afternoon') return 'Tarde';
  return 'Noite';
}

export function computeDayNightState(cycleElapsedSec: number): DayNightState {
  const cycleSeconds =
    ((cycleElapsedSec % FULL_DAY_CYCLE_SEC) + FULL_DAY_CYCLE_SEC) % FULL_DAY_CYCLE_SEC;

  const phase: DayPhase =
    cycleSeconds < DAY_DURATION_SEC
      ? 'day'
      : cycleSeconds < DAY_DURATION_SEC + AFTERNOON_DURATION_SEC
      ? 'afternoon'
      : 'night';

  let k0 = DAY_KEYFRAMES[0];
  let k1 = DAY_KEYFRAMES[DAY_KEYFRAMES.length - 1];
  for (let i = 0; i < DAY_KEYFRAMES.length - 1; i++) {
    if (cycleSeconds >= DAY_KEYFRAMES[i].t && cycleSeconds <= DAY_KEYFRAMES[i + 1].t) {
      k0 = DAY_KEYFRAMES[i];
      k1 = DAY_KEYFRAMES[i + 1];
      break;
    }
  }

  const span = Math.max(0.0001, k1.t - k0.t);
  const rawT = Math.max(0, Math.min(1, (cycleSeconds - k0.t) / span));
  // Smoothstep for gentle transitions without abrupt lighting jumps
  const t = rawT * rawT * (3 - 2 * rawT);

  const azimuth = k0.azimuth + (k1.azimuth - k0.azimuth) * t;
  const elevation = k0.elevation + (k1.elevation - k0.elevation) * t;

  // Offset Z slightly south so shadows stay readable even at midday
  const cosEl = Math.cos(elevation);
  const rx = Math.sin(azimuth) * cosEl;
  const ry = Math.sin(elevation);
  const rz = Math.cos(azimuth) * cosEl * 0.72 + 0.32;
  const len = Math.max(0.0001, Math.hypot(rx, ry, rz));

  return {
    phase,
    label: formatDayPhaseLabel(phase),
    normalizedTime: cycleSeconds / FULL_DAY_CYCLE_SEC,
    cycleSeconds,
    sunDir: [rx / len, ry / len, rz / len],
    sunElevation: elevation,
    sunAzimuth: azimuth,
    sunColor: lerpHexColor(k0.sunColor, k1.sunColor, t),
    sunIntensity: k0.sunIntensity + (k1.sunIntensity - k0.sunIntensity) * t,
    hemiSkyColor: lerpHexColor(k0.hemiSky, k1.hemiSky, t),
    hemiGroundColor: lerpHexColor(k0.hemiGround, k1.hemiGround, t),
    hemiIntensity: k0.hemiIntensity + (k1.hemiIntensity - k0.hemiIntensity) * t,
    rimColor: lerpHexColor(k0.rimColor, k1.rimColor, t),
    rimIntensity: k0.rimIntensity + (k1.rimIntensity - k0.rimIntensity) * t,
    fogTint: lerpHexColor(k0.fogTint, k1.fogTint, t),
    fogTintWeight: k0.fogWeight + (k1.fogWeight - k0.fogWeight) * t,
    exposure: k0.exposure + (k1.exposure - k0.exposure) * t,
    nightFactor: k0.nightFactor + (k1.nightFactor - k0.nightFactor) * t,
  };
}

export function isWolfArchetype(archetype: EnemyArchetype): boolean {
  return archetype === 'amber_wolf' || archetype === 'dire_wolf';
}

/**
 * Wolves spawn in packs of 3 to 4 strictly in Blossom Plains;
 * the larger grey wolf (dire_wolf) is moderately rarer (~30% per slot).
 */
export function generateWolfPack(
  packSize?: number,
  rollFn: () => number = Math.random
): Array<'amber_wolf' | 'dire_wolf'> {
  const count =
    packSize !== undefined
      ? Math.max(3, Math.min(4, Math.round(packSize)))
      : rollFn() < 0.5
      ? 3
      : 4;
  const pack: Array<'amber_wolf' | 'dire_wolf'> = [];
  let direCount = 0;
  for (let i = 0; i < count; i++) {
    const isDire = rollFn() < 0.3 && direCount < 2;
    if (isDire) {
      direCount++;
      pack.push('dire_wolf');
    } else {
      pack.push('amber_wolf');
    }
  }
  return pack;
}

export type WarriorComboStage = 0 | 1 | 2 | 3;

export const WARRIOR_STAGE_DURATIONS: Record<1 | 2 | 3, number> = {
  1: 0.34,
  2: 0.34,
  3: 0.48,
};

export const WARRIOR_STAGE_HIT_PROGRESS: Record<1 | 2 | 3, number> = {
  1: 0.38,
  2: 0.36,
  3: 0.38,
};

export const WARRIOR_STAGE_DAMAGE_MULT: Record<1 | 2 | 3, number> = {
  1: 1.0,
  2: 1.08,
  3: 1.38,
};

export const WARRIOR_COMBO_WINDOW_SEC = 0.72;

export function nextWarriorComboStage(
  currentStage: WarriorComboStage,
  comboWindowRemaining: number
): 1 | 2 | 3 {
  if (comboWindowRemaining > 0) {
    if (currentStage === 1) return 2;
    if (currentStage === 2) return 3;
  }
  return 1;
}

export function canQueueWarriorCombo(
  currentStage: WarriorComboStage,
  attackAnimTimer: number,
  comboAnimTotal: number
): boolean {
  if (currentStage !== 1 && currentStage !== 2) return false;
  if (attackAnimTimer <= 0 || comboAnimTotal <= 0) return false;
  const progress = 1 - attackAnimTimer / comboAnimTotal;
  return progress >= 0.2;
}

export function getWeaponCategorySpec(weapon: WeaponItem): MeleeWeaponCategorySpec | null {
  if (!weapon.meleeCategory) return null;
  return MELEE_WEAPON_CATEGORIES[weapon.meleeCategory] ?? null;
}

export function getWeaponCategoryModifiers(weapon: WeaponItem): { speedMult: number; damageMult: number } {
  const spec = getWeaponCategorySpec(weapon);
  const baseSpeed = spec ? spec.speedMult : 1.0;
  const baseDamage = spec ? spec.damageMult : 1.0;
  return {
    speedMult: weapon.speedMultOverride ?? baseSpeed,
    damageMult: weapon.damageMultOverride ?? baseDamage,
  };
}

export function getWarriorComboStageDuration(stage: 1 | 2 | 3, weapon: WeaponItem): number {
  const { speedMult } = getWeaponCategoryModifiers(weapon);
  return WARRIOR_STAGE_DURATIONS[stage] / speedMult;
}

export function getMeleeAttackCooldown(baseCooldown: number, weapon: WeaponItem): number {
  const { speedMult } = getWeaponCategoryModifiers(weapon);
  return baseCooldown / speedMult;
}

// ============================================================================
// SOULSLIKE STAMINA (ENERGIA) SYSTEM
// ============================================================================

export const MAX_STAMINA = 100;
export const STAMINA_REGEN_DELAY_SEC = 0.7;
export const STAMINA_REGEN_RATE = 34;
export const STAMINA_ROLL_COST = 18;

export const MELEE_STAMINA_COST_BY_CATEGORY: Record<MeleeWeaponCategory, number> = {
  daggers: 7,
  spear: 12,
  straight_sword: 13,
  axe: 18,
  greatsword: 19,
  hammer: 22,
  greatclub: 24,
};

export function getMeleeAttackStaminaCost(weapon: WeaponItem, comboStage?: 1 | 2 | 3): number {
  const base = weapon.meleeCategory ? MELEE_STAMINA_COST_BY_CATEGORY[weapon.meleeCategory] : 13;
  return comboStage === 3 ? base + 3 : base;
}

// ============================================================================
// HIDDEN ENEMY POISE (POSTURA) SYSTEM
// ============================================================================

export const POISE_REGEN_DELAY_SEC = 4.5;
export const POISE_REGEN_FRAC_PER_SEC = 0.28;
export const POISE_BREAK_WINDOW_SEC = 1.9;

export const MELEE_POISE_DAMAGE_BY_CATEGORY: Record<MeleeWeaponCategory, number> = {
  daggers: 6,
  spear: 19,
  straight_sword: 20,
  axe: 34,
  greatsword: 32,
  hammer: 42,
  greatclub: 54,
};

export function getAttackPoiseDamage(
  weapon: WeaponItem,
  comboStage?: number,
  bonusMult = 1
): number {
  if (bonusMult <= 0 || weapon.kind === 'magic') {
    return 0;
  }
  const base = weapon.meleeCategory
    ? MELEE_POISE_DAMAGE_BY_CATEGORY[weapon.meleeCategory]
    : 18;
  const stageMult = comboStage === 3 ? 1.35 : 1.0;
  return Math.max(1, Math.round(base * stageMult * bonusMult));
}

export function getMeleeAttackAnimDuration(baseAnimSec: number, weapon: WeaponItem): number {
  const { speedMult } = getWeaponCategoryModifiers(weapon);
  return baseAnimSec / speedMult;
}

export function applyMeleeCategoryDamage(baseDamage: number, weapon: WeaponItem): number {
  const { damageMult } = getWeaponCategoryModifiers(weapon);
  return Math.max(1, Math.round(baseDamage * damageMult));
}

export function isGoblinPackArchetype(archetype: EnemyArchetype): boolean {
  return archetype === 'goblin_dagger' || archetype === 'goblin_spear';
}

/**
 * Blossom Plains goblins spawn in raiding groups of 3 to 4,
 * mixing fast dagger goblins and long-reach spear goblins.
 */
export function generateGoblinPack(
  packSize?: number,
  rollFn: () => number = Math.random
): Array<'goblin_dagger' | 'goblin_spear'> {
  const count =
    packSize !== undefined
      ? Math.max(3, Math.min(4, Math.round(packSize)))
      : rollFn() < 0.5
      ? 3
      : 4;
  const pack: Array<'goblin_dagger' | 'goblin_spear'> = [];
  for (let i = 0; i < count; i++) {
    pack.push(rollFn() < 0.55 ? 'goblin_dagger' : 'goblin_spear');
  }
  // Ensure mixed weapon group (both dagger and spear goblins present in every pack)
  if (!pack.includes('goblin_dagger')) pack[0] = 'goblin_dagger';
  if (!pack.includes('goblin_spear')) pack[pack.length - 1] = 'goblin_spear';
  return pack;
}

/**
 * Computes movement steering when a Dagger Goblin rides the player's head (Jockey-style):
 * opposes the player's intended movement direction and pulls toward nearby enemies.
 */
export function computeJockeySteerVector(
  inputX: number,
  inputZ: number,
  enemyPullX: number,
  enemyPullZ: number
): { dx: number; dz: number; speedMult: number } {
  const inLen = Math.hypot(inputX, inputZ);
  const revX = inLen > 0.08 ? -inputX / inLen : 0;
  const revZ = inLen > 0.08 ? -inputZ / inLen : 0;

  const pullLen = Math.hypot(enemyPullX, enemyPullZ);
  const px = pullLen > 0.01 ? enemyPullX / pullLen : 0;
  const pz = pullLen > 0.01 ? enemyPullZ / pullLen : 0;

  // Strongly steer against player input while pulling toward nearby allies/enemies
  let sx = revX * 0.65 + px * 0.95;
  let sz = revZ * 0.65 + pz * 0.95;
  const sLen = Math.hypot(sx, sz);
  if (sLen < 0.05) {
    // Fallback if player input happens to exactly cancel pull vector: bias perpendicular + pull
    sx = px !== 0 || pz !== 0 ? -pz * 0.7 + px * 0.5 : 0.7;
    sz = px !== 0 || pz !== 0 ? px * 0.7 + pz * 0.5 : -0.7;
  }
  const norm = Math.max(0.001, Math.hypot(sx, sz));
  return {
    dx: sx / norm,
    dz: sz / norm,
    speedMult: 0.72,
  };
}

export interface SunShadowProjection {
  dirX: number;
  dirZ: number;
  yaw: number;
  stretch: number;
  opacity: number;
}

/**
 * Computes ground shadow direction, yaw, stretch length, and opacity opposite the current sun/moon vector.
 * High midday sun casts compact shadows; low morning/afternoon sun casts long sweeping shadows.
 */
export function computeSunShadowProjection(
  sunDir: [number, number, number],
  nightFactor: number
): SunShadowProjection {
  const [sx, sy, sz] = sunDir;
  const flatLen = Math.max(0.001, Math.hypot(sx, sz));
  const dirX = -sx / flatLen;
  const dirZ = -sz / flatLen;
  const yaw = Math.atan2(dirX, dirZ);
  const rawStretch = flatLen / Math.max(0.28, sy);
  const stretch = Math.max(0.38, Math.min(2.65, rawStretch));
  const opacity = Math.max(0.18, Math.min(0.48, 0.45 - nightFactor * 0.21));
  return { dirX, dirZ, yaw, stretch, opacity };
}

/**
 * Deterministic world-space drifting cloud shadow coverage in [0, 1] matching the slow overhead cloud wind.
 */
export function sampleCloudShadowFactor(
  wx: number,
  wz: number,
  elapsedTime: number,
  nightFactor = 0
): number {
  const driftX = elapsedTime * 1.68;
  const driftZ = elapsedTime * 1.03;
  const sx = (wx - driftX) * 0.036;
  const sz = (wz - driftZ) * 0.036;

  // Low-frequency domain warp + 2 broad octaves + 1 subtle edge octave
  const warpX = Math.sin(sx * 0.55 + sz * 0.35) * 0.45;
  const warpZ = Math.cos(sz * 0.55 - sx * 0.35) * 0.45;
  const wxp = sx + warpX;
  const wzp = sz + warpZ;

  const oct1 = Math.sin((wxp + wzp) * 0.65 + 0.4) * Math.cos(wzp * 0.78 - 0.3);
  const oct2 = Math.cos(wxp * 1.15 - wzp * 0.85 + 1.1);
  const edge = Math.sin(wxp * 2.1 + wzp * 1.9);

  const raw = oct1 * 0.56 + oct2 * 0.34 + edge * 0.06;
  const field = 0.56 + raw * 0.38;
  const t = Math.max(0, Math.min(1, (field - 0.45) / (0.72 - 0.45)));
  const smooth = t * t * (3 - 2 * t);
  const strength = Math.max(0.25, 1 - nightFactor * 0.64);
  return smooth * strength;
}

export function isCorruptedIdolArchetype(archetype: EnemyArchetype): boolean {
  return archetype === 'corrupted_idol';
}

/**
 * Elemental resistance & weakness matrix:
 * - Ídolo Corrompido:
 *   - Resistant (-45% damage taken -> 0.55x): Lightning ('lightning'), Fire ('fire'), Earth ('earth')
 *   - Weakness (+50% damage taken -> 1.50x): Water ('water')
 *   - Neutral (100% -> 1.0x): Ice ('ice'), Physical ('physical'), and remaining elements
 */
export const IDOL_BLEED_CHANCE_PER_HIT = 0.1;

export function shouldInflictIdolBleed(roll: number = Math.random()): boolean {
  return roll < IDOL_BLEED_CHANCE_PER_HIT;
}

export function isZombieMageArchetype(archetype: EnemyArchetype): boolean {
  return archetype === 'zombie_mage';
}

export const ZOMBIE_MAGE_GUST_CHANCE = 0.35;

export function rollZombieMageWindGust(roll: number = Math.random()): boolean {
  return roll < ZOMBIE_MAGE_GUST_CHANCE;
}

export function isSwampWraithMothArchetype(archetype: EnemyArchetype): boolean {
  return archetype === 'swamp_wraith_moth';
}

export function isSwampAmberWispArchetype(archetype: EnemyArchetype): boolean {
  return archetype === 'swamp_amber_wisp';
}

export function isSwampCaveGhostArchetype(archetype: EnemyArchetype): boolean {
  return archetype === 'swamp_cave_ghost';
}

export function isSwampMireStalkerArchetype(archetype: EnemyArchetype): boolean {
  return archetype === 'swamp_mire_stalker';
}

export function isSwampClotHostArchetype(archetype: EnemyArchetype): boolean {
  return archetype === 'swamp_clot_host';
}

export const CLOT_HOST_SPRAY_COOLDOWN = 6.2;
export const CLOT_HOST_SPRAY_PUDDLE_DURATION = 7.0;
export const CLOT_HOST_DEATH_PUDDLE_DURATION = 8.0;
export const CLOT_HOST_DEATH_BURST_RADIUS = 3.6;

export function isBellGiantArchetype(archetype: EnemyArchetype): boolean {
  return archetype === 'village_bell_giant';
}

export function isFishmanDaggerArchetype(archetype: EnemyArchetype): boolean {
  return archetype === 'village_fishman_dagger';
}

export const FISHMAN_EVADE_LEAP_COOLDOWN = 6.5;
export const FISHMAN_DAGGER_FAN_ANGLE_RAD = (20 * Math.PI) / 180;
export const FISHMAN_SINGLE_THROW_COOLDOWN = 2.15;

export const BELL_GIANT_KNOCKDOWN_DURATION = 2.0;
export const BELL_GIANT_THROW_RECOVERY_DURATION = 0.85;
export const BELL_GIANT_SLAM_COOLDOWN = 4.6;
export const BELL_GIANT_KICK_COOLDOWN = 5.4;
export const BELL_GIANT_GRAB_COOLDOWN = 7.8;

export const SWAMP_STALKER_MUD_BLIND_DURATION = 4.0;
export const SWAMP_STALKER_BLEED_DURATION = 5.0;
export const SWAMP_STALKER_BURROW_COOLDOWN = 11.5;
export const SWAMP_STALKER_MUD_COOLDOWN = 13.5;
export const SWAMP_STALKER_LEAP_BITE_COOLDOWN = 7.5;

export const SWAMP_AMBER_WISP_MIST_RADIUS = 12.5;
export const SWAMP_AMBER_WISP_CHARGE_DURATION = 3.35;
export const SWAMP_AMBER_WISP_RECOVER_DURATION = 1.5;
export const SWAMP_AMBER_WISP_MIN_SPACING = 52;
export const SWAMP_AMBER_WISP_MAX_ACTIVE = 3;

export const GHOST_POSSESS_DETECT_RADIUS = 13.5;
export const GHOST_POSSESS_COOLDOWN = 7.0;
export const GHOST_POSSESSED_HOST_HP_FRAC = 0.85;
export const GHOST_FEINT_MIN_DIST = 3.5;
export const GHOST_FEINT_MAX_DIST = 8.4;

/**
 * Checks whether a target's back is exposed toward an attacker based on the target's facing yaw.
 * Returns true when the attacker sits behind the target (dot product < -0.25, ~150° rear arc).
 */
export function isTargetBackExposed(
  targetYaw: number,
  attackerX: number,
  attackerZ: number,
  targetX: number,
  targetZ: number
): boolean {
  const dx = attackerX - targetX;
  const dz = attackerZ - targetZ;
  const dist = Math.hypot(dx, dz);
  if (dist < 0.05) return false;
  const fwdX = Math.sin(targetYaw);
  const fwdZ = Math.cos(targetYaw);
  const dot = (dx / dist) * fwdX + (dz / dist) * fwdZ;
  return dot < -0.25;
}

export function getElementalDamageMultiplier(
  archetype: EnemyArchetype,
  element?: ElementType | string
): number {
  if (!element) return 1.0;
  if (archetype === 'swamp_cave_ghost') {
    // Fantasma Espadachim (Caverna do Pântano):
    // - Fraqueza prioritária (+50% -> 1.50x): Raio ('lightning') e Luz ('light'), mesmo em magias
    // - Resistência (-45% -> 0.55x): Magia comum/arcana ('arcane')
    // - Demais elementos e dano físico: normal (1.0x)
    if (element === 'lightning' || element === 'light') return 1.5;
    if (element === 'arcane') return 0.55;
    return 1.0;
  }
  if (archetype === 'swamp_clot_host') {
    // Hospedeiro do Coágulo (Caverna do Pântano):
    // - Imune ao status Envenenamento e forte resistência a dano de Veneno (-65% -> 0.35x)
    // - Demais elementos e físico: dano normal (1.0x)
    if (element === 'poison') return 0.35;
    return 1.0;
  }
  if (archetype === 'swamp_venom_worm') {
    // Verme Colossal Venenoso (Boss da Caverna do Pântano):
    // - Fraqueza a Gelo ('ice'): +50% -> 1.50x
    // - Resistência a Raio ('lightning') e Fogo ('fire'): -50% -> 0.50x
    // - Demais elementos e dano físico: normal (1.0x)
    if (element === 'ice') return 1.5;
    if (element === 'lightning' || element === 'fire') return 0.5;
    return 1.0;
  }
  if (archetype === 'swamp_wraith_moth') {
    // Múmia Alada do Brejo (Pântano de Veneno):
    // - Imunidade total a Veneno (0x dano, não pode ser envenenada)
    // - Fraqueza a Fogo (+50% dano recebido -> 1.50x)
    // - Demais elementos e físico: dano normal (1.0x)
    if (element === 'poison') return 0;
    if (element === 'fire') return 1.5;
    return 1.0;
  }
  if (archetype === 'swamp_amber_wisp') {
    // Esporo Âmbar do Brejo (Pântano de Veneno):
    // - Fraqueza a Raio (+50% dano recebido -> 1.50x)
    // - Resistência a Fogo e Veneno (-50% dano recebido -> 0.50x)
    // - Demais elementos e físico: dano normal (1.0x)
    if (element === 'lightning') return 1.5;
    if (element === 'fire' || element === 'poison') return 0.5;
    return 1.0;
  }
  if (archetype === 'swamp_mire_stalker') {
    // Espreitador da Lama (Pântano de Veneno):
    // - Fraqueza a Fogo (+50% dano recebido -> 1.50x)
    // - Resistência a Raio e Luz (-45% dano recebido -> 0.55x)
    // - Demais elementos e físico: dano normal (1.0x)
    if (element === 'fire') return 1.5;
    if (element === 'lightning' || element === 'light') return 0.55;
    return 1.0;
  }
  if (archetype === 'village_bell_giant') {
    // Gigante do Sino (Vila da Península Sul):
    // - Fraqueza prioritária a Raio (+50% dano recebido -> 1.50x, tem prioridade sobre resistência mágica)
    // - Resistência a Magias comuns/arcanas ('arcane') e Escuridão ('shadow' | 'darkness') (-45% dano recebido -> 0.55x)
    // - Demais tipos de dano (físico e outros elementos): normal (1.0x)
    if (element === 'lightning') return 1.5;
    if (element === 'arcane' || element === 'shadow' || element === 'darkness') return 0.55;
    return 1.0;
  }
  if (archetype === 'village_fishman_dagger') {
    // Pescador-Peixe das Adagas (Vila da Península Sul):
    // - Fraqueza a Raio (+50% dano recebido -> 1.50x)
    // - Resistência a Fogo (-50% dano recebido -> 0.50x, corpo úmido/aquático)
    // - Demais tipos de dano (físico e outros elementos): normal (1.0x)
    if (element === 'lightning') return 1.5;
    if (element === 'fire') return 0.5;
    return 1.0;
  }
  if (archetype === 'corrupted_idol') {
    if (element === 'water') return 1.5;
    if (element === 'lightning' || element === 'fire' || element === 'earth') return 0.55;
    return 1.0;
  }
  if (archetype === 'zombie_mage') {
    // Zumbi Mago:
    // - Fraquezas (+50% dano recebido -> 1.50x): Raio ('lightning') e Luz ('light')
    // - Resistência (-45% dano recebido -> 0.55x): Escuridão ('shadow' | 'darkness')
    // - Neutro (100% -> 1.0x): físico, fogo, gelo, água, terra e demais elementos
    if (element === 'lightning' || element === 'light') return 1.5;
    if (element === 'shadow' || element === 'darkness') return 0.55;
    return 1.0;
  }
  if (archetype === 'cursed_avian_hero') {
    // Praia Distante Epic Boss:
    // - Resistant (-45% damage taken -> 0.55x): Light ('light') & Darkness/Shadow ('shadow' | 'darkness')
    // - Weakness (+50% damage taken -> 1.50x): Fire ('fire')
    // - Neutral (100% -> 1.0x): all other elements
    if (element === 'fire') return 1.5;
    if (element === 'light' || element === 'shadow' || element === 'darkness') return 0.55;
    return 1.0;
  }
  return 1.0;
}

export const CURSED_HERO_ARENA_CENTER = { x: -140, z: 252 } as const;
export const CURSED_HERO_ARENA_RADIUS = 17.5;
export const CURSED_HERO_AGGRO_RADIUS = 27;
export const CURSED_HERO_HUD_RADIUS = 38;
export const CURSED_HERO_SWOOP_PREP_MIN = 1.55;
export const CURSED_HERO_SWOOP_PREP_MAX = 1.95;
export const CURSED_HERO_SWOOP_HALF_WIDTH = 2.65;
export const CURSED_HERO_COMBO_DAMAGE_MULT: Record<1 | 2 | 3, number> = {
  1: 1.0,
  2: 1.14,
  3: 1.52,
};

export const JUDGE_SEAT_CENTER = { x: 119.5, z: 109.5, yaw: 0.28 } as const;
export const JUDGE_ARENA_FRONT_DIST = 3.05;
export const JUDGE_SEAT_TOP_Y = 0.88;
export const JUDGE_GAZE_RADIUS = 38;
export const JUDGE_MAX_NECK_YAW = 1.22; // ~70 deg natural neck turn limit
export const JUDGE_MAX_NECK_PITCH = 0.34;
export const JUDGE_STAND_DURATION = 1.35;

export function isCursedHeroArchetype(archetype: EnemyArchetype): boolean {
  return archetype === 'cursed_avian_hero';
}

export function isDesertJudgeArchetype(archetype: EnemyArchetype): boolean {
  return archetype === 'desert_judge';
}

export const SWAMP_WORM_SWEEP_WARN_SEC = 1.4;
export const SWAMP_WORM_SWEEP_RUSH_SEC = 0.92;
export const SWAMP_WORM_EMERGE_WARN_SEC = 1.15;
export const SWAMP_WORM_DIVE_SEC = 0.85;
export const SWAMP_WORM_INTRO_RUMBLE_SEC = 1.35;
export const SWAMP_WORM_SUBMERGE_INTERVAL = 12.0;
export const SWAMP_WORM_HP_THRESHOLDS = [0.75, 0.5, 0.25] as const;

export function isSwampWormArchetype(archetype: EnemyArchetype): boolean {
  return archetype === 'swamp_venom_worm';
}

export function isBastionBossArchetype(archetype: EnemyArchetype): boolean {
  return archetype === 'bastion_colossus';
}

export function rollCursedHeroComboCount(rng: () => number = Math.random): 1 | 2 | 3 {
  const r = Math.max(0, Math.min(0.999999, rng()));
  return (Math.floor(r * 3) + 1) as 1 | 2 | 3;
}

export function rollCursedHeroSwoopCount(rng: () => number = Math.random): 2 | 3 | 4 {
  const r = Math.max(0, Math.min(0.999999, rng()));
  return (Math.floor(r * 3) + 2) as 2 | 3 | 4;
}

export function rollCursedHeroSwoopPrepDuration(rng: () => number = Math.random): number {
  const r = Math.max(0, Math.min(1, rng()));
  return CURSED_HERO_SWOOP_PREP_MIN + r * (CURSED_HERO_SWOOP_PREP_MAX - CURSED_HERO_SWOOP_PREP_MIN);
}

/**
 * Computes dramatic opposite-side takeoff and landing coordinates across Praia Distante
 * so every aerial swoop crosses cleanly over the sandy arena through the target's position.
 */
export function computeCursedHeroSwoopEndpoints(
  targetX: number,
  targetZ: number,
  cycleIdx: number,
  arenaCenter: { x: number; z: number } = CURSED_HERO_ARENA_CENTER,
  arenaRadius = CURSED_HERO_ARENA_RADIUS
): {
  startX: number;
  startZ: number;
  endX: number;
  endZ: number;
  dirX: number;
  dirZ: number;
  length: number;
} {
  // Clamp anchor near arena so swoops stay over Praia Distante's open dry sand
  const relX = targetX - arenaCenter.x;
  const relZ = targetZ - arenaCenter.z;
  const relDist = Math.hypot(relX, relZ);
  const clampedScale = relDist > arenaRadius * 0.65 ? (arenaRadius * 0.65) / relDist : 1;
  const anchorX = arenaCenter.x + relX * clampedScale;
  const anchorZ = arenaCenter.z + relZ * clampedScale;

  // Alternate crossing diagonals/sides per cycle so successive passes sweep across the beach
  const baseAngles = [0.22, Math.PI * 0.72, -Math.PI * 0.28, -Math.PI * 0.78];
  const angle = baseAngles[Math.abs(cycleIdx) % baseAngles.length];
  const dirX = Math.cos(angle);
  const dirZ = Math.sin(angle);
  const halfSpan = arenaRadius * 0.88;

  const startX = anchorX - dirX * halfSpan;
  const startZ = anchorZ - dirZ * halfSpan;
  const endX = anchorX + dirX * halfSpan;
  const endZ = anchorZ + dirZ * halfSpan;
  const length = Math.hypot(endX - startX, endZ - startZ);

  return { startX, startZ, endX, endZ, dirX, dirZ, length };
}

export interface LivingJarSpec {
  variant: 'warrior' | 'balloon' | 'tall' | 'round';
  label: string;
  scale: number;
  hpMult: number;
  moveSpeed: number;
  triggerRange: number;
  primeDuration: number;
  jumpDuration: number;
  jumpHeight: number;
  explosionRadius: number;
  explosionDamageMult: number;
  shardColorHex: number;
  ceramicRoughness: number;
}

export const LIVING_JAR_VARIANTS: ReadonlyArray<'warrior' | 'balloon' | 'tall' | 'round'> = [
  'warrior',
  'balloon',
  'tall',
  'round',
];

export const LIVING_JAR_SPECS: Record<'warrior' | 'balloon' | 'tall' | 'round', LivingJarSpec> = {
  warrior: {
    variant: 'warrior',
    label: 'Jarro Guerreiro',
    scale: 1.24,
    hpMult: 1.45,
    moveSpeed: 5.0,
    triggerRange: 4.3,
    primeDuration: 1.85,
    jumpDuration: 0.52,
    jumpHeight: 2.35,
    explosionRadius: 4.4,
    explosionDamageMult: 1.45,
    shardColorHex: 0x9b6e52,
    ceramicRoughness: 0.78,
  },
  balloon: {
    variant: 'balloon',
    label: 'Jarro Balão',
    scale: 1.04,
    hpMult: 1.1,
    moveSpeed: 5.5,
    triggerRange: 4.0,
    primeDuration: 1.72,
    jumpDuration: 0.48,
    jumpHeight: 2.5,
    explosionRadius: 3.7,
    explosionDamageMult: 1.15,
    shardColorHex: 0x8e9296,
    ceramicRoughness: 0.56,
  },
  tall: {
    variant: 'tall',
    label: 'Jarro Alto',
    scale: 1.0,
    hpMult: 0.96,
    moveSpeed: 5.8,
    triggerRange: 3.85,
    primeDuration: 1.66,
    jumpDuration: 0.46,
    jumpHeight: 2.65,
    explosionRadius: 3.3,
    explosionDamageMult: 1.02,
    shardColorHex: 0xa64e38,
    ceramicRoughness: 0.84,
  },
  round: {
    variant: 'round',
    label: 'Jarro Baixo',
    scale: 0.84,
    hpMult: 0.78,
    moveSpeed: 6.25,
    triggerRange: 3.55,
    primeDuration: 1.56,
    jumpDuration: 0.42,
    jumpHeight: 2.2,
    explosionRadius: 2.85,
    explosionDamageMult: 0.88,
    shardColorHex: 0x9e3b2e,
    ceramicRoughness: 0.36,
  },
};

export function isLivingJarArchetype(archetype: EnemyArchetype): boolean {
  return archetype === 'living_jar';
}

export function getLivingJarExplosionStats(
  variant: 'warrior' | 'balloon' | 'tall' | 'round',
  baseAttack: number
): { radius: number; damage: number; primeDuration: number; jumpDuration: number } {
  const spec = LIVING_JAR_SPECS[variant];
  return {
    radius: spec.explosionRadius,
    damage: Math.round(baseAttack * spec.explosionDamageMult),
    primeDuration: spec.primeDuration,
    jumpDuration: spec.jumpDuration,
  };
}

export function shouldLivingJarAwaken(params: {
  roomRevealed: boolean;
  playerInSameRoom: boolean;
  distToPlayer: number;
  wasDamaged: boolean;
}): boolean {
  if (params.wasDamaged) return true;
  if (!params.roomRevealed) return false;
  if (params.playerInSameRoom) return true;
  return params.distToPlayer <= 6.2;
}

// Cooperative Downed & Revive System constants & rules
export type ActorLifeState = 'alive' | 'downed' | 'dead';

export const DOWNED_DURATION_SEC = 15.0;
export const REVIVE_DURATION_SEC = 2.8;
export const REVIVE_CIRCLE_RADIUS = 1.95;
export const DOWNED_CRAWL_SPEED_MULT = 0.24;
export const REVIVE_MOVE_SPEED_MULT = 0.45;
export const REVIVE_HP_RESTORE_FRAC = 0.45;

export function isCoopGameOver(p1State: ActorLifeState, p2State: ActorLifeState): boolean {
  return p1State !== 'alive' && p2State !== 'alive';
}

// ============================================================================
// STAFF MAGIC CASTING & 3-CHARGE (BRAWL STARS STYLE) SYSTEM
// ============================================================================

export const SPELL_MAX_CHARGES = 3;
export const SPELL_CHARGE_RECHARGE_SEC = 1.65;
export const SPELL_CAST_DURATION_SEC = 0.42;
export const SPELL_SKILL_CAST_DURATION_SEC = 0.46;
export const SPELL_CAST_RELEASE_PROGRESS = 0.72;
export const SPELL_CAST_SLOW_SPEED_MULT = 0.3;

export interface SpellChargeState {
  charges: number;
  rechargeProgress: number; // 0..1 progress of the single currently refilling bar
  overloaded: boolean; // kept for snapshot compatibility (always false: 1 recharged bar is immediately usable)
  readyFlashTimer: number; // brief highlight flash when a bar becomes ready from empty
}

export function createInitialSpellChargeState(): SpellChargeState {
  return {
    charges: SPELL_MAX_CHARGES,
    rechargeProgress: 0,
    overloaded: false,
    readyFlashTimer: 0,
  };
}

export function isStaffMagicUser(classId: HeroClassId, weapon?: WeaponItem): boolean {
  return classId === 'mage' || classId === 'pyromancer' || weapon?.kind === 'magic';
}

export function getMagicChargeAccentColor(classId: HeroClassId, element?: ElementType): string {
  if (element === 'light') return '#facc15';
  if (element === 'fire') return '#fb923c';
  if (element === 'shadow') return '#c084fc';
  if (element === 'lightning') return '#fde047';
  if (element === 'ice' || element === 'water') return '#38bdf8';
  if (element === 'arcane') return '#38bdf8';
  if (classId === 'pyromancer') return '#fb923c';
  if (classId === 'paladin') return '#facc15';
  return '#38bdf8';
}

export function canCastStaffSpell(state: SpellChargeState): boolean {
  return state.charges > 0;
}

export function consumeStaffSpellCharge(state: SpellChargeState): boolean {
  if (!canCastStaffSpell(state)) return false;
  state.charges = Math.max(0, state.charges - 1);
  state.overloaded = false;
  return true;
}

export function getMaxSpellChargesForWeapon(weapon?: WeaponItem): number {
  return Math.max(1, weapon?.maxSpellCharges ?? SPELL_MAX_CHARGES);
}

export function stepStaffSpellCharges(
  state: SpellChargeState,
  dt: number,
  maxCharges: number = SPELL_MAX_CHARGES
): void {
  state.overloaded = false;
  if (state.readyFlashTimer > 0) {
    state.readyFlashTimer = Math.max(0, state.readyFlashTimer - dt);
  }
  if (state.charges > maxCharges) {
    state.charges = maxCharges;
  }
  if (state.charges < maxCharges) {
    const prevCharges = state.charges;
    state.rechargeProgress += dt / SPELL_CHARGE_RECHARGE_SEC;
    while (state.rechargeProgress >= 1 && state.charges < maxCharges) {
      state.rechargeProgress -= 1;
      state.charges += 1;
    }
    if (prevCharges === 0 && state.charges >= 1) {
      state.readyFlashTimer = 0.28;
    }
    if (state.charges >= maxCharges) {
      state.charges = maxCharges;
      state.rechargeProgress = 0;
    }
  } else {
    state.rechargeProgress = 0;
  }
}
