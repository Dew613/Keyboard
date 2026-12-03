import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import { AccessibilityPreferences } from '../../types';
import { playKeySound } from '../../utils/sound';
import { charToKeyCode, InteractiveKeyboard } from '../InteractiveKeyboard';
import { SpeakButton } from '../SpeakButton';

interface SymbolsShiftLessonProps {
  prefs: AccessibilityPreferences;
  isCompleted: boolean;
  onComplete: () => void;
  onNextLesson: () => void;
}

const NUMBER_SYMBOLS = [
  { num: '1', sym: '!', name: 'Exclamation mark' },
  { num: '2', sym: '@', name: 'At symbol (used in email)' },
  { num: '3', sym: '#', name: 'Number / Pound sign' },
  { num: '4', sym: '$', name: 'Dollar sign' },
  { num: '5', sym: '%', name: 'Percent sign' },
  { num: '6', sym: '^', name: 'Caret' },
  { num: '7', sym: '&', name: 'Ampersand (And)' },
  { num: '8', sym: '*', name: 'Asterisk / Star' },
  { num: '9', sym: '(', name: 'Left parenthesis' },
  { num: '0', sym: ')', name: 'Right parenthesis' },
];

const PRACTICE_SYMBOLS = [
  { char: '!', base: '1', label: 'Exclamation mark (!)' },
  { char: '@', base: '2', label: 'At symbol (@) — used in every email address' },
  { char: '$', base: '4', label: 'Dollar sign ($)' },
  { char: '%', base: '5', label: 'Percent sign (%)' },
  { char: '&', base: '7', label: 'Ampersand (&)' },
  { char: '(', base: '9', label: 'Left parenthesis (' },
  { char: ')', base: '0', label: 'Right parenthesis )' },
  { char: '?', base: '/', label: 'Question mark (?) — hold Shift and press /' },
  { char: ':', base: ';', label: 'Colon (:) — hold Shift and press ;' },
];

