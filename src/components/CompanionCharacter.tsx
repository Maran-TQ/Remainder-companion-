import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CompanionId, CompanionMood, ReminderCategory, WalkPhase } from '../types/companion';
import {
  CUTOUT_COMPANION_ASSETS,
  CutoutAssetPair,
  getTransparentCutout,
  MARAN_DRINKING_SRC,
  MARAN_HANDSFREE_SRC,
  MARAN_STANDING_SRC,
  useTransparentCutout,
} from '../utils/chromaKey';

interface CompanionCharacterProps {
  companionId: CompanionId;
  mood: CompanionMood;
  walkPhase?: WalkPhase;
  category?: ReminderCategory;
  className?: string;
}

export function CompanionCharacter({
  companionId,
  mood,
  walkPhase = 'asking',
  category = 'water',
  className = 'w-44 h-60',
}: CompanionCharacterProps) {
  const [isBlinking, setIsBlinking] = useState(false);

  useEffect(() => {
    let timeoutId: number;
    const scheduleBlink = () => {
      const nextMs = 2600 + Math.random() * 2800;
      timeoutId = window.setTimeout(() => {
        setIsBlinking(true);
        window.setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 145);
      }, nextMs);
    };
    scheduleBlink();
    return () => window.clearTimeout(timeoutId);
  }, []);

  const isWalking = walkPhase === 'walking-in' || walkPhase === 'walking-back';
  const isResting = walkPhase === 'resting';

  if (companionId === 'mochi') {
    return (
      <WalkStrideWrapper isWalking={isWalking} walkPhase={walkPhase} className={className}>
        <MochiCat
          mood={mood}
          isBlinking={isBlinking}
          category={category}
          isActivePose={!isWalking && !isResting}
          className="w-full h-full"
        />
      </WalkStrideWrapper>
    );
  }
  if (companionId === 'pip') {
    return (
      <WalkStrideWrapper isWalking={isWalking} walkPhase={walkPhase} className={className}>
        <PipBot
          mood={mood}
          isBlinking={isBlinking}
          category={category}
          isActivePose={!isWalking && !isResting}
          className="w-full h-full"
        />
      </WalkStrideWrapper>
    );
  }
  if (companionId === 'fern') {
    return (
      <WalkStrideWrapper isWalking={isWalking} walkPhase={walkPhase} className={className}>
        <FernSprout
          mood={mood}
          isBlinking={isBlinking}
          category={category}
          isActivePose={!isWalking && !isResting}
          className="w-full h-full"
        />
      </WalkStrideWrapper>
    );
  }

  const assetPair: CutoutAssetPair = CUTOUT_COMPANION_ASSETS[companionId] ?? {
    standing: MARAN_STANDING_SRC,
    drinking: MARAN_DRINKING_SRC,
    handsFree: MARAN_HANDSFREE_SRC,
    label: 'Maran',
  };

  return (
    <CutoutCompanion
      assetPair={assetPair}
      mood={mood}
      walkPhase={walkPhase}
      category={category}
      className={className}
    />
  );
}

function WalkStrideWrapper({
  isWalking,
  walkPhase,
  className,
  children,
}: {
  isWalking: boolean;
  walkPhase: WalkPhase;
  className: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      key={isWalking ? walkPhase : 'steady'}
      className={`relative flex items-end justify-center ${className}`}
      animate={
        isWalking
          ? {
              y: [0, -14, 0, -14, 0, -14, 0],
              rotate: [0, -4, 1, 4, -1, -3.5, 0],
            }
          : { y: 0, rotate: 0 }
      }
      transition={
        isWalking
          ? { duration: 1.35, ease: 'easeInOut', times: [0, 0.16, 0.33, 0.5, 0.66, 0.83, 1] }
          : { duration: 0.25 }
      }
    >
      {children}
    </motion.div>
  );
}

