import {
  BIOME_INFO,
  CONSUMABLES_CATALOG,
  COSMETIC_SLOT_LABELS,
  COSMETICS_CATALOG,
  ELEMENT_LABELS,
  ENEMY_CATALOG,
  HERO_CLASSES,
  MELEE_WEAPON_CATEGORIES,
  RARITY_COLORS,
  RARITY_LABELS,
  RING_EFFECT_LABELS,
  RINGS_CATALOG,
  WEAPONS_CATALOG,
} from './data';
import { Rarity } from './types';

export type BacklogCategory = 'all' | 'weapons' | 'items' | 'enemies';
export type BacklogModelKind = 'weapon' | 'consumable' | 'ring' | 'cosmetic' | 'enemy';

export interface BacklogStatPair {
  label: string;
  value: string;
  accent?: string;
}

export interface BacklogEntry {
  uid: string;
  modelKind: BacklogModelKind;
  modelId: string;
  category: Exclude<BacklogCategory, 'all'>;
  subCategory: 'Arma' | 'Consumível' | 'Anel' | 'Cosmético' | 'Inimigo';
  name: string;
  subtitle: string;
  badgeLabel: string;
  badgeColor: string;
  description: string;
  stats: BacklogStatPair[];
  tags: string[];
}

function formatRingValue(effect: string, value: number): string {
  if (effect === 'lifesteal' || effect === 'damage_reduction' || effect === 'crit_chance') {
    return `${Math.round(value * 100)}%`;
  }
  if (effect === 'mana_regen') return `+${Math.round(value * 100)}% Poção MP`;
  return `+${value}`;
}

function formatRarity(rarity: Rarity): { label: string; color: string } {
  return {
    label: RARITY_LABELS[rarity],
    color: RARITY_COLORS[rarity],
  };
}

