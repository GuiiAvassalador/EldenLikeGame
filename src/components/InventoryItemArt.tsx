import React from 'react';
import {
  ConsumableType,
  CosmeticItem,
  CosmeticSlot,
  ElementType,
  HeroClassId,
  Rarity,
  RingEffectType,
  RingItem,
  WeaponItem,
  WeaponSkillIconKind,
} from '../game/types';

const ELEMENT_GLOW: Record<ElementType, string> = {
  physical: '#d6cbb5',
  arcane: '#4ea8ff',
  shadow: '#b07cff',
  light: '#f7d978',
  fire: '#ff7b3b',
  poison: '#7dd43c',
  ice: '#7be3ff',
  water: '#38bdf8',
  lightning: '#fde047',
  earth: '#c48a47',
  darkness: '#d4d4d8',
};

const RING_GEM_COLOR: Record<RingEffectType, string> = {
  mana_regen: '#38bdf8',
  move_speed: '#4ade80',
  lifesteal: '#ef4444',
  damage_reduction: '#cbd5e1',
  crit_chance: '#f59e0b',
  max_hp: '#f43f5e',
};

export const RARITY_FRAME_GLOW: Record<Rarity, { border: string; glow: string; label: string }> = {
  common: {
    border: 'rgba(196, 186, 166, 0.44)',
    glow: 'radial-gradient(circle at 50% 55%, rgba(168, 158, 140, 0.12) 0%, rgba(15, 12, 10, 0) 72%)',
    label: '#d4ccbe',
  },
  uncommon: {
    border: 'rgba(92, 196, 118, 0.62)',
    glow: 'radial-gradient(circle at 50% 55%, rgba(56, 168, 92, 0.22) 0%, rgba(15, 12, 10, 0) 72%)',
    label: '#6ee7a0',
  },
  rare: {
    border: 'rgba(84, 174, 245, 0.72)',
    glow: 'radial-gradient(circle at 50% 55%, rgba(56, 148, 240, 0.28) 0%, rgba(15, 12, 10, 0) 74%)',
    label: '#7cc7ff',
  },
  epic: {
    border: 'rgba(182, 114, 245, 0.76)',
    glow: 'radial-gradient(circle at 50% 55%, rgba(162, 78, 240, 0.30) 0%, rgba(15, 12, 10, 0) 74%)',
    label: '#cf9aff',
  },
  legendary: {
    border: 'rgba(232, 182, 82, 0.88)',
    glow: 'radial-gradient(circle at 50% 55%, rgba(224, 162, 54, 0.32) 0%, rgba(15, 12, 10, 0) 74%)',
    label: '#f3cb72',
  },
};

interface OrnamentalSlotProps {
  variant?: 'bag' | 'equipped' | 'skill';
  rarity?: Rarity;
  selected?: boolean;
  dimmed?: boolean;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  ariaLabel?: string;
  children?: React.ReactNode;
}

/**
 * Dark Fantasy ornamental slot with crisp hairline border and 4 corner diamond rivets.
 */
export const OrnamentalSlot: React.FC<OrnamentalSlotProps> = ({
  variant = 'bag',
  rarity,
  selected = false,
  dimmed = false,
  className = '',
  onClick,
  onMouseEnter,
  onMouseLeave,
  ariaLabel,
  children,
}) => {
  const isGold = variant === 'equipped' || selected;
  const rarityStyle = rarity ? RARITY_FRAME_GLOW[rarity] : null;
  const borderColor = selected
    ? '#ebd093'
    : variant === 'equipped'
    ? 'rgba(200, 168, 107, 0.82)'
    : variant === 'skill'
    ? 'rgba(190, 178, 156, 0.42)'
    : rarityStyle && rarity !== 'common'
    ? rarityStyle.border
    : 'rgba(196, 186, 166, 0.42)';

  const diamondColor = selected
    ? '#f7e5b7'
    : isGold
    ? '#d9ba7c'
    : variant === 'skill'
    ? 'rgba(200, 188, 164, 0.6)'
    : 'rgba(218, 208, 188, 0.78)';

  const bgFill =
    variant === 'equipped'
      ? 'linear-gradient(180deg, rgba(28, 22, 16, 0.86) 0%, rgba(16, 12, 9, 0.92) 100%)'
      : variant === 'skill'
      ? 'linear-gradient(180deg, rgba(24, 21, 18, 0.78) 0%, rgba(14, 11, 9, 0.88) 100%)'
      : 'linear-gradient(180deg, rgba(26, 22, 19, 0.72) 0%, rgba(16, 13, 11, 0.84) 100%)';

  const cornerSize = variant === 'skill' ? 'w-[4px] h-[4px]' : 'w-[5px] h-[5px]';

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      aria-label={ariaLabel}
      className={`group relative flex items-center justify-center transition-all duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#e8c982] ${
        onClick ? 'cursor-pointer' : 'cursor-default'
      } ${dimmed ? 'opacity-60' : 'opacity-100'} ${className}`}
      style={{
        background: bgFill,
        border: `1px solid ${borderColor}`,
        boxShadow: selected
          ? 'inset 0 0 18px rgba(218, 178, 96, 0.24), 0 0 12px rgba(200, 168, 107, 0.25)'
          : variant === 'equipped'
          ? 'inset 0 0 16px rgba(176, 132, 64, 0.14)'
          : 'inset 0 0 12px rgba(0, 0, 0, 0.45)',
      }}
    >
      {/* Subtle rarity ambient glow inside slot */}
      {rarityStyle && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[1px]"
          style={{ background: rarityStyle.glow }}
        />
      )}

      {/* Subtle hover gleam */}
      {onClick && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-150"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(232, 206, 148, 0.13) 0%, rgba(232, 206, 148, 0) 75%)',
          }}
        />
      )}

      {/* 4 corner diamond rivets matching the Dark Fantasy reference */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-[3px] -left-[3px] ${cornerSize} rotate-45`}
        style={{ backgroundColor: diamondColor }}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-[3px] -right-[3px] ${cornerSize} rotate-45`}
        style={{ backgroundColor: diamondColor }}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-[3px] -left-[3px] ${cornerSize} rotate-45`}
        style={{ backgroundColor: diamondColor }}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-[3px] -right-[3px] ${cornerSize} rotate-45`}
        style={{ backgroundColor: diamondColor }}
      />

      <div className="relative z-10 w-full h-full flex items-center justify-center p-1.5">{children}</div>
    </button>
  );
};

