import React, { useEffect, useMemo, useState } from 'react';
import {
  BIOME_INFO,
  CONSUMABLES_CATALOG,
  COSMETIC_SLOT_LABELS,
  ELEMENT_LABELS,
  HERO_CLASSES,
  MELEE_WEAPON_CATEGORIES,
  RARITY_COLORS,
  RARITY_LABELS,
  RING_EFFECT_LABELS,
  getCosmeticsForBiome,
} from '../game/data';
import {
  computeHeroStats,
  getMeleeAttackStaminaCost,
  getShopInventoryForBiome,
  getWeaponCategoryModifiers,
} from '../game/rules';
import {
  ConsumableDef,
  ConsumableType,
  CosmeticItem,
  CosmeticSlot,
  HeroClassId,
  HudSnapshot,
  PoiData,
  Rarity,
  RingItem,
  WeaponItem,
} from '../game/types';
import { CharacterPreview3D } from './CharacterPreview3D';
import {
  ConsumableArtwork,
  CosmeticArtwork,
  RARITY_FRAME_GLOW,
  RingArtwork,
  WeaponArtwork,
  WeaponSkillIcon,
} from './InventoryItemArt';

type ShopCategoryId =
  | 'all'
  | 'light_blades'
  | 'heavy_weapons'
  | 'staves'
  | 'armor'
  | 'accessories'
  | 'consumables';

interface ShopCategoryMeta {
  id: ShopCategoryId;
  title: string;
  tooltip: string;
}

const SHOP_CATEGORIES: ShopCategoryMeta[] = [
  { id: 'all', title: 'TODOS', tooltip: 'Todos os Itens' },
  { id: 'light_blades', title: 'LÂMINAS & LANÇAS', tooltip: 'Espadas Retas, Lanças e Adagas' },
  { id: 'heavy_weapons', title: 'ARMAS PESADAS', tooltip: 'Machados, Espadas Grandes, Martelos e Clavas' },
  { id: 'staves', title: 'CAJADOS', tooltip: 'Cajados e Armas Mágicas' },
  { id: 'armor', title: 'ARMADURAS', tooltip: 'Elmos, Mantos e Ombreiras' },
  { id: 'accessories', title: 'ACESSÓRIOS', tooltip: 'Anéis e Talismãs' },
  { id: 'consumables', title: 'CONSUMÍVEIS', tooltip: 'Poções e Bombas' },
];

type ShopEntry =
  | { kind: 'weapon'; key: string; name: string; price: number; rarity: Rarity; weapon: WeaponItem }
  | { kind: 'ring'; key: string; name: string; price: number; rarity: Rarity; ring: RingItem }
  | { kind: 'cosmetic'; key: string; name: string; price: number; rarity: Rarity; cosmetic: CosmeticItem }
  | { kind: 'consumable'; key: string; name: string; price: number; rarity: Rarity; consumable: ConsumableDef };

const ALL_CLASS_IDS: HeroClassId[] = ['warrior', 'mage', 'ninja', 'paladin', 'pyromancer'];

const EMBER_PARTICLES = [
  { left: '9%', bottom: '12%', size: 3, delay: '0.2s', dur: '7.8s', dx: '16px' },
  { left: '22%', bottom: '20%', size: 2.5, delay: '1.9s', dur: '7.0s', dx: '-12px' },
  { left: '38%', bottom: '8%', size: 3.5, delay: '0.8s', dur: '8.5s', dx: '20px' },
  { left: '53%', bottom: '18%', size: 2.5, delay: '2.7s', dur: '7.4s', dx: '-14px' },
  { left: '66%', bottom: '10%', size: 3, delay: '1.2s', dur: '8.2s', dx: '15px' },
  { left: '79%', bottom: '24%', size: 2.5, delay: '3.4s', dur: '6.9s', dx: '-16px' },
  { left: '91%', bottom: '14%', size: 3, delay: '0.5s', dur: '8.6s', dx: '-10px' },
];

interface MerchantModalProps {
  hud: HudSnapshot;
  activePoi: PoiData | null;
  equipTarget: 'p1' | 'p2';
  onSelectTarget: (target: 'p1' | 'p2') => void;
  onClose: () => void;
  onBuyWeapon: (id: string, equipTarget?: 'p1' | 'p2' | null) => void;
  onBuyRing: (id: string, equipTarget?: 'p1' | 'p2' | null) => void;
  onBuyCosmetic: (id: string, equipTarget?: 'p1' | 'p2' | null) => void;
  onBuyConsumable: (type: ConsumableType) => void;
}

/**
 * Reusable Dark Fantasy frame with thin gilded border and 4 ornamental corner diamonds.
 */
