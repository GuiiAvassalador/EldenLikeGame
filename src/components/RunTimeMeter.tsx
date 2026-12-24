import React from 'react';

interface RunTimeMeterProps {
  runTimeRemaining: number;
  runDurationTotal: number;
  timerPaused: boolean;
  bossSpawned: boolean;
}

/**
 * Dark Fantasy ornamental horizontal Run Time Meter for the top-center HUD.
 * Pure SVG + lightweight CSS animations — zero impact on Three.js FPS.
 *
 * Phases:
 * - Phase 1 (0%..49%): Golden sun glides along the rune-carved bronze channel toward center.
 * - Phase 2 (50%..99%): Sun crosses the central astrolabe medallion and enters the violet-blue arcane zone.
 * - Phase 3 (100% / bossSpawned): Sun reaches the hourglass enveloped in a pulsing violet-cyan magic surge.
 * - Dungeon Pause (timerPaused): Sun halts, shifts to a cool static frost-gold glow with a discreet pause mark.
 */
export const RunTimeMeter: React.FC<RunTimeMeterProps> = ({
  runTimeRemaining,
  runDurationTotal,
  timerPaused,
  bossSpawned,
}) => {
  const total = Math.max(1, runDurationTotal);
  const rawProgress = bossSpawned ? 1 : 1 - runTimeRemaining / total;
  const progress = Math.max(0, Math.min(1, rawProgress));

  const isPhase2 = progress >= 0.5 && progress < 0.995 && !bossSpawned;
  const isPhase3 = bossSpawned || progress >= 0.995;

  // Linear track mapping:
  // 0%   -> x = 66  (right edge of start medallion, matching Phase 1 sketch)
  // 50%  -> x = 320 (exact center of astrolabe medallion, matching Phase 2 sketch)
  // 100% -> x = 574 (touching hourglass medallion, matching Phase 3 sketch)
  const sunX = 66 + progress * 508;

  // Intensify arcane spirals smoothly once the sun enters the second half of the run
  const phase2Intensity = isPhase3
    ? 1
    : progress > 0.5
    ? 0.65 + ((progress - 0.5) / 0.5) * 0.35
    : 0.52;

  const pauseClass = timerPaused ? 'rtm-paused-anim' : '';
  const ribbonSpeedClass = isPhase2 || isPhase3 ? 'rtm-ribbon-flow-fast' : 'rtm-ribbon-flow';

  // Engraved geometric Elder-style runes for top & bottom carved bands
  const leftRunesTop = [
    'M 94 25 L 94 18 M 94 19 L 98 21 M 94 22 L 97 24',
    'M 110 25 L 110 18 L 115 21 L 115 25',
    'M 127 25 L 127 18 M 127 20 L 131 22 L 127 24',
    'M 143 25 L 143 18 M 143 19 L 148 21 M 143 22 L 148 24',
    'M 160 25 L 160 18 L 164 20 L 160 22 L 165 25',
    'M 176 25 L 180 21.5 L 176 18',
    'M 192 18 L 198 25 M 198 18 L 192 25',
    'M 210 25 L 210 18 L 215 20 L 210 22.5',
    'M 226 18 L 226 25 M 232 18 L 232 25 M 226 21 L 232 23',
    'M 244 18 L 244 25 M 241 20 L 247 23',
    'M 260 18 L 260 25',
    'M 274 20 L 278 18 L 278 22 M 274 24 L 278 25',
  ];

  const leftRunesBottom = [
    'M 96 66 L 96 59 L 100 61 L 96 63 L 100 66',
    'M 113 59 L 113 66 M 110 61 L 116 64',
    'M 129 66 L 132 59 L 135 66 M 130 63 L 134 63',
    'M 146 59 L 146 66 M 151 59 L 151 66 M 146 60 L 151 65',
    'M 163 66 L 166 59 L 169 66',
    'M 180 59 L 180 66 M 180 62 L 185 59 M 180 62 L 185 66',
    'M 197 59 L 197 66 M 194 59 L 200 59',
    'M 213 66 L 213 59 L 217 61 L 213 63 L 218 65 L 213 66',
    'M 230 66 L 230 59 L 235 66 L 235 59',
    'M 247 59 L 247 66 M 244 61 L 247 59 L 250 61',
    'M 263 59 L 263 66 M 263 60 L 268 62',
    'M 277 66 L 281 59 L 277 59',
  ];

  const rightRunesTop = [
    'M 364 18 L 364 25 M 364 21 L 369 18 M 364 21 L 369 25',
    'M 381 25 L 384 18 L 387 25',
    'M 398 18 L 404 18 M 401 18 L 401 25',
    'M 416 25 L 416 18 L 420 20 L 416 22.5 L 421 25',
    'M 433 18 L 439 25 M 439 18 L 433 25',
    'M 451 25 L 451 18 M 451 20 L 456 22 L 451 24',
    'M 468 18 L 468 25 M 473 18 L 473 25 M 468 21.5 L 473 21.5',
    'M 486 25 L 486 18 L 491 21',
    'M 503 18 L 503 25 M 500 22 L 506 20',
    'M 519 25 L 522 18 L 525 25',
    'M 537 18 L 537 25 M 534 18 L 540 18',
  ];

  const rightRunesBottom = [
    'M 365 59 L 365 66 M 365 60 L 370 62.5 L 365 65',
    'M 382 66 L 382 59 L 387 66 L 387 59',
    'M 400 59 L 400 66 M 397 62 L 403 62',
    'M 417 59 L 422 66 M 422 59 L 417 66',
    'M 435 66 L 435 59 M 435 60 L 440 62',
    'M 452 59 L 455 66 L 458 59',
    'M 470 66 L 470 59 L 475 61.5 L 470 64',
    'M 488 59 L 488 66 M 485 60 L 491 64',
    'M 504 66 L 507 59 L 510 66 M 505 63 L 509 63',
    'M 522 59 L 522 66 M 527 59 L 527 66 M 522 62 L 527 60',
    'M 538 59 L 542 62.5 L 538 66',
  ];

  return (
    <div
      data-testid="run-time-meter"
      data-run-progress={Math.round(progress * 100)}
      data-timer-paused={timerPaused ? 'true' : 'false'}
      data-run-phase={isPhase3 ? '3' : isPhase2 ? '2' : '1'}
      aria-label={
        timerPaused
          ? 'Medidor de tempo da run — pausado na dungeon'
          : isPhase3
          ? 'Tempo da run esgotado — Eclipse Final'
          : `Progresso do tempo da run: ${Math.round(progress * 100)}%`
      }
      className="relative w-[228px] sm:w-[336px] md:w-[404px] lg:w-[448px] select-none pointer-events-none"
    >
      <svg
        viewBox="0 0 640 86"
        className="w-full h-auto overflow-visible drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)]"
        role="img"
        aria-hidden="true"
      >
        <defs>
          {/* Antiqued bronze metallic outer frame */}
          <linearGradient id="rtmBronzeFrame" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c49d62" />
            <stop offset="22%" stopColor="#8a6534" />
            <stop offset="52%" stopColor="#5c401f" />
            <stop offset="82%" stopColor="#9c753d" />
            <stop offset="100%" stopColor="#3e2a13" />
          </linearGradient>

          {/* Engraved dark bronze rune strip background */}
          <linearGradient id="rtmRuneBand" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#46321b" />
            <stop offset="50%" stopColor="#2e2011" />
            <stop offset="100%" stopColor="#3d2b16" />
          </linearGradient>

          {/* Left recessed track groove */}
          <linearGradient id="rtmLeftTrack" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#140e09" />
            <stop offset="50%" stopColor="#271c12" />
            <stop offset="100%" stopColor="#120c08" />
          </linearGradient>

          {/* Right half arcane violet-blue track fill */}
          <linearGradient id="rtmArcaneTrack" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#3b1d6a" stopOpacity="0.88" />
            <stop offset="45%" stopColor="#5b21b6" stopOpacity="0.96" />
            <stop offset="82%" stopColor="#7e22ce" />
            <stop offset="100%" stopColor="#4338ca" />
          </linearGradient>

          {/* Glowing arcane energy core beam in right half */}
          <linearGradient id="rtmArcaneBeam" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#a855f7" stopOpacity="0.2" />
            <stop offset="45%" stopColor="#c084fc" stopOpacity="0.85" />
            <stop offset="85%" stopColor="#7dd3fc" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#e0f2fe" />
          </linearGradient>

          {/* Medallion gold finish */}
          <radialGradient id="rtmMedallionGold" cx="42%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#ecd090" />
            <stop offset="45%" stopColor="#b08444" />
            <stop offset="85%" stopColor="#694a22" />
            <stop offset="100%" stopColor="#3a2711" />
          </radialGradient>

          {/* Right hourglass medallion dark arcane interior */}
          <radialGradient id="rtmHourglassBg" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#4c1d95" />
            <stop offset="58%" stopColor="#1e1038" />
            <stop offset="100%" stopColor="#0d071a" />
          </radialGradient>

          {/* Moving golden sun halo */}
          <radialGradient id="rtmSunHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={timerPaused ? '#e0f2fe' : '#fff7c2'} stopOpacity="0.95" />
            <stop offset="42%" stopColor={timerPaused ? '#93c5fd' : '#fbbf24'} stopOpacity="0.58" />
            <stop offset="76%" stopColor={timerPaused ? '#64748b' : '#d97706'} stopOpacity="0.2" />
            <stop offset="100%" stopColor={timerPaused ? '#334155' : '#b45309'} stopOpacity="0" />
          </radialGradient>

          {/* Moving sun core disc */}
          <radialGradient id="rtmSunCore" cx="38%" cy="34%" r="65%">
            <stop offset="0%" stopColor={timerPaused ? '#f1f5f9' : '#fffbeb'} />
            <stop offset="45%" stopColor={timerPaused ? '#cbd5e1' : '#fde047'} />
            <stop offset="85%" stopColor={timerPaused ? '#94a3b8' : '#f59e0b'} />
            <stop offset="100%" stopColor={timerPaused ? '#475569' : '#b45309'} />
          </radialGradient>

          {/* Arcane ribbon gradients */}
          <linearGradient id="rtmRibbonViolet" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#c084fc" />
            <stop offset="50%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>

          <linearGradient id="rtmRibbonCyan" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#e879f9" />
            <stop offset="50%" stopColor="#7dd3fc" />
            <stop offset="100%" stopColor="#818cf8" />
          </linearGradient>

          {/* Soft glow filter for magic spirals & sun */}
          <filter id="rtmArcaneGlow" x="-30%" y="-60%" width="160%" height="220%">
            <feGaussianBlur stdDeviation="2.6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* === 1. BACK LAYER OF SPIRALING MAGIC RIBBONS (BEHIND BAR FRAME) === */}
        <g
          className={`rtm-arcane-pulse ${pauseClass}`}
          style={{ opacity: phase2Intensity * 0.72 }}
          filter="url(#rtmArcaneGlow)"
        >
          <path
            d="M 392 73 C 406 82, 424 78, 438 66 M 470 72 C 488 83, 506 76, 522 64 M 552 74 C 578 86, 616 74, 624 50"
            fill="none"
            stroke="#9333ea"
            strokeWidth="5.2"
            strokeLinecap="round"
            opacity="0.55"
          />
          <path
            d="M 380 12 C 396 3, 412 8, 424 18 M 456 11 C 474 2, 494 8, 508 18 M 542 12 C 568 1, 608 4, 622 24"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="4.2"
            strokeLinecap="round"
            opacity="0.52"
          />
        </g>

        {/* === 2. MAIN ORNAMENTAL BRONZE FRAME === */}
        <g>
          {/* Outer heavy bronze casing */}
          <rect
            x="16"
            y="12"
            width="608"
            height="62"
            rx="7"
            fill="url(#rtmBronzeFrame)"
            stroke="#2a1c0d"
            strokeWidth="2"
          />
          {/* Inner engraved rune plate */}
          <rect
            x="22"
            y="16"
            width="596"
            height="54"
            rx="4"
            fill="url(#rtmRuneBand)"
            stroke="#b89356"
            strokeWidth="1"
            strokeOpacity="0.55"
          />

          {/* Decorative horizontal bronze divider moldings around central track */}
          <line x1="68" y1="30" x2="572" y2="30" stroke="#c8a25f" strokeWidth="1.4" strokeOpacity="0.72" />
          <line x1="68" y1="56" x2="572" y2="56" stroke="#c8a25f" strokeWidth="1.4" strokeOpacity="0.72" />

          {/* Corner metallic rivets */}
          {[
            [24, 20],
            [24, 66],
            [616, 20],
            [616, 66],
          ].map(([rx, ry], idx) => (
            <g key={idx}>
              <circle cx={rx} cy={ry} r="3.4" fill="#2c1d0e" />
              <circle cx={rx} cy={ry} r="2.3" fill="url(#rtmMedallionGold)" />
              <circle cx={rx - 0.7} cy={ry - 0.7} r="0.75" fill="#fff1c2" opacity="0.7" />
            </g>
          ))}

          {/* Engraved Runes — Top & Bottom Left */}
          <g stroke="#1b1209" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.7">
            {leftRunesTop.map((d, i) => (
              <path key={`lt_s_${i}`} d={d} transform="translate(0.6, 0.8)" />
            ))}
            {leftRunesBottom.map((d, i) => (
              <path key={`lb_s_${i}`} d={d} transform="translate(0.6, 0.8)" />
            ))}
          </g>
          <g stroke="#cca766" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.86">
            {leftRunesTop.map((d, i) => (
              <path key={`lt_${i}`} d={d} />
            ))}
            {leftRunesBottom.map((d, i) => (
              <path key={`lb_${i}`} d={d} />
            ))}
          </g>

          {/* Engraved Runes — Top & Bottom Right (subtle violet tint near end) */}
          <g stroke="#190f1f" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.7">
            {rightRunesTop.map((d, i) => (
              <path key={`rt_s_${i}`} d={d} transform="translate(0.6, 0.8)" />
            ))}
            {rightRunesBottom.map((d, i) => (
              <path key={`rb_s_${i}`} d={d} transform="translate(0.6, 0.8)" />
            ))}
          </g>
          <g
            stroke={isPhase2 || isPhase3 ? '#d8b4fe' : '#bfa06b'}
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            opacity="0.85"
          >
            {rightRunesTop.map((d, i) => (
              <path key={`rt_${i}`} d={d} />
            ))}
            {rightRunesBottom.map((d, i) => (
              <path key={`rb_${i}`} d={d} />
            ))}
          </g>
        </g>

        {/* === 3. CENTRAL TRACK CHANNEL (LEFT RUNE GROOVE + RIGHT ARCANE ZONE) === */}
        <g>
          {/* Left half channel */}
          <rect x="66" y="32" width="254" height="22" fill="url(#rtmLeftTrack)" />
          {/* Subtle golden progress trail behind the sun on left half */}
          {progress > 0.01 && (
            <rect
              x="66"
              y="38"
              width={Math.max(0, Math.min(254, sunX - 66))}
              height="10"
              fill={timerPaused ? '#64748b' : '#d99b26'}
              opacity={timerPaused ? 0.22 : 0.28}
            />
          )}
          {/* Subtle etched directional guide arrow in left channel */}
          <path
            d="M 102 43 L 146 43 M 141 39.5 L 146.5 43 L 141 46.5"
            fill="none"
            stroke="#c8a25f"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.4"
          />

          {/* Right half arcane magic filled channel */}
          <rect
            x="320"
            y="32"
            width="254"
            height="22"
            fill="url(#rtmArcaneTrack)"
            style={{ opacity: 0.78 + phase2Intensity * 0.22 }}
          />
          {/* Pulsing inner arcane energy core */}
          <rect
            x="322"
            y="39.5"
            width="248"
            height="7"
            rx="3.5"
            fill="url(#rtmArcaneBeam)"
            className={`rtm-arcane-pulse ${pauseClass}`}
            style={{ opacity: phase2Intensity }}
          />
          {/* Glowing arcane arrow pointing into the hourglass */}
          <path
            d="M 520 43 L 560 43 M 554 38.5 L 561 43 L 554 47.5"
            fill="none"
            stroke="#e0f2fe"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.7 + phase2Intensity * 0.3}
          />
          {/* Tiny arcane motes along the right half */}
          {[
            [368, 37, 1.3],
            [396, 48, 1.1],
            [424, 39, 1.5],
            [452, 47, 1.2],
            [486, 37, 1.4],
            [514, 48, 1.2],
            [542, 38, 1.3],
          ].map(([mx, my, mr], idx) => (
            <circle
              key={`mote_${idx}`}
              cx={mx}
              cy={my}
              r={mr}
              fill={idx % 2 === 0 ? '#e0f2fe' : '#e879f9'}
              opacity={0.55 + phase2Intensity * 0.4}
            />
          ))}
        </g>

        {/* === 4. LEFT MEDALLION (START OF RUN — CARVED SUN RELIEF) === */}
        <g transform="translate(48, 43)">
          <circle r="24.5" fill="#24170b" stroke="#362412" strokeWidth="1.5" />
          <circle r="22" fill="url(#rtmMedallionGold)" stroke="#3d2912" strokeWidth="1.4" />
          <circle r="17.5" fill="#4f371a" stroke="#d8b570" strokeWidth="1" />
          {/* 12 carved sun relief rays */}
          {Array.from({ length: 12 }).map((_, i) => (
            <polygon
              key={`sr_${i}`}
              points="0,-16.2 2.4,-9.4 -2.4,-9.4"
              fill={i % 2 === 0 ? '#ebd093' : '#b78b47'}
              transform={`rotate(${i * 30})`}
            />
          ))}
          <circle r="8.2" fill="url(#rtmMedallionGold)" stroke="#4c3315" strokeWidth="1" />
          <circle r="5.2" fill="#f3dca4" opacity="0.65" />
        </g>

        {/* === 5. CENTER MEDALLION (MIDPOINT 50% — ORNATE GOLDEN ASTROLABE / COMPASS) === */}
        <g transform="translate(320, 43)">
          {/* Cardinal diamond finials breaking above & below bar */}
          <polygon points="0,-35 6,-26 0,-20 -6,-26" fill="url(#rtmMedallionGold)" stroke="#2d1e0e" strokeWidth="1.2" />
          <polygon points="0,35 6,26 0,20 -6,26" fill="url(#rtmMedallionGold)" stroke="#2d1e0e" strokeWidth="1.2" />
          <polygon points="-34,0 -25,-6 -19,0 -25,6" fill="url(#rtmMedallionGold)" stroke="#2d1e0e" strokeWidth="1.2" />
          <polygon points="34,0 25,-6 19,0 25,6" fill="url(#rtmMedallionGold)" stroke="#2d1e0e" strokeWidth="1.2" />

          {/* Concentric astrolabe rings */}
          <circle r="27" fill="#23160a" stroke="#c8a25f" strokeWidth="1.4" />
          <circle r="24" fill="url(#rtmMedallionGold)" stroke="#3b2610" strokeWidth="1.4" />
          <circle r="19" fill="#3a2713" stroke="#e4c27d" strokeWidth="1.1" />
          <circle r="14.5" fill="none" stroke="#c8a25f" strokeWidth="0.9" strokeDasharray="3 2.5" />

          {/* Astrolabe compass star */}
          <polygon
            points="0,-16 3.6,-3.6 16,0 3.6,3.6 0,16 -3.6,3.6 -16,0 -3.6,-3.6"
            fill="url(#rtmMedallionGold)"
            stroke="#3a2510"
            strokeWidth="0.9"
          />
          <circle r="5.4" fill="#ecd090" stroke="#4a3114" strokeWidth="1.1" />
          <circle r="2.2" fill="#fff3c4" />
        </g>

        {/* === 6. RIGHT MEDALLION (END OF RUN 100% — ARCANE HOURGLASS) === */}
        <g transform="translate(592, 43)">
          {/* Outer arcane halo around right medallion */}
          <circle
            r="29"
            fill="#9333ea"
            opacity={0.22 + phase2Intensity * 0.28}
            className={`rtm-arcane-pulse ${pauseClass}`}
            filter="url(#rtmArcaneGlow)"
          />
          <circle r="24.5" fill="#180c2e" stroke="#a855f7" strokeWidth="1.6" />
          <circle r="21.8" fill="url(#rtmMedallionGold)" stroke="#2e1848" strokeWidth="1.2" />
          <circle r="18.2" fill="url(#rtmHourglassBg)" stroke="#c084fc" strokeWidth="1.1" />

          {/* Tiny flanking arcane sparkles */}
          <polygon points="-11,0 -9,-2.2 -7,0 -9,2.2" fill="#7dd3fc" opacity="0.9" />
          <polygon points="11,0 9,-2.2 7,0 9,2.2" fill="#e879f9" opacity="0.9" />

          {/* Ornate Hourglass */}
          <rect x="-7.5" y="-12.5" width="15" height="2.4" rx="1" fill="#e8c87e" stroke="#3a2510" strokeWidth="0.6" />
          <rect x="-7.5" y="10.1" width="15" height="2.4" rx="1" fill="#e8c87e" stroke="#3a2510" strokeWidth="0.6" />
          {/* Hourglass glass bulbs */}
          <path
            d="M -6 -10 L 6 -10 C 6 -4, 2 -1.5, 0.8 0 C 2 1.5, 6 4, 6 10 L -6 10 C -6 4, -2 1.5, -0.8 0 C -2 -1.5, -6 -4, -6 -10 Z"
            fill="rgba(167, 139, 250, 0.24)"
            stroke="#e2d4f8"
            strokeWidth="1.1"
          />
          {/* Glowing sand in bulbs (drains from top to bottom as run progresses) */}
          <path
            d={`M ${-4.2 * (1 - progress * 0.72)} ${-9 + progress * 4.5} L ${4.2 * (1 - progress * 0.72)} ${
              -9 + progress * 4.5
            } L 0 -1 Z`}
            fill="#c084fc"
            opacity="0.9"
          />
          <path
            d={`M -4.8 9.2 L 4.8 9.2 L ${2.5 * (0.35 + progress * 0.65)} ${8.4 - progress * 5.2} L ${
              -2.5 * (0.35 + progress * 0.65)
            } ${8.4 - progress * 5.2} Z`}
            fill="#7dd3fc"
            opacity="0.95"
          />
          <line x1="0" y1="-1" x2="0" y2="7.5" stroke="#f5d0fe" strokeWidth="1" opacity="0.85" />
        </g>

        {/* === 7. FOREGROUND ENVELOPING ARCANE MAGIC SPIRALS (WRAPPING OVER RIGHT HALF) === */}
        <g
          filter="url(#rtmArcaneGlow)"
          style={{ opacity: phase2Intensity }}
          className={`rtm-arcane-pulse ${pauseClass}`}
        >
          {/* Helical ribbon 1 (near center-right) */}
          <path
            d="M 384 10 C 402 20, 412 62, 434 76"
            fill="none"
            stroke="url(#rtmRibbonViolet)"
            strokeWidth="5.4"
            strokeLinecap="round"
            opacity="0.72"
          />
          <path
            d="M 384 10 C 402 20, 412 62, 434 76"
            fill="none"
            stroke="#e0f2fe"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeDasharray="16 14"
            className={`${ribbonSpeedClass} ${pauseClass}`}
          />

          {/* Helical ribbon 2 (mid right) */}
          <path
            d="M 454 8 C 476 22, 486 64, 514 78"
            fill="none"
            stroke="url(#rtmRibbonCyan)"
            strokeWidth="5.8"
            strokeLinecap="round"
            opacity="0.78"
          />
          <path
            d="M 454 8 C 476 22, 486 64, 514 78"
            fill="none"
            stroke="#f5d0fe"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeDasharray="18 12"
            className={`${ribbonSpeedClass} ${pauseClass}`}
          />

          {/* Helical ribbon 3 (sweeping around hourglass medallion) */}
          <path
            d="M 526 10 C 546 18, 558 52, 574 68 C 594 84, 624 72, 628 46 C 632 22, 610 4, 582 10"
            fill="none"
            stroke="url(#rtmRibbonViolet)"
            strokeWidth="5.2"
            strokeLinecap="round"
            opacity="0.82"
          />
          <path
            d="M 526 10 C 546 18, 558 52, 574 68 C 594 84, 624 72, 628 46 C 632 22, 610 4, 582 10"
            fill="none"
            stroke="#bae6fd"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeDasharray="20 14"
            className={`${ribbonSpeedClass} ${pauseClass}`}
          />
        </g>

        {/* === 8. MOVING GOLDEN SUN MARKER (0% -> 100%) === */}
        <g
          transform={`translate(${sunX}, 43)`}
          style={{ transition: 'transform 160ms linear' }}
        >
          {/* Phase 3 (100%): Purple-blue magic surge enveloping the sun at the hourglass */}
          {isPhase3 && (
            <g className={`rtm-final-surge ${pauseClass}`} filter="url(#rtmArcaneGlow)">
              <circle r="24" fill="none" stroke="#c084fc" strokeWidth="3.2" opacity="0.88" />
              <circle r="19" fill="none" stroke="#38bdf8" strokeWidth="2.2" opacity="0.92" />
            </g>
          )}

          {/* Soft luminous solar halo */}
          <circle
            r="23"
            fill="url(#rtmSunHalo)"
            className={timerPaused ? '' : 'rtm-sun-breathe'}
          />

          {/* Sunburst rays around the moving sun */}
          <g opacity={timerPaused ? 0.55 : 0.92}>
            {Array.from({ length: 12 }).map((_, i) => (
              <polygon
                key={`ms_${i}`}
                points="0,-16.8 2.1,-11.2 -2.1,-11.2"
                fill={timerPaused ? '#cbd5e1' : i % 2 === 0 ? '#fef08a' : '#f59e0b'}
                transform={`rotate(${i * 30})`}
              />
            ))}
          </g>

          {/* Main glowing sun disc */}
          <circle
            r="11.5"
            fill="url(#rtmSunCore)"
            stroke={timerPaused ? '#64748b' : '#b45309'}
            strokeWidth="1.4"
          />
          <circle
            r="8.2"
            fill="none"
            stroke={timerPaused ? '#f1f5f9' : '#fffbeb'}
            strokeWidth="0.9"
            opacity="0.75"
          />

          {/* Discreet Dungeon Pause indicator right on the frozen sun */}
          {timerPaused && (
            <g>
              <rect x="-3.6" y="-4.5" width="2.4" height="9" rx="0.8" fill="#1e293b" opacity="0.9" />
              <rect x="1.2" y="-4.5" width="2.4" height="9" rx="0.8" fill="#1e293b" opacity="0.9" />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
};
