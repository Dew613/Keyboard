import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Play, RotateCcw } from 'lucide-react';
import { AccessibilityPreferences } from '../../types';
import { playKeySound } from '../../utils/sound';
import { charToKeyCode, InteractiveKeyboard } from '../InteractiveKeyboard';
import { SpeakButton } from '../SpeakButton';

interface ShiftCapitalizationLessonProps {
  prefs: AccessibilityPreferences;
  isCompleted: boolean;
  onComplete: () => void;
  onNextLesson: () => void;
}

type PartId = 'part-a' | 'part-b' | 'part-c' | 'part-d' | 'part-e' | 'complete';

const PRACTICE_EXERCISES: {
  id: number;
  title: string;
  description: string;
  items: string[];
}[] = [
  {
    id: 1,
    title: 'Exercise 1: Type one capital letter',
    description: 'Hold down either Shift key, press A, then release both keys.',
    items: ['A'],
  },
  {
    id: 2,
    title: 'Exercise 2: Individual capital letters',
    description: 'Type each capital letter one at a time using Shift.',
    items: ['B', 'M', 'T', 'R', 'S'],
  },
  {
    id: 3,
    title: 'Exercise 3: Capitalize names and words',
    description: 'Hold Shift only for the first letter, then release Shift to finish the word in lowercase.',
    items: ['John', 'Mary', 'Apple', 'Friday', 'London'],
  },
  {
    id: 4,
    title: 'Exercise 4: Capitalize full sentences',
    description: 'Start each sentence with a Shift capital letter and end with a period.',
    items: [
      'The cat is sleeping.',
      'My name is John.',
      'Today is a beautiful day.',
      'I enjoy learning new things.',
    ],
  },
];

const QUIZ_QUESTIONS = [
  {
    q: 'Which key should you hold to make one letter uppercase?',
    options: ['Shift', 'Spacebar', 'Backspace', 'Escape'],
    answer: 0,
    explanation: 'Hold down Shift while pressing the letter key to capitalize that single letter.',
  },
  {
    q: 'Do you release Shift after pressing the letter?',
    options: [
      'Yes, release Shift so the next letters stay lowercase',
      'No, keep holding Shift for the rest of the sentence',
    ],
    answer: 0,
    explanation: 'Release Shift right after typing the capital letter so your remaining letters return to lowercase automatically.',
  },
  {
    q: 'Is Caps Lock the best everyday method for capitalizing just one letter?',
    options: [
      'No — Shift is faster and easier for single capital letters',
      'Yes — always turn Caps Lock on and off for each name',
    ],
    answer: 0,
    explanation: 'Shift is the recommended everyday method for names, places, and sentence starts because it returns to lowercase automatically.',
  },
  {
    q: 'What happens if you keep Caps Lock turned on?',
    options: [
      'Every letter you type will appear in ALL CAPITAL LETTERS until you turn it off',
      'Only the first letter of each sentence will be capitalized',
    ],
    answer: 0,
    explanation: 'When Caps Lock is on, every letter becomes uppercase until you press Caps Lock again to turn it off.',
  },
];