export const WeaponArtwork: React.FC<{ weapon: WeaponItem; className?: string }> = ({
  weapon,
  className = 'w-full h-full',
}) => {
  const glow = ELEMENT_GLOW[weapon.element] ?? '#d6cbb5';
  const uid = weapon.id.replace(/[^a-zA-Z0-9]/g, '');

  // ── 5 Common (Gray) Staffs — faithful Dark Fantasy vector silhouettes ────
  if (weapon.id === 'wp_staff_rustic') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`sr_${uid}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#2c1c14" />
            <stop offset="55%" stopColor="#523728" />
            <stop offset="100%" stopColor="#6c4b39" />
          </linearGradient>
        </defs>
        <line x1="9" y1="56" x2="50" y2="15" stroke={`url(#sr_${uid})`} strokeWidth="3.6" strokeLinecap="round" />
        <line x1="10" y1="55" x2="49" y2="16" stroke="#805e4a" strokeWidth="1" strokeLinecap="round" opacity="0.55" />
        <line x1="42" y1="20" x2="46" y2="24" stroke="#22150e" strokeWidth="1.6" />
        <line x1="44.5" y1="17.5" x2="48.5" y2="21.5" stroke="#22150e" strokeWidth="1.6" />
        <circle cx="54" cy="11" r="6" fill="#38bdf8" opacity="0.24" />
        <polygon points="49,13 57,7 53,16" fill="#5eead4" stroke="#0c4a6e" strokeWidth="0.95" />
        <polygon points="51,12 56,8 53,13.5" fill="#e0f2fe" opacity="0.85" />
      </svg>
    );
  }
  if (weapon.id === 'wp_staff_ancient') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <path
          d="M9 57 L24 41 Q32 34 38 26 Q45 18 52 11 Q57 8 56 14"
          fill="none"
          stroke="#4b4942"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M27 38 L31 34 M32 33 L36 29 M37 28 L41 24"
          stroke="#262520"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="53" cy="15" r="5.5" fill="#2dd4bf" opacity="0.25" />
        <polygon points="54,12 50,18 54.5,16.5" fill="#2dd4bf" stroke="#115e59" strokeWidth="0.9" />
      </svg>
    );
  }
  if (weapon.id === 'wp_staff_battle') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <line x1="9" y1="56" x2="48" y2="17" stroke="#2e333c" strokeWidth="4.2" strokeLinecap="round" />
        <path
          d="M14 51 Q18 46 21 44 Q25 40 28 37 Q32 33 36 29 Q40 25 44 21"
          fill="none"
          stroke="#646d7a"
          strokeWidth="1.4"
          strokeDasharray="3 2"
        />
        {/* Pointed collar guard */}
        <polygon points="33,24 38,29 41,26 39,34 34,30" fill="#474f5c" stroke="#17191f" strokeWidth="0.9" />
        {/* Indigo spearhead crystal */}
        <circle cx="53" cy="11" r="6.5" fill="#6366f1" opacity="0.26" />
        <polygon points="46,16 58,6 50,20" fill="#818cf8" stroke="#312e81" strokeWidth="0.95" />
        <line x1="48" y1="16" x2="56" y2="8" stroke="#e0e7ff" strokeWidth="1.1" />
      </svg>
    );
  }
  if (weapon.id === 'wp_staff_apprentice') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <path
          d="M9 56 Q22 44 33 34 Q42 25 50 15"
          fill="none"
          stroke="#504b45"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {/* Natural branch knots & thorns */}
        <path d="M21 44 L23 40 M31 35 L29 31 M39 27 L43 26 M45 21 L43 17" stroke="#302c28" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="53" cy="12" r="6.2" fill="#a855f7" opacity="0.28" />
        <polygon points="49,14 52,8 57,10 55,16 50,17" fill="#c084fc" stroke="#581c87" strokeWidth="0.95" />
        <polygon points="51,12 54,10 54,14" fill="#f3e8ff" opacity="0.8" />
      </svg>
    );
  }
  if (weapon.id === 'wp_skeletal_staff') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <path
          d="M11 56 Q22 47 26 42 Q32 31 44 17"
          fill="none"
          stroke="#9c988c"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M41 19 Q38 11 41 6 M44 17 Q45 9 49 6 M46 18 Q50 12 53 10 M46 21 Q51 17 55 17"
          fill="none"
          stroke="#c9c4b6"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <ellipse cx="45" cy="18" rx="4.2" ry="3.2" fill="#b4b0a2" stroke="#57534e" strokeWidth="1" transform="rotate(-32 45 18)" />
        <circle cx="48" cy="12" r="2.6" fill="#fde047" opacity="0.35" />
      </svg>
    );
  }
  if (weapon.id === 'wp_priest_staff') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <line x1="16" y1="56" x2="39" y2="23" stroke="#7c6d4e" strokeWidth="3.6" strokeLinecap="round" />
        <path d="M29 36 Q33 34 31 29 Q28 31 27 36" fill="none" stroke="#9e8a5c" strokeWidth="1.9" strokeLinecap="round" />
        <path d="M26 23 L48 25" stroke="#a69364" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M37 22 C35 13 38 7 44 7 C49 7 50 14 46 22 Z" fill="#b9a369" stroke="#5c4d2e" strokeWidth="1.3" />
        <ellipse cx="43" cy="10" rx="4.2" ry="1.8" fill="#efe2b3" opacity="0.6" />
        <circle cx="43" cy="14" r="5" fill="#fde047" opacity="0.22" />
      </svg>
    );
  }
  if (weapon.id === 'wp_black_staff') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <line x1="10" y1="56" x2="47" y2="17" stroke="#2c2a30" strokeWidth="3.3" strokeLinecap="round" />
        <path d="M18 48 L22 44 M25 40 L29 36 M32 33 L36 29" stroke="#52525b" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M39 21 L44 25 L41 28 L37 24 Z" fill="#3f3f46" stroke="#18181b" strokeWidth="0.9" />
        <path d="M44 20 L52 9 L56 12 L48 23 Z" fill="#18181b" stroke="#6b21a8" strokeWidth="1" />
        <circle cx="52" cy="11" r="2.2" fill="#a855f7" opacity="0.55" />
      </svg>
    );
  }
  if (weapon.id === 'wp_crystal_staff') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <line x1="10" y1="56" x2="43" y2="23" stroke="#273274" strokeWidth="3.3" strokeLinecap="round" />
        <polygon points="36,24 44,18 48,22 42,29 36,28" fill="#4f67c4" stroke="#1e2959" strokeWidth="1" />
        <path d="M42 15 Q54 4 57 17" fill="none" stroke="#3b52b5" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M42 15 Q49 18 57 17" fill="none" stroke="#60a5fa" strokeWidth="1.3" strokeLinecap="round" opacity="0.7" />
        <circle cx="49" cy="14" r="6" fill="#38bdf8" opacity="0.28" />
        <polygon points="49,10 52,14 49,18 46,14" fill="#bae6fd" stroke="#0284c7" strokeWidth="0.9" />
      </svg>
    );
  }
  if (weapon.id === 'wp_forked_staff') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <line x1="12" y1="56" x2="42" y2="24" stroke="#634b3c" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M37 28 L43 13 Q44 9 48 11 M39 29 L53 20 Q56 19 54 24" fill="none" stroke="#7c5d48" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="47" cy="10" r="3.4" fill="#881337" stroke="#3f0c18" strokeWidth="1" />
        <circle cx="55" cy="21" r="3.4" fill="#881337" stroke="#3f0c18" strokeWidth="1" />
        <circle cx="46" cy="9" r="1.2" fill="#fca5a5" opacity="0.65" />
        <circle cx="54" cy="20" r="1.2" fill="#fca5a5" opacity="0.65" />
      </svg>
    );
  }
  if (weapon.id === 'wp_staff_improvised') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <path
          d="M15 56 Q24 44 30 35 Q36 27 46 13"
          fill="none"
          stroke="#c9c5bc"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M27 38 Q24 27 28 18 M32 32 Q42 26 52 20 M38 25 Q47 26 54 24 M40 21 Q38 14 41 9 M23 44 L18 39"
          fill="none"
          stroke="#dcd9d0"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path
          d="M15 56 Q24 44 30 35 Q36 27 46 13"
          fill="none"
          stroke="#757168"
          strokeWidth="0.9"
          strokeLinecap="round"
          opacity="0.7"
        />
      </svg>
    );
  }

  // Staff / Magic Wand
  if (weapon.kind === 'magic') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <radialGradient id={`orb_${uid}`} cx="45%" cy="40%" r="55%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor={glow} />
            <stop offset="100%" stopColor="#1e1b2e" />
          </radialGradient>
        </defs>
        <line x1="14" y1="52" x2="45" y2="21" stroke="#5b3d24" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="15" y1="51" x2="44" y2="22" stroke="#8b6440" strokeWidth="1.5" strokeLinecap="round" />
        <path
          d="M40 16 C43 10, 52 10, 52 19 C52 24, 46 27, 42 24"
          fill="none"
          stroke="#c8a86b"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="46" cy="18" r="7.5" fill={glow} opacity="0.24" />
        <circle cx="46" cy="18" r="5" fill={`url(#orb_${uid})`} stroke="#e8dcc4" strokeWidth="0.9" />
        <circle cx="14" cy="52" r="2.6" fill="#c8a86b" />
      </svg>
    );
  }

  // ── 5 Common (Gray) Daggers — faithful Dark Fantasy vector silhouettes ────
  if (weapon.id === 'wp_old_iron_dagger') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`oid_${uid}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#35322e" />
            <stop offset="52%" stopColor="#726d65" />
            <stop offset="100%" stopColor="#9c968b" />
          </linearGradient>
        </defs>
        {/* Curved aged dark-iron blade with fuller */}
        <path
          d="M41 23 Q27 31 18 41 Q12 48 11 58 Q19 52 26 44 Q34 35 45 27 Z"
          fill={`url(#oid_${uid})`}
          stroke="#1c1a17"
          strokeWidth="1.05"
        />
        <path d="M39 26 Q28 34 20 43" fill="none" stroke="#2c2823" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
        <path d="M40 24 Q26 32 17 42 Q13 47 12 55" fill="none" stroke="#c7c1b4" strokeWidth="1.0" opacity="0.65" />
        {/* Small flared bolster (no long crossguard) */}
        <polygon points="39,20 47,28 43,30 37,24" fill="#46423d" stroke="#181614" strokeWidth="0.95" />
        {/* Short tapered dark grip flaring slightly at pommel */}
        <path
          d="M44 22 L54 11 Q57 9 58 13 L56 16 L46 25 Z"
          fill="#33302c"
          stroke="#161412"
          strokeWidth="0.95"
        />
        <line x1="46" y1="22" x2="53" y2="15" stroke="#59544d" strokeWidth="1.3" strokeDasharray="1.8 1.8" />
      </svg>
    );
  }

  if (weapon.id === 'wp_ivory_dagger') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`ivd_${uid}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#7c6347" />
            <stop offset="50%" stopColor="#d4be98" />
            <stop offset="100%" stopColor="#efe2c4" />
          </linearGradient>
        </defs>
        {/* Strongly curved aged ivory sickle-hook blade */}
        <path
          d="M31 35 Q25 46 21 51 Q15 56 9 51 Q5 47 7 38 Q9 46 13 48 Q18 49 21 44 Q24 38 28 33 Z"
          fill={`url(#ivd_${uid})`}
          stroke="#3b2b1a"
          strokeWidth="1.0"
        />
        <path d="M27 36 Q22 45 18 49 Q13 52 9 48" fill="none" stroke="#f8efe0" strokeWidth="1.05" opacity="0.75" />
        {/* Carved ivory ferrule collar */}
        <polygon points="27,31 35,38 38,34 30,28" fill="#bfa67e" stroke="#453320" strokeWidth="0.95" />
        {/* Long spiraled / braided bone handle */}
        <path
          d="M34 32 Q42 25 49 17"
          fill="none"
          stroke="#8d7251"
          strokeWidth="4.4"
          strokeLinecap="round"
        />
        <path
          d="M35 31 L39 27 M38 28 L42 24 M41 25 L45 21 M44 22 L48 18"
          stroke="#ebdcb9"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeDasharray="1.6 2.2"
        />
        {/* Slightly curved ivory pommel cap */}
        <path
          d="M47 16 L55 8 Q58 6 58 10 L51 19 Z"
          fill="#ccb48c"
          stroke="#453320"
          strokeWidth="0.95"
        />
      </svg>
    );
  }

  if (weapon.id === 'wp_gentleman_dagger') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`gnd_${uid}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#3f434a" />
            <stop offset="50%" stopColor="#858c96" />
            <stop offset="100%" stopColor="#d1d6de" />
          </linearGradient>
        </defs>
        {/* Clean symmetrical straight polished dark-steel blade */}
        <polygon
          points="9,55 34,26 38,30 12,56"
          fill={`url(#gnd_${uid})`}
          stroke="#1c1f24"
          strokeWidth="0.95"
        />
        <line x1="12" y1="53" x2="35" y2="29" stroke="#e5e9f0" strokeWidth="1.05" opacity="0.72" />
        {/* Slim straight crossguard with slightly rounded end caps */}
        <line x1="30" y1="21" x2="43" y2="34" stroke="#454a52" strokeWidth="2.9" strokeLinecap="round" />
        <circle cx="30" cy="21" r="1.8" fill="#6b7280" />
        <circle cx="43" cy="34" r="1.8" fill="#6b7280" />
        <circle cx="36.5" cy="27.5" r="2.1" fill="#525864" />
        {/* Smooth dark tapered grip & simple metallic pommel */}
        <path d="M38 26 L51 13" stroke="#2c292b" strokeWidth="4.4" strokeLinecap="round" />
        <path d="M39 25 L50 14" stroke="#575156" strokeWidth="1.2" opacity="0.6" />
        <polygon points="49,10 54,15 57,10 54,7" fill="#5b616b" stroke="#1e2126" strokeWidth="0.9" />
      </svg>
    );
  }

  if (weapon.id === 'wp_butcher_knife') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`btk_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6c717a" />
            <stop offset="52%" stopColor="#3c4047" />
            <stop offset="100%" stopColor="#1e2024" />
          </linearGradient>
        </defs>
        {/* Heavy broad thick downward-curved matte dark-steel blade */}
        <path
          d="M36 22 Q24 30 14 40 Q8 47 8 55 Q17 53 26 45 Q35 37 42 29 Z"
          fill={`url(#btk_${uid})`}
          stroke="#121417"
          strokeWidth="1.05"
        />
        <path d="M39 28 Q30 37 22 44 Q15 50 10 53" fill="none" stroke="#9ea6b2" strokeWidth="1.35" opacity="0.8" />
        {/* Thin S-curved metallic guard */}
        <path
          d="M33 17 Q38 19 40 25 Q42 30 46 32"
          fill="none"
          stroke="#6b7280"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Broad dark wood grip with 2 metallic rivets */}
        <path
          d="M39 23 L51 11 Q54 9 56 12 L55 15 L43 27 Z"
          fill="#4a3425"
          stroke="#1f140d"
          strokeWidth="1.0"
        />
        <circle cx="45.5" cy="19.5" r="1.45" fill="#cbd5e1" stroke="#1f2937" strokeWidth="0.5" />
        <circle cx="51.2" cy="13.8" r="1.45" fill="#cbd5e1" stroke="#1f2937" strokeWidth="0.5" />
      </svg>
    );
  }

  if (weapon.id === 'wp_parrying_dagger') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`pdr_${uid}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#9aa3b0" />
            <stop offset="55%" stopColor="#d8dfe8" />
            <stop offset="100%" stopColor="#f8fafc" />
          </linearGradient>
        </defs>
        {/* Elegant narrow straight pale-grey steel blade */}
        <polygon
          points="8,56 36,24 39,27 10,57"
          fill={`url(#pdr_${uid})`}
          stroke="#272e38"
          strokeWidth="0.9"
        />
        <line x1="11" y1="54" x2="36" y2="26" stroke="#ffffff" strokeWidth="0.9" opacity="0.8" />
        {/* Wide ornate bronze/gold guard curving down toward the blade as parrying hooks */}
        <path
          d="M27 29 Q29 20 38 25 Q45 34 36 37"
          fill="none"
          stroke="#a68149"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M27 29 Q29 21 38 25 Q44 33 36 37"
          fill="none"
          stroke="#e4c37b"
          strokeWidth="1.05"
          strokeLinecap="round"
          opacity="0.75"
        />
        {/* Brown leather-wrapped grip & ornate bronze pommel */}
        <line x1="39" y1="24" x2="51" y2="12" stroke="#5b3a24" strokeWidth="3.8" strokeLinecap="round" />
        <line x1="40" y1="23" x2="50" y2="13" stroke="#8a5a3a" strokeWidth="1.4" strokeDasharray="1.8 1.6" />
        <circle cx="53.5" cy="9.5" r="3.4" fill="#b48d52" stroke="#3f2c13" strokeWidth="0.95" />
        <circle cx="53.5" cy="9.5" r="1.2" fill="#f3d89b" />
      </svg>
    );
  }

  if (weapon.id === 'wp_poison_fang_dagger') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`pfd_${uid}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#1e3d1a" />
            <stop offset="48%" stopColor="#4f8f34" />
            <stop offset="100%" stopColor="#9be15d" />
          </linearGradient>
        </defs>
        {/* Curved mossy-green chitin fang blade */}
        <path
          d="M9 55 Q13 38 25 27 Q31 21 38 23 L41 26 Q35 35 24 41 Q15 47 9 55 Z"
          fill={`url(#pfd_${uid})`}
          stroke="#13260f"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <path d="M13 49 Q19 36 33 27" fill="none" stroke="#c8ff8c" strokeWidth="1.1" opacity="0.7" strokeLinecap="round" />
        {/* Organic scale notches */}
        <path d="M21 32 L23 28 M26 27 L29 24 M30 33 L33 31" stroke="#182e12" strokeWidth="0.9" strokeLinecap="round" />
        {/* Venom droplets */}
        <circle cx="15" cy="52" r="1.2" fill="#84cc16" />
        <circle cx="22" cy="44" r="1.0" fill="#a3e635" opacity="0.85" />
        {/* Sharp short metal crossguard */}
        <polygon points="29,18 46,35 43,38 26,21" fill="#64748b" stroke="#1e293b" strokeWidth="0.9" />
        <polygon points="30,19 45,34 43,36 28,21" fill="#94a3b8" opacity="0.65" />
        {/* Ringed dark grip & sculpted pommel */}
        <line x1="39" y1="25" x2="50" y2="14" stroke="#2c332d" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="39.5" y1="24.5" x2="49.5" y2="14.5" stroke="#64748b" strokeWidth="1.4" strokeDasharray="1.8 1.9" />
        <circle cx="52.5" cy="11.5" r="3.4" fill="#475569" stroke="#1e293b" strokeWidth="0.95" />
        <circle cx="52.5" cy="11.5" r="1.3" fill="#84cc16" opacity="0.8" />
      </svg>
    );
  }

  if (weapon.id === 'wp_ancient_noble_dagger') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`and_${uid}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#3f4650" />
            <stop offset="55%" stopColor="#697380" />
            <stop offset="100%" stopColor="#94a3b8" />
          </linearGradient>
        </defs>
        {/* Worn chipped dark steel blade */}
        <polygon
          points="10,54 31,26 33,28 31,32 34,33 27,40 24,39 21,44 17,45 10,54"
          fill={`url(#and_${uid})`}
          stroke="#1f2937"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        <line x1="13" y1="51" x2="34" y2="27" stroke="#cbd5e1" strokeWidth="0.95" opacity="0.65" />
        <polygon points="31,26 37,32 10,54" fill={`url(#and_${uid})`} opacity="0.85" stroke="#1f2937" strokeWidth="0.85" />
        {/* Sculpted pale ivory/silver collar & grip */}
        <rect x="31" y="24" width="8.5" height="3.2" rx="1" transform="rotate(45 35.25 25.6)" fill="#e7e0d6" stroke="#57534e" strokeWidth="0.7" />
        <path
          d="M36 28 Q41 21 48 16 L45 13 Q38 18 33 25 Z"
          fill="#d6cfc4"
          stroke="#44403c"
          strokeWidth="0.85"
          strokeLinejoin="round"
        />
        <line x1="37" y1="25" x2="45" y2="17" stroke="#f5f0e8" strokeWidth="1.2" opacity="0.7" />
        {/* Fleur-de-lis pommel */}
        <circle cx="49" cy="15" r="2.2" fill="#e7e0d6" stroke="#57534e" strokeWidth="0.75" />
        <path d="M48 13 Q52 8 56 10 Q53 14 51 16 Z" fill="#dfd8cd" stroke="#44403c" strokeWidth="0.75" />
        <path d="M47 12 Q45 9 48 8 Q50 10 49 13 Z" fill="#dfd8cd" stroke="#44403c" strokeWidth="0.7" />
      </svg>
    );
  }

  if (weapon.id === 'wp_bandit_dagger') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`bdd_${uid}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#4b5563" />
            <stop offset="55%" stopColor="#858f9c" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </linearGradient>
        </defs>
        {/* Curved rustic blade with serrated spine */}
        <path
          d="M9 55 Q12 41 22 30 L32 23 L39 30 L28 40 Q18 48 9 55 Z"
          fill={`url(#bdd_${uid})`}
          stroke="#1f2937"
          strokeWidth="0.95"
          strokeLinejoin="round"
        />
        {/* Serrated back notches */}
        <path d="M13 46 L11 43 L16 40 L14 37 L20 35 L18 32 L24 30 L23 27 L29 26" fill="none" stroke="#1e293b" strokeWidth="1.05" strokeLinejoin="round" />
        <path d="M14 50 Q23 41 35 28" fill="none" stroke="#f1f5f9" strokeWidth="0.9" opacity="0.75" />
        {/* Triangular bolster guard with circular center detail */}
        <polygon points="29,21 43,35 41,25" fill="#64748b" stroke="#1e293b" strokeWidth="0.9" strokeLinejoin="round" />
        <circle cx="37.5" cy="27" r="2.8" fill="#334155" stroke="#cbd5e1" strokeWidth="0.85" />
        <circle cx="37.5" cy="27" r="1.0" fill="#94a3b8" />
        {/* Short curved wrapped grip */}
        <path
          d="M39 24 Q45 19 49 11"
          fill="none"
          stroke="#4b433b"
          strokeWidth="4.4"
          strokeLinecap="round"
        />
        <path
          d="M39 24 Q45 19 49 11"
          fill="none"
          stroke="#9c9286"
          strokeWidth="1.5"
          strokeDasharray="1.8 1.9"
          strokeLinecap="round"
        />
        <circle cx="50" cy="10" r="2.2" fill="#64748b" stroke="#1e293b" strokeWidth="0.85" />
      </svg>
    );
  }

  if (weapon.id === 'wp_curved_dagger') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`cvd_${uid}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#64748b" />
            <stop offset="50%" stopColor="#d1d5db" />
            <stop offset="100%" stopColor="#f8fafc" />
          </linearGradient>
        </defs>
        {/* Sleek silver crescent sickle blade with backward spur */}
        <path
          d="M11 54 Q7 38 19 28 Q29 21 38 24 L35 16 Q39 20 42 26 Q37 31 28 31 Q15 33 11 54 Z"
          fill={`url(#cvd_${uid})`}
          stroke="#1f2937"
          strokeWidth="0.95"
          strokeLinejoin="round"
        />
        <path d="M12 49 Q11 36 22 28 Q30 23 36 25" fill="none" stroke="#ffffff" strokeWidth="1.05" opacity="0.85" strokeLinecap="round" />
        {/* Straight simple dark grip */}
        <line x1="40" y1="24" x2="53" y2="11" stroke="#374151" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="41" y1="23" x2="52" y2="12" stroke="#6b7280" strokeWidth="1.3" strokeDasharray="2 1.8" />
        <circle cx="54" cy="10" r="2.5" fill="#9ca3af" stroke="#1f2937" strokeWidth="0.85" />
      </svg>
    );
  }

  if (weapon.id === 'wp_ritualistic_dagger') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`rtd_${uid}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#27272a" />
            <stop offset="52%" stopColor="#52525b" />
            <stop offset="100%" stopColor="#7f1d1d" />
          </linearGradient>
        </defs>
        {/* Guardless dark stained steel blade tapering to subtle curved tip */}
        <path
          d="M10 54 Q17 44 27 33 L37 22 L42 27 L31 38 Q20 48 10 54 Z"
          fill={`url(#rtd_${uid})`}
          stroke="#18181b"
          strokeWidth="0.95"
          strokeLinejoin="round"
        />
        {/* Crimson ritual blood stains near tip */}
        <path d="M12 52 Q18 46 25 38" fill="none" stroke="#dc2626" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
        <circle cx="19" cy="44" r="1.2" fill="#ef4444" opacity="0.85" />
        <line x1="23" y1="39" x2="36" y2="25" stroke="#a1a1aa" strokeWidth="0.8" opacity="0.55" />
        {/* Grooved dark guardless grip */}
        <line x1="39" y1="24" x2="52" y2="11" stroke="#2c2523" strokeWidth="4.4" strokeLinecap="round" />
        <line x1="40" y1="23" x2="51" y2="12" stroke="#574b47" strokeWidth="1.6" strokeDasharray="1.6 1.8" />
        <circle cx="53.5" cy="9.5" r="2.1" fill="#3f3f46" stroke="#18181b" strokeWidth="0.85" />
      </svg>
    );
  }

  if (weapon.id === 'wp_crystal_dagger') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`crd_${uid}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#0f2d52" />
            <stop offset="48%" stopColor="#1d6fa5" />
            <stop offset="100%" stopColor="#67e8f9" />
          </linearGradient>
        </defs>
        {/* Curved faceted dark-blue & cyan crystal blade */}
        <path
          d="M9 55 Q12 37 24 26 L31 20 L40 28 L31 39 Q20 48 9 55 Z"
          fill={`url(#crd_${uid})`}
          stroke="#082f49"
          strokeWidth="0.95"
          strokeLinejoin="round"
        />
        <polygon points="14,50 28,28 33,31 21,44" fill="#38bdf8" opacity="0.65" />
        <line x1="12" y1="51" x2="31" y2="25" stroke="#e0f2fe" strokeWidth="0.9" opacity="0.8" />
        {/* Jagged crystal crossguard */}
        <polygon points="27,18 32,26 42,35 39,28 34,20" fill="#0284c7" stroke="#082f49" strokeWidth="0.85" strokeLinejoin="round" />
        {/* Dark wrapped grip */}
        <line x1="39" y1="24" x2="50" y2="13" stroke="#27272a" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="40" y1="23" x2="49" y2="14" stroke="#64748b" strokeWidth="1.2" strokeDasharray="1.8 1.9" />
        {/* Blue crystal pommel tip */}
        <polygon points="49,10 56,7 53,15" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="0.8" strokeLinejoin="round" />
      </svg>
    );
  }

  if (weapon.id === 'wp_murky_dagger') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`mkd_${uid}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="55%" stopColor="#475569" />
            <stop offset="100%" stopColor="#94a3b8" />
          </linearGradient>
        </defs>
        {/* Straight slender dark blue-grey steel blade */}
        <polygon points="9,55 34,26 38,30 9,55" fill={`url(#mkd_${uid})`} stroke="#0f172a" strokeWidth="0.95" strokeLinejoin="round" />
        <line x1="12" y1="52" x2="35" y2="28" stroke="#93c5fd" strokeWidth="0.85" opacity="0.55" />
        {/* Slender pointed crossguard */}
        <polygon points="26,20 44,38 38,28 33,22" fill="#334155" stroke="#0f172a" strokeWidth="0.85" strokeLinejoin="round" />
        <circle cx="36" cy="28" r="2.6" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="0.8" />
        {/* Smooth black grip & pointed pommel */}
        <line x1="39" y1="25" x2="51" y2="13" stroke="#18181b" strokeWidth="4.0" strokeLinecap="round" />
        <polygon points="50,11 56,8 53,14" fill="#334155" stroke="#0f172a" strokeWidth="0.8" />
      </svg>
    );
  }

  if (weapon.id === 'wp_ancient_hero_dagger') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`ahd_${uid}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#525866" />
            <stop offset="55%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#f1f5f9" />
          </linearGradient>
        </defs>
        {/* Sinuous braided base tapering to gentle curved tip */}
        <path
          d="M9 55 Q17 44 26 35 Q28 29 35 25 Q39 30 31 35 Q23 44 9 55 Z"
          fill={`url(#ahd_${uid})`}
          stroke="#1f2937"
          strokeWidth="0.95"
          strokeLinejoin="round"
        />
        <path d="M23 39 Q27 32 34 27 M25 36 Q31 34 35 29" fill="none" stroke="#334155" strokeWidth="1.0" opacity="0.7" />
        {/* Thin silver crossguard */}
        <line x1="29" y1="19" x2="45" y2="35" stroke="#94a3b8" strokeWidth="2.4" strokeLinecap="round" />
        {/* Dark crimson cloth-wrapped grip */}
        <line x1="39" y1="25" x2="51" y2="13" stroke="#6f1d28" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="40" y1="24" x2="50" y2="14" stroke="#9f1239" strokeWidth="1.3" strokeDasharray="1.8 1.9" />
        {/* Simple silver pommel */}
        <circle cx="53" cy="11" r="2.7" fill="#cbd5e1" stroke="#334155" strokeWidth="0.85" />
      </svg>
    );
  }

  if (weapon.id === 'wp_umbral_dagger') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`umd_${uid}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="55%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#ffffff" />
          </linearGradient>
        </defs>
        {/* Ultra-slender pale stiletto needle blade */}
        <polygon points="8,56 36,26 39,29 8,56" fill={`url(#umd_${uid})`} stroke="#334155" strokeWidth="0.85" strokeLinejoin="round" />
        {/* Short ornate aged-gold crossguard with notched tips */}
        <line x1="28" y1="20" x2="44" y2="36" stroke="#b89748" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="28" cy="20" r="1.6" fill="#fde68a" />
        <circle cx="44" cy="36" r="1.6" fill="#fde68a" />
        <circle cx="36" cy="28" r="2.2" fill="#d4af37" stroke="#713f12" strokeWidth="0.7" />
        {/* Thin dark grip */}
        <line x1="39" y1="25" x2="50" y2="14" stroke="#27272a" strokeWidth="3.2" strokeLinecap="round" />
        {/* Elongated pointed gold pommel */}
        <polygon points="49,12 57,7 52,15" fill="#d4af37" stroke="#713f12" strokeWidth="0.8" strokeLinejoin="round" />
      </svg>
    );
  }

  if (weapon.id === 'wp_serpent_dagger') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`spd_${uid}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#78716c" />
            <stop offset="52%" stopColor="#b6b0a6" />
            <stop offset="100%" stopColor="#d6d3d1" />
          </linearGradient>
        </defs>
        {/* Sinuous organic pale-bone serpent dagger with hollow cutouts */}
        <path
          d="M10 54 Q13 39 24 34 Q28 24 39 21 Q47 16 52 10 Q55 15 49 23 Q39 29 33 38 Q22 47 10 54 Z"
          fill={`url(#spd_${uid})`}
          stroke="#292524"
          strokeWidth="0.95"
          strokeLinejoin="round"
        />
        <ellipse cx="25" cy="40" rx="2.6" ry="1.4" transform="rotate(-42 25 40)" fill="#1c1917" opacity="0.72" />
        <ellipse cx="36" cy="28" rx="2.4" ry="1.3" transform="rotate(-38 36 28)" fill="#1c1917" opacity="0.72" />
        <ellipse cx="46" cy="18" rx="2.0" ry="1.1" transform="rotate(-45 46 18)" fill="#1c1917" opacity="0.72" />
      </svg>
    );
  }

  // Fallback Daggers
  if (weapon.meleeCategory === 'daggers') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`dag_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ece6da" />
            <stop offset="55%" stopColor="#8c929c" />
            <stop offset="100%" stopColor="#434752" />
          </linearGradient>
        </defs>
        <g transform="translate(2, 0)">
          <polygon points="52,12 27,33 32,38 53,15" fill={`url(#dag_${uid})`} stroke="#25272e" strokeWidth="0.8" />
          <line x1="45" y1="19" x2="32" y2="33" stroke={glow} strokeWidth="1.6" strokeLinecap="round" opacity="0.9" />
          <line x1="25" y1="30" x2="35" y2="40" stroke="#d9ba7c" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="28" y1="37" x2="19" y2="46" stroke="#5b3e28" strokeWidth="3.4" strokeLinecap="round" />
          <circle cx="18" cy="47" r="2.2" fill="#c8a86b" />
        </g>
      </svg>
    );
  }

  // Hammer / Greatclub
  if (weapon.meleeCategory === 'hammer' || weapon.meleeCategory === 'greatclub') {
    const isClub = weapon.meleeCategory === 'greatclub';
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <line x1="15" y1="51" x2="46" y2="20" stroke="#593c23" strokeWidth="4.4" strokeLinecap="round" />
        <line x1="16" y1="50" x2="45" y2="21" stroke="#855e3c" strokeWidth="1.4" strokeLinecap="round" />
        {isClub ? (
          <g transform="rotate(-45 42 22)">
            <rect x="33" y="10" width="18" height="24" rx="6" fill="#523722" stroke="#2c1d11" strokeWidth="1.2" />
            <rect x="32" y="15" width="20" height="3.2" fill="#9ea3ad" />
            <rect x="32" y="25" width="20" height="3.2" fill="#9ea3ad" />
            <circle cx="42" cy="19" r="2.2" fill={glow} />
          </g>
        ) : (
          <g transform="rotate(-45 43 21)">
            <rect x="31" y="13" width="24" height="15" rx="2" fill="#8b909a" stroke="#282b33" strokeWidth="1.2" />
            <rect x="34" y="15" width="18" height="11" fill="#5e636e" />
            <rect x="40" y="14" width="6" height="13" fill={glow} opacity="0.88" />
            <rect x="31" y="13" width="4" height="15" fill="#c8a86b" />
            <rect x="51" y="13" width="4" height="15" fill="#c8a86b" />
          </g>
        )}
        <circle cx="14" cy="52" r="2.8" fill="#c8a86b" />
      </svg>
    );
  }

  // 1) Espada Reta do Nobre — slender darkened steel + wide curved bronze crescent guard
  if (weapon.id === 'wp_noble_straight_sword') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`nb_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#9aa1ab" />
            <stop offset="55%" stopColor="#5d636e" />
            <stop offset="100%" stopColor="#32363d" />
          </linearGradient>
        </defs>
        {/* Slender tapered blade */}
        <polygon points="55,9 48,13 24,37 27,40 51,16" fill={`url(#nb_${uid})`} stroke="#1f2228" strokeWidth="0.9" />
        <line x1="28" y1="36" x2="49" y2="15" stroke="#c0c6cf" strokeWidth="1" opacity="0.7" />
        {/* Wide curved crescent bronze guard */}
        <path
          d="M17 29 C23 23, 30 28, 30 34 C36 34, 41 41, 35 47 C32 49, 27 48, 28 43 C27 38, 22 36, 17 34 C14 33, 14 31, 17 29 Z"
          fill="#8c6d46"
          stroke="#3e2d18"
          strokeWidth="1.1"
        />
        {/* Sculpted bronze grip & vase pommel */}
        <line x1="23" y1="41" x2="13" y2="51" stroke="#5b4328" strokeWidth="4" strokeLinecap="round" />
        <line x1="21" y1="43" x2="15" y2="49" stroke="#a68454" strokeWidth="1.4" strokeDasharray="2 2" />
        <polygon points="11,50 14,53 10,56 8,54" fill="#9a794c" stroke="#3e2d18" strokeWidth="0.9" />
      </svg>
    );
  }

  // 2) Espada do Caçador — narrow blade, ferrule collar, long dark curved cane-hook handle
  if (weapon.id === 'wp_hunter_sword') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`ht_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#cfd5de" />
            <stop offset="55%" stopColor="#7b828e" />
            <stop offset="100%" stopColor="#424750" />
          </linearGradient>
        </defs>
        {/* Narrow straight blade */}
        <polygon points="56,8 51,10 27,34 30,37 54,13" fill={`url(#ht_${uid})`} stroke="#23262d" strokeWidth="0.9" />
        <line x1="30" y1="34" x2="51" y2="13" stroke="#d8dee8" strokeWidth="1" opacity="0.65" />
        {/* Compact metallic ferrule collar */}
        <path d="M24 33 L31 40 L28 43 L21 36 Z" fill="#8b7454" stroke="#3c2e1c" strokeWidth="0.9" />
        {/* Long ringed dark wood handle + curved hunter hook */}
        <path
          d="M25 39 L14 50 C10 54, 14 59, 19 56 L22 53"
          fill="none"
          stroke="#46261d"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M24 40 L15 49"
          fill="none"
          stroke="#7c4c3a"
          strokeWidth="1.5"
          strokeDasharray="2 2.2"
        />
      </svg>
    );
  }

  // 3) Espada Longa — visibly longer clean medieval steel blade, simple straight crossguard, wheel pommel
  if (weapon.id === 'wp_longsword_common') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`ls_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f3f6fa" />
            <stop offset="50%" stopColor="#a7b1bd" />
            <stop offset="100%" stopColor="#58606b" />
          </linearGradient>
        </defs>
        {/* Long clean blade */}
        <polygon points="58,6 50,9 20,39 25,44 55,14" fill={`url(#ls_${uid})`} stroke="#242830" strokeWidth="0.9" />
        <line x1="24" y1="40" x2="53" y2="11" stroke="#eef2f6" strokeWidth="1.3" opacity="0.85" />
        {/* Simple straight crossguard */}
        <line x1="15" y1="34" x2="30" y2="49" stroke="#7d8591" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="15" y1="34" x2="30" y2="49" stroke="#c7cfd9" strokeWidth="1" strokeLinecap="round" />
        {/* Grip & wheel pommel */}
        <line x1="21" y1="43" x2="11" y2="53" stroke="#363234" strokeWidth="3.8" strokeLinecap="round" />
        <circle cx="9.5" cy="54.5" r="3.6" fill="#7c8490" stroke="#2c3038" strokeWidth="1" />
        <circle cx="9.5" cy="54.5" r="1.4" fill="#d5dce6" />
      </svg>
    );
  }

  // 4) Espada Enferrujada — shorter rugged chipped iron blade heavily crusted with orange-brown rust
  if (weapon.id === 'wp_rusty_sword') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`rs_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#94999f" />
            <stop offset="55%" stopColor="#696d73" />
            <stop offset="100%" stopColor="#46372c" />
          </linearGradient>
        </defs>
        {/* Shorter wider chipped blade */}
        <polygon
          points="51,13 43,15 39,20 37,20 24,33 31,40 43,28 43,25 49,21"
          fill={`url(#rs_${uid})`}
          stroke="#352014"
          strokeWidth="1"
        />
        {/* Heavy orange-brown rust crusts */}
        <path d="M46 15 L36 25 L39 27 L49 18 Z" fill="#b44b18" opacity="0.88" />
        <circle cx="31" cy="34" r="3.4" fill="#9a3412" opacity="0.86" />
        <circle cx="42" cy="24" r="2.6" fill="#c2591a" opacity="0.82" />
        <circle cx="35" cy="29" r="2.1" fill="#7c2d12" opacity="0.85" />
        {/* Short curved corroded guard */}
        <path
          d="M19 30 Q26 39 34 45 L31 47 Q23 41 17 33 Z"
          fill="#96471b"
          stroke="#3b1d0d"
          strokeWidth="0.9"
        />
        {/* Worn leather grip & battered pommel */}
        <line x1="24" y1="40" x2="14" y2="50" stroke="#4f3624" strokeWidth="4.6" strokeLinecap="round" />
        <line x1="23" y1="41" x2="15" y2="49" stroke="#7c563b" strokeWidth="1.6" strokeDasharray="1.8 1.8" />
        <circle cx="12" cy="52" r="3.6" fill="#82401b" stroke="#331a0d" strokeWidth="1" />
      </svg>
    );
  }

  // 5) Espada do Aprendiz de Mago — dark-silver blade + ornate pierced arabesque metallic crossguard
  if (weapon.id === 'wp_mage_apprentice_sword') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`ma_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d8e3f0" />
            <stop offset="50%" stopColor="#7b8494" />
            <stop offset="100%" stopColor="#3d434f" />
          </linearGradient>
        </defs>
        {/* Subtle sky-blue arcane aura */}
        <line x1="27" y1="37" x2="52" y2="12" stroke="#7dd3fc" strokeWidth="6" strokeLinecap="round" opacity="0.18" />
        {/* Dark-silver straight blade */}
        <polygon points="55,9 47,12 24,35 29,40 52,17" fill={`url(#ma_${uid})`} stroke="#232833" strokeWidth="0.9" />
        <line x1="28" y1="36" x2="50" y2="14" stroke="#93c5fd" strokeWidth="1.3" opacity="0.85" />
        {/* Pierced arabesque volute crossguard */}
        <circle cx="21" cy="32" r="4.6" fill="none" stroke="#858e9e" strokeWidth="2.1" />
        <circle cx="32" cy="43" r="4.6" fill="none" stroke="#858e9e" strokeWidth="2.1" />
        <circle cx="21" cy="32" r="2.1" fill="none" stroke="#cbd5e1" strokeWidth="0.9" />
        <circle cx="32" cy="43" r="2.1" fill="none" stroke="#cbd5e1" strokeWidth="0.9" />
        <line x1="22" y1="34" x2="30" y2="42" stroke="#68707e" strokeWidth="3.2" strokeLinecap="round" />
        {/* Fluted grip & sculpted pommel */}
        <line x1="23" y1="41" x2="13" y2="51" stroke="#3f4552" strokeWidth="4" strokeLinecap="round" />
        <circle cx="11" cy="53" r="3.4" fill="#828b9c" stroke="#2c313b" strokeWidth="1" />
      </svg>
    );
  }

  if (weapon.id === 'wp_swift_spear') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`swsp_${uid}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#4b525e" />
            <stop offset="50%" stopColor="#949ca8" />
            <stop offset="100%" stopColor="#2c313a" />
          </linearGradient>
        </defs>
        {/* Ringed/ribbed slender iron shaft */}
        <line x1="12" y1="52" x2="48" y2="16" stroke="#2d323a" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="13" y1="51" x2="47" y2="17" stroke={`url(#swsp_${uid})`} strokeWidth="2.6" strokeDasharray="1.6 1.7" />
        {/* Butt-spike */}
        <polygon points="7,57 13,53 11,51" fill="#8b95a3" stroke="#22262e" strokeWidth="0.6" />
        {/* Compact collar & narrow dark iron spearhead */}
        <line x1="45" y1="15" x2="49" y2="19" stroke="#9ca3af" strokeWidth="2.2" strokeLinecap="round" />
        <polygon points="57,7 49,13 46,16 48,18 51,15" fill="#3a404a" stroke="#181b20" strokeWidth="0.8" />
        <line x1="48" y1="16" x2="55" y2="9" stroke="#cbd5e1" strokeWidth="0.9" opacity="0.7" />
      </svg>
    );
  }

  if (weapon.id === 'wp_metal_harpoon') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        {/* Twisted dark iron shaft */}
        <path d="M9 55 Q19 44 26 39 T45 19" fill="none" stroke="#2d3036" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M10 54 Q21 43 28 38 T46 18" fill="none" stroke="#6c727c" strokeWidth="1.2" strokeDasharray="3 2.5" opacity="0.75" />
        {/* Lateral tether loop */}
        <circle cx="24" cy="34" r="5" fill="none" stroke="#707682" strokeWidth="1.6" />
        {/* Serrated barbs */}
        <path d="M40 24 L37 19 M44 20 L40 16 M42 26 L47 28" stroke="#9aa2ae" strokeWidth="1.5" strokeLinecap="round" />
        {/* Conical barbed harpoon tip */}
        <polygon points="58,6 45,14 50,19" fill="#525760" stroke="#181a1f" strokeWidth="0.9" />
        <line x1="47" y1="16" x2="56" y2="8" stroke="#cbd5e1" strokeWidth="0.9" opacity="0.75" />
      </svg>
    );
  }

  if (weapon.id === 'wp_soldering_iron') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        {/* Thin heated iron rod */}
        <line x1="11" y1="53" x2="40" y2="24" stroke="#472821" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="12" y1="52" x2="40" y2="24" stroke="#b45309" strokeWidth="1" opacity="0.7" />
        {/* Glowing semicircular branding cage */}
        <path d="M35 19 Q36 9 47 9 Q55 10 55 18 Q55 28 45 29 Z" fill="none" stroke="#ea580c" strokeWidth="2.6" />
        <path d="M37 21 Q43 13 53 16" fill="none" stroke="#fdba74" strokeWidth="1.6" opacity="0.9" />
        <line x1="39" y1="25" x2="51" y2="13" stroke="#f97316" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (weapon.id === 'wp_sharpened_plow') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        {/* Straight dark shaft */}
        <line x1="10" y1="54" x2="33" y2="31" stroke="#4c4642" strokeWidth="2.8" strokeLinecap="round" />
        {/* Flared worn-steel socket */}
        <polygon points="29,27 36,34 45,23 39,17" fill="#464341" stroke="#1e1c1a" strokeWidth="0.9" />
        {/* 4 curved pointed prongs */}
        <g fill="none" stroke="#9ca3af" strokeWidth="1.6" strokeLinecap="round">
          <path d="M39 18 Q44 10 51 6" />
          <path d="M41 21 Q47 13 55 10" />
          <path d="M43 23 Q50 16 57 14" />
          <path d="M45 25 Q53 20 59 19" />
        </g>
      </svg>
    );
  }

  if (weapon.id === 'wp_battle_spear') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        {/* Dark military shaft */}
        <line x1="9" y1="55" x2="43" y2="21" stroke="#4f4540" strokeWidth="2.8" strokeLinecap="round" />
        {/* Bulky pleated cloth wrap */}
        <ellipse cx="32" cy="32" rx="6.5" ry="4.2" transform="rotate(-45 32 32)" fill="#423336" stroke="#1f1719" strokeWidth="0.9" />
        {/* Ornate metal collar & base lugs */}
        <line x1="39" y1="19" x2="45" y2="25" stroke="#94a3b8" strokeWidth="2.2" strokeLinecap="round" />
        {/* Long silver leaf blade */}
        <polygon points="58,6 42,18 46,22" fill="#d5dbe5" stroke="#334155" strokeWidth="0.8" />
        <line x1="44" y1="20" x2="56" y2="8" stroke="#ffffff" strokeWidth="0.9" opacity="0.8" />
      </svg>
    );
  }

  if (weapon.id === 'wp_partisan') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        {/* Straight reddish-brown wood shaft */}
        <line x1="9" y1="55" x2="36" y2="28" stroke="#7a4033" strokeWidth="3.2" strokeLinecap="round" />
        {/* Polished steel socket */}
        <line x1="33" y1="31" x2="40" y2="24" stroke="#9ca3af" strokeWidth="4.2" strokeLinecap="round" />
        {/* Wide triangular silver blade with central ridge */}
        <polygon points="59,5 36,18 46,28" fill="#dbe2ec" stroke="#334155" strokeWidth="0.9" />
        <line x1="41" y1="23" x2="58" y2="6" stroke="#64748b" strokeWidth="1.2" />
        <line x1="41" y1="23" x2="56" y2="8" stroke="#ffffff" strokeWidth="0.7" opacity="0.8" />
      </svg>
    );
  }

  if (weapon.id === 'wp_black_blood_spear') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        {/* Ringed dark shaft */}
        <line x1="8" y1="56" x2="40" y2="24" stroke="#472d32" strokeWidth="2.8" strokeLinecap="round" />
        {[16, 24, 32].map((t) => (
          <circle key={t} cx={t} cy={64 - t} r="2.1" fill="#2c171b" stroke="#6d4349" strokeWidth="0.6" />
        ))}
        {/* Wrapped crimson collar */}
        <polygon points="36,28 43,21 48,26 41,33" fill="#6d3337" stroke="#2d1316" strokeWidth="0.8" />
        {/* Split 3-prong blackened/crimson forked blades */}
        <polygon points="57,7 41,19 44,22" fill="#5e1222" stroke="#1e070c" strokeWidth="0.8" />
        <polygon points="59,11 45,23 48,26" fill="#5e1222" stroke="#1e070c" strokeWidth="0.8" />
        <polygon points="55,11 44,21 46,23" fill="#9f1239" />
      </svg>
    );
  }

  if (weapon.id === 'wp_ritual_spear') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        {/* Pale bone/brass knotted shaft */}
        <line x1="10" y1="54" x2="39" y2="25" stroke="#b9b08e" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="20" cy="44" r="2.4" fill="#8b8060" />
        <circle cx="31" cy="33" r="2.5" fill="#8b8060" />
        {/* Hollow spiky ritual halo cage */}
        <ellipse cx="45" cy="19" rx="6.5" ry="8" transform="rotate(45 45 19)" fill="none" stroke="#c8bf9f" strokeWidth="2.1" />
        <ellipse cx="45" cy="19" rx="3.4" ry="5.5" transform="rotate(-45 45 19)" fill="none" stroke="#857958" strokeWidth="1.5" />
        <g stroke="#e5dec4" strokeWidth="1.5" strokeLinecap="round">
          <line x1="39" y1="15" x2="34" y2="12" />
          <line x1="49" y1="25" x2="54" y2="28" />
          <line x1="43" y1="12" x2="41" y2="6" />
          <line x1="51" y1="21" x2="57" y2="19" />
        </g>
        {/* Finial spike */}
        <polygon points="59,5 49,13 52,16" fill="#dfd8bc" stroke="#5c533b" strokeWidth="0.7" />
      </svg>
    );
  }

  if (weapon.id === 'wp_gargoyle_spear') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        {/* Thin tapered tail */}
        <line x1="11" y1="53" x2="27" y2="37" stroke="#8a929e" strokeWidth="2" strokeLinecap="round" />
        {/* Fluted flared gothic bell guard */}
        <polygon points="24,35 30,27 38,35 30,41" fill="#4b5059" stroke="#1e2228" strokeWidth="0.9" />
        <line x1="27" y1="36" x2="34" y2="30" stroke="#94a3b8" strokeWidth="1" />
        {/* Very long slender gothic needle tip */}
        <polygon points="59,5 32,29 36,33" fill="#6b7280" stroke="#1f2329" strokeWidth="0.9" />
        <line x1="34" y1="31" x2="58" y2="6" stroke="#cbd5e1" strokeWidth="1.1" opacity="0.85" />
      </svg>
    );
  }

  if (weapon.id === 'wp_twinblade_spear') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        {/* Central dark grip shaft */}
        <line x1="23" y1="41" x2="41" y2="23" stroke="#3b414c" strokeWidth="3" strokeLinecap="round" />
        {/* Twin guard rings */}
        <circle cx="23" cy="41" r="2.6" fill="#64748b" stroke="#1e293b" strokeWidth="0.7" />
        <circle cx="41" cy="23" r="2.6" fill="#64748b" stroke="#1e293b" strokeWidth="0.7" />
        {/* Front & rear sleek spear blades */}
        <polygon points="59,5 40,21 44,25" fill="#d8e0ea" stroke="#334155" strokeWidth="0.8" />
        <polygon points="5,59 24,43 20,39" fill="#cbd5e1" stroke="#334155" strokeWidth="0.8" />
        <line x1="42" y1="23" x2="57" y2="7" stroke="#ffffff" strokeWidth="0.8" opacity="0.85" />
        <line x1="22" y1="41" x2="7" y2="57" stroke="#ffffff" strokeWidth="0.8" opacity="0.75" />
      </svg>
    );
  }

  if (weapon.id === 'wp_inquisitor_candlestick') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        {/* Ornate ringed silver shaft */}
        <line x1="8" y1="56" x2="41" y2="23" stroke="#b9c0ca" strokeWidth="2.6" strokeLinecap="round" />
        {[18, 28, 36].map((t) => (
          <circle key={t} cx={t} cy={64 - t} r="2.2" fill="#68707c" stroke="#e2e8f0" strokeWidth="0.5" />
        ))}
        {/* Curved side candlestick prongs */}
        <path d="M40 24 Q33 17 38 11 Q42 7 44 10" fill="none" stroke="#cfd5de" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M40 24 Q47 31 53 26 Q57 22 54 20" fill="none" stroke="#cfd5de" strokeWidth="2.2" strokeLinecap="round" />
        {/* 3 candle cup spear spikes */}
        <polygon points="59,5 48,14 51,17" fill="#eef2f7" stroke="#475569" strokeWidth="0.7" />
        <polygon points="48,4 42,10 44,12" fill="#e2e8f0" stroke="#475569" strokeWidth="0.6" />
        <polygon points="60,16 52,19 54,22" fill="#e2e8f0" stroke="#475569" strokeWidth="0.6" />
        <line x1="40" y1="24" x2="49" y2="15" stroke="#9ca3af" strokeWidth="2.4" />
      </svg>
    );
  }

  if (weapon.id === 'wp_spiked_spear') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        {/* Long dark metal shaft */}
        <line x1="8" y1="56" x2="41" y2="23" stroke="#474945" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="9" y1="55" x2="40" y2="24" stroke="#787b74" strokeWidth="1.1" opacity="0.6" />
        {/* Thick cylindrical/spindle spiked head */}
        <line x1="40" y1="24" x2="51" y2="13" stroke="#5b584d" strokeWidth="6.4" strokeLinecap="round" />
        <line x1="41" y1="23" x2="50" y2="14" stroke="#908c7a" strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />
        {/* Protruding iron spikes */}
        <g stroke="#cbd5e1" strokeWidth="1.3" strokeLinecap="round">
          <line x1="41" y1="19" x2="38" y2="16" />
          <line x1="45" y1="15" x2="42" y2="12" />
          <line x1="45" y1="23" x2="48" y2="26" />
          <line x1="49" y1="19" x2="52" y2="22" />
        </g>
        {/* Long thin piercing needle tip */}
        <polygon points="59,5 50,11 53,14" fill="#cbd5e1" stroke="#252930" strokeWidth="0.7" />
      </svg>
    );
  }

  if (weapon.id === 'wp_torch_pole') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <radialGradient id={`tpfl_${uid}`} cx="50%" cy="60%" r="55%">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="50%" stopColor="#fb923c" />
            <stop offset="100%" stopColor="#ea580c" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Flame glow halo */}
        <circle cx="51" cy="13" r="11" fill={`url(#tpfl_${uid})`} opacity="0.55" />
        {/* Charred dark pole */}
        <line x1="8" y1="56" x2="45" y2="19" stroke="#36241c" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="9" y1="55" x2="44" y2="20" stroke="#614233" strokeWidth="1.1" opacity="0.55" />
        {/* Ribbed iron brazier cup */}
        <line x1="42" y1="22" x2="47" y2="17" stroke="#5b5754" strokeWidth="4.4" strokeLinecap="round" />
        <line x1="44" y1="14" x2="50" y2="20" stroke="#78716c" strokeWidth="2.8" strokeLinecap="round" />
        {/* Dancing live flame tongue */}
        <path
          d="M47 16 C48 10, 52 7, 56 5 C55 10, 58 13, 55 17 C53 19, 49 19, 47 16 Z"
          fill="#f97316"
          stroke="#fbbf24"
          strokeWidth="0.9"
        />
        <path d="M48.5 16 C49.5 12, 52 10, 54.5 9 C54 12.5, 54.5 15, 52 17 Z" fill="#fef08a" />
      </svg>
    );
  }

  if (weapon.id === 'wp_wooden_spear') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        {/* Gnarled twisted dark wooden shaft */}
        <path
          d="M8 56 Q16 49 21 43 T34 30 T46 18"
          fill="none"
          stroke="#3e2d22"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <path
          d="M9 55 Q17 48 22 42 T35 29 T46 18"
          fill="none"
          stroke="#6b503c"
          strokeWidth="1.1"
          opacity="0.65"
        />
        {/* Signature curled root/twig loop on lower-mid shaft */}
        <path
          d="M22 40 C19 35, 23 31, 27 34 C29 36, 27 39, 24 38"
          fill="none"
          stroke="#2d1f17"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        {/* Carved wooden barbs below spearhead */}
        <path d="M42 22 L38 20 M44 20 L40 18 M46 18 L48 22" stroke="#2c1f17" strokeWidth="1.6" strokeLinecap="round" />
        {/* Sharpened dark wood/flint spearhead */}
        <polygon points="58,6 47,14 45,18 50,17" fill="#5b4d40" stroke="#241a13" strokeWidth="0.9" />
      </svg>
    );
  }

  if (weapon.id === 'wp_metal_spear' || weapon.meleeCategory === 'spear') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`mtsp_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="55%" stopColor="#b6c0cf" />
            <stop offset="100%" stopColor="#58616e" />
          </linearGradient>
        </defs>
        {/* Clean straight dark shaft */}
        <line x1="8" y1="56" x2="40" y2="24" stroke="#3c3027" strokeWidth="3.1" strokeLinecap="round" />
        <line x1="9" y1="55" x2="39" y2="25" stroke="#6d5948" strokeWidth="1.0" opacity="0.6" />
        {/* Dark metallic collar & tapered silver socket */}
        <line x1="38" y1="26" x2="43" y2="21" stroke="#374151" strokeWidth="4.6" strokeLinecap="round" />
        <line x1="42" y1="22" x2="46" y2="18" stroke="#cbd5e1" strokeWidth="3.2" strokeLinecap="round" />
        {/* Polished silver leaf-shaped blade */}
        <path
          d="M45 19 Q47 11 58 6 Q53 17 45 19 Z"
          fill={`url(#mtsp_${uid})`}
          stroke="#262c36"
          strokeWidth="0.9"
        />
        <line x1="46" y1="18" x2="55" y2="9" stroke="#ffffff" strokeWidth="1.0" opacity="0.8" />
      </svg>
    );
  }

  // ── 5 Common (Gray) Axes ──────────────────────────────────────────────────
  if (weapon.id === 'wp_blacksmith_axe') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        {/* Straight blackened iron shaft + protruding top nub */}
        <line x1="12" y1="56" x2="49" y2="15" stroke="#24272c" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="13" y1="55" x2="48" y2="16" stroke="#474e59" strokeWidth="1.2" opacity="0.7" />
        {/* Narrow curved utility blade (upper-left) */}
        <path
          d="M42 22 Q34 15 28 11 Q21 19 21 30 L27 32 Q28 24 37 25 Z"
          fill="#262a31"
          stroke="#111317"
          strokeWidth="1.0"
        />
        <path d="M28 11 Q21 19 21 30" fill="none" stroke="#9aa4b2" strokeWidth="1.3" />
        {/* Flared rear hammer counterweight (lower-right) */}
        <path
          d="M45 24 Q50 28 56 30 L50 38 Q46 33 41 29 Z"
          fill="#2b3038"
          stroke="#111317"
          strokeWidth="1.0"
        />
      </svg>
    );
  }

  if (weapon.id === 'wp_hand_axe') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`haxe_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d1d9e2" />
            <stop offset="45%" stopColor="#5b6472" />
            <stop offset="100%" stopColor="#262b33" />
          </linearGradient>
        </defs>
        {/* Short slightly curved dark wood handle */}
        <path
          d="M14 55 Q27 42 35 33 Q42 25 48 19"
          fill="none"
          stroke="#4b382a"
          strokeWidth="5.0"
          strokeLinecap="round"
        />
        <path
          d="M15 54 Q27 42 35 33 Q42 25 47 20"
          fill="none"
          stroke="#755b46"
          strokeWidth="1.5"
          opacity="0.65"
        />
        {/* Wedge / fan iron head with bright honed cutting edge */}
        <path
          d="M48 20 Q41 13 36 8 Q26 15 21 24 Q33 25 44 27 Z"
          fill={`url(#haxe_${uid})`}
          stroke="#161920"
          strokeWidth="1.0"
        />
        <path d="M36 8 Q26 15 21 24" fill="none" stroke="#f1f5f9" strokeWidth="1.7" />
        {/* Socket collar */}
        <rect
          x="42"
          y="17"
          width="7.5"
          height="9"
          rx="1.5"
          transform="rotate(-44 46 21)"
          fill="#2d333c"
          stroke="#14171c"
          strokeWidth="0.9"
        />
      </svg>
    );
  }

  if (weapon.id === 'wp_forked_hatchet') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        {/* Short curved dark handle */}
        <path
          d="M12 53 Q22 46 31 41 L37 37"
          fill="none"
          stroke="#4a3f34"
          strokeWidth="4.8"
          strokeLinecap="round"
        />
        {/* Decorative iron ferrule collar */}
        <circle cx="36" cy="37" r="4.2" fill="#3a4049" stroke="#14171c" strokeWidth="1.0" />
        {/* Sinister twin-forked wavy horns */}
        <path
          d="M37 36 Q49 32 54 22 Q56 14 44 10 Q38 8 34 6 Q36 13 43 16 Q49 19 46 25 Q42 29 36 27 Q31 23 26 18 Q28 25 32 30 Q35 33 35 37 Z"
          fill="#2a2e34"
          stroke="#111317"
          strokeWidth="1.0"
        />
        <path d="M34 6 Q40 10 47 13" fill="none" stroke="#94a3b8" strokeWidth="1.1" opacity="0.85" />
        <path d="M26 18 Q31 22 36 26" fill="none" stroke="#94a3b8" strokeWidth="1.1" opacity="0.85" />
      </svg>
    );
  }

  if (weapon.id === 'wp_woodcutter_axe') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`waxe_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#b8c2ce" />
            <stop offset="55%" stopColor="#464d57" />
            <stop offset="100%" stopColor="#23272e" />
          </linearGradient>
        </defs>
        {/* Long gently curved oak shaft */}
        <path
          d="M11 56 Q22 44 33 33 Q42 24 51 17"
          fill="none"
          stroke="#6b4a2e"
          strokeWidth="4.6"
          strokeLinecap="round"
        />
        {/* Dark leather grip wraps along lower/middle shaft */}
        <path
          d="M13 54 Q23 43 32 34"
          fill="none"
          stroke="#251f1b"
          strokeWidth="5.4"
          strokeLinecap="round"
        />
        <path
          d="M16 50 L20 52 M20 45 L24 47 M25 40 L29 42 M29 36 L33 38"
          stroke="#594a3e"
          strokeWidth="1.0"
          opacity="0.85"
        />
        {/* Rear straight lug */}
        <path d="M48 16 L54 12 L57 17 L51 21 Z" fill="#2d323a" stroke="#14171c" strokeWidth="0.9" />
        {/* Downward-tilted bearded axe head */}
        <path
          d="M49 17 Q42 11 36 7 Q25 14 20 27 L27 29 Q32 22 44 23 Z"
          fill={`url(#waxe_${uid})`}
          stroke="#14171c"
          strokeWidth="1.0"
        />
        <path d="M36 7 Q25 14 20 27" fill="none" stroke="#e2e8f0" strokeWidth="1.5" />
      </svg>
    );
  }

  if (weapon.id === 'wp_bone_axe') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`bnax_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e7e0d2" />
            <stop offset="52%" stopColor="#a89f91" />
            <stop offset="100%" stopColor="#57534e" />
          </linearGradient>
        </defs>
        <path d="M10 56 Q20 44 26 39 Q32 34 38 26 Q42 20 47 16" fill="none" stroke="#3b3532" strokeWidth="4.4" strokeLinecap="round" />
        <polygon points="8,58 14,50 17,53" fill="#292524" />
        {/* Curved rear dark horn */}
        <path d="M44 19 Q53 16 58 11 Q54 20 47 24 Z" fill="#292524" stroke="#111111" strokeWidth="0.9" />
        {/* Skull cluster head */}
        <path d="M42 21 Q38 8 26 10 Q16 14 19 25 Q24 33 36 31 Z" fill={`url(#bnax_${uid})`} stroke="#292524" strokeWidth="1.2" />
        <circle cx="26" cy="18" r="2.6" fill="#1c1917" />
        <circle cx="33" cy="21" r="2.3" fill="#1c1917" />
        <path d="M22 26 L26 24 L29 28 L33 25" fill="none" stroke="#292524" strokeWidth="1.1" />
      </svg>
    );
  }

  if (weapon.id === 'wp_frost_axe') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`frax_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f0f9ff" />
            <stop offset="45%" stopColor="#7dd3fc" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>
        <line x1="11" y1="56" x2="50" y2="17" stroke="#262b33" strokeWidth="3.8" strokeLinecap="round" />
        <polygon points="57,10 47,17 50,20" fill="#cbd5e1" stroke="#0f172a" strokeWidth="0.9" />
        <path d="M44 21 L34 6 L16 24 Q24 32 41 26 Z" fill={`url(#frax_${uid})`} stroke="#38bdf8" strokeWidth="1.1" />
        <path d="M34 6 L29 14 M22 18 L15 21 M25 27 L20 31" stroke="#e0f2fe" strokeWidth="1.4" strokeLinecap="round" />
        <rect x="44" y="21" width="6" height="6" transform="rotate(45 47 24)" fill="#334155" />
      </svg>
    );
  }

  if (weapon.id === 'wp_royal_axe') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`ryax_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#c29b52" />
            <stop offset="50%" stopColor="#5f503c" />
            <stop offset="100%" stopColor="#2c241b" />
          </linearGradient>
        </defs>
        <line x1="10" y1="56" x2="49" y2="17" stroke="#3a3228" strokeWidth="3.6" strokeLinecap="round" />
        {/* Double ornate symmetrical blades */}
        <path d="M42 20 Q34 8 24 8 Q18 16 24 25 Q32 28 40 24 Z" fill={`url(#ryax_${uid})`} stroke="#d4af37" strokeWidth="1" />
        <path d="M44 22 Q56 30 56 40 Q48 46 39 40 Q36 32 40 24 Z" fill={`url(#ryax_${uid})`} stroke="#d4af37" strokeWidth="1" />
        <circle cx="42" cy="22" r="4.5" fill="#c29b52" stroke="#3b2f12" strokeWidth="1" />
        <rect x="47" y="13" width="8" height="4" transform="rotate(45 51 15)" fill="#d4af37" stroke="#3b2f12" strokeWidth="0.8" />
      </svg>
    );
  }

  if (weapon.id === 'wp_great_mace') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`gmac_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="48%" stopColor="#334155" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
        </defs>
        <line x1="11" y1="55" x2="36" y2="30" stroke="#1e2228" strokeWidth="4.4" strokeLinecap="round" />
        <circle cx="10" cy="56" r="3.4" fill="#475569" stroke="#0f172a" strokeWidth="0.9" />
        {/* Large flanged mace head */}
        <path d="M31 28 L42 12 L52 12 L52 22 L36 33 Z" fill={`url(#gmac_${uid})`} stroke="#0f172a" strokeWidth="1.2" />
        <path d="M27 25 L48 16 M35 37 L48 16" stroke="#cbd5e1" strokeWidth="1.3" opacity="0.7" />
        <polygon points="56,8 48,13 51,16" fill="#cbd5e1" stroke="#0f172a" strokeWidth="0.8" />
      </svg>
    );
  }

  if (weapon.id === 'wp_morning_star') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <line x1="11" y1="55" x2="41" y2="25" stroke="#1e2025" strokeWidth="4" strokeLinecap="round" />
        {/* Spiked pommel */}
        <circle cx="11" cy="55" r="3.2" fill="#27272a" />
        <polygon points="5,59 9,53 11,57" fill="#64748b" />
        {/* Massive bristling spiked sphere */}
        <circle cx="43" cy="23" r="9" fill="#1e2025" stroke="#475569" strokeWidth="1" />
        <polygon points="43,5 40,15 46,15" fill="#94a3b8" />
        <polygon points="60,23 50,20 50,26" fill="#94a3b8" />
        <polygon points="55,10 47,16 50,20" fill="#cbd5e1" />
        <polygon points="31,11 36,19 40,16" fill="#cbd5e1" />
        <polygon points="54,35 46,29 50,26" fill="#94a3b8" />
        <polygon points="43,40 40,31 46,31" fill="#64748b" />
      </svg>
    );
  }

  if (weapon.id === 'wp_mining_pickaxe') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`mpick_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="48%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
        </defs>
        {/* Slight curved dark iron/wood mining shaft */}
        <path d="M12 56 Q28 40 43 24 Q45 22 48 19" fill="none" stroke="#362c26" strokeWidth="4.2" strokeLinecap="round" />
        <line x1="12" y1="56" x2="43" y2="24" stroke="#1e232a" strokeWidth="1.2" opacity="0.55" />
        {/* Iron collar */}
        <circle cx="44" cy="22" r="4.6" fill="#2c333d" stroke="#11151a" strokeWidth="1" />
        {/* Top small spike */}
        <polygon points="55,10 46,19 48,22" fill="#94a3b8" stroke="#14171c" strokeWidth="0.9" />
        {/* Curved downward pick spike (-X) */}
        <path d="M42 20 Q34 10 19 8 Q28 16 39 24 Z" fill={`url(#mpick_${uid})`} stroke="#0f172a" strokeWidth="1" />
        {/* Back hammer block (+X) */}
        <path d="M46 25 L54 32 L49 37 L42 29 Z" fill="#3b424d" stroke="#14171c" strokeWidth="1" />
      </svg>
    );
  }

  if (weapon.id === 'wp_stone_hammer') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`shmr_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#9ca3af" />
            <stop offset="48%" stopColor="#52525b" />
            <stop offset="100%" stopColor="#27272a" />
          </linearGradient>
        </defs>
        {/* Reinforced thick shaft */}
        <line x1="11" y1="56" x2="39" y2="28" stroke="#3f332c" strokeWidth="4.6" strokeLinecap="round" />
        <line x1="33" y1="34" x2="39" y2="28" stroke="#52525b" strokeWidth="6" strokeLinecap="butt" />
        {/* Massive carved stone block head */}
        <path
          d="M27 17 L41 6 Q46 5 52 11 L57 18 Q59 23 55 27 L41 37 Q36 39 31 32 L25 25 Q23 20 27 17 Z"
          fill={`url(#shmr_${uid})`}
          stroke="#18181b"
          strokeWidth="1.2"
        />
        {/* Subtle stone chisel cracks */}
        <path d="M35 16 L43 22 L40 29 M46 13 L51 20" fill="none" stroke="#1f2024" strokeWidth="1" strokeLinecap="round" opacity="0.65" />
      </svg>
    );
  }

  if (weapon.id === 'wp_long_metal_axe') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`lmaxe_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#cbd5e1" />
            <stop offset="35%" stopColor="#475569" />
            <stop offset="100%" stopColor="#181b20" />
          </linearGradient>
        </defs>
        {/* Extra-long blackened metal shaft */}
        <line x1="6" y1="58" x2="52" y2="12" stroke="#1f2329" strokeWidth="3.6" strokeLinecap="round" />
        {/* Top needle spike */}
        <polygon points="58,6 50,12 52,14" fill="#94a3b8" stroke="#11151a" strokeWidth="0.8" />
        {/* Wide bearded blade */}
        <path
          d="M47 16 Q38 11 33 7 Q22 16 19 30 Q26 31 36 27 L45 20 Z"
          fill={`url(#lmaxe_${uid})`}
          stroke="#111418"
          strokeWidth="1.0"
        />
        <path d="M33 7 Q22 16 19 30" fill="none" stroke="#e2e8f0" strokeWidth="1.5" />
        <path d="M48 18 L53 23 L50 26 L45 21 Z" fill="#2d323a" stroke="#111418" strokeWidth="0.9" />
      </svg>
    );
  }

  if (weapon.id === 'wp_sacred_axe') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`saxe_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="35%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#94a3b8" />
          </linearGradient>
        </defs>
        {/* Ornate dark-gold shaft */}
        <line x1="12" y1="56" x2="48" y2="20" stroke="#3c342b" strokeWidth="3.8" strokeLinecap="round" />
        <circle cx="43" cy="25" r="4.2" fill="#d4af37" stroke="#523f12" strokeWidth="0.9" />
        {/* Huge hollow silver crescent ring with gold outer edge */}
        <path
          d="M42 22 Q32 4 14 14 Q6 28 20 41 Q33 44 42 28 Z"
          fill={`url(#saxe_${uid})`}
          stroke="#d4af37"
          strokeWidth="1.6"
        />
        <circle cx="26" cy="26" r="8.2" fill="#0f1115" stroke="#fef08a" strokeWidth="1.1" />
        {/* Filigree spokes */}
        <line x1="26" y1="18" x2="26" y2="34" stroke="#e2e8f0" strokeWidth="1.1" />
        <line x1="18" y1="26" x2="34" y2="26" stroke="#e2e8f0" strokeWidth="1.1" />
        <polygon points="56,12 46,20 48,22" fill="#fef08a" stroke="#713f12" strokeWidth="0.8" />
      </svg>
    );
  }

  if (weapon.id === 'wp_double_bladed_axe') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`dbaxe_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#64748b" />
            <stop offset="50%" stopColor="#262930" />
            <stop offset="100%" stopColor="#0f1115" />
          </linearGradient>
        </defs>
        {/* Ribbed black shaft */}
        <line x1="11" y1="56" x2="50" y2="17" stroke="#1f2329" strokeWidth="4.2" strokeLinecap="round" />
        <polygon points="57,10 47,18 50,21" fill="#94a3b8" stroke="#0f172a" strokeWidth="0.9" />
        {/* Left half-moon blade */}
        <path
          d="M44 21 Q38 11 40 5 Q24 9 18 25 Q26 27 40 24 Z"
          fill={`url(#dbaxe_${uid})`}
          stroke="#0f172a"
          strokeWidth="1.0"
        />
        <path d="M40 5 Q24 9 18 25" fill="none" stroke="#cbd5e1" strokeWidth="1.4" />
        {/* Symmetrical right half-moon blade */}
        <path
          d="M45 22 Q55 28 59 26 Q55 42 39 48 Q37 40 42 26 Z"
          fill={`url(#dbaxe_${uid})`}
          stroke="#0f172a"
          strokeWidth="1.0"
        />
        <path d="M59 26 Q55 42 39 48" fill="none" stroke="#cbd5e1" strokeWidth="1.4" />
      </svg>
    );
  }

  if (weapon.id === 'wp_battle_axe' || weapon.meleeCategory === 'axe') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`baxe_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e2e8f0" />
            <stop offset="42%" stopColor="#6b7585" />
            <stop offset="100%" stopColor="#262b33" />
          </linearGradient>
        </defs>
        {/* Straight reinforced dark war shaft + pommel */}
        <line x1="12" y1="56" x2="48" y2="20" stroke="#252930" strokeWidth="4.4" strokeLinecap="round" />
        <circle cx="11" cy="57" r="3.1" fill="#3b424d" stroke="#13161b" strokeWidth="0.9" />
        {/* Pointed top spike */}
        <polygon points="56,12 46,19 49,22" fill="#cbd5e1" stroke="#1b2028" strokeWidth="0.8" />
        {/* Broad imposing half-moon crescent blade */}
        <path
          d="M44 21 Q38 11 42 5 Q24 9 16 26 Q23 30 39 27 Z"
          fill={`url(#baxe_${uid})`}
          stroke="#14171c"
          strokeWidth="1.0"
        />
        <path d="M42 5 Q24 9 16 26" fill="none" stroke="#f8fafc" strokeWidth="1.8" />
        {/* Sturdy curved rear counterweight lug */}
        <path
          d="M45 23 L52 29 Q52 34 45 36 L41 31 Z"
          fill="#353b45"
          stroke="#14171c"
          strokeWidth="0.95"
        />
      </svg>
    );
  }

  // 5 Uncommon (Green) Swords — faithful Dark Fantasy vector silhouettes
  if (weapon.id === 'wp_black_curved_sword') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`bcs_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6c696d" />
            <stop offset="45%" stopColor="#3c393d" />
            <stop offset="100%" stopColor="#1b191d" />
          </linearGradient>
        </defs>
        {/* Subtle smoky obsidian aura */}
        <path
          d="M11 54 Q23 36 42 20"
          fill="none"
          stroke="#a1a1aa"
          strokeWidth="8"
          strokeLinecap="round"
          opacity="0.16"
        />
        {/* Curved blackened blade with 3 deep serrated hooked notches near hooked tip */}
        <path
          d="M42 20 L38 18 L34 23 Q22 33 13 42 Q8 49 8 56 Q13 51 16 49 Q14 52 17 53 Q19 48 22 47 Q20 44 25 42 Q23 40 27 38 Q33 32 41 26 L44 23 Z"
          fill={`url(#bcs_${uid})`}
          stroke="#111114"
          strokeWidth="1.05"
        />
        <path d="M40 20 Q23 33 12 43 Q9 48 9 54" fill="none" stroke="#9ca3af" strokeWidth="1.15" opacity="0.7" />
        {/* Scrolled dark crossguard with center medallion */}
        <path
          d="M36 14 Q41 13 44 19 Q49 23 48 28"
          fill="none"
          stroke="#27262a"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <circle cx="43" cy="20" r="2.7" fill="#52525b" stroke="#18181b" strokeWidth="0.9" />
        {/* Ringed dark grip & rosette wheel pommel */}
        <line x1="45" y1="18" x2="53" y2="10" stroke="#232226" strokeWidth="4.0" strokeLinecap="round" />
        <line x1="46" y1="17" x2="52" y2="11" stroke="#52525b" strokeWidth="1.4" strokeDasharray="1.8 1.8" />
        <circle cx="55" cy="8" r="4.0" fill="#2e2d32" stroke="#71717a" strokeWidth="1.0" />
        <circle cx="55" cy="8" r="1.4" fill="#18181b" />
      </svg>
    );
  }

  if (weapon.id === 'wp_royal_rapier') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`rrp_${uid}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#64748b" />
            <stop offset="55%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#f8fafc" />
          </linearGradient>
        </defs>
        {/* Ultra-slender long thrusting needle blade */}
        <polygon
          points="7,57 38,24 40,26 8,58"
          fill={`url(#rrp_${uid})`}
          stroke="#1e293b"
          strokeWidth="0.85"
        />
        {/* Ornate closed sweeping knuckle-bow guard */}
        <path
          d="M44 26 Q37 25 38 19 Q40 12 49 12"
          fill="none"
          stroke="#525866"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path d="M36 25 Q39 22 41 25" fill="none" stroke="#94a3b8" strokeWidth="1.2" />
        {/* Slender royal grip */}
        <line x1="40" y1="24" x2="49" y2="15" stroke="#333842" strokeWidth="3.0" strokeLinecap="round" />
        <circle cx="44" cy="20" r="1.9" fill="#64748b" />
        {/* Signature long twisted spiral pommel spire */}
        <path
          d="M49 15 Q52 14 52 11 Q55 10 55 7 Q58 6 59 4"
          fill="none"
          stroke="#cbd5e1"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <line x1="49" y1="15" x2="58" y2="6" stroke="#64748b" strokeWidth="1.0" />
      </svg>
    );
  }

  if (weapon.id === 'wp_bone_sword') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        {/* Ribbed dark bone hilt & jagged pommel */}
        <line x1="44" y1="20" x2="55" y2="9" stroke="#3f3732" strokeWidth="3.8" strokeLinecap="round" />
        <line x1="45" y1="19" x2="54" y2="10" stroke="#7c7065" strokeWidth="1.3" strokeDasharray="1.8 1.6" />
        <polygon points="57,7 54,11 52,8 55,6" fill="#6b5f55" stroke="#1c1917" strokeWidth="0.8" />
        {/* Flared skeletal bone crossguard */}
        <path
          d="M37 14 Q42 19 44 22 Q47 24 51 28 L47 28 Q43 26 39 26 Q38 22 36 17 Z"
          fill="#63584f"
          stroke="#1c1917"
          strokeWidth="0.95"
        />
        {/* Central bone spine blade */}
        <polygon
          points="9,55 15,47 39,22 42,25 18,50"
          fill="#574e47"
          stroke="#1c1917"
          strokeWidth="0.95"
        />
        {/* Sharp outward-angled bone spikes along both edges (longer near tip!) */}
        <path
          d="M35 26 L31 23 M38 29 L41 33 M30 31 L25 27 M33 34 L37 39 M25 36 L19 31 M28 39 L33 45 M20 41 L12 35 M23 44 L29 51 M16 46 L7 40 M19 49 L25 56"
          stroke="#a89f94"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (weapon.id === 'wp_scimitar') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`scm_${uid}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="50%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#64748b" />
          </linearGradient>
        </defs>
        {/* Clean curved steel scimitar blade */}
        <path
          d="M42 20 Q28 33 17 44 Q11 50 8 58 Q15 53 20 48 L22 45 Q31 35 45 23 Z"
          fill={`url(#scm_${uid})`}
          stroke="#1e293b"
          strokeWidth="0.95"
        />
        <path d="M43 21 Q27 35 16 46 Q11 51 9 56" fill="none" stroke="#f8fafc" strokeWidth="1.15" opacity="0.85" />
        {/* Pointed 4-point star / cruciform crossguard */}
        <polygon
          points="38,14 44,19 49,15 45,21 51,27 44,23 39,26 42,20"
          fill="#8c867a"
          stroke="#27272a"
          strokeWidth="0.85"
        />
        {/* Slightly back-curved slim grip & knob pommel */}
        <path d="M45 19 Q51 14 55 8" fill="none" stroke="#3b312c" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="56" cy="7" r="2.6" fill="#8c867a" stroke="#27272a" strokeWidth="0.85" />
      </svg>
    );
  }

  if (weapon.id === 'wp_the_hook') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`thk_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#60a5fa" />
            <stop offset="48%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
        </defs>
        {/* Compact ribbed grip & tiered pommel */}
        <line x1="47" y1="16" x2="55" y2="8" stroke="#475569" strokeWidth="3.6" strokeLinecap="round" />
        <circle cx="56" cy="7" r="2.8" fill="#64748b" stroke="#1e293b" strokeWidth="0.85" />
        {/* Short curled crossguard */}
        <path d="M42 12 Q47 16 50 21" fill="none" stroke="#64748b" strokeWidth="2.8" strokeLinecap="round" />
        {/* Extreme S-to-C dark steel hook blade */}
        <path
          d="M45 15 Q35 20 35 29 Q35 39 39 45 Q42 52 34 56 Q22 60 11 49 Q17 55 28 53 Q37 50 35 42 Q32 34 32 27 Q32 18 47 19 Z"
          fill={`url(#thk_${uid})`}
          stroke="#0f172a"
          strokeWidth="0.95"
        />
        {/* Subtle cool-blue metallic sheen along inner bevel */}
        <path
          d="M44 17 Q34 21 34 29 Q34 38 38 45 Q40 51 32 54 Q23 57 14 51"
          fill="none"
          stroke="#60a5fa"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.88"
        />
      </svg>
    );
  }

  if (weapon.id === 'wp_zweihander') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`zwei_${uid}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="52%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
        </defs>
        {/* Extra-long slim dark steel greatsword blade */}
        <polygon points="5,59 9,53 41,21 44,24 12,56" fill={`url(#zwei_${uid})`} stroke="#1e293b" strokeWidth="0.9" />
        <line x1="9" y1="55" x2="40" y2="24" stroke="#cbd5e1" strokeWidth="0.9" opacity="0.72" />
        {/* Twin parrying flukes (hooks) along ricasso */}
        <path d="M32 25 L26 23 L35 28 M39 32 L41 38 L36 29" fill="none" stroke="#475569" strokeWidth="2.0" strokeLinecap="round" strokeLinejoin="round" />
        {/* Side rings & wide curved crossguard */}
        <circle cx="40.5" cy="21.5" r="2.2" fill="none" stroke="#94a3b8" strokeWidth="1.15" />
        <circle cx="43.5" cy="24.5" r="2.2" fill="none" stroke="#94a3b8" strokeWidth="1.15" />
        <path d="M33 13 Q42 20 51 31" fill="none" stroke="#475569" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M33 13 Q42 20 51 31" fill="none" stroke="#cbd5e1" strokeWidth="0.9" strokeLinecap="round" opacity="0.6" />
        {/* Long two-handed dark handle & flared pommel */}
        <line x1="44" y1="20" x2="56" y2="8" stroke="#27272a" strokeWidth="3.8" strokeLinecap="round" />
        <polygon points="55,6 60,4 58,9 54,10" fill="#64748b" stroke="#18181b" strokeWidth="0.8" />
      </svg>
    );
  }

  if (weapon.id === 'wp_katana') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`kat_${uid}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#e2e8f0" />
            <stop offset="50%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>
        {/* Sleek gently curved single-edged katana blade */}
        <path
          d="M6 58 Q22 40 42 21 L44 23 Q24 43 10 58 Z"
          fill={`url(#kat_${uid})`}
          stroke="#1e293b"
          strokeWidth="0.85"
        />
        <path d="M8 56 Q23 40 42 22" fill="none" stroke="#f8fafc" strokeWidth="1.0" opacity="0.82" />
        {/* Small circular dark tsuba */}
        <ellipse cx="43.5" cy="21" rx="2.2" ry="4.4" transform="rotate(-45 43.5 21)" fill="#3f3f46" stroke="#18181b" strokeWidth="0.9" />
        {/* Long dark wrapped tsuka handle */}
        <line x1="45.5" y1="19" x2="57" y2="7.5" stroke="#27272a" strokeWidth="3.9" strokeLinecap="round" />
        <line x1="46.5" y1="18" x2="56" y2="8.5" stroke="#52525b" strokeWidth="1.5" strokeDasharray="1.8 1.8" />
      </svg>
    );
  }

  if (weapon.id === 'wp_eel_tooth_sword') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`eel_${uid}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="48%" stopColor="#334155" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
        </defs>
        {/* Electric aura glow */}
        <path d="M10 56 Q6 42 22 39 Q34 36 42 24" fill="none" stroke="#38bdf8" strokeWidth="5.5" strokeLinecap="round" opacity="0.22" />
        {/* Dark organic S-curved hooked blade */}
        <path
          d="M14 58 C6 51, 5 39, 17 37 C27 36, 33 32, 41 21 L44 24 C36 36, 28 42, 19 42 C12 43, 12 49, 17 55 Z"
          fill={`url(#eel_${uid})`}
          stroke="#0f172a"
          strokeWidth="0.95"
        />
        {/* Inner barb spine & needle eel teeth inside hook */}
        <path d="M28 40 L25 46 L31 41" fill="#475569" stroke="#0f172a" strokeWidth="0.7" />
        <line x1="12" y1="45" x2="18" y2="43" stroke="#93c5fd" strokeWidth="1.15" strokeLinecap="round" />
        <line x1="11.5" y1="49" x2="19.5" y2="46" stroke="#bae6fd" strokeWidth="1.25" strokeLinecap="round" />
        <line x1="13" y1="53" x2="21.5" y2="49" stroke="#7dd3fc" strokeWidth="1.15" strokeLinecap="round" />
        {/* Organic dark grip & hooked claw pommel */}
        <line x1="42" y1="22" x2="54" y2="10" stroke="#1e293b" strokeWidth="3.1" strokeLinecap="round" />
        <path d="M53 11 Q58 10 59 4 Q55 8 51 10 Z" fill="#475569" stroke="#0f172a" strokeWidth="0.85" />
      </svg>
    );
  }

  if (weapon.id === 'wp_golden_cross_sword') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`gcs_${uid}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="45%" stopColor="#c89b44" />
            <stop offset="100%" stopColor="#7c5a21" />
          </linearGradient>
        </defs>
        {/* Warm sacred light aura */}
        <line x1="12" y1="52" x2="43" y2="21" stroke="#fde68a" strokeWidth="6.5" strokeLinecap="round" opacity="0.18" />
        {/* Straight ornate aged-gold blade */}
        <polygon points="7,57 11,49 41,19 45,23 15,53" fill={`url(#gcs_${uid})`} stroke="#452c0c" strokeWidth="0.95" />
        <line x1="11" y1="53" x2="42" y2="22" stroke="#fef3c7" strokeWidth="1.1" opacity="0.85" />
        {/* Prominent circular solar-cross emblem near blade tip */}
        <circle cx="19" cy="45" r="5.2" fill="#8f6b29" stroke="#fde68a" strokeWidth="1.35" />
        <line x1="19" y1="40.6" x2="19" y2="49.4" stroke="#fef3c7" strokeWidth="1.3" />
        <line x1="14.6" y1="45" x2="23.4" y2="45" stroke="#fef3c7" strokeWidth="1.3" />
        {/* Gothic arched crossguard with subtle hanging fringe */}
        <path d="M34 14 Q43 19 50 30" fill="none" stroke="#d4af37" strokeWidth="3.1" strokeLinecap="round" />
        <path d="M36 17 L35 20 M40 20 L39 23 M44 24 L43 27" stroke="#f5d996" strokeWidth="1.1" strokeLinecap="round" />
        {/* Dark bronze grip & teardrop finial pommel */}
        <line x1="44" y1="20" x2="54" y2="10" stroke="#5c4018" strokeWidth="3.6" strokeLinecap="round" />
        <circle cx="55.5" cy="8.5" r="2.9" fill="#d4af37" stroke="#452c0c" strokeWidth="0.85" />
      </svg>
    );
  }

  if (weapon.id === 'wp_frozen_rapier') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={`frp_${uid}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#e0f2fe" />
            <stop offset="50%" stopColor="#bae6fd" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
        </defs>
        {/* Frost shimmer halo */}
        <line x1="8" y1="56" x2="43" y2="21" stroke="#7dd3fc" strokeWidth="5.5" strokeLinecap="round" opacity="0.22" />
        {/* Ultra-slim frosted needle rapier blade */}
        <polygon points="5,59 9,53 42,20 44,22 11,55" fill={`url(#frp_${uid})`} stroke="#0c4a6e" strokeWidth="0.75" />
        <line x1="7" y1="57" x2="42" y2="22" stroke="#f0f9ff" strokeWidth="0.9" opacity="0.9" />
        {/* Ice crystal barbs near ricasso */}
        <polygon points="36,24 31,21 34,27" fill="#e0f2fe" stroke="#0284c7" strokeWidth="0.7" />
        <polygon points="40,28 43,33 37,30" fill="#bae6fd" stroke="#0284c7" strokeWidth="0.7" />
        {/* Ornate frosted shell cup guard & sweeping knuckle bow */}
        <path d="M36 16 Q44 19 48 28 Q42 26 36 16 Z" fill="#cbd5e1" stroke="#0369a1" strokeWidth="0.9" />
        <path d="M47 26 Q55 21 55 11" fill="none" stroke="#93c5fd" strokeWidth="1.5" strokeLinecap="round" />
        {/* Pale silver grip & icy faceted pommel */}
        <line x1="44" y1="20" x2="54" y2="10" stroke="#64748b" strokeWidth="3.1" strokeLinecap="round" />
        <polygon points="55,6 58,9 55,12 52,9" fill="#e0f2fe" stroke="#0369a1" strokeWidth="0.85" />
      </svg>
    );
  }

  // Straight Sword & Greatsword (signature angled runic blade matching reference!)
  const isGreat = weapon.meleeCategory === 'greatsword';
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`sw_${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f3ede0" />
          <stop offset="48%" stopColor="#9aa0ab" />
          <stop offset="100%" stopColor="#464b56" />
        </linearGradient>
      </defs>
      {/* Elemental aura along blade */}
      {weapon.element !== 'physical' && (
        <line x1="25" y1="39" x2="50" y2="14" stroke={glow} strokeWidth={isGreat ? 10 : 7.5} strokeLinecap="round" opacity="0.2" />
      )}
      {/* Blade */}
      <polygon
        points={isGreat ? '55,9 44,12 20,36 28,44 52,20' : '54,10 45,13 22,36 28,42 51,19'}
        fill={`url(#sw_${uid})`}
        stroke="#22252c"
        strokeWidth="1"
      />
      {/* Central runic fuller */}
      <line
        x1="27"
        y1="37"
        x2="49"
        y2="15"
        stroke={weapon.element !== 'physical' ? glow : '#e6dfd0'}
        strokeWidth={isGreat ? 2.4 : 1.8}
        strokeLinecap="round"
        opacity="0.92"
      />
      {/* Ornate Crossguard */}
      <path
        d="M17 31 L33 47 L30 50 L14 34 Z"
        fill="#b89452"
        stroke="#4a3617"
        strokeWidth="0.9"
      />
      <circle cx="24" cy="40" r="2.6" fill={glow} stroke="#3c2a12" strokeWidth="0.8" />
      {/* Grip & Pommel */}
      <line x1="22" y1="42" x2="12" y2="52" stroke="#4a3120" strokeWidth="4.2" strokeLinecap="round" />
      <line x1="21" y1="43" x2="13" y2="51" stroke="#7c5638" strokeWidth="1.5" strokeDasharray="2 2" />
      <circle cx="11" cy="53" r="3.2" fill="#d3b26e" stroke="#4a3617" strokeWidth="0.9" />
    </svg>
  );
};

