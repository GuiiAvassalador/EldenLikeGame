import React, { useEffect, useMemo, useRef } from 'react';
import {
  BIOME_INFO,
  CONTRACTS_CATALOG,
  INITIAL_POIS,
  RARITY_LABELS,
  WORLD_HALF_X,
  WORLD_HALF_Z,
} from '../game/data';
import { renderContinentAtlasCanvas } from '../game/terrain';
import {
  MAX_ACTIVE_CONTRACTS,
  canAcceptContract,
  formatRunClock,
} from '../game/rules';
import { ConsumableType, CosmeticSlot, HudSnapshot, PoiData } from '../game/types';
import { BacklogModal } from './BacklogModal';
import { InventoryModal } from './InventoryModal';
import { MerchantModal } from './MerchantModal';
import { X, ScrollText, RotateCcw, Play, Compass } from 'lucide-react';

export type ModalKind = 'none' | 'inventory' | 'merchant' | 'contract' | 'pause' | 'worldmap' | 'backlog';

interface ModalsProps {
  hud: HudSnapshot;
  openModal: ModalKind;
  activePoi: PoiData | null;
  onCloseModal: () => void;
  onTeleportPraiaDistante?: () => void;
  onTeleportBastionBoss?: () => void;
  onEquipWeapon: (id: string, target: 'p1' | 'p2') => void;
  onEquipRing: (id: string | null, slot: 0 | 1, target: 'p1' | 'p2') => void;
  onEquipCosmetic: (id: string | null, slot: CosmeticSlot, target: 'p1' | 'p2') => void;
  onUseConsumable: (type: ConsumableType) => void;
  onBuyWeapon: (id: string, equipTarget?: 'p1' | 'p2' | null) => void;
  onBuyRing: (id: string, equipTarget?: 'p1' | 'p2' | null) => void;
  onBuyCosmetic: (id: string, equipTarget?: 'p1' | 'p2' | null) => void;
  onBuyConsumable: (type: ConsumableType) => void;
  onAcceptContract: (id: string) => void;
  onClaimContract: (id: string) => void;
  onRestartRun: () => void;
  onBackToTitle: () => void;
}