export const SymbolsShiftLesson: React.FC<SymbolsShiftLessonProps> = ({
  prefs,
  isCompleted,
  onComplete,
  onNextLesson,
}) => {
  const [stage, setStage] = useState<'learn' | 'practice' | 'done'>('learn');
  const [index, setIndex] = useState(0);
  const [pressedCodes, setPressedCodes] = useState<Set<string>>(new Set());
  const [shiftHeld, setShiftHeld] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'idle' | 'correct' | 'wrong'; text: string }>({
    type: 'idle',
    text: '',
  });

  const currentTarget = PRACTICE_SYMBOLS[index];
  const targetCode = currentTarget ? charToKeyCode(currentTarget.char) : null;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      setPressedCodes((prev) => new Set(prev).add(e.code));
      setShiftHeld(e.shiftKey);

      if (stage !== 'practice') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (['Shift', 'CapsLock', 'Tab', 'Escape'].includes(e.key)) return;

      if (e.key === currentTarget.char) {
        playKeySound('correct', prefs);
        setFeedback({
          type: 'correct',
          text: `Nice! You typed "${currentTarget.char}".`,
        });
        setTimeout(() => {
          setFeedback({ type: 'idle', text: '' });
          if (index + 1 >= PRACTICE_SYMBOLS.length) {
            playKeySound('complete', prefs);
            onComplete();
            setStage('done');
          } else {
            setIndex((i) => i + 1);
          }
        }, 700);
      } else {
        playKeySound('error', prefs);
        if (e.key === currentTarget.base && !e.shiftKey) {
          setFeedback({
            type: 'wrong',
            text: `You pressed "${e.key}" without holding Shift. Hold down Shift first, then press "${currentTarget.base}" to get "${currentTarget.char}".`,
          });
        } else {
          setFeedback({
            type: 'wrong',
            text: `You typed "${e.key}". Hold Shift and press the highlighted key (${currentTarget.base}) to type "${currentTarget.char}".`,
          });
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      setPressedCodes((prev) => {
        const next = new Set(prev);
        next.delete(e.code);
        return next;
      });
      setShiftHeld(e.shiftKey);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [stage, index, currentTarget, prefs, onComplete]);

  const restart = () => {
    setIndex(0);
    setFeedback({ type: 'idle', text: '' });
    setStage('practice');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs text-[var(--text-muted)]">
            Lesson 4 of 9 · {isCompleted ? 'Completed' : 'Symbols & Punctuation'}
          </div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            Typing Symbols Using Shift
          </h2>
        </div>
        <SpeakButton
          text="Most keys on the top number row have two characters. Press the key alone for the number, or hold Shift while pressing the key to type the symbol shown above it."
          autoSpeak={prefs.spokenByDefault}
        />
      </div>

      {stage === 'learn' && (
        <div className="space-y-6">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 space-y-5">
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">
              The Number Row & Top Symbols
            </h3>
            <p className="text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
              Just like capital letters, holding <strong className="text-[var(--text-primary)]">Shift</strong> lets you type the upper symbol printed on number and punctuation keys. On standard US keyboards, the number row produces these symbols:
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {NUMBER_SYMBOLS.map((item) => (
                <div
                  key={item.num}
                  className="p-3 rounded-md border border-[var(--border)] bg-[var(--bg-card)] flex flex-col gap-1"
                >
                  <div className="font-mono-typing text-base text-[var(--text-primary)]">
                    Shift + {item.num} <span className="text-[var(--accent)]">=</span>{' '}
                    <span className="font-bold text-[var(--accent)]">{item.sym}</span>
                  </div>
                  <div className="text-xs text-[var(--text-secondary)]">{item.name}</div>
                </div>
              ))}
            </div>

            <p className="text-xs text-[var(--text-muted)]">
              Note: If you use an international keyboard layout (such as UK or European), some symbols like @ or # may sit in different spots—watch your physical key labels.
            </p>

            <button
              type="button"
              onClick={restart}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer"
            >
              <span>Practice Typing Symbols</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <InteractiveKeyboard
            os={prefs.os}
            pressedCodes={pressedCodes}
            shiftActive={shiftHeld}
            showShiftSymbols={true}
            showFunctionRow={false}
          />
        </div>
      )}

      {stage === 'practice' && (
        <div className="space-y-6">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 space-y-5">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span className="tabular-nums">Symbol {index + 1} of {PRACTICE_SYMBOLS.length}</span>
              <button
                type="button"
                onClick={restart}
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
                  Type: {currentTarget.label}
                </p>
                <p className="text-sm text-[var(--text-secondary)]">
                  Hold <strong className="text-[var(--text-primary)]">Shift</strong>, then press the{' '}
                  <strong className="font-mono-typing text-[var(--accent)]">{currentTarget.base}</strong> key.
                </p>
              </div>
            </div>

            {feedback.type !== 'idle' && (
              <div
                role="status"
                className={`p-3.5 rounded-md border text-sm ${
                  feedback.type === 'correct'
                    ? 'border-[var(--correct)]/50 bg-[var(--correct)]/10 text-[var(--correct)]'
                    : 'border-[var(--incorrect)]/50 bg-[var(--incorrect)]/10 text-[var(--incorrect)]'
                }`}
              >
                {feedback.text}
              </div>
            )}
          </div>

          <InteractiveKeyboard
            os={prefs.os}
            pressedCodes={pressedCodes}
            highlightedCodes={['ShiftLeft', 'ShiftRight', ...(targetCode ? [targetCode] : [])]}
            shiftActive={true}
            showShiftSymbols={true}
            showFunctionRow={false}
          />
        </div>
      )}

      {stage === 'done' && (
        <div className="rounded-lg border border-[var(--correct)]/50 bg-[var(--bg-secondary)] p-6 space-y-5">
          <div className="flex items-center gap-3 text-[var(--correct)]">
            <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            <h3 className="text-xl font-semibold text-[var(--text-primary)]">
              Lesson 4 Complete
            </h3>
          </div>
          <p className="text-base text-[var(--text-secondary)] max-w-xl">
            Well done! You can now type common symbols like @ for email addresses, question marks, dollar signs, and parentheses.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onNextLesson}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer"
            >
              <span>Next Lesson: Backspace and Delete</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={restart}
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