export const RingArtwork: React.FC<{ ring: RingItem; className?: string }> = ({
  ring,
  className = 'w-full h-full',
}) => {
  const gem = RING_GEM_COLOR[ring.effect] ?? '#f59e0b';
  const uid = ring.id.replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`rg_${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f4dfa8" />
          <stop offset="50%" stopColor="#c89e4c" />
          <stop offset="100%" stopColor="#6f5020" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="36" r="15" fill="none" stroke={`url(#rg_${uid})`} strokeWidth="5.5" />
      <circle cx="32" cy="36" r="15" fill="none" stroke="#3c2a10" strokeWidth="0.9" />
      <circle cx="32" cy="20" r="9" fill={gem} opacity="0.22" />
      <polygon points="32,12 39,20 32,27 25,20" fill={gem} stroke="#f3e2b5" strokeWidth="1.4" />
      <polygon points="32,14 35,20 32,22 29,20" fill="#ffffff" opacity="0.55" />
    </svg>
  );
};

export const CosmeticArtwork: React.FC<{ cosmetic: CosmeticItem; className?: string }> = ({
  cosmetic,
  className = 'w-full h-full',
}) => {
  const accent =
    cosmetic.biome === 'plains'
      ? '#d8b45c'
      : cosmetic.biome === 'swamp'
      ? '#7cc64a'
      : cosmetic.biome === 'frost'
      ? '#7dd3fc'
      : '#f97316';

  if (cosmetic.slot === 'head') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <path
          d="M19 36 C19 18, 25 12, 32 12 C39 12, 45 18, 45 36 L47 48 L32 53 L17 48 Z"
          fill="#7f858f"
          stroke="#252830"
          strokeWidth="1.4"
        />
        <path d="M22 26 C26 23, 38 23, 42 26 L43 35 L21 35 Z" fill="#3a3f4a" />
        <line x1="25" y1="30" x2="39" y2="30" stroke="#111318" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M24 17 Q32 9 40 17" fill="none" stroke={accent} strokeWidth="2.6" strokeLinecap="round" />
        <line x1="32" y1="12" x2="32" y2="48" stroke="#cfd4dc" strokeWidth="1" opacity="0.5" />
      </svg>
    );
  }
  if (cosmetic.slot === 'cloak') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <path
          d="M21 15 L43 15 L50 51 L32 46 L14 51 Z"
          fill="#4a382c"
          stroke="#211813"
          strokeWidth="1.4"
        />
        <path d="M24 16 L40 16 L44 48 L32 44 L20 48 Z" fill={accent} opacity="0.34" />
        <path d="M18 17 Q32 24 46 17" fill="none" stroke="#d5b36d" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="32" cy="20" r="3.4" fill="#d5b36d" stroke="#473314" strokeWidth="0.9" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path d="M12 36 C12 21, 20 16, 28 20 L27 38 L13 43 Z" fill="#7c828d" stroke="#24272f" strokeWidth="1.3" />
      <path d="M52 36 C52 21, 44 16, 36 20 L37 38 L51 43 Z" fill="#7c828d" stroke="#24272f" strokeWidth="1.3" />
      <path d="M14 27 Q21 22 27 26" fill="none" stroke={accent} strokeWidth="2.2" />
      <path d="M50 27 Q43 22 37 26" fill="none" stroke={accent} strokeWidth="2.2" />
      <line x1="27" y1="26" x2="37" y2="26" stroke="#c8a86b" strokeWidth="2.4" />
    </svg>
  );
};

