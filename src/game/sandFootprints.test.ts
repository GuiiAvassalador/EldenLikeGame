import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_BOSS_FOOTPRINT_LIFETIME,
  DEFAULT_PLAYER_FOOTPRINT_LIFETIME,
  advanceFootprintStride,
  computeFootprintFadeAlpha,
  createFootprintStrideTracker,
  getFootprintProfileForEnemy,
  isBeachSandAt,
} from './sandFootprints';
import { PRAIA_DISTANTE_TP, SPAWN_X, SPAWN_Z } from './worldMap';

test('isBeachSandAt enables footprints on Praia Distante sand and rejects grass, bridges, ocean, and dungeons', () => {
  // Praia Distante sandy beach is always valid sand
  assert.equal(isBeachSandAt(PRAIA_DISTANTE_TP.x, PRAIA_DISTANTE_TP.z, false), true);
  // Never inside dungeons
  assert.equal(isBeachSandAt(PRAIA_DISTANTE_TP.x, PRAIA_DISTANTE_TP.z, true), false);
  // Inland Blossom Plains grass spawn plaza is NOT beach sand
  assert.equal(isBeachSandAt(SPAWN_X, SPAWN_Z, false), false);
  // Deep ocean water is NOT sand
  assert.equal(isBeachSandAt(-210, 320, false), false);
});

test('advanceFootprintStride alternates left/right steps along movement heading and skips teleports', () => {
  const tracker = createFootprintStrideTracker();

  // First sample initializes anchor without emitting a print
  const initSteps = advanceFootprintStride(tracker, 0, 0, 0.85, 0.2);
  assert.equal(initSteps.length, 0);

  // Moving small distances below stride threshold emits nothing
  assert.equal(advanceFootprintStride(tracker, 0, 0.4, 0.85, 0.2).length, 0);

  // Crossing first stride emits right foot (+1) aligned with +Z (yaw = 0)
  const step1 = advanceFootprintStride(tracker, 0, 0.9, 0.85, 0.2);
  assert.equal(step1.length, 1);
  assert.equal(step1[0].side, 1);
  assert.ok(Math.abs(step1[0].yaw) < 0.001);
  assert.ok(step1[0].x > 0.15, `Expected positive lateral offset for right foot, got ${step1[0].x}`);

  // Crossing second stride alternates to left foot (-1) on opposite lateral side
  const step2 = advanceFootprintStride(tracker, 0, 1.8, 0.85, 0.2);
  assert.equal(step2.length, 1);
  assert.equal(step2[0].side, -1);
  assert.ok(step2[0].x < -0.15, `Expected negative lateral offset for left foot, got ${step2[0].x}`);

  // Teleporting a large distance resets anchor cleanly without emitting spam footprints
  const tpSteps = advanceFootprintStride(tracker, -135, 260, 0.85, 0.2);
  assert.equal(tpSteps.length, 0);
  assert.equal(tracker.lastX, -135);
  assert.equal(tracker.lastZ, 260);
});

test('computeFootprintFadeAlpha holds crisp visibility then smoothly fades to zero after lifetime', () => {
  const life = DEFAULT_PLAYER_FOOTPRINT_LIFETIME;
  const fresh = computeFootprintFadeAlpha(0, life, 0.9);
  const peak = computeFootprintFadeAlpha(1.2, life, 0.9);
  const fadingMid = computeFootprintFadeAlpha(life * 0.7, life, 0.9);
  const expired = computeFootprintFadeAlpha(life, life, 0.9);
  const pastExpired = computeFootprintFadeAlpha(life + 2, life, 0.9);

  assert.ok(fresh > 0.5 && fresh < peak);
  assert.equal(peak, 0.9);
  assert.ok(fadingMid > 0 && fadingMid < peak);
  assert.equal(expired, 0);
  assert.equal(pastExpired, 0);
});

test('getFootprintProfileForEnemy assigns talons to Valdris, paws to wolves, and boots to humanoids', () => {
  const boss = getFootprintProfileForEnemy('cursed_avian_hero', true, true);
  assert.equal(boss.kind, 'talon');
  assert.equal(boss.lifetime, DEFAULT_BOSS_FOOTPRINT_LIFETIME);
  assert.ok(boss.scale > 1.0);

  const wolf = getFootprintProfileForEnemy('amber_wolf', false, false);
  assert.equal(wolf.kind, 'paw');

  const soldier = getFootprintProfileForEnemy('ruin_sentinel', false, false);
  assert.equal(soldier.kind, 'boot');
});
