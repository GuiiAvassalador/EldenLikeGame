import * as THREE from 'three';
import type { RigHandles } from './models';
import type { HeroClassId, WeaponItem } from './types';

export type WeaponCarriageStyle = 'heavy' | 'sword' | 'spear' | 'agile' | 'staff';

export interface HeroLocomotionState {
  visualYaw: number;
  turnRate: number;
  smoothedSpeed: number;
  stridePhase: number;
  breathPhase: number;
  bankRoll: number;
  capePitch: number;
  capeRoll: number;
  capeMidPitch: number;
  capeMidRoll: number;
  weaponLagX: number;
  weaponLagZ: number;
}

interface CarriageProfile {
  leanBonus: number;
  strideBonus: number;
  bobAmp: number;
  torsoReadyYaw: number;
  armRIdleX: number;
  armRRunSwing: number;
  armRCarryZ: number;
  elbowRIdle: number;
  elbowRRunExtra: number;
  weaponPitchBase: number;
  weaponRollBase: number;
  weaponLagGain: number;
  weaponLagDamp: number;
  offArmIdleX: number;
  offArmRunSwing: number;
  offElbowIdle: number;
  offElbowRunExtra: number;
}

const CARRIAGE_PROFILES: Record<WeaponCarriageStyle, CarriageProfile> = {
  heavy: {
    leanBonus: 0.04,
    strideBonus: -0.04,
    bobAmp: 0.056,
    torsoReadyYaw: 0.1,
    armRIdleX: -0.14,
    armRRunSwing: 0.22,
    armRCarryZ: 0.14,
    elbowRIdle: -0.52,
    elbowRRunExtra: 0.14,
    weaponPitchBase: 0.16,
    weaponRollBase: -0.1,
    weaponLagGain: 1.45,
    weaponLagDamp: 6.5,
    offArmIdleX: -0.08,
    offArmRunSwing: 0.56,
    offElbowIdle: -0.34,
    offElbowRunExtra: 0.36,
  },
  sword: {
    leanBonus: 0.03,
    strideBonus: 0.02,
    bobAmp: 0.048,
    torsoReadyYaw: 0.07,
    armRIdleX: -0.2,
    armRRunSwing: 0.3,
    armRCarryZ: 0.09,
    elbowRIdle: -0.44,
    elbowRRunExtra: 0.2,
    weaponPitchBase: 0.06,
    weaponRollBase: -0.05,
    weaponLagGain: 1.0,
    weaponLagDamp: 8.5,
    offArmIdleX: -0.06,
    offArmRunSwing: 0.58,
    offElbowIdle: -0.32,
    offElbowRunExtra: 0.42,
  },
  spear: {
    leanBonus: 0.04,
    strideBonus: 0.03,
    bobAmp: 0.044,
    torsoReadyYaw: 0.14,
    armRIdleX: -0.32,
    armRRunSwing: 0.16,
    armRCarryZ: 0.12,
    elbowRIdle: -0.56,
    elbowRRunExtra: 0.12,
    weaponPitchBase: 0.24,
    weaponRollBase: -0.04,
    weaponLagGain: 0.82,
    weaponLagDamp: 10.0,
    offArmIdleX: -0.22,
    offArmRunSwing: 0.46,
    offElbowIdle: -0.44,
    offElbowRunExtra: 0.28,
  },
  agile: {
    leanBonus: 0.09,
    strideBonus: 0.08,
    bobAmp: 0.044,
    torsoReadyYaw: 0.05,
    armRIdleX: -0.26,
    armRRunSwing: 0.46,
    armRCarryZ: 0.07,
    elbowRIdle: -0.66,
    elbowRRunExtra: 0.26,
    weaponPitchBase: 0.08,
    weaponRollBase: 0.04,
    weaponLagGain: 0.72,
    weaponLagDamp: 12.5,
    offArmIdleX: -0.24,
    offArmRunSwing: 0.52,
    offElbowIdle: -0.64,
    offElbowRunExtra: 0.28,
  },
  staff: {
    leanBonus: 0.01,
    strideBonus: -0.02,
    bobAmp: 0.04,
    torsoReadyYaw: 0.04,
    armRIdleX: -0.34,
    armRRunSwing: 0.13,
    armRCarryZ: 0.06,
    elbowRIdle: -0.54,
    elbowRRunExtra: 0.08,
    weaponPitchBase: -0.18,
    weaponRollBase: 0.02,
    weaponLagGain: 0.65,
    weaponLagDamp: 9.5,
    offArmIdleX: -0.08,
    offArmRunSwing: 0.48,
    offElbowIdle: -0.28,
    offElbowRunExtra: 0.34,
  },
};