export const ShiftCapitalizationLesson: React.FC<ShiftCapitalizationLessonProps> = ({
  prefs,
  isCompleted,
  onComplete,
  onNextLesson,
}) => {
  const [part, setPart] = useState<PartId>('part-a');
  const [pressedCodes, setPressedCodes] = useState<Set<string>>(new Set());
  const [shiftHeld, setShiftHeld] = useState(false);

  // Part B animated demo state
  const [demoStep, setDemoStep] = useState<0 | 1 | 2 | 3>(0);
  const [demoPlaying, setDemoPlaying] = useState(false);

  // Part D guided practice state
  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [itemIdx, setItemIdx] = useState(0);
  const [typedValue, setTypedValue] = useState('');
  const [practiceNote, setPracticeNote] = useState<{
    type: 'info' | 'correct' | 'warning';
    text: string;
  } | null>(null);
  const [usedCapsWarning, setUsedCapsWarning] = useState(false);
  const lastUpperShiftRef = useRef<boolean | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Part E quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      setPressedCodes((prev) => new Set(prev).add(e.code));
      setShiftHeld(e.shiftKey);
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
  }, []);

  // Demo animation timer
  useEffect(() => {
    if (!demoPlaying) return;
    setDemoStep(1);
    const t1 = setTimeout(() => setDemoStep(2), 950);
    const t2 = setTimeout(() => setDemoStep(3), 2100);
    const t3 = setTimeout(() => {
      setDemoPlaying(false);
    }, 3400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [demoPlaying]);

  useEffect(() => {
    if (part === 'part-d') {
      inputRef.current?.focus();
    }
  }, [part, exerciseIdx, itemIdx]);

  const currentExercise = PRACTICE_EXERCISES[exerciseIdx];
  const currentTarget = currentExercise?.items[itemIdx] || '';

  const handlePracticeKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Track if Shift was held when typing an uppercase letter
    if (e.key.length === 1 && /[A-Z]/.test(e.key)) {
      const capsOn = typeof e.getModifierState === 'function' ? e.getModifierState('CapsLock') : false;
      if (e.shiftKey && !capsOn) {
        lastUpperShiftRef.current = true;
        setUsedCapsWarning(false);
      } else if (capsOn && !e.shiftKey) {
        lastUpperShiftRef.current = false;
        setUsedCapsWarning(true);
      } else {
        lastUpperShiftRef.current = null;
      }
    }
  };

  const handlePracticeChange = (value: string) => {
    setTypedValue(value);

    // Check prefix accuracy
    if (!currentTarget.startsWith(value)) {
      playKeySound('error', prefs);
      const nextExpected = currentTarget[value.length - 1];
      const typedChar = value[value.length - 1];
      if (
        nextExpected &&
        typedChar &&
        nextExpected.toLowerCase() === typedChar.toLowerCase() &&
        nextExpected !== typedChar
      ) {
        if (/[A-Z]/.test(nextExpected)) {
          setPracticeNote({
            type: 'warning',
            text: `Almost! You typed lowercase "${typedChar}". Hold Shift while pressing "${nextExpected.toLowerCase()}" to make a capital "${nextExpected}".`,
          });
        } else {
          setPracticeNote({
            type: 'warning',
            text: `You typed uppercase "${typedChar}". Make sure you release Shift (and that Caps Lock is off) for lowercase letters.`,
          });
        }
      } else {
        setPracticeNote({
          type: 'warning',
          text: `Check the spelling — expected "${currentTarget}". You can press Backspace to fix it.`,
        });
      }
      return;
    }

    if (value === currentTarget) {
      playKeySound('correct', prefs);
      const reminder = usedCapsWarning
        ? ' Correct text! Next time, try holding Shift instead of using Caps Lock so letters return to lowercase automatically.'
        : ' Great Shift technique!';
      setPracticeNote({
        type: 'correct',
        text: `Well done — "${currentTarget}" is complete.${reminder}`,
      });

      setTimeout(() => {
        setTypedValue('');
        setPracticeNote(null);
        setUsedCapsWarning(false);
        if (itemIdx + 1 < currentExercise.items.length) {
          setItemIdx((i) => i + 1);
        } else if (exerciseIdx + 1 < PRACTICE_EXERCISES.length) {
          setExerciseIdx((e) => e + 1);
          setItemIdx(0);
        } else {
          setPart('part-e');
        }
      }, 850);
    } else {
      setPracticeNote(null);
    }
  };

  const nextCharNeeded = currentTarget[typedValue.length] || '';
  const needsShiftNow = /[A-Z]/.test(nextCharNeeded);
  const nextCharCode = charToKeyCode(nextCharNeeded);
  const practiceHighlightedCodes = [
    ...(needsShiftNow ? ['ShiftLeft', 'ShiftRight'] : []),
    ...(nextCharCode ? [nextCharCode] : []),
  ];

  const allQuizAnswered = QUIZ_QUESTIONS.every((_, i) => quizAnswers[i] !== undefined);
  const allQuizCorrect = QUIZ_QUESTIONS.every((q, i) => quizAnswers[i] === q.answer);

  const demoHighlighted =
    demoStep === 1
      ? ['ShiftLeft']
      : demoStep === 2
      ? ['ShiftLeft', 'KeyA']
      : demoStep === 3
      ? []
      : ['ShiftLeft', 'ShiftRight'];

  const parts: { id: PartId; label: string }[] = [
    { id: 'part-a', label: 'A. Capital Letters' },
    { id: 'part-b', label: 'B. How Shift Works' },
    { id: 'part-c', label: 'C. Why Shift First' },
    { id: 'part-d', label: 'D. Guided Practice' },
    { id: 'part-e', label: 'E. Knowledge Check' },
  ];

  const spokenSummary: Record<PartId, string> = {
    'part-a':
      'Most letters have two versions: lowercase and uppercase. When typing normally, your keyboard produces lowercase letters. To type a capital letter, hold down the Shift key while pressing the letter you want.',
    'part-b':
      'Locate the Shift key on the left or right side of the keyboard. Press and hold Shift. While holding Shift, press the letter A. Then release both keys. You will see lowercase a become capital A.',
    'part-c':
      'Shift is the recommended method for capitalizing individual letters during everyday typing, such as names and the start of sentences, because your keyboard returns to lowercase automatically when you release Shift.',
    'part-d': `Exercise ${currentExercise.id}. ${currentExercise.description} Type: ${currentTarget}`,
    'part-e': 'Answer these four quick questions to review what you learned about Shift.',
    complete:
      "Great work! You now know how to capitalize letters using Shift. This is the method you'll use most often when typing names and sentences.",
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs text-[var(--text-muted)]">
            Lesson 2 of 9 · Recommended Essential Skill · {isCompleted ? 'Completed' : 'In Progress'}
          </div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            Capitalizing Letters Using Shift
          </h2>
        </div>
        <SpeakButton text={spokenSummary[part]} autoSpeak={prefs.spokenByDefault} />
      </div>

      {/* Step tabs */}
      {part !== 'complete' && (
        <div className="flex flex-wrap gap-1.5 border-b border-[var(--border)] pb-3">
          {parts.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPart(p.id)}
              className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                part === p.id
                  ? 'bg-[var(--accent-bg)] text-[var(--accent-text)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}

      {/* Part A: Understanding Capital Letters */}
      {part === 'part-a' && (
        <div className="space-y-6">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 space-y-5">
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">
              Part A: Understanding Capital Letters
            </h3>
            <div className="space-y-3 text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl">
              <p>Most letters have two versions: lowercase and uppercase.</p>
              <div className="grid grid-cols-3 gap-3 max-w-sm py-2 font-mono-typing text-lg">
                <div className="p-3 rounded border border-[var(--border)] bg-[var(--bg-card)] text-center text-[var(--text-primary)]">
                  a <span className="text-[var(--accent)]">→</span> A
                </div>
                <div className="p-3 rounded border border-[var(--border)] bg-[var(--bg-card)] text-center text-[var(--text-primary)]">
                  b <span className="text-[var(--accent)]">→</span> B
                </div>
                <div className="p-3 rounded border border-[var(--border)] bg-[var(--bg-card)] text-center text-[var(--text-primary)]">
                  c <span className="text-[var(--accent)]">→</span> C
                </div>
              </div>
              <p>
                When typing normally, your keyboard produces lowercase letters.
              </p>
              <p className="text-[var(--text-primary)] font-medium">
                To type a capital letter, you can hold down the Shift key while pressing the letter you want.
              </p>
              <p className="text-sm text-[var(--text-secondary)]">
                Notice there are two Shift keys—one on the left side and one on the right side. Both do the exact same job.
              </p>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setPart('part-b')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer"
              >
                <span>Next: See How Shift Works</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <InteractiveKeyboard
            os={prefs.os}
            pressedCodes={pressedCodes}
            highlightedCodes={['ShiftLeft', 'ShiftRight']}
            shiftActive={shiftHeld}
            showFunctionRow={false}
          />
        </div>
      )}

      {/* Part B: Demonstrate How Shift Works */}
      {part === 'part-b' && (
        <div className="space-y-6">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                Part B: How Shift Works (Step-by-Step)
              </h3>
              <button
                type="button"
                onClick={() => setDemoPlaying(true)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-[var(--accent)] text-[var(--accent)] hover:bg-[var(--accent-bg)] hover:text-[var(--accent-text)] text-xs font-semibold transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{demoPlaying ? 'Playing Demonstration...' : 'Play Demonstration'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <ol className="space-y-3 text-sm sm:text-base">
                <li className={`p-2.5 rounded border ${demoStep === 1 ? 'border-[var(--accent)] bg-[var(--bg-card)] text-[var(--text-primary)]' : 'border-transparent text-[var(--text-secondary)]'}`}>
                  <strong className="text-[var(--text-primary)]">1.</strong> Locate the Shift key on the left or right side of the keyboard.
                </li>
                <li className={`p-2.5 rounded border ${demoStep === 1 || demoStep === 2 ? 'border-[var(--accent)] bg-[var(--bg-card)] text-[var(--text-primary)]' : 'border-transparent text-[var(--text-secondary)]'}`}>
                  <strong className="text-[var(--text-primary)]">2.</strong> Press and <strong className="text-[var(--accent)]">HOLD</strong> Shift down (do not let go yet).
                </li>
                <li className={`p-2.5 rounded border ${demoStep === 2 ? 'border-[var(--accent)] bg-[var(--bg-card)] text-[var(--text-primary)]' : 'border-transparent text-[var(--text-secondary)]'}`}>
                  <strong className="text-[var(--text-primary)]">3.</strong> While holding Shift, press the letter <strong className="font-mono-typing text-[var(--text-primary)]">A</strong>.
                </li>
                <li className={`p-2.5 rounded border ${demoStep === 3 ? 'border-[var(--correct)] bg-[var(--bg-card)] text-[var(--text-primary)]' : 'border-transparent text-[var(--text-secondary)]'}`}>
                  <strong className="text-[var(--text-primary)]">4.</strong> Release both keys. Shift must remain held while the letter is pressed.
                </li>
              </ol>

              <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-card)] p-6 text-center space-y-2">
                <div className="text-xs text-[var(--text-muted)]">Result on screen</div>
                <div className="font-mono-typing text-4xl sm:text-5xl font-bold text-[var(--text-primary)] py-2">
                  <span className="text-[var(--text-muted)]">a</span>
                  <span className="mx-3 text-[var(--accent)]">→</span>
                  <span className={demoStep >= 2 ? 'text-[var(--correct)]' : 'text-[var(--text-primary)]'}>A</span>
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {demoStep === 1 && 'Holding Shift...'}
                  {demoStep === 2 && 'Shift held + A pressed → Capital A!'}
                  {demoStep === 3 && 'Both keys released. Ready for lowercase again.'}
                  {demoStep === 0 && 'Click "Play Demonstration" or try holding Shift on your keyboard.'}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPart('part-a')}
                className="px-4 py-2.5 rounded-md border border-[var(--border)] bg-[var(--bg-card)] text-sm text-[var(--text-primary)] cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => setPart('part-c')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer"
              >
                <span>Next: Why Shift Is Recommended</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <InteractiveKeyboard
            os={prefs.os}
            pressedCodes={pressedCodes}
            highlightedCodes={demoHighlighted}
            shiftActive={shiftHeld || demoStep === 1 || demoStep === 2}
            showFunctionRow={false}
          />
        </div>
      )}

      {/* Part C: Why Shift Is the Recommended Method */}
      {part === 'part-c' && (
        <div className="space-y-6">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 space-y-6">
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                Part C: Why Shift Is the Recommended Everyday Method
              </h3>
              <p className="text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
                Both Shift and Caps Lock can create capital letters, but <strong className="text-[var(--text-primary)]">Shift is the recommended method for ordinary capitalization</strong>—such as names, places, and the first letter of sentences.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-lg border border-[var(--accent)]/60 bg-[var(--bg-card)] p-5 space-y-3">
                <div className="text-xs font-medium text-[var(--accent)]">Recommended for Everyday Typing</div>
                <h4 className="text-lg font-semibold text-[var(--text-primary)]">Shift</h4>
                <div className="p-3 rounded bg-[var(--bg-secondary)] font-mono-typing text-base text-[var(--text-primary)]">
                  Shift + h <span className="text-[var(--accent)]">→</span> H
                </div>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
                  <li>• Hold Shift while pressing one letter.</li>
                  <li>• Capitalizes only that single letter.</li>
                  <li>• Automatically returns to lowercase when you let go.</li>
                  <li>• Ideal for names, places, and starting sentences.</li>
                </ul>
              </div>

              <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-card)] p-5 space-y-3">
                <div className="text-xs font-medium text-[var(--text-muted)]">For Entire Words in Capitals</div>
                <h4 className="text-lg font-semibold text-[var(--text-primary)]">Caps Lock</h4>
                <div className="p-3 rounded bg-[var(--bg-secondary)] font-mono-typing text-base text-[var(--text-primary)]">
                  Caps Lock ON + hello <span className="text-[var(--accent)]">→</span> HELLO
                </div>
                <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
                  <li>• Press Caps Lock once to turn capitalization on.</li>
                  <li>• Every letter you type stays uppercase.</li>
                  <li>• You must remember to press Caps Lock again to turn it off.</li>
                  <li>• Useful when typing an entire word or heading in uppercase.</li>
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setPart('part-b')}
                className="px-4 py-2.5 rounded-md border border-[var(--border)] bg-[var(--bg-card)] text-sm text-[var(--text-primary)] cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => setPart('part-d')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer"
              >
                <span>Start Guided Practice</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Part D: Guided Practice */}
      {part === 'part-d' && (
        <div className="space-y-6">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs text-[var(--text-muted)] tabular-nums">
                  {currentExercise.title} · Item {itemIdx + 1} of {currentExercise.items.length}
                </div>
                <p className="text-sm text-[var(--text-secondary)] mt-1">
                  {currentExercise.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setExerciseIdx(0);
                  setItemIdx(0);
                  setTypedValue('');
                  setPracticeNote(null);
                  inputRef.current?.focus();
                }}
                className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Restart Practice</span>
              </button>
            </div>

            {/* Target display */}
            <div className="rounded-md border border-[var(--border)] bg-[var(--bg-card)] p-5 space-y-4">
              <div className="text-xs text-[var(--text-muted)]">Type this exact text:</div>
              <div className="font-mono-typing text-2xl sm:text-3xl tracking-wide break-words">
                {currentTarget.split('').map((ch, idx) => {
                  const typedChar = typedValue[idx];
                  let cls = 'text-[var(--text-muted)]';
                  if (idx < typedValue.length) {
                    cls = typedChar === ch ? 'text-[var(--correct)]' : 'text-[var(--incorrect)] underline';
                  } else if (idx === typedValue.length) {
                    cls = 'text-[var(--accent)] underline decoration-2 underline-offset-4';
                  }
                  return (
                    <span key={idx} className={cls}>
                      {ch}
                    </span>
                  );
                })}
              </div>

              <div>
                <label htmlFor="shift-practice-input" className="sr-only">
                  Type the requested text here
                </label>
                <input
                  id="shift-practice-input"
                  ref={inputRef}
                  type="text"
                  value={typedValue}
                  onKeyDown={handlePracticeKeyDown}
                  onChange={(e) => handlePracticeChange(e.target.value)}
                  placeholder="Click here and type..."
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  className="w-full px-4 py-3 rounded-md border border-[var(--border)] bg-[var(--bg-main)] text-[var(--text-primary)] font-mono-typing text-lg focus:border-[var(--accent)]"
                />
              </div>

              {needsShiftNow && (
                <div className="text-xs text-[var(--accent)]">
                  Hint: Hold down Shift, then press "{nextCharNeeded.toLowerCase()}" to type capital "{nextCharNeeded}".
                </div>
              )}

              {practiceNote && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`p-3 rounded-md border text-sm ${
                    practiceNote.type === 'correct'
                      ? 'border-[var(--correct)]/50 bg-[var(--correct)]/10 text-[var(--correct)]'
                      : 'border-[var(--incorrect)]/50 bg-[var(--incorrect)]/10 text-[var(--incorrect)]'
                  }`}
                >
                  {practiceNote.text}
                </div>
              )}
            </div>

            <div className="flex justify-between items-center pt-1">
              <button
                type="button"
                onClick={() => setPart('part-c')}
                className="px-4 py-2 rounded-md border border-[var(--border)] bg-[var(--bg-card)] text-sm text-[var(--text-primary)] cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => setPart('part-e')}
                className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline cursor-pointer"
              >
                Skip to Knowledge Check
              </button>
            </div>
          </div>

          <InteractiveKeyboard
            os={prefs.os}
            pressedCodes={pressedCodes}
            highlightedCodes={practiceHighlightedCodes}
            shiftActive={shiftHeld || needsShiftNow}
            showFunctionRow={false}
          />
        </div>
      )}

      {/* Part E: Interactive Knowledge Check */}
      {part === 'part-e' && (
        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 space-y-6">
          <div className="space-y-1">
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">
              Part E: Quick Knowledge Check
            </h3>
            <p className="text-sm text-[var(--text-secondary)]">
              Review what you learned about Shift and Caps Lock.
            </p>
          </div>

          <div className="space-y-5">
            {QUIZ_QUESTIONS.map((item, qIdx) => {
              const selected = quizAnswers[qIdx];
              const isCorrect = selected === item.answer;
              return (
                <div key={qIdx} className="p-4 rounded-md border border-[var(--border)] bg-[var(--bg-card)] space-y-3">
                  <p className="font-medium text-sm sm:text-base text-[var(--text-primary)]">
                    {qIdx + 1}. {item.q}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {item.options.map((opt, oIdx) => {
                      const chosen = selected === oIdx;
                      let btnStyle =
                        'border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:border-[var(--accent)]';
                      if (chosen) {
                        btnStyle =
                          oIdx === item.answer
                            ? 'border-[var(--correct)] bg-[var(--correct)]/15 text-[var(--correct)]'
                            : 'border-[var(--incorrect)] bg-[var(--incorrect)]/15 text-[var(--incorrect)]';
                      }
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => {
                            setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }));
                            playKeySound(oIdx === item.answer ? 'correct' : 'error', prefs);
                          }}
                          className={`p-3 rounded-md border text-left text-sm transition-colors cursor-pointer ${btnStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {selected !== undefined && (
                    <p className={`text-xs ${isCorrect ? 'text-[var(--correct)]' : 'text-[var(--incorrect)]'}`}>
                      {isCorrect ? 'Correct: ' : 'Not quite: '}
                      {item.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => setPart('part-d')}
              className="px-4 py-2.5 rounded-md border border-[var(--border)] bg-[var(--bg-card)] text-sm text-[var(--text-primary)] cursor-pointer"
            >
              Back to Practice
            </button>
            <button
              type="button"
              disabled={!allQuizAnswered || !allQuizCorrect}
              onClick={() => {
                playKeySound('complete', prefs);
                onComplete();
                setPart('complete');
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span>Complete Lesson</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Completion Screen */}
      {part === 'complete' && (
        <div className="rounded-lg border border-[var(--correct)]/50 bg-[var(--bg-secondary)] p-6 space-y-5">
          <div className="flex items-center gap-3 text-[var(--correct)]">
            <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            <h3 className="text-xl font-semibold text-[var(--text-primary)]">
              Lesson 2 Complete
            </h3>
          </div>
          <p className="text-base text-[var(--text-primary)] max-w-2xl leading-relaxed">
            Great work! You now know how to capitalize letters using Shift. This is the method you'll use most often when typing names and sentences.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onNextLesson}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer"
            >
              <span>Next Lesson: Understanding Caps Lock</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                setExerciseIdx(0);
                setItemIdx(0);
                setTypedValue('');
                setPart('part-a');
              }}
              className="px-4 py-2.5 rounded-md border border-[var(--border)] bg-[var(--bg-card)] text-sm font-medium text-[var(--text-primary)] cursor-pointer"
            >
              Review Lesson
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