const OrnamentalPanel: React.FC<{
  children: React.ReactNode;
  className?: string;
  highlighted?: boolean;
}> = ({ children, className = '', highlighted = false }) => {
  const border = highlighted ? 'rgba(232, 200, 126, 0.82)' : 'rgba(200, 168, 107, 0.52)';
  const diamond = highlighted ? '#f6e1ad' : '#d2b275';
  return (
    <div
      className={`relative ${className}`}
      style={{
        background: 'linear-gradient(180deg, rgba(20, 15, 11, 0.93) 0%, rgba(12, 9, 7, 0.96) 100%)',
        border: `1px solid ${border}`,
        boxShadow: highlighted
          ? 'inset 0 0 18px rgba(210, 166, 86, 0.16), 0 10px 28px rgba(0, 0, 0, 0.65)'
          : 'inset 0 0 14px rgba(0, 0, 0, 0.55), 0 8px 24px rgba(0, 0, 0, 0.6)',
      }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-[3px] -left-[3px] w-[5px] h-[5px] rotate-45"
        style={{ backgroundColor: diamond }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-[3px] -right-[3px] w-[5px] h-[5px] rotate-45"
        style={{ backgroundColor: diamond }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[3px] -left-[3px] w-[5px] h-[5px] rotate-45"
        style={{ backgroundColor: diamond }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[3px] -right-[3px] w-[5px] h-[5px] rotate-45"
        style={{ backgroundColor: diamond }}
      />
      {children}
    </div>
  );
};

/**
 * Minimalist Dark Fantasy golden SVG category filter icons.
 */
const CategoryIcon: React.FC<{ id: ShopCategoryId; active: boolean }> = ({ id, active }) => {
  const color = active ? '#f6dfa4' : '#9c8762';
  switch (id) {
    case 'all':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true">
          <path
            d="M7.5 8.5 C5 8.5, 3.5 10, 3.5 12 C3.5 14, 5 15.5, 7.5 15.5 C10 15.5, 11.2 13.4, 12 12 C12.8 10.6, 14 8.5, 16.5 8.5 C19 8.5, 20.5 10, 20.5 12 C20.5 14, 19 15.5, 16.5 15.5 C14 15.5, 12.8 13.4, 12 12 C11.2 10.6, 10 8.5, 7.5 8.5 Z"
            fill="none"
            stroke={color}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'light_blades':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true">
          <path
            d="M19 4 L14.5 5.2 L7.5 12.2 L11.8 16.5 L18.8 9.5 Z"
            fill="none"
            stroke={color}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <line x1="6" y1="11" x2="13" y2="18" stroke={color} strokeWidth="1.9" strokeLinecap="round" />
          <line x1="8.5" y1="15.5" x2="5" y2="19" stroke={color} strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );
    case 'heavy_weapons':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true">
          <line x1="5" y1="19" x2="14.5" y2="9.5" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <path
            d="M11 6 L14.5 3.5 L20.5 9.5 L18 13 L11 6 Z"
            fill={active ? 'rgba(246, 223, 164, 0.22)' : 'none'}
            stroke={color}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'staves':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true">
          <line x1="5" y1="19.5" x2="15.5" y2="9" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="17.2" cy="6.8" r="2.8" fill={active ? 'rgba(246, 223, 164, 0.25)' : 'none'} stroke={color} strokeWidth="1.6" />
          <path d="M13 6.5 C14.5 3.2, 20 3.2, 20 8 C20 10, 18.2 11.2, 16.5 10.8" fill="none" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'armor':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true">
          <path
            d="M7 5 L10 7 L14 7 L17 5 L20 9 L17.5 12.5 L17 19 L7 19 L6.5 12.5 L4 9 Z"
            fill={active ? 'rgba(246, 223, 164, 0.16)' : 'none'}
            stroke={color}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <line x1="12" y1="7.5" x2="12" y2="18.5" stroke={color} strokeWidth="1.2" opacity="0.7" />
        </svg>
      );
    case 'accessories':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true">
          <circle cx="12" cy="14" r="5.5" fill="none" stroke={color} strokeWidth="1.8" />
          <polygon
            points="12,4 15.2,7.5 12,10.5 8.8,7.5"
            fill={active ? 'rgba(246, 223, 164, 0.28)' : 'none'}
            stroke={color}
            strokeWidth="1.4"
          />
        </svg>
      );
    case 'consumables':
      return (
        <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true">
          <rect x="9.5" y="3.5" width="5" height="2.4" rx="0.6" fill={color} />
          <path
            d="M10 6 L14 6 L14 9.2 L18.2 15.6 C19.2 17.5, 17.8 20, 15.5 20 L8.5 20 C6.2 20, 4.8 17.5, 5.8 15.6 L10 9.2 Z"
            fill={active ? 'rgba(246, 223, 164, 0.18)' : 'none'}
            stroke={color}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <line x1="7.5" y1="15.5" x2="16.5" y2="15.5" stroke={color} strokeWidth="1.3" />
        </svg>
      );
  }
};

/**
 * Bespoke Dark Fantasy SVG miniature bust portraits representing our own 5 hero classes
 * (matches each class's 3D silhouette & armor colors in Eteria — never copies external art).
 */
const ClassMiniPortrait: React.FC<{ classId: HeroClassId }> = ({ classId }) => {
  switch (classId) {
    case 'warrior':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full" aria-hidden="true">
          <rect width="40" height="40" fill="#151210" />
          {/* Dark graphite spiked pauldrons */}
          <path d="M5 39 C6 29, 11 26, 20 26 C29 26, 34 29, 35 39 Z" fill="#3a3e46" stroke="#666d7a" strokeWidth="1" />
          <polygon points="8,29 5,26 10,27" fill="#6d7482" />
          <polygon points="32,29 35,26 30,27" fill="#6d7482" />
          {/* Layered off-white / grey-beige tattered scarf */}
          <path
            d="M9 27 C13 24, 27 24, 31 27 L29 33 L25 38 L22 34 L19 37 L15 33 L11 35 Z"
            fill="#bfb7a5"
            stroke="#7f7766"
            strokeWidth="0.9"
          />
          <path d="M12 28 Q20 31 28 28" fill="none" stroke="#8d8574" strokeWidth="1" />
          {/* Flat-top dark steel Great Helm */}
          <path
            d="M13 10 L27 10 L27.6 22.5 L20 26.8 L12.4 22.5 Z"
            fill="#4d525c"
            stroke="#24272d"
            strokeWidth="1.1"
          />
          <ellipse cx="20" cy="10" rx="7" ry="1.5" fill="#636a76" stroke="#2a2e35" strokeWidth="0.8" />
          {/* T-cross reinforcement & narrow eye slit */}
          <line x1="13.2" y1="16.2" x2="26.8" y2="16.2" stroke="#111317" strokeWidth="2.2" />
          <line x1="20" y1="10.2" x2="20" y2="26.2" stroke="#767e8c" strokeWidth="1.9" />
          <line x1="13" y1="14.7" x2="27" y2="14.7" stroke="#6c7381" strokeWidth="0.9" />
          {/* Breathing slots */}
          <line x1="15.8" y1="19.2" x2="15.8" y2="22.8" stroke="#181a1f" strokeWidth="1" strokeLinecap="round" />
          <line x1="17.8" y1="19.6" x2="17.8" y2="23.5" stroke="#181a1f" strokeWidth="1" strokeLinecap="round" />
          <line x1="22.2" y1="19.6" x2="22.2" y2="23.5" stroke="#181a1f" strokeWidth="1" strokeLinecap="round" />
          <line x1="24.2" y1="19.2" x2="24.2" y2="22.8" stroke="#181a1f" strokeWidth="1" strokeLinecap="round" />
        </svg>
      );
    case 'mage':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full" aria-hidden="true">
          <rect width="40" height="40" fill="#101522" />
          <path d="M7 39 C9 28, 14 26, 20 26 C26 26, 31 28, 33 39 Z" fill="#1d3b75" stroke="#60a5fa" strokeWidth="1" />
          <path d="M10 24 L20 5 L30 24 C27 27, 13 27, 10 24 Z" fill="#1e3a8a" stroke="#93c5fd" strokeWidth="1" />
          <ellipse cx="20" cy="20" rx="5.5" ry="5" fill="#131926" />
          <circle cx="17.8" cy="19.8" r="1.3" fill="#60a5fa" />
          <circle cx="22.2" cy="19.8" r="1.3" fill="#60a5fa" />
          <polygon points="20,9 22,12 20,15 18,12" fill="#e0f2fe" opacity="0.85" />
        </svg>
      );
    case 'ninja':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full" aria-hidden="true">
          <rect width="40" height="40" fill="#171122" />
          <path d="M7 39 C9 29, 14 26, 20 26 C26 26, 31 29, 33 39 Z" fill="#2e1d4a" stroke="#a855f7" strokeWidth="1" />
          <circle cx="20" cy="18" r="8.2" fill="#231936" stroke="#7c3aed" strokeWidth="1" />
          <rect x="13.5" y="15.2" width="13" height="4.2" rx="1.4" fill="#d9be9f" />
          <line x1="15.5" y1="17.2" x2="18.2" y2="17.4" stroke="#1e1b2e" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="21.8" y1="17.4" x2="24.5" y2="17.2" stroke="#1e1b2e" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M12 13.5 L28 13.5" stroke="#c084fc" strokeWidth="2.2" />
          <path d="M28 13.5 L34 17.5" stroke="#a855f7" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'paladin':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full" aria-hidden="true">
          <rect width="40" height="40" fill="#1c180d" />
          <path d="M7 39 C9 28, 14 25, 20 25 C26 25, 31 28, 33 39 Z" fill="#a88432" stroke="#fde68a" strokeWidth="1" />
          <path d="M12.5 22 C12.5 11, 16 8.5, 20 8.5 C24 8.5, 27.5 11, 27.5 22 L25 27.5 L20 29 L15 27.5 Z" fill="#d8c58e" stroke="#614c1c" strokeWidth="1" />
          <path d="M13 11 L17 6 L20 9.5 L23 6 L27 11" fill="none" stroke="#fde047" strokeWidth="1.6" strokeLinejoin="round" />
          <line x1="15.5" y1="18.5" x2="24.5" y2="18.5" stroke="#36280d" strokeWidth="2" />
          <line x1="20" y1="14" x2="20" y2="25" stroke="#fde047" strokeWidth="1.5" />
        </svg>
      );
    case 'pyromancer':
      return (
        <svg viewBox="0 0 40 40" className="w-full h-full" aria-hidden="true">
          <rect width="40" height="40" fill="#1f110b" />
          <path d="M7 39 C9 28, 14 26, 20 26 C26 26, 31 28, 33 39 Z" fill="#7c2412" stroke="#fb923c" strokeWidth="1" />
          <path d="M11 25 C11 12, 15 7.5, 20 7.5 C25 7.5, 29 12, 29 25 L26 28 L14 28 Z" fill="#5e1b0d" stroke="#f97316" strokeWidth="1" />
          <ellipse cx="20" cy="19.5" rx="5.5" ry="5" fill="#1a0b07" />
          <circle cx="17.8" cy="19.2" r="1.4" fill="#fb923c" />
          <circle cx="22.2" cy="19.2" r="1.4" fill="#fb923c" />
          <path d="M20 5 Q22.5 9.5 20 12.5 Q17.5 9.5 20 5 Z" fill="#fde047" />
        </svg>
      );
  }
};

function matchesShopCategory(entry: ShopEntry, cat: ShopCategoryId): boolean {
  if (cat === 'all') return true;
  if (cat === 'consumables') return entry.kind === 'consumable';
  if (cat === 'accessories') return entry.kind === 'ring';
  if (cat === 'armor') return entry.kind === 'cosmetic';
  if (entry.kind !== 'weapon') return false;
  const w = entry.weapon;
  if (cat === 'staves') return w.kind === 'magic';
  if (cat === 'light_blades') {
    return (
      w.kind !== 'magic' &&
      (w.meleeCategory === 'straight_sword' || w.meleeCategory === 'spear' || w.meleeCategory === 'daggers')
    );
  }
  if (cat === 'heavy_weapons') {
    return (
      w.kind !== 'magic' &&
      (w.meleeCategory === 'axe' ||
        w.meleeCategory === 'greatsword' ||
        w.meleeCategory === 'hammer' ||
        w.meleeCategory === 'greatclub')
    );
  }
  return false;
}

