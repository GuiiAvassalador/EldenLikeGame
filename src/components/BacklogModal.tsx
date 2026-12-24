import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BacklogCategory,
  BacklogEntry,
  filterBacklogEntries,
  getBacklogCounts,
  getBacklogEntries,
} from '../game/backlog';
import { mountBacklogTurntable, renderBacklogThumbnail } from '../game/backlogPreview';
import { BookOpen, Box, Compass, MapPin, Search, ShieldAlert, Skull, Sparkles, Swords, X } from 'lucide-react';

interface BacklogModalProps {
  onClose: () => void;
  onTeleportPraiaDistante?: () => void;
  onTeleportBastionBoss?: () => void;
}

type BacklogTabId = BacklogCategory | 'teleports';

interface TeleportDestination {
  id: string;
  title: string;
  subtitle: string;
  locationLabel: string;
  description: string;
  buttonLabel: string;
  accentColor: string;
  previewUid: string;
  action?: () => void;
}

const BacklogThumb: React.FC<{ entry: BacklogEntry }> = ({ entry }) => {
  const src = useMemo(
    () => renderBacklogThumbnail(entry.modelKind, entry.modelId),
    [entry.modelKind, entry.modelId]
  );

  if (!src) {
    return (
      <div className="w-16 h-16 rounded bg-[#0a0d14] border border-[#242c40] flex items-center justify-center shrink-0">
        <Box className="w-6 h-6 text-[#64748b]" />
      </div>
    );
  }

  return (
    <div className="w-16 h-16 rounded bg-[#090c12] border border-[#283146] flex items-center justify-center shrink-0 overflow-hidden">
      <img
        src={src}
        alt={`Modelo 3D de ${entry.name}`}
        className="w-full h-full object-contain"
        draggable={false}
      />
    </div>
  );
};

