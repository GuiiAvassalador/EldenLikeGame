import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AFTERNOON_DURATION_SEC,
  advanceRunTimer,
  applyCosmeticSlot,
  applyDeathLevelPenalty,
  applyLevelUpResources,
  applyMeleeCategoryDamage,
  applyXpGain,
  calculateDamage,
  canAcceptContract,
  canQueueWarriorCombo,
  computeDayNightState,
  computeHeroStats,
  computeJockeySteerVector,
  computeSunShadowProjection,
  DAY_DURATION_SEC,
  ENEMY_GREEN_DROP_CHANCE,
  evaluateRunOutcome,
  formatRunClock,
  FULL_DAY_CYCLE_SEC,
  generateGoblinPack,
  generateWolfPack,
  getBiomeAt,
  getElementalDamageMultiplier,
  getLivingJarExplosionStats,
  getMeleeAttackAnimDuration,
  getMeleeAttackCooldown,
  getShopInventoryForBiome,
  getWarriorComboStageDuration,
  getWeaponCategoryModifiers,
  getWeaponCategorySpec,
  IDOL_BLEED_CHANCE_PER_HIT,
  CURSED_HERO_ARENA_CENTER,
  CURSED_HERO_COMBO_DAMAGE_MULT,
  CURSED_HERO_SWOOP_PREP_MAX,
  CURSED_HERO_SWOOP_PREP_MIN,
  computeCursedHeroSwoopEndpoints,
  isCorruptedIdolArchetype,
  isCursedHeroArchetype,
  isGoblinPackArchetype,
  isHazardZoneAt,
  isLivingJarArchetype,
  isWolfArchetype,
  LIVING_JAR_SPECS,
  LIVING_JAR_VARIANTS,
  rollCursedHeroComboCount,
  rollCursedHeroSwoopCount,
  rollCursedHeroSwoopPrepDuration,
  shouldInflictIdolBleed,
  shouldLivingJarAwaken,
  MAX_ACTIVE_CONTRACTS,
  MAX_LEVEL,
  MIN_LEVEL,
  nextWarriorComboStage,
  NIGHT_DURATION_SEC,
  resolveEnemyLootDrop,
  rollDungeon1VaultChestLoot,
  rollEnemyDropCategory,
  sampleCloudShadowFactor,
  updateContractProgress,
  VAULT_CHEST_BONUS_GRAY_WEAPON_CHANCE,
  WARRIOR_COMBO_WINDOW_SEC,
  WARRIOR_STAGE_DAMAGE_MULT,
  WARRIOR_STAGE_DURATIONS,
} from './rules';
import {
  CONSUMABLES_CATALOG,
  CONTRACTS_CATALOG,
  COSMETICS_CATALOG,
  ENEMY_CATALOG,
  getCosmeticsForBiome,
  getWeaponById,
  INITIAL_POIS,
  MELEE_WEAPON_CATEGORIES,
  RINGS_CATALOG,
  rollRandomGreenItem,
  rollRandomRingByRarity,
  WEAPONS_CATALOG,
} from './data';
import { filterBacklogEntries, getBacklogCounts, getBacklogEntries } from './backlog';
import {
  FIREFLY_TRAIL_POINTS,
  stepBranchSpring,
  stepSwampFirefly,
  SwampFireflyState,
} from './swampForest';
import { ActiveContract, CosmeticSlot, CosmeticItem } from './types';

import {
  BRIDGES,
  groundHeightAt,
  isWalkableAt,
  PRAIA_DISTANTE_TP,
  resolveWalkableMove,
  sampleWorldGeo,
  SPAWN_X,
  SPAWN_Z,
  WATER_LEVEL,
  WORLD_HALF_X,
  WORLD_HALF_Z,
} from './worldMap';
import {
  CRAB_EMERGE_SAFE_RADIUS,
  CRAB_FLEE_RADIUS,
  DISTANT_BEACH_CRAB_HOMES,
  DISTANT_BEACH_SEA_ROCKS,
  DISTANT_BEACH_SHIPWRECK,
  DISTANT_BEACH_WHALE,
  DISTANT_BEACH_WHALE_COLLIDERS,
  createInitialBeachCrabState,
  stepBeachCrab,
} from './distantBeach';
import {
  getContinentWorldLayout,
  isBlossomClearing,
  randomizeOverworldPois,
  resolveEntityWorldMove,
} from './worldProps';
import {
  DUNGEON_1_BOSS_LOCAL,
  DUNGEON_1_DOORS,
  DUNGEON_1_ENEMIES,
  DUNGEON_1_EXIT_LOCAL,
  DUNGEON_1_OBSTACLES,
  DUNGEON_1_ORIGIN_X,
  DUNGEON_1_ORIGIN_Z,
  DUNGEON_1_RECTS,
  DUNGEON_1_ROOMS,
  DUNGEON_1_SPAWN_LOCAL,
  DUNGEON_1_TREASURES,
  DUNGEON_1_VAULT_CHEST_LOCAL,
  findDungeon1NextWaypoint,
  getDungeon1RectAt,
  getDungeon1RoomAt,
  hasDungeon1LineOfSight,
  isPointInDungeon1,
  PLAINS_BASTION_EXTERIOR_DOOR_Z,
  PLAINS_BASTION_RETURN_Z,
  PLAINS_BASTION_X,
  PLAINS_BASTION_Z,
  resolveDungeon1Move,
} from './dungeon1';

test('getBiomeAt routes coordinates across the remodeled portrait continent', () => {
  assert.equal(getBiomeAt(SPAWN_X, SPAWN_Z), 'plains');
  assert.equal(getBiomeAt(-140, -100), 'swamp');
  assert.equal(getBiomeAt(-40, -260), 'frost');
  assert.equal(getBiomeAt(130, -80), 'volcanic');
  assert.equal(getBiomeAt(-24, -148), 'volcanic'); // Abyssal Flame Island
  assert.equal(getBiomeAt(110, 156), 'plains'); // SE Desert Ruins

  const teleports: Array<[number, number, string]> = [
    [SPAWN_X, SPAWN_Z, 'plains'],
    [-136, -98, 'swamp'],
    [-90, -250, 'frost'],
    [124, -64, 'volcanic'],
  ];
  for (const [tx, tz, expected] of teleports) {
    assert.equal(isWalkableAt(tx, tz), true, `Teleport (${tx}, ${tz}) for ${expected} must be walkable`);
    assert.equal(getBiomeAt(tx, tz), expected, `Teleport (${tx}, ${tz}) must be in ${expected}`);
  }
});

test('INITIAL_POIS are widely separated, walkable, and sit inside their matching biome', () => {
  assert.equal(isWalkableAt(SPAWN_X, SPAWN_Z), true, 'Spawn must be walkable');

  for (let i = 0; i < INITIAL_POIS.length; i++) {
    const a = INITIAL_POIS[i];
    assert.equal(isWalkableAt(a.x, a.z), true, `${a.id} must be walkable`);
    assert.equal(getBiomeAt(a.x, a.z), a.biome, `${a.id} should match biome ${a.biome}`);
    for (let j = i + 1; j < INITIAL_POIS.length; j++) {
      const b = INITIAL_POIS[j];
      const dist = Math.hypot(a.x - b.x, a.z - b.z);
      assert.ok(dist >= 35, `${a.id} and ${b.id} must be >= 35m apart (got ${dist.toFixed(1)})`);
    }
  }
});

test('Every bridge starts/ends on solid shore land and crosses real water', () => {
  for (const br of BRIDGES) {
    const sStart = sampleWorldGeo(br.x1, br.z1);
    const sEnd = sampleWorldGeo(br.x2, br.z2);
    assert.equal(sStart.isLand, true, `${br.id} start must sit on solid shore`);
    assert.equal(sEnd.isLand, true, `${br.id} end must sit on solid shore`);
    let waterSamples = 0;
    for (let k = 1; k < 20; k++) {
      const t = k / 20;
      const sx = br.x1 + (br.x2 - br.x1) * t;
      const sz = br.z1 + (br.z2 - br.z1) * t;
      if (!sampleWorldGeo(sx, sz).isLand) waterSamples++;
    }
    assert.ok(waterSamples >= 4, `${br.id} must cross water channel (got ${waterSamples} water samples)`);
  }
});

test('World props never spawn overlapping each other and heroes collide with obstacles', () => {
  const layout = getContinentWorldLayout();
  assert.ok(layout.trees.length > 100, 'Expected trees to populate the continent');
  assert.ok(layout.rocks.length > 80, 'Expected rocks to populate the continent');
  assert.ok(layout.ruins.length > 40, 'Expected ruins to populate the continent');
  const blossomRuins = layout.ruins.filter((r) => r.kind === 'ruin' && r.region === 'blossom_plains');
  assert.ok(blossomRuins.length > 0, 'Expected Blossom Plains ruins to carry blossom_plains region tag');
  assert.equal(
    layout.ruins.some((r) => (r.variant as string) === 'crystal'),
    false,
    'Crystal outcrop props should no longer spawn in the world'
  );

  const allTrees = [
    ...layout.trees.map((t) => ({ x: t.x, z: t.z, r: 0.58 * t.scale })),
    ...layout.pines.map((p) => ({ x: p.x, z: p.z, r: 0.58 * p.scale })),
  ];
  for (let i = 0; i < allTrees.length; i++) {
    for (let j = i + 1; j < allTrees.length; j++) {
      const d = Math.hypot(allTrees[i].x - allTrees[j].x, allTrees[i].z - allTrees[j].z);
      assert.ok(d > allTrees[i].r + allTrees[j].r + 0.8, `Trees ${i} & ${j} overlapped (d=${d.toFixed(2)})`);
    }
  }

  const sampleTree = layout.trees[0];
  const actorRadius = 0.58;
  const trunkRadius = 0.58 * sampleTree.scale;
  const startX = sampleTree.x - (trunkRadius + actorRadius + 0.4);
  const moved = resolveEntityWorldMove(
    layout.collider,
    startX,
    sampleTree.z,
    sampleTree.x,
    sampleTree.z,
    actorRadius,
    false
  );
  const distAfter = Math.hypot(moved.x - sampleTree.x, moved.z - sampleTree.z);
  assert.ok(
    distAfter >= trunkRadius + actorRadius - 0.02,
    `Actor should be blocked outside trunk radius (dist=${distAfter.toFixed(2)})`
  );
});

