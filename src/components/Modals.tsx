import { FormEvent, useState } from 'react';
import { Check, Coffee, Download, FileCode2, Monitor, X } from 'lucide-react';
import { getCompanionDisplayName } from '../data/defaults';
import { DesktopSettings, ReminderItem } from '../types/companion';
import { CUTOUT_COMPANION_ASSETS, getTransparentCutout } from '../utils/chromaKey';
import {
  generatePortableWindowsHta,
  generateWindowsBatchLauncher,
  generateWindowsPowerShellApp,
  triggerFileDownload,
} from '../utils/windowsGenerator';

interface WindowsDownloadModalProps {
  open: boolean;
  reminders: ReminderItem[];
  settings: DesktopSettings;
  onClose: () => void;
}

export function WindowsDownloadModal({
  open,
  reminders,
  settings,
  onClose,
}: WindowsDownloadModalProps) {
  const [downloadedBundle, setDownloadedBundle] = useState<'wpf' | 'hta' | null>(null);

  if (!open) return null;

  const companionDisplayName = getCompanionDisplayName(settings.companionId, settings.customNames);
  const activeCount = reminders.filter((r) => r.enabled).length;

  async function resolveCompanionSprites(): Promise<Record<string, string> | null> {
    const cutout = CUTOUT_COMPANION_ASSETS[settings.companionId];
    if (!cutout) return null;

    const entries: Array<[string, string]> = [
      ['waterWalk', cutout.standing],
      ['water', cutout.drinking],
      ['walk', cutout.handsFree ?? cutout.standing],
      ['custom', cutout.poses?.custom ?? cutout.handsFree ?? cutout.standing],
    ];

    if (cutout.poses?.eyes) entries.push(['eyes', cutout.poses.eyes]);
    if (cutout.poses?.posture) entries.push(['posture', cutout.poses.posture]);
    if (cutout.poses?.stretch) entries.push(['stretch', cutout.poses.stretch]);
    if (cutout.poses?.breath) entries.push(['breath', cutout.poses.breath]);

    const resolved: Record<string, string> = {};
    await Promise.all(
      entries.map(async ([key, src]) => {
        try {
          resolved[key] = await getTransparentCutout(src, 260);
        } catch {
          // Skip unavailable pose
        }
      })
    );

    return Object.keys(resolved).length > 0 ? resolved : null;
  }

  async function handleDownloadWpfOverlay() {
    const sprites = await resolveCompanionSprites();
    const psScript = generateWindowsPowerShellApp(reminders, settings, sprites);
    const batLauncher = generateWindowsBatchLauncher();
    triggerFileDownload('ReminderCompanion-Windows.ps1', psScript, 'text/plain;charset=utf-8');
    window.setTimeout(() => {
      triggerFileDownload('Launch-ReminderCompanion.bat', batLauncher, 'text/plain;charset=utf-8');
    }, 240);
    setDownloadedBundle('wpf');
  }

  async function handleDownloadPortableHta() {
    const sprites = await resolveCompanionSprites();
    const htaContent = generatePortableWindowsHta(reminders, settings, sprites);
    triggerFileDownload('ReminderCompanion-Portable.hta', htaContent, 'application/hta;charset=utf-8');
    setDownloadedBundle('hta');
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="win-download-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/28 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-[28px] ios-glass-strong p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#475569]">Windows 10 &amp; 11 · v0.1.0 · Pre-configured with your setup</p>
            <h3 id="win-download-title" className="mt-1 text-xl font-bold text-[#0F172A]">
              Download Reminder Companion for Windows
            </h3>
          </div>
          <button
            type="button"
            aria-label="Close download modal"
            onClick={onClose}
            className="rounded-xl p-2 text-[#475569] hover:bg-white/80 hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-3 text-sm text-[#475569]">
          Bundled with <span className="text-[#0F172A] font-semibold">{companionDisplayName}</span>,{' '}
          <span className="text-[#0F172A] font-semibold tabular-nums">{activeCount}</span> active{' '}
          {activeCount === 1 ? 'routine' : 'routines'}, docked{' '}
          <span className="text-[#0F172A] font-semibold">{settings.dockCorner.replace('-', ' ')}</span>.
        </p>

        <div className="mt-6 space-y-3">
          {/* Option 1: Native WPF Overlay */}
          <div className="rounded-2xl bg-white/75 border border-white/90 p-4 shadow-[0_4px_14px_rgba(15,35,66,0.04)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Monitor className="w-4 h-4 text-[#007AFF]" aria-hidden="true" />
                  <span className="text-sm font-semibold text-[#0F172A]">
                    Native Windows Floating Overlay
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#475569]">
                  Borderless always-on-top WPF window + System Tray menu. Downloads{' '}
                  <span className="font-mono text-[#0F172A]">ReminderCompanion-Windows.ps1</span> and{' '}
                  <span className="font-mono text-[#0F172A]">Launch-ReminderCompanion.bat</span>.
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadWpfOverlay}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0066E6] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_6px_16px_rgba(0,102,230,0.22)] hover:bg-[#0055C4] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                Download Overlay
              </button>
            </div>
          </div>

          {/* Option 2: Single-file Portable HTA */}
          <div className="rounded-2xl bg-white/55 border border-white/80 p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <FileCode2 className="w-4 h-4 text-[#475569]" aria-hidden="true" />
                  <span className="text-sm font-semibold text-[#0F172A]">
                    Single-File Portable Desktop App
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#475569]">
                  Zero-setup standalone Windows desktop window (<span className="font-mono text-[#0F172A]">.hta</span>). Just double-click to start your live countdown.
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadPortableHta}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/85 border border-white px-4 py-2.5 text-xs font-medium text-[#0F172A] shadow-[0_2px_8px_rgba(15,35,66,0.05)] hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                Download .hta
              </button>
            </div>
          </div>
        </div>

        {downloadedBundle && (
          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#34C759]/35 bg-[#34C759]/12 px-4 py-3 text-xs text-[#14532D]">
            <Check className="w-4 h-4 shrink-0 mt-0.5 text-[#16A34A]" aria-hidden="true" />
            <p className="leading-relaxed">
              {downloadedBundle === 'wpf'
                ? 'Downloaded! Keep both files in the same folder and double-click Launch-ReminderCompanion.bat. To launch on Windows boot, place a shortcut in Win+R → shell:startup.'
                : 'Downloaded! Double-click ReminderCompanion-Portable.hta on Windows 10 or 11 to open your companion window.'}
            </p>
          </div>
        )}

        <div className="mt-5 pt-4 border-t border-white/75 flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
          <span>No installer required · Runs 100% locally</span>
          <span>Zero background telemetry</span>
        </div>
      </div>
    </div>
  );
}

