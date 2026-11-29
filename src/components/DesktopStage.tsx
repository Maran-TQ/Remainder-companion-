import { FormEvent, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Clock,
  Droplets,
  Eye,
  Pencil,
  Pin,
  RotateCcw,
  Sparkles,
  StretchHorizontal,
  UserCheck,
  Wind,
  X,
} from 'lucide-react';
import { CompanionCharacter } from './CompanionCharacter';
import { CompanionId, CompanionMood, ReminderCategory, WalkPhase } from '../types/companion';

interface DesktopStageProps {
  companionId: CompanionId;
  companionName: string;
  defaultCompanionName: string;
  mood: CompanionMood;
  walkPhase: WalkPhase;
  message: string;
  category: ReminderCategory;
  isPinned: boolean;
  secondsUntilNext: number;
  nextReminderTitle: string;
  isTimerRunning: boolean;
  onTriggerNudge: () => void;
  onMarkDone: () => void;
  onSnooze: () => void;
  onTogglePin: () => void;
  onRenameCompanion: (nextName: string) => void;
}

function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function CategoryGlyph({ category }: { category: ReminderCategory }) {
  switch (category) {
    case 'water':
      return <Droplets className="w-4 h-4 text-[#007AFF] shrink-0" aria-hidden="true" />;
    case 'eyes':
      return <Eye className="w-4 h-4 text-[#007AFF] shrink-0" aria-hidden="true" />;
    case 'posture':
      return <UserCheck className="w-4 h-4 text-[#007AFF] shrink-0" aria-hidden="true" />;
    case 'stretch':
      return <StretchHorizontal className="w-4 h-4 text-[#007AFF] shrink-0" aria-hidden="true" />;
    case 'breath':
      return <Wind className="w-4 h-4 text-[#007AFF] shrink-0" aria-hidden="true" />;
    default:
      return <Sparkles className="w-4 h-4 text-[#007AFF] shrink-0" aria-hidden="true" />;
  }
}