test('All bridges and continents connect every POI from Spawn on walkable ground', () => {
  for (const br of BRIDGES) {
    const mx = (br.x1 + br.x2) / 2;
    const mz = (br.z1 + br.z2) / 2;
    assert.equal(isWalkableAt(mx, mz), true, `Bridge ${br.id} midpoint must be walkable`);
    assert.equal(sampleWorldGeo(mx, mz).onBridge, true, `Bridge ${br.id} midpoint must detect onBridge`);
  }

  // Coarse 4m grid BFS from Spawn across land and bridges
  const step = 4;
  const key = (gx: number, gz: number) => `${gx},${gz}`;
  const startGx = Math.round(SPAWN_X / step) * step;
  const startGz = Math.round(SPAWN_Z / step) * step;
  const visited = new Set<string>([key(startGx, startGz)]);
  const queue: [number, number][] = [[startGx, startGz]];

  while (queue.length > 0) {
    const [cx, cz] = queue.shift()!;
    const dirs = [
      [step, 0],
      [-step, 0],
      [0, step],
      [0, -step],
    ];
    for (const [dx, dz] of dirs) {
      const nx = cx + dx;
      const nz = cz + dz;
      if (Math.abs(nx) > WORLD_HALF_X - 4 || Math.abs(nz) > WORLD_HALF_Z - 4) continue;
      const k = key(nx, nz);
      if (visited.has(k)) continue;
      if (isWalkableAt(nx, nz)) {
        visited.add(k);
        queue.push([nx, nz]);
      }
    }
  }

  for (const poi of INITIAL_POIS) {
    const pgx = Math.round(poi.x / step) * step;
    const pgz = Math.round(poi.z / step) * step;
    const nearVisited =
      visited.has(key(pgx, pgz)) ||
      visited.has(key(pgx + step, pgz)) ||
      visited.has(key(pgx - step, pgz)) ||
      visited.has(key(pgx, pgz + step)) ||
      visited.has(key(pgx, pgz - step));
    assert.equal(nearVisited, true, `POI ${poi.id} (${poi.x}, ${poi.z}) must be reachable on foot from Spawn`);
  }

  // Verify deep ocean blocks walking and slides along coast
  const slide = resolveWalkableMove(SPAWN_X, SPAWN_Z, 0, -272);
  assert.equal(isWalkableAt(slide.x, slide.z), true);
});

test('applyXpGain levels up heroes up to MAX_LEVEL 12', () => {
  const res1 = applyXpGain(1, 0, 120);
  assert.equal(res1.leveledUp, true);
  assert.equal(res1.level, 2);

  const resMax = applyXpGain(12, 0, 5000);
  assert.equal(resMax.level, MAX_LEVEL);
  assert.equal(resMax.xp, 0);
});

test('applyDeathLevelPenalty lowers level by 1 without dropping below 1', () => {
  assert.equal(applyDeathLevelPenalty(5), 4);
  assert.equal(applyDeathLevelPenalty(2), 1);
  assert.equal(applyDeathLevelPenalty(MIN_LEVEL), 1);
});

test('advanceRunTimer pauses automatically inside dungeons and triggers boss at 0', () => {
  const paused = advanceRunTimer(120, 5, true, false);
  assert.equal(paused.nextRemaining, 120);
  assert.equal(paused.shouldSpawnBoss, false);

  const running = advanceRunTimer(120, 5, false, false);
  assert.equal(running.nextRemaining, 115);
  assert.equal(running.shouldSpawnBoss, false);

  const expired = advanceRunTimer(2, 3, false, false);
  assert.equal(expired.nextRemaining, 0);
  assert.equal(expired.shouldSpawnBoss, true);
});

test('computeHeroStats applies weapon bonuses and ring passives', () => {
  const weapon = getWeaponById('wp_obsidian_reaver');
  const speedRing = RINGS_CATALOG.find((r) => r.effect === 'move_speed')!;
  const hpRing = RINGS_CATALOG.find((r) => r.effect === 'max_hp')!;

  const baseStats = computeHeroStats('warrior', 1, weapon, [null, null]);
  const boostedStats = computeHeroStats('warrior', 1, weapon, [speedRing, hpRing]);

  assert.ok(boostedStats.moveSpeed > baseStats.moveSpeed);
  assert.equal(boostedStats.maxHp, baseStats.maxHp + hpRing.value);
});

test('regional cosmetics cover all 4 biomes, equip per slot, and never alter combat stats', () => {
  assert.equal(getCosmeticsForBiome('plains').length, 3);
  assert.equal(getCosmeticsForBiome('swamp').length, 3);
  assert.equal(getCosmeticsForBiome('frost').length, 3);
  assert.equal(getCosmeticsForBiome('volcanic').length, 3);

  const empty: Record<CosmeticSlot, CosmeticItem | null> = { head: null, cloak: null, shoulders: null };
  const crown = COSMETICS_CATALOG.find((c) => c.id === 'cos_volcanic_crown')!;
  const equipped = applyCosmeticSlot(empty, crown, 'head');
  assert.equal(equipped.head?.id, crown.id);
  assert.equal(equipped.cloak, null);

  const weapon = getWeaponById('wp_iron_greatsword');
  const stats = computeHeroStats('warrior', 3, weapon, [null, null]);
  assert.ok(stats.attack > 0);
});

test('calculateDamage handles critical hits and damage reduction cleanly', () => {
  const normal = calculateDamage({
    rawAttack: 40,
    defenderDefense: 10,
    critChance: 0.5,
    roll: 0.9,
  });
  const crit = calculateDamage({
    rawAttack: 40,
    defenderDefense: 10,
    critChance: 0.5,
    roll: 0.1,
  });
  assert.equal(normal.isCrit, false);
  assert.equal(crit.isCrit, true);
  assert.ok(crit.damage > normal.damage);
});

test('evaluateRunOutcome resolves victory and party-wipe defeat during Final Boss', () => {
  assert.equal(
    evaluateRunOutcome({ bossSpawned: false, bossHp: 0, p1Alive: false, p2Alive: false }),
    'playing'
  );
  assert.equal(
    evaluateRunOutcome({ bossSpawned: true, bossHp: 0, p1Alive: true, p2Alive: false }),
    'victory'
  );
  assert.equal(
    evaluateRunOutcome({ bossSpawned: true, bossHp: 500, p1Alive: false, p2Alive: false }),
    'defeat'
  );
  assert.equal(
    evaluateRunOutcome({ bossSpawned: true, bossHp: 500, p1Alive: true, p2Alive: false }),
    'playing'
  );
});

test('canAcceptContract enforces max 3 active contracts and 1 contract per POI', () => {
  const active: ActiveContract[] = CONTRACTS_CATALOG.slice(0, MAX_ACTIVE_CONTRACTS).map((c) => ({
    ...c,
    progress: 0,
    completed: false,
    claimed: false,
  }));

  // Rejects duplicate POI contract
  assert.equal(canAcceptContract(active, CONTRACTS_CATALOG[0].id).ok, false);
  // Rejects 4th active contract
  assert.equal(canAcceptContract(active, CONTRACTS_CATALOG[3].id).ok, false);

  // Claiming one frees a slot for the 4th contract
  active[0].claimed = true;
  assert.equal(canAcceptContract(active, CONTRACTS_CATALOG[3].id).ok, true);
});

test('getShopInventoryForBiome gates high-tier weapons & rings out of early biomes', () => {
  const plainsShop = getShopInventoryForBiome('plains');
  assert.ok(plainsShop.weapons.every((w) => w.rarity === 'common' || w.rarity === 'uncommon'));
  assert.ok(plainsShop.rings.every((r) => r.rarity === 'uncommon'));

  const volcanicShop = getShopInventoryForBiome('volcanic');
  assert.ok(volcanicShop.weapons.some((w) => w.rarity === 'legendary' && w.price >= 1200));
  assert.ok(volcanicShop.rings.some((r) => r.rarity === 'legendary' && r.price >= 1000));
});

test('updateContractProgress increments matching biome kills and completes contract', () => {
  const contracts: ActiveContract[] = [
    {
      id: 'ct_test',
      title: 'Teste',
      description: 'Teste',
      biome: 'swamp',
      targetType: 'kills',
      targetCount: 2,
      rewardGold: 100,
      rewardXp: 100,
      rewardRarity: 'rare',
      progress: 0,
      completed: false,
      claimed: false,
    },
  ];
  const step1 = updateContractProgress(contracts, { kind: 'kill', biome: 'plains', isElite: false });
  assert.equal(step1[0].progress, 0);

  const step2 = updateContractProgress(step1, { kind: 'kill', biome: 'swamp', isElite: false });
  assert.equal(step2[0].progress, 1);
  assert.equal(step2[0].completed, false);

  const step3 = updateContractProgress(step2, { kind: 'kill', biome: 'swamp', isElite: false });
  assert.equal(step3[0].progress, 2);
  assert.equal(step3[0].completed, true);
});

test('formatRunClock formats MM:SS cleanly', () => {
  assert.equal(formatRunClock(2100), '35:00');
  assert.equal(formatRunClock(65), '01:05');
  assert.equal(formatRunClock(0), '00:00');
});

test('applyLevelUpResources preserves current HP/MP without regenerating to max', () => {
  const kept = applyLevelUpResources(95, 18, 250, 90);
  assert.equal(kept.hp, 95);
  assert.equal(kept.mp, 18);

  const clamped = applyLevelUpResources(300, 120, 250, 90);
  assert.equal(clamped.hp, 250);
  assert.equal(clamped.mp, 90);
});

test('rollEnemyDropCategory gives 60% gold, 30% item, 10% equipment for regular enemies', () => {
  assert.equal(rollEnemyDropCategory(0.0), 'gold');
  assert.equal(rollEnemyDropCategory(0.59), 'gold');
  assert.equal(rollEnemyDropCategory(0.6), 'item');
  assert.equal(rollEnemyDropCategory(0.89), 'item');
  assert.equal(rollEnemyDropCategory(0.9), 'equipment');
  assert.equal(rollEnemyDropCategory(0.99), 'equipment');
});

test('Blossom Plains has dense knee-height grass coverage with concentrated bare clearings and scattered flowers', () => {
  const layout = getContinentWorldLayout();
  const blossomGrass = layout.grass.filter((g) => sampleWorldGeo(g.x, g.z).region === 'blossom_plains');
  const blossomFlowers = layout.flowers.filter((f) => sampleWorldGeo(f.x, f.z).region === 'blossom_plains');

  assert.ok(blossomGrass.length >= 2500, `Expected dense Blossom Plains grass (>= 2500), got ${blossomGrass.length}`);
  assert.ok(
    blossomFlowers.length >= 120 && blossomFlowers.length <= 650,
    `Expected scattered small flowers in Blossom Plains (got ${blossomFlowers.length})`
  );

  // Concentrated bare clearings must exist and remain free of grass tufts
  const clearingCenter = { x: -94, z: 68 };
  assert.equal(isBlossomClearing(clearingCenter.x, clearingCenter.z), true);
  const grassInsideClearing = blossomGrass.filter((g) => isBlossomClearing(g.x, g.z));
  assert.equal(grassInsideClearing.length, 0, 'Grass tufts should not spawn inside concentrated bare clearings');

  // Verify small flowers do not clip inside solid tree/rock/ruin obstacles or shoreline water
  for (const f of blossomFlowers) {
    assert.equal(layout.collider.hasOverlap(f.x, f.z, 0.25), false, 'Flowers must not overlap solid obstacles');
    assert.ok(sampleWorldGeo(f.x, f.z).elevation >= -0.2, 'Flowers must stay above shoreline surf');
  }
  for (const g of blossomGrass) {
    assert.ok(sampleWorldGeo(g.x, g.z).elevation >= -0.2, 'Grass must stay above shoreline surf');
  }
});

test('Roadside pebbles and ground leaf piles scatter across walkable biomes without overlapping obstacles', () => {
  const layout = getContinentWorldLayout();
  assert.ok(layout.pebbles.length >= 150, `Expected roadside pebbles (>= 150), got ${layout.pebbles.length}`);
  assert.ok(layout.leafPiles.length >= 250, `Expected ground leaf piles (>= 250), got ${layout.leafPiles.length}`);

  for (const p of layout.pebbles) {
    assert.equal(isWalkableAt(p.x, p.z), true, 'Pebbles must be on walkable land');
    assert.equal(layout.collider.hasOverlap(p.x, p.z, 0.2), false, 'Pebbles must not clip inside obstacles');
  }
  for (const lp of layout.leafPiles) {
    assert.equal(isWalkableAt(lp.x, lp.z), true, 'Leaf piles must be on walkable land');
    assert.equal(layout.collider.hasOverlap(lp.x, lp.z, 0.35), false, 'Leaf piles must not clip inside obstacles');
  }
});

