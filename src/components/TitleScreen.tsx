import React, { useState } from 'react';
import { HERO_CLASSES, WEAPONS_CATALOG } from '../game/data';
import { HeroClassId } from '../game/types';
import { Shield, Sparkles, Swords, Flame, Zap, Crosshair, ChevronDown, ChevronUp } from 'lucide-react';

interface TitleScreenProps {
  p1Class: HeroClassId;
  p2Class: HeroClassId;
  runMinutes: number;
  onSelectP1: (id: HeroClassId) => void;
  onSelectP2: (id: HeroClassId) => void;
  onSelectMinutes: (m: number) => void;
  onStart: () => void;
  onStartTestArea: () => void;
}

const PRIMARY_CLASSES: HeroClassId[] = ['warrior', 'mage', 'ninja'];
const ALL_CLASSES: HeroClassId[] = ['warrior', 'mage', 'ninja', 'paladin', 'pyromancer'];
const TIMER_OPTIONS = [1, 2, 5, 10, 35];

function ClassIcon({ id, className = 'w-4 h-4' }: { id: HeroClassId; className?: string }) {
  switch (id) {
    case 'warrior':
      return <Swords className={className} />;
    case 'mage':
      return <Sparkles className={className} />;
    case 'ninja':
      return <Zap className={className} />;
    case 'paladin':
      return <Shield className={className} />;
    case 'pyromancer':
      return <Flame className={className} />;
  }
}

/**
 * Lightweight 2D Dark Fantasy Main Menu.
 * Renders ZERO 3D scenes, WebGL contexts, or requestAnimationFrame loops
 * so CPU/GPU usage remains minimal until START or ÁREA DE TESTES is clicked.
 */
