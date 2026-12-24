import React, { useEffect, useRef, useState } from 'react';
import {
  ActiveContract,
  ConsumableCounts,
  ConsumableType,
  HeroClassId,
  PlayerStateSnapshot,
} from '../game/types';
import { ConsumableArtwork } from './InventoryItemArt';

// ============================================================================
// Shared Ornamental Icons (Smooth Dark Fantasy — Zero Pixel Art)
// ============================================================================

/** Exact triangular gold emblem matching InventoryModal.tsx */
export const GoldTriangleIcon: React.FC<{ className?: string }> = ({
  className = 'w-3.5 h-3.5',
}) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <polygon
      points="12,3 21,20 3,20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    <polygon
      points="12,8.2 17,18 7,18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinejoin="round"
      opacity="0.75"
    />
    <circle cx="12" cy="14.6" r="1.45" fill="currentColor" />
  </svg>
);

/** Crisp Dark Fantasy skull emblem for kill counter */
export const SkullKillIcon: React.FC<{ className?: string }> = ({
  className = 'w-3.5 h-3.5',
}) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      d="M12 3.2C7.4 3.2 4.5 6.3 4.5 10.4c0 2.4 1.1 4.4 2.8 5.6v2.3c0 1 .7 1.7 1.7 1.7h6c1 0 1.7-.7 1.7-1.7V16c1.7-1.2 2.8-3.2 2.8-5.6 0-4.1-2.9-7.2-7.5-7.2Z"
      fill="currentColor"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <ellipse cx="9.2" cy="11.2" rx="1.65" ry="1.85" fill="currentColor" />
    <ellipse cx="14.8" cy="11.2" rx="1.65" ry="1.85" fill="currentColor" />
    <path d="M12 13.4 L11.1 15.1 L12.9 15.1 Z" fill="currentColor" />
    <line x1="9.8" y1="17.3" x2="9.8" y2="19.6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="12" y1="17.3" x2="12" y2="19.6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="14.2" y1="17.3" x2="14.2" y2="19.6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