test('Day/Afternoon/Night cycle follows 5m day, 3m afternoon, 5m night and moves the sun dynamically', () => {
  assert.equal(DAY_DURATION_SEC, 300);
  assert.equal(AFTERNOON_DURATION_SEC, 180);
  assert.equal(NIGHT_DURATION_SEC, 300);
  assert.equal(FULL_DAY_CYCLE_SEC, 780);

  const morning = computeDayNightState(45);
  const midday = computeDayNightState(150);
  const afternoon = computeDayNightState(350);
  const lateSunset = computeDayNightState(440);
  const midnight = computeDayNightState(630);
  const wrapped = computeDayNightState(780 + 45);

  assert.equal(morning.phase, 'day');
  assert.equal(morning.label, 'Dia');
  assert.equal(midday.phase, 'day');
  assert.equal(afternoon.phase, 'afternoon');
  assert.equal(afternoon.label, 'Tarde');
  assert.equal(lateSunset.phase, 'afternoon');
  assert.equal(midnight.phase, 'night');
  assert.equal(midnight.label, 'Noite');

  // Cycle wraps seamlessly after 780s
  assert.equal(wrapped.phase, morning.phase);
  assert.ok(Math.abs(wrapped.sunIntensity - morning.sunIntensity) < 1e-6);

  // Sun sweeps smoothly from East (sunDir[0] < 0) through Midday (~0) to West (sunDir[0] > 0)
  assert.ok(morning.sunDir[0] < -0.35, `Morning sun should be East (got x=${morning.sunDir[0].toFixed(2)})`);
  assert.ok(Math.abs(midday.sunDir[0]) < 0.1, `Midday sun should be near center (got x=${midday.sunDir[0].toFixed(2)})`);
  assert.ok(afternoon.sunDir[0] > 0.65, `Afternoon sun should sweep West (got x=${afternoon.sunDir[0].toFixed(2)})`);

  // Elevation peaks at midday and drops low at sunset for long dynamic shadows
  assert.ok(midday.sunElevation > morning.sunElevation);
  assert.ok(midday.sunElevation > lateSunset.sunElevation);
  assert.ok(lateSunset.sunElevation < 0.35);

  // Atmosphere & night factor adjust cleanly across day -> afternoon -> night
  assert.equal(midday.nightFactor, 0);
  assert.ok(lateSunset.nightFactor > 0.2 && lateSunset.nightFactor < 0.7);
  assert.equal(midnight.nightFactor, 1);
  assert.ok(midnight.exposure < midday.exposure);
});

test('Shoreline reeds populate gentle riverbanks without overlapping obstacles and terrain slopes smoothly into water', () => {
  const layout = getContinentWorldLayout();
  assert.ok(layout.shoreReeds.length >= 150, `Expected shoreline reeds (>= 150), got ${layout.shoreReeds.length}`);
  for (const reed of layout.shoreReeds) {
    assert.equal(isWalkableAt(reed.x, reed.z), true, 'Shore reeds must sit on walkable riverbank');
    assert.equal(layout.collider.hasOverlap(reed.x, reed.z, 0.25), false, 'Shore reeds must not overlap obstacles');
  }

  // Verify no sharp cliff jump across coastal waterline along Blossom coast
  let prevY: number | null = null;
  for (let wx = -152; wx <= -122; wx += 1.5) {
    const y = sampleWorldGeo(wx, 120).elevation;
    if (prevY !== null) {
      assert.ok(Math.abs(y - prevY) < 0.55, `Coastal elevation step too abrupt near x=${wx}: ${prevY.toFixed(2)} -> ${y.toFixed(2)}`);
    }
    prevY = y;
  }
});

test('Wolf packs generate 3 to 4 wolves with rarer larger dire wolves and spawn only in Blossom Plains', () => {
  assert.equal(isWolfArchetype('amber_wolf'), true);
  assert.equal(isWolfArchetype('dire_wolf'), true);
  assert.equal(isWolfArchetype('goblin_raider'), false);

  let amberCount = 0;
  let direCount = 0;
  for (let i = 0; i < 60; i++) {
    const pack = generateWolfPack();
    assert.ok(pack.length === 3 || pack.length === 4, `Wolf pack size must be 3 or 4 (got ${pack.length})`);
    const packDires = pack.filter((w) => w === 'dire_wolf').length;
    assert.ok(packDires <= 2, `At most 2 dire wolves per pack (got ${packDires})`);
    for (const w of pack) {
      if (w === 'amber_wolf') amberCount++;
      else if (w === 'dire_wolf') direCount++;
      else assert.fail(`Unexpected non-wolf archetype in pack: ${w}`);
    }
  }
  assert.ok(amberCount > direCount, `Amber wolves (${amberCount}) must be more common than dire wolves (${direCount})`);
  assert.ok(direCount > 0, 'Dire wolves must still appear in packs');

  const blossomPackCenters: Array<[number, number]> = [
    [-108, 30],
    [-52, 98],
    [-116, 86],
    [-86, 134],
    [-44, -22],
  ];
  for (const [wx, wz] of blossomPackCenters) {
    assert.equal(sampleWorldGeo(wx, wz).region, 'blossom_plains', `Wolf pack center (${wx}, ${wz}) must be inside blossom_plains`);
    assert.equal(isWalkableAt(wx, wz), true, `Wolf pack center (${wx}, ${wz}) must be walkable`);
  }
});

test('Warrior 3-stage combo chains 1 -> 2 -> 3 within combo window and resets after finisher or expiry', () => {
  // Fresh idle starts on stage 1
  assert.equal(nextWarriorComboStage(0, 0), 1);
  // Active window advances 1 -> 2 -> 3
  assert.equal(nextWarriorComboStage(1, WARRIOR_COMBO_WINDOW_SEC * 0.5), 2);
  assert.equal(nextWarriorComboStage(2, 0.05), 3);
  // Finisher (stage 3) cycles back to stage 1 even if window > 0
  assert.equal(nextWarriorComboStage(3, 0.5), 1);
  // Expired combo window resets stage 1/2 back to stage 1
  assert.equal(nextWarriorComboStage(1, 0), 1);
  assert.equal(nextWarriorComboStage(2, 0), 1);

  // Stage 3 finisher lasts longer and deals stronger multiplier than earlier slashes
  assert.ok(WARRIOR_STAGE_DURATIONS[3] > WARRIOR_STAGE_DURATIONS[1]);
  assert.ok(WARRIOR_STAGE_DAMAGE_MULT[3] > WARRIOR_STAGE_DAMAGE_MULT[2]);
  assert.ok(WARRIOR_STAGE_DAMAGE_MULT[2] >= WARRIOR_STAGE_DAMAGE_MULT[1]);

  // Input buffering ignores accidental double-tap during initial windup (<20%), queues mid/late swing, and never queues out of stage 3
  const d1 = WARRIOR_STAGE_DURATIONS[1];
  assert.equal(canQueueWarriorCombo(1, d1 * 0.9, d1), false);
  assert.equal(canQueueWarriorCombo(1, d1 * 0.55, d1), true);
  assert.equal(canQueueWarriorCombo(2, d1 * 0.3, d1), true);
  assert.equal(canQueueWarriorCombo(3, WARRIOR_STAGE_DURATIONS[3] * 0.4, WARRIOR_STAGE_DURATIONS[3]), false);
});

test('Randomized merchant & contract POIs stay widely spaced, strictly on solid dry land, and clear of world props', () => {
  const seeds = [7, 42, 1337, 9001];
  const layoutsSeen = new Set<string>();

  for (const seed of seeds) {
    const pois = randomizeOverworldPois(seed);
    assert.equal(pois.length, INITIAL_POIS.length);

    const dynamicCoords: string[] = [];
    for (let i = 0; i < pois.length; i++) {
      const a = pois[i];
      assert.equal(isWalkableAt(a.x, a.z), true, `Seed ${seed}: ${a.id} must be walkable`);
      assert.equal(getBiomeAt(a.x, a.z), a.biome, `Seed ${seed}: ${a.id} biome mismatch`);

      if (a.type !== 'dungeon') {
        dynamicCoords.push(`${a.x},${a.z}`);
        const centerGeo = sampleWorldGeo(a.x, a.z);
        assert.ok(
          centerGeo.isLand && !centerGeo.onBridge && centerGeo.landValue >= 0.56,
          `Seed ${seed}: ${a.id} must sit on solid inland ground (landValue=${centerGeo.landValue.toFixed(2)})`
        );
        assert.equal(isHazardZoneAt(a.x, a.z), null, `Seed ${seed}: ${a.id} must not sit in hazard zone`);

        for (let k = 0; k < 8; k++) {
          const ang = (k / 8) * Math.PI * 2;
          const sx = a.x + Math.cos(ang) * 4.2;
          const sz = a.z + Math.sin(ang) * 4.2;
          const ringGeo = sampleWorldGeo(sx, sz);
          assert.ok(
            ringGeo.isLand && !ringGeo.onBridge && ringGeo.landValue >= 0.49,
            `Seed ${seed}: ${a.id} 4.2m ring must remain on solid dry land`
          );
        }

        const spawnDist = Math.hypot(a.x - SPAWN_X, a.z - SPAWN_Z);
        assert.ok(spawnDist >= 44, `Seed ${seed}: ${a.id} too close to Spawn (${spawnDist.toFixed(1)}m)`);
      }

      for (let j = i + 1; j < pois.length; j++) {
        const b = pois[j];
        const dist = Math.hypot(a.x - b.x, a.z - b.z);
        assert.ok(dist >= 54, `Seed ${seed}: ${a.id} and ${b.id} must be >= 54m apart (got ${dist.toFixed(1)}m)`);
      }
    }
    layoutsSeen.add(dynamicCoords.join('|'));
  }

  assert.ok(layoutsSeen.size >= 3, 'Expected different seeds to randomize merchant/contract placements');

  // Verify world layout props never overlap randomized merchant/contract stalls
  const samplePois = randomizeOverworldPois(42);
  const customLayout = getContinentWorldLayout(samplePois);
  for (const poi of samplePois) {
    if (poi.type === 'dungeon') continue;
    for (const tree of customLayout.trees) {
      const d = Math.hypot(tree.x - poi.x, tree.z - poi.z);
      assert.ok(d >= 5.0, `Tree clipped near randomized ${poi.id} (d=${d.toFixed(2)})`);
    }
    for (const rock of customLayout.rocks) {
      const d = Math.hypot(rock.x - poi.x, rock.z - poi.z);
      assert.ok(d >= 4.5, `Rock clipped near randomized ${poi.id} (d=${d.toFixed(2)})`);
    }
  }
});

