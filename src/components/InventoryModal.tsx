import React, { useMemo, useState } from 'react';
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
} from '../game/data';
import {
  ConsumableType,
  CosmeticItem,
  CosmeticSlot,
  HudSnapshot,
  Rarity,
  RingItem,
  WeaponItem,
} from '../game/types';
import { CharacterPreview3D } from './CharacterPreview3D';
import {
  ConsumableArtwork,
  CosmeticArtwork,
  EmptyArmorSilhouette,
  OffhandArtwork,
  OrnamentalSlot,
  RingArtwork,
  SkillSigilArt,
  SpecialSlotArtwork,
  WeaponArtwork,
  WeaponSkillIcon,
} from './InventoryItemArt';

type InventoryFilter = 'all' | 'weapons' | 'armor' | 'consumables' | 'quest';

type BagEntry =
  | { kind: 'weapon'; key: string; weapon: WeaponItem; rarity: Rarity }
  | { kind: 'ring'; key: string; ring: RingItem; rarity: Rarity }
  | { kind: 'cosmetic'; key: string; cosmetic: CosmeticItem; rarity: Rarity }
  | { kind: 'consumable'; key: string; consumableType: ConsumableType; count: number; rarity: Rarity };

type InspectedItem =
  | { source: 'bag'; entry: BagEntry }
  | { source: 'equipped_weapon'; weapon: WeaponItem }
  | { source: 'equipped_offhand' }
  | { source: 'equipped_special' }
  | { source: 'equipped_ring'; slot: 0 | 1; ring: RingItem | null; label: string }
  | { source: 'equipped_cosmetic'; slot: CosmeticSlot; cosmetic: CosmeticItem | null; label: string }
  | { source: 'skill'; slotIndex: 'weapon' | 'guard' | 'special' };

interface InventoryModalProps {
  hud: HudSnapshot;
  equipTarget: 'p1' | 'p2';
  onSelectTarget: (target: 'p1' | 'p2') => void;
  onClose: () => void;
  onEquipWeapon: (id: string, target: 'p1' | 'p2') => void;
  onEquipRing: (id: string | null, slot: 0 | 1, target: 'p1' | 'p2') => void;
  onEquipCosmetic: (id: string | null, slot: CosmeticSlot, target: 'p1' | 'p2') => void;
  onUseConsumable: (type: ConsumableType) => void;
}

const EMBER_PARTICLES = [
  { left: '12%', bottom: '8%', size: 3, delay: '0s', dur: '7.5s', dx: '18px' },
  { left: '26%', bottom: '18%', size: 2.5, delay: '1.8s', dur: '6.8s', dx: '-12px' },
  { left: '41%', bottom: '10%', size: 3.5, delay: '0.6s', dur: '8.4s', dx: '22px' },
  { left: '54%', bottom: '22%', size: 2.5, delay: '2.9s', dur: '7.2s', dx: '-16px' },
  { left: '63%', bottom: '14%', size: 4, delay: '1.1s', dur: '9.0s', dx: '14px' },
  { left: '72%', bottom: '32%', size: 3, delay: '3.6s', dur: '6.6s', dx: '24px' },
  { left: '81%', bottom: '12%', size: 2.5, delay: '0.4s', dur: '8.0s', dx: '-10px' },
  { left: '89%', bottom: '28%', size: 3, delay: '2.2s', dur: '7.4s', dx: '-18px' },
  { left: '34%', bottom: '42%', size: 2, delay: '4.1s', dur: '8.8s', dx: '12px' },
  { left: '68%', bottom: '50%', size: 2.5, delay: '3.1s', dur: '7.9s', dx: '-14px' },
];

