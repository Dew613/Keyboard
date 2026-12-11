import {
  AccessibilityPreferences,
  FamiliarityLessonId,
  OperatingSystem,
  TouchTypingLessonId,
  TypingAttempt,
  UserProgress,
} from '../types';

const PREFS_KEY = 'keyboard_platform_prefs_v1';
const PROGRESS_KEY = 'keyboard_platform_progress_v1';

export function detectOperatingSystem(): OperatingSystem {
  if (typeof navigator === 'undefined') return 'windows';
  const platform = (navigator.platform || '').toLowerCase();
  const ua = (navigator.userAgent || '').toLowerCase();
  if (platform.includes('mac') || ua.includes('mac os') || ua.includes('macintosh')) {
    return 'mac';
  }
  return 'windows';
}

export function getDefaultPreferences(): AccessibilityPreferences {
  return {
    textSize: 'medium',
    typingTextSize: 'large',
    theme: 'dark',
    highContrast: false,
    reducedMotion: false,
    largerControls: false,
    soundEnabled: true,
    soundVolume: 0.4,
    correctSound: true,
    errorSound: true,
    completionSound: true,
    spokenByDefault: false,
    os: detectOperatingSystem(),
  };
}

export function getDefaultProgress(): UserProgress {
  return {
    completedFamiliarityLessons: [],
    completedTouchTypingLessons: [],
    lastFamiliarityLesson: 'finding-keys',
    lastTouchTypingLesson: 'home-row-intro',
    totalSessions: 0,
    attempts: [],
    characterSprintHistory: [],
    fingerTrainingHistory: [],
    sidebarCollapsed: false,
  };
}

export function loadPreferences(): AccessibilityPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return getDefaultPreferences();
    const parsed = JSON.parse(raw);
    return { ...getDefaultPreferences(), ...parsed };
  } catch {
    return getDefaultPreferences();
  }
}

export function savePreferences(prefs: AccessibilityPreferences): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return getDefaultProgress();
    const parsed = JSON.parse(raw);
    return { ...getDefaultProgress(), ...parsed };
  } catch {
    return getDefaultProgress();
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetAllProgress(): UserProgress {
  const fresh = getDefaultProgress();
  saveProgress(fresh);
  return fresh;
}

export const FAMILIARITY_LESSON_ORDER: {
  id: FamiliarityLessonId;
  number: number;
  title: string;
  shortTitle: string;
  summary: string;
}[] = [
  {
    id: 'finding-keys',
    number: 1,
    title: 'Finding Letters and Numbers',
    shortTitle: 'Letters & Numbers',
    summary: 'Locate individual letters and number keys on your keyboard.',
  },
  {
    id: 'shift-capitalization',
    number: 2,
    title: 'Capitalizing Letters Using Shift',
    shortTitle: 'Shift & Capitals',
    summary: 'Learn the recommended everyday way to type capital letters.',
  },
  {
    id: 'caps-lock',
    number: 3,
    title: 'Understanding Caps Lock',
    shortTitle: 'Caps Lock',
    summary: 'Turn all-uppercase typing on and off when writing full words.',
  },
  {
    id: 'symbols-shift',
    number: 4,
    title: 'Typing Symbols Using Shift',
    shortTitle: 'Symbols & Shift',
    summary: 'Use Shift with the number row and punctuation keys.',
  },
  {
    id: 'backspace-delete',
    number: 5,
    title: 'Backspace and Delete',
    shortTitle: 'Backspace & Delete',
    summary: 'Fix mistakes to the left or right of your typing cursor.',
  },
  {
    id: 'arrow-keys',
    number: 6,
    title: 'Arrow Keys',
    shortTitle: 'Arrow Keys',
    summary: 'Move your cursor up, down, left, and right through text.',
  },
  {
    id: 'tab-navigation',
    number: 7,
    title: 'Moving Around with Tab',
    shortTitle: 'Tab & Online Forms',
    summary: 'Move through online forms and buttons without needing your mouse.',
  },
  {
    id: 'important-keys',
    number: 8,
    title: 'Enter, Spacebar, and Other Important Keys',
    shortTitle: 'Important Keys',
    summary: 'Master Enter, Spacebar, Escape, Home, End, and Page keys.',
  },
  {
    id: 'ctrl-cmd-shortcuts',
    number: 9,
    title: 'Ctrl and Command Shortcuts',
    shortTitle: 'Copy, Paste & Save',
    summary: 'Hold modifier keys to copy, paste, cut, undo, and save text.',
  },
];

export const TOUCH_TYPING_LESSON_ORDER: {
  id: TouchTypingLessonId;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'home-row-intro',
    title: 'Finger Placement & Home Row',
    subtitle: 'Rest your fingers on A S D F and J K L ;',
  },
  {
    id: 'three-letter',
    title: 'Lesson 1: Three-Letter Words',
    subtitle: '30 everyday 3-letter words',
  },
  {
    id: 'four-letter',
    title: 'Lesson 2: Four-Letter Words',
    subtitle: '30 everyday 4-letter words',
  },
  {
    id: 'five-letter',
    title: 'Lesson 3: Five-Letter Words',
    subtitle: '30 everyday 5-letter words',
  },
  {
    id: 'six-letter',
    title: 'Lesson 4: Six-Letter Words',
    subtitle: '30 everyday 6-letter words',
  },
];

export function getAverageAccuracy(attempts: TypingAttempt[]): number | null {
  if (attempts.length === 0) return null;
  const total = attempts.reduce((acc, item) => acc + item.accuracy, 0);
  return Math.round(total / attempts.length);
}

export function getLatestSpeed(attempts: TypingAttempt[]): number | null {
  if (attempts.length === 0) return null;
  return attempts[attempts.length - 1].wpm;
}