interface WaitlistModalProps {
  platform: 'macOS' | 'Linux' | null;
  onClose: () => void;
}

export function WaitlistModal({ platform, onClose }: WaitlistModalProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!platform) return null;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleaned = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setError('Enter a valid email address so we can notify you.');
      return;
    }
    setError('');
    setSubmitted(true);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="waitlist-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/28 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[28px] ios-glass-strong p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#475569]">{platform} build · In development</p>
            <h3 id="waitlist-title" className="mt-1 text-lg font-bold text-[#0F172A]">
              Get notified when {platform} ships
            </h3>
          </div>
          <button
            type="button"
            aria-label="Close waitlist modal"
            onClick={onClose}
            className="rounded-xl p-2 text-[#475569] hover:bg-white/80 hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {submitted ? (
          <div className="mt-5 rounded-2xl border border-[#34C759]/35 bg-[#34C759]/12 p-4 text-sm text-[#14532D]">
            You are on the {platform} release list ({email}). We will send a single quiet email when v0.2 lands.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-3">
            <label htmlFor="waitlist-email" className="block text-xs font-medium text-[#334155]">
              Email address
            </label>
            <input
              id="waitlist-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              className="w-full rounded-xl border border-white/90 bg-white/80 px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#007AFF] focus:bg-white focus:outline-none"
            />
            {error && <p className="text-xs text-[#DC2626]">{error}</p>}
            <button
              type="submit"
              className="w-full rounded-xl bg-[#0066E6] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(0,102,230,0.22)] hover:bg-[#0055C4] transition-colors cursor-pointer"
            >
              Notify me for {platform}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

interface CoffeeModalProps {
  open: boolean;
  onClose: () => void;
}

export function CoffeeModal({ open, onClose }: CoffeeModalProps) {
  const [cups, setCups] = useState<1 | 3 | 5>(3);
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);

  if (!open) return null;

  function handleSupport(e: FormEvent) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="coffee-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/28 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[28px] ios-glass-strong p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Coffee className="w-5 h-5 text-[#007AFF]" aria-hidden="true" />
            <h3 id="coffee-title" className="text-lg font-bold text-[#0F172A]">
              Support this tiny indie app
            </h3>
          </div>
          <button
            type="button"
            aria-label="Close support modal"
            onClick={onClose}
            className="rounded-xl p-2 text-[#475569] hover:bg-white/80 hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
          Reminder Companion is free, local-first, and built without subscriptions or ads. Every coffee funds new animated characters and macOS/Linux builds.
        </p>

        {sent ? (
          <div className="mt-5 rounded-2xl border border-[#34C759]/35 bg-[#34C759]/12 p-4 text-sm text-[#14532D]">
            Thank you for pledging {cups} {cups === 1 ? 'coffee' : 'coffees'} (${cups * 4}). Your kindness keeps small, calm desktop software alive.
          </div>
        ) : (
          <form onSubmit={handleSupport} className="mt-5 space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {([1, 3, 5] as const).map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setCups(count)}
                  className={`rounded-xl border py-2.5 text-sm font-semibold tabular-nums transition-all cursor-pointer ${
                    cups === count
                      ? 'border-[#007AFF] bg-[#0066E6]/12 text-[#0055C4]'
                      : 'border-white/85 bg-white/65 text-[#334155] hover:bg-white'
                  }`}
                >
                  {count} × $4
                </button>
              ))}
            </div>

            <div>
              <label htmlFor="coffee-note" className="block text-xs font-medium text-[#334155] mb-1.5">
                Optional note or character request
              </label>
              <input
                id="coffee-note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g., Add a sleepy shiba inu next!"
                className="w-full rounded-xl border border-white/90 bg-white/80 px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#007AFF] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#0066E6] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(0,102,230,0.22)] hover:bg-[#0055C4] transition-colors cursor-pointer"
            >
              Send {cups} {cups === 1 ? 'coffee' : 'coffees'} (${cups * 4})
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
