import { Download, Pin } from 'lucide-react';
import { CompanionScale, DesktopSettings, DockCorner } from '../types/companion';

interface WindowsPlatformSectionProps {
  settings: DesktopSettings;
  companionName: string;
  isPinned: boolean;
  onChangeCorner: (corner: DockCorner) => void;
  onChangeScale: (scale: CompanionScale) => void;
  onTogglePin: () => void;
  onOpenDownload: () => void;
}

const CORNERS: { id: DockCorner; label: string }[] = [
  { id: 'bottom-right', label: 'Bottom right' },
  { id: 'bottom-left', label: 'Bottom left' },
  { id: 'top-right', label: 'Top right' },
];

const SCALES: { id: CompanionScale; label: string }[] = [
  { id: 'compact', label: 'Compact' },
  { id: 'standard', label: 'Standard' },
  { id: 'large', label: 'Large' },
];

export function WindowsPlatformSection({
  settings,
  companionName,
  isPinned,
  onChangeCorner,
  onChangeScale,
  onTogglePin,
  onOpenDownload,
}: WindowsPlatformSectionProps) {
  const previewPosClass =
    settings.dockCorner === 'bottom-left'
      ? 'bottom-10 left-4'
      : settings.dockCorner === 'top-right'
        ? 'top-4 right-4'
        : 'bottom-10 right-4';

  const previewScaleClass =
    settings.scale === 'compact'
      ? 'scale-90'
      : settings.scale === 'large'
        ? 'scale-105'
        : 'scale-100';

  return (
    <section id="windows" className="py-20 border-t border-white/65">
      <div className="max-w-[1160px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          {/* Left: Interactive Windows Placement Configurator */}
          <div className="lg:col-span-7 flex flex-col justify-between rounded-[24px] ios-glass p-6 sm:p-8">
            <div>
              <p className="text-xs font-medium text-[#475569]">Windows 10 &amp; 11 desktop placement</p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                Stays out of your way until you need a break.
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                Pick where {companionName} walks in on your Windows screen. The same position applies to the pinned widget here and your downloaded desktop app.
              </p>

              {/* iOS-style Segmented Controls for Corner & Size */}
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <div className="space-y-1.5">
                  <span className="block text-xs font-medium text-[#475569]">Dock corner</span>
                  <div className="inline-flex items-center gap-1 rounded-xl ios-glass-inset p-1">
                    {CORNERS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => onChangeCorner(c.id)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                          settings.dockCorner === c.id
                            ? 'bg-white text-[#0F172A] shadow-[0_2px_8px_rgba(15,35,66,0.10)]'
                            : 'text-[#475569] hover:text-[#0F172A]'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-medium text-[#475569]">Companion size</span>
                  <div className="inline-flex items-center gap-1 rounded-xl ios-glass-inset p-1">
                    {SCALES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => onChangeScale(s.id)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                          settings.scale === s.id
                            ? 'bg-white text-[#0F172A] shadow-[0_2px_8px_rgba(15,35,66,0.10)]'
                            : 'text-[#475569] hover:text-[#0F172A]'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Frosted Glass Desktop Wireframe Preview */}
            <div className="mt-7 relative h-52 rounded-2xl ios-glass-inset overflow-hidden stage-dot-grid">
              {/* Mock active window in center-left */}
              <div className="absolute top-4 left-4 right-24 bottom-12 rounded-xl bg-white/75 backdrop-blur-md border border-white/85 p-3.5 shadow-[0_8px_20px_rgba(15,35,66,0.06)]">
                <div className="flex items-center gap-1.5 mb-3">
                  <span className="h-2 w-2 rounded-full bg-[#CBD5E1]" />
                  <span className="h-2 w-2 rounded-full bg-[#CBD5E1]" />
                  <span className="h-2 w-2 rounded-full bg-[#CBD5E1]" />
                </div>
                <div className="space-y-2 max-w-[210px]">
                  <div className="h-2 w-3/4 rounded bg-[#CBD5E1]/90" />
                  <div className="h-2 w-full rounded bg-[#E2E8F0]" />
                  <div className="h-2 w-2/3 rounded bg-[#E2E8F0]" />
                </div>
              </div>

              {/* Companion docked preview marker */}
              <div
                className={`absolute ${previewPosClass} transition-all duration-200 origin-bottom-right ${previewScaleClass}`}
              >
                <div className="rounded-xl ios-bubble px-2.5 py-1.5 text-[11px] font-semibold text-[#0F172A] whitespace-nowrap">
                  Time for water?
                </div>
                <div className="mt-1 ml-auto min-w-14 max-w-28 truncate rounded-lg bg-[#0066E6] px-2 py-1 text-center text-[10px] font-semibold text-white shadow-xs">
                  {companionName}
                </div>
              </div>

              {/* Translucent Taskbar */}
              <div className="absolute inset-x-0 bottom-0 h-8 border-t border-white/80 bg-white/75 backdrop-blur-md px-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-3.5 w-3.5 rounded-xs bg-[#007AFF]/25" />
                  <span className="h-3.5 w-3.5 rounded-xs bg-[#CBD5E1]" />
                  <span className="h-3.5 w-3.5 rounded-xs bg-[#CBD5E1]" />
                </div>
                <span className="font-mono text-[10px] text-[#475569] tabular-nums">12:17 PM</span>
              </div>
            </div>
          </div>

          {/* Right: Native Windows Capabilities + Conversion */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-[24px] ios-glass p-6 sm:p-8">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">01. Never steals focus</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                  Uses native Windows non-activating overlay flags so you can keep typing in your editor, browser, or full-screen notes without losing cursor focus.
                </p>
              </div>
              <div className="h-px bg-white/70" />
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">02. Quiet system tray control</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                  Right-click the Windows tray icon to pause during meetings, trigger a nudge immediately, or exit cleanly with zero stray background processes.
                </p>
              </div>
              <div className="h-px bg-white/70" />
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">03. 100% local, no account</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                  Runs completely offline on Windows 10 and Windows 11 with no sign-up walls, no cloud tracking, and your exact custom intervals baked in.
                </p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/70 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenDownload}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0066E6] px-4 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(0,102,230,0.22)] hover:bg-[#0055C4] transition-colors whitespace-nowrap cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Download for Windows
              </button>
              <button
                type="button"
                onClick={onTogglePin}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/75 backdrop-blur-md border border-white/85 px-4 py-3 text-sm font-medium text-[#0F172A] shadow-[0_2px_8px_rgba(15,35,66,0.05)] hover:bg-white transition-colors whitespace-nowrap cursor-pointer"
              >
                <Pin className="w-4 h-4" aria-hidden="true" />
                {isPinned ? 'Unpin preview' : 'Try floating'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
