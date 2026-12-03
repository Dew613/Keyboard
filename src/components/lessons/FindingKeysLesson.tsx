import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import { AccessibilityPreferences } from '../../types';
import { playKeySound } from '../../utils/sound';
import { charToKeyCode, InteractiveKeyboard } from '../InteractiveKeyboard';
import { SpeakButton } from '../SpeakButton';

interface FindingKeysLessonProps {
  prefs: AccessibilityPreferences;
  isCompleted: boolean;
  onComplete: () => void;
  onNextLesson: () => void;
}

const TARGET_SEQUENCE = [
  { char: 'A', prompt: 'Find and press the letter A on your keyboard.', hint: 'Look on the middle letter row, just to the right of Caps Lock.' },
  { char: 'M', prompt: 'Find and press the letter M.', hint: 'Look on the bottom letter row, near the right-center.' },
  { char: 'Z', prompt: 'Find and press the letter Z.', hint: 'Look on the bottom letter row, all the way on the left next to Shift.' },
  { char: '5', prompt: 'Find and press the number 5.', hint: 'Look along the top number row, right in the middle.' },
  { char: '9', prompt: 'Find and press the number 9.', hint: 'Look along the top number row toward the right side.' },
  { char: 'E', prompt: 'Find and press the letter E.', hint: 'Look on the top letter row, third letter from the left.' },
  { char: 'T', prompt: 'Find and press the letter T.', hint: 'Look on the top letter row, right in the middle.' },
  { char: 'S', prompt: 'Find and press the letter S.', hint: 'Look on the middle letter row, next to A.' },
  { char: '2', prompt: 'Find and press the number 2.', hint: 'Look along the top number row on the left side.' },
  { char: '0', prompt: 'Find and press the number 0.', hint: 'Look along the top number row to the right of 9.' },
];