function BreakCueOverlay({ category }: { category: ReminderCategory }) {
  if (category === 'water') {
    return (
      <motion.svg
        viewBox="0 0 24 24"
        className="pointer-events-none absolute top-4 right-3 z-20 h-6 w-6 drop-shadow-[0_4px_10px_rgba(0,102,230,0.28)]"
        aria-hidden="true"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: [0, 1, 0], y: [6, -6, -12] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
      >
        <path
          d="M12 4 C12 4 17 10.2 17 13.6 C17 16.5 14.8 18.8 12 18.8 C9.2 18.8 7 16.5 7 13.6 C7 10.2 12 4 12 4 Z"
          fill="#007AFF"
        />
      </motion.svg>
    );
  }

  if (category === 'eyes') {
    return (
      <motion.svg
        viewBox="0 0 28 24"
        className="pointer-events-none absolute top-4 right-2 z-20 h-6 w-7 drop-shadow-[0_4px_10px_rgba(0,102,230,0.22)]"
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: [0.5, 1, 0.5], scale: [0.94, 1.05, 0.94] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path
          d="M3 13 C6.5 7.5 10.5 6 14 6 C17.5 6 21.5 7.5 25 13"
          stroke="#0066E6"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M6.5 16.5 Q14 19.5 21.5 16.5"
          stroke="#38BDF8"
          strokeOpacity="0.9"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
        />
      </motion.svg>
    );
  }

  if (category === 'posture') {
    return (
      <motion.svg
        viewBox="0 0 24 28"
        className="pointer-events-none absolute top-3 right-3 z-20 h-7 w-6 drop-shadow-[0_4px_10px_rgba(0,102,230,0.22)]"
        aria-hidden="true"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: [0, 1, 0], y: [6, -4, -10] }}
        transition={{ duration: 2.0, repeat: Infinity, ease: 'easeOut' }}
      >
        <path
          d="M6 15 L12 9 L18 15"
          stroke="#0066E6"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d="M7.5 21.5 L12 17 L16.5 21.5"
          stroke="#38BDF8"
          strokeOpacity="0.85"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </motion.svg>
    );
  }

  if (category === 'stretch') {
    return (
      <motion.svg
        viewBox="0 0 28 24"
        className="pointer-events-none absolute top-3 right-2 z-20 h-6 w-7 drop-shadow-[0_4px_10px_rgba(0,102,230,0.22)]"
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.88 }}
        animate={{ opacity: [0.4, 1, 0.4], y: [3, -5, 3], scale: [0.92, 1.08, 0.92] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path
          d="M14 4 L14 14 M8 9 L14 3.5 L20 9"
          stroke="#0066E6"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d="M5 17 C8.5 14.5 19.5 14.5 23 17"
          stroke="#38BDF8"
          strokeOpacity="0.85"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
        />
      </motion.svg>
    );
  }

  if (category === 'breath') {
    return (
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 right-3 z-20 flex h-7 w-7 items-center justify-center"
      >
        <motion.span
          className="absolute h-6 w-6 rounded-full border-2 border-[#007AFF]/75"
          animate={{ scale: [0.65, 1.25, 0.65], opacity: [0.35, 0.95, 0.35] }}
          transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.span
          className="h-2.5 w-2.5 rounded-full bg-[#38BDF8]"
          animate={{ scale: [0.75, 1.2, 0.75], opacity: [0.55, 1, 0.55] }}
          transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.div>
    );
  }

  return (
    <motion.svg
      viewBox="0 0 24 24"
      className="pointer-events-none absolute top-4 right-3 z-20 h-5 w-5 drop-shadow-[0_4px_10px_rgba(0,102,230,0.22)]"
      aria-hidden="true"
      animate={{ opacity: [0.4, 1, 0.4], scale: [0.9, 1.12, 0.9] }}
      transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
    >
      <path
        d="M12 3 L14.2 9.8 L21 12 L14.2 14.2 L12 21 L9.8 14.2 L3 12 L9.8 9.8 Z"
        fill="#007AFF"
      />
    </motion.svg>
  );
}

function getPoseAltText(label: string, category: ReminderCategory, isDrinkingWater: boolean): string {
  if (category === 'water') {
    return isDrinkingWater
      ? `${label} drinking water from a bottle`
      : `${label} standing with a water bottle`;
  }
  switch (category) {
    case 'eyes':
      return `${label} taking a calm 20-20-20 eye rest break`;
    case 'posture':
      return `${label} doing an upright posture reset`;
    case 'stretch':
      return `${label} stretching arms overhead`;
    case 'breath':
      return `${label} taking a calm slow breath`;
    default:
      return `${label} giving a friendly desk reminder`;
  }
}