test('Blossom Plains Bastion sits in lower-left Blossom Plains with clear front entrance, level ground, and solid rear walls', () => {
  const plainsDungeon = INITIAL_POIS.find((p) => p.id === 'poi_dungeon_plains');
  assert.ok(plainsDungeon, 'poi_dungeon_plains must exist in INITIAL_POIS');
  assert.equal(plainsDungeon.x, PLAINS_BASTION_X);
  assert.equal(plainsDungeon.z, PLAINS_BASTION_Z);
  assert.equal(plainsDungeon.biome, 'plains');

  const geoCenter = sampleWorldGeo(PLAINS_BASTION_X, PLAINS_BASTION_Z);
  assert.equal(geoCenter.region, 'blossom_plains', 'Bastion must sit inside Blossom Plains region');
  assert.equal(geoCenter.isLand, true);
  assert.equal(isWalkableAt(PLAINS_BASTION_X, PLAINS_BASTION_Z + 3.2), true);

  // Terrain plateau under the enlarged bastion should be gently flattened
  const elevCenter = sampleWorldGeo(PLAINS_BASTION_X, PLAINS_BASTION_Z).elevation;
  const elevDoor = sampleWorldGeo(PLAINS_BASTION_X, PLAINS_BASTION_Z + PLAINS_BASTION_EXTERIOR_DOOR_Z).elevation;
  const elevWallSide = sampleWorldGeo(PLAINS_BASTION_X - 7.75, PLAINS_BASTION_Z).elevation;
  assert.ok(Math.abs(elevCenter - elevDoor) < 0.25, 'Bastion courtyard elevation should be flat near entrance');
  assert.ok(Math.abs(elevCenter - elevWallSide) < 0.25, 'Bastion elevation should remain flat across enlarged walls');

  const layout = getContinentWorldLayout();
  // Enlarged doorway gap & front steps must be free of collision obstacles and props
  assert.equal(
    layout.collider.hasOverlap(PLAINS_BASTION_X, PLAINS_BASTION_Z + PLAINS_BASTION_EXTERIOR_DOOR_Z, 0.55),
    false,
    'Bastion center entrance must remain passable for entry/exit'
  );
  assert.equal(
    layout.collider.hasOverlap(PLAINS_BASTION_X, PLAINS_BASTION_Z + PLAINS_BASTION_RETURN_Z, 0.7),
    false,
    'Bastion front steps and return spawn point must remain clear'
  );

  // Rear and side enlarged bastion walls block walking straight into the masonry
  assert.equal(
    layout.collider.hasOverlap(PLAINS_BASTION_X, PLAINS_BASTION_Z - 6.95, 0.58),
    true,
    'Bastion rear wall collider must cover the enlarged back wall footprint'
  );
  assert.equal(
    layout.collider.hasOverlap(PLAINS_BASTION_X - 7.75, PLAINS_BASTION_Z - 4.45, 0.58),
    true,
    'Bastion west wall collider must cover the enlarged side wall'
  );
  assert.equal(
    layout.collider.hasOverlap(PLAINS_BASTION_X + 7.75, PLAINS_BASTION_Z - 4.45, 0.58),
    true,
    'Bastion east wall collider must cover the enlarged side wall'
  );
  const rearTest = resolveEntityWorldMove(
    layout.collider,
    PLAINS_BASTION_X,
    PLAINS_BASTION_Z - 10.2,
    PLAINS_BASTION_X,
    PLAINS_BASTION_Z - 7.6,
    0.58,
    false
  );
  assert.ok(
    rearTest.z < PLAINS_BASTION_Z - 8.8,
    `Bastion rear wall must block walking into enlarged back masonry (got z=${rearTest.z.toFixed(2)})`
  );
});

test('Dungeon 1 interior graph is 100% connected, prevents walking through masonry walls/pillars, and guides bot waypoints cleanly', () => {
  // Verify spawn, exit, boss, all enemies, and all treasures lie cleanly inside walkable Dungeon 1 space
  assert.equal(
    isPointInDungeon1(DUNGEON_1_ORIGIN_X + DUNGEON_1_SPAWN_LOCAL.x, DUNGEON_1_ORIGIN_Z + DUNGEON_1_SPAWN_LOCAL.z, 0.55),
    true
  );
  assert.equal(
    isPointInDungeon1(DUNGEON_1_ORIGIN_X + DUNGEON_1_EXIT_LOCAL.x, DUNGEON_1_ORIGIN_Z + DUNGEON_1_EXIT_LOCAL.z, 0.45),
    true
  );
  assert.equal(
    isPointInDungeon1(DUNGEON_1_ORIGIN_X + DUNGEON_1_BOSS_LOCAL.x, DUNGEON_1_ORIGIN_Z + DUNGEON_1_BOSS_LOCAL.z, 0.65),
    true
  );

  for (const en of DUNGEON_1_ENEMIES) {
    assert.equal(
      isPointInDungeon1(DUNGEON_1_ORIGIN_X + en.lx, DUNGEON_1_ORIGIN_Z + en.lz, 0.45),
      true,
      `Enemy spawn ${en.archetype} at (${en.lx}, ${en.lz}) must sit inside walkable Dungeon 1 floor`
    );
  }
  for (const tr of DUNGEON_1_TREASURES) {
    assert.equal(
      isPointInDungeon1(DUNGEON_1_ORIGIN_X + tr.lx, DUNGEON_1_ORIGIN_Z + tr.lz, 0.35),
      true,
      `Treasure at (${tr.lx}, ${tr.lz}) must sit inside walkable Dungeon 1 floor`
    );
  }

  // Verify every single room/corridor rectangle is reachable via BFS from Spawn (2)
  const overlap = (a: (typeof DUNGEON_1_RECTS)[number], b: (typeof DUNGEON_1_RECTS)[number]) =>
    a.x1 < b.x2 && a.x2 > b.x1 && a.z1 < b.z2 && a.z2 > b.z1;

  const startIdx = getDungeon1RectAt(DUNGEON_1_SPAWN_LOCAL.x, DUNGEON_1_SPAWN_LOCAL.z);
  const bossIdx = getDungeon1RectAt(DUNGEON_1_BOSS_LOCAL.x, DUNGEON_1_BOSS_LOCAL.z);
  const visited = new Set<number>([startIdx]);
  const queue: number[] = [startIdx];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (let j = 0; j < DUNGEON_1_RECTS.length; j++) {
      if (!visited.has(j) && overlap(DUNGEON_1_RECTS[cur], DUNGEON_1_RECTS[j])) {
        visited.add(j);
        queue.push(j);
      }
    }
  }
  assert.equal(visited.has(bossIdx), true, 'Boss Room must be connected to Spawn');
  assert.equal(
    visited.size,
    DUNGEON_1_RECTS.length,
    `Every Dungeon 1 rect must be reachable (visited ${visited.size}/${DUNGEON_1_RECTS.length})`
  );

  // Outer wall collision blocks stepping out of spawn room into void
  const sx = DUNGEON_1_ORIGIN_X + DUNGEON_1_SPAWN_LOCAL.x;
  const sz = DUNGEON_1_ORIGIN_Z + DUNGEON_1_SPAWN_LOCAL.z;
  const blockedSouth = resolveDungeon1Move(sx, sz, sx, DUNGEON_1_ORIGIN_Z + 40, 0.58);
  assert.ok(blockedSouth.z <= DUNGEON_1_ORIGIN_Z + 30 - 0.5, 'Outer wall must clamp actor inside spawn room');

  // Interior pillar/basin collision pushes actor outside obstacle radius
  const basin = DUNGEON_1_OBSTACLES.find((o) => o.kind === 'basin')!;
  const bx = DUNGEON_1_ORIGIN_X + basin.x;
  const bz = DUNGEON_1_ORIGIN_Z + basin.z;
  const pushed = resolveDungeon1Move(bx - (basin.r + 1.0), bz, bx, bz, 0.58);
  assert.ok(Math.hypot(pushed.x - bx, pushed.z - bz) >= basin.r + 0.56, 'Basin obstacle must repel actor');

  // Bot waypoint navigation around walls from Spawn toward Central Hall targets walkable foyer doorway first
  const wp = findDungeon1NextWaypoint(
    sx,
    sz,
    DUNGEON_1_ORIGIN_X + 3,
    DUNGEON_1_ORIGIN_Z + 12
  );
  assert.equal(isPointInDungeon1(wp.x, wp.z, 0.4), true, 'Waypoint must be on walkable Dungeon 1 ground');
  assert.ok(wp.z < sz, `Waypoint from Spawn toward Central Hall should head North toward foyer (wp.z=${wp.z}, sz=${sz})`);
});

test('Backlog catalog dynamically syncs every weapon, consumable, ring, cosmetic, and enemy with stats and descriptions', () => {
  const entries = getBacklogEntries();
  const counts = getBacklogCounts(entries);

  const expectedItems = CONSUMABLES_CATALOG.length + RINGS_CATALOG.length + COSMETICS_CATALOG.length;
  assert.equal(counts.weapons, WEAPONS_CATALOG.length);
  assert.equal(counts.items, expectedItems);
  assert.equal(counts.enemies, ENEMY_CATALOG.length);
  assert.equal(counts.total, WEAPONS_CATALOG.length + expectedItems + ENEMY_CATALOG.length);

  // Every UID is unique and every entry carries non-empty description and stat pairs
  const seenUids = new Set<string>();
  for (const entry of entries) {
    assert.equal(seenUids.has(entry.uid), false, `Duplicate backlog uid: ${entry.uid}`);
    seenUids.add(entry.uid);
    assert.ok(entry.name.trim().length > 0, `Missing name on ${entry.uid}`);
    assert.ok(entry.description.trim().length > 8, `Missing description on ${entry.uid}`);
    assert.ok(entry.stats.length >= 4, `Expected at least 4 stats on ${entry.uid}`);
  }

  // Spot check all wolf & boss entries exist in enemy catalog
  for (const arch of ['amber_wolf', 'dire_wolf', 'dungeon_warden', 'final_boss'] as const) {
    assert.ok(
      entries.some((e) => e.modelKind === 'enemy' && e.modelId === arch),
      `Enemy ${arch} missing from Backlog`
    );
  }
});

test('Backlog filtering separates weapons, items (with sub-filters), enemies, and search queries accurately', () => {
  const entries = getBacklogEntries();

  assert.equal(filterBacklogEntries(entries, 'weapons', '', 'all').length, WEAPONS_CATALOG.length);
  assert.equal(
    filterBacklogEntries(entries, 'items', '', 'Consumível').length,
    CONSUMABLES_CATALOG.length
  );
  assert.equal(filterBacklogEntries(entries, 'items', '', 'Anel').length, RINGS_CATALOG.length);
  assert.equal(
    filterBacklogEntries(entries, 'items', '', 'Cosmético').length,
    COSMETICS_CATALOG.length
  );
  assert.equal(filterBacklogEntries(entries, 'enemies', '', 'all').length, ENEMY_CATALOG.length);

  const wolfMatches = filterBacklogEntries(entries, 'enemies', 'Lobo', 'all');
  assert.equal(wolfMatches.length, 2, 'Expected both Amber Wolf and Dire Wolf when searching Lobo');

  const obsidianMatches = filterBacklogEntries(entries, 'weapons', 'Obsidiana', 'all');
  assert.ok(obsidianMatches.length >= 1, 'Expected Obsidian Reaver when searching Obsidiana');
});

