import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import { AccessibilityPreferences } from '../../types';
import { playKeySound } from '../../utils/sound';
import { InteractiveKeyboard } from '../InteractiveKeyboard';
import { SpeakButton } from '../SpeakButton';

interface ArrowKeysLessonProps {
  prefs: AccessibilityPreferences;
  isCompleted: boolean;
  onComplete: () => void;
  onNextLesson: () => void;
}

const SAMPLE_LINES = [
  'Line 1: Morning coffee tastes great.',
  'Line 2: Take your time on each key.',
  'Line 3: You can move up, down, left, and right.',
];
const FULL_TEXT = SAMPLE_LINES.join('\n');

export const ArrowKeysLesson: React.FC<ArrowKeysLessonProps> = ({
  prefs,
  isCompleted,
  onComplete,
  onNextLesson,
}) => {
  const [cursorIndex, setCursorIndex] = useState(0);
  const [pressedArrows, setPressedArrows] = useState<Set<'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight'>>(new Set());
  const [pressedCodes, setPressedCodes] = useState<Set<string>>(new Set());
  const [lastArrow, setLastArrow] = useState<string>('Click inside the text box, then press any arrow key.');
  const [done, setDone] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    textareaRef.current?.focus();
    textareaRef.current?.setSelectionRange(0, 0);
  }, []);

  const getLineAndCol = (pos: number) => {
    const before = FULL_TEXT.slice(0, pos);
    const lines = before.split('\n');
    return {
      line: lines.length,
      col: lines[lines.length - 1].length + 1,
    };
  };

  const syncCursor = () => {
    if (textareaRef.current) {
      setCursorIndex(textareaRef.current.selectionStart ?? 0);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      const arrowKey = e.key as 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight';
      setPressedArrows((prev) => new Set(prev).add(arrowKey));
      setPressedCodes((prev) => new Set(prev).add(e.code));
      playKeySound('correct', prefs);

      const descriptions: Record<typeof arrowKey, string> = {
        ArrowUp: 'Up Arrow (↑) moved your cursor one line up.',
        ArrowDown: 'Down Arrow (↓) moved your cursor one line down.',
        ArrowLeft: 'Left Arrow (←) moved your cursor one character left.',
        ArrowRight: 'Right Arrow (→) moved your cursor one character right.',
      };
      setLastArrow(descriptions[arrowKey]);
      setTimeout(syncCursor, 0);
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    setPressedCodes((prev) => {
      const next = new Set(prev);
      next.delete(e.code);
      return next;
    });
  };

  const resetExercise = () => {
    setPressedArrows(new Set());
    setCursorIndex(0);
    setLastArrow('Click inside the text box and try all four arrow keys.');
    setDone(false);
    if (textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.setSelectionRange(0, 0);
    }
  };

  const { line, col } = getLineAndCol(cursorIndex);
  const allFourTried = pressedArrows.size === 4;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs text-[var(--text-muted)]">
            Lesson 6 of 9 · {isCompleted ? 'Completed' : 'Moving the Cursor'}
          </div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            Arrow Keys
          </h2>
        </div>
        <SpeakButton
          text="The four arrow keys let you move your blinking typing cursor up, down, left, and right through text without erasing anything and without needing your mouse."
          autoSpeak={prefs.spokenByDefault}
        />
      </div>

      <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
            Click inside the text box below and press each of the four arrow keys (<strong className="text-[var(--text-primary)]">↑ ↓ ← →</strong>) to watch how your cursor moves line by line and letter by letter.
          </p>
          <button
            type="button"
            onClick={resetExercise}
            className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            { key: 'ArrowUp', label: '↑ Up', desc: 'Moves one line up' },
            { key: 'ArrowDown', label: '↓ Down', desc: 'Moves one line down' },
            { key: 'ArrowLeft', label: '← Left', desc: 'Moves one letter left' },
            { key: 'ArrowRight', label: '→ Right', desc: 'Moves one letter right' },
          ].map((item) => {
            const tried = pressedArrows.has(item.key as 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight');
            return (
              <div
                key={item.key}
                className={`p-3 rounded-md border text-xs ${
                  tried
                    ? 'border-[var(--correct)]/60 bg-[var(--correct)]/10 text-[var(--correct)]'
                    : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
                }`}
              >
                <div className="font-mono-typing font-semibold text-sm text-[var(--text-primary)]">
                  {item.label} {tried ? '✓' : ''}
                </div>
                <div className="mt-0.5">{item.desc}</div>
              </div>
            );
          })}
        </div>

        <textarea
          ref={textareaRef}
          value={FULL_TEXT}
          readOnly
          rows={4}
          onKeyDown={handleKeyDown}
          onKeyUp={handleKeyUp}
          onClick={syncCursor}
          aria-label="Practice moving your cursor with arrow keys"
          className="w-full p-4 rounded-md border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)] font-mono-typing text-base sm:text-lg leading-relaxed resize-none focus:border-[var(--accent)]"
        />

        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-secondary)]">
          <span>{lastArrow}</span>
          <span className="font-mono-typing tabular-nums text-[var(--text-primary)]">
            Cursor Position: Line {line}, Column {col}
          </span>
        </div>
      </div>

      <InteractiveKeyboard
        os={prefs.os}
        pressedCodes={pressedCodes}
        highlightedCodes={['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']}
        showFunctionRow={false}
      />

      {!done ? (
        <div className="flex items-center justify-between">
          <span className="text-xs text-[var(--text-muted)] tabular-nums">
            Tried {pressedArrows.size} of 4 arrow keys
          </span>
          <button
            type="button"
            disabled={!allFourTried}
            onClick={() => {
              playKeySound('complete', prefs);
              onComplete();
              setDone(true);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span>Complete Lesson</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="rounded-lg border border-[var(--correct)]/50 bg-[var(--bg-secondary)] p-6 space-y-4">
          <div className="flex items-center gap-2 text-[var(--correct)]">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            <span className="font-semibold text-[var(--text-primary)]">Lesson 6 Complete</span>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">
            You practiced moving in all four directions. Next up is one of the most helpful skills for browsing the web: navigating online forms with the Tab key.
          </p>
          <button
            type="button"
            onClick={onNextLesson}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer"
          >
            <span>Next Lesson: Moving Around with Tab</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
};
