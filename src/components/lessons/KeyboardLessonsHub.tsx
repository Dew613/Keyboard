import React from 'react';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { AccessibilityPreferences, FamiliarityLessonId, UserProgress } from '../../types';
import { FAMILIARITY_LESSON_ORDER } from '../../utils/storage';
import { ArrowKeysLesson } from './ArrowKeysLesson';
import { BackspaceDeleteLesson } from './BackspaceDeleteLesson';
import { CapsLockLesson } from './CapsLockLesson';
import { FindingKeysLesson } from './FindingKeysLesson';
import { ImportantKeysLesson } from './ImportantKeysLesson';
import { ShiftCapitalizationLesson } from './ShiftCapitalizationLesson';
import { ShortcutsLesson } from './ShortcutsLesson';
import { SymbolsShiftLesson } from './SymbolsShiftLesson';
import { TabNavigationLesson } from './TabNavigationLesson';

interface KeyboardLessonsHubProps {
  activeLessonId: FamiliarityLessonId;
  onSelectLesson: (id: FamiliarityLessonId) => void;
  onCompleteLesson: (id: FamiliarityLessonId) => void;
  onStartTouchTyping: () => void;
  progress: UserProgress;
  prefs: AccessibilityPreferences;
}

export const KeyboardLessonsHub: React.FC<KeyboardLessonsHubProps> = ({
  activeLessonId,
  onSelectLesson,
  onCompleteLesson,
  onStartTouchTyping,
  progress,
  prefs,
}) => {
  const currentIdx = FAMILIARITY_LESSON_ORDER.findIndex((l) => l.id === activeLessonId);
  const prevLesson = currentIdx > 0 ? FAMILIARITY_LESSON_ORDER[currentIdx - 1] : null;
  const nextLesson =
    currentIdx < FAMILIARITY_LESSON_ORDER.length - 1
      ? FAMILIARITY_LESSON_ORDER[currentIdx + 1]
      : null;

  const isCompleted = progress.completedFamiliarityLessons.includes(activeLessonId);

  const goNext = () => {
    if (nextLesson) onSelectLesson(nextLesson.id);
  };

  return (
    <div className="space-y-8">
      {/* Guided Learning Mode Lesson Switcher */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-[var(--text-muted)]">
            Learning Mode · Guided Step-by-Step Lessons
          </span>
          <span className="text-xs text-[var(--text-secondary)] tabular-nums">
            {progress.completedFamiliarityLessons.length} of {FAMILIARITY_LESSON_ORDER.length} lessons completed
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-2">
          {FAMILIARITY_LESSON_ORDER.map((lesson) => {
            const done = progress.completedFamiliarityLessons.includes(lesson.id);
            const active = lesson.id === activeLessonId;
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => onSelectLesson(lesson.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)]'
                    : done
                    ? 'border-[var(--correct)]/40 bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:border-[var(--accent)]'
                    : 'border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="tabular-nums">{lesson.number}.</span>
                <span>{lesson.shortTitle}</span>
                {done && !active && (
                  <Check className="w-3.5 h-3.5 text-[var(--correct)]" aria-label="Completed" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Lesson */}
      <div>
        {activeLessonId === 'finding-keys' && (
          <FindingKeysLesson
            prefs={prefs}
            isCompleted={isCompleted}
            onComplete={() => onCompleteLesson('finding-keys')}
            onNextLesson={goNext}
          />
        )}
        {activeLessonId === 'shift-capitalization' && (
          <ShiftCapitalizationLesson
            prefs={prefs}
            isCompleted={isCompleted}
            onComplete={() => onCompleteLesson('shift-capitalization')}
            onNextLesson={goNext}
          />
        )}
        {activeLessonId === 'caps-lock' && (
          <CapsLockLesson
            prefs={prefs}
            isCompleted={isCompleted}
            onComplete={() => onCompleteLesson('caps-lock')}
            onNextLesson={goNext}
          />
        )}
        {activeLessonId === 'symbols-shift' && (
          <SymbolsShiftLesson
            prefs={prefs}
            isCompleted={isCompleted}
            onComplete={() => onCompleteLesson('symbols-shift')}
            onNextLesson={goNext}
          />
        )}
        {activeLessonId === 'backspace-delete' && (
          <BackspaceDeleteLesson
            prefs={prefs}
            isCompleted={isCompleted}
            onComplete={() => onCompleteLesson('backspace-delete')}
            onNextLesson={goNext}
          />
        )}
        {activeLessonId === 'arrow-keys' && (
          <ArrowKeysLesson
            prefs={prefs}
            isCompleted={isCompleted}
            onComplete={() => onCompleteLesson('arrow-keys')}
            onNextLesson={goNext}
          />
        )}
        {activeLessonId === 'tab-navigation' && (
          <TabNavigationLesson
            prefs={prefs}
            isCompleted={isCompleted}
            onComplete={() => onCompleteLesson('tab-navigation')}
            onNextLesson={goNext}
          />
        )}
        {activeLessonId === 'important-keys' && (
          <ImportantKeysLesson
            prefs={prefs}
            isCompleted={isCompleted}
            onComplete={() => onCompleteLesson('important-keys')}
            onNextLesson={goNext}
          />
        )}
        {activeLessonId === 'ctrl-cmd-shortcuts' && (
          <ShortcutsLesson
            prefs={prefs}
            isCompleted={isCompleted}
            onComplete={() => onCompleteLesson('ctrl-cmd-shortcuts')}
            onFinishCourse={onStartTouchTyping}
          />
        )}
      </div>

      {/* Previous / Next Lesson Footer Controls */}
      <div className="pt-6 border-t border-[var(--border)] flex items-center justify-between gap-4">
        {prevLesson ? (
          <button
            type="button"
            onClick={() => onSelectLesson(prevLesson.id)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] text-xs sm:text-sm text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span>Previous: {prevLesson.shortTitle}</span>
          </button>
        ) : (
          <div />
        )}

        {nextLesson ? (
          <button
            type="button"
            onClick={() => onSelectLesson(nextLesson.id)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] text-xs sm:text-sm text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
          >
            <span>Next: {nextLesson.shortTitle}</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onStartTouchTyping}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <span>Switch to Touch Typing Mode</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
};