const FilterIcon: React.FC<{ id: InventoryFilter; active: boolean }> = ({ id, active }) => {
  const color = active ? '#f4d998' : '#8f7d5d';
  if (id === 'all') {
    return (
      <svg viewBox="0 0 20 20" className="w-4 h-4" aria-hidden="true">
        <rect x="8.5" y="2.5" width="3" height="3" transform="rotate(45 10 4)" fill={color} />
        <rect x="8.5" y="14.5" width="3" height="3" transform="rotate(45 10 16)" fill={color} />
        <rect x="2.5" y="8.5" width="3" height="3" transform="rotate(45 4 10)" fill={color} />
        <rect x="14.5" y="8.5" width="3" height="3" transform="rotate(45 16 10)" fill={color} />
        <rect x="8.5" y="8.5" width="3" height="3" transform="rotate(45 10 10)" fill={color} />
      </svg>
    );
  }
  if (id === 'weapons') {
    return (
      <svg viewBox="0 0 20 20" className="w-4 h-4" aria-hidden="true">
        <path d="M4 16 L15 5 M11 5 L15 5 L15 9" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
        <path d="M16 16 L5 5" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
        <line x1="6" y1="12" x2="8" y2="14" stroke={color} strokeWidth="1.6" />
        <line x1="14" y1="12" x2="12" y2="14" stroke={color} strokeWidth="1.6" />
      </svg>
    );
  }
  if (id === 'armor') {
    return (
      <svg viewBox="0 0 20 20" className="w-4 h-4" aria-hidden="true">
        <path
          d="M5 4 L15 4 L14.5 11.5 C14 14.8, 11.8 16.5, 10 17.5 C8.2 16.5, 6 14.8, 5.5 11.5 Z"
          fill="none"
          stroke={color}
          strokeWidth="1.5"
        />
        <line x1="10" y1="5.5" x2="10" y2="15.5" stroke={color} strokeWidth="1.2" />
      </svg>
    );
  }
  if (id === 'consumables') {
    return (
      <svg viewBox="0 0 20 20" className="w-4 h-4" aria-hidden="true">
        <rect x="8" y="3" width="4" height="2.5" rx="0.6" fill={color} />
        <path
          d="M8.2 5.5 L11.8 5.5 L11.8 8 L15 13 C15.8 14.6, 14.7 16.8, 12.6 16.8 L7.4 16.8 C5.3 16.8, 4.2 14.6, 5 13 L8.2 8 Z"
          fill="none"
          stroke={color}
          strokeWidth="1.5"
        />
        <line x1="6.8" y1="13" x2="13.2" y2="13" stroke={color} strokeWidth="1.4" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" className="w-4 h-4" aria-hidden="true">
      <path
        d="M5 4.5 C5 3.6, 5.8 3, 6.8 3 L14.5 3 C15.3 3, 16 3.7, 16 4.5 L16 14.5 C16 15.8, 15 16.8, 13.7 16.8 L6 16.8 C4.9 16.8, 4 15.9, 4 14.8 L4 13.2 L12.5 13.2"
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <line x1="7.5" y1="7" x2="13" y2="7" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
      <line x1="7.5" y1="10" x2="12" y2="10" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
};

export const InventoryModal: React.FC<InventoryModalProps> = ({
  hud,
  equipTarget,
  onSelectTarget,
  onClose,
  onEquipWeapon,
  onEquipRing,
  onEquipCosmetic,
  onUseConsumable,
}) => {
  const [filter, setFilter] = useState<InventoryFilter>('all');
  const [pinnedItem, setPinnedItem] = useState<InspectedItem | null>(null);
  const [hoveredItem, setHoveredItem] = useState<InspectedItem | null>(null);

  const targetActor = equipTarget === 'p1' ? hud.p1 : hud.p2;
  const classDef = HERO_CLASSES[targetActor.classId];

  // Aggregate real inventory entries across weapons, rings, cosmetics, and stackable consumables
  const bagEntries = useMemo<BagEntry[]>(() => {
    const items: BagEntry[] = [];

    if (filter === 'all' || filter === 'weapons') {
      hud.inventoryWeapons.forEach((w, idx) => {
        items.push({ kind: 'weapon', key: `wp_${w.id}_${idx}`, weapon: w, rarity: w.rarity });
      });
    }
    if (filter === 'all' || filter === 'armor') {
      hud.inventoryCosmetics.forEach((c) => {
        items.push({ kind: 'cosmetic', key: `cos_${c.id}`, cosmetic: c, rarity: c.rarity });
      });
      hud.inventoryRings.forEach((r, idx) => {
        items.push({ kind: 'ring', key: `rg_${r.id}_${idx}`, ring: r, rarity: r.rarity });
      });
    }
    if (filter === 'all' || filter === 'consumables') {
      CONSUMABLES_CATALOG.forEach((cDef) => {
        const count = hud.consumables[cDef.id];
        if (count > 0) {
          items.push({
            kind: 'consumable',
            key: `con_${cDef.id}`,
            consumableType: cDef.id,
            count,
            rarity: cDef.rarity,
          });
        }
      });
    }
    // 'quest' filter is ready for future quest items (e.g. Wounded Knight's necklace)
    return items;
  }, [filter, hud.inventoryWeapons, hud.inventoryCosmetics, hud.inventoryRings, hud.consumables]);

  // Always show at least 16 cells (4x4), expanding in rows of 4 when > 16 items
  const totalSlots = Math.max(16, Math.ceil(bagEntries.length / 4) * 4);

  const activeInspection = pinnedItem ?? hoveredItem;

  const isSelectedKey = (candidate: InspectedItem): boolean => {
    if (!pinnedItem) return false;
    if (pinnedItem.source !== candidate.source) return false;
    if (pinnedItem.source === 'bag' && candidate.source === 'bag') {
      return pinnedItem.entry.key === candidate.entry.key;
    }
    if (pinnedItem.source === 'equipped_ring' && candidate.source === 'equipped_ring') {
      return pinnedItem.slot === candidate.slot;
    }
    if (pinnedItem.source === 'equipped_cosmetic' && candidate.source === 'equipped_cosmetic') {
      return pinnedItem.slot === candidate.slot;
    }
    if (pinnedItem.source === 'skill' && candidate.source === 'skill') {
      return pinnedItem.slotIndex === candidate.slotIndex;
    }
    return true;
  };

  const togglePin = (item: InspectedItem) => {
    if (isSelectedKey(item)) {
      setPinnedItem(null);
    } else {
      setPinnedItem(item);
    }
  };

  const renderDetailPanel = () => {
    if (!activeInspection) return null;

    let title = '';
    let titleColor = '#e8dcc4';
    let metaLine = '';
    let statLine = '';
    let description = '';
    let fragilityWarning: string | null = null;
    let passiveNote: string | null = null;
    let styleNote: string | null = null;
    let inspectedWeaponSkill = null as WeaponItem['weaponSkill'] | null;
    let actions: React.ReactNode = null;

    if (activeInspection.source === 'bag') {
      const entry = activeInspection.entry;
      if (entry.kind === 'weapon') {
        const w = entry.weapon;
        const equipped = targetActor.weapon.id === w.id;
        const cat = w.meleeCategory ? MELEE_WEAPON_CATEGORIES[w.meleeCategory] : null;
        title = w.name;
        titleColor = RARITY_COLORS[w.rarity];
        metaLine = `${RARITY_LABELS[w.rarity]} · ${cat ? cat.label : w.kind === 'magic' ? 'Cajado Arcano' : 'Arma'} · ${ELEMENT_LABELS[w.element].label}`;
        const rangePart =
          Math.abs(w.rangeBonus) > 0.01
            ? ` · ALC ${w.rangeBonus > 0 ? '+' : ''}${w.rangeBonus.toFixed(2)}m`
            : '';
        statLine = `ATQ +${w.attackBonus} · MAG +${w.magicBonus} · CRIT +${Math.round(w.critBonus * 100)}%${rangePart}`;
        description = w.description;
        fragilityWarning =
          w.breakChance && w.breakChance > 0
            ? `Fragilidade: ${Math.round(w.breakChance * 100)}% de chance de quebrar permanentemente ao atacar ou arremessar.`
            : null;
        passiveNote =
          w.bleedProcChance && w.bleedProcChance > 0
            ? `Passiva: ${Math.round(w.bleedProcChance * 100)}% de chance por golpe normal de causar Sangramento (${w.bleedProcDuration ?? 8}s).`
            : w.freezeProcChance && w.freezeProcChance > 0
            ? `Passiva: ${Math.round(w.freezeProcChance * 100)}% de chance por golpe normal de causar Congelamento (${w.freezeProcDuration ?? 7}s).`
            : null;
        styleNote = w.styleNote ?? null;
        inspectedWeaponSkill = w.weaponSkill ?? null;
        actions = (
          <button
            type="button"
            disabled={equipped}
            onClick={() => {
              onEquipWeapon(w.id, equipTarget);
              setPinnedItem(null);
            }}
            className={`px-3.5 py-1.5 font-display text-[11px] tracking-[0.14em] border transition-colors cursor-pointer ${
              equipped
                ? 'border-[#7a6b52]/40 bg-[#1c1712] text-[#8d7d63] cursor-default'
                : 'border-[#d6b267] bg-[#2c2114] hover:bg-[#3d2d19] text-[#f5e3b8]'
            }`}
          >
            {equipped ? 'EQUIPADA' : 'EQUIPAR'}
          </button>
        );
      } else if (entry.kind === 'ring') {
        const r = entry.ring;
        const eqSlot0 = targetActor.rings[0]?.id === r.id;
        const eqSlot1 = targetActor.rings[1]?.id === r.id;
        title = r.name;
        titleColor = RARITY_COLORS[r.rarity];
        metaLine = `${RARITY_LABELS[r.rarity]} · Anel / Talismã`;
        statLine = RING_EFFECT_LABELS[r.effect];
        description = r.description;
        actions = (
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                onEquipRing(eqSlot0 ? null : r.id, 0, equipTarget);
                setPinnedItem(null);
              }}
              className="px-2.5 py-1.5 font-display text-[10px] tracking-[0.12em] border border-[#d6b267] bg-[#2c2114] hover:bg-[#3d2d19] text-[#f5e3b8] cursor-pointer"
            >
              {eqSlot0 ? 'DESEQUIPAR (I)' : 'EQUIPAR (I)'}
            </button>
            <button
              type="button"
              onClick={() => {
                onEquipRing(eqSlot1 ? null : r.id, 1, equipTarget);
                setPinnedItem(null);
              }}
              className="px-2.5 py-1.5 font-display text-[10px] tracking-[0.12em] border border-[#c8a86b]/75 bg-[#221a11] hover:bg-[#332718] text-[#e8dcc4] cursor-pointer"
            >
              {eqSlot1 ? 'DESEQUIPAR (II)' : 'EQUIPAR (II)'}
            </button>
          </div>
        );
      } else if (entry.kind === 'cosmetic') {
        const c = entry.cosmetic;
        const equipped = targetActor.cosmetics[c.slot]?.id === c.id;
        title = c.name;
        titleColor = RARITY_COLORS[c.rarity];
        metaLine = `${RARITY_LABELS[c.rarity]} · ${COSMETIC_SLOT_LABELS[c.slot]} · ${BIOME_INFO[c.biome].name}`;
        statLine = 'Visual Regional (Sem alteração de status)';
        description = c.description;
        actions = (
          <button
            type="button"
            onClick={() => {
              onEquipCosmetic(equipped ? null : c.id, c.slot, equipTarget);
              setPinnedItem(null);
            }}
            className="px-3.5 py-1.5 font-display text-[11px] tracking-[0.14em] border border-[#d6b267] bg-[#2c2114] hover:bg-[#3d2d19] text-[#f5e3b8] cursor-pointer"
          >
            {equipped ? 'DESEQUIPAR' : 'EQUIPAR'}
          </button>
        );
      } else {
        const def = CONSUMABLES_CATALOG.find((x) => x.id === entry.consumableType)!;
        const currentQty = hud.consumables[entry.consumableType];
        title = def.name;
        titleColor = RARITY_COLORS[def.rarity];
        metaLine = `${RARITY_LABELS[def.rarity]} · Consumível · Qtd: ${currentQty}`;
        statLine = def.effectSummary;
        description = def.description;
        actions = (
          <button
            type="button"
            disabled={currentQty <= 0}
            onClick={() => {
              onUseConsumable(entry.consumableType);
              if (currentQty <= 1) setPinnedItem(null);
            }}
            className="px-4 py-1.5 font-display text-[11px] tracking-[0.14em] border border-[#d6b267] bg-[#2c2114] hover:bg-[#3d2d19] disabled:opacity-40 text-[#f5e3b8] cursor-pointer"
          >
            USAR
          </button>
        );
      }
    } else if (activeInspection.source === 'equipped_weapon') {
      const w = activeInspection.weapon;
      const cat = w.meleeCategory ? MELEE_WEAPON_CATEGORIES[w.meleeCategory] : null;
      title = w.name;
      titleColor = RARITY_COLORS[w.rarity];
      metaLine = `Arma Principal · ${RARITY_LABELS[w.rarity]}${cat ? ` · ${cat.label}` : w.kind === 'magic' ? ' · Cajado' : ''}`;
      const rangePart =
        Math.abs(w.rangeBonus) > 0.01
          ? ` · ALC ${w.rangeBonus > 0 ? '+' : ''}${w.rangeBonus.toFixed(2)}m`
          : '';
      statLine = `ATQ +${w.attackBonus} · MAG +${w.magicBonus} · CRIT +${Math.round(w.critBonus * 100)}%${rangePart}`;
      description = w.description;
      fragilityWarning =
        w.breakChance && w.breakChance > 0
          ? `Fragilidade: ${Math.round(w.breakChance * 100)}% de chance de quebrar permanentemente ao atacar ou arremessar.`
          : null;
      passiveNote =
        w.bleedProcChance && w.bleedProcChance > 0
          ? `Passiva: ${Math.round(w.bleedProcChance * 100)}% de chance por golpe normal de causar Sangramento (${w.bleedProcDuration ?? 8}s).`
          : w.freezeProcChance && w.freezeProcChance > 0
          ? `Passiva: ${Math.round(w.freezeProcChance * 100)}% de chance por golpe normal de causar Congelamento (${w.freezeProcDuration ?? 7}s).`
          : null;
      styleNote = w.styleNote ?? null;
      inspectedWeaponSkill = w.weaponSkill ?? null;
    } else if (activeInspection.source === 'equipped_offhand') {
      title =
        targetActor.classId === 'warrior'
          ? 'Escudo de Ferro'
          : targetActor.classId === 'paladin'
          ? 'Égide da Aurora'
          : targetActor.classId === 'ninja'
          ? 'Adaga Secundária'
          : 'Arma Secundária';
      metaLine = 'Espaço Secundário · Classe';
      statLine =
        targetActor.classId === 'warrior' || targetActor.classId === 'paladin'
          ? `Defesa Base +${classDef.defenseBase}`
          : 'Pronto para equipamentos secundários';
      description =
        targetActor.classId === 'warrior' || targetActor.classId === 'paladin'
          ? 'Equipamento defensivo padrão da classe, reduzindo o impacto dos golpes inimigos.'
          : 'Espaço reservado para armamento secundário ou escudo.';
    } else if (activeInspection.source === 'equipped_special') {
      title =
        targetActor.classId === 'mage'
          ? 'Foco Arcano'
          : targetActor.classId === 'pyromancer'
          ? 'Braseiro Ígneo'
          : 'Especial / Distância';
      metaLine = 'Espaço Especial · Distância';
      statLine = classDef.isRanged ? `Alcance ${classDef.attackRange.toFixed(0)}m` : 'Pronto para armas à distância';
      description = classDef.isRanged
        ? 'Canalizador natural da classe para ataques e projéteis à distância.'
        : 'Espaço estilizado pronto para armas de longo alcance ou relíquias especiais.';
    } else if (activeInspection.source === 'equipped_ring') {
      const r = activeInspection.ring;
      if (r) {
        title = r.name;
        titleColor = RARITY_COLORS[r.rarity];
        metaLine = `${activeInspection.label} · ${RARITY_LABELS[r.rarity]}`;
        statLine = RING_EFFECT_LABELS[r.effect];
        description = r.description;
        actions = (
          <button
            type="button"
            onClick={() => {
              onEquipRing(null, activeInspection.slot, equipTarget);
              setPinnedItem(null);
            }}
            className="px-3.5 py-1.5 font-display text-[11px] tracking-[0.14em] border border-[#c8a86b]/80 bg-[#251c14] hover:bg-[#382a1d] text-[#f5e3b8] cursor-pointer"
          >
            DESEQUIPAR
          </button>
        );
      } else {
        title = activeInspection.label;
        metaLine = 'Espaço Vazio';
        description = 'Selecione um anel ou talismã na grade do inventário para equipar neste espaço.';
      }
    } else if (activeInspection.source === 'equipped_cosmetic') {
      const c = activeInspection.cosmetic;
      if (c) {
        title = c.name;
        titleColor = RARITY_COLORS[c.rarity];
        metaLine = `${activeInspection.label} · ${RARITY_LABELS[c.rarity]} · ${BIOME_INFO[c.biome].name}`;
        statLine = 'Visual Regional Equipado';
        description = c.description;
        actions = (
          <button
            type="button"
            onClick={() => {
              onEquipCosmetic(null, activeInspection.slot, equipTarget);
              setPinnedItem(null);
            }}
            className="px-3.5 py-1.5 font-display text-[11px] tracking-[0.14em] border border-[#c8a86b]/80 bg-[#251c14] hover:bg-[#382a1d] text-[#f5e3b8] cursor-pointer"
          >
            DESEQUIPAR
          </button>
        );
      } else {
        title = activeInspection.label;
        metaLine = 'Padrão da Classe';
        description = 'Selecione uma peça regional na grade de equipamentos para personalizar a armadura.';
      }
    } else if (activeInspection.source === 'skill') {
      if (activeInspection.slotIndex === 'guard') {
        title = 'Postura & Esquiva';
        metaLine = `Mobilidade de Classe · ${classDef.name}`;
        statLine = `DEF ${targetActor.defense} · VEL ${targetActor.moveSpeed.toFixed(1)}`;
        description = 'Esquiva tática e defesa física integradas ao estilo de combate do herói.';
      } else if (activeInspection.slotIndex === 'weapon') {
        const sk = targetActor.weapon.weaponSkill;
        if (sk) {
          title = sk.name;
          titleColor = '#f4d998';
          metaLine = `Habilidade da Arma [Q] · ${ELEMENT_LABELS[sk.element].label}`;
          statLine = sk.mpDrainPerSec
            ? `Dreno: ${sk.mpDrainPerSec} MP/s (até ${sk.maxChannelDuration ?? 6}s) · Recarga: ${sk.cooldown}s`
            : `Custo: ${sk.mpCost} MP · Recarga: ${sk.cooldown}s`;
          description = sk.description;
        } else {
          title = 'Sem Habilidade Extra';
          titleColor = '#b4a182';
          metaLine = `Arma Equipada · ${targetActor.weapon.name}`;
          statLine = 'Habilidade extra definida pela arma';
          description = 'Esta arma não possui uma habilidade ativa própria. Equipe uma espada com habilidade para liberá-la na tecla [Q].';
        }
      } else {
        title = classDef.isRanged ? 'Conjuração em 3 Cargas' : 'Espaço de Técnica Especial';
        metaLine = classDef.isRanged ? `Cajado Arcano · ${classDef.name}` : `Reservado · ${classDef.name}`;
        statLine = classDef.isRanged ? `Alcance ${classDef.attackRange.toFixed(0)}m · 3 Cargas` : 'Sem técnica extra vinculada';
        description = classDef.isRanged
          ? 'Sistema próprio de disparo mágico em 3 cargas recarregáveis sobre o herói.'
          : 'Espaço reservado para técnicas especiais ligadas a equipamentos futuros.';
      }
    }

    return (
      <div
        role="dialog"
        aria-label={`Detalhes de ${title}`}
        className="pointer-events-auto absolute z-30 left-3 right-3 bottom-2.5 sm:left-6 sm:right-auto sm:bottom-5 sm:w-[350px] px-3.5 py-3 shadow-2xl"
        style={{
          background: 'linear-gradient(180deg, rgba(22, 17, 13, 0.96) 0%, rgba(12, 9, 7, 0.98) 100%)',
          border: '1px solid rgba(200, 168, 107, 0.72)',
          boxShadow: '0 14px 36px rgba(0, 0, 0, 0.78), inset 0 0 20px rgba(176, 132, 64, 0.12)',
        }}
      >
        {/* Corner diamond accents */}
        <span aria-hidden="true" className="absolute -top-[3px] -left-[3px] w-[5px] h-[5px] rotate-45 bg-[#d9ba7c]" />
        <span aria-hidden="true" className="absolute -top-[3px] -right-[3px] w-[5px] h-[5px] rotate-45 bg-[#d9ba7c]" />
        <span aria-hidden="true" className="absolute -bottom-[3px] -left-[3px] w-[5px] h-[5px] rotate-45 bg-[#d9ba7c]" />
        <span aria-hidden="true" className="absolute -bottom-[3px] -right-[3px] w-[5px] h-[5px] rotate-45 bg-[#d9ba7c]" />

        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-display text-xs sm:text-sm font-bold tracking-wide truncate" style={{ color: titleColor }}>
              {title}
            </h3>
            <div className="text-[10px] sm:text-[11px] text-[#b4a182] mt-0.5">{metaLine}</div>
          </div>
          {pinnedItem && (
            <button
              type="button"
              aria-label="Fechar detalhes do item"
              onClick={() => setPinnedItem(null)}
              className="text-[#a69272] hover:text-[#f5e3b8] px-1 text-sm leading-none cursor-pointer"
            >
              ×
            </button>
          )}
        </div>

        {statLine && (
          <div className="mt-1.5 pt-1.5 border-t border-[#c8a86b]/20 font-mono-num text-[11px] text-[#e8d5ae]">
            {statLine}
          </div>
        )}

        <p className="mt-1.5 text-[11px] leading-snug text-[#c6baa4]">{description}</p>

        {fragilityWarning && (
          <div className="mt-1.5 px-2 py-1 border border-[#d97706]/45 bg-[#291a09]/80 text-[10.5px] leading-snug text-[#fbbf24]">
            {fragilityWarning}
          </div>
        )}

        {passiveNote && (
          <div className="mt-1.5 px-2 py-1 border border-[#dc2626]/45 bg-[#260d10]/80 text-[10.5px] leading-snug text-[#fca5a5]">
            {passiveNote}
          </div>
        )}

        {styleNote && (
          <div className="mt-1.5 px-2 py-1 border border-[#c8a86b]/45 bg-[#1b150e]/85 text-[10.5px] leading-snug text-[#e8d5ae]">
            Estilo: {styleNote}
          </div>
        )}

        {inspectedWeaponSkill && (
          <div className="mt-2 pt-2 border-t border-[#c8a86b]/25 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <WeaponSkillIcon kind={inspectedWeaponSkill.iconKind} className="w-4 h-4 shrink-0" />
                <span className="font-display text-[11px] font-semibold text-[#f3d485] truncate">
                  {inspectedWeaponSkill.name} [Q]
                </span>
              </div>
              <span className="font-mono-num text-[10px] text-[#93c5fd] shrink-0 whitespace-nowrap">
                {inspectedWeaponSkill.mpDrainPerSec
                  ? `${inspectedWeaponSkill.mpDrainPerSec} MP/s · ${inspectedWeaponSkill.cooldown}s`
                  : `${inspectedWeaponSkill.mpCost} MP · ${inspectedWeaponSkill.cooldown}s`}
              </span>
            </div>
            <p className="text-[10.5px] leading-snug text-[#d4c5a9]">{inspectedWeaponSkill.description}</p>
          </div>
        )}

        {actions && <div className="mt-2.5 pt-2 border-t border-[#c8a86b]/20 flex items-center justify-end">{actions}</div>}
      </div>
    );
  };

  const filters: Array<{ id: InventoryFilter; label: string }> = [
    { id: 'all', label: 'Todos' },
    { id: 'weapons', label: 'Armas' },
    { id: 'armor', label: 'Armaduras e Acessórios' },
    { id: 'consumables', label: 'Consumíveis e Poções' },
    { id: 'quest', label: 'Itens de Quest' },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Equipamentos"
      className="fixed inset-0 z-40 flex flex-col overflow-hidden pointer-events-auto select-none"
      style={{
        backgroundColor: '#0d0a08',
        backgroundImage:
          'radial-gradient(ellipse 46% 62% at 67% 50%, rgba(128, 82, 34, 0.28) 0%, rgba(58, 34, 16, 0.16) 44%, rgba(13, 10, 8, 0.96) 78%)',
      }}
    >
      {/* Subtle outer dark vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 56%, rgba(4, 2, 1, 0.72) 100%)',
        }}
      />

      {/* Lightweight drifting golden ember particles */}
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
                background: 'radial-gradient(circle, #ffe49c 0%, #d98324 68%, rgba(217,131,36,0) 100%)',
                boxShadow: '0 0 6px rgba(245, 174, 66, 0.65)',
                animationDelay: p.delay,
                '--ember-dur': p.dur,
                '--ember-dx': p.dx,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* TOP BAR (Simplified: Left Gold · Center EQUIPAMENTOS · Right FECHAR — NO Character / Craft) */}
      <header className="relative z-10 shrink-0 grid grid-cols-3 items-center px-3.5 sm:px-7 lg:px-12 pt-2 sm:pt-4 pb-1.5 sm:pb-3 max-w-[1440px] w-full mx-auto">
        {/* Left: Gold Counter */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 text-[#d8b873]" aria-hidden="true">
            <polygon points="12,3 21,20 3,20" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <polygon points="12,8 17,18 7,18" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.75" />
            <circle cx="12" cy="14.5" r="1.4" fill="currentColor" />
          </svg>
          <span className="font-display text-[10px] sm:text-[11px] tracking-[0.2em] text-[#a79270] whitespace-nowrap">
            OURO
          </span>
          <span className="font-display text-sm sm:text-lg font-semibold tracking-wider text-[#efe4ce] tabular-nums whitespace-nowrap">
            {hud.gold}
          </span>
        </div>

        {/* Center: Single Title EQUIPAMENTOS with golden underline & central diamond */}
        <div className="flex flex-col items-center justify-center">
          <h1 className="font-display text-sm sm:text-xl lg:text-2xl tracking-[0.14em] text-[#f0e4cc] whitespace-nowrap">
            EQUIPAMENTOS
          </h1>
          <div className="relative mt-1 sm:mt-1.5 w-32 sm:w-48 h-[1px]" style={{ background: 'linear-gradient(90deg, transparent 0%, #c8a86b 20%, #f1d99e 50%, #c8a86b 80%, transparent 100%)' }}>
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[5px] h-[5px] rotate-45 bg-[#f2daa0]"
            />
          </div>
        </div>

        {/* Right: Discreet FECHAR button */}
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar equipamentos"
            className="group flex items-center gap-2 px-2.5 py-1.5 text-[#dfd0b4] hover:text-[#f7e5b7] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="flex flex-col gap-[3px] px-1.5 py-1 border border-[#c8a86b]/50 group-hover:border-[#e8c982] transition-colors">
              <span className="w-3 h-[1.2px] bg-current" />
              <span className="w-3 h-[1.2px] bg-current" />
              <span className="w-3 h-[1.2px] bg-current" />
            </span>
            <span className="font-display text-[11px] sm:text-xs tracking-[0.2em]">FECHAR</span>
          </button>
        </div>
      </header>

      {/* MAIN 4-COLUMN CONTENT AREA (Responsive for landscape mobile & desktop) */}
      <div className="relative z-10 flex-1 min-h-0 grid grid-cols-[minmax(0,1.28fr)_minmax(0,0.82fr)_minmax(0,1.02fr)_minmax(50px,0.34fr)] gap-2 sm:gap-4 lg:gap-7 items-center px-3 sm:px-7 lg:px-12 pb-2.5 sm:pb-5 max-w-[1440px] w-full mx-auto">
        {/* 1. LEFT COLUMN — FILTERS & 4x4 INVENTORY GRID */}
        <section
          aria-label="Grade do inventário"
          className="flex flex-col h-full max-h-[82vh] min-h-0 justify-center"
        >
          {/* Filter Bar */}
          <div className="shrink-0 flex items-center gap-2 sm:gap-3.5 pb-2 sm:pb-3">
            <span className="font-display text-[10px] sm:text-[11px] tracking-[0.18em] text-[#9b896a] whitespace-nowrap">
              FILTROS
            </span>
            <div className="flex items-center gap-1 sm:gap-2" role="tablist" aria-label="Filtros de inventário">
              {filters.map((f) => {
                const active = filter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={f.label}
                    title={f.label}
                    onClick={() => {
                      setFilter(f.id);
                      setPinnedItem(null);
                    }}
                    className={`relative p-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#e8c982] ${
                      active ? 'text-[#f4d998]' : 'text-[#8f7d5d] hover:text-[#d8c398]'
                    }`}
                  >
                    <FilterIcon id={f.id} active={active} />
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute left-1/2 -bottom-0.5 -translate-x-1/2 w-3.5 h-[1px] bg-[#e8c982]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4x4 Scrollable Item Grid with thin gilded scrollbar */}
          <div className="flex-1 min-h-0 overflow-y-auto inv-gold-scroll pr-2 sm:pr-3.5 py-1">
            <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
              {Array.from({ length: totalSlots }).map((_, idx) => {
                const entry = bagEntries[idx];
                if (!entry) {
                  return (
                    <OrnamentalSlot
                      key={`empty_${idx}`}
                      variant="bag"
                      dimmed
                      className="aspect-square w-full"
                    />
                  );
                }

                const inspectPayload: InspectedItem = { source: 'bag', entry };
                const isEquipped =
                  (entry.kind === 'weapon' && targetActor.weapon.id === entry.weapon.id) ||
                  (entry.kind === 'ring' &&
                    (targetActor.rings[0]?.id === entry.ring.id || targetActor.rings[1]?.id === entry.ring.id)) ||
                  (entry.kind === 'cosmetic' &&
                    targetActor.cosmetics[entry.cosmetic.slot]?.id === entry.cosmetic.id);

                return (
                  <OrnamentalSlot
                    key={entry.key}
                    variant="bag"
                    rarity={entry.rarity}
                    selected={isSelectedKey(inspectPayload)}
                    ariaLabel={
                      entry.kind === 'weapon'
                        ? entry.weapon.name
                        : entry.kind === 'ring'
                        ? entry.ring.name
                        : entry.kind === 'cosmetic'
                        ? entry.cosmetic.name
                        : CONSUMABLES_CATALOG.find((c) => c.id === entry.consumableType)?.name
                    }
                    onClick={() => togglePin(inspectPayload)}
                    onMouseEnter={() => setHoveredItem(inspectPayload)}
                    onMouseLeave={() => setHoveredItem(null)}
                    className="aspect-square w-full"
                  >
                    {entry.kind === 'weapon' && <WeaponArtwork weapon={entry.weapon} className="w-[84%] h-[84%]" />}
                    {entry.kind === 'ring' && <RingArtwork ring={entry.ring} className="w-[82%] h-[82%]" />}
                    {entry.kind === 'cosmetic' && <CosmeticArtwork cosmetic={entry.cosmetic} className="w-[84%] h-[84%]" />}
                    {entry.kind === 'consumable' && (
                      <ConsumableArtwork type={entry.consumableType} className="w-[82%] h-[82%]" />
                    )}

                    {/* Stack count in bottom-right corner */}
                    {entry.kind === 'consumable' && (
                      <span className="pointer-events-none absolute right-1 bottom-0.5 font-display text-[10px] sm:text-xs font-semibold text-[#efe4ce] tabular-nums drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                        {entry.count}
                      </span>
                    )}

                    {/* Discreet gilded corner mark when currently equipped */}
                    {isEquipped && (
                      <span
                        title="Equipado"
                        className="pointer-events-none absolute top-1 left-1 font-display text-[8px] sm:text-[9px] tracking-wider text-[#f3d485] drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]"
                      >
                        EQ
                      </span>
                    )}
                  </OrnamentalSlot>
                );
              })}
            </div>

            {filter === 'quest' && bagEntries.length === 0 && (
              <p className="mt-2.5 text-center font-display text-[10px] sm:text-xs tracking-wider text-[#9c8a6c]">
                Nenhum item de quest obtido ainda.
              </p>
            )}
          </div>
        </section>

        {/* 2. CENTER-LEFT COLUMN — EQUIPPED WEAPONS STACK + LEFT SKILL MINI-SLOTS */}
        <section
          aria-label="Armas equipadas"
          className="flex flex-col items-center justify-center gap-2.5 sm:gap-4 h-full min-h-0"
        >
          {/* Main Weapon */}
          <div className="flex flex-col items-center w-full max-w-[175px]">
            <span className="font-display text-[9px] sm:text-[10px] tracking-[0.16em] text-[#cbb689] mb-1 sm:mb-1.5 whitespace-nowrap">
              ARMA PRINCIPAL
            </span>
            <div className="flex items-start justify-center gap-1.5 sm:gap-2.5 w-full">
              <OrnamentalSlot
                variant="skill"
                dimmed={!targetActor.weapon.weaponSkill}
                selected={isSelectedKey({ source: 'skill', slotIndex: 'weapon' })}
                ariaLabel={`Habilidade da arma: ${targetActor.weapon.weaponSkill?.name ?? 'Nenhuma'}`}
                onClick={() => togglePin({ source: 'skill', slotIndex: 'weapon' })}
                onMouseEnter={() => setHoveredItem({ source: 'skill', slotIndex: 'weapon' })}
                onMouseLeave={() => setHoveredItem(null)}
                className="w-8 h-8 sm:w-11 sm:h-11 shrink-0 mt-0.5"
              >
                {targetActor.weapon.weaponSkill ? (
                  <WeaponSkillIcon
                    kind={targetActor.weapon.weaponSkill.iconKind}
                    className="w-5 h-5 sm:w-7 sm:h-7"
                  />
                ) : (
                  <SkillSigilArt kind="primary" className="w-5 h-5 sm:w-7 sm:h-7 opacity-40" />
                )}
              </OrnamentalSlot>

              <OrnamentalSlot
                variant="equipped"
                rarity={targetActor.weapon.rarity}
                dimmed={
                  (targetActor.weapon.id === 'wp_rusty_sword' &&
                    (targetActor.rustyBladeEmbedded || targetActor.rustyBladeDroppedOnGround)) ||
                  (targetActor.weapon.id === 'wp_wooden_spear' && targetActor.woodenSpearMissing) ||
                  (targetActor.weapon.id === 'wp_hand_axe' && targetActor.handAxeMissing)
                }
                selected={isSelectedKey({ source: 'equipped_weapon', weapon: targetActor.weapon })}
                ariaLabel={`Arma principal: ${targetActor.weapon.name}`}
                onClick={() => togglePin({ source: 'equipped_weapon', weapon: targetActor.weapon })}
                onMouseEnter={() => setHoveredItem({ source: 'equipped_weapon', weapon: targetActor.weapon })}
                onMouseLeave={() => setHoveredItem(null)}
                className="w-[68px] h-[68px] sm:w-[96px] sm:h-[96px] lg:w-[112px] lg:h-[112px] shrink-0"
              >
                <WeaponArtwork
                  weapon={targetActor.weapon}
                  className={`w-[88%] h-[88%] ${
                    (targetActor.weapon.id === 'wp_rusty_sword' &&
                      (targetActor.rustyBladeEmbedded || targetActor.rustyBladeDroppedOnGround)) ||
                    (targetActor.weapon.id === 'wp_wooden_spear' && targetActor.woodenSpearMissing) ||
                    (targetActor.weapon.id === 'wp_hand_axe' && targetActor.handAxeMissing)
                      ? 'opacity-30 grayscale'
                      : ''
                  }`}
                />
                {targetActor.weapon.id === 'wp_rusty_sword' &&
                  (targetActor.rustyBladeEmbedded || targetActor.rustyBladeDroppedOnGround) && (
                    <span className="pointer-events-none absolute inset-x-1 bottom-1.5 text-center font-display text-[8px] sm:text-[9px] font-bold tracking-wider px-1 py-0.5 bg-[#1a0b0d]/92 border border-[#dc2626]/65 text-[#fca5a5]">
                      {targetActor.rustyBladeDroppedOnGround ? 'NO CHÃO' : 'CRAVADA'}
                    </span>
                  )}
                {targetActor.weapon.id === 'wp_wooden_spear' && targetActor.woodenSpearMissing && (
                  <span className="pointer-events-none absolute inset-x-1 bottom-1.5 text-center font-display text-[8px] sm:text-[9px] font-bold tracking-wider px-1 py-0.5 bg-[#241809]/92 border border-[#d97706]/70 text-[#fde68a]">
                    ARREMESSADA
                  </span>
                )}
                {targetActor.weapon.id === 'wp_hand_axe' && targetActor.handAxeMissing && (
                  <span className="pointer-events-none absolute inset-x-1 bottom-1.5 text-center font-display text-[8px] sm:text-[9px] font-bold tracking-wider px-1 py-0.5 bg-[#1f242c]/92 border border-[#94a3b8]/70 text-[#e2e8f0]">
                    ARREMESSADO
                  </span>
                )}
              </OrnamentalSlot>
            </div>
          </div>

          {/* Secondary Weapon */}
          <div className="flex flex-col items-center w-full max-w-[175px]">
            <span className="font-display text-[9px] sm:text-[10px] tracking-[0.16em] text-[#cbb689] mb-1 sm:mb-1.5 whitespace-nowrap">
              ARMA SECUNDÁRIA
            </span>
            <div className="flex items-start justify-center gap-1.5 sm:gap-2.5 w-full">
              <OrnamentalSlot
                variant="skill"
                selected={isSelectedKey({ source: 'skill', slotIndex: 'guard' })}
                ariaLabel="Postura e defesa"
                onClick={() => togglePin({ source: 'skill', slotIndex: 'guard' })}
                onMouseEnter={() => setHoveredItem({ source: 'skill', slotIndex: 'guard' })}
                onMouseLeave={() => setHoveredItem(null)}
                className="w-8 h-8 sm:w-11 sm:h-11 shrink-0 mt-0.5"
              >
                <SkillSigilArt kind="secondary" className="w-5 h-5 sm:w-7 sm:h-7" />
              </OrnamentalSlot>

              <OrnamentalSlot
                variant="equipped"
                selected={isSelectedKey({ source: 'equipped_offhand' })}
                ariaLabel="Arma secundária"
                onClick={() => togglePin({ source: 'equipped_offhand' })}
                onMouseEnter={() => setHoveredItem({ source: 'equipped_offhand' })}
                onMouseLeave={() => setHoveredItem(null)}
                className="w-[68px] h-[68px] sm:w-[96px] sm:h-[96px] lg:w-[112px] lg:h-[112px] shrink-0"
              >
                <OffhandArtwork classId={targetActor.classId} className="w-[82%] h-[82%]" />
              </OrnamentalSlot>
            </div>
          </div>

          {/* Special / Ranged Weapon */}
          <div className="flex flex-col items-center w-full max-w-[175px]">
            <span className="font-display text-[9px] sm:text-[10px] tracking-[0.16em] text-[#cbb689] mb-1 sm:mb-1.5 whitespace-nowrap">
              ESPECIAL / DISTÂNCIA
            </span>
            <div className="flex items-start justify-center gap-1.5 sm:gap-2.5 w-full">
              <OrnamentalSlot
                variant="skill"
                dimmed={!classDef.isRanged}
                selected={isSelectedKey({ source: 'skill', slotIndex: 'special' })}
                ariaLabel={classDef.isRanged ? 'Conjuração em 3 Cargas' : 'Espaço de técnica especial'}
                onClick={() => togglePin({ source: 'skill', slotIndex: 'special' })}
                onMouseEnter={() => setHoveredItem({ source: 'skill', slotIndex: 'special' })}
                onMouseLeave={() => setHoveredItem(null)}
                className="w-8 h-8 sm:w-11 sm:h-11 shrink-0 mt-0.5"
              >
                <SkillSigilArt kind="special" className="w-5 h-5 sm:w-7 sm:h-7" />
              </OrnamentalSlot>

              <OrnamentalSlot
                variant="equipped"
                selected={isSelectedKey({ source: 'equipped_special' })}
                ariaLabel="Arma especial ou distância"
                onClick={() => togglePin({ source: 'equipped_special' })}
                onMouseEnter={() => setHoveredItem({ source: 'equipped_special' })}
                onMouseLeave={() => setHoveredItem(null)}
                className="w-[68px] h-[68px] sm:w-[96px] sm:h-[96px] lg:w-[112px] lg:h-[112px] shrink-0"
              >
                <SpecialSlotArtwork classId={targetActor.classId} className="w-[82%] h-[82%]" />
              </OrnamentalSlot>
            </div>
          </div>
        </section>

        {/* 3. CENTER-RIGHT COLUMN — INTERACTIVE ROTATABLE 3D FULL-BODY CHARACTER PREVIEW */}
        <section
          aria-label="Visualização do personagem"
          className="relative flex flex-col items-center justify-between h-full min-h-0"
        >
          {/* Quiet minimal J1 / J2 co-op hero switcher (clean typography, zero pills) */}
          <div className="shrink-0 flex items-center gap-3 pt-0.5 text-[10px] sm:text-[11px] font-display tracking-[0.14em]">
            <button
              type="button"
              onClick={() => {
                onSelectTarget('p1');
                setPinnedItem(null);
              }}
              className={`pb-0.5 transition-colors cursor-pointer whitespace-nowrap ${
                equipTarget === 'p1'
                  ? 'text-[#f2d899] border-b border-[#c8a86b]'
                  : 'text-[#8b7a5e] hover:text-[#d7c39c]'
              }`}
            >
              J1 · {HERO_CLASSES[hud.p1.classId].name}
            </button>
            <span aria-hidden="true" className="text-[#695a43]">
              /
            </span>
            <button
              type="button"
              onClick={() => {
                onSelectTarget('p2');
                setPinnedItem(null);
              }}
              className={`pb-0.5 transition-colors cursor-pointer whitespace-nowrap ${
                equipTarget === 'p2'
                  ? 'text-[#f2d899] border-b border-[#c8a86b]'
                  : 'text-[#8b7a5e] hover:text-[#d7c39c]'
              }`}
            >
              J2 · {HERO_CLASSES[hud.p2.classId].name}
            </button>
          </div>

          <div className="flex-1 w-full min-h-0">
            <CharacterPreview3D
              classId={targetActor.classId}
              isBot={targetActor.isBot}
              weapon={targetActor.weapon}
              cosmetics={targetActor.cosmetics}
            />
          </div>
        </section>

        {/* 4. FAR-RIGHT COLUMN — 5 ARMOR & ACCESSORY GOLDEN SLOTS */}
        <section
          aria-label="Armadura e acessórios"
          className="flex flex-col items-center justify-center gap-1.5 sm:gap-2.5 h-full min-h-0"
        >
          {/* 1. Elmo (cosmetics.head) */}
          <OrnamentalSlot
            variant="equipped"
            rarity={targetActor.cosmetics.head?.rarity}
            selected={isSelectedKey({
              source: 'equipped_cosmetic',
              slot: 'head',
              cosmetic: targetActor.cosmetics.head,
              label: 'Elmo',
            })}
            ariaLabel={`Elmo: ${targetActor.cosmetics.head?.name ?? 'Vazio'}`}
            onClick={() =>
              togglePin({
                source: 'equipped_cosmetic',
                slot: 'head',
                cosmetic: targetActor.cosmetics.head,
                label: 'Elmo',
              })
            }
            onMouseEnter={() =>
              setHoveredItem({
                source: 'equipped_cosmetic',
                slot: 'head',
                cosmetic: targetActor.cosmetics.head,
                label: 'Elmo',
              })
            }
            onMouseLeave={() => setHoveredItem(null)}
            className="w-11 h-11 sm:w-[68px] sm:h-[68px] lg:w-[82px] lg:h-[82px]"
          >
            {targetActor.cosmetics.head ? (
              <CosmeticArtwork cosmetic={targetActor.cosmetics.head} className="w-[86%] h-[86%]" />
            ) : (
              <EmptyArmorSilhouette kind="helm" className="w-6 h-6 sm:w-9 sm:h-9" />
            )}
          </OrnamentalSlot>

          {/* 2. Amuleto / Talismã (rings[0]) */}
          <OrnamentalSlot
            variant="equipped"
            rarity={targetActor.rings[0]?.rarity}
            selected={isSelectedKey({
              source: 'equipped_ring',
              slot: 0,
              ring: targetActor.rings[0] ?? null,
              label: 'Amuleto / Talismã I',
            })}
            ariaLabel={`Amuleto / Talismã: ${targetActor.rings[0]?.name ?? 'Vazio'}`}
            onClick={() =>
              togglePin({
                source: 'equipped_ring',
                slot: 0,
                ring: targetActor.rings[0] ?? null,
                label: 'Amuleto / Talismã I',
              })
            }
            onMouseEnter={() =>
              setHoveredItem({
                source: 'equipped_ring',
                slot: 0,
                ring: targetActor.rings[0] ?? null,
                label: 'Amuleto / Talismã I',
              })
            }
            onMouseLeave={() => setHoveredItem(null)}
            className="w-11 h-11 sm:w-[68px] sm:h-[68px] lg:w-[82px] lg:h-[82px]"
          >
            {targetActor.rings[0] ? (
              <RingArtwork ring={targetActor.rings[0]} className="w-[84%] h-[84%]" />
            ) : (
              <EmptyArmorSilhouette kind="amulet" className="w-6 h-6 sm:w-9 sm:h-9" />
            )}
          </OrnamentalSlot>

          {/* 3. Peitoral / Manto (cosmetics.cloak) */}
          <OrnamentalSlot
            variant="equipped"
            rarity={targetActor.cosmetics.cloak?.rarity}
            selected={isSelectedKey({
              source: 'equipped_cosmetic',
              slot: 'cloak',
              cosmetic: targetActor.cosmetics.cloak,
              label: 'Peitoral / Manto',
            })}
            ariaLabel={`Peitoral / Manto: ${targetActor.cosmetics.cloak?.name ?? 'Vazio'}`}
            onClick={() =>
              togglePin({
                source: 'equipped_cosmetic',
                slot: 'cloak',
                cosmetic: targetActor.cosmetics.cloak,
                label: 'Peitoral / Manto',
              })
            }
            onMouseEnter={() =>
              setHoveredItem({
                source: 'equipped_cosmetic',
                slot: 'cloak',
                cosmetic: targetActor.cosmetics.cloak,
                label: 'Peitoral / Manto',
              })
            }
            onMouseLeave={() => setHoveredItem(null)}
            className="w-11 h-11 sm:w-[68px] sm:h-[68px] lg:w-[82px] lg:h-[82px]"
          >
            {targetActor.cosmetics.cloak ? (
              <CosmeticArtwork cosmetic={targetActor.cosmetics.cloak} className="w-[86%] h-[86%]" />
            ) : (
              <EmptyArmorSilhouette kind="chest" className="w-6 h-6 sm:w-9 sm:h-9" />
            )}
          </OrnamentalSlot>

          {/* 4. Manoplas / Ombreiras (cosmetics.shoulders) */}
          <OrnamentalSlot
            variant="equipped"
            rarity={targetActor.cosmetics.shoulders?.rarity}
            selected={isSelectedKey({
              source: 'equipped_cosmetic',
              slot: 'shoulders',
              cosmetic: targetActor.cosmetics.shoulders,
              label: 'Manoplas / Ombreiras',
            })}
            ariaLabel={`Manoplas / Ombreiras: ${targetActor.cosmetics.shoulders?.name ?? 'Vazio'}`}
            onClick={() =>
              togglePin({
                source: 'equipped_cosmetic',
                slot: 'shoulders',
                cosmetic: targetActor.cosmetics.shoulders,
                label: 'Manoplas / Ombreiras',
              })
            }
            onMouseEnter={() =>
              setHoveredItem({
                source: 'equipped_cosmetic',
                slot: 'shoulders',
                cosmetic: targetActor.cosmetics.shoulders,
                label: 'Manoplas / Ombreiras',
              })
            }
            onMouseLeave={() => setHoveredItem(null)}
            className="w-11 h-11 sm:w-[68px] sm:h-[68px] lg:w-[82px] lg:h-[82px]"
          >
            {targetActor.cosmetics.shoulders ? (
              <CosmeticArtwork cosmetic={targetActor.cosmetics.shoulders} className="w-[86%] h-[86%]" />
            ) : (
              <EmptyArmorSilhouette kind="gauntlets" className="w-6 h-6 sm:w-9 sm:h-9" />
            )}
          </OrnamentalSlot>

          {/* 5. Grevas / Botas (rings[1] accessory slot) */}
          <OrnamentalSlot
            variant="equipped"
            rarity={targetActor.rings[1]?.rarity}
            selected={isSelectedKey({
              source: 'equipped_ring',
              slot: 1,
              ring: targetActor.rings[1] ?? null,
              label: 'Grevas / Anel II',
            })}
            ariaLabel={`Grevas / Anel II: ${targetActor.rings[1]?.name ?? 'Vazio'}`}
            onClick={() =>
              togglePin({
                source: 'equipped_ring',
                slot: 1,
                ring: targetActor.rings[1] ?? null,
                label: 'Grevas / Anel II',
              })
            }
            onMouseEnter={() =>
              setHoveredItem({
                source: 'equipped_ring',
                slot: 1,
                ring: targetActor.rings[1] ?? null,
                label: 'Grevas / Anel II',
              })
            }
            onMouseLeave={() => setHoveredItem(null)}
            className="w-11 h-11 sm:w-[68px] sm:h-[68px] lg:w-[82px] lg:h-[82px]"
          >
            {targetActor.rings[1] ? (
              <RingArtwork ring={targetActor.rings[1]} className="w-[84%] h-[84%]" />
            ) : (
              <EmptyArmorSilhouette kind="greaves" className="w-6 h-6 sm:w-9 sm:h-9" />
            )}
          </OrnamentalSlot>
        </section>
      </div>

      {/* Compact Floating Dark Fantasy Item Tooltip / Action Panel */}
      {renderDetailPanel()}
    </div>
  );
};
