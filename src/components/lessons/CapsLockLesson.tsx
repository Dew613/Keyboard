import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import { AccessibilityPreferences } from '../../types';
import { playKeySound } from '../../utils/sound';
import { InteractiveKeyboard } from '../InteractiveKeyboard';
import { SpeakButton } from '../SpeakButton';

interface CapsLockLessonProps {
  prefs: AccessibilityPreferences;
  isCompleted: boolean;
  onComplete: () => void;
  onNextLesson: () => void;
}

export const CapsLockLesson: React.FC<CapsLockLessonProps> = ({
  prefs,
  isCompleted,
  onComplete,
  onNextLesson,
}) => {
  const [stage, setStage] = useState<'learn' | 'practice' | 'done'>('learn');
  const [capsOn, setCapsOn] = useState(false);
  const [pressedCodes, setPressedCodes] = useState<Set<string>>(new Set());
  const [step, setStep] = useState<'turn-on' | 'type-upper' | 'turn-off' | 'type-lower'>('turn-on');
  const [upperWord, setUpperWord] = useState('');
  const [lowerWord, setLowerWord] = useState('');
  const [feedback, setFeedback] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      setPressedCodes((prev) => new Set(prev).add(e.code));
      if (typeof e.getModifierState === 'function') {
        const state = e.getModifierState('CapsLock');
        setCapsOn(state);
        if (stage === 'practice') {
          if (step === 'turn-on' && state) {
            playKeySound('correct', prefs);
            setStep('type-upper');
            setFeedback('Caps Lock is now ON. Type the word OPEN.');
            setTimeout(() => inputRef.current?.focus(), 50);
          } else if (step === 'turn-off' && !state) {
            playKeySound('correct', prefs);
            setStep('type-lower');
            setFeedback('Caps Lock is now OFF. Type the word closed in lowercase.');
            setTimeout(() => inputRef.current?.focus(), 50);
          }
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      setPressedCodes((prev) => {
        const next = new Set(prev);
        next.delete(e.code);
        return next;
      });
      if (typeof e.getModifierState === 'function') {
        setCapsOn(e.getModifierState('CapsLock'));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [stage, step, prefs]);

  const handleVirtualCapsClick = () => {
    const next = !capsOn;
    setCapsOn(next);
    if (stage === 'practice') {
      if (step === 'turn-on' && next) {
        playKeySound('correct', prefs);
        setStep('type-upper');
        setFeedback('Caps Lock is now ON. Type the word OPEN.');
      } else if (step === 'turn-off' && !next) {
        playKeySound('correct', prefs);
        setStep('type-lower');
        setFeedback('Caps Lock is now OFF. Type the word closed.');
      }
    }
  };

  const handleUpperChange = (val: string) => {
    setUpperWord(val);
    if (val === 'OPEN') {
      playKeySound('correct', prefs);
      setStep('turn-off');
      setFeedback('Great! Now press Caps Lock again to turn it OFF.');
    } else if (!'OPEN'.startsWith(val)) {
      playKeySound('error', prefs);
      setFeedback('Make sure Caps Lock is ON so all letters appear as uppercase: OPEN.');
    }
  };

  const handleLowerChange = (val: string) => {
    setLowerWord(val);
    if (val === 'closed') {
      playKeySound('complete', prefs);
      onComplete();
      setStage('done');
    } else if (!'closed'.startsWith(val)) {
      playKeySound('error', prefs);
      setFeedback('Make sure Caps Lock is OFF so letters appear in lowercase: closed.');
    }
  };

  const resetPractice = () => {
    setStep('turn-on');
    setUpperWord('');
    setLowerWord('');
    setFeedback('');
    setStage('practice');
  };

  const introText =
    'The Caps Lock key sits on the left side of your keyboard above Shift. Pressing it once locks all letters into capital letters. Pressing it a second time turns it off. Remember: for single capital letters like names, Shift is still the best everyday method.';

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs text-[var(--text-muted)]">
            Lesson 3 of 9 · {isCompleted ? 'Completed' : 'Modifier Keys'}
          </div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            Understanding Caps Lock
          </h2>
        </div>
        <SpeakButton
          text={stage === 'learn' ? introText : 'Follow the four steps to turn Caps Lock on, type OPEN, turn it off, and type closed.'}
          autoSpeak={prefs.spokenByDefault}
        />
      </div>

      {stage === 'learn' && (
        <div className="space-y-6">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 space-y-5">
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">
              How Caps Lock Works
            </h3>
            <p className="text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl">
              {introText}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="p-4 rounded-md border border-[var(--border)] bg-[var(--bg-card)] space-y-1.5">
                <div className="font-semibold text-[var(--text-primary)]">How to recognize it is ON</div>
                <p className="text-[var(--text-secondary)]">
                  Many keyboards have a small light on the Caps Lock key or above the number keys. Also, every letter you type will appear in capitals (LIKE THIS).
                </p>
              </div>
              <div className="p-4 rounded-md border border-[var(--border)] bg-[var(--bg-card)] space-y-1.5">
                <div className="font-semibold text-[var(--text-primary)]">When to use it vs. Shift</div>
                <p className="text-[var(--text-secondary)]">
                  Use Caps Lock for whole headings or acronyms (USA, NASA, STOP). Use <strong className="text-[var(--accent)]">Shift</strong> for single capital letters in names and sentences.
                </p>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={resetPractice}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer"
              >
                <span>Try Caps Lock Exercise</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <InteractiveKeyboard
            os={prefs.os}
            pressedCodes={pressedCodes}
            highlightedCodes={['CapsLock']}
            capsLockActive={capsOn}
            showFunctionRow={false}
          />
        </div>
      )}

      {stage === 'practice' && (
        <div className="space-y-6">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-[var(--text-primary)]">
                  Caps Lock Status:
                </span>
                <span
                  className={`px-2.5 py-1 rounded text-xs font-mono-typing font-semibold border ${
                    capsOn
                      ? 'border-[var(--correct)] bg-[var(--correct)]/15 text-[var(--correct)]'
                      : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
                  }`}
                >
                  {capsOn ? 'ON (UPPERCASE)' : 'OFF (lowercase)'}
                </span>
              </div>
              <button
                type="button"
                onClick={resetPractice}
                className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Restart</span>
              </button>
            </div>

            <div className="space-y-4">
              {step === 'turn-on' && (
                <div className="p-4 rounded-md border border-[var(--accent)]/60 bg-[var(--bg-card)] space-y-3">
                  <p className="text-base font-medium text-[var(--text-primary)]">
                    Step 1: Press the Caps Lock key once on your keyboard to turn it ON.
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    If your keyboard does not report Caps Lock status to the browser, you may also click the highlighted Caps Lock key below.
                  </p>
                </div>
              )}

              {step === 'type-upper' && (
                <div className="p-4 rounded-md border border-[var(--accent)]/60 bg-[var(--bg-card)] space-y-3">
                  <label htmlFor="caps-upper-input" className="block text-base font-medium text-[var(--text-primary)]">
                    Step 2: With Caps Lock ON, type the word <span className="font-mono-typing text-[var(--accent)]">OPEN</span>
                  </label>
                  <input
                    id="caps-upper-input"
                    ref={inputRef}
                    type="text"
                    value={upperWord}
                    onChange={(e) => handleUpperChange(e.target.value)}
                    placeholder="Type OPEN..."
                    className="w-full px-4 py-3 rounded-md border border-[var(--border)] bg-[var(--bg-main)] text-[var(--text-primary)] font-mono-typing text-lg"
                  />
                </div>
              )}

              {step === 'turn-off' && (
                <div className="p-4 rounded-md border border-[var(--accent)]/60 bg-[var(--bg-card)] space-y-3">
                  <p className="text-base font-medium text-[var(--text-primary)]">
                    Step 3: Now press Caps Lock again to turn it OFF.
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Always remember to turn Caps Lock back off when you finish typing an uppercase word.
                  </p>
                </div>
              )}

              {step === 'type-lower' && (
                <div className="p-4 rounded-md border border-[var(--accent)]/60 bg-[var(--bg-card)] space-y-3">
                  <label htmlFor="caps-lower-input" className="block text-base font-medium text-[var(--text-primary)]">
                    Step 4: With Caps Lock OFF, type the word <span className="font-mono-typing text-[var(--accent)]">closed</span>
                  </label>
                  <input
                    id="caps-lower-input"
                    ref={inputRef}
                    type="text"
                    value={lowerWord}
                    onChange={(e) => handleLowerChange(e.target.value)}
                    placeholder="Type closed..."
                    className="w-full px-4 py-3 rounded-md border border-[var(--border)] bg-[var(--bg-main)] text-[var(--text-primary)] font-mono-typing text-lg"
                  />
                </div>
              )}

              {feedback && (
                <div role="status" className="text-sm text-[var(--text-secondary)]">
                  {feedback}
                </div>
              )}
            </div>
          </div>

          <InteractiveKeyboard
            os={prefs.os}
            pressedCodes={pressedCodes}
            highlightedCodes={step === 'turn-on' || step === 'turn-off' ? ['CapsLock'] : []}
            capsLockActive={capsOn}
            showFunctionRow={false}
            onVirtualKeyPress={(code) => {
              if (code === 'CapsLock') handleVirtualCapsClick();
            }}
          />
        </div>
      )}

      {stage === 'done' && (
        <div className="rounded-lg border border-[var(--correct)]/50 bg-[var(--bg-secondary)] p-6 space-y-5">
          <div className="flex items-center gap-3 text-[var(--correct)]">
            <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            <h3 className="text-xl font-semibold text-[var(--text-primary)]">
              Lesson 3 Complete
            </h3>
          </div>
          <p className="text-base text-[var(--text-secondary)] max-w-xl">
            You turned Caps Lock on, typed an uppercase word, and remembered to turn it back off.
            For single capital letters, remember that holding Shift is still quickest!
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onNextLesson}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer"
            >
              <span>Next Lesson: Typing Symbols Using Shift</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={resetPractice}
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
