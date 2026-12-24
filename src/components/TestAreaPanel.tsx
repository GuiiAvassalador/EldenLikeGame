import React, { useMemo, useState } from 'react';
import {
  HERO_CLASSES,
  MELEE_WEAPON_CATEGORIES,
  RARITY_COLORS,
  RARITY_LABELS,
  WEAPONS_CATALOG,
} from '../game/data';
import { HeroClassId, WeaponItem } from '../game/types';
import {
  ChevronDown,
  ChevronUp,
  LogOut,
  RefreshCw,
  Search,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';

interface TestAreaPanelProps {
  currentClass: HeroClassId;
  equippedWeaponId: string;
  onSelectClass: (id: HeroClassId) => void;
  onEquipWeapon: (weaponId: string) => void;
  onRefillVitals: () => void;
  onReturnToMenu: () => void;
}

type WeaponTab = 'all' | 'straight_sword' | 'spear' | 'axe' | 'daggers' | 'staff';

const TEST_CLASSES: HeroClassId[] = ['warrior', 'mage', 'ninja'];

const WEAPON_TABS: Array<{ id: WeaponTab; label: string }> = [
  { id: 'all', label: 'Todas' },
  { id: 'straight_sword', label: 'Espadas' },
  { id: 'spear', label: 'Lanças' },
  { id: 'axe', label: 'Machados' },
  { id: 'daggers', label: 'Adagas' },
  { id: 'staff', label: 'Cajados' },
];

function matchesTab(w: WeaponItem, tab: WeaponTab): boolean {
  if (tab === 'all') return true;
  if (tab === 'staff') return w.kind === 'magic' && !w.meleeCategory;
  if (tab === 'straight_sword') {
    return w.meleeCategory === 'straight_sword' || w.meleeCategory === 'greatsword';
  }
  return w.meleeCategory === tab;
}

/**
 * Discreet collapsible Dark Fantasy control panel pinned to the top-right corner,
 * exclusive to the isolated ÁREA DE TESTES mode.
 */
export const TestAreaPanel: React.FC<TestAreaPanelProps> = ({
  currentClass,
  equippedWeaponId,
  onSelectClass,
  onEquipWeapon,
  onRefillVitals,
  onReturnToMenu,
}) => {
  const [expanded, setExpanded] = useState(true);
  const [weaponTab, setWeaponTab] = useState<WeaponTab>('all');
  const [search, setSearch] = useState('');

  const filteredWeapons = useMemo(() => {
    const q = search.trim().toLowerCase();
    return WEAPONS_CATALOG.filter((w) => {
      if (!matchesTab(w, weaponTab)) return false;
      if (q) {
        const hay = `${w.name} ${w.weaponSkill?.name ?? ''} ${RARITY_LABELS[w.rarity]}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [weaponTab, search]);

  return (
    <aside
      data-testid="test-area-panel"
      className="pointer-events-auto flex flex-col items-end"
    >
      {/* Compact Header Toggle */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex items-center gap-2 px-3 py-1.5 bg-[#0e1119]/95 border border-[#d99b26]/55 hover:border-[#f0c659] text-[#f3efe6] shadow-lg cursor-pointer"
      >
        <span className="w-2 h-2 rotate-45 bg-[#d99b26]" />
        <span className="font-display text-xs font-semibold tracking-wider text-[#f3d485]">
          Área de Testes
        </span>
        {expanded ? (
          <ChevronUp className="w-3.5 h-3.5 text-[#d99b26]" />
        ) : (
          <ChevronDown className="w-3.5 h-3.5 text-[#d99b26]" />
        )}
      </button>

      {expanded && (
        <div className="mt-1.5 w-72 sm:w-80 max-h-[78vh] flex flex-col bg-[#0d1018]/96 border border-[#d99b26]/45 shadow-[0_12px_32px_rgba(0,0,0,0.75)] text-xs overflow-hidden">
          {/* Quick Class Switch + Refill Vitals */}
          <div className="p-2.5 border-b border-[#d99b26]/20 space-y-2 shrink-0">
            <div>
              <div className="text-[10px] font-display uppercase tracking-[0.14em] text-[#b9b2a4] mb-1">
                Trocar Classe
              </div>
              <div className="grid grid-cols-3 gap-1">
                {TEST_CLASSES.map((cid) => {
                  const active = currentClass === cid;
                  return (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => onSelectClass(cid)}
                      className={`py-1.5 px-1.5 border text-[11px] font-display font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                        active
                          ? 'bg-[#222839] border-[#e8b948] text-[#fef3c7]'
                          : 'bg-[#090c12] border-[#262d3d] text-[#a3aab7] hover:border-[#d99b26]/50'
                      }`}
                    >
                      {cid === 'warrior' ? (
                        <Swords className="w-3 h-3 text-[#f59e0b]" />
                      ) : cid === 'mage' ? (
                        <Sparkles className="w-3 h-3 text-[#38bdf8]" />
                      ) : (
                        <Zap className="w-3 h-3 text-[#a855f7]" />
                      )}
                      <span>{HERO_CLASSES[cid].name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={onRefillVitals}
              className="w-full py-1.5 px-2.5 bg-[#12202d] hover:bg-[#193044] border border-[#38bdf8]/45 hover:border-[#7dd3fc] text-[#e0f2fe] font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#38bdf8]" />
              <span>Recarregar Mana / HP / Stamina</span>
            </button>
          </div>

          {/* Weapon Quick-Equip Catalog */}
          <div className="p-2.5 flex-1 min-h-0 flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-display uppercase tracking-[0.14em] text-[#b9b2a4]">
                Equipar Arma ({filteredWeapons.length})
              </span>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#7e8799] absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar arma ou habilidade..."
                className="w-full pl-7 pr-2 py-1 bg-[#080a10] border border-[#2a3142] focus:border-[#d99b26] outline-none text-[11px] text-[#f3efe6] placeholder:text-[#666e80]"
              />
            </div>

            <div className="grid grid-cols-3 gap-1">
              {WEAPON_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setWeaponTab(t.id)}
                  className={`py-1 px-1 text-[10px] border transition-colors cursor-pointer ${
                    weaponTab === t.id
                      ? 'bg-[#d99b26] border-[#f5c24f] text-[#0b0d12] font-bold'
                      : 'bg-[#0a0d14] border-[#242b3b] text-[#b5bcc9] hover:border-[#d99b26]/50'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex-1 min-h-[140px] max-h-[34vh] overflow-y-auto space-y-1 pr-0.5">
              {filteredWeapons.map((w) => {
                const isEquipped = w.id === equippedWeaponId;
                const rarityColor = RARITY_COLORS[w.rarity];
                const catLabel = w.meleeCategory
                  ? MELEE_WEAPON_CATEGORIES[w.meleeCategory].label
                  : 'Cajado';
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => onEquipWeapon(w.id)}
                    style={{
                      borderLeftColor: rarityColor,
                    }}
                    className={`w-full text-left px-2 py-1.5 border border-l-2 transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      isEquipped
                        ? 'bg-[#1f2433] border-[#e8b948]/80 text-[#fef3c7]'
                        : 'bg-[#0b0e15] border-[#222838] hover:border-[#d99b26]/55 text-[#e5e0d5]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-[11px] truncate leading-tight">
                        {w.name}
                      </div>
                      <div className="text-[10px] text-[#949cb0] truncate leading-tight mt-0.5">
                        {catLabel} · ATQ {w.attackBonus}
                        {w.weaponSkill ? ` · ${w.weaponSkill.name}` : ''}
                      </div>
                    </div>
                    {isEquipped && (
                      <span className="shrink-0 text-[9px] font-display uppercase tracking-wider text-[#f3d485]">
                        Em uso
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer: Voltar ao Menu */}
          <div className="p-2 border-t border-[#d99b26]/25 bg-[#090b11] shrink-0">
            <button
              type="button"
              onClick={onReturnToMenu}
              className="w-full py-2 px-3 bg-[#1a1316] hover:bg-[#2a1b20] border border-[#b45309]/55 hover:border-[#ef4444]/75 text-[#f3d5d5] font-display font-semibold text-xs tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Voltar ao Menu</span>
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};