export const BacklogModal: React.FC<BacklogModalProps> = ({
  onClose,
  onTeleportPraiaDistante,
  onTeleportBastionBoss,
}) => {
  const allEntries = useMemo(() => getBacklogEntries(), []);
  const counts = useMemo(() => getBacklogCounts(allEntries), [allEntries]);

  const [activeTab, setActiveTab] = useState<BacklogTabId>('all');
  const [subFilter, setSubFilter] = useState<string>('all');
  const [query, setQuery] = useState<string>('');
  const [selectedUid, setSelectedUid] = useState<string>(() => allEntries[0]?.uid ?? '');

  const teleportDestinations = useMemo<TeleportDestination[]>(() => {
    const list: TeleportDestination[] = [];
    if (onTeleportBastionBoss) {
      list.push({
        id: 'tp_bastion_boss',
        title: 'Boss da Bastilha · Malgor, O Carrasco Mascarado',
        subtitle: 'Bastilha das Planícies · Sala Final do Chefe',
        locationLabel: 'Dungeon 1',
        description:
          'Entra imediatamente na primeira dungeon e teleporta a dupla direto para a arena final diante de Malgor, O Carrasco Mascarado.',
        buttonLabel: 'TP Direto para o Boss da Bastilha',
        accentColor: '#c084fc',
        previewUid: 'enemy:bastion_colossus',
        action: onTeleportBastionBoss,
      });
    }
    if (onTeleportPraiaDistante) {
      list.push({
        id: 'tp_praia_distante',
        title: 'Praia Distante · Valdris, Herói Amaldiçoado',
        subtitle: 'Costa Sudoeste · Arena do Boss Épico',
        locationLabel: 'Mundo Exterior',
        description:
          'Teleporta a dupla diretamente para a Praia Distante para enfrentar Valdris, Herói Amaldiçoado.',
        buttonLabel: 'TP para Praia Distante',
        accentColor: '#38bdf8',
        previewUid: 'enemy:cursed_avian_hero',
        action: onTeleportPraiaDistante,
      });
    }
    return list;
  }, [onTeleportBastionBoss, onTeleportPraiaDistante]);

  const filtered = useMemo(
    () =>
      activeTab === 'teleports'
        ? []
        : filterBacklogEntries(allEntries, activeTab, query, subFilter),
    [allEntries, activeTab, query, subFilter]
  );

  const selectedEntry = useMemo(() => {
    if (activeTab === 'teleports') {
      return (
        allEntries.find((e) => e.uid === selectedUid) ||
        allEntries.find((e) => e.uid === 'enemy:bastion_colossus') ||
        allEntries[0] ||
        null
      );
    }
    return filtered.find((e) => e.uid === selectedUid) || filtered[0] || allEntries[0] || null;
  }, [activeTab, filtered, selectedUid, allEntries]);

  const turntableRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = turntableRef.current;
    if (!canvas || !selectedEntry) return;
    const handle = mountBacklogTurntable(canvas, selectedEntry.modelKind, selectedEntry.modelId);
    return () => handle.dispose();
  }, [selectedEntry?.modelKind, selectedEntry?.modelId]);

  const handleTabChange = (next: BacklogTabId) => {
    setActiveTab(next);
    setSubFilter('all');
    if (next === 'teleports') {
      setSelectedUid('enemy:bastion_colossus');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Backlog do Jogo"
      className="fixed inset-0 z-40 flex items-center justify-center p-2 sm:p-4 bg-[#080a0e]/88 pointer-events-auto"
    >
      <div className="w-full max-w-6xl h-[90vh] bg-[#10141f] border border-[#d99b26]/50 rounded-lg flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[#252c3f] bg-[#0c1019]">
          <div className="flex items-center gap-2.5 min-w-0">
            <BookOpen className="w-5 h-5 text-[#fbbf24] shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-lg font-bold text-[#f3efe6] truncate">
                Backlog do Jogo · Catálogo Vivo
              </h2>
              <p className="text-[11px] text-[#9ca3af] font-mono-num">
                {counts.total} entradas sincronizadas ({counts.weapons} armas · {counts.items} itens · {counts.enemies} inimigos)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onTeleportPraiaDistante && (
              <button
                type="button"
                onClick={onTeleportPraiaDistante}
                className="px-2.5 py-1.5 rounded bg-[#162235] hover:bg-[#1e314d] border border-[#38bdf8]/45 text-[#bae6fd] hover:text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-[#38bdf8]" />
                <span>TP: Praia Distante</span>
              </button>
            )}
            <button
              type="button"
              aria-label="Fechar backlog"
              onClick={onClose}
              className="p-1.5 rounded bg-[#181f2e] hover:bg-[#252f45] text-[#cbd5e1] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Category Tabs & Search */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[#22293b] bg-[#0e121c]">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Categorias do Backlog">
            {[
              { id: 'all' as const, label: `Todos (${counts.total})`, icon: Box },
              { id: 'weapons' as const, label: `Armas (${counts.weapons})`, icon: Swords },
              { id: 'items' as const, label: `Itens (${counts.items})`, icon: Sparkles },
              { id: 'enemies' as const, label: `Inimigos (${counts.enemies})`, icon: ShieldAlert },
              ...(teleportDestinations.length > 0
                ? [{ id: 'teleports' as const, label: `Teleportes (${teleportDestinations.length})`, icon: Compass }]
                : []),
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleTabChange(tab.id)}
                  className={`px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#d99b26] text-[#0b0d12]'
                      : 'bg-[#171d2c] hover:bg-[#222a3f] text-[#cbd5e1]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}

            {activeTab === 'items' && (
              <div className="flex items-center gap-1 ml-1 pl-2 border-l border-[#2a3248]">
                {['all', 'Consumível', 'Anel', 'Cosmético'].map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => setSubFilter(sub)}
                    className={`px-2 py-1 rounded text-[11px] cursor-pointer ${
                      subFilter === sub
                        ? 'bg-[#38bdf8] text-[#0b0d12] font-bold'
                        : 'bg-[#171d2c] hover:bg-[#222a3f] text-[#9ca3af]'
                    }`}
                  >
                    {sub === 'all' ? 'Todos' : sub}
                  </button>
                ))}
              </div>
            )}
          </div>

          {activeTab !== 'teleports' && (
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-[#64748b] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Buscar no backlog"
                placeholder="Buscar nome, bioma, efeito..."
                className="w-full pl-8 pr-3 py-1.5 bg-[#090c12] border border-[#283146] focus:border-[#d99b26] rounded text-xs text-[#f3efe6] placeholder:text-[#64748b] outline-none"
              />
            </div>
          )}
        </div>

        {/* Main Content: Catalog Grid / Teleports + 3D Turntable Inspector */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[1fr_340px] overflow-hidden">
          {/* Left Panel */}
          <div className="overflow-y-auto fantasy-scroll p-3 sm:p-4">
            {activeTab === 'teleports' ? (
              <div className="space-y-3">
                <div className="bg-[#0c1018] border border-[#232b3e] rounded-md px-3.5 py-2.5">
                  <h3 className="font-display text-sm font-bold text-[#f3efe6]">
                    Viagem Rápida &amp; Arenas de Boss
                  </h3>
                  <p className="text-xs text-[#9ca3af] mt-0.5">
                    Escolha um destino abaixo para teleportar a dupla imediatamente para o combate.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {teleportDestinations.map((dest) => {
                    const isSelected = selectedEntry?.uid === dest.previewUid;
                    return (
                      <div
                        key={dest.id}
                        onClick={() => setSelectedUid(dest.previewUid)}
                        className={`rounded-md border p-4 flex flex-col justify-between gap-3 cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-[#171d2e] border-[#fbbf24]'
                            : 'bg-[#0c1018] hover:bg-[#131926] border-[#252d42]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#161c2c]"
                              style={{ color: dest.accentColor }}
                            >
                              {dest.locationLabel}
                            </span>
                            <Skull className="w-4 h-4" style={{ color: dest.accentColor }} />
                          </div>
                          <h4
                            className="font-display text-base font-bold mt-2 leading-snug"
                            style={{ color: dest.accentColor }}
                          >
                            {dest.title}
                          </h4>
                          <div className="text-[11px] text-[#9ca3af] mt-0.5">{dest.subtitle}</div>
                          <p className="text-xs text-[#cbd5e1] mt-2 leading-relaxed">
                            {dest.description}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            dest.action?.();
                          }}
                          className="w-full py-2.5 px-3 rounded font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors bg-[#d99b26] hover:bg-[#f59e0b] text-[#0b0d12]"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                          <span>{dest.buttonLabel}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : filtered.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 text-[#9ca3af]">
                <p className="text-sm font-semibold text-[#e2e8f0]">Nenhum registro encontrado</p>
                <p className="text-xs mt-1">Tente limpar a busca ou trocar a categoria selecionada.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
                {filtered.map((entry) => {
                  const isSelected = selectedEntry?.uid === entry.uid;
                  return (
                    <button
                      key={entry.uid}
                      type="button"
                      onClick={() => setSelectedUid(entry.uid)}
                      className={`text-left rounded border p-2.5 flex items-start gap-2.5 cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[#192032] border-[#fbbf24]'
                          : 'bg-[#0c1018] hover:bg-[#141a28] border-[#232b3e]'
                      }`}
                    >
                      <BacklogThumb entry={entry} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-1.5">
                          <span
                            className="text-xs font-bold leading-snug line-clamp-2"
                            style={{ color: entry.badgeColor }}
                          >
                            {entry.name}
                          </span>
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#161c2c] text-[#cbd5e1] shrink-0">
                            {entry.subCategory}
                          </span>
                        </div>

                        <div className="text-[11px] text-[#9ca3af] truncate mt-0.5">
                          {entry.subtitle}
                        </div>

                        <div className="flex flex-wrap gap-x-2.5 gap-y-0.5 mt-1.5 text-[10px] font-mono-num">
                          {entry.stats.slice(0, 3).map((st) => (
                            <span key={st.label} className="text-[#cbd5e1]">
                              <span className="text-[#64748b]">{st.label} </span>
                              <span style={{ color: st.accent || '#f3efe6' }} className="font-semibold">
                                {st.value}
                              </span>
                            </span>
                          ))}
                        </div>

                        <p className="text-[11px] text-[#94a3b8] mt-1 line-clamp-2 leading-snug">
                          {entry.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Live 3D Inspector */}
          {selectedEntry && (
            <aside className="border-t lg:border-t-0 lg:border-l border-[#252c3f] bg-[#0b0f17] p-3.5 flex flex-col gap-3 overflow-y-auto fantasy-scroll">
              <div className="relative bg-[#070a10] border border-[#283146] rounded-md overflow-hidden shrink-0">
                <canvas
                  ref={turntableRef}
                  data-testid="backlog-turntable"
                  width={310}
                  height={220}
                  className="w-full h-[200px] sm:h-[220px] block cursor-grab active:cursor-grabbing"
                />
                <span className="absolute bottom-1.5 right-2 text-[10px] text-[#94a3b8] bg-[#070a10]/80 px-1.5 py-0.5 rounded pointer-events-none">
                  Arraste para girar 3D
                </span>
                <span
                  className="absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded bg-[#0c1018]/90 border border-[#2a3348]"
                  style={{ color: selectedEntry.badgeColor }}
                >
                  {selectedEntry.badgeLabel}
                </span>
              </div>

              <div>
                <div className="text-[10px] uppercase tracking-wider text-[#9ca3af] font-semibold">
                  {selectedEntry.subCategory} · {selectedEntry.subtitle}
                </div>
                <h3
                  className="font-display text-lg font-bold leading-snug mt-0.5"
                  style={{ color: selectedEntry.badgeColor }}
                >
                  {selectedEntry.name}
                </h3>
                <p className="text-xs text-[#cbd5e1] mt-1.5 leading-relaxed">
                  {selectedEntry.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {selectedEntry.stats.map((st) => (
                  <div
                    key={st.label}
                    className="bg-[#111724] border border-[#222a3d] rounded px-2.5 py-1.5"
                  >
                    <div className="text-[10px] text-[#9ca3af]">{st.label}</div>
                    <div
                      className="text-xs font-mono-num font-bold break-words leading-snug mt-0.5"
                      style={{ color: st.accent || '#f3efe6' }}
                    >
                      {st.value}
                    </div>
                  </div>
                ))}
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
};