export const Modals: React.FC<ModalsProps> = ({
  hud,
  openModal,
  activePoi,
  onCloseModal,
  onTeleportPraiaDistante,
  onTeleportBastionBoss,
  onEquipWeapon,
  onEquipRing,
  onEquipCosmetic,
  onUseConsumable,
  onBuyWeapon,
  onBuyRing,
  onBuyCosmetic,
  onBuyConsumable,
  onAcceptContract,
  onClaimContract,
  onRestartRun,
  onBackToTitle,
}) => {
  const [equipTarget, setEquipTarget] = React.useState<'p1' | 'p2'>('p1');

  if (hud.phase === 'victory' || hud.phase === 'defeat') {
    const isVictory = hud.phase === 'victory';
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#080a0e]/85 pointer-events-auto">
        <div className="w-full max-w-md bg-[#121620] border border-[#d99b26]/50 rounded-lg p-6 text-center shadow-2xl">
          <h2
            className={`font-display text-2xl font-bold ${
              isVictory ? 'text-[#fbbf24]' : 'text-[#ef4444]'
            }`}
          >
            {isVictory
              ? 'Vitória — Eclipse Superado'
              : hud.bossSpawned
              ? 'Game Over — Derrota no Boss Final'
              : 'Game Over'}
          </h2>
          <p className="text-sm text-[#c7c0b3] mt-2">
            {isVictory
              ? 'Malakor, Titã das Cinzas foi derrotado pela dupla.'
              : hud.bossSpawned
              ? 'Todos os heróis caíram diante do Titã das Cinzas. A expedição deve ser reiniciada.'
              : 'Todos os heróis foram derrubados em combate. A expedição deve ser reiniciada.'}
          </p>

          <div className="grid grid-cols-3 gap-2 my-5 text-left bg-[#0c0f17] p-3 rounded border border-[#242b3d]">
            <div>
              <div className="text-[11px] text-[#9ca3af]">Tempo</div>
              <div className="font-mono-num text-sm font-bold text-[#f3efe6]">
                {formatRunClock(hud.elapsedTime)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[#9ca3af]">Abates</div>
              <div className="font-mono-num text-sm font-bold text-[#f3efe6]">{hud.kills}</div>
            </div>
            <div>
              <div className="text-[11px] text-[#9ca3af]">Nível J1 / J2</div>
              <div className="font-mono-num text-sm font-bold text-[#fbbf24]">
                {hud.p1.level} / {hud.p2.level}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              data-start="true"
              onClick={onRestartRun}
              className="px-5 py-2.5 bg-[#d99b26] hover:bg-[#f59e0b] text-[#0b0d12] font-bold text-sm rounded cursor-pointer"
            >
              Jogar Novamente
            </button>
            <button
              type="button"
              onClick={onBackToTitle}
              className="px-4 py-2.5 bg-[#1c2230] hover:bg-[#283044] text-[#e5e7eb] text-sm rounded cursor-pointer"
            >
              Menu Inicial
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (openModal === 'none') return null;

  if (openModal === 'backlog') {
    return (
      <BacklogModal
        onClose={onCloseModal}
        onTeleportPraiaDistante={onTeleportPraiaDistante}
        onTeleportBastionBoss={onTeleportBastionBoss}
      />
    );
  }

  if (openModal === 'pause') {
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#080a0e]/80 pointer-events-auto">
        <div className="w-full max-w-sm bg-[#121620] border border-[#d99b26]/40 rounded-lg p-5 text-center">
          <h2 className="font-display text-xl font-bold text-[#f3efe6]">Jogo Pausado</h2>
          <p className="text-xs text-[#9ca3af] mt-1">
            Nível {hud.p1.level} · Ouro {hud.gold} · Abates {hud.kills}
          </p>
          <div className="flex flex-col gap-2.5 mt-5">
            <button
              type="button"
              onClick={onCloseModal}
              className="w-full py-2.5 bg-[#d99b26] hover:bg-[#f59e0b] text-[#0b0d12] font-bold text-sm rounded flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4" /> Retomar
            </button>
            <button
              type="button"
              onClick={onRestartRun}
              className="w-full py-2.5 bg-[#1d2332] hover:bg-[#283044] text-[#e5e7eb] text-sm rounded flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> Reiniciar Run
            </button>
            <button
              type="button"
              onClick={onBackToTitle}
              className="w-full py-2 bg-[#141824] hover:bg-[#1e2436] text-[#9ca3af] text-sm rounded cursor-pointer"
            >
              Voltar ao Menu Inicial
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (openModal === 'inventory') {
    return (
      <InventoryModal
        hud={hud}
        equipTarget={equipTarget}
        onSelectTarget={setEquipTarget}
        onClose={onCloseModal}
        onEquipWeapon={onEquipWeapon}
        onEquipRing={onEquipRing}
        onEquipCosmetic={onEquipCosmetic}
        onUseConsumable={onUseConsumable}
      />
    );
  }

  if (openModal === 'merchant') {
    return (
      <MerchantModal
        hud={hud}
        activePoi={activePoi}
        equipTarget={equipTarget}
        onSelectTarget={setEquipTarget}
        onClose={onCloseModal}
        onBuyWeapon={onBuyWeapon}
        onBuyRing={onBuyRing}
        onBuyCosmetic={onBuyCosmetic}
        onBuyConsumable={onBuyConsumable}
      />
    );
  }

  if (openModal === 'contract') {
    const activeUnclaimed = hud.activeContracts.filter((c) => !c.claimed);
    const activeCount = activeUnclaimed.length;
    const poiContracts = activePoi?.contractId
      ? CONTRACTS_CATALOG.filter((c) => c.id === activePoi.contractId)
      : CONTRACTS_CATALOG;

    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center p-3 bg-[#080a0e]/80 pointer-events-auto">
        <div className="w-full max-w-xl max-h-[85vh] bg-[#121620] border border-[#38bdf8]/45 rounded-lg flex flex-col overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#252c3f]">
            <div className="flex items-center gap-2">
              <ScrollText className="w-4 h-4 text-[#38bdf8]" />
              <h2 className="font-display text-base font-bold text-[#f3efe6]">
                {activePoi?.name || 'Contratos de Caça'}
              </h2>
              <span className="text-xs font-mono-num text-[#38bdf8] bg-[#1a2234] border border-[#38bdf8]/35 rounded px-2 py-0.5">
                Ativos: {activeCount}/{MAX_ACTIVE_CONTRACTS}
              </span>
            </div>
            <button
              type="button"
              aria-label="Fechar contratos"
              onClick={onCloseModal}
              className="p-1.5 text-[#9ca3af] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 overflow-y-auto fantasy-scroll space-y-3">
            <div>
              <div className="text-xs font-semibold text-[#cbd5e1] mb-1.5">
                Contrato deste Posto (1 por POI)
              </div>
              <div className="space-y-2">
                {poiContracts.map((c) => {
                  const active = hud.activeContracts.find((ac) => ac.id === c.id);
                  const eligibility = canAcceptContract(hud.activeContracts, c.id);
                  return (
                    <div
                      key={c.id}
                      className="bg-[#0d1018] border border-[#242b3d] rounded p-3 flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="text-sm font-semibold text-[#f3efe6]">{c.title}</div>
                        <div className="text-xs text-[#9ca3af] mt-0.5">{c.description}</div>
                        <div className="text-xs text-[#fbbf24] font-mono-num mt-1">
                          Recompensa: {c.rewardGold} Ouro · {c.rewardXp} XP · Loot {RARITY_LABELS[c.rewardRarity]}
                        </div>
                      </div>
                      {!active ? (
                        <button
                          type="button"
                          disabled={!eligibility.ok}
                          onClick={() => onAcceptContract(c.id)}
                          className="px-3 py-1.5 text-xs font-bold bg-[#38bdf8] hover:bg-[#7dd3fc] disabled:opacity-45 disabled:bg-[#2a3347] disabled:text-[#9ca3af] text-[#0b0d12] rounded shrink-0 cursor-pointer"
                        >
                          {activeCount >= MAX_ACTIVE_CONTRACTS ? `Limite (${MAX_ACTIVE_CONTRACTS}/${MAX_ACTIVE_CONTRACTS})` : 'Aceitar'}
                        </button>
                      ) : active.claimed ? (
                        <span className="text-xs text-[#4ade80] font-semibold shrink-0">Concluído</span>
                      ) : active.completed ? (
                        <button
                          type="button"
                          onClick={() => onClaimContract(c.id)}
                          className="px-3 py-1.5 text-xs font-bold bg-[#22c55e] hover:bg-[#4ade80] text-[#0b0d12] rounded shrink-0 cursor-pointer"
                        >
                          Resgatar
                        </button>
                      ) : (
                        <span className="text-xs font-mono-num text-[#cbd5e1] shrink-0">
                          {active.progress}/{active.targetCount}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {activeUnclaimed.length > 0 && (
              <div className="border-t border-[#242b3d] pt-3">
                <div className="text-xs font-semibold text-[#cbd5e1] mb-1.5">
                  Contratos Ativos ({activeCount}/{MAX_ACTIVE_CONTRACTS})
                </div>
                <div className="space-y-1.5">
                  {activeUnclaimed.map((ac) => (
                    <div
                      key={ac.id}
                      className="flex items-center justify-between gap-2 bg-[#0d1018] border border-[#242b3d] rounded px-3 py-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#f3efe6] truncate">{ac.title}</div>
                        <div className="text-[11px] text-[#9ca3af] truncate">{BIOME_INFO[ac.biome].name}</div>
                      </div>
                      {ac.completed ? (
                        <button
                          type="button"
                          onClick={() => onClaimContract(ac.id)}
                          className="px-2.5 py-1 text-xs font-bold bg-[#22c55e] hover:bg-[#4ade80] text-[#0b0d12] rounded shrink-0 cursor-pointer"
                        >
                          Resgatar
                        </button>
                      ) : (
                        <span className="text-xs font-mono-num text-[#cbd5e1] shrink-0">
                          {ac.progress}/{ac.targetCount}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (openModal === 'worldmap') {
    return <WorldMapModal hud={hud} onClose={onCloseModal} />;
  }

  return null;
};

const REGION_MAP_LABELS: Array<{ label: string; x: number; z: number; color: string }> = [
  { label: 'Terras Geladas', x: -20, z: -306, color: '#e0f2fe' },
  { label: 'Estepes do Norte', x: 118, z: -208, color: '#fef08a' },
  { label: 'Floresta & Pântano', x: -144, z: -78, color: '#bbf7d0' },
  { label: 'Ilha do Abismo', x: -24, z: -182, color: '#e9d5ff' },
  { label: 'Cânion das Cinzas', x: 52, z: -22, color: '#fed7aa' },
  { label: 'Região Vulcânica', x: 140, z: -34, color: '#fdba74' },
  { label: 'Planícies Floridas', x: -102, z: 72, color: '#fef9c3' },
  { label: 'Arquipélago', x: 24, z: 74, color: '#fef3c7' },
  { label: 'Deserto do Sudeste', x: 108, z: 146, color: '#e9d5ff' },
  { label: 'Vila da Península Sul', x: -16, z: 274, color: '#dcfce7' },
  { label: 'Praia Distante', x: -136, z: 264, color: '#fde68a' },
  { label: 'Atol Crescent', x: 142, z: 288, color: '#d9f99d' },
];

const WorldMapModal: React.FC<{ hud: HudSnapshot; onClose: () => void }> = ({ hud, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const atlas = useMemo(() => renderContinentAtlasCanvas(300, 486), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(atlas, 0, 0, w, h);

    const toPx = (wx: number, wz: number): [number, number] => [
      ((wx + WORLD_HALF_X) / (WORLD_HALF_X * 2)) * w,
      ((wz + WORLD_HALF_Z) / (WORLD_HALF_Z * 2)) * h,
    ];

    // POIs first (using live randomized coordinates from hud.minimapEntities when available)
    const livePois = hud.minimapEntities.filter(
      (ent) =>
        ent.kind === 'merchant' ||
        ent.kind === 'contract' ||
        ent.kind === 'dungeon' ||
        ent.kind === 'cave_dungeon'
    );
    const poiMarkers =
      livePois.length > 0
        ? livePois.map((p) => ({ x: p.x, z: p.z, type: p.kind }))
        : INITIAL_POIS.map((p) => ({
            x: p.x,
            z: p.z,
            type: p.id === 'poi_dungeon_swamp' ? 'cave_dungeon' : p.type,
          }));

    for (const poi of poiMarkers) {
      const [px, py] = toPx(poi.x, poi.z);
      ctx.save();
      ctx.strokeStyle = '#090b10';
      ctx.lineWidth = 1.6;
      if (poi.type === 'merchant') {
        ctx.fillStyle = '#fde047';
        ctx.fillRect(px - 4.5, py - 4.5, 9, 9);
        ctx.strokeRect(px - 4.5, py - 4.5, 9, 9);
      } else if (poi.type === 'contract') {
        ctx.fillStyle = '#60a5fa';
        ctx.beginPath();
        ctx.moveTo(px, py - 5.5);
        ctx.lineTo(px + 5.5, py);
        ctx.lineTo(px, py + 5.5);
        ctx.lineTo(px - 5.5, py);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (poi.type === 'cave_dungeon') {
        // Distinct cave-arch dungeon icon for Caverna do Pântano
        ctx.fillStyle = '#84cc16';
        ctx.beginPath();
        ctx.arc(px, py + 0.5, 5.8, Math.PI, 0, false);
        ctx.lineTo(px + 5.8, py + 4.8);
        ctx.lineTo(px - 5.8, py + 4.8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#0a0f0c';
        ctx.beginPath();
        ctx.arc(px, py + 1.2, 3.0, Math.PI, 0, false);
        ctx.lineTo(px + 3.0, py + 4.8);
        ctx.lineTo(px - 3.0, py + 4.8);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = '#c084fc';
        ctx.beginPath();
        ctx.arc(px, py, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Rare (Blue) Treasure Chests in Vila da Península Sul & Epic (Purple) Chests in Deserto do Sudeste
    for (const ent of hud.minimapEntities) {
      if (ent.kind !== 'rare_chest' && ent.kind !== 'epic_chest') continue;
      const [cx, cy] = toPx(ent.x, ent.z);
      ctx.save();
      ctx.fillStyle = ent.kind === 'epic_chest' ? '#c084fc' : '#38bdf8';
      ctx.strokeStyle = ent.kind === 'epic_chest' ? '#3b0764' : '#082f49';
      ctx.lineWidth = 1.4;
      ctx.fillRect(cx - 3.6, cy - 3.6, 7.2, 7.2);
      ctx.strokeRect(cx - 3.6, cy - 3.6, 7.2, 7.2);
      ctx.restore();
    }

    // Live Boss & Heroes
    for (const ent of hud.minimapEntities) {
      if (ent.kind !== 'p1' && ent.kind !== 'p2' && ent.kind !== 'boss') continue;
      const [ex, ey] = toPx(ent.x, ent.z);
      ctx.save();
      ctx.beginPath();
      ctx.strokeStyle = '#090b10';
      ctx.lineWidth = 2;
      if (ent.kind === 'p1') {
        ctx.fillStyle = '#fbbf24';
        ctx.arc(ex, ey, 6, 0, Math.PI * 2);
      } else if (ent.kind === 'p2') {
        ctx.fillStyle = '#38bdf8';
        ctx.arc(ex, ey, 4.8, 0, Math.PI * 2);
      } else {
        ctx.fillStyle = '#ef4444';
        ctx.arc(ex, ey, 7, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Region headers cleanly above/below markers
    ctx.save();
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    for (const lbl of REGION_MAP_LABELS) {
      const [lx, ly] = toPx(lbl.x, lbl.z);
      ctx.fillStyle = 'rgba(8, 12, 18, 0.82)';
      const m = ctx.measureText(lbl.label);
      ctx.fillRect(lx - m.width / 2 - 4, ly - 8, m.width + 8, 12);
      ctx.fillStyle = lbl.color;
      ctx.fillText(lbl.label, lx, ly + 1);
    }
    ctx.restore();
  }, [atlas, hud.minimapEntities]);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-2.5 sm:p-4 bg-[#080a0e]/85 pointer-events-auto">
      <div className="w-full max-w-3xl max-h-[92vh] bg-[#121620] border border-[#d99b26]/50 rounded-lg flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#252c3f]">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-[#fbbf24]" />
            <h2 className="font-display text-sm sm:text-base font-bold text-[#f3efe6]">
              Mapa do Continente — Eteria
            </h2>
            <span className="text-[11px] text-[#9ca3af] hidden sm:inline">
              · Região Atual: {hud.currentRegionName || BIOME_INFO[hud.currentBiome].name}
            </span>
          </div>
          <button
            type="button"
            aria-label="Fechar mapa"
            onClick={onClose}
            className="p-1.5 text-[#9ca3af] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 sm:p-4 overflow-y-auto fantasy-scroll grid grid-cols-1 md:grid-cols-[auto_1fr] gap-4 items-start">
          <div className="flex justify-center">
            <canvas
              ref={canvasRef}
              width={300}
              height={486}
              className="h-[64vh] max-h-[486px] w-auto aspect-[300/486] rounded border border-[#d99b26]/45 block"
            />
          </div>

          <div className="space-y-3 text-xs">
            <div className="bg-[#0d1018] border border-[#242b3d] rounded p-3">
              <div className="font-semibold text-[#fbbf24] mb-2">Legenda</div>
              <div className="grid grid-cols-2 gap-2 text-[11px] text-[#cbd5e1]">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#fbbf24] border border-black inline-block shrink-0" />
                  Você (J1)
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#38bdf8] border border-black inline-block shrink-0" />
                  Parceiro (J2)
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 bg-[#fde047] border border-black inline-block shrink-0" />
                  Comerciante
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rotate-45 bg-[#60a5fa] border border-black inline-block shrink-0" />
                  Contrato
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#c084fc] border border-black inline-block shrink-0" />
                  Dungeon
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#ef4444] border border-black inline-block shrink-0" />
                  Boss Final
                </div>
                <div className="flex items-center gap-2 col-span-2">
                  <span className="w-3 h-3 bg-[#38bdf8] border border-[#082f49] inline-block shrink-0" />
                  <span className="text-[#7dd3fc]">Baú Raro (Vila · Azul)</span>
                </div>
                <div className="flex items-center gap-2 col-span-2">
                  <span className="w-3 h-3 bg-[#c084fc] border border-[#3b0764] inline-block shrink-0" />
                  <span className="text-[#e9d5ff]">Baú Épico (Deserto · Roxo)</span>
                </div>
              </div>
            </div>

            <div className="bg-[#0d1018] border border-[#242b3d] rounded p-3">
              <div className="font-semibold text-[#cbd5e1] mb-2">
                Pontos de Interesse ({INITIAL_POIS.length})
              </div>
              <div className="space-y-1.5 max-h-[38vh] overflow-y-auto fantasy-scroll pr-1">
                {INITIAL_POIS.map((poi) => (
                  <div
                    key={poi.id}
                    className="flex items-center justify-between gap-2 bg-[#141925] border border-[#242b3d] rounded px-2.5 py-1.5"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-[#f3efe6] truncate">{poi.name}</div>
                      <div className="text-[10px] text-[#9ca3af]">{BIOME_INFO[poi.biome].name}</div>
                    </div>
                    <span
                      className="text-[10px] font-semibold px-1.5 py-0.5 rounded shrink-0"
                      style={{
                        color:
                          poi.type === 'merchant'
                            ? '#fde047'
                            : poi.type === 'contract'
                            ? '#60a5fa'
                            : '#c084fc',
                        backgroundColor: 'rgba(15, 23, 42, 0.85)',
                      }}
                    >
                      {poi.type === 'merchant' ? 'Loja' : poi.type === 'contract' ? 'Contrato' : 'Dungeon'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
