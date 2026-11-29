import { AnimatePresence, motion } from 'motion/react';
import { Check, Clock, X } from 'lucide-react';
import { CompanionCharacter } from './CompanionCharacter';
import {
  CompanionId,
  CompanionMood,
  CompanionScale,
  DockCorner,
  ReminderCategory,
  WalkPhase,
} from '../types/companion';

interface FloatingCompanionProps {
  visible: boolean;
  companionId: CompanionId;
  companionName: string;
  mood: CompanionMood;
  walkPhase: WalkPhase;
  message: string;
  category: ReminderCategory;
  dockCorner: DockCorner;
  scale: CompanionScale;
  onMarkDone: () => void;
  onSnooze: () => void;
  onClose: () => void;
  onNudgeClick: () => void;
}

export function FloatingCompanion({
  visible,
  companionId,
  companionName,
  mood,
  walkPhase,
  message,
  category,
  dockCorner,
  scale,
  onMarkDone,
  onSnooze,
  onClose,
  onNudgeClick,
}: FloatingCompanionProps) {
  const isLeftDock = dockCorner === 'bottom-left';
  const edgeSign = isLeftDock ? -1 : 1;

  const positionClass =
    dockCorner === 'bottom-left'
      ? 'bottom-5 left-5 items-start'
      : dockCorner === 'top-right'
        ? 'top-20 right-5 items-end'
        : 'bottom-5 right-5 items-end';

  const characterSizeClass =
    scale === 'compact'
      ? 'w-28 h-40'
      : scale === 'large'
        ? 'w-44 h-60'
        : 'w-36 h-48';

  const showBubble = walkPhase === 'asking';
  const shouldShowOverlay = visible && walkPhase !== 'resting';

  const travelAnimate =
    walkPhase === 'walking-in'
      ? { x: [210 * edgeSign, 140 * edgeSign, 70 * edgeSign, 0], opacity: [0, 1, 1, 1], scaleX: isLeftDock ? -1 : 1 }
      : walkPhase === 'walking-back'
        ? { x: [0, 70 * edgeSign, 140 * edgeSign, 210 * edgeSign], opacity: [1, 1, 1, 0], scaleX: isLeftDock ? 1 : -1 }
        : { x: 0, opacity: 1, scaleX: 1 };

  const travelTransition =
    walkPhase === 'walking-in' || walkPhase === 'walking-back'
      ? { duration: 1.35, ease: 'easeInOut' as const, times: [0, 0.33, 0.66, 1] }
      : { duration: 0.25, ease: [0.16, 1, 0.3, 1] as const };

  return (
    <AnimatePresence>
      {shouldShowOverlay && (
        <motion.aside
          aria-label="Floating desktop companion preview"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className={`fixed z-40 flex flex-col gap-1.5 max-w-[290px] ${positionClass}`}
        >
          {/* Floating Speech Bubble (only visible once 3 steps finish) */}
          <AnimatePresence>
            {showBubble && (
              <motion.div
                key={`float-bubble-${message}`}
                initial={{ opacity: 0, y: 8, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.95 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="relative w-full"
              >
                <div className="w-full rounded-2xl ios-bubble p-3.5 text-[#0F172A]">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13px] font-semibold leading-snug">{message}</p>
                    <button
                      type="button"
                      aria-label="Hide floating companion"
                      onClick={onClose}
                      className="rounded-lg p-1 text-[#64748B] hover:bg-[#0F172A]/6 hover:text-[#0F172A] transition-colors cursor-pointer shrink-0"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="mt-2.5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={onMarkDone}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#0066E6] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#0055C4] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Check className="w-3 h-3" aria-hidden="true" />
                      Done
                    </button>
                    <button
                      type="button"
                      onClick={onSnooze}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#0F172A]/6 px-2.5 py-1.5 text-[11px] font-semibold text-[#1E293B] hover:bg-[#0F172A]/10 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Clock className="w-3 h-3" aria-hidden="true" />
                      +5m
                    </button>
                  </div>
                </div>
                <svg
                  width="18"
                  height="10"
                  viewBox="0 0 18 10"
                  fill="none"
                  className="mx-auto -mt-[1px] block"
                  aria-hidden="true"
                >
                  <path d="M0 0 H18 L9 10 Z" fill="rgba(255,255,255,0.86)" />
                </svg>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Frameless Transparent Companion walking 3 steps in and back */}
          <motion.div
            key={`float-travel-${walkPhase}-${dockCorner}`}
            animate={travelAnimate}
            transition={travelTransition}
          >
            <button
              type="button"
              onClick={onNudgeClick}
              title={`Click ${companionName} to walk 3 steps and ask`}
              className="bg-transparent p-0 border-0 transition-transform hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#007AFF] rounded-2xl cursor-pointer"
            >
              <CompanionCharacter
                companionId={companionId}
                mood={mood}
                walkPhase={walkPhase}
                category={category}
                className={characterSizeClass}
              />
            </button>
          </motion.div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
