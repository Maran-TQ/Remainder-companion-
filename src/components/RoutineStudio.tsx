import { FormEvent, useState } from 'react';
import {
  Bell,
  BellOff,
  Minus,
  Pause,
  Play,
  Plus,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DesktopSettings, ReminderCategory, ReminderItem } from '../types/companion';

interface RoutineStudioProps {
  reminders: ReminderItem[];
  settings: DesktopSettings;
  isTimerRunning: boolean;
  secondsUntilNext: number;
  nextReminderTitle: string;
  totalCompletedToday: number;
  notificationStatus: 'default' | 'granted' | 'denied' | 'unsupported';
  onToggleReminder: (id: string) => void;
  onUpdateInterval: (id: string, deltaMinutes: number) => void;
  onPreviewReminder: (item: ReminderItem) => void;
  onAddReminder: (title: string, message: string, intervalMinutes: number, category: ReminderCategory) => void;
  onDeleteReminder: (id: string) => void;
  onToggleTimerRunning: () => void;
  onNudgeNow: () => void;
  onToggleSound: () => void;
  onTestChime: () => void;
  onRequestNotifications: () => void;
}

function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function RoutineStudio({
  reminders,
  settings,
  isTimerRunning,
  secondsUntilNext,
  nextReminderTitle,
  totalCompletedToday,
  notificationStatus,
  onToggleReminder,
  onUpdateInterval,
  onPreviewReminder,
  onAddReminder,
  onDeleteReminder,
  onToggleTimerRunning,
  onNudgeNow,
  onToggleSound,
  onTestChime,
  onRequestNotifications,
}: RoutineStudioProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [intervalMinutes, setIntervalMinutes] = useState(40);
  const [category, setCategory] = useState<ReminderCategory>('custom');
  const [formError, setFormError] = useState('');

  const activeCount = reminders.filter((r) => r.enabled).length;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedMsg = message.trim();
    if (!trimmedTitle || !trimmedMsg) {
      setFormError('Enter both a reminder label and a short nudge message.');
      return;
    }
    const clampedInterval = Math.min(180, Math.max(1, Number(intervalMinutes) || 30));
    onAddReminder(trimmedTitle, trimmedMsg, clampedInterval, category);
    setTitle('');
    setMessage('');
    setIntervalMinutes(40);
    setCategory('custom');
    setFormError('');
    setShowAddForm(false);
  }

  return (
    <section id="routines" className="py-20 border-t border-white/65">
      <div className="max-w-[1160px] mx-auto px-6">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-medium text-[#475569] mb-2">
            Live routine studio · Changes sync to your Windows download
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            Set your cadence once. Stay in flow all day.
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#475569]">
            Turn individual habits on or off, tune intervals down to the minute, and preview any nudge directly on your companion.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Editable Routine List */}
          <div className="lg:col-span-7 rounded-[24px] ios-glass overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/70">
              <div className="text-sm font-semibold text-[#0F172A]">
                Daily nudges
                <span className="ml-2 font-normal text-[#64748B]">
                  · {activeCount} of {reminders.length} active
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowAddForm((prev) => !prev);
                  setFormError('');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/75 backdrop-blur-md border border-white/85 px-3 py-1.5 text-xs font-medium text-[#0F172A] shadow-[0_2px_8px_rgba(15,35,66,0.05)] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007AFF] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                {showAddForm ? 'Close form' : 'Add reminder'}
              </button>
            </div>

            {showAddForm && (
              <form onSubmit={handleSubmit} className="px-6 py-5 border-b border-white/70 bg-white/45 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label htmlFor="rem-title" className="block text-xs font-medium text-[#334155] mb-1.5">
                      Reminder name
                    </label>
                    <input
                      id="rem-title"
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g., Wrist stretch"
                      maxLength={42}
                      className="w-full rounded-xl border border-white/85 bg-white/80 px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#007AFF] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="rem-interval" className="block text-xs font-medium text-[#334155] mb-1.5">
                      Every (min)
                    </label>
                    <input
                      id="rem-interval"
                      type="number"
                      min={1}
                      max={180}
                      value={intervalMinutes}
                      onChange={(e) => setIntervalMinutes(Number(e.target.value))}
                      className="w-full rounded-xl border border-white/85 bg-white/80 px-3 py-2 text-sm font-mono tabular-nums text-[#0F172A] focus:border-[#007AFF] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="rem-msg" className="block text-xs font-medium text-[#334155] mb-1.5">
                    Companion message
                  </label>
                  <input
                    id="rem-msg"
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="e.g., Roll your wrists for 15 seconds?"
                    maxLength={96}
                    className="w-full rounded-xl border border-white/85 bg-white/80 px-3 py-2 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#007AFF] focus:bg-white focus:outline-none"
                  />
                </div>

                {formError && <p className="text-xs text-[#DC2626]">{formError}</p>}

                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-[#475569]">
                    <label htmlFor="rem-cat">Type</label>
                    <select
                      id="rem-cat"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as ReminderCategory)}
                      className="rounded-lg border border-white/85 bg-white/85 px-2.5 py-1.5 text-xs text-[#0F172A] focus:border-[#007AFF] focus:outline-none"
                    >
                      <option value="water">Hydration</option>
                      <option value="eyes">Eye rest</option>
                      <option value="posture">Posture</option>
                      <option value="stretch">Stretch</option>
                      <option value="breath">Breathing</option>
                      <option value="custom">General</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#0066E6] px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_16px_rgba(0,102,230,0.22)] transition-colors hover:bg-[#0055C4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007AFF] whitespace-nowrap cursor-pointer"
                  >
                    Save reminder
                  </button>
                </div>
              </form>
            )}

            <ul className="divide-y divide-white/60">
              {reminders.map((item) => (
                <li
                  key={item.id}
                  className={`px-6 py-4 transition-colors ${item.enabled ? 'bg-transparent' : 'bg-white/25'}`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0">
                      {/* Iconic iOS Switch */}
                      <button
                        type="button"
                        role="switch"
                        aria-checked={item.enabled}
                        aria-label={`Toggle ${item.title}`}
                        onClick={() => onToggleReminder(item.id)}
                        className={`mt-0.5 relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007AFF] cursor-pointer ${
                          item.enabled
                            ? 'bg-[#34C759] border-[#2FB350]'
                            : 'bg-[#CBD5E1]/80 border-[#CBD5E1]'
                        }`}
                      >
                        <span
                          className={`inline-block h-4.5 w-4.5 rounded-full bg-white shadow-[0_2px_6px_rgba(15,23,42,0.18)] transition-transform ${
                            item.enabled ? 'translate-x-5.5' : 'translate-x-0.5'
                          }`}
                        />
                      </button>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-sm font-semibold ${item.enabled ? 'text-[#0F172A]' : 'text-[#64748B]'}`}>
                            {item.title}
                          </span>
                          <span className="text-xs text-[#64748B] tabular-nums">
                            · {item.completedToday} done today
                          </span>
                        </div>
                        <p className={`mt-0.5 text-sm truncate ${item.enabled ? 'text-[#475569]' : 'text-[#94A3B8]'}`}>
                          “{item.message}”
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      <div className="inline-flex items-center rounded-xl ios-glass-inset">
                        <button
                          type="button"
                          aria-label={`Decrease interval for ${item.title}`}
                          onClick={() => onUpdateInterval(item.id, -5)}
                          className="p-2 text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span className="px-2 text-xs font-mono tabular-nums text-[#0F172A] min-w-[52px] text-center">
                          {item.intervalMinutes}m
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase interval for ${item.title}`}
                          onClick={() => onUpdateInterval(item.id, 5)}
                          className="p-2 text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onPreviewReminder(item)}
                        className="rounded-xl bg-white/75 backdrop-blur-md border border-white/85 px-3 py-2 text-xs font-medium text-[#0F172A] shadow-[0_2px_8px_rgba(15,35,66,0.04)] transition-colors hover:bg-white whitespace-nowrap cursor-pointer"
                      >
                        Preview
                      </button>

                      {item.isCustom && (
                        <button
                          type="button"
                          aria-label={`Delete ${item.title}`}
                          onClick={() => onDeleteReminder(item.id)}
                          className="rounded-xl bg-white/70 border border-white/85 p-2 text-[#64748B] transition-colors hover:bg-white hover:text-[#DC2626] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Right: Live Session Timer & Audio / Notification Controls */}
          <div className="lg:col-span-5 rounded-[24px] ios-glass p-6 space-y-6">
            <div>
              <p className="text-xs font-medium text-[#475569]">Next gentle nudge</p>
              <div className="mt-1.5 flex items-baseline justify-between gap-4">
                <span className="font-mono text-4xl font-semibold tracking-tight text-[#0F172A] tabular-nums">
                  {activeCount > 0 ? formatCountdown(secondsUntilNext) : '--:--'}
                </span>
                <span className="text-xs font-semibold text-[#0066E6] truncate max-w-[160px]">
                  {activeCount > 0 ? (isTimerRunning ? nextReminderTitle : 'Paused') : 'No active routines'}
                </span>
              </div>
              <p className="mt-2 text-xs text-[#64748B] tabular-nums">
                Completed today: <strong className="text-[#0F172A] font-semibold">{totalCompletedToday}</strong> healthy pauses
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={activeCount === 0}
                onClick={onToggleTimerRunning}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0066E6] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(0,102,230,0.22)] transition-colors hover:bg-[#0055C4] disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007AFF] whitespace-nowrap cursor-pointer"
              >
                {isTimerRunning ? (
                  <>
                    <Pause className="w-4 h-4" aria-hidden="true" />
                    Pause timer
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" aria-hidden="true" />
                    Resume timer
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onNudgeNow}
                className="rounded-xl bg-white/75 backdrop-blur-md border border-white/85 px-4 py-2.5 text-sm font-medium text-[#0F172A] shadow-[0_2px_8px_rgba(15,35,66,0.05)] transition-colors hover:bg-white whitespace-nowrap cursor-pointer"
              >
                Nudge now
              </button>
            </div>

            <div className="h-px bg-white/70" />

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0F172A]">Soft chime</p>
                  <p className="text-xs text-[#64748B]">Low-volume harmonic tone when a nudge arrives</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={onTestChime}
                    className="rounded-xl bg-white/75 border border-white/85 px-2.5 py-1.5 text-xs font-medium text-[#334155] hover:bg-white hover:text-[#0F172A] transition-colors cursor-pointer"
                  >
                    Test
                  </button>
                  <button
                    type="button"
                    onClick={onToggleSound}
                    aria-label={settings.soundEnabled ? 'Mute sound' : 'Unmute sound'}
                    className={`rounded-xl border p-2 transition-colors cursor-pointer ${
                      settings.soundEnabled
                        ? 'border-[#0066E6]/25 bg-[#0066E6]/12 text-[#0066E6]'
                        : 'border-white/85 bg-white/65 text-[#64748B]'
                    }`}
                  >
                    {settings.soundEnabled ? (
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <VolumeX className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0F172A]">Desktop alerts</p>
                  <p className="text-xs text-[#64748B]">
                    {notificationStatus === 'granted' && settings.notificationsEnabled
                      ? 'System notifications active while tab is open'
                      : notificationStatus === 'denied'
                        ? 'Blocked in browser settings'
                        : 'Send subtle OS notifications from this browser'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onRequestNotifications}
                  disabled={notificationStatus === 'unsupported' || notificationStatus === 'denied'}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                    settings.notificationsEnabled && notificationStatus === 'granted'
                      ? 'border-[#0066E6]/25 bg-[#0066E6]/12 text-[#0055C4]'
                      : 'border-white/85 bg-white/75 text-[#0F172A] hover:bg-white'
                  }`}
                >
                  {settings.notificationsEnabled && notificationStatus === 'granted' ? (
                    <>
                      <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                      Enabled
                    </>
                  ) : (
                    <>
                      <BellOff className="w-3.5 h-3.5" aria-hidden="true" />
                      Enable
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