export const TitleScreen: React.FC<TitleScreenProps> = ({
  p1Class,
  p2Class,
  runMinutes,
  onSelectP1,
  onSelectP2,
  onSelectMinutes,
  onStart,
  onStartTestArea,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const p1Def = HERO_CLASSES[p1Class];
  const p1StarterWeapon = WEAPONS_CATALOG.find((w) => w.id === p1Def.starterWeaponId);

  return (
    <div
      className="fixed inset-0 z-20 flex flex-col items-center justify-between px-4 py-5 sm:py-8 pointer-events-auto overflow-y-auto select-none"
      style={{
        background:
          'radial-gradient(ellipse at 50% 24%, rgba(44, 34, 21, 0.34) 0%, rgba(16, 18, 25, 0.92) 52%, rgba(7, 8, 12, 1) 100%)',
      }}
    >
      {/* Subtle 2D ornamental inner border frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-3 sm:inset-5 border border-[#d99b26]/22"
      >
        <div className="absolute -top-1.5 -left-1.5 w-3 h-3 rotate-45 bg-[#0c0e14] border border-[#d99b26]/65" />
        <div className="absolute -top-1.5 -right-1.5 w-3 h-3 rotate-45 bg-[#0c0e14] border border-[#d99b26]/65" />
        <div className="absolute -bottom-1.5 -left-1.5 w-3 h-3 rotate-45 bg-[#0c0e14] border border-[#d99b26]/65" />
        <div className="absolute -bottom-1.5 -right-1.5 w-3 h-3 rotate-45 bg-[#0c0e14] border border-[#d99b26]/65" />
      </div>

      {/* Top Emblem & Serif Display Title */}
      <header className="relative z-10 flex flex-col items-center text-center mt-2 sm:mt-4">
        <svg
          viewBox="0 0 56 56"
          className="w-11 h-11 sm:w-14 sm:h-14 mb-2.5 drop-shadow-[0_0_16px_rgba(217,155,38,0.28)]"
          aria-hidden="true"
        >
          <polygon
            points="28,2 50,15 50,41 28,54 6,41 6,15"
            fill="#11141c"
            stroke="#d99b26"
            strokeWidth="1.6"
          />
          <polygon
            points="28,7 45,17 45,39 28,49 11,39 11,17"
            fill="none"
            stroke="#d99b26"
            strokeOpacity="0.35"
            strokeWidth="1"
          />
          <polygon points="28,11 34,28 28,45 22,28" fill="#d99b26" />
          <circle cx="28" cy="28" r="4" fill="#0b0d12" stroke="#fde047" strokeWidth="1.5" />
        </svg>

        <h1
          className="font-display text-2xl sm:text-4xl md:text-5xl font-bold tracking-[0.08em] text-[#f3efe6] leading-tight"
          style={{ textShadow: '0 3px 16px rgba(0,0,0,0.9)' }}
        >
          ETERIA: REINOS DE CINZA
        </h1>

        <div className="flex items-center gap-3 mt-2">
          <span className="h-px w-10 sm:w-16 bg-gradient-to-r from-transparent to-[#d99b26]/70" />
          <span className="w-2 h-2 rotate-45 bg-[#d99b26]" />
          <span className="h-px w-10 sm:w-16 bg-gradient-to-l from-transparent to-[#d99b26]/70" />
        </div>
      </header>

      {/* Center Block: Quick Class Selector + Vertical START / ÁREA DE TESTES Stack */}
      <div className="relative z-10 w-full max-w-md my-auto py-4 flex flex-col items-center gap-4">
        {/* Quick Class Selection Panel */}
        <section className="w-full bg-[#10131b]/95 border border-[#d99b26]/35 px-4 py-3.5 shadow-[0_12px_36px_rgba(0,0,0,0.6)]">
          <div className="flex items-center justify-between mb-2.5">
            <span className="font-display text-xs uppercase tracking-[0.16em] text-[#d99b26]">
              Escolha sua Classe
            </span>
            <span className="text-xs text-[#c7c0b3]">
              {p1Def.name} · {p1Def.role}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {PRIMARY_CLASSES.map((id) => {
              const c = HERO_CLASSES[id];
              const active = p1Class === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectP1(id)}
                  className={`relative flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1c2130] border-[#e8b948] text-[#fef3c7] shadow-[inset_0_0_16px_rgba(217,155,38,0.16)]'
                      : 'bg-[#0b0d13] border-[#293042] text-[#a5abb8] hover:border-[#d99b26]/55 hover:text-[#e5e0d5]'
                  }`}
                >
                  {active && (
                    <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 bg-[#e8b948]" />
                  )}
                  <span style={{ color: c.accentColor }}>
                    <ClassIcon id={id} className="w-5 h-5" />
                  </span>
                  <span className="font-display text-xs font-semibold tracking-wide">
                    {c.name}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-2.5 pt-2 border-t border-[#d99b26]/18 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#b9b2a4]">
            <span className="truncate">
              Arma Inicial: <strong className="text-[#ebe4d5] font-medium">{p1StarterWeapon?.name ?? 'Padrão'}</strong>
            </span>
            <div className="flex items-center gap-2.5 font-mono-num text-[11px]">
              <span>HP {p1Def.maxHpBase}</span>
              <span>MP {p1Def.maxMpBase}</span>
              <span>ATQ {p1Def.attackBase}</span>
            </div>
          </div>

          {/* Optional Compact Accordion for Expedition Options (Partner J2, Extra Classes, Run Timer) */}
          <div className="mt-2 pt-2 border-t border-[#ffffff]/8">
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className="w-full flex items-center justify-between text-[11px] text-[#9ca3af] hover:text-[#e8b948] transition-colors cursor-pointer"
            >
              <span>
                Opções da Expedição · Aliado: {HERO_CLASSES[p2Class].name} · {runMinutes}m
              </span>
              {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {showAdvanced && (
              <div className="mt-2.5 space-y-2.5 pt-2 border-t border-[#d99b26]/15">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-[#9ca3af] mb-1">
                    Todas as Classes (J1)
                  </div>
                  <div className="grid grid-cols-5 gap-1">
                    {ALL_CLASSES.map((id) => (
                      <button
                        key={`p1_${id}`}
                        type="button"
                        onClick={() => onSelectP1(id)}
                        className={`py-1 px-1 text-[10px] border transition-colors cursor-pointer truncate ${
                          p1Class === id
                            ? 'bg-[#222838] border-[#e8b948] text-[#fef3c7]'
                            : 'bg-[#0b0d13] border-[#262d3d] text-[#9ca3af] hover:border-[#4b5563]'
                        }`}
                      >
                        {HERO_CLASSES[id].name}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[10px] uppercase tracking-wider text-[#9ca3af] mb-1">
                    Classe do Parceiro IA (J2)
                  </div>
                  <div className="grid grid-cols-5 gap-1">
                    {ALL_CLASSES.map((id) => (
                      <button
                        key={`p2_${id}`}
                        type="button"
                        onClick={() => onSelectP2(id)}
                        className={`py-1 px-1 text-[10px] border transition-colors cursor-pointer truncate ${
                          p2Class === id
                            ? 'bg-[#172536] border-[#38bdf8] text-[#e0f2fe]'
                            : 'bg-[#0b0d13] border-[#262d3d] text-[#9ca3af] hover:border-[#4b5563]'
                        }`}
                      >
                        {HERO_CLASSES[id].name}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] uppercase tracking-wider text-[#9ca3af]">
                    Duração da Run
                  </span>
                  <div className="flex items-center gap-1">
                    {TIMER_OPTIONS.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => onSelectMinutes(m)}
                        className={`px-2 py-0.5 text-[11px] font-mono-num border transition-colors cursor-pointer ${
                          runMinutes === m
                            ? 'bg-[#d99b26] border-[#f5c24f] text-[#0b0d12] font-bold'
                            : 'bg-[#0b0d13] border-[#262d3d] text-[#d1cbc0] hover:border-[#d99b26]/50'
                        }`}
                      >
                        {m}m
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Primary Vertical Button Stack: START followed directly by ÁREA DE TESTES */}
        <div className="w-full flex flex-col gap-2.5">
          <button
            type="button"
            data-start="true"
            onClick={onStart}
            className="group relative w-full py-3.5 px-6 bg-gradient-to-b from-[#e4ae3f] to-[#c08319] hover:from-[#f2bf52] hover:to-[#d39222] text-[#0b0d12] border border-[#fde68a]/80 font-display font-bold text-lg tracking-[0.18em] shadow-[0_6px_26px_rgba(217,155,38,0.28)] transition-all active:scale-[0.99] cursor-pointer flex items-center justify-center gap-3"
          >
            <span className="w-2 h-2 rotate-45 bg-[#0b0d12]/75" />
            <span>START</span>
            <span className="w-2 h-2 rotate-45 bg-[#0b0d12]/75" />
          </button>

          <button
            type="button"
            data-test-area="true"
            onClick={onStartTestArea}
            className="group relative w-full py-3 px-6 bg-[#11151f]/95 hover:bg-[#192030] text-[#ede6d6] hover:text-[#fde68a] border border-[#d99b26]/55 hover:border-[#e8b948] font-display font-semibold text-sm sm:text-base tracking-[0.16em] shadow-[0_4px_18px_rgba(0,0,0,0.5)] transition-all active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2.5"
          >
            <Crosshair className="w-4 h-4 text-[#d99b26] group-hover:text-[#fde68a] transition-colors" />
            <span>ÁREA DE TESTES</span>
          </button>
        </div>
      </div>

      {/* Discreet Footer Control Hint */}
      <footer className="relative z-10 text-center text-[11px] text-[#8d94a3] pb-1">
        WASD Mover · Clique / Espaço Atacar · Q Habilidade da Arma · Shift Rolamento · I Inventário
      </footer>
    </div>
  );
};