/** Smooth vector bust portraits for every HeroClassId */
const HeroPortraitSvg: React.FC<{ classId: HeroClassId; dead?: boolean }> = ({
  classId,
  dead = false,
}) => {
  const filterClass = dead ? 'grayscale opacity-45' : '';

  if (classId === 'warrior') {
    return (
      <svg viewBox="0 0 64 64" className={`w-full h-full ${filterClass}`} aria-hidden="true">
        <defs>
          <linearGradient id="hudWarHelm" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d1d5db" />
            <stop offset="48%" stopColor="#8b929e" />
            <stop offset="100%" stopColor="#464b54" />
          </linearGradient>
          <linearGradient id="hudWarTunic" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#b9252d" />
            <stop offset="100%" stopColor="#691217" />
          </linearGradient>
        </defs>
        {/* Shoulders & Crimson Surcoat */}
        <path
          d="M11 60 C13 46, 21 42, 32 42 C43 42, 51 46, 53 60 Z"
          fill="url(#hudWarTunic)"
          stroke="#261815"
          strokeWidth="1.4"
        />
        <path
          d="M9 56 C10 47, 17 44, 24 45 L21 56 Z"
          fill="url(#hudWarHelm)"
          stroke="#272930"
          strokeWidth="1.3"
        />
        <path
          d="M55 56 C54 47, 47 44, 40 45 L43 56 Z"
          fill="url(#hudWarHelm)"
          stroke="#272930"
          strokeWidth="1.3"
        />
        {/* Gorget */}
        <path
          d="M23 44 Q32 49 41 44 L40 48 Q32 52 24 48 Z"
          fill="#6b7280"
          stroke="#24262b"
          strokeWidth="1.1"
        />
        {/* Knight Great-Helm */}
        <path
          d="M19 25 C19 14, 25 10, 32 10 C39 10, 45 14, 45 25 L43 41 C39 45, 35 47, 32 47 C29 47, 25 45, 21 41 Z"
          fill="url(#hudWarHelm)"
          stroke="#22252b"
          strokeWidth="1.6"
        />
        {/* Top Crest */}
        <path
          d="M32 8 L34.4 13 L33.5 23 L30.5 23 L29.6 13 Z"
          fill="#e2e6ec"
          stroke="#3b404a"
          strokeWidth="1"
        />
        {/* Brow Plate */}
        <path
          d="M20 26 Q32 23 44 26 L43.5 29 Q32 26.5 20.5 29 Z"
          fill="#aeb5c0"
          stroke="#2d3138"
          strokeWidth="1"
        />
        {/* Dark T-Visor */}
        <path
          d="M22.5 28.5 L41.5 28.5 L40.5 31.8 L34 31.8 L34 43.2 L30 43.2 L30 31.8 L23.5 31.8 Z"
          fill="#161414"
        />
        {/* Subtle Rim Specular */}
        <path
          d="M22 19 C24 14.5, 27.5 13, 30 12.6"
          fill="none"
          stroke="#f3f4f6"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.65"
        />
      </svg>
    );
  }

  if (classId === 'mage') {
    return (
      <svg viewBox="0 0 64 64" className={`w-full h-full ${filterClass}`} aria-hidden="true">
        <defs>
          <linearGradient id="hudMageHat" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3c4048" />
            <stop offset="55%" stopColor="#262930" />
            <stop offset="100%" stopColor="#16181d" />
          </linearGradient>
          <linearGradient id="hudMageSteel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#727985" />
            <stop offset="55%" stopColor="#464b54" />
            <stop offset="100%" stopColor="#262930" />
          </linearGradient>
        </defs>
        {/* Dark Charcoal Cloak & Navy Tunic Shoulders */}
        <path
          d="M9 61 C12 47, 20 42, 32 42 C44 42, 52 47, 55 61 Z"
          fill="#23262d"
          stroke="#101216"
          strokeWidth="1.4"
        />
        {/* High Quilted Navy Collar */}
        <path
          d="M24 44 L40 44 L39 51 L25 51 Z"
          fill="#223456"
          stroke="#131e33"
          strokeWidth="1.1"
        />
        {/* Fitted Dark-Steel Breastplate */}
        <path
          d="M19 50 Q32 47 45 50 L43 61 L21 61 Z"
          fill="url(#hudMageSteel)"
          stroke="#181b20"
          strokeWidth="1.3"
        />
        {/* Twin Circular Metallic Cloak Brooches */}
        <circle cx="22.5" cy="48.5" r="2.7" fill="#8b94a2" stroke="#25282f" strokeWidth="1" />
        <circle cx="41.5" cy="48.5" r="2.7" fill="#8b94a2" stroke="#25282f" strokeWidth="1" />
        {/* Diagonal Weathered Brown Leather Strap */}
        <path d="M22 49 L41 61" stroke="#5c3d28" strokeWidth="3.2" strokeLinecap="round" />
        {/* Ash-Blonde Hair Locks Framing Face */}
        <path
          d="M21 29 C19 36, 19.5 42, 23 45 L26 42 L25 31 Z"
          fill="#a99672"
          stroke="#4f432e"
          strokeWidth="0.8"
        />
        <path
          d="M43 29 C45 36, 44.5 42, 41 45 L38 42 L39 31 Z"
          fill="#a99672"
          stroke="#4f432e"
          strokeWidth="0.8"
        />
        {/* Sculpted Face under Hat Shadow */}
        <path
          d="M24.5 31 C24.5 39, 27.8 44, 32 44 C36.2 44, 39.5 39, 39.5 31 C39.5 27.5, 36.2 25.5, 32 25.5 C27.8 25.5, 24.5 27.5, 24.5 31 Z"
          fill="#cca284"
        />
        {/* Hat Brim Cast Shadow over Brow */}
        <path d="M23.5 30 Q32 33.2 40.5 30 L39.5 26.5 L24.5 26.5 Z" fill="#18191e" opacity="0.65" />
        {/* Determined Dark Eyes */}
        <ellipse cx="28.6" cy="33.5" rx="1.25" ry="0.9" fill="#23252a" />
        <ellipse cx="35.4" cy="33.5" rx="1.25" ry="0.9" fill="#23252a" />
        {/* Wide Irregular Wavy Wizard Hat Brim */}
        <path
          d="M7 29.5 C15 26, 23 24.5, 32 24.5 C41 24.5, 49 26, 57 29.5 C51 31.8, 41 31, 32 31 C23 31, 13 31.8, 7 29.5 Z"
          fill="url(#hudMageHat)"
          stroke="#111216"
          strokeWidth="1.3"
        />
        {/* Tall Crooked Wizard Hat Crown with Folded Tip */}
        <path
          d="M21.5 26.5 C23 18, 26.5 11.5, 33.5 8 C37.5 6.5, 42.5 9.5, 41 14.5 C39.5 11.8, 37 12.2, 36 14.5 C38 18.5, 40.5 22.5, 42.5 26.5 Z"
          fill="url(#hudMageHat)"
          stroke="#111216"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        {/* Leather Hatband */}
        <path d="M22.5 25 Q32 23.2 41.5 25" fill="none" stroke="#4f3728" strokeWidth="2.1" />
      </svg>
    );
  }

  if (classId === 'paladin') {
    return (
      <svg viewBox="0 0 64 64" className={`w-full h-full ${filterClass}`} aria-hidden="true">
        <defs>
          <linearGradient id="hudPalHelm" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f3e9d2" />
            <stop offset="50%" stopColor="#c9b486" />
            <stop offset="100%" stopColor="#7a643d" />
          </linearGradient>
        </defs>
        <path
          d="M10 60 C13 46, 21 42, 32 42 C43 42, 51 46, 54 60 Z"
          fill="#d9cfa9"
          stroke="#5c4a2b"
          strokeWidth="1.4"
        />
        <path d="M32 44 L32 58 M26 50 L38 50" stroke="#c89e47" strokeWidth="2.4" strokeLinecap="round" />
        {/* Winged Helm */}
        <path d="M19 25 L11 16 L15 29 Z" fill="#e8d49c" stroke="#6c552b" strokeWidth="1" />
        <path d="M45 25 L53 16 L49 29 Z" fill="#e8d49c" stroke="#6c552b" strokeWidth="1" />
        <path
          d="M19.5 25 C19.5 14, 25 10, 32 10 C39 10, 44.5 14, 44.5 25 L42.5 41 C38.5 45, 35 47, 32 47 C29 47, 25.5 45, 21.5 41 Z"
          fill="url(#hudPalHelm)"
          stroke="#4d3d20"
          strokeWidth="1.5"
        />
        <path
          d="M23 28.5 L41 28.5 L40 31.5 L33.8 31.5 L33.8 42.5 L30.2 42.5 L30.2 31.5 L24 31.5 Z"
          fill="#1b1610"
        />
        <path d="M32 13 L32 25 M27 18.5 L37 18.5" stroke="#fff3c4" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (classId === 'pyromancer') {
    return (
      <svg viewBox="0 0 64 64" className={`w-full h-full ${filterClass}`} aria-hidden="true">
        <defs>
          <linearGradient id="hudPyroHood" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7c231c" />
            <stop offset="60%" stopColor="#461311" />
            <stop offset="100%" stopColor="#240b0b" />
          </linearGradient>
        </defs>
        <path
          d="M10 60 C13 46, 21 42, 32 42 C43 42, 51 46, 54 60 Z"
          fill="url(#hudPyroHood)"
          stroke="#1a0707"
          strokeWidth="1.4"
        />
        <path
          d="M32 9 C22 14, 16 25, 16 39 C16 44, 21 47, 32 47 C43 47, 48 44, 48 39 C48 25, 42 14, 32 9 Z"
          fill="url(#hudPyroHood)"
          stroke="#d97736"
          strokeWidth="1.35"
        />
        <path
          d="M32 16 C25 20, 21.5 28, 22 38 C24.5 42.5, 28 44, 32 44 C36 44, 39.5 42.5, 42 38 C42.5 28, 39 20, 32 16 Z"
          fill="#140908"
        />
        {/* Ember Eyes & Crown */}
        <path d="M25 24 Q32 21 39 24" fill="none" stroke="#f59e0b" strokeWidth="1.5" />
        <polygon points="32,19 34,22.5 32,25 30,22.5" fill="#fbbf24" />
        <ellipse cx="28.3" cy="31.5" rx="1.6" ry="1.1" fill="#fb923c" />
        <ellipse cx="35.7" cy="31.5" rx="1.6" ry="1.1" fill="#fb923c" />
        <polygon points="32,48 35.5,52.5 32,57 28.5,52.5" fill="#f97316" stroke="#fde68a" strokeWidth="1" />
      </svg>
    );
  }

  // Ninja / Assassin default
  return (
    <svg viewBox="0 0 64 64" className={`w-full h-full ${filterClass}`} aria-hidden="true">
      <defs>
        <linearGradient id="hudNinjaGarb" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3c4352" />
          <stop offset="55%" stopColor="#222631" />
          <stop offset="100%" stopColor="#12141b" />
        </linearGradient>
      </defs>
      <path
        d="M10 60 C13 46, 21 42, 32 42 C43 42, 51 46, 54 60 Z"
        fill="url(#hudNinjaGarb)"
        stroke="#0e1017"
        strokeWidth="1.4"
      />
      <path d="M20 45 L44 55 M44 45 L20 55" stroke="#8f7545" strokeWidth="1.4" opacity="0.7" />
      {/* Hood & Mask */}
      <path
        d="M20 26 C20 15, 25 11, 32 11 C39 11, 44 15, 44 26 L43 40 C40 44.5, 36 46.5, 32 46.5 C28 46.5, 24 44.5, 21 40 Z"
        fill="url(#hudNinjaGarb)"
        stroke="#525b6e"
        strokeWidth="1.3"
      />
      {/* Headband */}
      <path d="M20.5 23.5 Q32 21 43.5 23.5 L43.5 27 Q32 24.8 20.5 27 Z" fill="#64748b" stroke="#1e2430" strokeWidth="1" />
      {/* Eye Slit */}
      <path d="M23 28.5 Q32 27.5 41 28.5 L40 33.5 Q32 34.5 24 33.5 Z" fill="#c7a587" />
      <path d="M25.5 31 L29.8 31.6 M38.5 31 L34.2 31.6" stroke="#14161f" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="28" cy="31.2" r="1" fill="#fde047" />
      <circle cx="36" cy="31.2" r="1" fill="#fde047" />
    </svg>
  );
};

/** Faceted glowing diamond gem capping the right end of each resource bar */
const FacetedDiamondGem: React.FC<{
  variant: 'hp' | 'mp' | 'stamina' | 'warn' | 'revive';
  compact?: boolean;
}> = ({ variant, compact = false }) => {
  const palette = {
    hp: {
      outer: '#7f1620',
      mid: '#d62839',
      hi: '#ff9aa2',
      glow: 'rgba(220, 38, 56, 0.65)',
    },
    mp: {
      outer: '#113366',
      mid: '#2575d4',
      hi: '#93d5ff',
      glow: 'rgba(56, 140, 230, 0.65)',
    },
    stamina: {
      outer: '#114d2e',
      mid: '#22a85f',
      hi: '#9cf7c2',
      glow: 'rgba(42, 196, 110, 0.6)',
    },
    warn: {
      outer: '#7c2d12',
      mid: '#f97316',
      hi: '#fed7aa',
      glow: 'rgba(249, 115, 22, 0.72)',
    },
    revive: {
      outer: '#065f46',
      mid: '#10b981',
      hi: '#a7f3d0',
      glow: 'rgba(16, 185, 129, 0.72)',
    },
  }[variant];

  const sizeClass = compact
    ? 'w-[14px] h-[14px] sm:w-[15px] sm:h-[15px]'
    : 'w-[18px] h-[18px] sm:w-[21px] sm:h-[21px]';

  return (
    <svg
      viewBox="0 0 24 24"
      className={`${sizeClass} shrink-0`}
      style={{ filter: `drop-shadow(0 0 4px ${palette.glow})` }}
      aria-hidden="true"
    >
      {/* Gold bezel diamond */}
      <polygon
        points="12,1 23,12 12,23 1,12"
        fill="#140f0b"
        stroke="#d8ba7c"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
      {/* Main gem facet */}
      <polygon points="12,3.4 20.6,12 12,20.6 3.4,12" fill={palette.mid} />
      {/* Lower shadow facet */}
      <polygon points="12,12 20.6,12 12,20.6 3.4,12" fill={palette.outer} opacity="0.58" />
      {/* Upper bright facet */}
      <polygon points="12,3.4 17.5,9.5 12,12 6.5,9.5" fill={palette.hi} opacity="0.72" />
      {/* Specular glint */}
      <polygon points="12,5.6 14.3,9.2 12,10.5 9.7,9.2" fill="#ffffff" opacity="0.82" />
    </svg>
  );
};

// ============================================================================
// Top-Left Status HUD Medallion & Bars (J1 Full + J2 IA Compact)
// ============================================================================

interface HeroStatusMedallionProps {
  actor: PlayerStateSnapshot;
  compact?: boolean;
  activeContract?: ActiveContract | null;
}

export const HeroStatusMedallion: React.FC<HeroStatusMedallionProps> = ({
  actor,
  compact = false,
  activeContract,
}) => {
  const isDowned = actor.lifeState === 'downed';
  const isDead = actor.lifeState === 'dead';
  const revivePct = Math.max(0, Math.min(100, Math.round(actor.reviveProgress * 100)));

  const hpPct = isDead
    ? 0
    : isDowned
    ? actor.isBeingRevived
      ? revivePct
      : Math.max(0, Math.min(100, (actor.downedTimer / Math.max(1, actor.downedMaxTimer)) * 100))
    : Math.max(0, Math.min(100, (actor.hp / Math.max(1, actor.maxHp)) * 100));

  const mpPct = isDead ? 0 : Math.max(0, Math.min(100, (actor.mp / Math.max(1, actor.maxMp)) * 100));
  const staminaPct = isDead
    ? 0
    : Math.max(0, Math.min(100, (actor.stamina / Math.max(1, actor.maxStamina)) * 100));
  const staminaWarn = actor.staminaWarnTimer > 0;

  // Delayed HP trail for smooth Dark Fantasy impact feedback
  const [hpTrailPct, setHpTrailPct] = useState(hpPct);
  const trailTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (hpPct >= hpTrailPct) {
      setHpTrailPct(hpPct);
      return;
    }
    if (trailTimeoutRef.current !== null) {
      window.clearTimeout(trailTimeoutRef.current);
    }
    trailTimeoutRef.current = window.setTimeout(() => {
      setHpTrailPct(hpPct);
    }, 240);
    return () => {
      if (trailTimeoutRef.current !== null) {
        window.clearTimeout(trailTimeoutRef.current);
      }
    };
  }, [hpPct, hpTrailPct]);

  const hasStatusEffects =
    actor.isGrabbed ||
    actor.isRevivingAlly ||
    actor.isRolling ||
    actor.bleedTimer > 0 ||
    actor.poisonTimer > 0 ||
    actor.chillTimer > 0 ||
    actor.burnTimer > 0 ||
    actor.shieldTimer > 0 ||
    actor.warcryTimer > 0 ||
    actor.blacksmithWarcryTimer > 0 ||
    (actor.colossalBuffTimer ?? 0) > 0 ||
    actor.royalLightAxeActive ||
    (actor.ritualStaminaTimer ?? 0) > 0 ||
    (actor.inquisitorProngsTimer ?? 0) > 0 ||
    (actor.curvedDaggerStanceTimer ?? 0) > 0 ||
    (actor.ritualDaggerBloodTimer ?? 0) > 0 ||
    (actor.murkyBloodPactTimer ?? 0) > 0 ||
    (actor.umbralTimer ?? 0) > 0 ||
    (actor.serpentSummonTimer ?? 0) > 0 ||
    actor.ironAegisCharging ||
    actor.ironAegisTimer > 0 ||
    actor.blackFlamesTimer > 0 ||
    actor.royalParryTimer > 0 ||
    actor.scimitarWhirlActive ||
    actor.arcaneVowCharging ||
    actor.arcaneVowTimer > 0 ||
    actor.defensiveFlowTimer > 0 ||
    actor.defensiveStanceTimer > 0 ||
    actor.katanaStanceActive ||
    actor.electricImbueTimer > 0 ||
    actor.goldenPrayerCharging ||
    actor.goldenPrayerTimer > 0 ||
    actor.woodenSpearAiming ||
    actor.woodenSpearMissing ||
    actor.handAxeMissing ||
    actor.rustyBladeEmbedded ||
    actor.rustyBladeDroppedOnGround;

  const hpLabel =
    actor.lifeState === 'alive'
      ? `${actor.hp} / ${actor.maxHp}`
      : isDowned
      ? actor.isBeingRevived
        ? `Revivendo ${revivePct}%`
        : `Derrubado ${actor.downedTimer.toFixed(1)}s`
      : 'Morto';

  const hpBarBorderColor = isDowned
    ? actor.isBeingRevived
      ? 'border-[#34d399]/90'
      : 'border-[#e14949]/90'
    : isDead
    ? 'border-[#7c7163]/55'
    : 'border-[#c8a86b]/85';

  const barBorderColor = isDead ? 'border-[#7c7163]/50' : 'border-[#c8a86b]/80';

  // Proportional dimensions: J2 IA is ~70% scale of J1
  const medallionSize = compact
    ? 'w-[44px] h-[44px] sm:w-[50px] sm:h-[50px]'
    : 'w-[58px] h-[58px] sm:w-[70px] sm:h-[70px]';

  const levelBadgeSize = compact
    ? 'w-[20px] h-[20px] sm:w-[22px] sm:h-[22px] -top-1 -left-1'
    : 'w-[25px] h-[25px] sm:w-[29px] sm:h-[29px] -top-1.5 -left-1.5';

  const barContainerWidth = compact
    ? 'w-[132px] sm:w-[154px]'
    : 'w-[168px] sm:w-[214px] md:w-[232px]';

  const barOverlapMargin = compact ? '-ml-3' : '-ml-3.5 sm:-ml-4';
  const barLabelOffset = compact ? 'pl-2.5' : 'pl-3 sm:pl-3.5';

  return (
    <div className={`select-none ${isDead ? 'opacity-70' : ''}`}>
      {/* Main Medallion + Floating 3-Bar Stack (transparent behind bars so game shows through) */}
      <div className="relative flex items-center">
        {/* Left: Circular Ornamental Gold Medallion */}
        <div className={`relative z-20 shrink-0 ${medallionSize}`}>
          {/* Outer Metallic Gold Ring */}
          <div
            className={`relative w-full h-full rounded-full p-[3px] shadow-[0_4px_14px_rgba(0,0,0,0.72)] ${
              isDowned
                ? actor.isBeingRevived
                  ? 'bg-gradient-to-b from-[#6ee7b7] via-[#10b981] to-[#065f46]'
                  : 'bg-gradient-to-b from-[#fca5a5] via-[#dc2626] to-[#7f1d1d]'
                : 'bg-gradient-to-b from-[#f1d99e] via-[#c8a86b] to-[#6e552c]'
            }`}
          >
            {/* Dark Channel + Inner Hairline Ring */}
            <div className="w-full h-full rounded-full bg-[#120d09] p-[2px] border border-[#2a1f15]">
              <div
                className="relative w-full h-full rounded-full overflow-hidden border border-[#c8a86b]/60"
                style={{
                  background:
                    'radial-gradient(circle at 50% 35%, #2a2118 0%, #140f0c 72%, #0a0705 100%)',
                }}
              >
                <HeroPortraitSvg classId={actor.classId} dead={isDead} />
                {/* Subtle circular inner vignette */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_10px_rgba(0,0,0,0.7)]"
                />
              </div>
            </div>
          </div>

          {/* 4 Delicate Cardinal Gold Diamonds on Medallion Rim */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-[-2px] left-1/2 -translate-x-1/2 w-[5px] h-[5px] rotate-45 bg-[#f1d99e] border border-[#5e4722]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[-2px] left-1/2 -translate-x-1/2 w-[5px] h-[5px] rotate-45 bg-[#c8a86b] border border-[#4c3818]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-[-2px] top-1/2 -translate-y-1/2 w-[5px] h-[5px] rotate-45 bg-[#d9bc7e] border border-[#4c3818]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-[-2px] top-1/2 -translate-y-1/2 w-[5px] h-[5px] rotate-45 bg-[#f1d99e] border border-[#5e4722]"
          />

          {/* Overlapping Top-Left Circular Level Badge */}
          <div
            className={`absolute z-30 ${levelBadgeSize} rounded-full bg-[#0d0a08] border border-[#d8ba7c] shadow-[0_2px_8px_rgba(0,0,0,0.85),inset_0_0_6px_rgba(200,168,107,0.2)] flex flex-col items-center justify-center leading-none`}
            title={`Nível ${actor.level}`}
          >
            <span
              className={`font-display text-[#c8a86b] ${
                compact ? 'text-[5.5px] sm:text-[6px]' : 'text-[6.5px] sm:text-[7.5px]'
              } tracking-wider`}
            >
              Nv.
            </span>
            <span
              className={`font-display font-bold text-[#f4e6c8] tabular-nums ${
                compact ? 'text-[8.5px] sm:text-[9.5px]' : 'text-[10px] sm:text-[12px]'
              } -mt-[1px]`}
            >
              {actor.level}
            </span>
          </div>
        </div>

        {/* Right: 3 Individual Resource Bars Emerging Directly from Medallion (No Backing Box) */}
        <div
          className={`relative z-10 ${barOverlapMargin} ${barContainerWidth} ${
            compact ? 'gap-[3.5px] sm:gap-[4px]' : 'gap-[5px] sm:gap-[6px]'
          } flex flex-col`}
        >
          {/* 1. HP BAR (Ruby Red) */}
          <div className="relative flex items-center">
            <div
              className={`relative flex-1 ${
                compact ? 'h-[11px] sm:h-[12px]' : 'h-[15px] sm:h-[17px]'
              } bg-[#180d0f]/90 border ${hpBarBorderColor} shadow-[0_2px_8px_rgba(0,0,0,0.72)] overflow-hidden`}
            >
              {/* Delayed Damage Trail */}
              {!isDowned && !isDead && (
                <div
                  className="absolute inset-y-0 left-0 bg-[#fca5a5]/45 transition-[width] duration-500 ease-out"
                  style={{ width: `${hpTrailPct}%` }}
                />
              )}
              {/* Active HP Fill */}
              <div
                className={`relative h-full transition-[width] duration-150 ${
                  isDowned
                    ? actor.isBeingRevived
                      ? 'bg-gradient-to-r from-[#065f46] via-[#10b981] to-[#34d399]'
                      : 'bg-gradient-to-r from-[#7c2d12] via-[#d97706] to-[#f59e0b]'
                    : 'bg-gradient-to-r from-[#6c131d] via-[#b81e2c] to-[#df3d4a]'
                }`}
                style={{ width: `${hpPct}%` }}
              >
                <div className="absolute inset-x-0 top-0 h-[42%] bg-gradient-to-b from-white/22 to-transparent" />
              </div>
              <span
                className={`absolute inset-0 ${barLabelOffset} flex items-center justify-center font-mono-num font-semibold text-[#faf4e8] leading-none tracking-wide ${
                  compact ? 'text-[8px] sm:text-[9px]' : 'text-[9.5px] sm:text-[10.5px]'
                }`}
                style={{ textShadow: '0 1px 2px rgba(0,0,0,0.95)' }}
              >
                {hpLabel}
              </span>
            </div>
            <div className="relative z-10 -ml-[7px] sm:-ml-[9px]">
              <FacetedDiamondGem
                variant={isDowned ? (actor.isBeingRevived ? 'revive' : 'warn') : 'hp'}
                compact={compact}
              />
            </div>
          </div>

          {/* 2. MP BAR (Sapphire Blue) */}
          <div className="relative flex items-center">
            <div
              className={`relative flex-1 ${
                compact ? 'h-[10px] sm:h-[11px]' : 'h-[13px] sm:h-[15px]'
              } bg-[#0c1424]/90 border ${barBorderColor} shadow-[0_2px_8px_rgba(0,0,0,0.72)] overflow-hidden`}
            >
              <div
                className="relative h-full bg-gradient-to-r from-[#102d5c] via-[#1d5ea8] to-[#3c8ee8] transition-[width] duration-150"
                style={{ width: `${mpPct}%` }}
              >
                <div className="absolute inset-x-0 top-0 h-[42%] bg-gradient-to-b from-white/22 to-transparent" />
              </div>
              <span
                className={`absolute inset-0 ${barLabelOffset} flex items-center justify-center font-mono-num font-semibold text-[#eef5ff] leading-none tracking-wide ${
                  compact ? 'text-[7.5px] sm:text-[8.5px]' : 'text-[9px] sm:text-[10px]'
                }`}
                style={{ textShadow: '0 1px 2px rgba(0,0,0,0.95)' }}
              >
                {actor.mp} / {actor.maxMp}
              </span>
            </div>
            <div className="relative z-10 -ml-[7px] sm:-ml-[9px]">
              <FacetedDiamondGem variant="mp" compact={compact} />
            </div>
          </div>

          {/* 3. STAMINA / ENERGIA BAR (Emerald Green + Exhaustion Warning) */}
          <div className="relative flex items-center">
            <div
              className={`relative flex-1 ${
                compact ? 'h-[7px] sm:h-[8px]' : 'h-[12px] sm:h-[14px]'
              } border shadow-[0_2px_8px_rgba(0,0,0,0.72)] overflow-hidden transition-colors duration-100 ${
                staminaWarn
                  ? 'bg-[#3a1216]/95 border-[#f87171]/90 stamina-warn-shake'
                  : `bg-[#0b1c13]/90 ${barBorderColor}`
              }`}
            >
              <div
                className={`relative h-full transition-[width] duration-75 ${
                  staminaWarn
                    ? 'bg-gradient-to-r from-[#991b1b] via-[#ef4444] to-[#fca5a5]'
                    : 'bg-gradient-to-r from-[#104d2e] via-[#1f8a52] to-[#39c474]'
                }`}
                style={{ width: `${staminaPct}%` }}
              >
                <div className="absolute inset-x-0 top-0 h-[42%] bg-gradient-to-b from-white/22 to-transparent" />
              </div>
              {!compact && (
                <span
                  className={`absolute inset-0 ${barLabelOffset} flex items-center justify-center font-mono-num font-semibold text-[#eefcf4] leading-none tracking-wide text-[8.5px] sm:text-[9.5px]`}
                  style={{ textShadow: '0 1px 2px rgba(0,0,0,0.95)' }}
                >
                  {Math.round(actor.stamina)} / {Math.round(actor.maxStamina)}
                </span>
              )}
            </div>
            <div className="relative z-10 -ml-[7px] sm:-ml-[9px]">
              <FacetedDiamondGem variant={staminaWarn ? 'warn' : 'stamina'} compact={compact} />
            </div>
          </div>
        </div>
      </div>

      {/* Active Contract Strip below J1 bars */}
      {!compact && activeContract && (
        <div className="pl-[54px] sm:pl-[66px] mt-0.5 flex flex-col items-start gap-0.5">
          <div className="inline-flex items-center gap-1.5 px-2 py-[2px] bg-[#0d0a08]/78 border border-[#8f7545]/45 text-[9.5px] text-[#cbb893] max-w-[225px]">
            <span className="w-[4px] h-[4px] rotate-45 bg-[#60a5fa] shrink-0" aria-hidden="true" />
            <span className="truncate text-[#93c5fd]">{activeContract.title}</span>
            <span className="font-mono-num text-[#e8dcc4] shrink-0">
              ({activeContract.progress}/{activeContract.targetCount})
            </span>
          </div>
        </div>
      )}

      {/* Active Status Effects Strip (Grabbed, Bleed, Poison, Chill, Burn, Shield, Reviving) */}
      {hasStatusEffects && (
        <div
          className={`${
            compact ? 'pl-[46px] sm:pl-[52px]' : 'pl-[54px] sm:pl-[66px]'
          } mt-0.5 flex flex-wrap gap-1 text-[9px] font-semibold`}
        >
          {actor.isGrabbed && (
            <span className="inline-flex items-center gap-1 px-1.5 py-[1px] bg-[#5c1117]/90 text-[#fecaca] border border-[#ef4444]/75 animate-pulse">
              Agarrado!
            </span>
          )}
          {actor.isRevivingAlly && (
            <span className="px-1.5 py-[1px] bg-[#09291e]/85 text-[#6ee7b7] border border-[#34d399]/55">
              Revivendo aliado...
            </span>
          )}
          {actor.isRolling && (
            <span className="px-1.5 py-[1px] bg-[#0d0a08]/80 text-[#d6cbb8] border border-[#8f7545]/45">
              Rolando
            </span>
          )}
          {actor.bleedTimer > 0 && (
            <span className="inline-flex items-center gap-1 px-1.5 py-[1px] bg-[#4a1015]/85 text-[#fca5a5] border border-[#ef4444]/55">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#ef4444]" />
              Sangr.
            </span>
          )}
          {actor.poisonTimer > 0 && (
            <span className="px-1.5 py-[1px] bg-[#16290c]/85 text-[#a3e635] border border-[#84cc16]/50">
              Veneno
            </span>
          )}
          {actor.chillTimer > 0 && (
            <span className="px-1.5 py-[1px] bg-[#0c2438]/85 text-[#7dd3fc] border border-[#38bdf8]/50">
              Geada
            </span>
          )}
          {actor.burnTimer > 0 && (
            <span className="px-1.5 py-[1px] bg-[#3b1908]/85 text-[#fdba74] border border-[#f97316]/55">
              Queim.
            </span>
          )}
          {actor.shieldTimer > 0 && (
            <span className="px-1.5 py-[1px] bg-[#2e2409]/85 text-[#fde68a] border border-[#d8b873]/60">
              Escudo
            </span>
          )}
          {actor.warcryTimer > 0 && (
            <span className="px-1.5 py-[1px] bg-[#362407]/90 text-[#fde68a] border border-[#f59e0b]/70">
              Brado +30% ({Math.ceil(actor.warcryTimer)}s)
            </span>
          )}
          {actor.blacksmithWarcryTimer > 0 && (
            <span className="px-1.5 py-[1px] bg-[#382108]/90 text-[#fed7aa] border border-[#f59e0b]/70">
              Grito +12% ({Math.ceil(actor.blacksmithWarcryTimer)}s)
            </span>
          )}
          {(actor.colossalBuffTimer ?? 0) > 0 && (
            <span className="px-1.5 py-[1px] bg-[#3a1d0b]/94 text-[#fde68a] border border-[#f97316]/80">
              Colossal +38% ATQ · Sem Rol. ({Math.ceil(actor.colossalBuffTimer ?? 0)}s)
            </span>
          )}
          {actor.royalLightAxeActive && (
            <span className="px-1.5 py-[1px] bg-[#2e260c]/94 text-[#fef9c3] border border-[#fde047]/85 animate-pulse">
              Machado de Luz
            </span>
          )}
          {(actor.ritualStaminaTimer ?? 0) > 0 && (
            <span className="px-1.5 py-[1px] bg-[#2c2511]/94 text-[#fef08a] border border-[#d9c98d]/80">
              Ritual +Vigor ({Math.ceil(actor.ritualStaminaTimer ?? 0)}s)
            </span>
          )}
          {(actor.inquisitorProngsTimer ?? 0) > 0 && (
            <span className="px-1.5 py-[1px] bg-[#1f242c]/94 text-[#f1f5f9] border border-[#cbd5e1]/80">
              Castiçal ({Math.ceil(actor.inquisitorProngsTimer ?? 0)}s)
            </span>
          )}
          {(actor.curvedDaggerStanceTimer ?? 0) > 0 && (
            <span className="px-1.5 py-[1px] bg-[#0e2a24]/94 text-[#a7f3d0] border border-[#34d399]/80">
              0 Vigor Atq ({Math.ceil(actor.curvedDaggerStanceTimer ?? 0)}s)
            </span>
          )}
          {(actor.ritualDaggerBloodTimer ?? 0) > 0 && (
            <span className="px-1.5 py-[1px] bg-[#360f13]/94 text-[#fecaca] border border-[#ef4444]/85 animate-pulse">
              Sangue Ritual ({Math.ceil(actor.ritualDaggerBloodTimer ?? 0)}s)
            </span>
          )}
          {(actor.murkyBloodPactTimer ?? 0) > 0 && (
            <span className="px-1.5 py-[1px] bg-[#341016]/94 text-[#fecaca] border border-[#ef4444]/80">
              Pacto +10 HP ({Math.ceil(actor.murkyBloodPactTimer ?? 0)}s)
            </span>
          )}
          {(actor.umbralTimer ?? 0) > 0 && (
            <span className="px-1.5 py-[1px] bg-[#0c233a]/94 text-[#bae6fd] border border-[#38bdf8]/85">
              Umbral ({Math.ceil(actor.umbralTimer ?? 0)}s)
            </span>
          )}
          {(actor.serpentSummonTimer ?? 0) > 0 && (
            <span className="px-1.5 py-[1px] bg-[#1a2c12]/94 text-[#d9f99d] border border-[#84cc16]/80">
              Serpente ({Math.ceil(actor.serpentSummonTimer ?? 0)}s)
            </span>
          )}
          {actor.ironAegisCharging && (
            <span className="px-1.5 py-[1px] bg-[#1e2530]/92 text-[#f1f5f9] border border-[#cbd5e1]/80 animate-pulse">
              Focando Égide...
            </span>
          )}
          {actor.ironAegisTimer > 0 && (
            <span className="px-1.5 py-[1px] bg-[#1b232e]/92 text-[#e2e8f0] border border-[#94a3b8]/75">
              Égide -32% ({Math.ceil(actor.ironAegisTimer)}s)
            </span>
          )}
          {actor.blackFlamesTimer > 0 && (
            <span className="px-1.5 py-[1px] bg-[#141418]/94 text-[#e4e4e7] border border-[#a1a1aa]/75">
              Chamas Negras ({Math.ceil(actor.blackFlamesTimer)}s)
            </span>
          )}
          {actor.royalParryTimer > 0 && (
            <span className="px-1.5 py-[1px] bg-[#2a2314]/94 text-[#fef3c7] border border-[#e2c77d]/85 animate-pulse">
              Aparar ({actor.royalParryTimer.toFixed(1)}s)
            </span>
          )}
          {actor.scimitarWhirlActive && (
            <span className="px-1.5 py-[1px] bg-[#19212c]/94 text-[#f1f5f9] border border-[#cbd5e1]/80 animate-pulse">
              Torvelinho ({actor.scimitarWhirlTimer.toFixed(1)}s)
            </span>
          )}
          {actor.arcaneVowCharging && (
            <span className="px-1.5 py-[1px] bg-[#0e2033]/94 text-[#bae6fd] border border-[#7dd3fc]/80 animate-pulse">
              Voto Arcano...
            </span>
          )}
          {actor.arcaneVowTimer > 0 && (
            <span className="px-1.5 py-[1px] bg-[#0c1d2e]/94 text-[#7dd3fc] border border-[#38bdf8]/75">
              Neg. Mágica -48% ({Math.ceil(actor.arcaneVowTimer)}s)
            </span>
          )}
          {actor.defensiveFlowTimer > 0 && (
            <span className="px-1.5 py-[1px] bg-[#0d1f30]/94 text-[#bae6fd] border border-[#7dd3fc]/75">
              Fluxo -28% ({Math.ceil(actor.defensiveFlowTimer)}s)
            </span>
          )}
          {actor.defensiveStanceTimer > 0 && (
            <span className="px-1.5 py-[1px] bg-[#1b2430]/90 text-[#e2e8f0] border border-[#cbd5e1]/65">
              Postura +Strafe ({Math.ceil(actor.defensiveStanceTimer)}s)
            </span>
          )}
          {actor.harpoonPoiseTimer > 0 && (
            <span className="px-1.5 py-[1px] bg-[#2a2416]/94 text-[#fef3c7] border border-[#e6c477]/80">
              Inabalável ({Math.ceil(actor.harpoonPoiseTimer)}s)
            </span>
          )}
          {actor.katanaStanceActive && (
            <span className="px-1.5 py-[1px] bg-[#18212d]/94 text-[#f1f5f9] border border-[#94a3b8]/80">
              Postura 40% ({Math.ceil(actor.katanaStanceTimer)}s)
            </span>
          )}
          {actor.electricImbueTimer > 0 && (
            <span className="px-1.5 py-[1px] bg-[#0b1f33]/94 text-[#bae6fd] border border-[#38bdf8]/80">
              Raio ({Math.ceil(actor.electricImbueTimer)}s)
            </span>
          )}
          {actor.goldenPrayerCharging && (
            <span className="px-1.5 py-[1px] bg-[#2e230a]/94 text-[#fef3c7] border border-[#f5d996]/85 animate-pulse">
              Prece Dourada...
            </span>
          )}
          {actor.goldenPrayerTimer > 0 && (
            <span className="px-1.5 py-[1px] bg-[#2b2009]/94 text-[#fde68a] border border-[#facc15]/80">
              Prece +Stamina ({Math.ceil(actor.goldenPrayerTimer)}s)
            </span>
          )}
          {actor.woodenSpearAiming && (
            <span className="px-1.5 py-[1px] bg-[#36230a]/92 text-[#fde68a] border border-[#f59e0b]/80 animate-pulse">
              Mirando Lança [Q/Atk]
            </span>
          )}
          {actor.woodenSpearMissing && (
            <span className="px-1.5 py-[1px] bg-[#2a1d0c]/90 text-[#fcd34d] border border-[#d97706]/70">
              Lança Fora (Ande até ela)
            </span>
          )}
          {actor.handAxeMissing && (
            <span className="px-1.5 py-[1px] bg-[#1e242c]/90 text-[#e2e8f0] border border-[#94a3b8]/70">
              Machado Fora (Ande até ele)
            </span>
          )}
          {actor.rustyBladeEmbedded && (
            <span className="px-1.5 py-[1px] bg-[#381014]/90 text-[#fda4af] border border-[#dc2626]/65">
              Espada Cravada
            </span>
          )}
          {actor.rustyBladeDroppedOnGround && (
            <span className="px-1.5 py-[1px] bg-[#2e2008]/92 text-[#fde68a] border border-[#f59e0b]/75 animate-pulse">
              Espada no Chão [F]
            </span>
          )}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// Bottom-Center Ornate Quick-Item Bar (Slots 1–4)
// ============================================================================

const QUICK_SLOTS: {
  id: ConsumableType;
  keyNum: string;
  label: string;
  accentGlow: string;
}[] = [
  { id: 'hp_potion', keyNum: '1', label: 'Poção de Vida', accentGlow: 'rgba(220, 56, 68, 0.35)' },
  { id: 'mp_potion', keyNum: '2', label: 'Poção de Mana', accentGlow: 'rgba(56, 136, 232, 0.35)' },
  { id: 'antidote', keyNum: '3', label: 'Antídoto', accentGlow: 'rgba(64, 196, 112, 0.35)' },
  { id: 'arcane_bomb', keyNum: '4', label: 'Bomba Arcana', accentGlow: 'rgba(168, 85, 247, 0.35)' },
];

/** Smooth symmetrical gold filigree finial ornament for the outer sides of the quick-item bar */
const QuickBarFiligree: React.FC<{ side: 'left' | 'right' }> = ({ side }) => (
  <svg
    viewBox="0 0 26 52"
    className={`w-[18px] h-[38px] sm:w-[22px] sm:h-[46px] shrink-0 text-[#c8a86b] pointer-events-none ${
      side === 'right' ? '-scale-x-100' : ''
    }`}
    style={{ filter: 'drop-shadow(0 2px 5px rgba(0,0,0,0.75))' }}
    aria-hidden="true"
  >
    {/* Connecting stem into bar border */}
    <line x1="25" y1="26" x2="10" y2="26" stroke="#c8a86b" strokeWidth="1.2" />
    {/* Outer scrolled curls */}
    <path
      d="M24 14 C18 14, 15 19, 11 23 C8 25.5, 5 26, 2.5 26 C5 26, 8 26.5, 11 29 C15 33, 18 38, 24 38"
      fill="rgba(13, 10, 8, 0.82)"
      stroke="#c8a86b"
      strokeWidth="1.25"
      strokeLinejoin="round"
    />
    <path
      d="M24 18.5 C19.5 18.5, 17 22, 13.5 25 C17 28, 19.5 33.5, 24 33.5"
      fill="none"
      stroke="#8f7545"
      strokeWidth="1"
    />
    {/* Delicate tip curls */}
    <path d="M23 11 C19.5 10.5, 17.5 12.5, 18 14.5" fill="none" stroke="#c8a86b" strokeWidth="1" strokeLinecap="round" />
    <path d="M23 41 C19.5 41.5, 17.5 39.5, 18 37.5" fill="none" stroke="#c8a86b" strokeWidth="1" strokeLinecap="round" />
    {/* Central gold diamond */}
    <polygon points="10.5,22 14.5,26 10.5,30 6.5,26" fill="#0d0a08" stroke="#f1d99e" strokeWidth="1.15" />
    <polygon points="10.5,24.2 12.3,26 10.5,27.8 8.7,26" fill="#e6cb8e" />
  </svg>
);

interface QuickConsumablesBarProps {
  consumables: ConsumableCounts;
  onUseConsumable: (type: ConsumableType) => void;
}

export const QuickConsumablesBar: React.FC<QuickConsumablesBarProps> = ({
  consumables,
  onUseConsumable,
}) => {
  const [flashingSlot, setFlashingSlot] = useState<Record<ConsumableType, boolean>>({
    hp_potion: false,
    mp_potion: false,
    antidote: false,
    arcane_bomb: false,
  });

  const prevCountsRef = useRef<ConsumableCounts>({ ...consumables });
  const timersRef = useRef<Partial<Record<ConsumableType, number>>>({});

  const triggerFlash = (slotId: ConsumableType) => {
    setFlashingSlot((prev) => ({ ...prev, [slotId]: true }));
    if (timersRef.current[slotId] !== undefined) {
      window.clearTimeout(timersRef.current[slotId]);
    }
    timersRef.current[slotId] = window.setTimeout(() => {
      setFlashingSlot((prev) => ({ ...prev, [slotId]: false }));
    }, 280);
  };

  // Automatically catch keyboard [1]–[4] usage whenever consumable quantity decrements
  useEffect(() => {
    const prev = prevCountsRef.current;
    for (const slot of QUICK_SLOTS) {
      if (consumables[slot.id] < prev[slot.id]) {
        triggerFlash(slot.id);
      }
    }
    prevCountsRef.current = { ...consumables };
  }, [consumables]);

  useEffect(() => {
    return () => {
      for (const timer of Object.values(timersRef.current)) {
        if (timer !== undefined) window.clearTimeout(timer);
      }
    };
  }, []);

  const handleUse = (slotId: ConsumableType, count: number) => {
    if (count <= 0) return;
    triggerFlash(slotId);
    onUseConsumable(slotId);
  };

  return (
    <div className="flex items-center select-none" role="toolbar" aria-label="Itens rápidos">
      <QuickBarFiligree side="left" />

      {/* Main Dark Translucent Frame */}
      <div className="relative flex items-center gap-1.5 sm:gap-2 px-2 sm:px-2.5 py-1.5 sm:py-2 bg-[#0d0a08]/86 backdrop-blur-[4px] border border-[#c8a86b]/80 shadow-[0_6px_22px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(241,217,158,0.12)]">
        {/* Inner delicate hairline */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[2px] border border-[#8f7545]/35"
        />
        {/* 4 Corner Ornamental Diamonds */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-[3px] -left-[3px] w-[5px] h-[5px] rotate-45 bg-[#e6cb8e] border border-[#4c3818]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-[3px] -right-[3px] w-[5px] h-[5px] rotate-45 bg-[#e6cb8e] border border-[#4c3818]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[3px] -left-[3px] w-[5px] h-[5px] rotate-45 bg-[#c8a86b] border border-[#4c3818]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[3px] -right-[3px] w-[5px] h-[5px] rotate-45 bg-[#c8a86b] border border-[#4c3818]"
        />

        {QUICK_SLOTS.map((slot) => {
          const count = consumables[slot.id];
          const isEmpty = count <= 0;
          const isFlashing = flashingSlot[slot.id];

          return (
            <button
              key={slot.id}
              type="button"
              onClick={() => handleUse(slot.id, count)}
              disabled={isEmpty}
              title={`${slot.label} [${slot.keyNum}] (${count})`}
              aria-label={`${slot.label}, atalho ${slot.keyNum}, quantidade ${count}`}
              className={`group relative w-11 h-11 sm:w-[54px] sm:h-[54px] flex items-center justify-center transition-all duration-150 ${
                isEmpty
                  ? 'bg-[#110d0a]/75 border border-[#6e5a38]/40 cursor-not-allowed'
                  : isFlashing
                  ? 'bg-[#21180f]/95 border border-[#f5dfa0] scale-[0.96] shadow-[0_0_16px_rgba(232,201,130,0.6),inset_0_0_12px_rgba(245,223,160,0.3)] cursor-pointer'
                  : 'bg-[#15100c]/92 border border-[#8f7545]/75 hover:border-[#e6cb8e] hover:bg-[#1e1710]/95 active:scale-[0.95] shadow-[inset_0_0_12px_rgba(0,0,0,0.72)] cursor-pointer'
              }`}
            >
              {/* Subtle item aura when available */}
              {!isEmpty && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1 opacity-45 group-hover:opacity-80 transition-opacity"
                  style={{
                    background: `radial-gradient(circle at 50% 55%, ${slot.accentGlow} 0%, transparent 72%)`,
                  }}
                />
              )}

              {/* Golden flash ring pulse on use */}
              {isFlashing && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 border border-[#fff2c2]/85 animate-ping"
                  style={{ animationDuration: '280ms', animationIterationCount: 1 }}
                />
              )}

              {/* Top-Left: Soft Gold Hotkey Number */}
              <span
                className={`absolute top-[2px] left-[4px] z-10 font-display text-[9.5px] sm:text-[10.5px] leading-none ${
                  isEmpty ? 'text-[#7c6a4d]' : 'text-[#d8b873] group-hover:text-[#f5dfa0]'
                }`}
                style={{ textShadow: '0 1px 2px rgba(0,0,0,0.95)' }}
              >
                {slot.keyNum}
              </span>

              {/* Center: Shared Inventory Consumable Vector Artwork */}
              <div
                className={`relative z-0 w-8 h-8 sm:w-10 sm:h-10 transition-transform duration-150 ${
                  isEmpty
                    ? 'opacity-30 grayscale-[65%]'
                    : 'group-hover:scale-105'
                }`}
              >
                <ConsumableArtwork type={slot.id} className="w-full h-full" />
              </div>

              {/* Bottom-Right: Crisp Cream-White Quantity */}
              <span
                className={`absolute bottom-[2px] right-[4px] z-10 font-mono-num text-[10.5px] sm:text-[11.5px] font-semibold leading-none ${
                  isEmpty ? 'text-[#75695b]' : 'text-[#f3ead8]'
                }`}
                style={{ textShadow: '0 1px 3px rgba(0,0,0,0.98)' }}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <QuickBarFiligree side="right" />
    </div>
  );
};

// ============================================================================
// Compact Poison Duration Bar (Above Gold Counter — Active Only for J1)
// ============================================================================

/** Crisp Dark Fantasy vector skull wrapped in toxic fumes and venom droplets (zero pixel art) */
const PoisonSkullIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="poisonSkullBone" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ecfccb" />
        <stop offset="55%" stopColor="#b9d6a0" />
        <stop offset="100%" stopColor="#5d7d47" />
      </linearGradient>
      <linearGradient id="poisonSmokeGrad" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0%" stopColor="#2f6f12" stopOpacity="0.95" />
        <stop offset="55%" stopColor="#74d628" stopOpacity="0.9" />
        <stop offset="100%" stopColor="#d9f99d" stopOpacity="0.7" />
      </linearGradient>
    </defs>

    {/* Swirling toxic fume wisps rising behind and around the skull */}
    <path
      d="M7.5 23.5 C4.2 19.8, 3.8 14.8, 6.2 10.6 C7.4 8.5, 6.2 5.8, 8.6 3.8 C7.8 6.4, 9.2 8.2, 9.8 10.4"
      fill="none"
      stroke="url(#poisonSmokeGrad)"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    <path
      d="M20.2 22.8 C23.6 19.2, 24.4 13.8, 22.1 9.6 C21 7.6, 22.2 5.2, 19.6 3.3 C20.4 5.8, 19.1 7.6, 18.4 9.8"
      fill="none"
      stroke="url(#poisonSmokeGrad)"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M12.2 4.8 C12.6 2.8, 14.5 2.0, 15.8 3.2 C14.6 3.4, 14.2 4.8, 14.8 6.0"
      fill="none"
      stroke="#84e32a"
      strokeWidth="1.5"
      strokeLinecap="round"
      opacity="0.88"
    />

    {/* Stylized Dark Fantasy Skull */}
    <path
      d="M14 6.6 C9.7 6.6, 7.1 9.6, 7.1 13.2 C7.1 15.4, 8.1 17.2, 9.6 18.4 L9.6 20.6 C9.6 21.6, 10.3 22.3, 11.2 22.3 L16.8 22.3 C17.7 22.3, 18.4 21.6, 18.4 20.6 L18.4 18.4 C19.9 17.2, 20.9 15.4, 20.9 13.2 C20.9 9.6, 18.3 6.6, 14 6.6 Z"
      fill="url(#poisonSkullBone)"
      stroke="#1d330c"
      strokeWidth="1.1"
      strokeLinejoin="round"
    />

    {/* Cheekbone contours */}
    <path
      d="M8.6 16.0 Q10.4 16.9 11.6 16.1 M19.4 16.0 Q17.6 16.9 16.4 16.1"
      fill="none"
      stroke="#365314"
      strokeWidth="0.9"
      strokeLinecap="round"
      opacity="0.7"
    />

    {/* Hollow eye sockets with luminous toxic pinpoints */}
    <ellipse cx="11.2" cy="13.5" rx="1.85" ry="2.05" fill="#132208" />
    <ellipse cx="16.8" cy="13.5" rx="1.85" ry="2.05" fill="#132208" />
    <circle cx="11.4" cy="13.6" r="0.65" fill="#a3f73a" />
    <circle cx="16.6" cy="13.6" r="0.65" fill="#a3f73a" />

    {/* Nasal cavity & teeth */}
    <path d="M14 15.5 L13.1 17.3 L14.9 17.3 Z" fill="#132208" />
    <line x1="11.6" y1="19.3" x2="11.6" y2="22.1" stroke="#1f360d" strokeWidth="1" strokeLinecap="round" />
    <line x1="14" y1="19.3" x2="14" y2="22.1" stroke="#1f360d" strokeWidth="1" strokeLinecap="round" />
    <line x1="16.4" y1="19.3" x2="16.4" y2="22.1" stroke="#1f360d" strokeWidth="1" strokeLinecap="round" />

    {/* Falling venom drops */}
    <path d="M22.2 19.6 C22.2 19.6, 23.4 21.6, 23.4 22.4 A1.2 1.2 0 1 1 21 22.4 C21 21.6, 22.2 19.6, 22.2 19.6 Z" fill="#84e32a" />
    <circle cx="5.2" cy="21.5" r="1.05" fill="#74d628" opacity="0.92" />
    <circle cx="20.6" cy="11.2" r="0.85" fill="#d9f99d" opacity="0.9" />
  </svg>
);

interface PoisonStatusBarProps {
  poisonTimer: number;
  alive: boolean;
  isPlaying: boolean;
}

export const PoisonStatusBar: React.FC<PoisonStatusBarProps> = ({
  poisonTimer,
  alive,
  isPlaying,
}) => {
  const isActive = alive && poisonTimer > 0;
  const fillRef = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);

  const stateRef = useRef({
    wasActive: false,
    maxDuration: 0,
    snapshotRemaining: 0,
    snapshotTime: 0,
    displayRatio: 0,
  });

  // Sync incoming poisonTimer snapshot into ref without extra renders
  useEffect(() => {
    const s = stateRef.current;
    const now = performance.now();

    if (!isActive) {
      if (s.wasActive) {
        s.wasActive = false;
        s.snapshotRemaining = 0;
        s.snapshotTime = now;
        s.maxDuration = 0;
      }
      return;
    }

    if (!s.wasActive) {
      // Fresh poison onset: start full and drain smoothly
      s.wasActive = true;
      s.maxDuration = Math.max(0.25, poisonTimer);
      s.snapshotRemaining = poisonTimer;
      s.snapshotTime = now;
      s.displayRatio = 1;
      if (fillRef.current) {
        fillRef.current.style.transform = 'scaleX(1)';
      }
      if (glowRef.current) {
        glowRef.current.style.transform = 'scaleX(1)';
      }
      return;
    }

    // Extend max scale if hit by a stronger poison source while already poisoned
    if (poisonTimer > s.maxDuration) {
      s.maxDuration = poisonTimer;
    }
    s.snapshotRemaining = poisonTimer;
    s.snapshotTime = now;
  }, [isActive, poisonTimer]);

  // Run lightweight rAF scaleX loop ONLY while Player 1 is poisoned and playing
  useEffect(() => {
    if (!isActive || !isPlaying) return;

    stateRef.current.snapshotTime = performance.now();
    let rafId = 0;
    let lastFrame = performance.now();

    const tick = (now: number) => {
      const s = stateRef.current;
      const dt = Math.min(0.1, Math.max(0, (now - lastFrame) / 1000));
      lastFrame = now;

      const elapsed = Math.max(0, (now - s.snapshotTime) / 1000);
      const estRemaining = Math.max(0, s.snapshotRemaining - elapsed);
      const maxDur = Math.max(0.25, s.maxDuration);
      const targetRatio = Math.max(0, Math.min(1, estRemaining / maxDur));

      // Ease smoothly upward when poison is renewed/refreshed; drain tightly in real time
      if (targetRatio > s.displayRatio + 0.015) {
        s.displayRatio += (targetRatio - s.displayRatio) * Math.min(1, dt * 14);
      } else {
        s.displayRatio = targetRatio;
      }

      const transform = `scaleX(${s.displayRatio.toFixed(4)})`;
      if (fillRef.current) {
        fillRef.current.style.transform = transform;
      }
      if (glowRef.current) {
        glowRef.current.style.transform = transform;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isActive, isPlaying]);

  return (
    <div
      role="status"
      aria-label="Envenenado"
      aria-hidden={!isActive}
      className={`pointer-events-none select-none flex items-center justify-center transition-[opacity,transform,height,margin] duration-300 ease-out ${
        isActive
          ? 'opacity-100 translate-y-0 h-[26px] sm:h-[30px] mb-1'
          : 'opacity-0 translate-y-1 h-0 mb-0 overflow-hidden'
      }`}
    >
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Left: Compact Dark Fantasy Square Poison Icon Frame */}
        <div
          className="relative w-[24px] h-[24px] sm:w-[28px] sm:h-[28px] shrink-0 flex items-center justify-center bg-[#0e0d0b]/92 border border-[#c8a86b]/85 shadow-[0_3px_12px_rgba(0,0,0,0.82),inset_0_0_9px_rgba(116,214,40,0.22)]"
        >
          {/* Inner hairline bezel */}
          <span
            aria-hidden="true"
            className="absolute inset-[1.5px] border border-[#8f7545]/35"
          />
          {/* Subtle toxic radial aura inside icon box */}
          <span
            aria-hidden="true"
            className="poison-bar-glow absolute inset-[2px]"
            style={{
              background:
                'radial-gradient(circle at 50% 52%, rgba(132, 227, 42, 0.32) 0%, rgba(47, 111, 18, 0.12) 60%, transparent 100%)',
            }}
          />
          <PoisonSkullIcon className="relative z-10 w-[19px] h-[19px] sm:w-[22px] sm:h-[22px]" />
        </div>

        {/* Right: Sleek Thin Framed Poison Duration Bar + Diamond End Ornament */}
        <div className="relative flex items-center">
          {/* Left vertical aged-gold serif tick */}
          <span
            aria-hidden="true"
            className="w-[2px] h-[13px] sm:h-[14px] bg-gradient-to-b from-[#e6cb8e] via-[#9e8048] to-[#5d4723] shrink-0"
          />

          {/* Main trough */}
          <div className="relative w-[150px] sm:w-[196px] h-[10px] sm:h-[11px] bg-[#0b0e08]/92 border-y border-[#c8a86b]/85 shadow-[0_3px_12px_rgba(0,0,0,0.8),inset_0_1px_3px_rgba(0,0,0,0.92)] overflow-hidden">
            {/* Subtle dark horizontal recess */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-white/[0.04]"
            />

            {/* Pulsing outer toxic luminance layer */}
            <div
              ref={glowRef}
              aria-hidden="true"
              className="poison-bar-glow absolute inset-y-0 left-0 w-full origin-left"
              style={{
                transform: 'scaleX(0)',
                background:
                  'linear-gradient(90deg, rgba(64,140,22,0.5) 0%, rgba(132,227,42,0.75) 100%)',
                boxShadow: '0 0 10px rgba(132, 227, 42, 0.55)',
              }}
            />

            {/* Crisp GPU-scaled fill */}
            <div
              ref={fillRef}
              className="absolute inset-y-[1px] left-0 w-full origin-left"
              style={{
                transform: 'scaleX(0)',
                background:
                  'linear-gradient(90deg, #1f3f0c 0%, #3d7d14 48%, #6ac920 82%, #a3f03c 100%)',
              }}
            >
              {/* Top specular highlight */}
              <div
                aria-hidden="true"
                className="w-full h-[2px] bg-gradient-to-r from-[#bef264]/20 via-[#d9f99d]/45 to-[#f7fee7]/70"
              />
            </div>
          </div>

          {/* Right vertical aged-gold serif tick */}
          <span
            aria-hidden="true"
            className="w-[2px] h-[13px] sm:h-[14px] bg-gradient-to-b from-[#e6cb8e] via-[#9e8048] to-[#5d4723] shrink-0"
          />

          {/* Right tip faceted gold diamond / toxic green gem */}
          <svg
            viewBox="0 0 24 24"
            className="-ml-[5px] w-[14px] h-[14px] sm:w-[16px] sm:h-[16px] shrink-0"
            style={{ filter: 'drop-shadow(0 0 4px rgba(132, 227, 42, 0.72))' }}
            aria-hidden="true"
          >
            <polygon
              points="12,1 23,12 12,23 1,12"
              fill="#140f0b"
              stroke="#d8ba7c"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <polygon points="12,3.6 20.4,12 12,20.4 3.6,12" fill="#5cb81e" />
            <polygon points="12,12 20.4,12 12,20.4 3.6,12" fill="#1d4a0e" opacity="0.62" />
            <polygon points="12,3.6 17.5,9.5 12,12 6.5,9.5" fill="#c6f772" opacity="0.78" />
            <polygon points="12,5.8 14.2,9.2 12,10.5 9.8,9.2" fill="#f7fee7" opacity="0.85" />
          </svg>
        </div>
      </div>
    </div>
  );
};

