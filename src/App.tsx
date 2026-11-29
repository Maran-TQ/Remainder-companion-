import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Coffee, Pencil, RotateCcw, X } from 'lucide-react';
import { CompanionCharacter } from './components/CompanionCharacter';
import { DesktopStage } from './components/DesktopStage';
import { FloatingCompanion } from './components/FloatingCompanion';
import { CoffeeModal, WaitlistModal, WindowsDownloadModal } from './components/Modals';
import { RoutineStudio } from './components/RoutineStudio';
import { WindowsPlatformSection } from './components/WindowsPlatformSection';
import {
  COMPANION_PROFILES,
  DEFAULT_REMINDERS,
  DEFAULT_SETTINGS,
  getCompanionDisplayName,
} from './data/defaults';
import {
  CompanionId,
  CompanionMood,
  CompanionScale,
  DesktopSettings,
  DockCorner,
  ReminderCategory,
  ReminderItem,
  WalkPhase,
} from './types/companion';
import { playGentleChime } from './utils/sound';
import { isCutoutCompanion } from './utils/chromaKey';

const STORAGE_REMINDERS_KEY = 'reminder_companion_routines_v1';
const STORAGE_SETTINGS_KEY = 'reminder_companion_settings_v1';

function WindowsLogoIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true">
      <path d="M2 3.7L9.2 2.7V9.4H2V3.7ZM10.4 2.5L18 1.5V9.4H10.4V2.5ZM2 10.6H9.2V17.3L2 16.3V10.6ZM10.4 10.6H18V18.5L10.4 17.5V10.6Z" />
    </svg>
  );
}

function AppleLogoIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M16.36 12.76c-.02-2.03 1.66-3.01 1.74-3.06-.95-1.39-2.43-1.58-2.95-1.6-1.24-.13-2.44.74-3.08.74-.64 0-1.61-.72-2.66-.7-1.36.02-2.62.8-3.32 2.02-1.43 2.47-.37 6.13 1.01 8.13.68.98 1.48 2.08 2.54 2.04 1.03-.04 1.42-.66 2.66-.66 1.24 0 1.59.66 2.67.64 1.11-.02 1.81-.99 2.48-1.98.79-1.15 1.11-2.27 1.13-2.33-.03-.01-2.19-.84-2.22-3.24ZM14.34 6.72c.56-.69.94-1.63.84-2.58-.81.03-1.8.54-2.38 1.22-.51.6-.96 1.56-.84 2.49.91.07 1.82-.46 2.38-1.13Z" />
    </svg>
  );
}

function LinuxLogoIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2.5c-2.6 0-4.4 2.1-4.4 4.8 0 1.4.4 2.5.4 3.4 0 1.3-1.9 2.7-2.6 4.7-.5 1.5.1 3.1 1.6 3.7.7.3 1.4.2 1.9.6.6.5 1.3.8 3.1.8s2.5-.3 3.1-.8c.5-.4 1.2-.3 1.9-.6 1.5-.6 2.1-2.2 1.6-3.7-.7-2-2.6-3.4-2.6-4.7 0-.9.4-2 .4-3.4 0-2.7-1.8-4.8-4.4-4.8Zm-1.5 4.4a.95.95 0 1 1 0 1.9.95.95 0 0 1 0-1.9Zm3 0a.95.95 0 1 1 0 1.9.95.95 0 0 1 0-1.9Zm-1.5 2.7c.9 0 1.7.4 1.7.9 0 .4-.8.8-1.7.8s-1.7-.4-1.7-.8c0-.5.8-.9 1.7-.9Z" />
    </svg>
  );
}

function loadInitialReminders(): ReminderItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_REMINDERS_KEY);
    if (!raw) return DEFAULT_REMINDERS;
    const parsed = JSON.parse(raw) as ReminderItem[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_REMINDERS;
  } catch {
    return DEFAULT_REMINDERS;
  }
}

