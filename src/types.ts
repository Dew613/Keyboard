export type AppSection =
  | 'home'
  | 'familiarity'
  | 'touch-typing'
  | 'free-play'
  | 'interactive-keyboard'
  | 'shortcuts'
  | 'sandbox'
  | 'settings';

export type OperatingSystem = 'windows' | 'mac';

export type TextSizeOption = 'small' | 'medium' | 'large' | 'xlarge';

export type TypingTextSize = 'normal' | 'large' | 'xlarge';

export type FamiliarityLessonId =
  | 'finding-keys'
  | 'shift-capitalization'
  | 'caps-lock'
  | 'symbols-shift'
  | 'backspace-delete'
  | 'arrow-keys'
  | 'tab-navigation'
  | 'important-keys'
  | 'ctrl-cmd-shortcuts';

export type TouchTypingLessonId =
  | 'home-row-intro'
  | 'three-letter'
  | 'four-letter'
  | 'five-letter'
  | 'six-letter';

export interface TypingAttempt {
  id: string;
  lessonId: string;
  timestamp: number;
  wpm: number;
  accuracy: number;
  wordsCompleted: number;
  correctWords: number;
  mistypedWords: number;
}

export interface AccessibilityPreferences {
  textSize: TextSizeOption;
  typingTextSize: TypingTextSize;
  theme: 'dark' | 'light';
  highContrast: boolean;
  reducedMotion: boolean;
  largerControls: boolean;
  soundEnabled: boolean;
  soundVolume: number; // 0 to 1
  correctSound: boolean;
  errorSound: boolean;
  completionSound: boolean;
  spokenByDefault: boolean;
  os: OperatingSystem;
}

export interface UserProgress {
  completedFamiliarityLessons: FamiliarityLessonId[];
  completedTouchTypingLessons: TouchTypingLessonId[];
  lastFamiliarityLesson: FamiliarityLessonId;
  lastTouchTypingLesson: TouchTypingLessonId;
  totalSessions: number;
  attempts: TypingAttempt[];
  sidebarCollapsed: boolean;
}

export interface KeyDefinition {
  code: string;
  label: string;
  shiftLabel?: string;
  macLabel?: string;
  macShiftLabel?: string;
  width?: number; // unit width in flex units (1 = standard key)
  finger?: 'left-pinky' | 'left-ring' | 'left-middle' | 'left-index' | 'thumb' | 'right-index' | 'right-middle' | 'right-ring' | 'right-pinky';
  isModifier?: boolean;
  bump?: boolean;
  row?: number;
}