test('Blossom Plains goblin bands spawn 3-4 mixed dagger/spear goblins on walkable Blossom Plains and Jockey steer opposes input toward enemies', () => {
  assert.equal(isGoblinPackArchetype('goblin_dagger'), true);
  assert.equal(isGoblinPackArchetype('goblin_spear'), true);
  assert.equal(isGoblinPackArchetype('goblin_raider'), false);

  for (let i = 0; i < 40; i++) {
    const pack = generateGoblinPack();
    assert.ok(pack.length === 3 || pack.length === 4, `Goblin pack size must be 3 or 4 (got ${pack.length})`);
    assert.equal(pack.includes('goblin_dagger'), true, 'Every pack should include dagger goblins');
    assert.equal(pack.includes('goblin_spear'), true, 'Every pack should include spear goblins');
  }

  const blossomGoblinCenters: Array<[number, number]> = [
    [-94, 18],
    [-60, 128],
    [-132, 54],
    [-72, 162],
  ];
  for (const [gx, gz] of blossomGoblinCenters) {
    assert.equal(sampleWorldGeo(gx, gz).region, 'blossom_plains', `Goblin center (${gx}, ${gz}) must sit in blossom_plains`);
    assert.equal(isWalkableAt(gx, gz), true, `Goblin center (${gx}, ${gz}) must be walkable`);
  }

  // Jockey steering resists/reverses player input and pulls toward nearby enemies
  const steer = computeJockeySteerVector(0, 1, 10, 0);
  assert.ok(steer.dz < 0, `Jockey steer should push opposite to +Z input (got dz=${steer.dz.toFixed(2)})`);
  assert.ok(steer.dx > 0.5, `Jockey steer should pull toward +X enemy cluster (got dx=${steer.dx.toFixed(2)})`);

  // Verify both new goblins synced automatically into Backlog catalog
  const backlog = getBacklogEntries();
  assert.ok(backlog.some((e) => e.modelKind === 'enemy' && e.modelId === 'goblin_dagger'));
  assert.ok(backlog.some((e) => e.modelKind === 'enemy' && e.modelId === 'goblin_spear'));
});

test('Sun shadow projection flips direction across morning/noon/afternoon and lengthens at low sun elevation', () => {
  const morning = computeDayNightState(35);
  const midday = computeDayNightState(150);
  const sunset = computeDayNightState(445);
  const midnight = computeDayNightState(630);

  const pMorning = computeSunShadowProjection(morning.sunDir, morning.nightFactor);
  const pMidday = computeSunShadowProjection(midday.sunDir, midday.nightFactor);
  const pSunset = computeSunShadowProjection(sunset.sunDir, sunset.nightFactor);
  const pMidnight = computeSunShadowProjection(midnight.sunDir, midnight.nightFactor);

  // Morning sun is East (sunDir[0] < 0) -> shadow projects West (dirX > 0); Sunset reverses it
  assert.ok(pMorning.dirX > 0.3, `Morning shadow should cast +X (got ${pMorning.dirX.toFixed(2)})`);
  assert.ok(pSunset.dirX < -0.5, `Sunset shadow should cast -X (got ${pSunset.dirX.toFixed(2)})`);
  assert.ok(Math.abs(pMorning.yaw - pSunset.yaw) > 1.2, 'Shadow yaw must rotate meaningfully from morning to afternoon');

  // Low sunset shadows stretch much longer than high midday shadows
  assert.ok(pSunset.stretch > pMidday.stretch * 1.8, `Sunset stretch (${pSunset.stretch.toFixed(2)}) must exceed midday (${pMidday.stretch.toFixed(2)})`);
  assert.ok(pMidnight.opacity < pMidday.opacity, 'Night moonlight shadow should be softer than daytime sun shadow');
});

test('Drifting cloud shadow sampling varies smoothly across terrain, drifts over time, and softens at night', () => {
  const samples = new Set<string>();
  for (let x = -120; x <= 80; x += 25) {
    for (let z = -80; z <= 120; z += 25) {
      const f = sampleCloudShadowFactor(x, z, 0, 0);
      assert.ok(f >= 0 && f <= 1, `Cloud shadow factor out of range: ${f}`);
      samples.add(f.toFixed(2));
    }
  }
  assert.ok(samples.size >= 8, 'Cloud shadows should form organic dappled variation across the terrain');

  // Verify wind drift shifts cloud shadow field over elapsed time
  let driftChanged = false;
  for (let x = -100; x <= 60; x += 20) {
    const f0 = sampleCloudShadowFactor(x, 40, 0, 0);
    const f1 = sampleCloudShadowFactor(x, 40, 14, 0);
    if (Math.abs(f1 - f0) > 0.08) {
      driftChanged = true;
      break;
    }
  }
  assert.equal(driftChanged, true, 'Cloud shadows must drift visibly over time');

  // Night dampens cloud shadow contrast cleanly
  let maxDay = 0;
  let maxNight = 0;
  for (let x = -120; x <= 120; x += 15) {
    maxDay = Math.max(maxDay, sampleCloudShadowFactor(x, 60, 0, 0));
    maxNight = Math.max(maxNight, sampleCloudShadowFactor(x, 60, 0, 1));
  }
  assert.ok(maxNight < maxDay * 0.5, 'Night cloud shadow strength must soften relative to daytime');
});

test('Dungeon 1 room progression doors block movement/LoS while closed and unlock sequentially from spawn to boss vault', () => {
  const allClosed = new Set(DUNGEON_1_DOORS.map((d) => d.id));

  for (const en of DUNGEON_1_ENEMIES) {
    assert.equal(
      isPointInDungeon1(DUNGEON_1_ORIGIN_X + en.lx, DUNGEON_1_ORIGIN_Z + en.lz, 0.4, allClosed),
      true,
      `Enemy ${en.archetype} at (${en.lx}, ${en.lz}) must not overlap a closed door`
    );
  }
  for (const tr of DUNGEON_1_TREASURES) {
    assert.equal(
      isPointInDungeon1(DUNGEON_1_ORIGIN_X + tr.lx, DUNGEON_1_ORIGIN_Z + tr.lz, 0.3, allClosed),
      true,
      `Treasure at (${tr.lx}, ${tr.lz}) must not overlap a closed door`
    );
  }

  const enemiesByRoom = new Map<string, number>();
  for (const en of DUNGEON_1_ENEMIES) {
    const rid = getDungeon1RoomAt(DUNGEON_1_ORIGIN_X + en.lx, DUNGEON_1_ORIGIN_Z + en.lz);
    enemiesByRoom.set(rid, (enemiesByRoom.get(rid) ?? 0) + 1);
  }
  for (const door of DUNGEON_1_DOORS) {
    assert.ok(
      (enemiesByRoom.get(door.fromRoom) ?? 0) >= 1,
      `Door ${door.id} from ${door.fromRoom} must be guarded by at least 1 enemy`
    );
  }

  const door0 = DUNGEON_1_DOORS.find((d) => d.id === 'door_spawn_north')!;
  const startX = DUNGEON_1_ORIGIN_X + door0.cx;
  const startZ = DUNGEON_1_ORIGIN_Z + door0.z2 + 1.2;
  const destZ = DUNGEON_1_ORIGIN_Z + door0.z1 - 2.0;

  assert.equal(
    hasDungeon1LineOfSight(startX, startZ, startX, destZ, 0.35, allClosed),
    false,
    'Closed door must block line of sight into next room'
  );
  const blockedMove = resolveDungeon1Move(startX, startZ, startX, destZ, 0.58, allClosed);
  assert.ok(
    blockedMove.z >= DUNGEON_1_ORIGIN_Z + door0.z2 + 0.4,
    `Closed door must block player from crossing threshold (got z=${blockedMove.z.toFixed(2)})`
  );

  const afterSpawnOpen = new Set(allClosed);
  afterSpawnOpen.delete('door_spawn_north');
  assert.equal(
    hasDungeon1LineOfSight(startX, startZ, startX, destZ, 0.35, afterSpawnOpen),
    true,
    'Open door must restore line of sight'
  );
  const openStep = resolveDungeon1Move(
    startX,
    DUNGEON_1_ORIGIN_Z + door0.cz,
    startX,
    DUNGEON_1_ORIGIN_Z + door0.cz - 0.6,
    0.58,
    afterSpawnOpen
  );
  assert.ok(openStep.z < DUNGEON_1_ORIGIN_Z + door0.cz, 'Open door must allow walking through');

  const unlockedRooms = new Set<string>(['room_spawn']);
  const queue: string[] = ['room_spawn'];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const d of DUNGEON_1_DOORS) {
      if (d.fromRoom === cur && !unlockedRooms.has(d.toRoom)) {
        unlockedRooms.add(d.toRoom);
        queue.push(d.toRoom);
      }
    }
  }
  assert.equal(
    unlockedRooms.size,
    DUNGEON_1_ROOMS.length,
    `Sequential room progression must unlock all ${DUNGEON_1_ROOMS.length} rooms (unlocked ${unlockedRooms.size})`
  );
});

test('Corrupted Idol spawns exclusively as a pair in Dungeon 1 Central Hall with water weakness and lightning/fire/earth resistance', () => {
  assert.equal(isCorruptedIdolArchetype('corrupted_idol'), true);
  assert.equal(isCorruptedIdolArchetype('goblin_dagger'), false);
  assert.equal(isCorruptedIdolArchetype('dungeon_warden'), false);

  assert.equal(getElementalDamageMultiplier('corrupted_idol', 'water'), 1.5);
  assert.equal(getElementalDamageMultiplier('corrupted_idol', 'lightning'), 0.55);
  assert.equal(getElementalDamageMultiplier('corrupted_idol', 'fire'), 0.55);
  assert.equal(getElementalDamageMultiplier('corrupted_idol', 'earth'), 0.55);
  assert.equal(getElementalDamageMultiplier('corrupted_idol', 'ice'), 1.0);
  assert.equal(getElementalDamageMultiplier('corrupted_idol', 'physical'), 1.0);

  const idols = DUNGEON_1_ENEMIES.filter((en) => en.archetype === 'corrupted_idol');
  assert.equal(idols.length, 2, 'Dungeon 1 must spawn exactly 2 Corrupted Idols together');
  for (const idol of idols) {
    const room = getDungeon1RoomAt(DUNGEON_1_ORIGIN_X + idol.lx, DUNGEON_1_ORIGIN_Z + idol.lz);
    assert.equal(room, 'room_central', 'Both Corrupted Idols must spawn inside Salão Central dos Pilares');
  }

  const centralHallEnemies = DUNGEON_1_ENEMIES.filter(
    (en) => getDungeon1RoomAt(DUNGEON_1_ORIGIN_X + en.lx, DUNGEON_1_ORIGIN_Z + en.lz) === 'room_central'
  );
  assert.equal(centralHallEnemies.length, 2, 'Central Hall must exclusively contain the pair of 2 Corrupted Idols');

  const backlog = getBacklogEntries();
  const idolBacklog = backlog.find((e) => e.modelKind === 'enemy' && e.modelId === 'corrupted_idol');
  assert.ok(idolBacklog, 'Ídolo Corrompido must appear in Backlog');
  assert.ok(backlog.some((e) => e.modelKind === 'weapon' && e.modelId === 'wp_tide_scepter'));

  assert.equal(IDOL_BLEED_CHANCE_PER_HIT, 0.1);
  assert.equal(shouldInflictIdolBleed(0.0), true);
  assert.equal(shouldInflictIdolBleed(0.099), true);
  assert.equal(shouldInflictIdolBleed(0.1), false);
  assert.equal(shouldInflictIdolBleed(0.5), false);
});

