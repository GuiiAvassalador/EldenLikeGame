import React from 'react';

interface LoadingScreenProps {
  progress: number;
  stage: string;
  fadingOut: boolean;
}

/**
 * Dark Fantasy Loading Screen shown exclusively after clicking START
 * while the 3D continent, dungeons, and entities initialize asynchronously.
 */
export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  progress,
  stage,
  fadingOut,
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));

  return (
    <div
      data-testid="loading-screen"
      className={`fixed inset-0 z-40 flex flex-col items-center justify-center px-6 select-none transition-opacity duration-500 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100 pointer-events-auto'
      }`}
      style={{
        background:
          'radial-gradient(ellipse at 50% 42%, rgba(36, 28, 18, 0.36) 0%, rgba(12, 14, 20, 0.97) 58%, rgba(7, 8, 12, 1) 100%)',
      }}
    >
      {/* Subtle ornamental frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-4 sm:inset-6 border border-[#d99b26]/20"
      >
        <div className="absolute -top-1.5 -left-1.5 w-3 h-3 rotate-45 bg-[#0b0d12] border border-[#d99b26]/60" />
        <div className="absolute -top-1.5 -right-1.5 w-3 h-3 rotate-45 bg-[#0b0d12] border border-[#d99b26]/60" />
        <div className="absolute -bottom-1.5 -left-1.5 w-3 h-3 rotate-45 bg-[#0b0d12] border border-[#d99b26]/60" />
        <div className="absolute -bottom-1.5 -right-1.5 w-3 h-3 rotate-45 bg-[#0b0d12] border border-[#d99b26]/60" />
      </div>

      <div className="w-full max-w-md flex flex-col items-center text-center">
        <svg
          viewBox="0 0 48 48"
          className="w-11 h-11 mb-3 drop-shadow-[0_0_14px_rgba(217,155,38,0.28)]"
          aria-hidden="true"
        >
          <polygon
            points="24,2 44,14 44,34 24,46 4,34 4,14"
            fill="#12151e"
            stroke="#d99b26"
            strokeWidth="1.6"
          />
          <polygon points="24,9 29,24 24,39 19,24" fill="#d99b26" />
          <circle cx="24" cy="24" r="3.5" fill="#0b0d12" stroke="#fde047" strokeWidth="1.4" />
        </svg>

        <h2 className="font-display text-xl sm:text-2xl font-bold tracking-[0.12em] text-[#f3efe6]">
          ETERIA: REINOS DE CINZA
        </h2>

        <p className="text-xs sm:text-sm text-[#c7c0b3] mt-3 mb-4 min-h-[20px]">
          {stage}
        </p>

        {/* Horizontal Golden Progress Bar with Diamond End-Caps */}
        <div className="relative w-full flex items-center gap-2">
          <span className="w-2.5 h-2.5 rotate-45 border border-[#d99b26]/80 bg-[#171a24] shrink-0" />
          <div className="relative flex-1 h-3 bg-[#0c0e14] border border-[#d99b26]/55 p-[2px] shadow-[inset_0_2px_6px_rgba(0,0,0,0.85)]">
            <div
              className="h-full transition-[width] duration-200 ease-out"
              style={{
                width: `${clamped}%`,
                background:
                  'linear-gradient(90deg, #9a6714 0%, #d99b26 52%, #f7d26a 100%)',
                boxShadow: '0 0 12px rgba(217, 155, 38, 0.5)',
              }}
            />
          </div>
          <span className="w-2.5 h-2.5 rotate-45 border border-[#d99b26]/80 bg-[#171a24] shrink-0" />
        </div>

        <div className="mt-2.5 font-mono-num text-xs font-semibold tracking-widest text-[#e8b948]">
          {clamped}%
        </div>
      </div>
    </div>
  );
};
