export type CompanionId = 'maran' | 'ananya' | 'wei' | 'mei' | 'leo' | 'maya' | 'bruno' | 'mochi' | 'pip' | 'fern';

export type ReminderCategory = 'water' | 'eyes' | 'posture' | 'stretch' | 'breath' | 'custom';

export type DockCorner = 'bottom-right' | 'bottom-left' | 'top-right';

export type CompanionScale = 'compact' | 'standard' | 'large';

export type CompanionMood = 'idle' | 'nudging' | 'celebrating' | 'paused';

export type WalkPhase = 'resting' | 'walking-in' | 'asking' | 'walking-back';

export interface ReminderItem {
  id: string;
  title: string;
  message: string;
  intervalMinutes: number;
  category: ReminderCategory;
  enabled: boolean;
  completedToday: number;
  isCustom?: boolean;
}

export interface CompanionProfile {
  id: CompanionId;
  name: string;
  role: string;
  tagline: string;
  defaultGreeting: string;
  styleNote: string;
}

export interface DesktopSettings {
  companionId: CompanionId;
  customNames?: Partial<Record<CompanionId, string>>;
  dockCorner: DockCorner;
  scale: CompanionScale;
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  quietMode: boolean;
}