test('Forest & Swamp overhaul populates giant mangroves, glossy poison pools, dense 3D foliage, perched crows, and spring branch physics', () => {
  const layout = getContinentWorldLayout();

  // Giant mangrove trees densely populate swamp_forest while keeping the Swamp teleport (-136, -98) clear
  const swampTrees = layout.trees.filter((t) => t.region === 'swamp_forest');
  assert.ok(swampTrees.length >= 35, `Expected dense swamp_forest mangrove trees (>= 35), got ${swampTrees.length}`);
  for (const t of swampTrees) {
    const distFromTeleport = Math.hypot(t.x - -136, t.z - -98);
    assert.ok(
      distFromTeleport >= 4.2,
      `Swamp mangrove tree at (${t.x.toFixed(1)}, ${t.z.toFixed(1)}) must not block swamp teleport (-136, -98)`
    );
  }

  // Glossy poison pools align with poison hazard zones inside swamp_forest
  assert.ok(layout.swampPools.length >= 6, `Expected >= 6 sculpted swamp poison pools, got ${layout.swampPools.length}`);
  for (const pool of layout.swampPools) {
    assert.equal(isHazardZoneAt(pool.x, pool.z), 'poison', `Swamp pool at (${pool.x}, ${pool.z}) must match poison hazard`);
    assert.equal(sampleWorldGeo(pool.x, pool.z).region, 'swamp_forest');
  }

  // Serpentine surface roots & dense 3D swamp flora (ferns, reeds, shrubs, lily pads)
  assert.ok(layout.swampSurfaceRoots.length >= 20, `Expected >= 20 serpentine surface roots, got ${layout.swampSurfaceRoots.length}`);
  assert.ok(layout.swampFerns.length >= 250, `Expected >= 250 3D swamp ferns, got ${layout.swampFerns.length}`);
  assert.ok(layout.swampReeds.length >= 200, `Expected >= 200 3D swamp reeds, got ${layout.swampReeds.length}`);
  assert.ok(layout.swampShrubs.length >= 80, `Expected >= 80 3D swamp shrubs, got ${layout.swampShrubs.length}`);
  assert.ok(layout.swampLilyPads.length >= 35, `Expected >= 35 floating lily pads, got ${layout.swampLilyPads.length}`);

  // Interactive perched crows on both low tree branches and fallen mossy logs
  assert.ok(layout.swampCrows.length >= 10, `Expected >= 10 interactive perched crows, got ${layout.swampCrows.length}`);
  assert.ok(layout.swampCrows.some((c) => c.perchKind === 'branch'), 'Expected crows perched on low tree branches');
  assert.ok(layout.swampCrows.some((c) => c.perchKind === 'log'), 'Expected crows perched on fallen mossy logs');
  for (const crow of layout.swampCrows) {
    assert.equal(sampleWorldGeo(crow.x, crow.z).region, 'swamp_forest');
  }

  // Branch recoil damped spring oscillates and settles smoothly back to 0
  let angle = 0;
  let velocity = -4.6;
  let minAngle = 0;
  let maxAngle = 0;
  for (let i = 0; i < 180; i++) {
    const next = stepBranchSpring(angle, velocity, 1 / 60);
    angle = next.angle;
    velocity = next.velocity;
    if (angle < minAngle) minAngle = angle;
    if (angle > maxAngle) maxAngle = angle;
  }
  assert.ok(minAngle < -0.18, `Expected visible downward branch recoil (minAngle=${minAngle.toFixed(3)})`);
  assert.ok(maxAngle > 0.04, `Expected spring overshoot rebound (maxAngle=${maxAngle.toFixed(3)})`);
  assert.ok(Math.abs(angle) < 0.02, `Expected spring to damp back near rest after 3s (angle=${angle.toFixed(4)})`);
});

test('Swamp fireflies wander smoothly through the air, pulse glow, record trailing light positions, and reset trails cleanly on wrap', () => {
  const ff: SwampFireflyState = {
    x: -136,
    y: 1.5,
    z: -98,
    heading: 0.4,
    speed: 2.0,
    baseYOff: 1.3,
    phase: 0.5,
    blinkFreq: 2.4,
    wanderFreq: 1.1,
    r: 0.92,
    g: 1.0,
    b: 0.42,
    trailSampleTimer: 0,
    trailX: new Float32Array(FIREFLY_TRAIL_POINTS).fill(-136),
    trailY: new Float32Array(FIREFLY_TRAIL_POINTS).fill(1.5),
    trailZ: new Float32Array(FIREFLY_TRAIL_POINTS).fill(-98),
  };

  let minGlow = Infinity;
  let maxGlow = -Infinity;
  for (let i = 0; i < 60; i++) {
    const res = stepSwampFirefly(ff, 1 / 30, i / 30, 0.2, -136, -98, 38);
    assert.equal(res.wrapped, false);
    if (res.glow < minGlow) minGlow = res.glow;
    if (res.glow > maxGlow) maxGlow = res.glow;
  }

  // Firefly must move organically, hover above ground, pulse glow, and form a non-zero light trail
  const movedDist = Math.hypot(ff.x - -136, ff.z - -98);
  assert.ok(movedDist > 1.0, `Expected firefly to wander smoothly (moved ${movedDist.toFixed(2)}m)`);
  assert.ok(ff.y > 0.6 && ff.y < 3.0, `Expected firefly to hover naturally above swamp floor (y=${ff.y.toFixed(2)})`);
  assert.ok(maxGlow - minGlow > 0.35, `Expected visible bioluminescent glow pulse (${minGlow.toFixed(2)}..${maxGlow.toFixed(2)})`);
  const trailSpan = Math.hypot(
    ff.trailX[0] - ff.trailX[FIREFLY_TRAIL_POINTS - 1],
    ff.trailZ[0] - ff.trailZ[FIREFLY_TRAIL_POINTS - 1]
  );
  assert.ok(trailSpan > 0.35, `Expected visible light trail behind firefly (span=${trailSpan.toFixed(2)}m)`);

  // Wrapping across the streaming window must collapse the trail to the wrapped point (no stray streaks)
  ff.x = -136 + 21;
  const wrapRes = stepSwampFirefly(ff, 1 / 30, 3.0, 0.2, -136, -98, 38);
  assert.equal(wrapRes.wrapped, true);
  for (let k = 0; k < FIREFLY_TRAIL_POINTS; k++) {
    assert.ok(Math.abs(ff.trailX[k] - ff.x) < 1e-4);
    assert.ok(Math.abs(ff.trailZ[k] - ff.z) < 1e-4);
  }
});

test('Living Jars spawn exclusively inside Dungeon 1 with all 4 ceramic variants, stay disguised behind closed doors, and scale explosions by size', () => {
  assert.equal(isLivingJarArchetype('living_jar'), true);
  assert.equal(isLivingJarArchetype('corrupted_idol'), false);
  assert.equal(LIVING_JAR_VARIANTS.length, 4);

  // All 4 distinct jar variants must exist inside DUNGEON_1_ENEMIES and never inside room_central (Corrupted Idol room)
  const jarSpawns = DUNGEON_1_ENEMIES.filter((en) => en.archetype === 'living_jar');
  assert.ok(jarSpawns.length >= 4, `Expected at least 4 Living Jar spawns in Dungeon 1, got ${jarSpawns.length}`);
  const seenVariants = new Set(jarSpawns.map((j) => j.jarVariant));
  for (const v of LIVING_JAR_VARIANTS) {
    assert.equal(seenVariants.has(v), true, `Missing Living Jar variant "${v}" in Dungeon 1`);
  }
  for (const j of jarSpawns) {
    const rid = getDungeon1RoomAt(DUNGEON_1_ORIGIN_X + j.lx, DUNGEON_1_ORIGIN_Z + j.lz);
    assert.notEqual(rid, 'room_central', 'Living Jars must not spawn inside Salão Central dos Pilares');
    assert.equal(
      isPointInDungeon1(DUNGEON_1_ORIGIN_X + j.lx, DUNGEON_1_ORIGIN_Z + j.lz, 0.48),
      true,
      `Living Jar (${j.jarVariant}) at (${j.lx}, ${j.lz}) must sit on walkable Dungeon 1 floor`
    );
  }

  // Awakening logic: stays dormant while room is locked/unrevealed, wakes when room opens & player enters or when damaged
  assert.equal(
    shouldLivingJarAwaken({ roomRevealed: false, playerInSameRoom: false, distToPlayer: 3.0, wasDamaged: false }),
    false
  );
  assert.equal(
    shouldLivingJarAwaken({ roomRevealed: true, playerInSameRoom: false, distToPlayer: 12.0, wasDamaged: false }),
    false
  );
  assert.equal(
    shouldLivingJarAwaken({ roomRevealed: true, playerInSameRoom: true, distToPlayer: 9.0, wasDamaged: false }),
    true
  );
  assert.equal(
    shouldLivingJarAwaken({ roomRevealed: false, playerInSameRoom: false, distToPlayer: 10.0, wasDamaged: true }),
    true
  );

  // Telegraph prime duration must be within 1.5 - 2.0s and explosion radius/damage must scale with jar size
  const wStats = getLivingJarExplosionStats('warrior', 36);
  const bStats = getLivingJarExplosionStats('balloon', 36);
  const tStats = getLivingJarExplosionStats('tall', 36);
  const rStats = getLivingJarExplosionStats('round', 36);
  for (const v of LIVING_JAR_VARIANTS) {
    const spec = LIVING_JAR_SPECS[v];
    assert.ok(
      spec.primeDuration >= 1.5 && spec.primeDuration <= 2.0,
      `Variant ${v} primeDuration (${spec.primeDuration}s) must be in 1.5..2.0s`
    );
  }
  assert.ok(wStats.radius > bStats.radius && bStats.radius > tStats.radius && tStats.radius > rStats.radius);
  assert.ok(wStats.damage > bStats.damage && bStats.damage > tStats.damage && tStats.damage > rStats.damage);

  // Living Jar must automatically appear in Backlog with Dungeon 1 metadata
  const backlog = getBacklogEntries();
  const jarEntry = backlog.find((e) => e.modelKind === 'enemy' && e.modelId === 'living_jar');
  assert.ok(jarEntry, 'Jarro Vivo must appear in Backlog');
});