export const ConsumableArtwork: React.FC<{ type: ConsumableType; className?: string }> = ({
  type,
  className = 'w-full h-full',
}) => {
  if (type === 'arcane_bomb') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <circle cx="32" cy="36" r="16" fill="#2c2040" stroke="#9d6ef5" strokeWidth="1.8" />
        <circle cx="32" cy="36" r="9.5" fill="#7c3aed" opacity="0.65" />
        <circle cx="29" cy="32" r="4" fill="#e9d5ff" opacity="0.8" />
        <rect x="28" y="16" width="8" height="6" rx="1.5" fill="#c8a86b" />
        <path d="M32 16 Q38 9 44 12" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
        <circle cx="45" cy="12" r="3" fill="#fde047" />
      </svg>
    );
  }
  const liquid =
    type === 'hp_potion' ? '#b91c1c' : type === 'mp_potion' ? '#1d4ed8' : '#15803d';
  const bright =
    type === 'hp_potion' ? '#f87171' : type === 'mp_potion' ? '#60a5fa' : '#4ade80';
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="27" y="11" width="10" height="6" rx="1.5" fill="#9a7242" />
      <path
        d="M27 17 L37 17 L37 25 L47 39 C49 44, 46 51, 39 51 L25 51 C18 51, 15 44, 17 39 L27 25 Z"
        fill="rgba(220, 228, 240, 0.14)"
        stroke="#c9bfa8"
        strokeWidth="1.5"
      />
      <path
        d="M20 38 C24 35, 40 35, 44 38 L45 41 C47 45, 44 49, 39 49 L25 49 C20 49, 17 45, 19 41 Z"
        fill={liquid}
      />
      <ellipse cx="32" cy="38" rx="11" ry="2.2" fill={bright} opacity="0.72" />
      <path d="M23 34 L27 27" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
};