function loadInitialSettings(): DesktopSettings {
  try {
    const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Omit<Partial<DesktopSettings>, 'companionId'> & {
      companionId?: string;
    };
    const migratedId = (parsed.companionId === 'arthur' ? 'maran' : parsed.companionId) as
      | CompanionId
      | undefined;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      companionId: migratedId ?? DEFAULT_SETTINGS.companionId,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function App() {
  const [reminders, setReminders] = useState<ReminderItem[]>(loadInitialReminders);
  const [settings, setSettings] = useState<DesktopSettings>(loadInitialSettings);
  const [activeReminderIndex, setActiveReminderIndex] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(true);
  const [secondsUntilNext, setSecondsUntilNext] = useState(() => {
    const first = loadInitialReminders().find((r) => r.enabled);
    return (first?.intervalMinutes ?? 30) * 60;
  });
  const [mood, setMood] = useState<CompanionMood>('idle');
  const [walkPhase, setWalkPhase] = useState<WalkPhase>('resting');
  const [stageMessage, setStageMessage] = useState('Hey! Time for a water break?');
  const [stageCategory, setStageCategory] = useState<ReminderCategory>('water');
  const [isPinned, setIsPinned] = useState(false);
  const [companionFilter, setCompanionFilter] = useState<'all' | 'cutout' | 'illustrated'>('all');
  const [editingCardId, setEditingCardId] = useState<CompanionId | null>(null);
  const [cardNameDraft, setCardNameDraft] = useState('');
  const [activeNameDraft, setActiveNameDraft] = useState(() => {
    const initial = loadInitialSettings();
    return getCompanionDisplayName(initial.companionId, initial.customNames);
  });
  const isEditingActiveInputRef = useRef(false);

  // Modals
  const [showWindowsModal, setShowWindowsModal] = useState(false);
  const [waitlistPlatform, setWaitlistPlatform] = useState<'macOS' | 'Linux' | null>(null);
  const [showCoffeeModal, setShowCoffeeModal] = useState(false);

  const [notificationStatus, setNotificationStatus] = useState<
    'default' | 'granted' | 'denied' | 'unsupported'
  >(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });

  const walkTimersRef = useRef<number[]>([]);

  const clearWalkTimers = useCallback(() => {
    walkTimersRef.current.forEach((t) => window.clearTimeout(t));
    walkTimersRef.current = [];
  }, []);

  const scheduleWalkTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    walkTimersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => clearWalkTimers, [clearWalkTimers]);

  const enabledReminders = useMemo(() => reminders.filter((r) => r.enabled), [reminders]);
  const currentCompanion = useMemo(
    () => COMPANION_PROFILES.find((p) => p.id === settings.companionId) ?? COMPANION_PROFILES[0],
    [settings.companionId]
  );

  const currentCompanionName = useMemo(
    () => getCompanionDisplayName(settings.companionId, settings.customNames),
    [settings.companionId, settings.customNames]
  );

  useEffect(() => {
    if (!isEditingActiveInputRef.current) {
      setActiveNameDraft(currentCompanionName);
    }
  }, [settings.companionId, currentCompanionName]);

  const nextReminder =
    enabledReminders.length > 0
      ? enabledReminders[activeReminderIndex % enabledReminders.length]
      : reminders[0];

  const totalCompletedToday = useMemo(
    () => reminders.reduce((sum, r) => sum + r.completedToday, 0),
    [reminders]
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_REMINDERS_KEY, JSON.stringify(reminders));
    } catch {
      // Ignore storage quota errors
    }
  }, [reminders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  const startReturnWalk = useCallback(() => {
    clearWalkTimers();
    setWalkPhase('walking-back');
    setMood('idle');
    scheduleWalkTimer(() => {
      setWalkPhase('resting');
    }, 1380);
  }, [clearWalkTimers, scheduleWalkTimer]);

  const triggerNudgeFor = useCallback(
    (item: ReminderItem, playAudio = true, autoReturnAfterMs: number | null = 6500) => {
      clearWalkTimers();
      setStageMessage(item.message);
      setStageCategory(item.category);
      setMood('idle');
      setWalkPhase('walking-in');

      // After 3 steps (1.35s), stop, ask the question, and play chime
      scheduleWalkTimer(() => {
        setWalkPhase('asking');
        setMood('nudging');

        if (playAudio && settings.soundEnabled) {
          playGentleChime('nudge');
        }

        if (
          settings.notificationsEnabled &&
          typeof window !== 'undefined' &&
          'Notification' in window &&
          Notification.permission === 'granted'
        ) {
          try {
            new Notification(`${currentCompanionName} · ${item.title}`, {
              body: item.message,
              silent: !settings.soundEnabled,
            });
          } catch {
            // Ignore notification creation issues in restricted iframes
          }
        }

        if (autoReturnAfterMs !== null) {
          scheduleWalkTimer(() => {
            setWalkPhase('walking-back');
            setMood('idle');
            scheduleWalkTimer(() => {
              setWalkPhase('resting');
            }, 1380);
          }, autoReturnAfterMs);
        }
      }, 1380);
    },
    [
      clearWalkTimers,
      currentCompanionName,
      scheduleWalkTimer,
      settings.notificationsEnabled,
      settings.soundEnabled,
    ]
  );

  // Welcome entrance: walk 3 steps in, ask, then walk back off-screen until reminder time
  useEffect(() => {
    const id = window.setTimeout(() => {
      setWalkPhase('walking-in');
      scheduleWalkTimer(() => {
        setWalkPhase('asking');
        setMood('nudging');
        scheduleWalkTimer(() => {
          setWalkPhase('walking-back');
          setMood('idle');
          scheduleWalkTimer(() => {
            setWalkPhase('resting');
          }, 1380);
        }, 6500);
      }, 1380);
    }, 350);
    return () => window.clearTimeout(id);
  }, [scheduleWalkTimer]);

  // Live 1-second timer tick
  useEffect(() => {
    if (!isTimerRunning || enabledReminders.length === 0) return;

    const id = window.setInterval(() => {
      setSecondsUntilNext((prev) => {
        if (prev > 1) return prev - 1;
        const fired = enabledReminders[activeReminderIndex % enabledReminders.length];
        if (fired) {
          triggerNudgeFor(fired, true, 9000);
          setIsPinned(true);
        }
        const nextIdx = (activeReminderIndex + 1) % enabledReminders.length;
        setActiveReminderIndex(nextIdx);
        return (enabledReminders[nextIdx]?.intervalMinutes ?? 30) * 60;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [activeReminderIndex, enabledReminders, isTimerRunning, triggerNudgeFor]);

  function handleCycleNudgeNow() {
    const pool = enabledReminders.length > 0 ? enabledReminders : reminders;
    const target = pool[activeReminderIndex % pool.length];
    if (!target) return;
    triggerNudgeFor(target, true, 6500);
    const nextIdx = (activeReminderIndex + 1) % pool.length;
    setActiveReminderIndex(nextIdx);
    setSecondsUntilNext((pool[nextIdx]?.intervalMinutes ?? 30) * 60);
  }

  function handleMarkDone() {
    clearWalkTimers();
    const currentItem =
      enabledReminders[activeReminderIndex % Math.max(1, enabledReminders.length)] ?? reminders[0];
    if (currentItem) {
      setReminders((prev) =>
        prev.map((r) =>
          r.id === currentItem.id ? { ...r, completedToday: r.completedToday + 1 } : r
        )
      );
    }
    setWalkPhase('asking');
    setStageMessage('Nice work. Back to your flow.');
    setMood('celebrating');
    if (settings.soundEnabled) {
      playGentleChime('done');
    }
    if (enabledReminders.length > 0) {
      const nextIdx = (activeReminderIndex + 1) % enabledReminders.length;
      setActiveReminderIndex(nextIdx);
      setSecondsUntilNext((enabledReminders[nextIdx]?.intervalMinutes ?? 30) * 60);
    }
    scheduleWalkTimer(() => {
      startReturnWalk();
    }, 900);
  }

  function handleSnoozeFiveMinutes() {
    clearWalkTimers();
    setSecondsUntilNext(5 * 60);
    setWalkPhase('asking');
    setStageMessage('Got it — I will walk back in 5 minutes.');
    setMood('idle');
    scheduleWalkTimer(() => {
      startReturnWalk();
    }, 900);
  }

  function handleSelectCompanion(id: CompanionId) {
    const chosen = COMPANION_PROFILES.find((p) => p.id === id);
    const displayName = getCompanionDisplayName(id, settings.customNames);
    setSettings((prev) => ({ ...prev, companionId: id }));
    if (chosen) {
      triggerNudgeFor(
        {
          id: `greeting-${id}`,
          title: displayName,
          message: chosen.defaultGreeting,
          intervalMinutes: 30,
          category: 'water',
          enabled: true,
          completedToday: 0,
        },
        false,
        5500
      );
    }
  }

  function handleRenameCompanion(id: CompanionId, rawName: string) {
    const cleaned = rawName.trim().slice(0, 24);
    const defaultName = COMPANION_PROFILES.find((p) => p.id === id)?.name ?? '';
    setSettings((prev) => {
      const nextNames = { ...(prev.customNames ?? {}) };
      if (!cleaned || cleaned === defaultName) {
        delete nextNames[id];
      } else {
        nextNames[id] = cleaned;
      }
      return { ...prev, customNames: nextNames };
    });
  }

  function handleToggleReminder(id: string) {
    setReminders((prev) => {
      const updated = prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r));
      const active = updated.filter((r) => r.enabled);
      if (active.length > 0) {
        setSecondsUntilNext(active[0].intervalMinutes * 60);
        setActiveReminderIndex(0);
      }
      return updated;
    });
  }

  function handleUpdateInterval(id: string, deltaMinutes: number) {
    setReminders((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const nextVal = Math.min(180, Math.max(5, r.intervalMinutes + deltaMinutes));
        return { ...r, intervalMinutes: nextVal };
      })
    );
  }

  function handleAddReminder(
    title: string,
    message: string,
    intervalMinutes: number,
    category: ReminderCategory
  ) {
    const newItem: ReminderItem = {
      id: `custom-${Date.now()}`,
      title,
      message,
      intervalMinutes,
      category,
      enabled: true,
      completedToday: 0,
      isCustom: true,
    };
    setReminders((prev) => [...prev, newItem]);
    triggerNudgeFor(newItem, true);
  }

  function handleDeleteReminder(id: string) {
    setReminders((prev) => prev.filter((r) => r.id !== id));
  }

  async function handleRequestNotifications() {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotificationStatus('unsupported');
      return;
    }
    if (Notification.permission === 'granted') {
      setSettings((prev) => ({ ...prev, notificationsEnabled: !prev.notificationsEnabled }));
      setNotificationStatus('granted');
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      setNotificationStatus(perm);
      setSettings((prev) => ({ ...prev, notificationsEnabled: perm === 'granted' }));
    } catch {
      setNotificationStatus('denied');
    }
  }

  function handleToggleTimer() {
    setIsTimerRunning((prev) => {
      const next = !prev;
      setMood(next ? 'idle' : 'paused');
      return next;
    });
  }

  return (
    <div className="min-h-screen ios-wallpaper text-[#0F172A]">
      {/* Strict 3-Zone Top Bar Contract — iOS Frosted Vibrancy Bar */}
      <header className="sticky top-0 z-30 ios-glass-nav">
        <div className="max-w-[1160px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-base font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
          >
            Reminder Companion
          </a>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-7 text-sm font-medium text-[#475569]">
            <a href="#top" className="hover:text-[#0066E6] transition-colors whitespace-nowrap shrink-0">
              Preview
            </a>
            <a href="#routines" className="hover:text-[#0066E6] transition-colors whitespace-nowrap shrink-0">
              Routines
            </a>
            <a href="#companions" className="hover:text-[#0066E6] transition-colors whitespace-nowrap shrink-0">
              Companions
            </a>
            <a href="#windows" className="hover:text-[#0066E6] transition-colors whitespace-nowrap shrink-0">
              Windows App
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setShowWindowsModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0066E6] px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_16px_rgba(0,102,230,0.22)] transition-colors hover:bg-[#0055C4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007AFF] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <WindowsLogoIcon className="w-3.5 h-3.5" />
            Download for Windows
          </button>
        </div>
      </header>

      <main id="top">
        {/* Hero Section: iOS Frosted Glass & Ambient Luminous Depth */}
        <section className="py-14 sm:py-20">
          <div className="max-w-[1160px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Left Column: Core Headline, Value Prop & Platform Buttons */}
              <div className="lg:col-span-6 flex flex-col justify-center">
                <h1 className="font-display text-[clamp(2.5rem,4.6vw,3.9rem)] font-extrabold leading-[1.06] tracking-[-0.03em]">
                  <span className="block text-[#0F172A]">Small reminders.</span>
                  <span className="block text-[#0066E6]">Better you.</span>
                </h1>

                <p className="mt-6 max-w-[49ch] text-base sm:text-[17px] leading-[1.65] text-[#475569]">
                  Meet your tiny desktop companion — friendly animated characters that walk in to nudge you to drink water, stretch, or rest your eyes, then step away without breaking your flow.
                </p>

                {/* Primary CTA Row */}
                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => setShowWindowsModal(true)}
                    className="inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#0066E6] px-6 py-3.5 text-[15px] font-bold text-white shadow-[0_14px_30px_rgba(0,102,230,0.26)] transition-all hover:bg-[#0055C4] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007AFF] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <WindowsLogoIcon className="w-4 h-4" />
                    Download for Windows
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowCoffeeModal(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl ios-glass px-5 py-3.5 text-[15px] font-medium text-[#0F172A] transition-colors hover:bg-white/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007AFF] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Buy me a coffee</span>
                    <Coffee className="w-4 h-4 text-[#0066E6]" aria-hidden="true" />
                  </button>
                </div>

                {/* Secondary Platform Row (macOS / Linux coming soon) */}
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-[440px]">
                  <button
                    type="button"
                    onClick={() => setWaitlistPlatform('macOS')}
                    className="flex items-center justify-between gap-3 rounded-2xl ios-glass px-4 py-3 text-sm text-[#475569] transition-colors hover:bg-white/80 hover:text-[#0F172A] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2.5 font-medium text-[#0F172A] whitespace-nowrap">
                      <AppleLogoIcon className="w-4 h-4 text-[#475569]" />
                      macOS
                    </span>
                    <span className="text-xs text-[#64748B] whitespace-nowrap">Coming soon</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setWaitlistPlatform('Linux')}
                    className="flex items-center justify-between gap-3 rounded-2xl ios-glass px-4 py-3 text-sm text-[#475569] transition-colors hover:bg-white/80 hover:text-[#0F172A] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2.5 font-medium text-[#0F172A] whitespace-nowrap">
                      <LinuxLogoIcon className="w-4 h-4 text-[#475569]" />
                      Linux
                    </span>
                    <span className="text-xs text-[#64748B] whitespace-nowrap">Coming soon</span>
                  </button>
                </div>

                <p className="mt-6 text-xs text-[#475569] tracking-[0.01em]">
                  Windows available now <span aria-hidden="true" className="mx-1.5">·</span> Mac &amp; Linux coming soon <span aria-hidden="true" className="mx-1.5">·</span> v0.1.0
                </p>
              </div>

              {/* Right Column: Live Interactive Desktop Stage */}
              <div className="lg:col-span-6 flex">
                <DesktopStage
                  companionId={settings.companionId}
                  companionName={currentCompanionName}
                  defaultCompanionName={currentCompanion.name}
                  mood={mood}
                  walkPhase={walkPhase}
                  message={stageMessage}
                  category={stageCategory}
                  isPinned={isPinned}
                  secondsUntilNext={secondsUntilNext}
                  nextReminderTitle={nextReminder?.title ?? 'Water break'}
                  isTimerRunning={isTimerRunning}
                  onTriggerNudge={handleCycleNudgeNow}
                  onMarkDone={handleMarkDone}
                  onSnooze={handleSnoozeFiveMinutes}
                  onTogglePin={() => setIsPinned((prev) => !prev)}
                  onRenameCompanion={(next) => handleRenameCompanion(settings.companionId, next)}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Live Routine Studio */}
        <RoutineStudio
          reminders={reminders}
          settings={settings}
          isTimerRunning={isTimerRunning}
          secondsUntilNext={secondsUntilNext}
          nextReminderTitle={nextReminder?.title ?? 'Water break'}
          totalCompletedToday={totalCompletedToday}
          notificationStatus={notificationStatus}
          onToggleReminder={handleToggleReminder}
          onUpdateInterval={handleUpdateInterval}
          onPreviewReminder={(item) => triggerNudgeFor(item, true)}
          onAddReminder={handleAddReminder}
          onDeleteReminder={handleDeleteReminder}
          onToggleTimerRunning={handleToggleTimer}
          onNudgeNow={handleCycleNudgeNow}
          onToggleSound={() => setSettings((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))}
          onTestChime={() => playGentleChime('nudge')}
          onRequestNotifications={handleRequestNotifications}
        />

        {/* Companions Selector Section */}
        <section id="companions" className="py-20 border-t border-white/65">
          <div className="max-w-[1160px] mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-[#475569] mb-2">
                  Animated desktop buddies · Indian, Chinese, modern &amp; pet styles
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                  Choose who walks onto your screen.
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#475569]">
                  Select any companion to preview their live break animations on the stage and bundle them into your Windows download.
                </p>
              </div>

              <div className="inline-flex items-center gap-1 rounded-xl ios-glass-inset p-1 self-start md:self-auto shrink-0">
                {(
                  [
                    { id: 'all', label: `All (${COMPANION_PROFILES.length})` },
                    { id: 'cutout', label: 'Cutout avatars' },
                    { id: 'illustrated', label: 'Illustrated' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCompanionFilter(tab.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      companionFilter === tab.id
                        ? 'bg-white text-[#0F172A] shadow-[0_2px_8px_rgba(15,35,66,0.10)]'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl ios-glass px-4 py-3">
              <div className="text-xs text-[#475569]">
                Selected avatar name:{' '}
                <span className="font-semibold text-[#0F172A]">{currentCompanionName}</span>
                {currentCompanionName !== currentCompanion.name && (
                  <span className="ml-1.5 text-[#64748B]">(default: {currentCompanion.name})</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="active-avatar-name-input" className="sr-only">
                  Rename active avatar
                </label>
                <input
                  id="active-avatar-name-input"
                  type="text"
                  maxLength={24}
                  value={activeNameDraft}
                  onFocus={() => {
                    isEditingActiveInputRef.current = true;
                  }}
                  onChange={(e) => {
                    const val = e.target.value;
                    setActiveNameDraft(val);
                    handleRenameCompanion(settings.companionId, val);
                  }}
                  onBlur={() => {
                    isEditingActiveInputRef.current = false;
                    setActiveNameDraft(
                      activeNameDraft.trim() ? activeNameDraft.trim() : currentCompanion.name
                    );
                  }}
                  placeholder={currentCompanion.name}
                  className="w-44 rounded-xl border border-white/85 bg-white/75 px-3 py-1.5 text-xs font-medium text-[#0F172A] placeholder:text-[#64748B] focus:border-[#007AFF] focus:bg-white focus:outline-none"
                />
                {currentCompanionName !== currentCompanion.name && (
                  <button
                    type="button"
                    onClick={() => {
                      handleRenameCompanion(settings.companionId, '');
                      setActiveNameDraft(currentCompanion.name);
                    }}
                    className="inline-flex items-center gap-1 rounded-xl bg-white/75 border border-white/85 px-2.5 py-1.5 text-xs font-medium text-[#334155] hover:bg-white hover:text-[#0F172A] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    Reset
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {COMPANION_PROFILES.filter((profile) => {
                if (companionFilter === 'cutout') return isCutoutCompanion(profile.id);
                if (companionFilter === 'illustrated') return !isCutoutCompanion(profile.id);
                return true;
              }).map((profile) => {
                const selected = settings.companionId === profile.id;
                const displayName = getCompanionDisplayName(profile.id, settings.customNames);
                const isEditingThisCard = editingCardId === profile.id;
                return (
                  <div
                    key={profile.id}
                    className={`group text-left rounded-[24px] p-5 transition-all ${
                      selected
                        ? 'ios-glass-strong ring-2 ring-[#007AFF]/70'
                        : 'ios-glass hover:bg-white/75'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectCompanion(profile.id)}
                      className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007AFF] rounded-2xl cursor-pointer"
                    >
                      <div className="h-52 flex items-end justify-center rounded-2xl ios-glass-inset stage-dot-grid overflow-hidden px-3 pt-3">
                        <CompanionCharacter
                          companionId={profile.id}
                          mood={selected ? 'nudging' : 'idle'}
                          category={stageCategory}
                          className="w-36 h-48 transition-transform duration-200 group-hover:-translate-y-1"
                        />
                      </div>
                    </button>
                    <div className="mt-4">
                      {isEditingThisCard ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleRenameCompanion(profile.id, cardNameDraft);
                            setEditingCardId(null);
                          }}
                          className="flex items-center gap-1.5"
                        >
                          <label htmlFor={`rename-${profile.id}`} className="sr-only">
                            Rename {profile.name}
                          </label>
                          <input
                            id={`rename-${profile.id}`}
                            type="text"
                            maxLength={24}
                            autoFocus
                            value={cardNameDraft}
                            onChange={(e) => setCardNameDraft(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Escape') setEditingCardId(null);
                            }}
                            placeholder={profile.name}
                            className="min-w-0 flex-1 rounded-xl border border-white/90 bg-white/85 px-2.5 py-1 text-xs font-semibold text-[#0F172A] focus:border-[#007AFF] focus:bg-white focus:outline-none"
                          />
                          <button
                            type="submit"
                            aria-label="Save name"
                            className="rounded-lg bg-[#0066E6] p-1 text-white hover:bg-[#0055C4] cursor-pointer shrink-0"
                          >
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label="Cancel rename"
                            onClick={() => setEditingCardId(null)}
                            className="rounded-lg p-1 text-[#475569] hover:bg-white/80 hover:text-[#0F172A] cursor-pointer shrink-0"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </form>
                      ) : (
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <button
                              type="button"
                              onClick={() => handleSelectCompanion(profile.id)}
                              className="text-base font-bold text-[#0F172A] truncate cursor-pointer text-left"
                            >
                              {displayName}
                            </button>
                            <button
                              type="button"
                              aria-label={`Rename ${displayName}`}
                              title={`Rename ${displayName}`}
                              onClick={() => {
                                setEditingCardId(profile.id);
                                setCardNameDraft(displayName);
                              }}
                              className="rounded-lg p-1 text-[#64748B] hover:bg-white/80 hover:text-[#0066E6] transition-colors cursor-pointer shrink-0"
                            >
                              <Pencil className="w-3 h-3" aria-hidden="true" />
                            </button>
                          </div>
                          <span className={`text-xs font-medium truncate ${selected ? 'text-[#0066E6]' : 'text-[#64748B]'}`}>
                            {selected ? 'Active' : profile.role}
                          </span>
                        </div>
                      )}
                      <p className="mt-2 text-xs leading-relaxed text-[#475569]">{profile.tagline}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Windows Desktop Configuration & Spec Section */}
        <WindowsPlatformSection
          settings={settings}
          companionName={currentCompanionName}
          isPinned={isPinned}
          onChangeCorner={(dockCorner: DockCorner) => setSettings((prev) => ({ ...prev, dockCorner }))}
          onChangeScale={(scale: CompanionScale) => setSettings((prev) => ({ ...prev, scale }))}
          onTogglePin={() => setIsPinned((prev) => !prev)}
          onOpenDownload={() => setShowWindowsModal(true)}
        />
      </main>

      {/* Quiet Frosted Footer */}
      <footer className="border-t border-white/70 bg-white/35 backdrop-blur-lg py-10">
        <div className="max-w-[1160px] mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#475569]">
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-sm text-[#0F172A]">Reminder Companion</span>
            <span aria-hidden="true">·</span>
            <span>Small reminders for calmer Windows workdays</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setShowWindowsModal(true)}
              className="hover:text-[#0066E6] transition-colors cursor-pointer"
            >
              Windows Download
            </button>
            <button
              type="button"
              onClick={() => setShowCoffeeModal(true)}
              className="hover:text-[#0066E6] transition-colors cursor-pointer"
            >
              Buy me a coffee
            </button>
            <button
              type="button"
              onClick={() => {
                setReminders(DEFAULT_REMINDERS);
                setSettings(DEFAULT_SETTINGS);
                setStageMessage('Hey! Time for a water break?');
                setStageCategory('water');
              }}
              className="hover:text-[#0066E6] transition-colors cursor-pointer"
            >
              Reset defaults
            </button>
          </div>
        </div>
      </footer>

      {/* Live Pinned Floating Companion Overlay */}
      <FloatingCompanion
        visible={isPinned}
        companionId={settings.companionId}
        companionName={currentCompanionName}
        mood={mood}
        walkPhase={walkPhase}
        message={stageMessage}
        category={stageCategory}
        dockCorner={settings.dockCorner}
        scale={settings.scale}
        onMarkDone={handleMarkDone}
        onSnooze={handleSnoozeFiveMinutes}
        onClose={() => setIsPinned(false)}
        onNudgeClick={handleCycleNudgeNow}
      />

      {/* Modals */}
      <WindowsDownloadModal
        open={showWindowsModal}
        reminders={reminders}
        settings={settings}
        onClose={() => setShowWindowsModal(false)}
      />
      <WaitlistModal platform={waitlistPlatform} onClose={() => setWaitlistPlatform(null)} />
      <CoffeeModal open={showCoffeeModal} onClose={() => setShowCoffeeModal(false)} />
    </div>
  );
}