test('Drop rates overhaul: wolves drop ONLY gold, Area 1 regular drops are gray only, and non-wolf enemies have 5% green any-type drop', () => {
  assert.equal(ENEMY_GREEN_DROP_CHANCE, 0.05);

  // Wolves ALWAYS drop gold only across all biomes and rolls (even greenRoll = 0 and high categoryRoll)
  for (const wolfArch of ['amber_wolf', 'dire_wolf'] as const) {
    for (const biome of ['plains', 'swamp', 'frost', 'volcanic'] as const) {
      for (const greenRoll of [0, 0.01, 0.049, 0.5, 0.99]) {
        for (const categoryRoll of [0, 0.65, 0.95]) {
          const out = resolveEnemyLootDrop({
            archetype: wolfArch,
            biome,
            isElite: true,
            greenRoll,
            categoryRoll,
            rarityRoll: 0.01,
          });
          assert.equal(out.kind, 'gold', `${wolfArch} in ${biome} must ONLY drop gold`);
        }
      }
    }
  }

  // Non-wolf enemies: exactly 5% chance (greenRoll < 0.05) to drop a random green ('uncommon') item of any type
  const nonWolves = ['goblin_raider', 'goblin_dagger', 'ruin_sentinel', 'living_jar', 'corrupted_idol', 'dungeon_warden'] as const;
  for (const arch of nonWolves) {
    const greenHit = resolveEnemyLootDrop({
      archetype: arch,
      biome: 'plains',
      greenRoll: 0.0499,
      categoryRoll: 0.1,
      rarityRoll: 0.1,
    });
    assert.deepEqual(greenHit, { kind: 'green_any', rarity: 'uncommon' });

    const greenMissEquip = resolveEnemyLootDrop({
      archetype: arch,
      biome: 'plains',
      isElite: true,
      isWarden: arch === 'dungeon_warden',
      greenRoll: 0.05,
      categoryRoll: 0.95,
      rarityRoll: 0.01,
    });
    // Area 1 ('plains') regular equipment drop must ALWAYS be gray ('common') — never rare/epic/legendary
    assert.deepEqual(greenMissEquip, { kind: 'equipment', rarity: 'common' });

    const greenMissItem = resolveEnemyLootDrop({
      archetype: arch,
      biome: 'plains',
      greenRoll: 0.25,
      categoryRoll: 0.72,
      rarityRoll: 0.01,
    });
    assert.deepEqual(greenMissItem, { kind: 'item', rarity: 'common' });
  }

  // rollRandomGreenItem covers weapons, rings, and cosmetics — all strictly green ('uncommon')
  const gWeapon = rollRandomGreenItem('warrior', 0.1, 0.4);
  assert.equal(gWeapon.kind, 'weapon');
  assert.equal(gWeapon.weapon.rarity, 'uncommon');

  const gRing = rollRandomGreenItem('warrior', 0.5, 0.4);
  assert.equal(gRing.kind, 'ring');
  assert.equal(gRing.ring.rarity, 'uncommon');

  const gCosmetic = rollRandomGreenItem('warrior', 0.85, 0.4);
  assert.equal(gCosmetic.kind, 'cosmetic');
  assert.equal(gCosmetic.cosmetic.rarity, 'uncommon');

  // Exact-rarity ring lookup must return null for 'common' (no common rings exist, preventing green leaks)
  assert.equal(rollRandomRingByRarity('common'), null);
  const uncRing = rollRandomRingByRarity('uncommon', 0.2);
  assert.ok(uncRing && uncRing.rarity === 'uncommon');
});

test('Dungeon 1 final vault chest sits in room_vault, always grants a green item, and has 10% chance for bonus gray weapon', () => {
  assert.equal(VAULT_CHEST_BONUS_GRAY_WEAPON_CHANCE, 0.1);

  const chestWorldX = DUNGEON_1_ORIGIN_X + DUNGEON_1_VAULT_CHEST_LOCAL.x;
  const chestWorldZ = DUNGEON_1_ORIGIN_Z + DUNGEON_1_VAULT_CHEST_LOCAL.z;
  assert.equal(getDungeon1RoomAt(chestWorldX, chestWorldZ), 'room_vault');
  assert.equal(isPointInDungeon1(chestWorldX, chestWorldZ, 0.8), true);

  // All remaining Dungeon 1 floor treasures must be gray ('common')
  for (const tr of DUNGEON_1_TREASURES) {
    assert.equal(tr.rarity, 'common', `Dungeon 1 treasure at (${tr.lx}, ${tr.lz}) must be gray/common`);
  }

  // Vault chest always gives guaranteed 'uncommon' (green) + 10% chance for bonus 'common' (gray) weapon
  const bonusHit0 = rollDungeon1VaultChestLoot(0.0);
  assert.equal(bonusHit0.guaranteedRarity, 'uncommon');
  assert.equal(bonusHit0.bonusCommonWeapon, true);

  const bonusHitEdge = rollDungeon1VaultChestLoot(0.0999);
  assert.equal(bonusHitEdge.guaranteedRarity, 'uncommon');
  assert.equal(bonusHitEdge.bonusCommonWeapon, true);

  const bonusMissEdge = rollDungeon1VaultChestLoot(0.1);
  assert.equal(bonusMissEdge.guaranteedRarity, 'uncommon');
  assert.equal(bonusMissEdge.bonusCommonWeapon, false);

  const bonusMissHigh = rollDungeon1VaultChestLoot(0.75);
  assert.equal(bonusMissHigh.guaranteedRarity, 'uncommon');
  assert.equal(bonusMissHigh.bonusCommonWeapon, false);
});

test('4 melee weapon categories define distinct speed/damage curves and cover all melee/hybrid weapons including Knight starter Espada Reta', () => {
  // All 4 categories exist with requested PT-BR names & tiers
  assert.equal(MELEE_WEAPON_CATEGORIES.straight_sword.label, 'Espada Reta');
  assert.equal(MELEE_WEAPON_CATEGORIES.straight_sword.speedLabel, 'Média');
  assert.equal(MELEE_WEAPON_CATEGORIES.straight_sword.damageLabel, 'Médio');

  assert.equal(MELEE_WEAPON_CATEGORIES.daggers.label, 'Adagas');
  assert.equal(MELEE_WEAPON_CATEGORIES.daggers.speedLabel, 'Alta');
  assert.equal(MELEE_WEAPON_CATEGORIES.daggers.damageLabel, 'Baixo');

  assert.equal(MELEE_WEAPON_CATEGORIES.greatsword.label, 'Espada Grande');
  assert.equal(MELEE_WEAPON_CATEGORIES.greatsword.speedLabel, 'Lenta');
  assert.equal(MELEE_WEAPON_CATEGORIES.greatsword.damageLabel, 'Alto');

  assert.equal(MELEE_WEAPON_CATEGORIES.hammer.label, 'Martelo');
  assert.equal(MELEE_WEAPON_CATEGORIES.hammer.speedLabel, 'Lenta');
  assert.equal(MELEE_WEAPON_CATEGORIES.hammer.damageLabel, 'Médio');

  // Knight starter sword belongs to Espada Reta with neutral 1.0x speed & 1.0x damage
  const starter = getWeaponById('wp_iron_greatsword');
  assert.equal(starter.meleeCategory, 'straight_sword');
  assert.deepEqual(getWeaponCategoryModifiers(starter), { speedMult: 1.0, damageMult: 1.0 });
  assert.equal(getWarriorComboStageDuration(1, starter), WARRIOR_STAGE_DURATIONS[1]);
  assert.equal(getWarriorComboStageDuration(3, starter), WARRIOR_STAGE_DURATIONS[3]);

  // Every melee/hybrid weapon has a valid category; every magic weapon stays uncategorized (neutral 1.0/1.0)
  const seenCategories = new Set<string>();
  for (const w of WEAPONS_CATALOG) {
    if (w.kind === 'magic') {
      assert.equal(w.meleeCategory, undefined, `Magic weapon ${w.id} should not carry a meleeCategory`);
      assert.deepEqual(getWeaponCategoryModifiers(w), { speedMult: 1.0, damageMult: 1.0 });
    } else {
      assert.ok(w.meleeCategory && getWeaponCategorySpec(w), `Melee/hybrid weapon ${w.id} must have a valid meleeCategory`);
      seenCategories.add(w.meleeCategory);
    }
  }
  assert.deepEqual(
    [...seenCategories].sort(),
    ['daggers', 'greatsword', 'hammer', 'straight_sword'],
    'All 4 melee weapon categories must be represented in WEAPONS_CATALOG'
  );

  // Relative speed & damage behavior across categories
  const daggers = getWeaponById('wp_shadow_kunai');
  const greatsword = getWeaponById('wp_zweihander');
  const hammer = getWeaponById('wp_dawn_hammer');

  // Daggers swing faster than Straight Sword, which swings faster than Greatsword & Hammer
  assert.ok(
    getWarriorComboStageDuration(1, daggers) < getWarriorComboStageDuration(1, starter) &&
      getWarriorComboStageDuration(1, starter) < getWarriorComboStageDuration(1, greatsword) &&
      getWarriorComboStageDuration(1, starter) < getWarriorComboStageDuration(1, hammer)
  );
  assert.ok(
    getMeleeAttackCooldown(0.5, daggers) < getMeleeAttackCooldown(0.5, starter) &&
      getMeleeAttackCooldown(0.5, starter) < getMeleeAttackCooldown(0.5, greatsword)
  );
  assert.ok(getMeleeAttackAnimDuration(0.24, daggers) < getMeleeAttackAnimDuration(0.24, greatsword));

  // Damage per hit: Greatsword > Hammer >= Straight Sword > Daggers
  const baseDmg = 100;
  assert.ok(applyMeleeCategoryDamage(baseDmg, greatsword) > applyMeleeCategoryDamage(baseDmg, hammer));
  assert.ok(applyMeleeCategoryDamage(baseDmg, hammer) >= applyMeleeCategoryDamage(baseDmg, starter));
  assert.ok(applyMeleeCategoryDamage(baseDmg, starter) > applyMeleeCategoryDamage(baseDmg, daggers));

  // Backlog indexes all 4 melee weapon categories cleanly
  const backlog = getBacklogEntries();
  for (const label of ['Espada Reta', 'Adagas', 'Espada Grande', 'Martelo']) {
    const matches = filterBacklogEntries(backlog, 'weapons', label, 'all');
    assert.ok(matches.length >= 1, `Expected Backlog search for "${label}" to match at least 1 weapon`);
  }
});

test('Praia Distante TP coordinates land on walkable ground inside the SW island next to Southern Peninsula', () => {
  const geo = sampleWorldGeo(PRAIA_DISTANTE_TP.x, PRAIA_DISTANTE_TP.z);
  assert.equal(geo.region, 'sw_highlands');
  assert.equal(isWalkableAt(PRAIA_DISTANTE_TP.x, PRAIA_DISTANTE_TP.z), true);
});

test('Praia Distante removes generic low-poly trees, ground leaf piles, and reeds while placing coastal palm clusters cleanly', () => {
  const layout = getContinentWorldLayout();

  // Zero generic green low-poly trees, zero generic boulders, zero leaf piles, and zero river reeds in Praia Distante
  const genericBeachTrees = layout.trees.filter((t) => t.region === 'sw_highlands');
  assert.equal(genericBeachTrees.length, 0, 'Praia Distante must have zero generic low-poly trees');

  const beachLeafPiles = layout.leafPiles.filter((lp) => sampleWorldGeo(lp.x, lp.z).region === 'sw_highlands');
  assert.equal(beachLeafPiles.length, 0, 'Praia Distante must have zero ground leaf piles');

  const beachReeds = layout.shoreReeds.filter((sr) => sampleWorldGeo(sr.x, sr.z).region === 'sw_highlands');
  assert.equal(beachReeds.length, 0, 'Praia Distante must have zero river reeds');

  const genericBeachRocks = layout.rocks.filter((r) => sampleWorldGeo(r.x, r.z).region === 'sw_highlands');
  assert.equal(genericBeachRocks.length, 0, 'Praia Distante must have zero generic inland rocks');

  const beachRuins = layout.ruins.filter((r) => r.region === 'sw_highlands');
  assert.equal(beachRuins.length, 0, 'Praia Distante must have zero gothic ruins or torches');

  // Stylized coastal palm trees cluster around the beach perimeter, leaving central road & TP clear
  assert.ok(layout.beachPalms.length >= 12, `Expected >= 12 stylized beach palms, got ${layout.beachPalms.length}`);
  for (const palm of layout.beachPalms) {
    const s = sampleWorldGeo(palm.x, palm.z);
    assert.equal(s.region, 'sw_highlands', 'Every beach palm must sit inside Praia Distante');
    assert.equal(isWalkableAt(palm.x, palm.z), true, 'Every beach palm must sit on dry walkable beach sand');
    assert.ok(
      Math.hypot(palm.x - PRAIA_DISTANTE_TP.x, palm.z - PRAIA_DISTANTE_TP.z) >= 8.0,
      'Beach palms must leave central TP & combat lane open'
    );
    assert.equal(
      layout.collider.hasOverlap(palm.x, palm.z, 0.2),
      true,
      'Each beach palm trunk must register a solid collision circle'
    );
  }
});