export const OffhandArtwork: React.FC<{ classId: HeroClassId; className?: string }> = ({
  classId,
  className = 'w-full h-full',
}) => {
  if (classId === 'warrior' || classId === 'paladin') {
    const trim = classId === 'paladin' ? '#e3bd64' : '#a7aeb8';
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <path
          d="M17 14 L47 14 L46 35 C45 45, 37 51, 32 54 C27 51, 19 45, 18 35 Z"
          fill="#4a4e57"
          stroke={trim}
          strokeWidth="2.4"
        />
        <path d="M32 18 L32 49" stroke={trim} strokeWidth="2" opacity="0.75" />
        <path d="M21 28 L43 28" stroke={trim} strokeWidth="2" opacity="0.75" />
        <circle cx="32" cy="28" r="3.2" fill={trim} />
      </svg>
    );
  }
  if (classId === 'ninja') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <polygon points="48,14 25,35 29,39 50,17" fill="#9ca3af" stroke="#252830" strokeWidth="1" />
        <line x1="23" y1="32" x2="32" y2="41" stroke="#c8a86b" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="26" y1="38" x2="17" y2="47" stroke="#3f2b22" strokeWidth="3.2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className={`${className} opacity-25`} aria-hidden="true">
      <path
        d="M18 16 L46 16 L45 35 C44 44, 37 49, 32 52 C27 49, 20 44, 19 35 Z"
        fill="none"
        stroke="#c8a86b"
        strokeWidth="1.8"
        strokeDasharray="3 2"
      />
    </svg>
  );
};