function getOffhandLabelForClass(classId: HeroClassId): string {
  if (classId === 'warrior') return 'Escudo de Ferro';
  if (classId === 'paladin') return 'Égide da Aurora';
  if (classId === 'ninja') return 'Adaga Secundária';
  if (classId === 'mage') return 'Foco Arcano';
  return 'Braseiro Ígneo';
}

export const MerchantModal: React.FC<MerchantModalProps> = ({
  hud,
  activePoi,
  equipTarget,
  onSelectTarget,
  onClose,
  onBuyWeapon,
  onBuyRing,
  onBuyCosmetic,
  onBuyConsumable,
}) => {
  const merchantBiome = activePoi?.biome ?? hud.currentBiome;
  const [categoryIdx, setCategoryIdx] = useState<number>(0);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const activeCategory = SHOP_CATEGORIES[categoryIdx];

  // Build unified merchant catalog using our game's exact biome economy & items
  const allEntries = useMemo<ShopEntry[]>(() => {
    const shop = getShopInventoryForBiome(merchantBiome);
    const biomeCosmetics = getCosmeticsForBiome(merchantBiome);
    const entries: ShopEntry[] = [];

    for (const w of shop.weapons) {
      entries.push({ kind: 'weapon', key: `wp_${w.id}`, name: w.name, price: w.price, rarity: w.rarity, weapon: w });
    }
    for (const c of biomeCosmetics) {
      entries.push({ kind: 'cosmetic', key: `cos_${c.id}`, name: c.name, price: c.price, rarity: c.rarity, cosmetic: c });
    }
    for (const r of shop.rings) {
      entries.push({ kind: 'ring', key: `rg_${r.id}`, name: r.name, price: r.price, rarity: r.rarity, ring: r });
    }
    for (const con of CONSUMABLES_CATALOG) {
      entries.push({
        kind: 'consumable',
        key: `con_${con.id}`,
        name: con.name,
        price: con.price,
        rarity: con.rarity,
        consumable: con,
      });
    }
    return entries;
  }, [merchantBiome]);

  const filteredEntries = useMemo(
    () => allEntries.filter((e) => matchesShopCategory(e, activeCategory.id)),
    [allEntries, activeCategory.id]
  );

  // Keep a valid selected item whenever category changes
  useEffect(() => {
    if (filteredEntries.length === 0) {
      setSelectedKey(null);
      setHoveredKey(null);
      return;
    }
    setSelectedKey((prev) =>
      prev && filteredEntries.some((e) => e.key === prev) ? prev : filteredEntries[0].key
    );
    setHoveredKey(null);
  }, [filteredEntries]);

  // Hover previews immediately on PC; falls back to locked selection (PC click / Mobile tap)
  const inspectedEntry: ShopEntry | null = useMemo(() => {
    const activeKey = hoveredKey ?? selectedKey;
    if (activeKey) {
      const found = filteredEntries.find((e) => e.key === activeKey);
      if (found) return found;
    }
    return filteredEntries[0] ?? null;
  }, [filteredEntries, hoveredKey, selectedKey]);

  // Selected character on the right-hand Character Sheet (J1 = 1/2, J2 = 2/2)
  const targetActor = equipTarget === 'p1' ? hud.p1 : hud.p2;
  const targetClassDef = HERO_CLASSES[targetActor.classId];
  const partyIndexLabel = equipTarget === 'p1' ? '1/2' : '2/2';
  const partyTag = equipTarget === 'p1' ? 'J1' : 'J2';

  const cycleCategory = (dir: -1 | 1) => {
    setCategoryIdx((prev) => (prev + dir + SHOP_CATEGORIES.length) % SHOP_CATEGORIES.length);
  };

  const toggleCharacter = () => {
    onSelectTarget(equipTarget === 'p1' ? 'p2' : 'p1');
  };

  // Compatibility helpers
  const canClassUse = (entry: ShopEntry | null, classId: HeroClassId): boolean => {
    if (!entry) return false;
    if (entry.kind === 'weapon') return entry.weapon.allowedClasses.includes(classId);
    return true;
  };

  const isTargetCompatible = canClassUse(inspectedEntry, targetActor.classId);

  const isOwnedCosmetic =
    inspectedEntry?.kind === 'cosmetic' &&
    hud.inventoryCosmetics.some((c) => c.id === inspectedEntry.cosmetic.id);

  // Compute exact current vs projected stats for the selected hero
  const statComparison = useMemo(() => {
    const current = computeHeroStats(
      targetActor.classId,
      targetActor.level,
      targetActor.weapon,
      targetActor.rings
    );

    let projected = current;
    let ringReplaceSlot: 0 | 1 | null = null;
    let replaceKind: 'weapon' | 'ring0' | 'ring1' | 'armor' | null = null;
    let staminaCostDelta = 0;
    let attackSpeedPctDelta = 0;
    let critPctDelta = 0;
    let extraNote: { text: string; positive: boolean } | null = null;

    if (inspectedEntry && isTargetCompatible) {
      if (inspectedEntry.kind === 'weapon') {
        replaceKind = 'weapon';
        projected = computeHeroStats(
          targetActor.classId,
          targetActor.level,
          inspectedEntry.weapon,
          targetActor.rings
        );
        critPctDelta = Math.round((projected.critChance - current.critChance) * 100);

        const curSpeed = getWeaponCategoryModifiers(targetActor.weapon).speedMult;
        const nextSpeed = getWeaponCategoryModifiers(inspectedEntry.weapon).speedMult;
        attackSpeedPctDelta = Math.round(((nextSpeed - curSpeed) / Math.max(0.1, curSpeed)) * 100);

        const curStam =
          targetActor.weapon.kind === 'magic' ? 0 : getMeleeAttackStaminaCost(targetActor.weapon);
        const nextStam =
          inspectedEntry.weapon.kind === 'magic' ? 0 : getMeleeAttackStaminaCost(inspectedEntry.weapon);
        staminaCostDelta = nextStam - curStam;
      } else if (inspectedEntry.kind === 'ring') {
        const emptySlot = targetActor.rings[0] === null ? 0 : targetActor.rings[1] === null ? 1 : -1;
        ringReplaceSlot = emptySlot !== -1 ? (emptySlot as 0 | 1) : 0;
        replaceKind = ringReplaceSlot === 0 ? 'ring0' : 'ring1';
        const nextRings: (RingItem | null)[] = [...targetActor.rings];
        nextRings[ringReplaceSlot] = inspectedEntry.ring;
        projected = computeHeroStats(
          targetActor.classId,
          targetActor.level,
          targetActor.weapon,
          nextRings
        );
        critPctDelta = Math.round((projected.critChance - current.critChance) * 100);

        if (inspectedEntry.ring.effect === 'damage_reduction') {
          const drDelta = Math.round((projected.damageReduction - current.damageReduction) * 100);
          if (drDelta !== 0) {
            extraNote = {
              text: `${drDelta > 0 ? '+' : ''}${drDelta}% Red. Dano`,
              positive: drDelta > 0,
            };
          }
        } else if (inspectedEntry.ring.effect === 'lifesteal') {
          const lsDelta = Math.round((projected.lifesteal - current.lifesteal) * 100);
          if (lsDelta !== 0) {
            extraNote = {
              text: `${lsDelta > 0 ? '+' : ''}${lsDelta}% Roubo de Vida`,
              positive: lsDelta > 0,
            };
          }
        } else if (inspectedEntry.ring.effect === 'mana_regen') {
          const mrDelta = Math.round((projected.manaRegen - current.manaRegen) * 100);
          if (mrDelta !== 0) {
            extraNote = {
              text: `${mrDelta > 0 ? '+' : ''}${mrDelta}% Poção MP`,
              positive: mrDelta > 0,
            };
          }
        }
      } else if (inspectedEntry.kind === 'cosmetic') {
        replaceKind = 'armor';
      }
    }

    return {
      current,
      projected,
      replaceKind,
      ringReplaceSlot,
      staminaCostDelta,
      attackSpeedPctDelta,
      critPctDelta,
      extraNote,
    };
  }, [inspectedEntry, isTargetCompatible, targetActor]);

  // Live 3D bust preview: shows the selected hero's real model & equipment (previewing hovered/selected compatible gear live!)
  const previewWeapon =
    inspectedEntry?.kind === 'weapon' && isTargetCompatible
      ? inspectedEntry.weapon
      : targetActor.weapon;
  const previewCosmetics: Record<CosmeticSlot, CosmeticItem | null> = useMemo(() => {
    if (inspectedEntry?.kind === 'cosmetic') {
      return {
        ...targetActor.cosmetics,
        [inspectedEntry.cosmetic.slot]: inspectedEntry.cosmetic,
      };
    }
    return targetActor.cosmetics;
  }, [inspectedEntry, targetActor.cosmetics]);

  const canAfford = inspectedEntry ? hud.gold >= inspectedEntry.price : false;
  const canBuyOnly = Boolean(inspectedEntry && canAfford && !isOwnedCosmetic);
  const canBuyAndEquip = Boolean(
    inspectedEntry &&
      canAfford &&
      !isOwnedCosmetic &&
      inspectedEntry.kind !== 'consumable' &&
      isTargetCompatible
  );

  const handleBuyOnly = () => {
    if (!inspectedEntry || !canBuyOnly) return;
    if (inspectedEntry.kind === 'weapon') onBuyWeapon(inspectedEntry.weapon.id, null);
    else if (inspectedEntry.kind === 'ring') onBuyRing(inspectedEntry.ring.id, null);
    else if (inspectedEntry.kind === 'cosmetic') onBuyCosmetic(inspectedEntry.cosmetic.id, null);
    else onBuyConsumable(inspectedEntry.consumable.id);
  };

  const handleBuyAndEquip = () => {
    if (!inspectedEntry || !canBuyAndEquip) return;
    if (inspectedEntry.kind === 'weapon') onBuyWeapon(inspectedEntry.weapon.id, equipTarget);
    else if (inspectedEntry.kind === 'ring') onBuyRing(inspectedEntry.ring.id, equipTarget);
    else if (inspectedEntry.kind === 'cosmetic') onBuyCosmetic(inspectedEntry.cosmetic.id, equipTarget);
  };

  // Build quick stat delta lines for the central detail panel
  const quickDeltas = useMemo(() => {
    const list: Array<{ label: string; tone: 'pos' | 'neg' | 'neutral' }> = [];
    if (!inspectedEntry) return list;
    if (inspectedEntry.kind === 'consumable') {
      list.push({ label: inspectedEntry.consumable.effectSummary, tone: 'neutral' });
      return list;
    }
    if (inspectedEntry.kind === 'cosmetic') {
      list.push({ label: 'Aparência Regional (Sem alteração de status)', tone: 'neutral' });
      return list;
    }
    if (!isTargetCompatible) {
      list.push({
        label: `Incompatível com ${targetClassDef.name}`,
        tone: 'neg',
      });
      return list;
    }

    const hpD = statComparison.projected.maxHp - statComparison.current.maxHp;
    const mpD = statComparison.projected.maxMp - statComparison.current.maxMp;
    const atkD = statComparison.projected.attack - statComparison.current.attack;
    const defD = statComparison.projected.defense - statComparison.current.defense;
    const velD = Number((statComparison.projected.moveSpeed - statComparison.current.moveSpeed).toFixed(1));

    if (atkD !== 0) list.push({ label: `${atkD > 0 ? '+' : ''}${atkD} ATK`, tone: atkD > 0 ? 'pos' : 'neg' });
    if (hpD !== 0) list.push({ label: `${hpD > 0 ? '+' : ''}${hpD} HP`, tone: hpD > 0 ? 'pos' : 'neg' });
    if (mpD !== 0) list.push({ label: `${mpD > 0 ? '+' : ''}${mpD} MP`, tone: mpD > 0 ? 'pos' : 'neg' });
    if (defD !== 0) list.push({ label: `${defD > 0 ? '+' : ''}${defD} DEF`, tone: defD > 0 ? 'pos' : 'neg' });
    if (velD !== 0) list.push({ label: `${velD > 0 ? '+' : ''}${velD} VEL`, tone: velD > 0 ? 'pos' : 'neg' });
    if (statComparison.critPctDelta !== 0) {
      const d = statComparison.critPctDelta;
      list.push({ label: `${d > 0 ? '+' : ''}${d}% CRIT`, tone: d > 0 ? 'pos' : 'neg' });
    }
    if (statComparison.attackSpeedPctDelta !== 0) {
      const d = statComparison.attackSpeedPctDelta;
      list.push({ label: `${d > 0 ? '+' : ''}${d}% Vel. Ataque`, tone: d > 0 ? 'pos' : 'neg' });
    }
    if (statComparison.staminaCostDelta !== 0) {
      const d = statComparison.staminaCostDelta;
      // Higher stamina cost is a drawback (red), lower stamina cost is a benefit (green)
      list.push({ label: `${d > 0 ? '+' : ''}${d} Custo EN`, tone: d < 0 ? 'pos' : 'neg' });
    }
    if (statComparison.extraNote) {
      list.push({
        label: statComparison.extraNote.text,
        tone: statComparison.extraNote.positive ? 'pos' : 'neg',
      });
    }
    if (list.length === 0) {
      list.push({ label: 'Sem alteração nos atributos base', tone: 'neutral' });
    }
    return list;
  }, [inspectedEntry, isTargetCompatible, statComparison, targetClassDef.name]);

  // Helper for live stat comparison rows in the right sidebar
  const renderStatRow = (label: string, currentVal: number, projectedVal: number, decimals = 0) => {
    const rawDiff = projectedVal - currentVal;
    const diff = decimals > 0 ? Number(rawDiff.toFixed(decimals)) : Math.round(rawDiff);
    const fmt = (n: number) => (decimals > 0 ? n.toFixed(decimals) : String(Math.round(n)));
    const isUp = diff > 0;
    const isDown = diff < 0;

    return (
      <div
        key={label}
        className="flex items-center justify-between px-2 py-[3px] border-b border-[#c8a86b]/12 last:border-b-0"
      >
        <span className="font-display text-[10px] sm:text-[11px] tracking-[0.14em] text-[#b4a07d]">
          {label}
        </span>
        <div className="flex items-center gap-1.5 font-mono-num tabular-nums text-[11px] sm:text-xs font-semibold">
          <span className={isUp ? 'text-[#86efac]' : isDown ? 'text-[#fca5a5]' : 'text-[#efe4ce]'}>
            {fmt(projectedVal)}
          </span>
          {isUp && (
            <span className="text-[10px] text-[#4ade80] whitespace-nowrap">
              (▲ +{fmt(diff)})
            </span>
          )}
          {isDown && (
            <span className="text-[10px] text-[#f87171] whitespace-nowrap">
              (▼ {fmt(diff)})
            </span>
          )}
        </div>
      </div>
    );
  };

  // Armor display in right-hand equipped gear list
  const activeArmorSlot: CosmeticSlot =
    inspectedEntry?.kind === 'cosmetic' ? inspectedEntry.cosmetic.slot : 'head';
  const equippedArmorDisplay =
    targetActor.cosmetics[activeArmorSlot]?.name ??
    targetActor.cosmetics.head?.name ??
    targetActor.cosmetics.cloak?.name ??
    targetActor.cosmetics.shoulders?.name ??
    'Armadura da Classe';
  const equippedArmorSub =
    inspectedEntry?.kind === 'cosmetic'
      ? COSMETIC_SLOT_LABELS[inspectedEntry.cosmetic.slot]
      : 'Armadura';

  // Extract property lines for the central panel
  const renderItemProperties = (entry: ShopEntry) => {
    if (entry.kind === 'weapon') {
      const w = entry.weapon;
      const cat = w.meleeCategory ? MELEE_WEAPON_CATEGORIES[w.meleeCategory] : null;
      const elem = ELEMENT_LABELS[w.element];
      const totalRange = (targetClassDef.attackRange + w.rangeBonus).toFixed(1);
      const stamCost = w.kind === 'magic' ? 0 : getMeleeAttackStaminaCost(w);
      return (
        <div className="space-y-1 text-[11px] sm:text-xs">
          <div className="flex items-center justify-between gap-2 border-b border-[#c8a86b]/15 pb-1">
            <span className="text-[#a79270]">Categoria</span>
            <span className="text-[#efe4ce] font-medium">
              {cat ? cat.label : w.kind === 'magic' ? 'Cajado Arcano' : 'Arma Híbrida'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 border-b border-[#c8a86b]/15 pb-1">
            <span className="text-[#a79270]">Elemento</span>
            <span className="font-medium" style={{ color: elem.color }}>
              {elem.label}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 border-b border-[#c8a86b]/15 pb-1">
            <span className="text-[#a79270]">Alcance / Peso</span>
            <span className="text-[#e8dcc4] font-mono-num tabular-nums">
              {totalRange}m · {cat ? `Vel. ${cat.speedLabel}` : 'Mágica'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 border-b border-[#c8a86b]/15 pb-1">
            <span className="text-[#a79270]">Custo de Energia</span>
            <span className="text-[#e8d5ae] font-mono-num tabular-nums">
              {w.kind === 'magic' ? '0 EN (Arcano)' : `${stamCost} EN / golpe`}
            </span>
          </div>
          {w.breakChance && w.breakChance > 0 && (
            <div className="flex items-center justify-between gap-2 border-b border-[#c8a86b]/15 pb-1">
              <span className="text-[#d9a45b]">Fragilidade</span>
              <span className="text-[#fbbf24] font-mono-num tabular-nums">
                {Math.round(w.breakChance * 100)}% de quebrar ao atacar
              </span>
            </div>
          )}
          {w.bleedProcChance && w.bleedProcChance > 0 && (
            <div className="flex items-center justify-between gap-2 border-b border-[#c8a86b]/15 pb-1">
              <span className="text-[#e18585]">Passiva</span>
              <span className="text-[#fca5a5] font-mono-num tabular-nums">
                {Math.round(w.bleedProcChance * 100)}% Sangramento ({w.bleedProcDuration ?? 8}s)
              </span>
            </div>
          )}
          {w.freezeProcChance && w.freezeProcChance > 0 && (
            <div className="flex items-center justify-between gap-2 border-b border-[#c8a86b]/15 pb-1">
              <span className="text-[#7dd3fc]">Passiva</span>
              <span className="text-[#bae6fd] font-mono-num tabular-nums">
                {Math.round(w.freezeProcChance * 100)}% Congelamento ({w.freezeProcDuration ?? 7}s)
              </span>
            </div>
          )}
          {w.styleNote && (
            <div className="flex items-center justify-between gap-2 border-b border-[#c8a86b]/15 pb-1">
              <span className="text-[#a79270]">Estilo</span>
              <span className="text-[#e8d5ae] font-medium text-right">{w.styleNote}</span>
            </div>
          )}
          {w.weaponSkill ? (
            <div className="pt-1 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <WeaponSkillIcon kind={w.weaponSkill.iconKind} className="w-3.5 h-3.5 shrink-0" />
                  <span className="font-display text-[11px] font-semibold text-[#f3d485] truncate">
                    {w.weaponSkill.name} [Q]
                  </span>
                </div>
                <span className="font-mono-num tabular-nums text-[10px] text-[#93c5fd] shrink-0 whitespace-nowrap">
                  {w.weaponSkill.mpDrainPerSec
                    ? `${w.weaponSkill.mpDrainPerSec} MP/s · ${w.weaponSkill.cooldown}s`
                    : `${w.weaponSkill.mpCost} MP · ${w.weaponSkill.cooldown}s`}
                </span>
              </div>
              <p className="text-[10.5px] leading-snug text-[#cbbda4]">{w.weaponSkill.description}</p>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-[#a79270]">Habilidade Extra</span>
              <span className="text-[#8f7d5d]">Nenhuma</span>
            </div>
          )}
        </div>
      );
    }

    if (entry.kind === 'ring') {
      const r = entry.ring;
      return (
        <div className="space-y-1 text-[11px] sm:text-xs">
          <div className="flex items-center justify-between gap-2 border-b border-[#c8a86b]/15 pb-1">
            <span className="text-[#a79270]">Categoria</span>
            <span className="text-[#efe4ce] font-medium">Anel / Acessório Passivo</span>
          </div>
          <div className="flex items-center justify-between gap-2 border-b border-[#c8a86b]/15 pb-1">
            <span className="text-[#a79270]">Efeito</span>
            <span className="text-[#e8d5ae] font-medium">{RING_EFFECT_LABELS[r.effect]}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#a79270]">Custo de Energia</span>
            <span className="text-[#c6baa4]">Passivo (0 EN)</span>
          </div>
        </div>
      );
    }

    if (entry.kind === 'cosmetic') {
      const c = entry.cosmetic;
      return (
        <div className="space-y-1 text-[11px] sm:text-xs">
          <div className="flex items-center justify-between gap-2 border-b border-[#c8a86b]/15 pb-1">
            <span className="text-[#a79270]">Categoria</span>
            <span className="text-[#efe4ce] font-medium">Armadura · {COSMETIC_SLOT_LABELS[c.slot]}</span>
          </div>
          <div className="flex items-center justify-between gap-2 border-b border-[#c8a86b]/15 pb-1">
            <span className="text-[#a79270]">Origem</span>
            <span className="text-[#e8d5ae]">{BIOME_INFO[c.biome].name}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#a79270]">Custo de Energia</span>
            <span className="text-[#c6baa4]">0 EN (Visual Regional)</span>
          </div>
        </div>
      );
    }

    const con = entry.consumable;
    const ownedCount = hud.consumables[con.id];
    return (
      <div className="space-y-1 text-[11px] sm:text-xs">
        <div className="flex items-center justify-between gap-2 border-b border-[#c8a86b]/15 pb-1">
          <span className="text-[#a79270]">Categoria</span>
          <span className="text-[#efe4ce] font-medium">Consumível · Tecla [{con.keyHint}]</span>
        </div>
        <div className="flex items-center justify-between gap-2 border-b border-[#c8a86b]/15 pb-1">
          <span className="text-[#a79270]">Na Mochila</span>
          <span className="text-[#e8d5ae] font-mono-num tabular-nums">{ownedCount} un.</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[#a79270]">Custo de Energia</span>
          <span className="text-[#c6baa4]">0 EN (Uso Instantâneo)</span>
        </div>
      </div>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={activePoi?.name || 'Mercador'}
      className="fixed inset-0 z-40 flex items-center justify-center p-2 sm:p-4 lg:p-6 overflow-hidden pointer-events-auto select-none"
      style={{
        backgroundColor: '#0d0a08',
        backgroundImage:
          'radial-gradient(ellipse 52% 62% at 62% 48%, rgba(128, 82, 34, 0.25) 0%, rgba(54, 32, 15, 0.14) 45%, rgba(13, 10, 8, 0.96) 78%)',
      }}
    >
      {/* Subtle outer dark vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 56%, rgba(4, 2, 1, 0.74) 100%)',
        }}
      />

      {/* Lightweight drifting golden ember particles matching Inventory */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {EMBER_PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className="inv-ember absolute rounded-full"
            style={
              {
                left: p.left,
                bottom: p.bottom,
                width: `${p.size}px`,
                height: `${p.size}px`,
                background:
                  'radial-gradient(circle, #ffe49c 0%, #d98324 68%, rgba(217,131,36,0) 100%)',
                boxShadow: '0 0 6px rgba(245, 174, 66, 0.65)',
                animationDelay: p.delay,
                '--ember-dur': p.dur,
                '--ember-dx': p.dx,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* MAIN 2-BLOCK LAYOUT (Left+Center Shop Frame | Right Character Sheet & Comparator) */}
      <div className="relative z-10 w-full max-w-[1320px] h-full max-h-[94vh] grid grid-cols-[minmax(0,2.25fr)_minmax(215px,0.92fr)] gap-2 sm:gap-3.5 min-h-0">
        {/* ===================================================================
            LEFT + CENTER MAIN SHOP PANEL
        =================================================================== */}
        <OrnamentalPanel className="flex flex-col min-h-0 overflow-hidden p-2 sm:p-3.5">
          {/* Header: Left Merchant Name · Center Active Category · Right Gold */}
          <header className="shrink-0 grid grid-cols-[1fr_auto_1fr] items-center gap-2 pb-1.5 sm:pb-2.5 border-b border-[#c8a86b]/25">
            <div className="min-w-0">
              <span className="font-display text-[10px] sm:text-xs tracking-[0.14em] text-[#a79270] truncate block">
                {activePoi?.name || 'MERCADOR'} · {BIOME_INFO[merchantBiome].name}
              </span>
            </div>

            <div className="flex flex-col items-center">
              <h1 className="font-display text-xs sm:text-base lg:text-lg font-semibold tracking-[0.16em] text-[#f2e4c9] whitespace-nowrap">
                {activeCategory.title}
              </h1>
              <div
                className="relative mt-0.5 w-24 sm:w-36 h-[1px]"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, #c8a86b 20%, #f1d99e 50%, #c8a86b 80%, transparent 100%)',
                }}
              >
                <span
                  aria-hidden="true"
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[4px] h-[4px] rotate-45 bg-[#f2daa0]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-1.5 sm:gap-2 min-w-0">
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0 text-[#d8b873]"
                aria-hidden="true"
              >
                <polygon points="12,3 21,20 3,20" fill="none" stroke="currentColor" strokeWidth="1.6" />
                <polygon points="12,8 17,18 7,18" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.75" />
                <circle cx="12" cy="14.5" r="1.4" fill="currentColor" />
              </svg>
              <span className="font-display text-[10px] sm:text-[11px] tracking-[0.16em] text-[#a79270] hidden sm:inline">
                OURO
              </span>
              <span className="font-display text-sm sm:text-base font-semibold tracking-wider text-[#f3e3be] tabular-nums whitespace-nowrap">
                {hud.gold}
              </span>
            </div>
          </header>

          {/* Category Filter Icon Bar with < and > navigation arrows */}
          <div
            className="shrink-0 flex items-center justify-between gap-1 sm:gap-2 py-1.5 sm:py-2 border-b border-[#c8a86b]/20"
            role="tablist"
            aria-label="Categorias da loja"
          >
            <button
              type="button"
              aria-label="Categoria anterior"
              onClick={() => cycleCategory(-1)}
              className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 flex items-center justify-center border border-[#c8a86b]/40 bg-[#17120d] hover:border-[#ebd093] hover:text-[#f7e5b7] text-[#c8a86b] transition-colors cursor-pointer"
            >
              <svg viewBox="0 0 12 12" className="w-3 h-3" aria-hidden="true">
                <polyline points="8,2 4,6 8,10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            <div className="flex-1 flex items-center justify-around sm:justify-center sm:gap-3 overflow-x-auto py-0.5">
              {SHOP_CATEGORIES.map((cat, idx) => {
                const active = idx === categoryIdx;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={cat.tooltip}
                    title={cat.tooltip}
                    onClick={() => setCategoryIdx(idx)}
                    className={`relative w-9 h-8 sm:w-11 sm:h-10 shrink-0 flex items-center justify-center transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#ebd093] ${
                      active
                        ? 'border border-[#ebd093] bg-[#2a1f13] shadow-[inset_0_0_12px_rgba(218,178,96,0.28)]'
                        : 'border border-transparent hover:border-[#c8a86b]/35 hover:bg-[#1b150f]'
                    }`}
                  >
                    {active && (
                      <>
                        <span aria-hidden="true" className="absolute -top-[2px] -left-[2px] w-[4px] h-[4px] rotate-45 bg-[#f7e5b7]" />
                        <span aria-hidden="true" className="absolute -top-[2px] -right-[2px] w-[4px] h-[4px] rotate-45 bg-[#f7e5b7]" />
                        <span aria-hidden="true" className="absolute -bottom-[2px] -left-[2px] w-[4px] h-[4px] rotate-45 bg-[#f7e5b7]" />
                        <span aria-hidden="true" className="absolute -bottom-[2px] -right-[2px] w-[4px] h-[4px] rotate-45 bg-[#f7e5b7]" />
                      </>
                    )}
                    <CategoryIcon id={cat.id} active={active} />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              aria-label="Próxima categoria"
              onClick={() => cycleCategory(1)}
              className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 flex items-center justify-center border border-[#c8a86b]/40 bg-[#17120d] hover:border-[#ebd093] hover:text-[#f7e5b7] text-[#c8a86b] transition-colors cursor-pointer"
            >
              <svg viewBox="0 0 12 12" className="w-3 h-3" aria-hidden="true">
                <polyline points="4,2 8,6 4,10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          {/* Lower 2-Column Body: Left Item List | Center Item Details */}
          <div className="flex-1 min-h-0 grid grid-cols-[minmax(0,0.95fr)_minmax(0,1.25fr)] gap-2 sm:gap-3 pt-2 sm:pt-3">
            {/* LEFT COLUMN: Scrollable Item List + VOLTAR footer */}
            <div className="flex flex-col min-h-0 gap-2">
              <div
                className="flex-1 min-h-0 overflow-y-auto inv-gold-scroll border border-[#c8a86b]/35 bg-[#0e0b09]/92 p-1"
                role="listbox"
                aria-label="Lista de itens do mercador"
              >
                {filteredEntries.length === 0 ? (
                  <div className="h-full flex items-center justify-center p-4 text-center font-display text-xs text-[#8f7d5d]">
                    Nenhum item nesta categoria.
                  </div>
                ) : (
                  <div className="space-y-0.5">
                    {filteredEntries.map((entry) => {
                      const isSelected = selectedKey === entry.key;
                      const isHovered = hoveredKey === entry.key;
                      const isActive = isHovered || (!hoveredKey && isSelected);
                      const owned =
                        entry.kind === 'cosmetic' &&
                        hud.inventoryCosmetics.some((c) => c.id === entry.cosmetic.id);
                      const affordable = hud.gold >= entry.price;
                      const rarityColor = RARITY_COLORS[entry.rarity];

                      return (
                        <button
                          key={entry.key}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onMouseEnter={() => setHoveredKey(entry.key)}
                          onMouseLeave={() => setHoveredKey(null)}
                          onClick={() => setSelectedKey(entry.key)}
                          className={`w-full flex items-center justify-between gap-2 px-2 sm:px-2.5 py-2 sm:py-2.5 text-left border transition-all cursor-pointer ${
                            isActive
                              ? 'border-[#e6c478] bg-gradient-to-r from-[#2c2114] via-[#221910] to-[#17120c] shadow-[inset_0_0_12px_rgba(218,178,96,0.2)]'
                              : isSelected
                              ? 'border-[#c8a86b]/60 bg-[#1c150f]'
                              : 'border-transparent hover:border-[#c8a86b]/35 bg-transparent hover:bg-[#17120d]'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                            <span
                              aria-hidden="true"
                              className="w-[5px] h-[5px] rotate-45 shrink-0"
                              style={{ backgroundColor: rarityColor }}
                            />
                            <span
                              className="text-[11px] sm:text-xs font-medium truncate"
                              style={{ color: isActive ? '#f7ebd0' : entry.rarity === 'common' ? '#d9ceb8' : rarityColor }}
                            >
                              {entry.name}
                            </span>
                          </div>
                          <span
                            className={`font-mono-num tabular-nums text-[11px] sm:text-xs font-semibold shrink-0 whitespace-nowrap ${
                              owned
                                ? 'text-[#6ee7b7] text-[10px]'
                                : affordable
                                ? isActive
                                  ? 'text-[#f6d98c]'
                                  : 'text-[#d4b675]'
                                : 'text-[#f87171]'
                            }`}
                          >
                            {owned ? 'Adquirido' : `${entry.price}g`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Left Footer: VOLTAR button */}
              <div className="shrink-0 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 sm:px-6 py-2 font-display text-[11px] sm:text-xs tracking-[0.2em] border border-[#c8a86b]/55 bg-[#17120d] hover:border-[#ebd093] hover:bg-[#251c13] text-[#e8dcc4] hover:text-[#f8e7be] transition-colors cursor-pointer whitespace-nowrap"
                >
                  VOLTAR
                </button>
                <span className="text-[10px] text-[#8a785c] hidden sm:inline truncate">
                  {filteredEntries.length} {filteredEntries.length === 1 ? 'item' : 'itens'} disponíveis
                </span>
              </div>
            </div>

            {/* CENTER COLUMN: Compatibility Strip, Item Details, Properties, Quick Delta & Buy Actions */}
            <div className="flex flex-col min-h-0 border border-[#c8a86b]/35 bg-[#110d0a]/92 p-2 sm:p-3 justify-between gap-2 overflow-y-auto inv-gold-scroll">
              {inspectedEntry ? (
                <>
                  {/* Top: Compatible Classes Mini-Portrait Strip */}
                  <div className="shrink-0">
                    <div className="flex items-center justify-between gap-1 pb-1.5 border-b border-[#c8a86b]/20">
                      <div className="flex items-center gap-1.5 sm:gap-2">
                        {ALL_CLASS_IDS.map((cid) => {
                          const allowed = canClassUse(inspectedEntry, cid);
                          const isP1 = hud.p1.classId === cid;
                          const isP2 = hud.p2.classId === cid;
                          const isCurrentTarget = targetActor.classId === cid;
                          const partyBadge = isP1 && isP2 ? 'J1/2' : isP1 ? 'J1' : isP2 ? 'J2' : null;
                          const clickable = isP1 || isP2;

                          return (
                            <button
                              key={cid}
                              type="button"
                              title={`${HERO_CLASSES[cid].name} — ${allowed ? 'Pode equipar' : 'Não pode equipar'}`}
                              onClick={() => {
                                if (isP1 && !isP2) onSelectTarget('p1');
                                else if (isP2 && !isP1) onSelectTarget('p2');
                                else if (isP1 && isP2) toggleCharacter();
                              }}
                              className={`relative w-8 h-8 sm:w-10 sm:h-10 overflow-hidden border transition-all shrink-0 ${
                                clickable ? 'cursor-pointer' : 'cursor-default'
                              } ${
                                allowed
                                  ? isCurrentTarget
                                    ? 'border-[#f4d78f] shadow-[0_0_10px_rgba(232,194,104,0.45)] opacity-100'
                                    : 'border-[#c8a86b]/75 opacity-95 hover:border-[#f0d38b]'
                                  : 'border-[#4a3f32]/50 grayscale opacity-35'
                              }`}
                            >
                              <ClassMiniPortrait classId={cid} />
                              {!allowed && (
                                <span
                                  aria-hidden="true"
                                  className="absolute inset-0 flex items-center justify-center bg-black/45"
                                >
                                  <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 text-[#c8baa0]">
                                    <rect x="3.5" y="7.5" width="9" height="6.5" rx="1" fill="none" stroke="currentColor" strokeWidth="1.5" />
                                    <path d="M5.5 7.5 V5.5 C5.5 4, 10.5 4, 10.5 5.5 V7.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                                  </svg>
                                </span>
                              )}
                              {partyBadge && (
                                <span className="absolute bottom-0 right-0 px-1 bg-[#0d0a08]/90 text-[8px] font-display font-bold tracking-wider text-[#f3d485] leading-tight">
                                  {partyBadge}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                      <span className="text-[9px] sm:text-[10px] font-display tracking-[0.12em] text-[#9b8868] hidden lg:inline">
                        COMPATIBILIDADE
                      </span>
                    </div>

                    {/* Item Artwork + Name + Description */}
                    <div className="flex items-start gap-2.5 sm:gap-3 pt-2.5">
                      <div
                        className="relative w-14 h-14 sm:w-16 sm:h-16 shrink-0 flex items-center justify-center p-1.5"
                        style={{
                          background: 'linear-gradient(180deg, rgba(28, 22, 16, 0.9) 0%, rgba(14, 11, 8, 0.96) 100%)',
                          border: `1px solid ${RARITY_FRAME_GLOW[inspectedEntry.rarity].border}`,
                          boxShadow: 'inset 0 0 14px rgba(176, 132, 64, 0.16)',
                        }}
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-[1px]"
                          style={{ background: RARITY_FRAME_GLOW[inspectedEntry.rarity].glow }}
                        />
                        <span aria-hidden="true" className="absolute -top-[2px] -left-[2px] w-[4px] h-[4px] rotate-45 bg-[#d9ba7c]" />
                        <span aria-hidden="true" className="absolute -top-[2px] -right-[2px] w-[4px] h-[4px] rotate-45 bg-[#d9ba7c]" />
                        <span aria-hidden="true" className="absolute -bottom-[2px] -left-[2px] w-[4px] h-[4px] rotate-45 bg-[#d9ba7c]" />
                        <span aria-hidden="true" className="absolute -bottom-[2px] -right-[2px] w-[4px] h-[4px] rotate-45 bg-[#d9ba7c]" />
                        <div className="relative z-10 w-full h-full flex items-center justify-center">
                          {inspectedEntry.kind === 'weapon' && <WeaponArtwork weapon={inspectedEntry.weapon} />}
                          {inspectedEntry.kind === 'ring' && <RingArtwork ring={inspectedEntry.ring} />}
                          {inspectedEntry.kind === 'cosmetic' && <CosmeticArtwork cosmetic={inspectedEntry.cosmetic} />}
                          {inspectedEntry.kind === 'consumable' && <ConsumableArtwork type={inspectedEntry.consumable.id} />}
                        </div>
                      </div>

                      <div className="min-w-0 flex-1">
                        <h2
                          className="font-display text-xs sm:text-sm lg:text-base font-bold tracking-wide leading-tight"
                          style={{
                            color:
                              inspectedEntry.rarity === 'common'
                                ? '#f0e4cc'
                                : RARITY_COLORS[inspectedEntry.rarity],
                          }}
                        >
                          {inspectedEntry.name}
                        </h2>
                        <div className="text-[10px] sm:text-[11px] text-[#a79270] mt-0.5">
                          {RARITY_LABELS[inspectedEntry.rarity]}
                          {isOwnedCosmetic ? ' · Já adquirido' : ''}
                        </div>
                        <p className="text-[11px] sm:text-xs text-[#cbbda4] leading-snug mt-1">
                          {inspectedEntry.kind === 'weapon'
                            ? inspectedEntry.weapon.description
                            : inspectedEntry.kind === 'ring'
                            ? inspectedEntry.ring.description
                            : inspectedEntry.kind === 'cosmetic'
                            ? inspectedEntry.cosmetic.description
                            : inspectedEntry.consumable.description}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Middle: Properties & Quick Status Delta Summary */}
                  <div className="space-y-2 pt-1.5 border-t border-[#c8a86b]/20">
                    {renderItemProperties(inspectedEntry)}

                    {/* Quick Status Change Summary vs Right-Panel Hero */}
                    <div className="pt-1.5 border-t border-[#c8a86b]/20">
                      <div className="text-[9px] sm:text-[10px] font-display tracking-[0.14em] text-[#9b8868] mb-1">
                        COMPARAÇÃO COM {partyTag} · {targetClassDef.name.toUpperCase()}
                      </div>
                      <div className="flex flex-wrap gap-x-3 gap-y-0.5 font-mono-num tabular-nums text-[11px] sm:text-xs font-semibold">
                        {quickDeltas.map((d, idx) => (
                          <span
                            key={idx}
                            className={
                              d.tone === 'pos'
                                ? 'text-[#4ade80]'
                                : d.tone === 'neg'
                                ? 'text-[#f87171]'
                                : 'text-[#d8c8a8]'
                            }
                          >
                            {d.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Bottom: Price & Side-by-Side COMPRAR / COMPRAR E EQUIPAR buttons */}
                  <div className="shrink-0 pt-2 border-t border-[#c8a86b]/25 space-y-2">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="font-display tracking-[0.12em] text-[#b4a07d]">PREÇO</span>
                      <span
                        className={`font-mono-num tabular-nums font-bold ${
                          isOwnedCosmetic
                            ? 'text-[#6ee7b7]'
                            : canAfford
                            ? 'text-[#f3d485]'
                            : 'text-[#f87171]'
                        }`}
                      >
                        {isOwnedCosmetic
                          ? 'JÁ ADQUIRIDO'
                          : `${inspectedEntry.price} Ouro${!canAfford ? ' (Insuficiente)' : ''}`}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={!canBuyOnly}
                        onClick={handleBuyOnly}
                        className={`py-2 px-2 font-display text-[10px] sm:text-xs tracking-[0.14em] border transition-colors whitespace-nowrap ${
                          canBuyOnly
                            ? 'border-[#c8a86b]/70 bg-[#1d1610] hover:bg-[#2c2116] hover:border-[#ebd093] text-[#efe4ce] cursor-pointer'
                            : 'border-[#5a4e3d]/35 bg-[#13100d] text-[#6d604d] cursor-not-allowed opacity-55'
                        }`}
                      >
                        COMPRAR
                      </button>

                      <button
                        type="button"
                        disabled={!canBuyAndEquip}
                        onClick={handleBuyAndEquip}
                        className={`py-2 px-2 font-display text-[10px] sm:text-xs font-semibold tracking-[0.12em] border transition-colors whitespace-nowrap ${
                          canBuyAndEquip
                            ? 'border-[#e8c675] bg-gradient-to-b from-[#3b2b17] to-[#261b0e] hover:from-[#4d381e] hover:to-[#322413] text-[#fcf0cf] shadow-[inset_0_0_12px_rgba(232,198,117,0.22)] cursor-pointer'
                            : 'border-[#5a4e3d]/35 bg-[#13100d] text-[#6d604d] cursor-not-allowed opacity-50'
                        }`}
                      >
                        COMPRAR E EQUIPAR
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center font-display text-xs text-[#8f7d5d]">
                  Selecione um item para inspecionar.
                </div>
              )}
            </div>
          </div>
        </OrnamentalPanel>

        {/* ===================================================================
            RIGHT SIDEBAR: CHARACTER SHEET & LIVE STAT COMPARATOR
        =================================================================== */}
        <div className="flex flex-col gap-2 sm:gap-2.5 min-h-0">
          {/* Top Character Selector Box (< 1/2 > + Class Name) */}
          <OrnamentalPanel className="shrink-0 px-2 py-1.5 sm:px-3 sm:py-2">
            <div className="flex items-center justify-between gap-1">
              <button
                type="button"
                aria-label="Personagem anterior"
                onClick={toggleCharacter}
                className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center border border-[#c8a86b]/45 bg-[#17120d] hover:border-[#ebd093] text-[#d6b879] cursor-pointer"
              >
                <svg viewBox="0 0 12 12" className="w-3 h-3" aria-hidden="true">
                  <polyline points="8,2 4,6 8,10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              <div className="flex flex-col items-center leading-tight min-w-0">
                <span className="font-mono-num tabular-nums text-[11px] sm:text-xs font-semibold text-[#e8d4a6]">
                  {partyIndexLabel}
                </span>
                <span className="font-display text-xs sm:text-sm font-semibold tracking-[0.12em] text-[#f3e6cc] truncate">
                  {targetClassDef.name}
                </span>
              </div>

              <button
                type="button"
                aria-label="Próximo personagem"
                onClick={toggleCharacter}
                className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center border border-[#c8a86b]/45 bg-[#17120d] hover:border-[#ebd093] text-[#d6b879] cursor-pointer"
              >
                <svg viewBox="0 0 12 12" className="w-3 h-3" aria-hidden="true">
                  <polyline points="4,2 8,6 4,10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </OrnamentalPanel>

          {/* Character Portrait + Live Stats + Equipped Gear Slots */}
          <OrnamentalPanel className="flex-1 min-h-0 flex flex-col overflow-hidden p-2 sm:p-2.5 gap-1.5 sm:gap-2">
            {/* Hero Name & Level Header */}
            <div className="shrink-0 text-center pb-1 border-b border-[#c8a86b]/25">
              <div className="font-display text-[11px] sm:text-xs font-semibold tracking-[0.12em] text-[#f0e2c4] truncate">
                {partyTag} - {targetClassDef.name} · Nv. {targetActor.level}
              </div>
            </div>

            {/* Live 3D Bust Portrait of Our Actual Game Hero */}
            <div
              className="relative shrink-0 h-[108px] sm:h-[138px] lg:h-[164px] w-full overflow-hidden border border-[#c8a86b]/45"
              style={{
                background:
                  'radial-gradient(ellipse 72% 76% at 50% 42%, rgba(124, 82, 38, 0.34) 0%, rgba(28, 20, 14, 0.92) 66%, rgba(12, 9, 7, 0.98) 100%)',
              }}
            >
              <CharacterPreview3D
                classId={targetActor.classId}
                isBot={targetActor.isBot}
                weapon={previewWeapon}
                cosmetics={previewCosmetics}
                variant="bust"
              />
              {!isTargetCompatible && inspectedEntry?.kind === 'weapon' && (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-[#1a0b0b]/85 border-t border-[#f87171]/40 px-2 py-0.5 text-center text-[9px] font-display tracking-wider text-[#fca5a5]">
                  Classe incompatível
                </div>
              )}
            </div>

            {/* Compact Current Weapon Sub-bar (mirrors reference's equipped banner under portrait) */}
            <div className="shrink-0 flex items-center justify-between gap-1.5 px-2 py-1 border border-[#c8a86b]/25 bg-[#15100c]">
              <span className="text-[10px] font-display tracking-wider text-[#a79270] shrink-0">
                ATUAL
              </span>
              <span
                className="text-[10px] sm:text-[11px] font-medium truncate"
                style={{
                  color:
                    targetActor.weapon.rarity === 'common'
                      ? '#e8dcc4'
                      : RARITY_COLORS[targetActor.weapon.rarity],
                }}
              >
                {targetActor.weapon.name}
              </span>
            </div>

            {/* Real-Time Stat Comparator Table */}
            <div className="shrink-0 border border-[#c8a86b]/30 bg-[#0e0b09]/92">
              {renderStatRow('HP', statComparison.current.maxHp, statComparison.projected.maxHp)}
              {renderStatRow('MP', statComparison.current.maxMp, statComparison.projected.maxMp)}
              {renderStatRow('EN', targetActor.maxStamina, targetActor.maxStamina)}
              {renderStatRow('ATK', statComparison.current.attack, statComparison.projected.attack)}
              {renderStatRow('DEF', statComparison.current.defense, statComparison.projected.defense)}
              {renderStatRow('VEL', statComparison.current.moveSpeed, statComparison.projected.moveSpeed, 1)}
            </div>

            {/* Equipped Gear List with Golden Replacement Highlight */}
            <div className="flex-1 min-h-0 overflow-y-auto inv-gold-scroll border border-[#c8a86b]/30 bg-[#0e0b09]/90 p-1 space-y-0.5">
              {[
                {
                  slotKey: 'weapon',
                  label: 'Arma Principal',
                  value: targetActor.weapon.name,
                  highlighted: statComparison.replaceKind === 'weapon',
                },
                {
                  slotKey: 'offhand',
                  label: 'Secundária',
                  value: getOffhandLabelForClass(targetActor.classId),
                  highlighted: false,
                },
                {
                  slotKey: 'armor',
                  label: equippedArmorSub,
                  value: equippedArmorDisplay,
                  highlighted: statComparison.replaceKind === 'armor',
                },
                {
                  slotKey: 'ring0',
                  label: 'Acessório I',
                  value: targetActor.rings[0]?.name ?? '---',
                  highlighted: statComparison.replaceKind === 'ring0',
                },
                {
                  slotKey: 'ring1',
                  label: 'Acessório II',
                  value: targetActor.rings[1]?.name ?? '---',
                  highlighted: statComparison.replaceKind === 'ring1',
                },
              ].map((row) => (
                <div
                  key={row.slotKey}
                  className={`flex items-center justify-between gap-1.5 px-2 py-1 border text-[10px] sm:text-[11px] transition-all ${
                    row.highlighted
                      ? 'border-[#ebd093] bg-gradient-to-r from-[#3b2b15] via-[#2c2010] to-[#1e160c] text-[#fff2cd] shadow-[inset_0_0_10px_rgba(235,208,147,0.28)]'
                      : 'border-transparent text-[#c8baa0]'
                  }`}
                >
                  <span
                    className={`font-display text-[9px] sm:text-[10px] tracking-wider shrink-0 ${
                      row.highlighted ? 'text-[#f6d98c]' : 'text-[#8e7c5f]'
                    }`}
                  >
                    {row.label}
                  </span>
                  <span className="truncate font-medium text-right">{row.value}</span>
                </div>
              ))}
            </div>
          </OrnamentalPanel>
        </div>
      </div>
    </div>
  );
};