function smoothstep01(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function normalizeAngleDelta(delta: number): number {
  let d = delta;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function createHeroLocomotionState(initialYaw: number, phaseOffset = 0): HeroLocomotionState {
  return {
    visualYaw: initialYaw,
    turnRate: 0,
    smoothedSpeed: 0,
    stridePhase: phaseOffset,
    breathPhase: phaseOffset * 1.7,
    bankRoll: 0,
    capePitch: 0.12,
    capeRoll: 0,
    capeMidPitch: 0.05,
    capeMidRoll: 0,
    weaponLagX: 0,
    weaponLagZ: 0,
  };
}

export function resolveWeaponCarriageStyle(
  classId: HeroClassId,
  weapon?: WeaponItem | null
): WeaponCarriageStyle {
  if (weapon) {
    if (weapon.kind === 'magic') return 'staff';
    if (
      weapon.meleeCategory === 'axe' ||
      weapon.meleeCategory === 'greatsword' ||
      weapon.meleeCategory === 'hammer' ||
      weapon.meleeCategory === 'greatclub'
    ) {
      return 'heavy';
    }
    if (weapon.meleeCategory === 'daggers') return 'agile';
    if (weapon.meleeCategory === 'spear') return 'spear';
    if (weapon.meleeCategory === 'straight_sword') return 'sword';
  }
  if (classId === 'mage' || classId === 'pyromancer') return 'staff';
  if (classId === 'ninja') return 'agile';
  if (classId === 'paladin') return 'heavy';
  return 'sword';
}

/**
 * Smoothly updates facing yaw (shortest-arc damping), angular turn velocity (for banking & cape drag),
 * damped ground speed, breathing clock, and continuous distance-synced stride phase.
 */
export function stepHeroLocomotionKinematics(
  loco: HeroLocomotionState,
  targetYaw: number,
  rawSpeed: number,
  maxMoveSpeed: number,
  dt: number,
  fastTurn: boolean
): { speedNorm: number; visualYaw: number } {
  const safeDt = Math.max(0.0001, Math.min(0.05, dt));
  const yawDiff = normalizeAngleDelta(targetYaw - loco.visualYaw);
  const turnLambda = fastTurn ? 26 : 14.5;
  const turnAlpha = 1 - Math.exp(-turnLambda * safeDt);
  const yawStep = yawDiff * turnAlpha;
  loco.visualYaw = normalizeAngleDelta(loco.visualYaw + yawStep);

  const instTurnRate = THREE.MathUtils.clamp(yawStep / safeDt, -8, 8);
  loco.turnRate = THREE.MathUtils.damp(loco.turnRate, instTurnRate, 10, safeDt);

  const speedLambda = rawSpeed > loco.smoothedSpeed ? 14 : 11;
  loco.smoothedSpeed = THREE.MathUtils.damp(loco.smoothedSpeed, rawSpeed, speedLambda, safeDt);
  if (rawSpeed < 0.05 && loco.smoothedSpeed < 0.03) {
    loco.smoothedSpeed = 0;
  }

  const refSpeed = Math.max(3.5, maxMoveSpeed);
  const speedNorm = THREE.MathUtils.clamp(loco.smoothedSpeed / refSpeed, 0, 1.25);

  loco.breathPhase += safeDt * 1.95;

  // Integrate stride phase continuously so speed changes (Idle <-> Slow Cast Walk <-> Run) NEVER jump or stutter
  if (speedNorm > 0.025) {
    const omega = 3.2 + speedNorm * 7.8;
    loco.stridePhase += safeDt * omega;
    if (loco.stridePhase > Math.PI * 200) {
      loco.stridePhase -= Math.PI * 200;
    }
  }

  return { speedNorm, visualYaw: loco.visualYaw };
}

/**
 * Updates fluid secondary cloth motion (two-tier cape + Warrior tattered scarf)
 * reacting smoothly to speed, stride bounce, turning drag, and ambient idle breeze.
 */
export function updateHeroClothSecondaryMotion(
  rig: RigHandles,
  loco: HeroLocomotionState,
  speedNorm: number,
  torsoYaw: number,
  elapsed: number,
  dt: number,
  pitchBoost = 0
): void {
  const runBlend = smoothstep01((speedNorm - 0.03) / 0.85);
  const idleWeight = 1 - smoothstep01((speedNorm - 0.02) / 0.28);
  const breeze =
    Math.sin(elapsed * 2.1 + loco.breathPhase * 0.25) * 0.048 +
    Math.sin(elapsed * 3.8 + 0.7) * 0.02;

  // Upper cape lifts with velocity, ripples slightly at double stride frequency, and lags opposite turns
  const targetCapeX =
    0.11 +
    speedNorm * 0.46 +
    pitchBoost +
    Math.sin(loco.stridePhase * 2 - 0.65) * 0.085 * runBlend +
    breeze * (0.35 + 0.65 * idleWeight);
  const targetCapeZ =
    THREE.MathUtils.clamp(loco.turnRate * 0.11 * (0.35 + speedNorm), -0.36, 0.36) -
    torsoYaw * 0.35 +
    Math.sin(elapsed * 1.65) * 0.025 * idleWeight;

  loco.capePitch = THREE.MathUtils.damp(loco.capePitch, targetCapeX, 8.5, dt);
  loco.capeRoll = THREE.MathUtils.damp(loco.capeRoll, targetCapeZ, 7.5, dt);

  // Lower cape tier trails behind with phase lag & softer damping for authentic wave billow
  const targetMidX =
    0.04 +
    speedNorm * 0.24 +
    pitchBoost * 0.45 +
    Math.sin(loco.stridePhase * 2 - 1.75) * 0.175 * runBlend +
    Math.sin(elapsed * 2.35 - 0.9) * 0.068 * (0.45 + 0.55 * idleWeight);
  const targetMidZ =
    THREE.MathUtils.clamp(loco.turnRate * 0.16 * (0.4 + speedNorm), -0.46, 0.46) -
    loco.capeRoll * 0.22 +
    Math.cos(elapsed * 1.9) * 0.035 * idleWeight;

  loco.capeMidPitch = THREE.MathUtils.damp(loco.capeMidPitch, targetMidX, 6.0, dt);
  loco.capeMidRoll = THREE.MathUtils.damp(loco.capeMidRoll, targetMidZ, 5.5, dt);

  if (rig.capePivot) {
    rig.capePivot.rotation.x = loco.capePitch;
    rig.capePivot.rotation.z = loco.capeRoll;
  }
  if (rig.capeMidPivot) {
    rig.capeMidPivot.rotation.x = loco.capeMidPitch;
    rig.capeMidPivot.rotation.z = loco.capeMidRoll;
  }
  if (rig.scarfTailPivot) {
    const targetScarfX =
      -0.02 +
      speedNorm * 0.24 +
      Math.sin(loco.stridePhase * 2 - 0.5) * 0.055 * runBlend +
      breeze * 0.55;
    const targetScarfZ =
      THREE.MathUtils.clamp(loco.turnRate * 0.085 * (0.3 + speedNorm), -0.24, 0.24) +
      Math.sin(elapsed * 2.0 + 1.1) * 0.028 * idleWeight;
    rig.scarfTailPivot.rotation.x = THREE.MathUtils.damp(rig.scarfTailPivot.rotation.x, targetScarfX, 9, dt);
    rig.scarfTailPivot.rotation.z = THREE.MathUtils.damp(rig.scarfTailPivot.rotation.z, targetScarfZ, 8, dt);
  }
}

export interface HeroLocomotionApplyParams {
  rig: RigHandles;
  loco: HeroLocomotionState;
  classId: HeroClassId;
  weapon?: WeaponItem | null;
  speedNorm: number;
  attackTimer: number;
  elapsed: number;
  dt: number;
}

/**
 * Full-body procedural locomotion & living idle pose for all playable hero classes (P1 & J2):
 * - Velocity-scaled forward lean + weighted double-frequency vertical stride bob
 * - Pelvis/torso counter-rotation + lateral hip sway + elastic curve banking
 * - Stabilized head with subtle turn anticipation & lag
 * - Articulated leg stride with phase-shifted knee flexion (never stiff pendulums)
 * - Bent-elbow combat-ready arm & weapon carriage tuned to weapon weight + inertia
 * - Two-tier billowing cape & scarf secondary motion
 */
export function applyHeroLocomotionPose(params: HeroLocomotionApplyParams): void {
  const { rig, loco, classId, weapon, speedNorm, attackTimer, elapsed, dt } = params;
  const styleKey = resolveWeaponCarriageStyle(classId, weapon);
  const style = CARRIAGE_PROFILES[styleKey];
  const hasShield = classId === 'paladin';

  rig.armRPivot.rotation.order = 'XYZ';
  rig.weaponPivot.rotation.order = 'XYZ';

  const runBlend = smoothstep01((speedNorm - 0.025) / 0.88);
  const idleWeight = 1 - smoothstep01((speedNorm - 0.02) / 0.26);

  const phase = loco.stridePhase;
  const strideSin = Math.sin(phase);
  const strideCos = Math.cos(phase);
  // Double-frequency vertical curve: -1 at foot strike/impact, +1 at mid-stance passing
  const doubleBob = Math.cos(phase * 2);

  // Subtle multi-harmonic living idle breath
  const breath =
    Math.sin(loco.breathPhase) * 0.8 +
    Math.sin(loco.breathPhase * 2 - 0.6) * 0.2;

  // Dynamic curve banking: leaning smoothly INTO the turn direction (-turnRate tilts +Y toward turning +X)
  const targetBank = THREE.MathUtils.clamp(
    -loco.turnRate * 0.056 * THREE.MathUtils.clamp(speedNorm, 0.22, 1.15),
    -0.23,
    0.23
  );
  loco.bankRoll = THREE.MathUtils.damp(loco.bankRoll, targetBank, 10.5, dt);

  // 1. Pelvis (bodyPivot): weighted vertical bob, slight forward tilt, subtle hip twist & lateral roll
  const hipLeanX = (0.045 + style.leanBonus * 0.35) * runBlend;
  const hipYaw = strideSin * 0.11 * runBlend;
  const hipRoll = strideSin * 0.054 * runBlend + Math.sin(loco.breathPhase * 0.5) * 0.016 * idleWeight;
  const targetBodyY =
    (0.72 + doubleBob * style.bobAmp * runBlend - 0.03 * runBlend + breath * 0.011 * idleWeight) *
    rig.baseScale;

  if (Math.abs(rig.bodyPivot.rotation.x) > Math.PI) {
    rig.bodyPivot.rotation.x = normalizeAngleDelta(rig.bodyPivot.rotation.x);
  }
  rig.bodyPivot.position.y = THREE.MathUtils.damp(rig.bodyPivot.position.y, targetBodyY, 17, dt);
  rig.bodyPivot.position.z = THREE.MathUtils.damp(rig.bodyPivot.position.z, 0, 14, dt);
  rig.bodyPivot.rotation.x = THREE.MathUtils.damp(rig.bodyPivot.rotation.x, hipLeanX, 13, dt);
  rig.bodyPivot.rotation.z = THREE.MathUtils.damp(
    rig.bodyPivot.rotation.z,
    hipRoll + loco.bankRoll * 0.62,
    13,
    dt
  );

  // 2. Upper Torso (torsoPivot): forward run drive, strong counter-rotation vs legs, chest breathing
  const torsoLeanX =
    (0.115 + style.leanBonus) * runBlend + (-0.015 + breath * 0.022) * idleWeight;
  const torsoCounterYaw =
    -strideSin * 0.22 * runBlend + style.torsoReadyYaw * (0.45 + 0.55 * idleWeight);
  const torsoRoll = -hipRoll * 0.52 + loco.bankRoll * 0.42;

  if (attackTimer > 0) {
    const p = 1 - attackTimer / 0.28;
    rig.bodyPivot.rotation.y = THREE.MathUtils.damp(rig.bodyPivot.rotation.y, (p - 0.5) * 0.45, 28, dt);
    if (rig.torsoPivot) {
      rig.torsoPivot.position.y = THREE.MathUtils.damp(rig.torsoPivot.position.y, 0.14, 18, dt);
      rig.torsoPivot.rotation.x = THREE.MathUtils.damp(rig.torsoPivot.rotation.x, 0.12 * Math.sin(p * Math.PI), 22, dt);
      rig.torsoPivot.rotation.y = THREE.MathUtils.damp(rig.torsoPivot.rotation.y, (p - 0.5) * 0.35, 28, dt);
      rig.torsoPivot.rotation.z = THREE.MathUtils.damp(rig.torsoPivot.rotation.z, 0, 18, dt);
    }
  } else {
    rig.bodyPivot.rotation.y = THREE.MathUtils.damp(rig.bodyPivot.rotation.y, hipYaw, 15, dt);
    if (rig.torsoPivot) {
      const targetTorsoY =
        0.14 +
        breath * 0.013 * (0.3 + 0.7 * idleWeight) +
        doubleBob * 0.008 * runBlend;
      rig.torsoPivot.position.y = THREE.MathUtils.damp(rig.torsoPivot.position.y, targetTorsoY, 15, dt);
      rig.torsoPivot.rotation.x = THREE.MathUtils.damp(rig.torsoPivot.rotation.x, torsoLeanX, 13, dt);
      rig.torsoPivot.rotation.y = THREE.MathUtils.damp(rig.torsoPivot.rotation.y, torsoCounterYaw, 14, dt);
      rig.torsoPivot.rotation.z = THREE.MathUtils.damp(rig.torsoPivot.rotation.z, torsoRoll, 13, dt);
    }
  }

  // 3. Stabilized Head: counter-rotates torso twist, counter-pitches lean, anticipates turns softly
  const totalYaw = hipYaw + (rig.torsoPivot ? torsoCounterYaw : 0);
  const totalLean = hipLeanX + (rig.torsoPivot ? torsoLeanX : 0);
  const headAnticipation = THREE.MathUtils.clamp(loco.turnRate * 0.072, -0.26, 0.26);
  const targetHeadY =
    -totalYaw * 0.74 +
    headAnticipation +
    Math.sin(loco.breathPhase * 0.46) * 0.065 * idleWeight;
  const targetHeadX =
    -totalLean * 0.65 -
    breath * 0.02 * idleWeight +
    doubleBob * 0.022 * runBlend;
  const targetHeadZ = -loco.bankRoll * 0.36;

  rig.headPivot.rotation.x = THREE.MathUtils.damp(rig.headPivot.rotation.x, targetHeadX, 11, dt);
  rig.headPivot.rotation.y = THREE.MathUtils.damp(rig.headPivot.rotation.y, targetHeadY, 10.5, dt);
  rig.headPivot.rotation.z = THREE.MathUtils.damp(rig.headPivot.rotation.z, targetHeadZ, 11, dt);

  // 4. Legs + Realistic Phase-Shifted Knee Flexion
  // Leg swings forward (+Z) when rotation.x < 0; knee flexes shin backward (-Z) when kneePivot.rotation.x > 0
  // At phase=0 (cos=+1), legL moves from +amp (back) toward -amp (front) -> AIR SWING (knee bends!)
  // At phase=PI (cos=-1), legL moves from -amp (front) toward +amp (back) -> GROUND STANCE (knee planted!)
  const legSwingAmp = (0.58 + style.strideBonus) * runBlend;
  const targetLegLX = -strideSin * legSwingAmp - 0.055 * idleWeight;
  const targetLegRX = strideSin * legSwingAmp + 0.055 * idleWeight;

  // Foot pickup peaks during forward swing (+cos for left, -cos for right); toe-off starts when leg is behind
  const liftL = Math.max(0, strideCos);
  const liftR = Math.max(0, -strideCos);
  const targetKneeLX =
    0.085 * idleWeight +
    (0.08 + liftL * 0.88 + Math.max(0, -strideSin) * 0.24) * runBlend;
  const targetKneeRX =
    0.105 * idleWeight +
    (0.08 + liftR * 0.88 + Math.max(0, strideSin) * 0.24) * runBlend;

  rig.legLPivot.rotation.x = THREE.MathUtils.damp(rig.legLPivot.rotation.x, targetLegLX, 17, dt);
  rig.legRPivot.rotation.x = THREE.MathUtils.damp(rig.legRPivot.rotation.x, targetLegRX, 17, dt);
  rig.legLPivot.rotation.z = THREE.MathUtils.damp(rig.legLPivot.rotation.z, -0.025 * idleWeight, 14, dt);
  rig.legRPivot.rotation.z = THREE.MathUtils.damp(rig.legRPivot.rotation.z, 0.025 * idleWeight, 14, dt);
  if (rig.kneeLPivot) {
    rig.kneeLPivot.rotation.x = THREE.MathUtils.damp(rig.kneeLPivot.rotation.x, targetKneeLX, 18, dt);
  }
  if (rig.kneeRPivot) {
    rig.kneeRPivot.rotation.x = THREE.MathUtils.damp(rig.kneeRPivot.rotation.x, targetKneeRX, 18, dt);
  }

  // 5. Off-Hand Arm + Elbow Flexion (swings opposite left leg: backward when strideSin > 0, forward when strideSin < 0)
  let targetArmLX: number;
  let targetArmLY: number;
  let targetArmLZ: number;
  let targetElbowLX: number;

  if (hasShield) {
    targetArmLX = -0.34 + strideSin * 0.16 * runBlend + breath * 0.025 * idleWeight;
    targetArmLY = 0.24 + strideSin * 0.08 * runBlend;
    targetArmLZ = -0.08;
    targetElbowLX = -0.58 - doubleBob * 0.06 * runBlend;
  } else {
    targetArmLX =
      strideSin * style.offArmRunSwing * runBlend +
      style.offArmIdleX * (0.45 + 0.55 * idleWeight) +
      breath * 0.032 * idleWeight;
    targetArmLY = Math.max(0, -strideSin) * 0.12 * runBlend;
    targetArmLZ = -0.06 - 0.04 * runBlend - Math.max(0, loco.bankRoll) * 0.22;
    // Forearm bends forward (rotation.x < 0) more tightly on the forward upswing
    targetElbowLX =
      style.offElbowIdle -
      (0.12 + Math.max(0, -strideSin) * style.offElbowRunExtra) * runBlend -
      breath * 0.025 * idleWeight;
  }

  rig.armLPivot.rotation.x = THREE.MathUtils.damp(rig.armLPivot.rotation.x, targetArmLX, 16, dt);
  rig.armLPivot.rotation.y = THREE.MathUtils.damp(rig.armLPivot.rotation.y, targetArmLY, 14, dt);
  rig.armLPivot.rotation.z = THREE.MathUtils.damp(rig.armLPivot.rotation.z, targetArmLZ, 14, dt);
  if (rig.elbowLPivot) {
    rig.elbowLPivot.rotation.x = THREE.MathUtils.damp(rig.elbowLPivot.rotation.x, targetElbowLX, 16, dt);
  }

  // 6. Weapon Arm + Elbow + Weighted Inertial Wrist Carriage (Preserving Basic Attack Swings)
  const targetLagX = (-doubleBob * 0.095 * runBlend - loco.smoothedSpeed * 0.012) * style.weaponLagGain;
  const targetLagZ =
    THREE.MathUtils.clamp(loco.turnRate * 0.045, -0.22, 0.22) * style.weaponLagGain;
  loco.weaponLagX = THREE.MathUtils.damp(loco.weaponLagX, targetLagX, style.weaponLagDamp, dt);
  loco.weaponLagZ = THREE.MathUtils.damp(loco.weaponLagZ, targetLagZ, style.weaponLagDamp, dt);

  if (attackTimer > 0) {
    const p = 1 - attackTimer / 0.28;
    rig.armRPivot.rotation.x = THREE.MathUtils.damp(rig.armRPivot.rotation.x, -1.7 + p * 2.4, 34, dt);
    rig.armRPivot.rotation.y = THREE.MathUtils.damp(rig.armRPivot.rotation.y, 0, 22, dt);
    rig.armRPivot.rotation.z = THREE.MathUtils.damp(rig.armRPivot.rotation.z, 0.06, 22, dt);
    if (rig.elbowRPivot) {
      rig.elbowRPivot.rotation.x = THREE.MathUtils.damp(rig.elbowRPivot.rotation.x, -0.14, 26, dt);
    }
    rig.weaponPivot.rotation.x = THREE.MathUtils.damp(rig.weaponPivot.rotation.x, 0.22 * Math.sin(p * Math.PI), 28, dt);
    rig.weaponPivot.rotation.y = THREE.MathUtils.damp(rig.weaponPivot.rotation.y, 0, 24, dt);
    rig.weaponPivot.rotation.z = THREE.MathUtils.damp(rig.weaponPivot.rotation.z, 0, 24, dt);
  } else {
    const targetArmRX =
      style.armRIdleX -
      strideSin * style.armRRunSwing * runBlend +
      breath * 0.028 * idleWeight;
    const targetArmRY = -0.06 * idleWeight - Math.max(0, strideSin) * 0.08 * runBlend;
    const targetArmRZ =
      style.armRCarryZ +
      0.04 * runBlend +
      Math.max(0, -loco.bankRoll) * 0.18;
    const targetElbowRX =
      style.elbowRIdle -
      (0.08 + Math.max(0, strideSin) * style.elbowRRunExtra) * runBlend +
      breath * 0.022 * idleWeight;

    rig.armRPivot.rotation.x = THREE.MathUtils.damp(rig.armRPivot.rotation.x, targetArmRX, 15, dt);
    rig.armRPivot.rotation.y = THREE.MathUtils.damp(rig.armRPivot.rotation.y, targetArmRY, 14, dt);
    rig.armRPivot.rotation.z = THREE.MathUtils.damp(rig.armRPivot.rotation.z, targetArmRZ, 14, dt);
    if (rig.elbowRPivot) {
      rig.elbowRPivot.rotation.x = THREE.MathUtils.damp(rig.elbowRPivot.rotation.x, targetElbowRX, 15, dt);
    }

    rig.weaponPivot.rotation.x = THREE.MathUtils.damp(
      rig.weaponPivot.rotation.x,
      style.weaponPitchBase + loco.weaponLagX + breath * 0.018 * idleWeight,
      12,
      dt
    );
    rig.weaponPivot.rotation.y = THREE.MathUtils.damp(rig.weaponPivot.rotation.y, 0, 14, dt);
    rig.weaponPivot.rotation.z = THREE.MathUtils.damp(
      rig.weaponPivot.rotation.z,
      style.weaponRollBase + loco.weaponLagZ,
      12,
      dt
    );
  }

  // 7. Multi-Tier Reactive Cape & Scarf
  updateHeroClothSecondaryMotion(
    rig,
    loco,
    speedNorm,
    rig.torsoPivot ? rig.torsoPivot.rotation.y : 0,
    elapsed,
    dt,
    attackTimer > 0 ? 0.18 : 0
  );
}

/**
 * Harmonizes upper-body staff conjuring swirl with smooth articulated slow-walk stride,
 * knee flexion, gentle pelvis bob, and reactive two-tier cape flutter.
 */
export function blendHeroStaffCastLowerBody(
  rig: RigHandles,
  loco: HeroLocomotionState,
  speedNorm: number,
  bodyPosYBase: number,
  bodyX: number,
  bodyY: number,
  castProgress: number,
  elapsed: number,
  dt: number
): void {
  const walkBlend = smoothstep01((speedNorm - 0.02) / 0.45);
  const phase = loco.stridePhase;
  const strideSin = Math.sin(phase);
  const strideCos = Math.cos(phase);
  const doubleBob = Math.cos(phase * 2);

  // Subtle slow-walk weight bob + gentle forward lean blended smoothly into the cast pose
  const targetBodyY =
    (bodyPosYBase + (doubleBob * 0.024 - 0.012) * walkBlend) * rig.baseScale;
  const targetBodyX = bodyX + 0.065 * walkBlend;
  const targetBodyZ = strideSin * 0.032 * walkBlend;

  rig.bodyPivot.position.y = THREE.MathUtils.damp(rig.bodyPivot.position.y, targetBodyY, 18, dt);
  rig.bodyPivot.position.z = THREE.MathUtils.damp(rig.bodyPivot.position.z, 0, 16, dt);
  rig.bodyPivot.rotation.x = THREE.MathUtils.damp(rig.bodyPivot.rotation.x, targetBodyX, 18, dt);
  rig.bodyPivot.rotation.y = THREE.MathUtils.damp(rig.bodyPivot.rotation.y, bodyY, 20, dt);
  rig.bodyPivot.rotation.z = THREE.MathUtils.damp(rig.bodyPivot.rotation.z, targetBodyZ, 16, dt);

  if (rig.torsoPivot) {
    rig.torsoPivot.position.y = THREE.MathUtils.damp(rig.torsoPivot.position.y, 0.14, 18, dt);
    rig.torsoPivot.rotation.x = THREE.MathUtils.damp(rig.torsoPivot.rotation.x, 0, 22, dt);
    rig.torsoPivot.rotation.y = THREE.MathUtils.damp(rig.torsoPivot.rotation.y, -strideSin * 0.08 * walkBlend, 18, dt);
    rig.torsoPivot.rotation.z = THREE.MathUtils.damp(rig.torsoPivot.rotation.z, -targetBodyZ * 0.6, 16, dt);
  }

  // Keep right elbow cleanly extended during overhead staff circle so horizontal swirl math stays exact!
  if (rig.elbowRPivot) {
    rig.elbowRPivot.rotation.x = THREE.MathUtils.damp(rig.elbowRPivot.rotation.x, 0, 28, dt);
  }
  if (rig.elbowLPivot) {
    rig.elbowLPivot.rotation.x = THREE.MathUtils.damp(rig.elbowLPivot.rotation.x, -0.42, 18, dt);
  }

  const legSwing = 0.42 * walkBlend;
  rig.legLPivot.rotation.x = THREE.MathUtils.damp(rig.legLPivot.rotation.x, -strideSin * legSwing, 16, dt);
  rig.legRPivot.rotation.x = THREE.MathUtils.damp(rig.legRPivot.rotation.x, strideSin * legSwing, 16, dt);
  rig.legLPivot.rotation.z = THREE.MathUtils.damp(rig.legLPivot.rotation.z, 0, 14, dt);
  rig.legRPivot.rotation.z = THREE.MathUtils.damp(rig.legRPivot.rotation.z, 0, 14, dt);

  const liftL = Math.max(0, strideCos);
  const liftR = Math.max(0, -strideCos);
  if (rig.kneeLPivot) {
    rig.kneeLPivot.rotation.x = THREE.MathUtils.damp(
      rig.kneeLPivot.rotation.x,
      0.08 + (0.05 + liftL * 0.56 + Math.max(0, -strideSin) * 0.16) * walkBlend,
      16,
      dt
    );
  }
  if (rig.kneeRPivot) {
    rig.kneeRPivot.rotation.x = THREE.MathUtils.damp(
      rig.kneeRPivot.rotation.x,
      0.08 + (0.05 + liftR * 0.56 + Math.max(0, strideSin) * 0.16) * walkBlend,
      16,
      dt
    );
  }

  const castSurge = castProgress >= 0.2 && castProgress <= 0.8 ? 0.24 : 0.08;
  updateHeroClothSecondaryMotion(rig, loco, speedNorm, bodyY * 0.9, elapsed, dt, castSurge);
}

/**
 * Keeps the new articulated sub-pivots (torso, elbows, knees, lower cape, scarf) cleanly
 * damped during combat actions (roll, 3-stage warrior combo, grabbed, downed) so transitions
 * in and out of every state are 100% seamless with zero stuck angles.
 */
export function dampHeroActionSubPivots(
  rig: RigHandles,
  dt: number,
  mode: 'roll' | 'warrior_combo' | 'grabbed' | 'downed',
  extra?: { legLX?: number; legRX?: number; capeBoost?: number }
): void {
  const rate = mode === 'warrior_combo' ? 28 : 18;
  if (rig.torsoPivot) {
    rig.torsoPivot.position.y = THREE.MathUtils.damp(rig.torsoPivot.position.y, 0.14, rate, dt);
    rig.torsoPivot.rotation.x = THREE.MathUtils.damp(rig.torsoPivot.rotation.x, 0, rate, dt);
    rig.torsoPivot.rotation.y = THREE.MathUtils.damp(rig.torsoPivot.rotation.y, 0, rate, dt);
    rig.torsoPivot.rotation.z = THREE.MathUtils.damp(rig.torsoPivot.rotation.z, 0, rate, dt);
  }

  if (mode === 'roll') {
    if (rig.kneeLPivot) rig.kneeLPivot.rotation.x = THREE.MathUtils.damp(rig.kneeLPivot.rotation.x, 1.15, 22, dt);
    if (rig.kneeRPivot) rig.kneeRPivot.rotation.x = THREE.MathUtils.damp(rig.kneeRPivot.rotation.x, 1.15, 22, dt);
    if (rig.elbowLPivot) rig.elbowLPivot.rotation.x = THREE.MathUtils.damp(rig.elbowLPivot.rotation.x, -0.95, 22, dt);
    if (rig.elbowRPivot) rig.elbowRPivot.rotation.x = THREE.MathUtils.damp(rig.elbowRPivot.rotation.x, -0.95, 22, dt);
    if (rig.capeMidPivot) {
      rig.capeMidPivot.rotation.x = THREE.MathUtils.damp(rig.capeMidPivot.rotation.x, 0.52, 18, dt);
      rig.capeMidPivot.rotation.z = THREE.MathUtils.damp(rig.capeMidPivot.rotation.z, 0, 18, dt);
    }
    if (rig.scarfTailPivot) {
      rig.scarfTailPivot.rotation.x = THREE.MathUtils.damp(rig.scarfTailPivot.rotation.x, 0.35, 18, dt);
      rig.scarfTailPivot.rotation.z = THREE.MathUtils.damp(rig.scarfTailPivot.rotation.z, 0, 18, dt);
    }
  } else if (mode === 'warrior_combo') {
    const lx = extra?.legLX ?? 0;
    const rx = extra?.legRX ?? 0;
    if (rig.kneeLPivot) {
      rig.kneeLPivot.rotation.x = THREE.MathUtils.damp(rig.kneeLPivot.rotation.x, 0.14 + Math.max(0, lx) * 0.5, 24, dt);
    }
    if (rig.kneeRPivot) {
      rig.kneeRPivot.rotation.x = THREE.MathUtils.damp(rig.kneeRPivot.rotation.x, 0.14 + Math.max(0, rx) * 0.5, 24, dt);
    }
    if (rig.elbowLPivot) rig.elbowLPivot.rotation.x = THREE.MathUtils.damp(rig.elbowLPivot.rotation.x, -0.42, 24, dt);
    // Keep right elbow neutral during warrior 3-stage arcs so exact blade sweep & ribbon trail stay untouched
    if (rig.elbowRPivot) rig.elbowRPivot.rotation.x = THREE.MathUtils.damp(rig.elbowRPivot.rotation.x, 0, 32, dt);
    if (rig.capeMidPivot) {
      rig.capeMidPivot.rotation.x = THREE.MathUtils.damp(
        rig.capeMidPivot.rotation.x,
        0.18 + (extra?.capeBoost ?? 0) * 0.35,
        16,
        dt
      );
      rig.capeMidPivot.rotation.z = THREE.MathUtils.damp(
        rig.capeMidPivot.rotation.z,
        (rig.capePivot?.rotation.z ?? 0) * 0.6,
        16,
        dt
      );
    }
    if (rig.scarfTailPivot) {
      rig.scarfTailPivot.rotation.x = THREE.MathUtils.damp(rig.scarfTailPivot.rotation.x, 0.14, 16, dt);
      rig.scarfTailPivot.rotation.z = THREE.MathUtils.damp(
        rig.scarfTailPivot.rotation.z,
        -(rig.bodyPivot.rotation.y) * 0.3,
        16,
        dt
      );
    }
  } else if (mode === 'downed') {
    if (rig.kneeLPivot) rig.kneeLPivot.rotation.x = THREE.MathUtils.damp(rig.kneeLPivot.rotation.x, 0.55, 16, dt);
    if (rig.kneeRPivot) rig.kneeRPivot.rotation.x = THREE.MathUtils.damp(rig.kneeRPivot.rotation.x, 0.55, 16, dt);
    if (rig.elbowLPivot) rig.elbowLPivot.rotation.x = THREE.MathUtils.damp(rig.elbowLPivot.rotation.x, -0.5, 16, dt);
    if (rig.elbowRPivot) rig.elbowRPivot.rotation.x = THREE.MathUtils.damp(rig.elbowRPivot.rotation.x, -0.5, 16, dt);
    if (rig.capeMidPivot) {
      rig.capeMidPivot.rotation.x = THREE.MathUtils.damp(rig.capeMidPivot.rotation.x, 0.15, 14, dt);
      rig.capeMidPivot.rotation.z = THREE.MathUtils.damp(rig.capeMidPivot.rotation.z, 0, 14, dt);
    }
    if (rig.scarfTailPivot) {
      rig.scarfTailPivot.rotation.x = THREE.MathUtils.damp(rig.scarfTailPivot.rotation.x, 0.12, 14, dt);
      rig.scarfTailPivot.rotation.z = THREE.MathUtils.damp(rig.scarfTailPivot.rotation.z, 0, 14, dt);
    }
  } else {
    // grabbed / jockey struggle
    if (rig.kneeLPivot) rig.kneeLPivot.rotation.x = THREE.MathUtils.damp(rig.kneeLPivot.rotation.x, 0.25, 16, dt);
    if (rig.kneeRPivot) rig.kneeRPivot.rotation.x = THREE.MathUtils.damp(rig.kneeRPivot.rotation.x, 0.25, 16, dt);
    if (rig.elbowLPivot) rig.elbowLPivot.rotation.x = THREE.MathUtils.damp(rig.elbowLPivot.rotation.x, -0.45, 16, dt);
    if (rig.elbowRPivot) rig.elbowRPivot.rotation.x = THREE.MathUtils.damp(rig.elbowRPivot.rotation.x, -0.45, 16, dt);
    if (rig.capeMidPivot) {
      rig.capeMidPivot.rotation.x = THREE.MathUtils.damp(rig.capeMidPivot.rotation.x, 0.16, 14, dt);
      rig.capeMidPivot.rotation.z = THREE.MathUtils.damp(rig.capeMidPivot.rotation.z, 0, 14, dt);
    }
    if (rig.scarfTailPivot) {
      rig.scarfTailPivot.rotation.x = THREE.MathUtils.damp(rig.scarfTailPivot.rotation.x, 0.08, 14, dt);
      rig.scarfTailPivot.rotation.z = THREE.MathUtils.damp(rig.scarfTailPivot.rotation.z, 0, 14, dt);
    }
  }
}

/**
 * Calm, dignified living Idle/Breathing showcase animation for the Inventory & Merchant
 * 3D rotatable preview — never interferes with turntable rotation while keeping the hero alive.
 */
export function applyHeroPreviewIdlePose(
  rig: RigHandles,
  classId: HeroClassId,
  weapon: WeaponItem,
  t: number
): void {
  const styleKey = resolveWeaponCarriageStyle(classId, weapon);
  const style = CARRIAGE_PROFILES[styleKey];
  const hasShield = classId === 'paladin';

  const breath = Math.sin(t * 1.95) * 0.8 + Math.sin(t * 3.9 - 0.6) * 0.2;
  const microShift = Math.sin(t * 0.95);
  const breeze = Math.sin(t * 1.7) * 0.042 + Math.sin(t * 3.1 + 0.5) * 0.015;

  rig.bodyPivot.position.y = 0.72 + breath * 0.011;
  rig.bodyPivot.rotation.set(0, 0, microShift * 0.014);

  if (rig.torsoPivot) {
    rig.torsoPivot.position.y = 0.14 + breath * 0.012;
    rig.torsoPivot.rotation.set(-0.015 + breath * 0.02, style.torsoReadyYaw * 0.8, -microShift * 0.01);
  }

  rig.headPivot.rotation.set(
    -breath * 0.018,
    -style.torsoReadyYaw * 0.65 + Math.sin(t * 0.78) * 0.055,
    0
  );

  // Relaxed grounded heroic stance with subtle natural knee bend
  rig.legLPivot.rotation.set(-0.055, 0, -0.022);
  rig.legRPivot.rotation.set(0.055, 0, 0.022);
  if (rig.kneeLPivot) rig.kneeLPivot.rotation.x = 0.085;
  if (rig.kneeRPivot) rig.kneeRPivot.rotation.x = 0.105;

  // Ready combat arm carriage
  rig.armRPivot.rotation.order = 'XYZ';
  rig.armRPivot.rotation.set(
    style.armRIdleX + breath * 0.026,
    -0.05,
    style.armRCarryZ
  );
  if (rig.elbowRPivot) {
    rig.elbowRPivot.rotation.x = style.elbowRIdle + breath * 0.02;
  }
  rig.weaponPivot.rotation.order = 'XYZ';
  rig.weaponPivot.rotation.set(
    style.weaponPitchBase + breath * 0.016,
    0,
    style.weaponRollBase
  );

  if (hasShield) {
    rig.armLPivot.rotation.set(-0.34 + breath * 0.022, 0.24, -0.08);
    if (rig.elbowLPivot) rig.elbowLPivot.rotation.x = -0.58;
  } else {
    rig.armLPivot.rotation.set(style.offArmIdleX - breath * 0.024, 0, -0.06);
    if (rig.elbowLPivot) rig.elbowLPivot.rotation.x = style.offElbowIdle - breath * 0.018;
  }

  // Gentle idle breeze through upper & lower cape tiers + front scarf
  if (rig.capePivot) {
    rig.capePivot.rotation.x = 0.12 + breeze;
    rig.capePivot.rotation.z = Math.sin(t * 1.35) * 0.024;
  }
  if (rig.capeMidPivot) {
    rig.capeMidPivot.rotation.x = 0.05 + Math.sin(t * 1.7 - 0.85) * 0.055;
    rig.capeMidPivot.rotation.z = Math.cos(t * 1.45) * 0.03;
  }
  if (rig.scarfTailPivot) {
    rig.scarfTailPivot.rotation.x = -0.02 + breeze * 0.5;
    rig.scarfTailPivot.rotation.z = Math.sin(t * 1.6 + 0.9) * 0.024;
  }
}