export function DesktopStage({
  companionId,
  companionName,
  defaultCompanionName,
  mood,
  walkPhase,
  message,
  category,
  isPinned,
  secondsUntilNext,
  nextReminderTitle,
  isTimerRunning,
  onTriggerNudge,
  onMarkDone,
  onSnooze,
  onTogglePin,
  onRenameCompanion,
}: DesktopStageProps) {
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState(companionName);

  useEffect(() => {
    setDraftName(companionName);
    setIsEditingName(false);
  }, [companionId, companionName]);

  const showBubble = walkPhase === 'asking';
  const showCharacter = walkPhase !== 'resting';
  const isCustomName = companionName !== defaultCompanionName;

  function handleSaveName(e: FormEvent) {
    e.preventDefault();
    onRenameCompanion(draftName);
    setIsEditingName(false);
  }

  const horizontalAnimation =
    walkPhase === 'walking-in'
      ? { x: [250, 166, 82, 0], opacity: [0, 1, 1, 1], scaleX: 1 }
      : walkPhase === 'walking-back'
        ? { x: [0, 82, 166, 250], opacity: [1, 1, 1, 0], scaleX: -1 }
        : { x: 0, opacity: 1, scaleX: 1 };

  const horizontalTransition =
    walkPhase === 'walking-in' || walkPhase === 'walking-back'
      ? { duration: 1.35, ease: 'easeInOut' as const, times: [0, 0.33, 0.66, 1] }
      : { duration: 0.25, ease: [0.16, 1, 0.3, 1] as const };

  const askingCaption =
    category === 'water'
      ? 'Water break · take a sip'
      : category === 'eyes'
        ? 'Eye rest · look 20 ft away'
        : category === 'posture'
          ? 'Posture reset · roll shoulders back'
          : category === 'stretch'
            ? 'Stretch break · reach overhead'
            : category === 'breath'
              ? 'Slow breath · in 4s, out 6s'
              : 'Gentle nudge · no pressure';

  const stageCaption =
    walkPhase === 'walking-in'
      ? 'Walking in · 3 steps'
      : walkPhase === 'walking-back'
        ? 'Walking off-screen · 3 steps'
        : walkPhase === 'resting'
          ? isTimerRunning
            ? `Off-screen · returns in ${formatCountdown(secondsUntilNext)}`
            : 'Off-screen · timer paused'
          : askingCaption;

  return (
    <div className="relative flex flex-col justify-between w-full h-full min-h-[480px] rounded-[28px] ios-glass overflow-hidden stage-dot-grid">
      {/* Upper stage area with iOS Frosted Notification Bubble + inline avatar rename */}
      <div className="relative z-10 flex items-start justify-between gap-3 px-6 pt-6 pb-4 sm:px-8 sm:pt-8 min-h-[116px]">
        <div className="min-w-0 flex-1">
          <AnimatePresence mode="wait">
            {showBubble ? (
              <motion.div
                key={`${message}-${mood}`}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.96 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="relative inline-block max-w-[360px]"
              >
                <div className="flex items-center gap-2.5 rounded-2xl ios-bubble px-5 py-3.5 text-[#0F172A]">
                  <CategoryGlyph category={category} />
                  <p className="text-[15px] font-semibold leading-snug tracking-[-0.01em]">{message}</p>
                </div>
                <svg
                  width="20"
                  height="14"
                  viewBox="0 0 20 14"
                  fill="none"
                  className="ml-6 -mt-[1px] block"
                  aria-hidden="true"
                >
                  <path d="M0 0 H18 L2 13 C1 13.8 0 13.2 0 12 Z" fill="rgba(255,255,255,0.86)" />
                </svg>
              </motion.div>
            ) : (
              <motion.div
                key={`waiting-${walkPhase}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="pt-3 text-xs font-medium text-[#475569]"
              >
                {walkPhase === 'walking-in'
                  ? `${companionName} is stepping in to check on you...`
                  : walkPhase === 'walking-back'
                    ? `${companionName} is stepping off-screen...`
                    : `Screen clear · ${companionName} will pop in when it's time.`}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Inline Avatar Name Editor */}
        <div className="shrink-0">
          {isEditingName ? (
            <form
              onSubmit={handleSaveName}
              className="flex items-center gap-1 rounded-xl ios-glass-strong p-1"
            >
              <label htmlFor="stage-avatar-name" className="sr-only">
                Avatar name
              </label>
              <input
                id="stage-avatar-name"
                type="text"
                value={draftName}
                maxLength={24}
                autoFocus
                onChange={(e) => setDraftName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setDraftName(companionName);
                    setIsEditingName(false);
                  }
                }}
                placeholder={defaultCompanionName}
                className="w-28 rounded-lg bg-white/80 px-2 py-1 text-xs font-medium text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:ring-1 focus:ring-[#007AFF]"
              />
              <button
                type="submit"
                aria-label="Save avatar name"
                className="rounded-lg bg-[#0066E6] p-1 text-white hover:bg-[#0055C4] transition-colors cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              {isCustomName && (
                <button
                  type="button"
                  aria-label={`Reset name to ${defaultCompanionName}`}
                  title={`Reset to ${defaultCompanionName}`}
                  onClick={() => {
                    onRenameCompanion('');
                    setIsEditingName(false);
                  }}
                  className="rounded-lg p-1 text-[#475569] hover:bg-white/75 hover:text-[#0F172A] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                aria-label="Cancel renaming"
                onClick={() => {
                  setDraftName(companionName);
                  setIsEditingName(false);
                }}
                className="rounded-lg p-1 text-[#475569] hover:bg-white/75 hover:text-[#0F172A] transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setDraftName(companionName);
                setIsEditingName(true);
              }}
              title="Change avatar name"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/70 backdrop-blur-md border border-white/80 px-2.5 py-1.5 text-xs font-medium text-[#1E293B] shadow-[0_2px_8px_rgba(15,35,66,0.05)] transition-colors hover:bg-white/90 hover:text-[#0066E6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007AFF] cursor-pointer"
            >
              <span className="max-w-[110px] truncate">{companionName}</span>
              <Pencil className="w-3 h-3 text-[#64748B]" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Subtle translucent specular divider */}
      <div className="relative z-10 w-full px-6">
        <div className="h-px w-full bg-white/75" />
      </div>

      {/* Companion walks 3 steps in from off-screen, asks, then walks 3 steps off-screen and hides */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-end px-6 pt-3 pb-6">
        <div className="relative flex w-full min-h-[296px] sm:min-h-[328px] items-end justify-center overflow-hidden pt-2 pb-1">
          {showCharacter ? (
            <motion.div
              key={`travel-${walkPhase}`}
              animate={horizontalAnimation}
              transition={horizontalTransition}
              className="flex items-end justify-center"
            >
              <button
                type="button"
                onClick={onTriggerNudge}
                title={`Click ${companionName} to walk 3 steps and ask`}
                className="group relative flex items-end justify-center rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#007AFF] cursor-pointer"
              >
                <CompanionCharacter
                  companionId={companionId}
                  mood={mood}
                  walkPhase={walkPhase}
                  category={category}
                  className="w-56 h-72 sm:w-64 sm:h-80 transition-transform duration-200 group-hover:-translate-y-1"
                />
              </button>
            </motion.div>
          ) : (
            <div className="my-auto flex flex-col items-center justify-center text-center px-4">
              <p className="font-mono text-3xl sm:text-4xl font-semibold tracking-tight text-[#0F172A] tabular-nums">
                {formatCountdown(secondsUntilNext)}
              </p>
              <p className="mt-2 text-xs font-medium text-[#475569]">
                {isTimerRunning
                  ? `Next up: ${nextReminderTitle} · ${companionName} stays off-screen until then`
                  : `Timer paused · ${companionName} stays off-screen until resumed`}
              </p>
            </div>
          )}
        </div>

        {/* Bottom stage footer: Interactive frosted controls + quiet caption */}
        <div className="mt-3 flex w-full flex-wrap items-center justify-between gap-2.5 pt-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onTriggerNudge}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/75 backdrop-blur-md border border-white/85 px-3 py-2 text-xs font-medium text-[#0F172A] shadow-[0_2px_8px_rgba(15,35,66,0.05)] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007AFF] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Walk &amp; ask
            </button>
            <button
              type="button"
              onClick={onMarkDone}
              disabled={walkPhase !== 'asking'}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0066E6] px-3 py-2 text-xs font-semibold text-white shadow-[0_6px_16px_rgba(0,102,230,0.22)] transition-colors hover:bg-[#0055C4] disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007AFF] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              Done
            </button>
            <button
              type="button"
              onClick={onSnooze}
              disabled={walkPhase !== 'asking'}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/75 backdrop-blur-md border border-white/85 px-3 py-2 text-xs font-medium text-[#334155] shadow-[0_2px_8px_rgba(15,35,66,0.05)] transition-colors hover:bg-white hover:text-[#0F172A] disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007AFF] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              +5m
            </button>
            <button
              type="button"
              onClick={onTogglePin}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007AFF] whitespace-nowrap shrink-0 cursor-pointer ${
                isPinned
                  ? 'border-[#0066E6]/35 bg-[#0066E6]/12 text-[#0052BD] backdrop-blur-md'
                  : 'border-white/85 bg-white/75 text-[#334155] backdrop-blur-md shadow-[0_2px_8px_rgba(15,35,66,0.05)] hover:bg-white hover:text-[#0F172A]'
              }`}
            >
              <Pin className="w-3.5 h-3.5" aria-hidden="true" />
              {isPinned ? 'Pinned' : 'Pin widget'}
            </button>
          </div>

          <div className="rounded-xl bg-white/68 backdrop-blur-md border border-white/80 px-3.5 py-2 text-xs text-[#334155] whitespace-nowrap">
            <span className="text-[#007AFF] mr-1.5" aria-hidden="true">✦</span>
            {stageCaption}
          </div>
        </div>
      </div>
    </div>
  );
}
