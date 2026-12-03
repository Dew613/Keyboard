import React from 'react';
import { ArrowRight, BookOpen, Command, Keyboard, Play, SquarePen, Type } from 'lucide-react';
import {
  AccessibilityPreferences,
  AppSection,
  FamiliarityLessonId,
  TouchTypingLessonId,
  UserProgress,
} from '../types';
import {
  FAMILIARITY_LESSON_ORDER,
  getAverageAccuracy,
  getLatestSpeed,
  TOUCH_TYPING_LESSON_ORDER,
} from '../utils/storage';

interface DashboardProps {
  progress: UserProgress;
  prefs: AccessibilityPreferences;
  onNavigate: (section: AppSection) => void;
  onOpenFamiliarityLesson: (lessonId: FamiliarityLessonId) => void;
  onOpenTouchTypingLesson: (lessonId: TouchTypingLessonId) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  progress,
  onNavigate,
  onOpenFamiliarityLesson,
  onOpenTouchTypingLesson,
}) => {
  const nextFamiliarity =
    FAMILIARITY_LESSON_ORDER.find(
      (l) => !progress.completedFamiliarityLessons.includes(l.id)
    ) || FAMILIARITY_LESSON_ORDER[0];

  const nextTouchTyping =
    TOUCH_TYPING_LESSON_ORDER.find(
      (l) => !progress.completedTouchTypingLessons.includes(l.id)
    ) || TOUCH_TYPING_LESSON_ORDER[0];

  const familiarityTotal = FAMILIARITY_LESSON_ORDER.length;
  const familiarityDone = progress.completedFamiliarityLessons.length;
  const touchTotal = TOUCH_TYPING_LESSON_ORDER.length;
  const touchDone = progress.completedTouchTypingLessons.length;
  const totalLessons = familiarityTotal + touchTotal;
  const totalDone = familiarityDone + touchDone;
  const overallPercent = Math.round((totalDone / totalLessons) * 100);

  const avgAccuracy = getAverageAccuracy(progress.attempts);
  const latestWpm = getLatestSpeed(progress.attempts);

  const isBrandNew = totalDone === 0 && progress.totalSessions === 0;

  return (
    <div className="space-y-12">
      {/* Welcome Section */}
      <section className="max-w-2xl space-y-4">
        <p className="text-sm font-medium text-[var(--accent)]">
          {isBrandNew ? 'Welcome' : 'Welcome back'}
        </p>
        <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)] leading-tight">
          {isBrandNew
            ? 'Learn the keyboard at your own pace.'
            : 'Ready to practice? Take your time and build your keyboard skills one step at a time.'}
        </h2>
        <p className="text-base text-[var(--text-secondary)] leading-relaxed">
          {isBrandNew
            ? 'Start with guided lessons to understand each key, or move straight into calm, distraction-free typing practice.'
            : 'Choose where you would like to continue today. Accuracy and comfort always come before speed.'}
        </p>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onOpenFamiliarityLesson(nextFamiliarity.id)}
            className="inline-flex items-center gap-2.5 px-5 py-3 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
          >
            <span>
              {isBrandNew ? 'Start Lesson 1: Finding Keys' : `Continue: ${nextFamiliarity.shortTitle}`}
            </span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onOpenTouchTypingLesson(nextTouchTyping.id)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:border-[var(--accent)] font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Open Touch Typing</span>
          </button>
        </div>
      </section>

      {/* Subtle Progress Summary */}
      <section aria-label="Your progress" className="border-t border-b border-[var(--border)] py-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          <div>
            <div className="text-xs text-[var(--text-muted)] mb-1">Overall Progress</div>
            <div className="text-2xl font-mono-typing font-semibold text-[var(--text-primary)] tabular-nums">
              {overallPercent}%
            </div>
            <div className="text-xs text-[var(--text-secondary)] mt-1 tabular-nums">
              {totalDone} of {totalLessons} lessons
            </div>
          </div>

          <div>
            <div className="text-xs text-[var(--text-muted)] mb-1">Keyboard Lessons</div>
            <div className="text-2xl font-mono-typing font-semibold text-[var(--text-primary)] tabular-nums">
              {familiarityDone}/{familiarityTotal}
            </div>
            <div className="text-xs text-[var(--text-secondary)] mt-1">
              Completed
            </div>
          </div>

          <div>
            <div className="text-xs text-[var(--text-muted)] mb-1">Touch Typing</div>
            <div className="text-2xl font-mono-typing font-semibold text-[var(--text-primary)] tabular-nums">
              {avgAccuracy !== null ? `${avgAccuracy}%` : '—'}
            </div>
            <div className="text-xs text-[var(--text-secondary)] mt-1">
              Average accuracy
            </div>
          </div>

          <div>
            <div className="text-xs text-[var(--text-muted)] mb-1">Recent Pace</div>
            <div className="text-2xl font-mono-typing font-semibold text-[var(--text-primary)] tabular-nums">
              {latestWpm !== null ? `${latestWpm} wpm` : '—'}
            </div>
            <div className="text-xs text-[var(--text-secondary)] mt-1 tabular-nums">
              {progress.totalSessions} {progress.totalSessions === 1 ? 'session' : 'sessions'}
            </div>
          </div>
        </div>
      </section>

      {/* Two Experiences: Learning Mode vs Touch Typing Mode */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>Experience A · Guided Learning Mode</span>
              <span className="tabular-nums">{familiarityDone}/{familiarityTotal} done</span>
            </div>
            <h3 className="text-xl font-semibold text-[var(--text-primary)]">
              Getting to Know Your Keyboard
            </h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Step-by-step lessons covering letters, numbers, using Shift for capital letters,
              symbols, Backspace, arrow keys, navigating forms with Tab, and everyday shortcuts.
            </p>
            <div className="pt-2 text-sm text-[var(--text-primary)]">
              Suggested next:{' '}
              <span className="text-[var(--accent)] font-medium">
                Lesson {nextFamiliarity.number} — {nextFamiliarity.title}
              </span>
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={() => onOpenFamiliarityLesson(nextFamiliarity.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent)] text-sm font-medium transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
              <span>Open Learning Mode</span>
            </button>
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>Experience B · Distraction-Free Typing</span>
              <span className="tabular-nums">{touchDone}/{touchTotal} done</span>
            </div>
            <h3 className="text-xl font-semibold text-[var(--text-primary)]">
              Learn to Touch Type
            </h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Learn comfortable home-row finger placement, then practice typing real 3-, 4-, 5-, and
              6-letter words in a calm, focused typing interface.
            </p>
            <div className="pt-2 text-sm text-[var(--text-primary)]">
              Suggested next:{' '}
              <span className="text-[var(--accent)] font-medium">{nextTouchTyping.title}</span>
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={() => onOpenTouchTypingLesson(nextTouchTyping.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent)] text-sm font-medium transition-colors cursor-pointer"
            >
              <Type className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
              <span>Open Touch Typing</span>
            </button>
          </div>
        </div>
      </section>

      {/* Quick Access Tools */}
      <section className="space-y-4">
        <h3 className="text-sm font-medium text-[var(--text-secondary)]">Practice Tools</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('free-play')}
            className="text-left p-4 rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] hover:border-[var(--accent)] transition-colors cursor-pointer space-y-1.5"
          >
            <Play className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
            <div className="font-medium text-sm text-[var(--text-primary)]">Free Play</div>
            <div className="text-xs text-[var(--text-secondary)]">
              Distraction-free word, sentence, or custom typing.
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('interactive-keyboard')}
            className="text-left p-4 rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] hover:border-[var(--accent)] transition-colors cursor-pointer space-y-1.5"
          >
            <Keyboard className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
            <div className="font-medium text-sm text-[var(--text-primary)]">Interactive Keyboard</div>
            <div className="text-xs text-[var(--text-secondary)]">
              Test physical keys and view finger placement colors.
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('shortcuts')}
            className="text-left p-4 rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] hover:border-[var(--accent)] transition-colors cursor-pointer space-y-1.5"
          >
            <Command className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
            <div className="font-medium text-sm text-[var(--text-primary)]">Keyboard Shortcuts</div>
            <div className="text-xs text-[var(--text-secondary)]">
              Reference guide with safe interactive exercises.
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('sandbox')}
            className="text-left p-4 rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] hover:border-[var(--accent)] transition-colors cursor-pointer space-y-1.5"
          >
            <SquarePen className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
            <div className="font-medium text-sm text-[var(--text-primary)]">Practice Sandbox</div>
            <div className="text-xs text-[var(--text-secondary)]">
              A safe blank space to try keys without pressure.
            </div>
          </button>
        </div>
      </section>
    </div>
  );
};