export function getBacklogEntries(): BacklogEntry[] {
  const entries: BacklogEntry[] = [];

  for (const w of WEAPONS_CATALOG) {
    const rar = formatRarity(w.rarity);
    const el = ELEMENT_LABELS[w.element];
    const kindLabel = w.kind === 'melee' ? 'Corpo a Corpo' : w.kind === 'magic' ? 'Mágica' : 'Híbrida';
    const catSpec = w.meleeCategory ? MELEE_WEAPON_CATEGORIES[w.meleeCategory] : null;
    const classNames = w.allowedClasses.map((cid) => HERO_CLASSES[cid].name).join(', ');
    const stats: BacklogStatPair[] = [
      ...(catSpec
        ? [
            { label: 'Categoria', value: catSpec.label, accent: '#e2e8f0' },
            { label: 'Velocidade', value: catSpec.speedLabel, accent: '#38bdf8' },
            { label: 'Dano Base', value: catSpec.damageLabel, accent: '#f97316' },
          ]
        : []),
      { label: 'ATQ', value: `+${w.attackBonus}`, accent: '#fbbf24' },
      { label: 'MAG', value: `+${w.magicBonus}`, accent: '#60a5fa' },
      { label: 'CRIT', value: `+${Math.round(w.critBonus * 100)}%`, accent: '#fb923c' },
      { label: 'Alcance', value: w.rangeBonus !== 0 ? `${w.rangeBonus > 0 ? '+' : ''}${w.rangeBonus.toFixed(2)}m` : 'Base' },
      ...(w.breakChance
        ? [
            {
              label: 'Fragilidade',
              value: `${Math.round(w.breakChance * 100)}% quebrar / golpe`,
              accent: '#f87171',
            },
          ]
        : []),
      ...(w.bleedProcChance
        ? [
            {
              label: 'Passiva',
              value: `${Math.round(w.bleedProcChance * 100)}% Sangramento (${w.bleedProcDuration ?? 8}s)`,
              accent: '#f87171',
            },
          ]
        : []),
      ...(w.styleNote
        ? [{ label: 'Estilo', value: w.styleNote, accent: '#a7f3d0' }]
        : []),
      ...(w.weaponSkill
        ? [
            {
              label: 'Habilidade',
              value: w.weaponSkill.mpDrainPerSec
                ? `${w.weaponSkill.name} (${w.weaponSkill.mpDrainPerSec} MP/s)`
                : `${w.weaponSkill.name} (${w.weaponSkill.mpCost} MP)`,
              accent: '#7dd3fc',
            },
          ]
        : []),
      { label: 'Preço', value: `${w.price}g`, accent: '#fde047' },
      { label: 'Classes', value: classNames },
    ];
    entries.push({
      uid: `weapon:${w.id}`,
      modelKind: 'weapon',
      modelId: w.id,
      category: 'weapons',
      subCategory: 'Arma',
      name: w.name,
      subtitle: catSpec ? `${catSpec.label} · ${el.label}` : `${kindLabel} · ${el.label}`,
      badgeLabel: rar.label,
      badgeColor: rar.color,
      description: w.weaponSkill
        ? `${w.description} Habilidade Extra — ${w.weaponSkill.name} (${
            w.weaponSkill.mpDrainPerSec
              ? `${w.weaponSkill.mpDrainPerSec} Mana/s`
              : `${w.weaponSkill.mpCost} Mana`
          }): ${w.weaponSkill.description}`
        : w.description,
      stats,
      tags: [
        w.name,
        ...(catSpec ? [catSpec.label, catSpec.speedLabel, catSpec.damageLabel] : []),
        ...(w.weaponSkill ? [w.weaponSkill.name] : []),
        kindLabel,
        el.label,
        rar.label,
        classNames,
        w.description,
      ],
    });
  }

  for (const c of CONSUMABLES_CATALOG) {
    const rar = formatRarity(c.rarity);
    entries.push({
      uid: `consumable:${c.id}`,
      modelKind: 'consumable',
      modelId: c.id,
      category: 'items',
      subCategory: 'Consumível',
      name: c.name,
      subtitle: `Atalho [${c.keyHint}] · Uso Rápido`,
      badgeLabel: rar.label,
      badgeColor: rar.color,
      description: c.description,
      stats: [
        { label: 'Efeito', value: c.effectSummary, accent: c.color },
        { label: 'Tecla', value: `[${c.keyHint}]` },
        { label: 'Preço', value: `${c.price}g`, accent: '#fde047' },
        { label: 'Tipo', value: 'Consumível' },
      ],
      tags: [c.name, 'Consumível', c.effectSummary, rar.label, c.description],
    });
  }

  for (const r of RINGS_CATALOG) {
    const rar = formatRarity(r.rarity);
    entries.push({
      uid: `ring:${r.id}`,
      modelKind: 'ring',
      modelId: r.id,
      category: 'items',
      subCategory: 'Anel',
      name: r.name,
      subtitle: `Anel Passivo · ${RING_EFFECT_LABELS[r.effect]}`,
      badgeLabel: rar.label,
      badgeColor: rar.color,
      description: r.description,
      stats: [
        { label: 'Atributo', value: RING_EFFECT_LABELS[r.effect], accent: '#38bdf8' },
        { label: 'Bônus', value: formatRingValue(r.effect, r.value), accent: '#4ade80' },
        { label: 'Preço', value: `${r.price}g`, accent: '#fde047' },
        { label: 'Espaços', value: 'Slot 1 ou 2' },
      ],
      tags: [r.name, 'Anel', RING_EFFECT_LABELS[r.effect], rar.label, r.description],
    });
  }

  for (const cos of COSMETICS_CATALOG) {
    const rar = formatRarity(cos.rarity);
    const biomeName = BIOME_INFO[cos.biome].name;
    entries.push({
      uid: `cosmetic:${cos.id}`,
      modelKind: 'cosmetic',
      modelId: cos.id,
      category: 'items',
      subCategory: 'Cosmético',
      name: cos.name,
      subtitle: `${COSMETIC_SLOT_LABELS[cos.slot]} · ${biomeName}`,
      badgeLabel: rar.label,
      badgeColor: rar.color,
      description: cos.description,
      stats: [
        { label: 'Espaço', value: COSMETIC_SLOT_LABELS[cos.slot], accent: '#f472b6' },
        { label: 'Região', value: biomeName },
        { label: 'Preço', value: `${cos.price}g`, accent: '#fde047' },
        { label: 'Impacto', value: 'Visual 3D' },
      ],
      tags: [cos.name, 'Cosmético', COSMETIC_SLOT_LABELS[cos.slot], biomeName, rar.label, cos.description],
    });
  }

  for (const en of ENEMY_CATALOG) {
    const tierColor =
      en.tier === 'Boss Final'
        ? '#ef4444'
        : en.tier === 'Boss Épico'
        ? '#a855f7'
        : en.tier === 'Guardião de Dungeon'
        ? '#c084fc'
        : en.tier === 'Elite de Bioma'
        ? '#f59e0b'
        : en.tier === 'Fera Alfa'
        ? '#94a3b8'
        : '#4ade80';
    entries.push({
      uid: `enemy:${en.archetype}`,
      modelKind: 'enemy',
      modelId: en.archetype,
      category: 'enemies',
      subCategory: 'Inimigo',
      name: en.name,
      subtitle: `${en.biomeLabel} · ${en.ranged ? 'À Distância' : 'Corpo a Corpo'}`,
      badgeLabel: en.tier,
      badgeColor: tierColor,
      description: en.description,
      stats: [
        { label: 'Vida', value: `${en.hp}`, accent: '#ef4444' },
        { label: 'ATQ', value: `${en.atk}`, accent: '#fb923c' },
        { label: 'DEF', value: `${en.def}`, accent: '#94a3b8' },
        {
          label: 'Postura',
          value: en.poise === null ? 'Imune' : `${en.poise}`,
          accent: en.poise === null ? '#f472b6' : en.poise === 0 ? '#94a3b8' : '#a78bfa',
        },
        { label: 'Vel.', value: `${en.spd.toFixed(1)}`, accent: '#38bdf8' },
        { label: 'Alcance', value: `${en.rng.toFixed(1)}m` },
        { label: 'Recompensa', value: `${en.xp} XP · ${en.gold}g`, accent: '#fbbf24' },
      ],
      tags: [en.name, en.tier, en.biomeLabel, en.behavior, en.description],
    });
  }

  return entries;
}

export function getBacklogCounts(entries: BacklogEntry[]): {
  total: number;
  weapons: number;
  items: number;
  enemies: number;
} {
  let weapons = 0;
  let items = 0;
  let enemies = 0;
  for (const e of entries) {
    if (e.category === 'weapons') weapons++;
    else if (e.category === 'items') items++;
    else if (e.category === 'enemies') enemies++;
  }
  return { total: entries.length, weapons, items, enemies };
}

export function filterBacklogEntries(
  entries: BacklogEntry[],
  category: BacklogCategory,
  query: string,
  subFilter: string
): BacklogEntry[] {
  const q = query.trim().toLowerCase();
  return entries.filter((entry) => {
    if (category !== 'all' && entry.category !== category) return false;
    if (subFilter !== 'all' && entry.subCategory !== subFilter) return false;
    if (!q) return true;
    return entry.tags.some((t) => t.toLowerCase().includes(q));
  });
}