function CutoutCompanion({
  assetPair,
  mood,
  walkPhase,
  category,
  className,
}: {
  assetPair: CutoutAssetPair;
  mood: CompanionMood;
  walkPhase: WalkPhase;
  category: ReminderCategory;
  className: string;
}) {
  const [sipCycle, setSipCycle] = useState(false);

  const isWalking = walkPhase === 'walking-in' || walkPhase === 'walking-back';
  const isResting = walkPhase === 'resting';
  const isNudging = mood === 'nudging';
  const isCelebrating = mood === 'celebrating';
  const isPaused = mood === 'paused';
  const isWaterBreak = category === 'water';

  // Preload alternate break poses silently so switching breaks has zero flicker
  useEffect(() => {
    const preloadUrls = new Set<string>([assetPair.standing, assetPair.drinking]);
    if (assetPair.handsFree) preloadUrls.add(assetPair.handsFree);
    if (assetPair.poses) {
      Object.values(assetPair.poses).forEach((url) => {
        if (url) preloadUrls.add(url);
      });
    }
    preloadUrls.forEach((src) => {
      getTransparentCutout(src, 720).catch(() => {});
    });
  }, [assetPair]);

  // Periodic sip animation runs ONLY during water breaks
  useEffect(() => {
    if (!isWaterBreak || isPaused || isWalking || isResting) {
      setSipCycle(false);
      return;
    }
    const interval = window.setInterval(() => {
      setSipCycle(true);
      window.setTimeout(() => setSipCycle(false), 3200);
    }, 8500);
    return () => window.clearInterval(interval);
  }, [isWaterBreak, isPaused, isWalking, isResting]);

  // ONLY water break uses the water bottle & drinking pose;
  // all other breaks use hands-free walking + matching break pose
  const isDrinkingWater =
    isWaterBreak && !isWalking && !isResting && (isNudging || isCelebrating || sipCycle);

  const targetSrc = (() => {
    if (isWalking || isResting) {
      return isWaterBreak ? assetPair.standing : (assetPair.handsFree ?? assetPair.standing);
    }
    if (isWaterBreak) {
      return isDrinkingWater ? assetPair.drinking : assetPair.standing;
    }
    return assetPair.poses?.[category] ?? assetPair.handsFree ?? assetPair.standing;
  })();

  const activeUrl = useTransparentCutout(targetSrc, 720);
  const poseKey = `${assetPair.label}-${isWalking || isResting ? (isWaterBreak ? 'water-walk' : 'handsfree-walk') : isWaterBreak ? (isDrinkingWater ? 'water-drink' : 'water-hold') : category}`;

  const bodyMotion = (() => {
    if (isWalking) {
      return {
        animate: {
          y: [0, -14, 0, -14, 0, -14, 0],
          rotate: [0, -3.8, 1, 3.8, -1, -3.2, 0],
          scale: 1,
          scaleY: 1,
        },
        transition: {
          duration: 1.35,
          ease: 'easeInOut' as const,
          times: [0, 0.16, 0.33, 0.5, 0.66, 0.83, 1],
        },
      };
    }

    if (isCelebrating) {
      return {
        animate: { y: [0, -8, 0, -4, 0], rotate: 0, scale: 1, scaleY: 1 },
        transition: { duration: 0.65, ease: 'easeInOut' as const },
      };
    }

    if (isPaused || isResting) {
      return {
        animate: { y: 0, rotate: 0, scale: 1, scaleY: 1, opacity: isResting ? 0.78 : 0.76 },
        transition: { duration: 0.25 },
      };
    }

    if (category === 'water') {
      return {
        animate: isDrinkingWater
          ? { y: [0, -3, 0], rotate: [0, -1.2, 0], scale: 1, scaleY: 1 }
          : { y: [0, -2.5, 0], rotate: 0, scale: 1, scaleY: 1 },
        transition: {
          duration: isDrinkingWater ? 1.8 : 3.6,
          repeat: Infinity,
          ease: 'easeInOut' as const,
        },
      };
    }

    if (category === 'eyes') {
      return {
        animate: { y: [0, -1.8, 0], rotate: [0, -0.7, 0.7, 0], scale: 1, scaleY: 1 },
        transition: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' as const },
      };
    }

    if (category === 'posture') {
      return {
        animate: { y: [0, -5, -3, 0], scaleY: [1, 1.024, 1.015, 1], rotate: 0, scale: 1 },
        transition: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' as const },
      };
    }

    if (category === 'stretch') {
      return {
        animate: {
          y: [0, -7, -2, 0],
          scaleY: [1, 1.036, 1.01, 1],
          rotate: [0, -1.5, 1.5, 0],
          scale: 1,
        },
        transition: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' as const },
      };
    }

    if (category === 'breath') {
      return {
        animate: { scale: [1, 1.032, 1], y: [0, -3, 0], rotate: 0, scaleY: 1 },
        transition: { duration: 5.2, repeat: Infinity, ease: 'easeInOut' as const },
      };
    }

    return {
      animate: { y: [0, -3, 0], rotate: [0, 0.9, -0.9, 0], scale: 1, scaleY: 1 },
      transition: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' as const },
    };
  })();

  return (
    <motion.div
      key={isWalking ? `stride-${walkPhase}` : `pose-${category}`}
      className={`relative flex items-end justify-center select-none ${className}`}
      style={{ originY: 1 }}
      animate={bodyMotion.animate}
      transition={bodyMotion.transition}
    >
      {/* Subtle grounded daylight shadow */}
      <motion.div
        aria-hidden="true"
        animate={isWalking ? { scaleX: [1, 0.78, 1, 0.78, 1, 0.78, 1] } : { scaleX: 1 }}
        transition={
          isWalking
            ? { duration: 1.35, times: [0, 0.16, 0.33, 0.5, 0.66, 0.83, 1] }
            : { duration: 0.25 }
        }
        className="pointer-events-none absolute bottom-0 left-1/2 h-3.5 w-3/5 -translate-x-1/2 rounded-full bg-[#0F2342]/16 blur-md"
      />

      {activeUrl ? (
        <AnimatePresence mode="wait">
          <motion.img
            key={poseKey}
            src={activeUrl}
            alt={getPoseAltText(assetPair.label, category, isDrinkingWater)}
            referrerPolicy="no-referrer"
            initial={{ opacity: 0.6, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.6, scale: 0.985 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 h-full w-auto max-w-full object-contain object-bottom drop-shadow-[0_14px_24px_rgba(15,35,66,0.18)]"
          />
        </AnimatePresence>
      ) : (
        <div
          aria-hidden="true"
          className="h-4/5 w-2/5 rounded-full bg-white/50"
        />
      )}

      {/* Break-specific floating visual cue (water drop ONLY for water break) */}
      {isNudging && !isWalking && !isResting && <BreakCueOverlay category={category} />}
    </motion.div>
  );
}

function MochiCat({
  mood,
  isBlinking,
  category,
  isActivePose,
  className,
}: {
  mood: CompanionMood;
  isBlinking: boolean;
  category: ReminderCategory;
  isActivePose: boolean;
  className: string;
}) {
  const isNudging = mood === 'nudging';
  const isCelebrating = mood === 'celebrating';
  const isWaterBreak = category === 'water';
  const isEyeRest = isActivePose && category === 'eyes';
  const isStretch = isActivePose && category === 'stretch';
  const isBreath = isActivePose && category === 'breath';
  const isPosture = isActivePose && category === 'posture';

  return (
    <motion.svg
      viewBox="0 0 220 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Mochi desk cat companion"
      animate={
        isCelebrating
          ? { y: [0, -10, 0] }
          : isBreath
            ? { scale: [1, 1.035, 1], y: [0, -3, 0] }
            : isStretch
              ? { y: [0, -6, 0], scaleY: [1, 1.04, 1] }
              : isPosture
                ? { y: [0, -5, -3, 0] }
                : { y: [0, -3, 0] }
      }
      transition={{
        duration: isCelebrating ? 0.55 : isBreath ? 5.2 : isStretch ? 2.4 : 3.2,
        repeat: isCelebrating ? 0 : Infinity,
        ease: 'easeInOut',
      }}
    >
      <ellipse cx="110" cy="256" rx="58" ry="10" fill="#070810" fillOpacity="0.45" />

      {/* Swaying Tail */}
      <motion.path
        d="M152 224 C178 220 188 194 178 175 C173 165 164 168 167 177 C173 190 166 206 149 211"
        stroke="#363B52"
        strokeWidth="12"
        strokeLinecap="round"
        style={{ originX: '150px', originY: '220px' }}
        animate={{ rotate: isNudging ? [0, 10, -4, 10, 0] : [0, 5, 0, -4, 0] }}
        transition={{ duration: isNudging ? 1.4 : 3.6, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Cat Body */}
      <path d="M68 238 C64 185 76 144 110 144 C144 144 156 185 152 238 C151 249 140 254 110 254 C80 254 69 249 68 238 Z" fill="#F2EFE9" />
      {/* Charcoal saddle patch */}
      <path d="M74 166 C92 152 128 152 146 166 C140 185 130 190 110 190 C90 190 80 185 74 166 Z" fill="#353A50" />

      {/* Head */}
      <g>
        {/* Ears */}
        <path d="M74 112 L68 74 L98 92 Z" fill="#353A50" />
        <path d="M76 105 L73 83 L92 94 Z" fill="#E8A9A9" />
        <path d="M146 112 L152 74 L122 92 Z" fill="#353A50" />
        <path d="M144 105 L147 83 L128 94 Z" fill="#E8A9A9" />

        {/* Face circle */}
        <ellipse cx="110" cy="122" rx="44" ry="37" fill="#F6F3ED" />
        <path d="M69 112 C75 88 94 84 110 86 C126 84 145 88 151 112 C137 104 126 102 110 107 C94 102 83 104 69 112 Z" fill="#353A50" />

        {/* Eyes — closed peacefully during Eye Rest or Slow Breath */}
        {isBlinking || mood === 'paused' || isEyeRest || isBreath ? (
          <>
            <path d="M87 122 Q93 126 99 122" stroke="#222536" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M121 122 Q127 126 133 122" stroke="#222536" strokeWidth="2.6" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="93" cy="121" r="4.5" fill="#222536" />
            <circle cx="127" cy="121" r="4.5" fill="#222536" />
            <circle cx="94.5" cy="119.5" r="1.5" fill="#FFFFFF" />
            <circle cx="128.5" cy="119.5" r="1.5" fill="#FFFFFF" />
          </>
        )}

        {/* Nose & whiskers */}
        <polygon points="106,129 114,129 110,134" fill="#E09494" />
        <path d="M110 134 C108 139 102 139 101 136 M110 134 C112 139 118 139 119 136" stroke="#2E3245" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="60" y1="125" x2="78" y2="127" stroke="#A6ACC2" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="62" y1="133" x2="78" y2="132" stroke="#A6ACC2" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="160" y1="125" x2="142" y2="127" stroke="#A6ACC2" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="158" y1="133" x2="142" y2="132" stroke="#A6ACC2" strokeWidth="1.5" strokeLinecap="round" />
      </g>

      {/* Mint hydration cup shown ONLY on water break */}
      {isWaterBreak && (
        <g transform="translate(88, 198)">
          <rect x="4" y="8" width="36" height="28" rx="8" fill="#A3F0BA" />
          <path d="M40 14 C48 14 48 28 40 28" stroke="#A3F0BA" strokeWidth="4" fill="none" />
          <ellipse cx="22" cy="10" rx="14" ry="3.5" fill="#63C78C" />
        </g>
      )}

      {/* Front Paws — raised playfully during Stretch break */}
      <motion.ellipse
        cx="90"
        cy={isStretch ? 188 : 222}
        rx="10"
        ry="7"
        fill="#FFFFFF"
        stroke="#DBD6CC"
        strokeWidth="1.2"
        animate={isStretch ? { cy: [194, 178, 194] } : { cy: 222 }}
        transition={{ duration: 2.2, repeat: isStretch ? Infinity : 0, ease: 'easeInOut' }}
      />
      <motion.ellipse
        cx="130"
        cy={isStretch ? 188 : 222}
        rx="10"
        ry="7"
        fill="#FFFFFF"
        stroke="#DBD6CC"
        strokeWidth="1.2"
        animate={isStretch ? { cy: [194, 178, 194] } : { cy: 222 }}
        transition={{ duration: 2.2, repeat: isStretch ? Infinity : 0, ease: 'easeInOut' }}
      />
    </motion.svg>
  );
}

function PipBot({
  mood,
  isBlinking,
  category,
  isActivePose,
  className,
}: {
  mood: CompanionMood;
  isBlinking: boolean;
  category: ReminderCategory;
  isActivePose: boolean;
  className: string;
}) {
  const isNudging = mood === 'nudging';
  const isCelebrating = mood === 'celebrating';
  const isEyeRest = isActivePose && category === 'eyes';
  const isStretch = isActivePose && category === 'stretch';
  const isBreath = isActivePose && category === 'breath';

  return (
    <motion.svg
      viewBox="0 0 220 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Pip pocket robot companion"
      animate={
        isCelebrating
          ? { y: [0, -12, 0] }
          : isBreath
            ? { y: [0, -6, 0], scale: [1, 1.03, 1] }
            : { y: [0, -8, 0] }
      }
      transition={{
        duration: isCelebrating ? 0.55 : isBreath ? 5.2 : 2.8,
        repeat: isCelebrating ? 0 : Infinity,
        ease: 'easeInOut',
      }}
    >
      <ellipse cx="110" cy="256" rx="44" ry="8" fill="#070810" fillOpacity="0.45" />

      {/* Antenna */}
      <line x1="110" y1="56" x2="110" y2="82" stroke="#6E7696" strokeWidth="4" strokeLinecap="round" />
      <circle cx="110" cy="52" r="7" fill="#A3F0BA" />

      {/* Head Shell */}
      <rect x="58" y="80" width="104" height="78" rx="28" fill="#2A2E44" stroke="#454B6B" strokeWidth="2.5" />
      {/* Visor Screen */}
      <rect x="70" y="94" width="80" height="50" rx="16" fill="#11131F" />

      {/* Expressive LED Eyes */}
      {isBlinking || mood === 'paused' || isEyeRest || isBreath ? (
        <>
          <line x1="86" y1="119" x2="100" y2="119" stroke="#A3F0BA" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="120" y1="119" x2="134" y2="119" stroke="#A3F0BA" strokeWidth="3.5" strokeLinecap="round" />
        </>
      ) : isCelebrating ? (
        <>
          <path d="M86 121 Q93 111 100 121" stroke="#A3F0BA" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M120 121 Q127 111 134 121" stroke="#A3F0BA" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <rect x="87" y="110" width="12" height="18" rx="6" fill="#A3F0BA" />
          <rect x="121" y="110" width="12" height="18" rx="6" fill="#A3F0BA" />
        </>
      )}

      {/* Body Capsule */}
      <rect x="74" y="164" width="72" height="66" rx="22" fill="#23273B" stroke="#3D4361" strokeWidth="2" />
      <rect x="94" y="182" width="32" height="14" rx="7" fill="#151827" />
      <motion.rect
        x="98"
        y="186"
        width={isNudging ? '24' : '16'}
        height="6"
        rx="3"
        fill="#A3F0BA"
        animate={isBreath ? { width: [10, 24, 10] } : undefined}
        transition={isBreath ? { duration: 5.2, repeat: Infinity, ease: 'easeInOut' } : undefined}
      />

      {/* Floating Arms — raise both arms on Stretch break */}
      <motion.rect
        x="48"
        y="174"
        width="16"
        height="40"
        rx="8"
        fill="#323752"
        style={{ originX: '56px', originY: '178px' }}
        animate={
          isStretch
            ? { rotate: [135, 155, 135] }
            : isNudging
              ? { rotate: [0, 26, 8, 24, 0] }
              : { rotate: [0, 4, 0] }
        }
        transition={{ duration: isStretch ? 2.4 : 1.5, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.rect
        x="156"
        y="174"
        width="16"
        height="40"
        rx="8"
        fill="#323752"
        style={{ originX: '164px', originY: '178px' }}
        animate={isStretch ? { rotate: [-135, -155, -135] } : { rotate: 0 }}
        transition={{ duration: 2.4, repeat: isStretch ? Infinity : 0, ease: 'easeInOut' }}
      />

      {/* Subtle floating droplet hologram ONLY when water nudging */}
      {isNudging && isActivePose && category === 'water' && (
        <motion.path
          d="M174 114 C174 114 182 124 182 129 C182 133.4 178.4 137 174 137 C169.6 137 166 133.4 166 129 C166 124 174 114 174 114 Z"
          fill="#A3F0BA"
          fillOpacity="0.85"
          animate={{ y: [0, -7, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      {/* Subtle breath ring hologram when slow-breath nudging */}
      {isNudging && isActivePose && category === 'breath' && (
        <motion.circle
          cx="176"
          cy="126"
          r="9"
          stroke="#A3F0BA"
          strokeWidth="2.2"
          fill="none"
          animate={{ r: [6, 12, 6], opacity: [0.4, 0.95, 0.4] }}
          transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
    </motion.svg>
  );
}

function FernSprout({
  mood,
  isBlinking,
  category,
  isActivePose,
  className,
}: {
  mood: CompanionMood;
  isBlinking: boolean;
  category: ReminderCategory;
  isActivePose: boolean;
  className: string;
}) {
  const isNudging = mood === 'nudging';
  const isCelebrating = mood === 'celebrating';
  const isEyeRest = isActivePose && category === 'eyes';
  const isStretch = isActivePose && category === 'stretch';
  const isBreath = isActivePose && category === 'breath';

  return (
    <motion.svg
      viewBox="0 0 220 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Fern botanical desk companion"
      animate={
        isCelebrating
          ? { y: [0, -8, 0] }
          : isBreath
            ? { scale: [1, 1.03, 1], y: [0, -2.5, 0] }
            : { y: [0, -2, 0] }
      }
      transition={{
        duration: isCelebrating ? 0.55 : isBreath ? 5.2 : 3.4,
        repeat: isCelebrating ? 0 : Infinity,
        ease: 'easeInOut',
      }}
    >
      <ellipse cx="110" cy="256" rx="50" ry="9" fill="#070810" fillOpacity="0.45" />

      {/* Swaying Leaves — stretch taller on Stretch break */}
      <motion.g
        style={{ originX: '110px', originY: '164px' }}
        animate={
          isStretch
            ? { scaleY: [1, 1.12, 1], rotate: [0, -4, 4, 0] }
            : { rotate: isNudging ? [0, -7, 6, -4, 0] : [0, 3, 0, -3, 0] }
        }
        transition={{ duration: isStretch ? 2.4 : isNudging ? 1.5 : 4.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        {/* Stem */}
        <path d="M110 164 C110 132 108 112 110 92" stroke="#5EB984" strokeWidth="6" strokeLinecap="round" />
        {/* Left Leaf */}
        <path d="M108 128 C78 126 56 105 60 80 C84 82 106 98 108 128 Z" fill="#77D49D" />
        <path d="M106 124 C90 112 76 100 66 86" stroke="#4D9B6E" strokeWidth="2" strokeLinecap="round" />
        {/* Right Leaf */}
        <path d="M112 122 C142 118 164 96 158 72 C134 76 114 94 112 122 Z" fill="#A3F0BA" />
        <path d="M114 118 C130 106 144 93 152 78" stroke="#5EA97B" strokeWidth="2" strokeLinecap="round" />
        {/* Top Shoot */}
        <path d="M110 95 C96 75 98 54 110 44 C122 54 124 75 110 95 Z" fill="#90E4AB" />
      </motion.g>

      {/* Water droplet cue ONLY during water break */}
      {isNudging && isActivePose && category === 'water' && (
        <motion.path
          d="M168 58 C168 58 175 67 175 72 C175 76 171.8 79 168 79 C164.2 79 161 76 161 72 C161 67 168 58 168 58 Z"
          fill="#A3F0BA"
          animate={{ y: [0, 12, 0], opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.7, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      {/* Terracotta Pot */}
      <path d="M68 166 L152 166 L142 246 C141 251 136 254 130 254 L90 254 C84 254 79 251 78 246 Z" fill="#C47457" />
      <rect x="61" y="154" width="98" height="18" rx="6" fill="#D58567" />

      {/* Friendly Face on Pot */}
      {isBlinking || mood === 'paused' || isEyeRest || isBreath ? (
        <>
          <path d="M89 204 Q94 208 99 204" stroke="#3D1E14" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M121 204 Q126 208 131 204" stroke="#3D1E14" strokeWidth="2.4" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="94" cy="204" r="3.6" fill="#3D1E14" />
          <circle cx="126" cy="204" r="3.6" fill="#3D1E14" />
        </>
      )}
      <path d="M104 214 Q110 220 116 214" stroke="#3D1E14" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <ellipse cx="86" cy="212" rx="5" ry="3" fill="#E39780" opacity="0.65" />
      <ellipse cx="134" cy="212" rx="5" ry="3" fill="#E39780" opacity="0.65" />
    </motion.svg>
  );
}