test('Praia Distante landmarks (Beached Whale, Wrecked Ship, Offshore Sea Rocks, and Crabs) match exact shoreline geography', () => {
  const layout = getContinentWorldLayout();

  // Giant Beached Whale: head rests on beach sand, tail dips right into shallow surf, colliders registered
  const sinY = Math.sin(DISTANT_BEACH_WHALE.yaw);
  const cosY = Math.cos(DISTANT_BEACH_WHALE.yaw);
  const headH = groundHeightAt(DISTANT_BEACH_WHALE.x - sinY * 5.2, DISTANT_BEACH_WHALE.z - cosY * 5.2);
  const tailH = groundHeightAt(DISTANT_BEACH_WHALE.x + sinY * 5.8, DISTANT_BEACH_WHALE.z + cosY * 5.8);
  assert.ok(headH > WATER_LEVEL + 0.5, `Whale head must rest on beach sand (h=${headH.toFixed(2)})`);
  assert.ok(tailH <= WATER_LEVEL + 0.35, `Whale tail must dip into shallow surf (h=${tailH.toFixed(2)})`);
  for (const col of DISTANT_BEACH_WHALE_COLLIDERS) {
    assert.equal(layout.collider.hasOverlap(col.x, col.z, 0.2), true, 'Whale body collider must be active');
  }

  // Large Wrecked Wooden Ship: sits in shallow water in the NE cove surrounded by offshore sea rocks
  const shipH = groundHeightAt(DISTANT_BEACH_SHIPWRECK.x, DISTANT_BEACH_SHIPWRECK.z);
  assert.ok(shipH < WATER_LEVEL, `Shipwreck must sit in coastal water (h=${shipH.toFixed(2)}, water=${WATER_LEVEL})`);
  const rocksNearShip = DISTANT_BEACH_SEA_ROCKS.filter(
    (r) => Math.hypot(r.x - DISTANT_BEACH_SHIPWRECK.x, r.z - DISTANT_BEACH_SHIPWRECK.z) < 20
  );
  assert.ok(rocksNearShip.length >= 3, `Expected >= 3 sea rocks framing shipwreck (got ${rocksNearShip.length})`);
  for (const rock of DISTANT_BEACH_SEA_ROCKS) {
    const rh = groundHeightAt(rock.x, rock.z);
    assert.ok(rh <= WATER_LEVEL + 0.35, `Sea rock at (${rock.x}, ${rock.z}) must emerge from ocean (h=${rh.toFixed(2)})`);
  }

  // Every crab home spawns cleanly on dry walkable Praia Distante sand
  assert.ok(DISTANT_BEACH_CRAB_HOMES.length >= 5);
  for (const home of DISTANT_BEACH_CRAB_HOMES) {
    assert.equal(sampleWorldGeo(home.x, home.z).region, 'sw_highlands');
    assert.equal(isWalkableAt(home.x, home.z), true);
  }
});

test('Praia Distante beach crabs wander, flee rapidly when approached, burrow with sand puff, stay hidden, and re-emerge when safe', () => {
  const crab = createInitialBeachCrabState(0, -129, 268.5);
  assert.equal(crab.phase, 'wander');

  const alwaysWalkable = () => true;
  // Far hero -> crab remains wandering calmly
  stepBeachCrab(crab, 0.05, [{ x: -100, z: 268.5, alive: true }], alwaysWalkable);
  assert.equal(crab.phase, 'wander');

  // Hero approaches within CRAB_FLEE_RADIUS -> crab immediately flees away!
  const startX = crab.x;
  const heroNear = [{ x: crab.x - 2.0, z: crab.z, alive: true }];
  stepBeachCrab(crab, 0.05, heroNear, alwaysWalkable);
  assert.equal(crab.phase, 'flee');
  assert.ok(CRAB_FLEE_RADIUS > 2.0);

  // Run flee frames until crab transitions into burrowing & emits sand puff
  let sawBurrowPuff = false;
  for (let i = 0; i < 40; i++) {
    const res = stepBeachCrab(crab, 0.05, heroNear, alwaysWalkable);
    if (crab.phase === 'burrowing') {
      if (res.emitSandPuff) sawBurrowPuff = true;
      break;
    }
  }
  assert.equal(crab.phase, 'burrowing');
  assert.equal(sawBurrowPuff, true, 'Burrowing must trigger a sand-puff particle burst');
  assert.ok(crab.x > startX + 1.5, `Crab must flee away in +X from hero at -X (moved ${(crab.x - startX).toFixed(2)}m)`);

  // Finish burrowing into hidden state
  for (let i = 0; i < 20; i++) {
    stepBeachCrab(crab, 0.05, heroNear, alwaysWalkable);
  }
  assert.equal(crab.phase, 'hidden');
  assert.equal(crab.burrowProgress, 1);

  // Even after timer runs down, crab stays hidden while hero lingers nearby
  for (let i = 0; i < 200; i++) {
    stepBeachCrab(crab, 0.05, [{ x: crab.x + 1.5, z: crab.z, alive: true }], alwaysWalkable);
  }
  assert.equal(crab.phase, 'hidden', 'Crab must remain hidden while hero stands nearby');

  // Once hero moves past CRAB_EMERGE_SAFE_RADIUS, crab emerges with a sand puff and returns to wander
  const heroFar = [{ x: crab.x + CRAB_EMERGE_SAFE_RADIUS + 4, z: crab.z, alive: true }];
  const emergeRes = stepBeachCrab(crab, 0.05, heroFar, alwaysWalkable);
  assert.equal(crab.phase, 'emerging');
  assert.equal(emergeRes.emitSandPuff, true, 'Emerging should trigger a small sand puff');

  for (let i = 0; i < 20; i++) {
    stepBeachCrab(crab, 0.05, heroFar, alwaysWalkable);
  }
  assert.equal(crab.phase, 'wander');
  assert.equal(crab.burrowProgress, 0);
});

test('Praia Distante Epic Boss (Valdris) has Epic Purple catalog/Backlog identity, exact elemental multipliers, variable 1-3 combo & 2-4 swoop cycles, and open sandy arena', () => {
  assert.equal(isCursedHeroArchetype('cursed_avian_hero'), true);
  assert.equal(isCursedHeroArchetype('final_boss'), false);

  // Catalog & Backlog auto-sync with Epic Purple badge
  const def = ENEMY_CATALOG.find((e) => e.archetype === 'cursed_avian_hero');
  assert.ok(def, 'cursed_avian_hero must be registered in ENEMY_CATALOG');
  assert.equal(def.tier, 'Boss Épico');
  assert.equal(def.biomeLabel, 'Praia Distante');
  assert.ok(def.hp >= 1400 && def.hp < 3850, 'Epic Boss HP should sit cleanly between Dungeon Warden and Final Boss');

  const backlog = getBacklogEntries();
  const bossBacklog = backlog.find((b) => b.modelKind === 'enemy' && b.modelId === 'cursed_avian_hero');
  assert.ok(bossBacklog, 'Praia Distante Epic Boss must appear in Backlog');
  assert.equal(bossBacklog.badgeLabel, 'Boss Épico');
  assert.equal(bossBacklog.badgeColor, '#a855f7');

  // Elemental resistance & weakness matrix:
  // Resistant (-45% -> 0.55x): Light & Shadow/Darkness
  assert.equal(getElementalDamageMultiplier('cursed_avian_hero', 'light'), 0.55);
  assert.equal(getElementalDamageMultiplier('cursed_avian_hero', 'shadow'), 0.55);
  // Weakness (+50% -> 1.50x): Fire
  assert.equal(getElementalDamageMultiplier('cursed_avian_hero', 'fire'), 1.5);
  // Neutral (100% -> 1.0x): all other elements
  for (const elem of ['physical', 'arcane', 'poison', 'ice', 'water', 'lightning', 'earth'] as const) {
    assert.equal(
      getElementalDamageMultiplier('cursed_avian_hero', elem),
      1.0,
      `Expected neutral 1.0x multiplier for element ${elem}`
    );
  }

  // Variable 1-3 dual-sword combo counts & escalating damage multipliers
  const comboSet = new Set([
    rollCursedHeroComboCount(() => 0.0),
    rollCursedHeroComboCount(() => 0.5),
    rollCursedHeroComboCount(() => 0.99),
  ]);
  assert.deepEqual([...comboSet].sort(), [1, 2, 3]);
  assert.ok(
    CURSED_HERO_COMBO_DAMAGE_MULT[1] < CURSED_HERO_COMBO_DAMAGE_MULT[2] &&
      CURSED_HERO_COMBO_DAMAGE_MULT[2] < CURSED_HERO_COMBO_DAMAGE_MULT[3]
  );

  // Variable 2-4 aerial swoop cycles & 1.55-1.95s dodge prep window
  const swoopSet = new Set([
    rollCursedHeroSwoopCount(() => 0.0),
    rollCursedHeroSwoopCount(() => 0.5),
    rollCursedHeroSwoopCount(() => 0.99),
  ]);
  assert.deepEqual([...swoopSet].sort(), [2, 3, 4]);
  const prepMin = rollCursedHeroSwoopPrepDuration(() => 0);
  const prepMax = rollCursedHeroSwoopPrepDuration(() => 1);
  assert.ok(prepMin >= 1.5 && prepMin <= CURSED_HERO_SWOOP_PREP_MIN + 0.01);
  assert.ok(prepMax <= 2.0 && prepMax >= CURSED_HERO_SWOOP_PREP_MAX - 0.01);

  // Arena spawn sits on walkable open dry sand in Praia Distante well clear of Whale & Shipwreck
  const arenaGeo = sampleWorldGeo(CURSED_HERO_ARENA_CENTER.x, CURSED_HERO_ARENA_CENTER.z);
  assert.equal(arenaGeo.region, 'sw_highlands');
  assert.equal(isWalkableAt(CURSED_HERO_ARENA_CENTER.x, CURSED_HERO_ARENA_CENTER.z), true);
  assert.ok(
    Math.hypot(
      CURSED_HERO_ARENA_CENTER.x - DISTANT_BEACH_WHALE.x,
      CURSED_HERO_ARENA_CENTER.z - DISTANT_BEACH_WHALE.z
    ) > 25,
    'Boss arena center should be well north of the beached whale'
  );
  assert.ok(
    Math.hypot(
      CURSED_HERO_ARENA_CENTER.x - DISTANT_BEACH_SHIPWRECK.x,
      CURSED_HERO_ARENA_CENTER.z - DISTANT_BEACH_SHIPWRECK.z
    ) > 25,
    'Boss arena center should be well clear of the NE shipwreck'
  );

  // Cross-arena swoop endpoints always produce a wide sweeping corridor (> 24m)
  for (let cycle = 0; cycle < 4; cycle++) {
    const ep = computeCursedHeroSwoopEndpoints(PRAIA_DISTANTE_TP.x, PRAIA_DISTANTE_TP.z, cycle);
    assert.ok(ep.length >= 24, `Expected sweeping cross-arena corridor >= 24m, got ${ep.length.toFixed(1)}m`);
  }
});