export const FindingKeysLesson: React.FC<FindingKeysLessonProps> = ({
  prefs,
  isCompleted,
  onComplete,
  onNextLesson,
}) => {
  const [stage, setStage] = useState<'intro' | 'practice' | 'done'>('intro');
  const [index, setIndex] = useState(0);
  const [pressedCodes, setPressedCodes] = useState<Set<string>>(new Set());
  const [feedback, setFeedback] = useState<{ type: 'idle' | 'correct' | 'wrong'; message: string }>({
    type: 'idle',
    message: '',
  });
  const [wrongCode, setWrongCode] = useState<string | null>(null);
  const [correctFlashCode, setCorrectFlashCode] = useState<string | null>(null);

  const currentTarget = TARGET_SEQUENCE[index];
  const targetCode = currentTarget ? charToKeyCode(currentTarget.char) : null;

  useEffect(() => {
    if (stage !== 'practice') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (['Shift', 'CapsLock', 'Tab', 'Escape'].includes(e.key)) return;

      setPressedCodes((prev) => new Set(prev).add(e.code));

      const pressedChar = e.key.toUpperCase();
      if (pressedChar === currentTarget.char) {
        playKeySound('correct', prefs);
        setWrongCode(null);
        if (targetCode) setCorrectFlashCode(targetCode);
        setFeedback({
          type: 'correct',
          message: `Well done! You pressed ${currentTarget.char}.`,
        });

        setTimeout(() => {
          setCorrectFlashCode(null);
          if (index + 1 >= TARGET_SEQUENCE.length) {
            playKeySound('complete', prefs);
            setStage('done');
            onComplete();
          } else {
            setIndex((i) => i + 1);
            setFeedback({ type: 'idle', message: '' });
          }
        }, 650);
      } else {
        playKeySound('error', prefs);
        setWrongCode(e.code);
        const readableKey = e.key === ' ' ? 'Spacebar' : e.key.toUpperCase();
        setFeedback({
          type: 'wrong',
          message: `You pressed "${readableKey}". Look for the highlighted yellow key "${currentTarget.char}" on the diagram below and try again.`,
        });
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      setPressedCodes((prev) => {
        const next = new Set(prev);
        next.delete(e.code);
        return next;
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [stage, index, currentTarget, targetCode, prefs, onComplete]);

  const handleRestart = () => {
    setIndex(0);
    setFeedback({ type: 'idle', message: '' });
    setWrongCode(null);
    setCorrectFlashCode(null);
    setStage('practice');
  };

  const introText =
    'Letters sit in three rows in the center of your keyboard, and numbers sit along the row just above them. Notice that letters on a physical keyboard are arranged in QWERTY order, not alphabetical order. Take your time finding each highlighted key.';

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs text-[var(--text-muted)]">
            Lesson 1 of 9 · {isCompleted ? 'Completed' : 'Getting Started'}
          </div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            Finding Letters and Numbers
          </h2>
        </div>
        <SpeakButton
          text={stage === 'intro' ? introText : stage === 'practice' ? currentTarget.prompt : 'Great job! You found all the letters and numbers.'}
          autoSpeak={prefs.spokenByDefault}
        />
      </div>

      {stage === 'intro' && (
        <div className="space-y-6">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 space-y-4">
            <h3 className="text-lg font-medium text-[var(--text-primary)]">
              Where Keys Are Located
            </h3>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl">
              {introText}
            </p>
            <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
              <li>• <strong className="text-[var(--text-primary)]">Number row:</strong> Runs from 1 to 0 near the top of the keyboard.</li>
              <li>• <strong className="text-[var(--text-primary)]">Letter rows:</strong> Three main rows in the center. Keys F and J have small raised bumps you can feel.</li>
              <li>• <strong className="text-[var(--text-primary)]">Unlimited tries:</strong> If you press a different key by mistake, we will simply point you back to the highlighted key.</li>
            </ul>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setStage('practice')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer hover:opacity-90"
              >
                <span>Start Practice</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <InteractiveKeyboard
            os={prefs.os}
            highlightedCodes={['KeyA', 'KeyM', 'KeyZ', 'Digit5', 'Digit9']}
            showFunctionRow={false}
          />
        </div>
      )}

      {stage === 'practice' && (
        <div className="space-y-6">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 space-y-5">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span className="tabular-nums">Key {index + 1} of {TARGET_SEQUENCE.length}</span>
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Restart</span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              <div className="w-20 h-20 rounded-lg border-2 border-[var(--accent)] bg-[var(--bg-card)] flex items-center justify-center font-mono-typing text-4xl font-bold text-[var(--accent)] shrink-0">
                {currentTarget.char}
              </div>
              <div className="space-y-1.5">
                <p className="text-lg font-medium text-[var(--text-primary)]">
                  {currentTarget.prompt}
                </p>
                <p className="text-sm text-[var(--text-secondary)]">
                  {currentTarget.hint}
                </p>
              </div>
            </div>

            {feedback.type !== 'idle' && (
              <div
                role="status"
                aria-live="polite"
                className={`p-3.5 rounded-md border text-sm ${
                  feedback.type === 'correct'
                    ? 'border-[var(--correct)]/50 bg-[var(--correct)]/10 text-[var(--correct)]'
                    : 'border-[var(--incorrect)]/50 bg-[var(--incorrect)]/10 text-[var(--incorrect)]'
                }`}
              >
                {feedback.message}
              </div>
            )}
          </div>

          <InteractiveKeyboard
            os={prefs.os}
            pressedCodes={pressedCodes}
            highlightedCodes={targetCode && !correctFlashCode ? [targetCode] : []}
            correctCodes={correctFlashCode ? [correctFlashCode] : []}
            incorrectCodes={wrongCode ? [wrongCode] : []}
            showFunctionRow={false}
          />
        </div>
      )}

      {stage === 'done' && (
        <div className="rounded-lg border border-[var(--correct)]/50 bg-[var(--bg-secondary)] p-6 space-y-5">
          <div className="flex items-center gap-3 text-[var(--correct)]">
            <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            <h3 className="text-xl font-semibold text-[var(--text-primary)]">
              Lesson 1 Complete
            </h3>
          </div>
          <p className="text-base text-[var(--text-secondary)] max-w-xl">
            You found every letter and number without rushing. Next, you will learn how to type
            capital letters using the Shift key.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onNextLesson}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer"
            >
              <span>Next Lesson: Capitalizing with Shift</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleRestart}
              className="px-4 py-2.5 rounded-md border border-[var(--border)] bg-[var(--bg-card)] text-sm font-medium text-[var(--text-primary)] cursor-pointer"
            >
              Practice Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