export const SpecialSlotArtwork: React.FC<{ classId: HeroClassId; className?: string }> = ({
  classId,
  className = 'w-full h-full',
}) => {
  if (classId === 'mage' || classId === 'pyromancer') {
    const c = classId === 'pyromancer' ? '#fb923c' : '#60a5fa';
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <circle cx="32" cy="32" r="15" fill={c} opacity="0.16" />
        <polygon points="32,13 44,32 32,51 20,32" fill="none" stroke="#d8b975" strokeWidth="1.8" />
        <circle cx="32" cy="32" r="7" fill={c} opacity="0.88" stroke="#f5e6c4" strokeWidth="1.2" />
      </svg>
    );
  }
  // Crossbow / Ranged ready silhouette (like reference Range Weapon slot)
  return (
    <svg viewBox="0 0 64 64" className={`${className} opacity-35`} aria-hidden="true">
      <path d="M18 22 Q32 14 48 34" fill="none" stroke="#c8a86b" strokeWidth="2" strokeLinecap="round" />
      <line x1="16" y1="46" x2="46" y2="18" stroke="#c8a86b" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="18" y1="22" x2="29" y2="34" stroke="#c8a86b" strokeWidth="1.2" />
      <line x1="48" y1="34" x2="29" y2="34" stroke="#c8a86b" strokeWidth="1.2" />
    </svg>
  );
};

/** Subtle silhouette icons for empty right-column armor & accessory slots */
export const EmptyArmorSilhouette: React.FC<{
  kind: 'helm' | 'amulet' | 'chest' | 'gauntlets' | 'greaves';
  className?: string;
}> = ({ kind, className = 'w-7 h-7 sm:w-9 sm:h-9' }) => {
  const stroke = 'rgba(200, 168, 107, 0.32)';
  if (kind === 'helm') {
    return (
      <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
        <path
          d="M14 28 C14 14, 19 9, 24 9 C29 9, 34 14, 34 28 L36 37 L24 40 L12 37 Z"
          fill="rgba(200,168,107,0.06)"
          stroke={stroke}
          strokeWidth="1.6"
        />
        <line x1="18" y1="23" x2="30" y2="23" stroke={stroke} strokeWidth="1.8" />
      </svg>
    );
  }
  if (kind === 'amulet') {
    return (
      <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
        <path d="M15 10 Q24 22 33 10" fill="none" stroke={stroke} strokeWidth="1.5" />
        <polygon
          points="24,18 32,28 24,38 16,28"
          fill="rgba(200,168,107,0.06)"
          stroke={stroke}
          strokeWidth="1.6"
        />
        <circle cx="24" cy="28" r="3" fill="none" stroke={stroke} strokeWidth="1.3" />
      </svg>
    );
  }
  if (kind === 'chest') {
    return (
      <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
        <path
          d="M15 11 L20 14 L28 14 L33 11 L39 18 L34 24 L33 38 L15 38 L14 24 L9 18 Z"
          fill="rgba(200,168,107,0.06)"
          stroke={stroke}
          strokeWidth="1.6"
        />
      </svg>
    );
  }
  if (kind === 'gauntlets') {
    return (
      <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
        <path
          d="M16 38 L14 23 L17 13 L21 13 L21 20 L24 11 L28 11 L28 20 L31 14 L35 16 L33 27 L31 38 Z"
          fill="rgba(200,168,107,0.06)"
          stroke={stroke}
          strokeWidth="1.5"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path
        d="M15 10 L22 10 L21 31 L23 38 L13 38 L14 28 Z M26 10 L33 10 L34 28 L35 38 L25 38 L27 31 Z"
        fill="rgba(200,168,107,0.06)"
        stroke={stroke}
        strokeWidth="1.5"
      />
    </svg>
  );
};

export const SkillSigilArt: React.FC<{ kind: 'primary' | 'secondary' | 'special'; className?: string }> = ({
  kind,
  className = 'w-6 h-6 sm:w-7 sm:h-7',
}) => {
  if (kind === 'primary') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path d="M7 25 Q18 8 29 12" fill="none" stroke="#e5d5b5" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M10 28 L26 11" stroke="#c8a86b" strokeWidth="2.1" strokeLinecap="round" />
        <circle cx="26" cy="11" r="2.2" fill="#f5e1ae" />
      </svg>
    );
  }
  if (kind === 'secondary') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path
          d="M10 8 L26 8 L25 20 C24 25, 20 28, 18 30 C16 28, 12 25, 11 20 Z"
          fill="rgba(200, 168, 107, 0.14)"
          stroke="#d8c8a8"
          strokeWidth="1.6"
        />
        <line x1="18" y1="11" x2="18" y2="26" stroke="#c8a86b" strokeWidth="1.3" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <polygon
        points="18,6 28,18 18,30 8,18"
        fill="rgba(200, 168, 107, 0.1)"
        stroke="rgba(216, 200, 168, 0.65)"
        strokeWidth="1.4"
      />
      <circle cx="18" cy="18" r="3.2" fill="#c8a86b" opacity="0.85" />
    </svg>
  );
};

