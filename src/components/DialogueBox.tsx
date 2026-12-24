import React, { useEffect, useMemo, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import type { NpcDialogueState } from '../game/types';

interface DialogueBoxProps {
  dialogue: NpcDialogueState;
  onAdvance: () => void;
}

interface TextSegment {
  text: string;
  isNarration: boolean;
}

/**
 * Splits a dialogue line into normal speech and *italicized narration/action* segments.
 */
function parseDialogueSegments(raw: string): { segments: TextSegment[]; isPureNarration: boolean } {
  const trimmed = raw.trim();
  const isPureNarration =
    trimmed.startsWith('*') && trimmed.endsWith('*') && trimmed.indexOf('*', 1) === trimmed.length - 1;

  if (isPureNarration) {
    return {
      isPureNarration: true,
      segments: [{ text: trimmed.slice(1, -1), isNarration: true }],
    };
  }

  const parts = raw.split(/(\*[^*]+\*)/g).filter((p) => p.length > 0);
  const segments: TextSegment[] = parts.map((part) => {
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return { text: part.slice(1, -1), isNarration: true };
    }
    return { text: part, isNarration: false };
  });

  return { isPureNarration: false, segments };
}

export const DialogueBox: React.FC<DialogueBoxProps> = ({ dialogue, onAdvance }) => {
  const currentLine = dialogue.lines[dialogue.currentIndex] ?? '';
  const totalLines = dialogue.lines.length;
  const isLastLine = dialogue.currentIndex >= totalLines - 1;

  const { segments, isPureNarration } = useMemo(
    () => parseDialogueSegments(currentLine),
    [currentLine]
  );

  const fullVisibleLength = useMemo(
    () => segments.reduce((sum, seg) => sum + seg.text.length, 0),
    [segments]
  );

  const [revealedCount, setRevealedCount] = useState(0);

  // Reset and run crisp fast typewriter whenever the dialogue line changes
  useEffect(() => {
    setRevealedCount(0);
    if (fullVisibleLength <= 0) return;

    const timer = window.setInterval(() => {
      setRevealedCount((prev) => {
        const next = prev + 2;
        if (next >= fullVisibleLength) {
          window.clearInterval(timer);
          return fullVisibleLength;
        }
        return next;
      });
    }, 18);

    return () => window.clearInterval(timer);
  }, [dialogue.currentIndex, fullVisibleLength]);

  const isTyping = revealedCount < fullVisibleLength;

  const handleInteraction = () => {
    if (isTyping) {
      setRevealedCount(fullVisibleLength);
    } else {
      onAdvance();
    }
  };

  // Keyboard 'Z' advances (completes typing first if still revealing, then goes to next line)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyZ') {
        if (e.repeat) return;
        e.preventDefault();
        e.stopPropagation();
        if (revealedCount < fullVisibleLength) {
          setRevealedCount(fullVisibleLength);
        } else {
          onAdvance();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [revealedCount, fullVisibleLength, onAdvance]);

  // Slice segments according to revealedCount
  let remaining = revealedCount;
  const renderedSegments = segments.map((seg, idx) => {
    if (remaining <= 0) return null;
    const slice = seg.text.slice(0, remaining);
    remaining -= slice.length;
    return (
      <span
        key={idx}
        className={
          seg.isNarration
            ? 'italic text-[#c9b492]'
            : 'text-[#f3efe6]'
        }
      >
        {slice}
      </span>
    );
  });

  return (
    <div
      className="fixed inset-0 z-30 flex items-end justify-center px-3 pb-4 sm:pb-6 pointer-events-auto select-none"
      onClick={handleInteraction}
      role="dialog"
      aria-modal="true"
      aria-label={`Diálogo com ${dialogue.npcName}`}
    >
      {/* Subtle dark bottom gradient scrim so dialogue stays crisp over bright Blossom Plains */}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 h-56"
        style={{
          background:
            'linear-gradient(to top, rgba(7, 9, 14, 0.86) 0%, rgba(7, 9, 14, 0.42) 55%, rgba(7, 9, 14, 0) 100%)',
        }}
      />

      <div
        className="relative w-full max-w-[760px] rounded-md bg-[#0b0e16]/96 border-2 border-[#b47b2c]/80 shadow-[0_14px_44px_rgba(0,0,0,0.88)] px-5 py-4 sm:px-6 sm:py-5 cursor-pointer"
        onClick={(e) => {
          e.stopPropagation();
          handleInteraction();
        }}
      >
        {/* Subtle inner bronze hairline frame */}
        <div className="pointer-events-none absolute inset-1 rounded-[3px] border border-[#d99b26]/22" />

        {/* Header: Speaker Name & Line Progress */}
        <div className="relative flex items-center justify-between gap-4 pb-2.5 mb-3 border-b border-[#d99b26]/25">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="h-2 w-2 rotate-45 bg-[#d99b26] shrink-0" aria-hidden="true" />
            <h2 className="font-display text-sm sm:text-base font-bold tracking-wider text-[#f6c467] truncate">
              {dialogue.npcName}
            </h2>
          </div>
          <span className="font-mono-num text-[11px] text-[#9b8f7e] shrink-0">
            {dialogue.currentIndex + 1} / {totalLines}
          </span>
        </div>

        {/* Dialogue Text Body */}
        <div
          className={`relative min-h-[78px] sm:min-h-[86px] text-sm sm:text-[15px] leading-relaxed tracking-[0.01em] ${
            isPureNarration ? 'italic text-[#c9b492]' : 'text-[#f3efe6]'
          }`}
        >
          {renderedSegments}
        </div>

        {/* Footer Continue Prompt */}
        <div className="relative mt-3 pt-2 border-t border-[#d99b26]/15 flex items-center justify-end gap-2 text-[11px] sm:text-xs text-[#cbb893]">
          <span>
            {isTyping
              ? 'Toque / Pressione Z para completar'
              : isLastLine
              ? 'Toque / Pressione Z para encerrar'
              : 'Toque / Pressione Z para continuar'}
          </span>
          <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded-sm bg-[#1a1f2d] border border-[#d99b26]/55 font-mono-num text-[10px] font-bold text-[#fbbf24]">
            Z
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-[#fbbf24]" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
};
