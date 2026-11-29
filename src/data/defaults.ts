import { CompanionId, CompanionProfile, DesktopSettings, ReminderItem } from '../types/companion';

export const COMPANION_PROFILES: CompanionProfile[] = [
  {
    id: 'maran',
    name: 'Maran',
    role: 'Indian · Veshti',
    tagline: 'Relaxed full-body companion in black shirt and gold-bordered veshti who sips water to remind you.',
    defaultGreeting: 'Hey! Time for a water break?',
    styleNote: 'Realistic cutout companion',
  },
  {
    id: 'ananya',
    name: 'Ananya',
    role: 'Indian · Kasavu Saree',
    tagline: 'Warm companion in a traditional ivory-gold kasavu saree and maroon blouse keeping your hydration steady.',
    defaultGreeting: 'Take a quick sip of water and relax your shoulders.',
    styleNote: 'Realistic cutout companion',
  },
  {
    id: 'wei',
    name: 'Wei',
    role: 'Chinese · Tang Suit',
    tagline: 'Calm companion in a tailored charcoal-navy Tang suit jacket reminding you to pause during focus blocks.',
    defaultGreeting: 'Good momentum — pause for a glass of water?',
    styleNote: 'Realistic cutout companion',
  },
  {
    id: 'mei',
    name: 'Mei',
    role: 'Chinese · Silk Qipao',
    tagline: 'Graceful companion in a crimson-and-gold silk qipao offering quiet hydration and posture check-ins.',
    defaultGreeting: 'Hey there! Time for a refreshing water break.',
    styleNote: 'Realistic cutout companion',
  },
  {
    id: 'leo',
    name: 'Leo',
    role: 'Modern · Casual',
    tagline: 'Laid-back studio teammate in an open charcoal overshirt and sneakers who nudges you to stay hydrated.',
    defaultGreeting: 'Quick sip of water before the next sprint?',
    styleNote: 'Realistic cutout companion',
  },
  {
    id: 'maya',
    name: 'Maya',
    role: 'Modern · Smart Casual',
    tagline: 'Upbeat modern companion in a camel cropped blazer keeping your workday balanced and refreshed.',
    defaultGreeting: 'Small break! Drink some water and unclench your shoulders.',
    styleNote: 'Realistic cutout companion',
  },
  {
    id: 'bruno',
    name: 'Bruno',
    role: 'Golden Retriever',
    tagline: 'Loyal golden pup sitting by his water bowl who happily drinks along whenever it is time to hydrate.',
    defaultGreeting: 'Woof! Water bowl check — time for a quick sip?',
    styleNote: 'Realistic cutout pet companion',
  },
  {
    id: 'mochi',
    name: 'Mochi',
    role: 'Desk Cat',
    tagline: 'Quietly curls beside your taskbar and nudges your elbow when your eyes need a rest.',
    defaultGreeting: 'Psst — sip some water and blink slowly.',
    styleNote: 'Cozy companion with gentle ear flicks',
  },
  {
    id: 'pip',
    name: 'Pip',
    role: 'Pocket Bot',
    tagline: 'Minimalist matte-slate helper with soft mint optics built for deep-focus coding blocks.',
    defaultGreeting: 'Hydration check. Just two sips keeps focus steady.',
    styleNote: 'Clean geometric desktop assistant',
  },
  {
    id: 'fern',
    name: 'Fern',
    role: 'Desk Sprout',
    tagline: 'A tiny terracotta plant that thrives whenever you drink water and step back to stretch.',
    defaultGreeting: 'We both do better with a glass of water.',
    styleNote: 'Botanical routine buddy',
  },
];

export const DEFAULT_REMINDERS: ReminderItem[] = [
  {
    id: 'water-break',
    title: 'Water break',
    message: 'Hey! Time for a water break?',
    intervalMinutes: 30,
    category: 'water',
    enabled: true,
    completedToday: 2,
  },
  {
    id: 'eye-rest',
    title: '20-20-20 Eye rest',
    message: 'Look 20 feet away for 20 seconds to relax your eyes.',
    intervalMinutes: 20,
    category: 'eyes',
    enabled: true,
    completedToday: 3,
  },
  {
    id: 'posture-check',
    title: 'Posture reset',
    message: 'Unclench your jaw, drop your shoulders, sit tall.',
    intervalMinutes: 45,
    category: 'posture',
    enabled: true,
    completedToday: 1,
  },
  {
    id: 'stretch-walk',
    title: 'Stretch & stand',
    message: 'Quick 2-minute stretch to reset your flow?',
    intervalMinutes: 60,
    category: 'stretch',
    enabled: true,
    completedToday: 1,
  },
  {
    id: 'slow-breath',
    title: 'Slow breath',
    message: 'Three quiet breaths — in for 4, out for 6.',
    intervalMinutes: 50,
    category: 'breath',
    enabled: false,
    completedToday: 0,
  },
];

export const DEFAULT_SETTINGS: DesktopSettings = {
  companionId: 'maran',
  customNames: {},
  dockCorner: 'bottom-right',
  scale: 'standard',
  soundEnabled: true,
  notificationsEnabled: false,
  quietMode: false,
};

export function getCompanionDisplayName(
  id: CompanionId,
  customNames?: Partial<Record<CompanionId, string>>
): string {
  const custom = customNames?.[id]?.trim();
  if (custom) return custom;
  return COMPANION_PROFILES.find((p) => p.id === id)?.name ?? 'Maran';
}