export const WeaponSkillIcon: React.FC<{
  kind?: WeaponSkillIconKind | 'pull' | null;
  className?: string;
}> = ({ kind, className = 'w-6 h-6' }) => {
  if (kind === 'feint') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path d="M5 24 L29 12" stroke="#f0d9a4" strokeWidth="2.3" strokeLinecap="round" />
        <polygon points="31,11 24,10.5 26.5,16.5" fill="#f5e3b8" />
        <path d="M6 17 L16 14" stroke="#be123c" strokeWidth="1.7" strokeLinecap="round" opacity="0.9" />
        <path d="M9 28 L20 23" stroke="#e11d48" strokeWidth="1.5" strokeLinecap="round" opacity="0.75" />
      </svg>
    );
  }
  if (kind === 'x_slash') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path d="M7 8 Q18 16 29 28" fill="none" stroke="#f8fafc" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M29 8 Q18 16 7 28" fill="none" stroke="#e2c483" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="18" cy="18" r="2.6" fill="#ffffff" opacity="0.9" />
      </svg>
    );
  }
  if (kind === 'warcry') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <line x1="18" y1="5" x2="18" y2="27" stroke="#f5dfa0" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="12" y1="22" x2="24" y2="22" stroke="#c8a86b" strokeWidth="2.1" strokeLinecap="round" />
        <path d="M10 12 C6 15, 6 21, 10 24" fill="none" stroke="#fbbf24" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M26 12 C30 15, 30 21, 26 24" fill="none" stroke="#fbbf24" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="18" cy="29.5" r="2" fill="#e6cb8e" />
      </svg>
    );
  }
  if (kind === 'embed' || kind === 'pull') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <line x1="8" y1="28" x2="26" y2="10" stroke={kind === 'pull' ? '#fca5a5' : '#d97706'} strokeWidth="2.4" strokeLinecap="round" />
        <line x1="11" y1="19" x2="17" y2="25" stroke="#c8a86b" strokeWidth="2" strokeLinecap="round" />
        <path d="M26 18 C26 18, 29 23, 29 25 A3 3 0 1 1 23 25 C23 23, 26 18, 26 18 Z" fill="#dc2626" />
        {kind === 'pull' && (
          <path d="M13 10 L7 10 L7 16" fill="none" stroke="#fef08a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        )}
      </svg>
    );
  }
  if (kind === 'arcane_bolt') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <line x1="6" y1="27" x2="20" y2="16" stroke="#b4c0d0" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="10" y1="20" x2="15" y2="26" stroke="#c8a86b" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="26" cy="11" r="6" fill="#38bdf8" opacity="0.28" />
        <circle cx="26" cy="11" r="3.6" fill="#bae6fd" stroke="#38bdf8" strokeWidth="1.2" />
      </svg>
    );
  }
  if (kind === 'multi_thrust') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <line x1="5" y1="12" x2="26" y2="12" stroke="#cbd5e1" strokeWidth="1.7" strokeLinecap="round" opacity="0.75" />
        <polygon points="29,12 24,9.8 24,14.2" fill="#e2e8f0" />
        <line x1="8" y1="18" x2="30" y2="18" stroke="#f8fafc" strokeWidth="2.2" strokeLinecap="round" />
        <polygon points="33,18 27.5,15.4 27.5,20.6" fill="#ffffff" />
        <line x1="5" y1="24" x2="27" y2="24" stroke="#e2c483" strokeWidth="1.8" strokeLinecap="round" opacity="0.88" />
        <polygon points="30,24 25,21.8 25,26.2" fill="#f3d485" />
      </svg>
    );
  }
  if (kind === 'spear_charge') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <line x1="4" y1="20" x2="28" y2="16" stroke="#e8d5ae" strokeWidth="2.4" strokeLinecap="round" />
        <polygon points="33,15.2 26,12.5 26.8,19.4" fill="#f8fafc" />
        <path d="M18 11 L23 12 M17 24 L23 23" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M5 13 L13 13 M6 26 L15 26" stroke="#c8a86b" strokeWidth="1.5" strokeLinecap="round" opacity="0.78" />
      </svg>
    );
  }
  if (kind === 'flame_thrust') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <line x1="5" y1="26" x2="20" y2="16" stroke="#9a7b56" strokeWidth="2.3" strokeLinecap="round" />
        <path
          d="M19 16 C20 9, 26 7, 31 7 C29 12, 32 15, 29 20 C26 23, 21 22, 19 16 Z"
          fill="#f97316"
          stroke="#fde047"
          strokeWidth="1.2"
        />
        <path d="M21.5 16 C22.5 12.5, 25.5 11.5, 28 11.5 C27 14.5, 27.5 16.5, 25 18 Z" fill="#fef08a" />
      </svg>
    );
  }
  if (kind === 'harpoon_poise') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path d="M18 5 L29 10 V19 C29 25 24 29 18 32 C12 29 7 25 7 19 V10 Z" fill="#2a2416" stroke="#f5d996" strokeWidth="1.9" />
        <line x1="18" y1="10" x2="18" y2="25" stroke="#e2e8f0" strokeWidth="2.1" strokeLinecap="round" />
        <polygon points="18,7 14,13 22,13" fill="#fef3c7" />
      </svg>
    );
  }
  if (kind === 'soldering_brand') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <line x1="7" y1="29" x2="18" y2="18" stroke="#92400e" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="22" cy="14" r="7" fill="none" stroke="#f97316" strokeWidth="2.2" />
        <path d="M18 14 Q22 8 26 14" fill="none" stroke="#fde047" strokeWidth="1.6" />
        <circle cx="22" cy="14" r="2.2" fill="#fed7aa" />
      </svg>
    );
  }
  if (kind === 'plow_impale') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <line x1="5" y1="22" x2="21" y2="17" stroke="#94a3b8" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M19 11 L30 9 M20 15 L32 14 M20 19 L32 20 M19 23 L30 25" stroke="#e2e8f0" strokeWidth="1.7" strokeLinecap="round" />
        <circle cx="28" cy="14" r="2.2" fill="#dc2626" opacity="0.85" />
      </svg>
    );
  }
  if (kind === 'spear_barrage') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <g stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round">
          <line x1="4" y1="9" x2="25" y2="9" />
          <line x1="7" y1="14" x2="29" y2="14" />
          <line x1="5" y1="19" x2="32" y2="19" stroke="#f8fafc" strokeWidth="2.0" />
          <line x1="8" y1="24" x2="28" y2="24" />
          <line x1="5" y1="28" x2="24" y2="28" />
        </g>
        <polygon points="34,19 28,16.5 28,21.5" fill="#ffffff" />
      </svg>
    );
  }
  if (kind === 'partisan_spin') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path d="M27 18 A9 9 0 1 1 18 9" fill="none" stroke="#bae6fd" strokeWidth="2.1" strokeLinecap="round" />
        <polygon points="18,5 18,12 24,8.5" fill="#f8fafc" />
        <line x1="8" y1="27" x2="26" y2="10" stroke="#9f5847" strokeWidth="2.1" strokeLinecap="round" />
        <polygon points="29,7 21,11 25,15" fill="#e2e8f0" />
      </svg>
    );
  }
  if (kind === 'spear_throw') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <circle cx="24" cy="12" r="7" fill="none" stroke="#c8a86b" strokeWidth="1.3" strokeDasharray="3 2" opacity="0.85" />
        <line x1="6" y1="30" x2="27" y2="9" stroke="#e8d5ae" strokeWidth="2.3" strokeLinecap="round" />
        <polygon points="30,6 23,8 28,13" fill="#f5e3b8" />
      </svg>
    );
  }
  if (kind === 'defensive_stance') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path
          d="M11 8 L25 8 L24 19 C23 24, 19.5 27, 18 29 C16.5 27, 13 24, 12 19 Z"
          fill="rgba(200, 168, 107, 0.16)"
          stroke="#e2c483"
          strokeWidth="1.6"
        />
        <line x1="7" y1="27" x2="29" y2="9" stroke="#f8fafc" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M5 18 L9 15 M5 18 L9 21 M31 18 L27 15 M31 18 L27 21" stroke="#93c5fd" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'axe_warcry') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path d="M18 30 L18 10" stroke="#cbd5e1" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M18 12 Q10 11 9 18 Q13 20 18 18 Z" fill="#94a3b8" stroke="#f8fafc" strokeWidth="1.1" />
        <path d="M18 13 L23 13 L23 18 L18 18 Z" fill="#64748b" />
        <path d="M7 9 Q18 2 29 9" fill="none" stroke="#fbbf24" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M10 13 Q18 7.5 26 13" fill="none" stroke="#fde68a" strokeWidth="1.3" opacity="0.85" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'axe_throw') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path d="M8 24 A11 11 0 1 1 28 24" fill="none" stroke="#f87171" strokeWidth="1.6" strokeDasharray="3 2.2" />
        <line x1="12" y1="25" x2="24" y2="11" stroke="#c8a86b" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M23 12 Q16 8 12 13 Q16 17 22 17 Z" fill="#e2e8f0" stroke="#334155" strokeWidth="1" />
        <path d="M27 20 L31 24 L26 26" fill="none" stroke="#fca5a5" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === 'crescent_slash') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path
          d="M7 25 Q18 5 30 14 Q21 15 14 27 Z"
          fill="rgba(220, 38, 38, 0.28)"
          stroke="#f87171"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M9 22 Q18 9 28 14" fill="none" stroke="#fecaca" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="25" cy="24" r="2.2" fill="#dc2626" />
        <circle cx="19" cy="28" r="1.6" fill="#ef4444" />
      </svg>
    );
  }
  if (kind === 'overhead_smash') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path d="M18 6 L18 22" stroke="#f5d996" strokeWidth="2.3" strokeLinecap="round" />
        <path d="M18 14 Q11 13 10 21 Q14 22 18 20 Z" fill="#cbd5e1" stroke="#334155" strokeWidth="1" />
        <path d="M6 28 L14 24 L18 29 L22 24 L30 28" fill="none" stroke="#fbbf24" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="10" y1="31" x2="26" y2="31" stroke="#d97706" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'pickaxe_triple') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path d="M9 9 L9 24 M18 6 L18 25 M27 9 L27 24" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
        <path d="M5 10 Q18 3 31 10" fill="none" stroke="#f59e0b" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M6 29 L9 25 L12 29 M15 30 L18 25 L21 30 M24 29 L27 25 L30 29" fill="none" stroke="#fef08a" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === 'hammer_uppercut') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path d="M9 28 Q14 14 25 8" fill="none" stroke="#d6d3d1" strokeWidth="2.4" strokeLinecap="round" />
        <polygon points="28,6 20,7 25,14" fill="#f8fafc" />
        <rect x="13" y="21" width="11" height="7" rx="1.6" transform="rotate(-32 18 24)" fill="#78716c" stroke="#292524" strokeWidth="1" />
        <path d="M7 29 L12 24" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'axe_charge_spin') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path d="M5 18 L14 18" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
        <path d="M18 8 A10 10 0 1 1 10 23" fill="none" stroke="#e2e8f0" strokeWidth="2.2" strokeLinecap="round" />
        <polygon points="10,23 15,20 11,16" fill="#f8fafc" />
        <circle cx="18" cy="18" r="2.6" fill="#cbd5e1" />
      </svg>
    );
  }
  if (kind === 'heavenly_light') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <polygon points="13,4 23,4 26,30 10,30" fill="rgba(254, 240, 138, 0.36)" stroke="#fef08a" strokeWidth="1.2" />
        <line x1="18" y1="4" x2="18" y2="29" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx="18" cy="30" rx="11" ry="3.2" fill="none" stroke="#fde047" strokeWidth="1.6" />
        <path d="M18 9 L18 17 M14 13 L22 13" stroke="#fef9c3" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'seismic_stomp') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <ellipse cx="18" cy="25" rx="13" ry="4.5" fill="none" stroke="#94a3b8" strokeWidth="1.7" />
        <ellipse cx="18" cy="25" rx="8" ry="2.6" fill="none" stroke="#e2e8f0" strokeWidth="1.4" />
        <path d="M15 7 L15 19 L22 19 L22 23 L13 23 L13 7 Z" fill="#cbd5e1" stroke="#334155" strokeWidth="1" />
        <path d="M6 21 L9 18 M30 21 L27 18" stroke="#fbbf24" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'bone_spikes_ground') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <polygon points="8,29 12,14 16,29" fill="#d6cfc2" stroke="#44403c" strokeWidth="1" />
        <polygon points="14,29 19,6 24,29" fill="#e7e0d2" stroke="#44403c" strokeWidth="1" />
        <polygon points="22,29 26,15 30,29" fill="#bfb7a8" stroke="#44403c" strokeWidth="1" />
        <line x1="5" y1="29" x2="31" y2="29" stroke="#78716c" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'frost_mist_wave') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path d="M5 24 Q14 14 29 18 Q20 26 7 28 Z" fill="rgba(125,211,252,0.4)" stroke="#bae6fd" strokeWidth="1.5" />
        <path d="M9 17 L18 9 L21 15 L30 12" fill="none" stroke="#e0f2fe" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="14" cy="24" r="1.8" fill="#ffffff" />
        <circle cx="24" cy="22" r="1.5" fill="#7dd3fc" />
      </svg>
    );
  }
  if (kind === 'royal_axe_light') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <line x1="18" y1="6" x2="18" y2="30" stroke="#fef08a" strokeWidth="2.3" strokeLinecap="round" />
        <path d="M18 11 Q11 8 8 15 Q11 21 18 18 Z" fill="rgba(254,240,138,0.45)" stroke="#fde047" strokeWidth="1.4" />
        <path d="M18 11 Q25 8 28 15 Q25 21 18 18 Z" fill="rgba(254,240,138,0.45)" stroke="#fde047" strokeWidth="1.4" />
        <circle cx="18" cy="14" r="2.2" fill="#ffffff" />
      </svg>
    );
  }
  if (kind === 'colossal_roar') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <circle cx="18" cy="18" r="11" fill="none" stroke="#f59e0b" strokeWidth="1.8" strokeDasharray="4 2" />
        <circle cx="18" cy="18" r="6" fill="rgba(245,158,11,0.32)" stroke="#fde68a" strokeWidth="1.6" />
        <path d="M6 18 L10 18 M26 18 L30 18 M18 5 L18 9 M18 27 L18 31" stroke="#fef3c7" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'frenzy_sweep') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path d="M6 21 Q18 7 30 21" fill="none" stroke="#ef4444" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M30 25 Q18 11 6 25" fill="none" stroke="#fca5a5" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="24" cy="14" r="3" fill="#1e2025" stroke="#cbd5e1" strokeWidth="1.2" />
      </svg>
    );
  }
  if (kind === 'dark_ground_wave') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <ellipse cx="18" cy="24" rx="13" ry="5.5" fill="rgba(88, 28, 135, 0.38)" stroke="#9f1239" strokeWidth="1.6" />
        <ellipse cx="18" cy="24" rx="7" ry="2.8" fill="rgba(22, 7, 20, 0.72)" stroke="#c084fc" strokeWidth="1.2" />
        <line x1="18" y1="7" x2="18" y2="23" stroke="#e2e8f0" strokeWidth="2.1" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'ritual_dance') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path d="M8 22 A11 11 0 1 1 28 22" fill="none" stroke="#fde047" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 2" />
        <circle cx="18" cy="15" r="5" fill="none" stroke="#d9c98d" strokeWidth="1.8" />
        <path d="M18 6 L20 11 L16 11 Z" fill="#fef08a" />
      </svg>
    );
  }
  if (kind === 'gargoyle_dash') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path d="M7 24 L20 11" stroke="#dc2626" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M20 11 L29 18" stroke="#ff5a5f" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="3 2" />
        <polygon points="31,20 25,19 28,13" fill="#ff5a5f" />
      </svg>
    );
  }
  if (kind === 'twinblade_orbit') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <ellipse cx="18" cy="18" rx="12" ry="7" fill="none" stroke="#cbd5e1" strokeWidth="1.8" strokeDasharray="5 2.5" />
        <line x1="9" y1="27" x2="27" y2="9" stroke="#f8fafc" strokeWidth="2.2" strokeLinecap="round" />
        <polygon points="29,7 24,10 26,12" fill="#ffffff" />
        <polygon points="7,29 12,26 10,24" fill="#cbd5e1" />
      </svg>
    );
  }
  if (kind === 'candlestick_prongs') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <line x1="18" y1="8" x2="18" y2="29" stroke="#e2e8f0" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M10 10 Q6 17 11 22" fill="none" stroke="#f8fafc" strokeWidth="2" strokeLinecap="round" />
        <path d="M26 10 Q30 17 25 22" fill="none" stroke="#f8fafc" strokeWidth="2" strokeLinecap="round" />
        <polygon points="10,7 8,12 12,12" fill="#ffffff" />
        <polygon points="26,7 24,12 28,12" fill="#ffffff" />
      </svg>
    );
  }
  if (kind === 'iron_aegis') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path
          d="M10 8 L26 8 L25 20 C24 25, 20 28, 18 30 C16 28, 12 25, 11 20 Z"
          fill="rgba(148, 163, 184, 0.22)"
          stroke="#cbd5e1"
          strokeWidth="1.8"
        />
        <line x1="18" y1="11" x2="18" y2="25" stroke="#f8fafc" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M18 13 Q12 12 12 18 Q15 19 18 18 Z" fill="#e2e8f0" />
        <path d="M18 13 Q24 12 24 18 Q21 19 18 18 Z" fill="#94a3b8" />
      </svg>
    );
  }
  if (kind === 'black_flames') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path
          d="M18 5 C24 11, 28 16, 26 23 C25 27, 22 30, 18 30 C14 30, 11 27, 10 23 C8 16, 12 11, 18 5 Z"
          fill="#09090b"
          stroke="#e4e4e7"
          strokeWidth="1.9"
        />
        <path
          d="M18 12 C21 16, 23 19, 21.5 23.5 C20.5 26, 15.5 26, 14.5 23.5 C13 19, 15 16, 18 12 Z"
          fill="#27272a"
          stroke="#d4d4d8"
          strokeWidth="1.1"
        />
        <line x1="18" y1="15" x2="18" y2="27" stroke="#f4f4f5" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'royal_parry') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <line x1="8" y1="28" x2="28" y2="8" stroke="#f8fafc" strokeWidth="2.3" strokeLinecap="round" />
        <line x1="27" y1="26" x2="13" y2="12" stroke="#94a3b8" strokeWidth="1.7" strokeLinecap="round" strokeDasharray="2 2" />
        <path d="M18 10 L18 5 M25 17 L31 17 M23 11 L27 7" stroke="#fde68a" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="19" cy="17" r="2.8" fill="#fef9c3" />
      </svg>
    );
  }
  if (kind === 'bone_spikes') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <polygon points="29,7 22,12 24,14" fill="#e7e5e4" stroke="#44403c" strokeWidth="0.9" />
        <line x1="10" y1="26" x2="25" y2="11" stroke="#d6d3d1" strokeWidth="2.2" strokeLinecap="round" />
        <polygon points="31,18 23,16 24,20" fill="#e7e5e4" stroke="#44403c" strokeWidth="0.9" />
        <line x1="13" y1="24" x2="26" y2="18" stroke="#a8a29e" strokeWidth="1.8" strokeLinecap="round" />
        <polygon points="18,6 15,13 19,13" fill="#e7e5e4" stroke="#44403c" strokeWidth="0.9" />
        <line x1="12" y1="21" x2="17" y2="11" stroke="#a8a29e" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'whirl_guard') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path d="M18 6 A12 12 0 1 1 7.6 24" fill="none" stroke="#e2e8f0" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M18 30 A12 12 0 0 1 28.4 12" fill="none" stroke="#94a3b8" strokeWidth="2.0" strokeLinecap="round" />
        <polygon points="18,3 22,8 15,8" fill="#f8fafc" />
        <circle cx="18" cy="18" r="3.4" fill="rgba(226,232,240,0.3)" stroke="#cbd5e1" strokeWidth="1.4" />
      </svg>
    );
  }
  if (kind === 'arcane_vow') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path
          d="M18 6 L28 11 L26 22 C25 26, 21 29, 18 31 C15 29, 11 26, 10 22 L8 11 Z"
          fill="rgba(56, 189, 248, 0.2)"
          stroke="#7dd3fc"
          strokeWidth="1.8"
        />
        <path d="M14 23 Q23 22 22 14 Q21 10 15 11" fill="none" stroke="#bae6fd" strokeWidth="2.0" strokeLinecap="round" />
        <circle cx="18" cy="18" r="2.2" fill="#e0f2fe" />
      </svg>
    );
  }
  if (kind === 'triple_flurry') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path d="M6 12 Q18 8 30 14" fill="none" stroke="#cbd5e1" strokeWidth="2.0" strokeLinecap="round" />
        <path d="M5 19 Q18 14 31 20" fill="none" stroke="#f8fafc" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M7 26 Q18 22 29 27" fill="none" stroke="#e2c483" strokeWidth="1.9" strokeLinecap="round" />
        <circle cx="28" cy="24" r="2.1" fill="#dc2626" />
      </svg>
    );
  }
  if (kind === 'ivory_focus') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path d="M18 28 L18 12 Q18 7 12 9" fill="none" stroke="#efe2c4" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M10 20 L18 12 L26 20" fill="none" stroke="#fde68a" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M12 26 L18 20 L24 26" fill="none" stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" />
      </svg>
    );
  }
  if (kind === 'swift_step') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path d="M5 14 L18 14 M7 20 L22 20 M9 26 L18 26" stroke="#bae6fd" strokeWidth="1.8" strokeLinecap="round" />
        <path
          d="M17 10 Q25 11 30 18 Q24 24 16 25 Q21 20 20 15 Z"
          fill="rgba(186, 230, 253, 0.25)"
          stroke="#e2e8f0"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (kind === 'halfmoon_slash') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path
          d="M6 22 Q18 4 30 22 Q20 14 6 22 Z"
          fill="rgba(220, 38, 38, 0.28)"
          stroke="#f87171"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path d="M8 20 Q18 8 28 20" fill="none" stroke="#fecaca" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M13 26 L18 29 L23 26" fill="none" stroke="#ef4444" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'dagger_parry') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <line x1="8" y1="27" x2="27" y2="9" stroke="#f8fafc" strokeWidth="2.3" strokeLinecap="round" />
        <path d="M12 20 Q16 17 20 24" fill="none" stroke="#d4af37" strokeWidth="2.1" strokeLinecap="round" />
        <line x1="27" y1="26" x2="17" y2="16" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="2 2" strokeLinecap="round" />
        <path d="M19 10 L19 5 M26 16 L31 16 M24 11 L28 7" stroke="#fde68a" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="19" cy="17" r="2.6" fill="#fef08a" />
      </svg>
    );
  }
  if (kind === 'venom_splash') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path
          d="M18 6 Q27 16 26 23 A8 8 0 0 1 10 23 Q9 16 18 6 Z"
          fill="rgba(132, 204, 22, 0.32)"
          stroke="#a3e635"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path d="M8 14 Q14 19 28 12" fill="none" stroke="#bef264" strokeWidth="1.7" strokeLinecap="round" />
        <circle cx="15" cy="22" r="1.8" fill="#d9f99d" />
        <circle cx="28" cy="26" r="1.8" fill="#84cc16" />
        <circle cx="8" cy="25" r="1.4" fill="#65a30d" />
      </svg>
    );
  }
  if (kind === 'noble_hop') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path d="M27 24 Q19 10 9 19" fill="none" stroke="#e2e8f0" strokeWidth="2.1" strokeLinecap="round" />
        <path d="M13 13 L8 19 L15 21" fill="none" stroke="#f8fafc" strokeWidth="2.0" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M18 26 Q23 22 28 26" fill="none" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
        <circle cx="27" cy="24" r="2.2" fill="#d6cfc4" stroke="#78716c" strokeWidth="1.1" />
      </svg>
    );
  }
  if (kind === 'shadow_sidestep') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path d="M7 13 L20 13 M6 18 L24 18 M8 23 L19 23" stroke="#94a3b8" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
        <path
          d="M19 8 L29 18 L19 28"
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M15 11 L22 18 L15 25" fill="none" stroke="#64748b" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === 'zero_stamina_stance') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <circle cx="18" cy="18" r="10.5" fill="rgba(16, 185, 129, 0.16)" stroke="#6ee7b7" strokeWidth="1.8" strokeDasharray="4 2.5" />
        <path d="M12 22 Q15 11 25 13 Q20 18 18 25" fill="none" stroke="#f1f5f9" strokeWidth="2.0" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="18" cy="18" r="2.1" fill="#a7f3d0" />
      </svg>
    );
  }
  if (kind === 'blood_arc_throw') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path
          d="M6 25 Q18 7 30 16"
          fill="none"
          stroke="#ef4444"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M8 24 Q19 10 29 16"
          fill="none"
          stroke="#fecaca"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path d="M25 11 L31 16 L24 20" fill="none" stroke="#dc2626" strokeWidth="2.0" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="11" cy="27" r="1.8" fill="#b91c1c" />
        <circle cx="20" cy="23" r="1.4" fill="#ef4444" />
      </svg>
    );
  }
  if (kind === 'crystal_volley') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <polygon points="18,6 22,17 18,22 14,17" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.2" />
        <polygon points="9,14 14,22 10,27 6,20" fill="#0ea5e9" stroke="#bae6fd" strokeWidth="1.1" />
        <polygon points="27,14 30,20 26,27 22,22" fill="#0ea5e9" stroke="#bae6fd" strokeWidth="1.1" />
      </svg>
    );
  }
  if (kind === 'blood_pact_cut') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <line x1="8" y1="26" x2="28" y2="10" stroke="#e2e8f0" strokeWidth="2.1" strokeLinecap="round" />
        <path d="M18 17 Q24 23 23 28 A5 5 0 0 1 13 28 Q12 23 18 17 Z" fill="rgba(220,38,38,0.45)" stroke="#f87171" strokeWidth="1.6" />
        <path d="M16 26 H20 M18 24 V28" stroke="#86efac" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'blink_step') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <circle cx="9" cy="24" r="3.2" fill="none" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="2 2" />
        <path d="M12 22 L24 12" stroke="#fde68a" strokeWidth="2.0" strokeLinecap="round" strokeDasharray="3 2" />
        <polygon points="27,8 30,14 27,20 24,14" fill="#f8fafc" stroke="#fde68a" strokeWidth="1.2" />
      </svg>
    );
  }
  if (kind === 'umbral_ghost') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path
          d="M18 7 A9 9 0 0 1 27 16 L27 28 L22.5 24.5 L18 28 L13.5 24.5 L9 28 L9 16 A9 9 0 0 1 18 7 Z"
          fill="rgba(56, 189, 248, 0.28)"
          stroke="#7dd3fc"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle cx="14.8" cy="16.5" r="1.5" fill="#e0f2fe" />
        <circle cx="21.2" cy="16.5" r="1.5" fill="#e0f2fe" />
      </svg>
    );
  }
  if (kind === 'serpent_summon') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path
          d="M9 28 Q10 19 18 21 Q25 22 25 14 Q25 9 19 9"
          fill="none"
          stroke="#a3e635"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="18" cy="9" r="2.6" fill="#d9f99d" stroke="#365314" strokeWidth="1.0" />
        <path d="M15 9 L11 8 M15 10 L12 12" stroke="#f87171" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'triple_cast') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <line x1="18" y1="28" x2="18" y2="11" stroke="#38bdf8" strokeWidth="1.6" strokeLinecap="round" opacity="0.75" />
        <line x1="18" y1="28" x2="9" y2="14" stroke="#7dd3fc" strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />
        <line x1="18" y1="28" x2="27" y2="14" stroke="#7dd3fc" strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />
        <circle cx="18" cy="10" r="3.4" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="1.5" />
        <circle cx="9" cy="14" r="2.8" fill="#bae6fd" stroke="#0ea5e9" strokeWidth="1.3" />
        <circle cx="27" cy="14" r="2.8" fill="#bae6fd" stroke="#0ea5e9" strokeWidth="1.3" />
      </svg>
    );
  }
  if (kind === 'skeleton_summon') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <circle cx="18" cy="13" r="6" fill="#e7e5e4" stroke="#57534e" strokeWidth="1.4" />
        <rect x="14.5" y="18" width="7" height="4" rx="1" fill="#d6d3d1" stroke="#57534e" strokeWidth="1.1" />
        <circle cx="15.7" cy="12.6" r="1.4" fill="#18181b" />
        <circle cx="20.3" cy="12.6" r="1.4" fill="#18181b" />
        <path d="M7 28 Q18 23 29 28" fill="none" stroke="#a8a29e" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="9" cy="23" r="2.2" fill="#d6d3d1" stroke="#57534e" strokeWidth="1" />
        <circle cx="27" cy="23" r="2.2" fill="#d6d3d1" stroke="#57534e" strokeWidth="1" />
      </svg>
    );
  }
  if (kind === 'bell_haste') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path d="M18 7 C13 7 11 12 10 21 L26 21 C25 12 23 7 18 7 Z" fill="#facc15" stroke="#854d0e" strokeWidth="1.4" />
        <rect x="8" y="21" width="20" height="3" rx="1.5" fill="#fde047" stroke="#854d0e" strokeWidth="1.2" />
        <circle cx="18" cy="26.5" r="2.2" fill="#fef08a" stroke="#854d0e" strokeWidth="1.1" />
        <path d="M5 14 Q3 18 5 22 M31 14 Q33 18 31 22" fill="none" stroke="#fde047" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'dark_vortex') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <circle cx="18" cy="18" r="11" fill="none" stroke="#6b21a8" strokeWidth="2.1" strokeDasharray="5 3" />
        <circle cx="18" cy="18" r="6.8" fill="none" stroke="#a855f7" strokeWidth="2" strokeDasharray="4 2" />
        <circle cx="18" cy="18" r="3.4" fill="#09090b" stroke="#c084fc" strokeWidth="1.2" />
      </svg>
    );
  }
  if (kind === 'crystal_barrage') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <polygon points="18,4 21,11 18,15 15,11" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.1" />
        <polygon points="18,32 21,25 18,21 15,25" fill="#7dd3fc" stroke="#0284c7" strokeWidth="1.1" />
        <polygon points="4,18 11,15 15,18 11,21" fill="#7dd3fc" stroke="#0284c7" strokeWidth="1.1" />
        <polygon points="32,18 25,15 21,18 25,21" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.1" />
        <circle cx="18" cy="18" r="3.2" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="1.2" />
      </svg>
    );
  }
  if (kind === 'shield_dome') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path d="M6 25 A12 12 0 0 1 30 25 Z" fill="#991b1b" fillOpacity="0.48" stroke="#fca5a5" strokeWidth="1.9" />
        <path d="M10 25 A8 8 0 0 1 26 25" fill="none" stroke="#fecaca" strokeWidth="1.1" opacity="0.7" />
        <line x1="5" y1="25" x2="31" y2="25" stroke="#ef4444" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'repel_whirlwind') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path
          d="M7 11 Q18 6 29 11 Q24 16 12 16 Q16 20 26 20 Q22 25 14 25 Q18 29 22 29"
          fill="none"
          stroke="#2dd4bf"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M10 14 Q18 11 26 14"
          fill="none"
          stroke="#99f6e4"
          strokeWidth="1.3"
          strokeLinecap="round"
          opacity="0.85"
        />
      </svg>
    );
  }
  if (kind === 'battle_charge') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path d="M5 18 L24 18 M7 13 L17 13 M7 23 L17 23" stroke="#818cf8" strokeWidth="1.8" strokeLinecap="round" />
        <polygon points="22,12 31,18 22,24 25,18" fill="#a5b4fc" stroke="#4f46e5" strokeWidth="1.3" />
      </svg>
    );
  }
  if (kind === 'arcane_barrage') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <circle cx="9" cy="24" r="2.2" fill="#c084fc" />
        <circle cx="14" cy="19" r="2.4" fill="#a855f7" />
        <circle cx="19" cy="15" r="2.5" fill="#c084fc" />
        <circle cx="26" cy="10" r="2.8" fill="#e9d5ff" stroke="#9333ea" strokeWidth="1.1" />
        <circle cx="15" cy="26" r="1.9" fill="#818cf8" />
        <circle cx="22" cy="21" r="2.2" fill="#a855f7" />
        <circle cx="27" cy="17" r="2.3" fill="#c084fc" />
        <circle cx="20" cy="9" r="1.9" fill="#818cf8" />
      </svg>
    );
  }
  if (kind === 'defensive_flow') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path
          d="M18 6 L28 11 V19 C28 24.5 23.6 28.6 18 30.5 C12.4 28.6 8 24.5 8 19 V11 Z"
          fill="rgba(125, 211, 252, 0.22)"
          stroke="#7dd3fc"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M13 21 Q18 14 23 19" fill="none" stroke="#e0f2fe" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M14 14 Q18 11 22 14" fill="none" stroke="#38bdf8" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'colossal_smash') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <line x1="18" y1="5" x2="18" y2="23" stroke="#e2e8f0" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="12.5" y1="11.5" x2="23.5" y2="11.5" stroke="#94a3b8" strokeWidth="2.0" strokeLinecap="round" />
        <path d="M5 27 L13 23 L18 29 L23 23 L31 27" fill="none" stroke="#fbbf24" strokeWidth="2.0" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="9" y1="31" x2="27" y2="31" stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round" opacity="0.85" />
      </svg>
    );
  }
  if (kind === 'katana_stance') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <path d="M8 27 Q18 17 28 8" fill="none" stroke="#f8fafc" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="18" cy="18" r="10.5" fill="none" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="5 3" />
        <path d="M11 11 L15 15 M25 25 L21 21" stroke="#fde68a" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="18" cy="18" r="2.3" fill="#e2e8f0" />
      </svg>
    );
  }
  if (kind === 'electric_discharge') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <circle cx="18" cy="18" r="11" fill="rgba(56, 189, 248, 0.14)" stroke="#38bdf8" strokeWidth="1.4" strokeDasharray="4 2.5" />
        <polygon points="20,6 11,19 17.5,19 15,30 25,16.5 18.5,16.5" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.1" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === 'golden_prayer') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <circle cx="18" cy="18" r="9.5" fill="rgba(253, 224, 71, 0.16)" stroke="#f5d996" strokeWidth="1.7" />
        <line x1="18" y1="6" x2="18" y2="30" stroke="#fef3c7" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="9" y1="16" x2="27" y2="16" stroke="#fde68a" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="18" cy="16" r="2.4" fill="#ffffff" />
      </svg>
    );
  }
  if (kind === 'frost_flurry') {
    return (
      <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
        <line x1="5" y1="11" x2="25" y2="11" stroke="#bae6fd" strokeWidth="1.7" strokeLinecap="round" />
        <polygon points="29,11 23.5,8.8 23.5,13.2" fill="#e0f2fe" />
        <line x1="8" y1="18" x2="30" y2="18" stroke="#f0f9ff" strokeWidth="2.2" strokeLinecap="round" />
        <polygon points="33,18 27.5,15.5 27.5,20.5" fill="#ffffff" />
        <line x1="5" y1="25" x2="26" y2="25" stroke="#7dd3fc" strokeWidth="1.8" strokeLinecap="round" />
        <polygon points="30,25 24.5,22.8 24.5,27.2" fill="#bae6fd" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <polygon
        points="18,8 26,18 18,28 10,18"
        fill="none"
        stroke="rgba(168, 148, 114, 0.45)"
        strokeWidth="1.4"
      />
      <line x1="14" y1="18" x2="22" y2="18" stroke="rgba(168, 148, 114, 0.5)" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
};

export function getCosmeticSlotShortLabel(slot: CosmeticSlot): string {
  if (slot === 'head') return 'Elmo';
  if (slot === 'cloak') return 'Manto';
  return 'Ombreiras';
}
