import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Play, RotateCcw } from 'lucide-react';
import { AccessibilityPreferences } from '../../types';
import { playKeySound } from '../../utils/sound';
import { InteractiveKeyboard } from '../InteractiveKeyboard';
import { SpeakButton } from '../SpeakButton';

interface TabNavigationLessonProps {
  prefs: AccessibilityPreferences;
  isCompleted: boolean;
  onComplete: () => void;
  onNextLesson: () => void;
}

type TabPart = 'part-a' | 'part-bcd' | 'part-e' | 'part-f' | 'part-g' | 'complete';

const REG_FIELDS: {
  key: keyof typeof REG_EXPECTED;
  label: string;
  placeholder: string;
}[] = [
  { key: 'firstName', label: 'First Name', placeholder: 'Type Margaret' },
  { key: 'lastName', label: 'Last Name', placeholder: 'Type Johnson' },
  { key: 'email', label: 'Email Address', placeholder: 'Type margaret@example.com' },
  { key: 'phone', label: 'Phone Number', placeholder: 'Type 5551234567' },
  { key: 'city', label: 'City', placeholder: 'Type Boston' },
  { key: 'state', label: 'State', placeholder: 'Type Massachusetts' },
  { key: 'zip', label: 'ZIP Code', placeholder: 'Type 02110' },
];

const REG_EXPECTED = {
  firstName: 'Margaret',
  lastName: 'Johnson',
  email: 'margaret@example.com',
  phone: '5551234567',
  city: 'Boston',
  state: 'Massachusetts',
  zip: '02110',
};

const TAB_QUIZ = [
  {
    q: 'What does the Tab key do on an online form?',
    options: [
      'Moves your cursor forward to the next box or button',
      'Deletes the last word you typed',
    ],
    answer: 0,
    explanation: 'Pressing Tab moves keyboard focus forward to the next input box, dropdown, or button.',
  },
  {
    q: 'How do you move backward to the previous field?',
    options: ['Hold Shift and press Tab', 'Press Spacebar twice'],
    answer: 0,
    explanation: 'Shift + Tab moves focus backward to the previous field.',
  },
  {
    q: 'Can you use Tab to reach buttons like Submit?',
    options: ['Yes, Tab moves through boxes and reaches buttons too', 'No, you can only click buttons with a mouse'],
    answer: 0,
    explanation: 'Tab moves through text boxes, dropdowns, checkboxes, and buttons.',
  },
  {
    q: 'What key can activate a focused button?',
    options: ['Enter (or Return)', 'Caps Lock'],
    answer: 0,
    explanation: 'When a button is highlighted with focus, pressing Enter activates it.',
  },
  {
    q: 'Do you need your mouse to fill out most online forms?',
    options: [
      'No, you can navigate almost every field with Tab and your keyboard',
      'Yes, you must click into every single box',
    ],
    answer: 0,
    explanation: 'Once your cursor is in the first box, you can complete most forms purely with Tab, Shift + Tab, arrows, Space, and Enter.',
  },
];

export const TabNavigationLesson: React.FC<TabNavigationLessonProps> = ({
  prefs,
  isCompleted,
  onComplete,
  onNextLesson,
}) => {
  const [part, setPart] = useState<TabPart>('part-a');
  const [pressedCodes, setPressedCodes] = useState<Set<string>>(new Set());

  // Part A demo animation
  const [demoFocusIdx, setDemoFocusIdx] = useState(0);
  const [demoRunning, setDemoRunning] = useState(false);

  // Part B/C/D Registration Form
  const [regValues, setRegValues] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    city: '',
    state: '',
    zip: '',
  });
  const [regFocusedIndex, setRegFocusedIndex] = useState<number>(0); // 0..6 fields, 7 submit
  const [regVisited, setRegVisited] = useState<Set<string>>(new Set(['firstName']));
  const [regTabCount, setRegTabCount] = useState(0);
  const [regFeedback, setRegFeedback] = useState<{ type: 'info' | 'warning' | 'success'; text: string } | null>(null);
  const [regCompleted, setRegCompleted] = useState(false);
  const firstInputRef = useRef<HTMLInputElement>(null);

  // Part E Shift+Tab Backward Navigation Exercise
  const [backFields, setBackFields] = useState({
    f1: 'Margaret',
    f2: 'Jonson', // intentional typo for user to step back and fix to Johnson
    f3: 'Boston',
  });
  const [backFocus, setBackFocus] = useState<'f1' | 'f2' | 'f3' | 'done'>('f1');
  const [backUsedShiftTab, setBackUsedShiftTab] = useState(false);
  const [backReachedF3First, setBackReachedF3First] = useState(false);
  const [backStatus, setBackStatus] = useState(
    'Step 1: Click into Box 1, then press Tab twice to move forward to Box 3 (City).'
  );
  const backF1Ref = useRef<HTMLInputElement>(null);

  // Part F Appointment Form
  const [appt, setAppt] = useState({
    name: '',
    email: '',
    date: '',
    time: '',
    reason: '',
    comments: '',
  });
  const [apptTabCount, setApptTabCount] = useState(0);
  const [apptVisited, setApptVisited] = useState<Set<string>>(new Set());
  const [apptFeedback, setApptFeedback] = useState<string>('');
  const [apptSubmitted, setApptSubmitted] = useState(false);
  const apptNameRef = useRef<HTMLInputElement>(null);

  // Part G Knowledge check
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => setPressedCodes((prev) => new Set(prev).add(e.code));
    const onUp = (e: KeyboardEvent) =>
      setPressedCodes((prev) => {
        const next = new Set(prev);
        next.delete(e.code);
        return next;
      });
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  // Part A demo loop
  useEffect(() => {
    if (!demoRunning) return;
    const interval = setInterval(() => {
      setDemoFocusIdx((prev) => (prev + 1) % 4);
    }, 950);
    const stop = setTimeout(() => setDemoRunning(false), 4800);
    return () => {
      clearInterval(interval);
      clearTimeout(stop);
    };
  }, [demoRunning]);

  // Focus first field when entering Part B/C/D or Part E or Part F
  useEffect(() => {
    if (part === 'part-bcd') {
      setTimeout(() => firstInputRef.current?.focus(), 60);
    } else if (part === 'part-e') {
      setTimeout(() => backF1Ref.current?.focus(), 60);
    } else if (part === 'part-f') {
      setTimeout(() => apptNameRef.current?.focus(), 60);
    }
  }, [part]);

  const handleRegKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Tab') {
      setRegTabCount((c) => c + 1);
      playKeySound('correct', prefs);
    }
  };

  const resetRegForm = () => {
    setRegValues({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      city: '',
      state: '',
      zip: '',
    });
    setRegVisited(new Set(['firstName']));
    setRegTabCount(0);
    setRegFocusedIndex(0);
    setRegFeedback(null);
    setRegCompleted(false);
    setTimeout(() => firstInputRef.current?.focus(), 40);
  };

  const handleRegSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const missingOrWrong = REG_FIELDS.filter(
      (f) => regValues[f.key].trim() !== REG_EXPECTED[f.key]
    );

    if (missingOrWrong.length > 0) {
      playKeySound('error', prefs);
      const firstIssue = missingOrWrong[0];
      setRegFeedback({
        type: 'warning',
        text: `Please check "${firstIssue.label}". Expected: "${REG_EXPECTED[firstIssue.key]}". Use Shift + Tab to move back if needed.`,
      });
      return;
    }

    if (regTabCount < 5 || regVisited.size < 6) {
      playKeySound('error', prefs);
      setRegFeedback({
        type: 'warning',
        text: 'Make sure you practice moving between the form boxes using the Tab key on your keyboard rather than clicking each box with the mouse.',
      });
      return;
    }

    playKeySound('complete', prefs);
    setRegCompleted(true);
    setRegFeedback({
      type: 'success',
      text: 'Excellent work! You just completed an entire form using your keyboard without needing your mouse.',
    });
  };

  // Guided instruction for Registration Form
  const getCurrentGuidedPrompt = () => {
    if (regCompleted) {
      return 'Excellent work! You just completed an entire form using your keyboard without needing your mouse.';
    }
    if (regFocusedIndex < REG_FIELDS.length) {
      const f = REG_FIELDS[regFocusedIndex];
      const expected = REG_EXPECTED[f.key];
      const currentVal = regValues[f.key].trim();
      if (currentVal === expected) {
        const nextLabel =
          regFocusedIndex + 1 < REG_FIELDS.length
            ? REG_FIELDS[regFocusedIndex + 1].label
            : 'Submit button';
        return `Great! "${f.label}" matches. Now press Tab once to move to ${nextLabel}.`;
      }
      return `Step ${regFocusedIndex + 1}: Your cursor is in ${f.label}. Type "${expected}", then press Tab.`;
    }
    return 'Step 8: You reached the Submit Registration button! Press Enter (or Space) to submit the form.';
  };

  const handleBackKeyDown = (e: React.KeyboardEvent, field: 'f1' | 'f2' | 'f3') => {
    if (e.key === 'Tab') {
      if (e.shiftKey && field === 'f3') {
        setBackUsedShiftTab(true);
        playKeySound('correct', prefs);
        setBackStatus(
          'Nice! Shift + Tab moved you backward to Box 2. Fix "Jonson" to "Johnson", then press Tab to return to Box 3.'
        );
      } else if (!e.shiftKey && field === 'f2' && backFields.f2.trim() === 'Johnson' && backUsedShiftTab) {
        playKeySound('complete', prefs);
        setBackStatus('Excellent! You moved forward, stepped back with Shift + Tab, corrected the name, and continued forward.');
        setBackFocus('done');
      }
    }
  };

  const handleApptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appt.name.trim() || !appt.email.trim() || !appt.date || !appt.time || !appt.reason) {
      playKeySound('error', prefs);
      setApptFeedback('Please complete Name, Email, Date, Preferred Time, and Reason for Appointment.');
      return;
    }
    if (apptTabCount < 4 || apptVisited.size < 4) {
      playKeySound('error', prefs);
      setApptFeedback('Use the Tab key to move through the controls rather than clicking only with your mouse.');
      return;
    }
    playKeySound('complete', prefs);
    setApptSubmitted(true);
    setApptFeedback('Appointment form completed using keyboard navigation!');
  };

  const allQuizCorrect = TAB_QUIZ.every((q, i) => quizAnswers[i] === q.answer);

  const parts: { id: TabPart; label: string }[] = [
    { id: 'part-a', label: 'A. Meet the Tab Key' },
    { id: 'part-bcd', label: 'B–D. Guided Form' },
    { id: 'part-e', label: 'E. Shift + Tab Back' },
    { id: 'part-f', label: 'F. Appointment Form' },
    { id: 'part-g', label: 'G. Knowledge Check' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs text-[var(--text-muted)]">
            Lesson 7 of 9 · Essential Web Skill · {isCompleted ? 'Completed' : 'In Progress'}
          </div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            Moving Around with Tab
          </h2>
        </div>
        <SpeakButton
          text={
            part === 'part-a'
              ? 'The Tab key lets you move from one box or button to another without using your mouse. Press Tab to move forward, Shift plus Tab to move backward, and Enter to activate a focused button.'
              : part === 'part-bcd'
              ? getCurrentGuidedPrompt()
              : part === 'part-e'
              ? backStatus
              : 'Use Tab to move between different controls like dropdown menus, radio buttons, and text areas.'
          }
          autoSpeak={prefs.spokenByDefault}
        />
      </div>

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

      {/* Part A: Introduce the Tab Key */}
      {part === 'part-a' && (
        <div className="space-y-6">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 space-y-5">
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">
              Part A: Moving Without Your Mouse
            </h3>
            <div className="space-y-3 text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
              <p>
                The <strong className="text-[var(--text-primary)]">Tab</strong> key lets you move from one box or button to another without using your mouse.
              </p>
              <p>
                When you press Tab, the computer moves to the next place where you can type or interact. This is especially useful when filling out online forms.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="p-3.5 rounded-md border border-[var(--border)] bg-[var(--bg-card)]">
                <span className="font-mono-typing text-[var(--accent)] font-semibold">Tab</span> → Move forward to the next field
              </div>
              <div className="p-3.5 rounded-md border border-[var(--border)] bg-[var(--bg-card)]">
                <span className="font-mono-typing text-[var(--accent)] font-semibold">Shift + Tab</span> → Move backward to the previous field
              </div>
              <div className="p-3.5 rounded-md border border-[var(--border)] bg-[var(--bg-card)]">
                <span className="font-mono-typing text-[var(--accent)] font-semibold">Enter</span> → Activate a focused button
              </div>
              <div className="p-3.5 rounded-md border border-[var(--border)] bg-[var(--bg-card)]">
                <span className="text-[var(--text-primary)] font-medium">Type normally</span> once a field is selected
              </div>
            </div>

            {/* Focus animation demonstration */}
            <div className="rounded-md border border-[var(--border)] bg-[var(--bg-card)] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[var(--text-muted)]">Demonstration: How focus moves on Tab</span>
                <button
                  type="button"
                  onClick={() => {
                    setDemoFocusIdx(0);
                    setDemoRunning(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{demoRunning ? 'Moving Focus...' : 'Play Focus Demo'}</span>
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {['First Name', 'Last Name', 'Email', 'Submit Button'].map((lbl, idx) => (
                  <div
                    key={lbl}
                    className={`p-3 rounded border text-xs font-medium text-center transition-all ${
                      demoFocusIdx === idx
                        ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/40 bg-[var(--bg-secondary)] text-[var(--text-primary)]'
                        : 'border-[var(--border)] text-[var(--text-muted)]'
                    }`}
                  >
                    {lbl}
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPart('part-bcd')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer"
            >
              <span>Start Guided Form Exercise</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <InteractiveKeyboard
            os={prefs.os}
            pressedCodes={pressedCodes}
            highlightedCodes={['Tab']}
            showFunctionRow={false}
          />
        </div>
      )}

      {/* Parts B, C, D: Simulated Registration Form */}
      {part === 'part-bcd' && (
        <div className="space-y-6">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                  Exercise 1: Complete This Registration Form Using Only Your Keyboard
                </h3>
                <p className="text-sm text-[var(--text-secondary)] mt-1">
                  Start with your cursor in First Name, type the requested text, and press <strong className="text-[var(--accent)]">Tab</strong> to move to the next box.
                </p>
              </div>
              <button
                type="button"
                onClick={resetRegForm}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-card)] text-xs text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset Form</span>
              </button>
            </div>

            {/* Live Guided Banner */}
            <div
              role="status"
              aria-live="polite"
              className={`p-4 rounded-md border text-sm font-medium ${
                regCompleted
                  ? 'border-[var(--correct)]/60 bg-[var(--correct)]/10 text-[var(--correct)]'
                  : 'border-[var(--accent)]/60 bg-[var(--bg-card)] text-[var(--text-primary)]'
              }`}
            >
              {getCurrentGuidedPrompt()}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Sample Info Reference Card */}
              <div className="rounded-md border border-[var(--border)] bg-[var(--bg-card)] p-4 space-y-2.5 h-fit">
                <div className="text-xs font-semibold text-[var(--accent)]">
                  Information to Type
                </div>
                <dl className="space-y-2 text-xs">
                  {REG_FIELDS.map((f) => {
                    const isCorrect = regValues[f.key].trim() === REG_EXPECTED[f.key];
                    return (
                      <div key={f.key} className="flex justify-between gap-2 border-b border-[var(--border)]/60 pb-1.5 last:border-b-0">
                        <dt className="text-[var(--text-secondary)]">{f.label}:</dt>
                        <dd className={`font-mono-typing font-medium ${isCorrect ? 'text-[var(--correct)]' : 'text-[var(--text-primary)]'}`}>
                          {REG_EXPECTED[f.key]} {isCorrect ? '✓' : ''}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
                <div className="pt-2 text-xs text-[var(--text-muted)] tabular-nums">
                  Tab presses detected: {regTabCount} · Fields visited: {regVisited.size}/7
                </div>
              </div>

              {/* Real HTML Form */}
              <form onSubmit={handleRegSubmit} className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {REG_FIELDS.map((field, idx) => {
                  const isCorrect = regValues[field.key].trim() === REG_EXPECTED[field.key];
                  return (
                    <div key={field.key} className={field.key === 'email' ? 'sm:col-span-2' : ''}>
                      <label
                        htmlFor={`reg-${field.key}`}
                        className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
                      >
                        {field.label}
                      </label>
                      <input
                        id={`reg-${field.key}`}
                        ref={idx === 0 ? firstInputRef : undefined}
                        type="text"
                        value={regValues[field.key]}
                        onFocus={() => {
                          setRegFocusedIndex(idx);
                          setRegVisited((prev) => new Set(prev).add(field.key));
                        }}
                        onKeyDown={handleRegKeyDown}
                        onChange={(e) =>
                          setRegValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                        }
                        placeholder={field.placeholder}
                        autoComplete="off"
                        className={`w-full px-3.5 py-2.5 rounded-md border bg-[var(--bg-main)] text-[var(--text-primary)] font-mono-typing text-sm transition-colors ${
                          isCorrect
                            ? 'border-[var(--correct)]'
                            : 'border-[var(--border)] focus:border-[var(--accent)]'
                        }`}
                      />
                    </div>
                  );
                })}

                <div className="sm:col-span-2 pt-2 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="submit"
                    onFocus={() => setRegFocusedIndex(REG_FIELDS.length)}
                    className="px-5 py-2.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer hover:opacity-90"
                  >
                    Submit Registration
                  </button>

                  {regCompleted && (
                    <button
                      type="button"
                      onClick={() => setPart('part-e')}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[var(--correct)] text-[var(--correct)] text-sm font-medium cursor-pointer"
                    >
                      <span>Continue to Part E: Shift + Tab</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </form>
            </div>

            {regFeedback && regFeedback.type !== 'success' && (
              <div
                role="alert"
                className="p-3.5 rounded-md border border-[var(--incorrect)]/50 bg-[var(--incorrect)]/10 text-sm text-[var(--incorrect)]"
              >
                {regFeedback.text}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Part E: Practice Moving Backward with Shift + Tab */}
      {part === 'part-e' && (
        <div className="space-y-6">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 space-y-5">
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">
              Part E: Moving Backward with Shift + Tab
            </h3>
            <p className="text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
              If you accidentally move too far, hold <strong className="text-[var(--text-primary)]">Shift</strong> and press <strong className="text-[var(--accent)]">Tab</strong> to move backward to the previous box.
            </p>

            <div className="p-4 rounded-md border border-[var(--accent)]/50 bg-[var(--bg-card)] text-sm text-[var(--text-primary)]">
              {backStatus}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl">
              <div>
                <label htmlFor="back-f1" className="block text-xs text-[var(--text-secondary)] mb-1.5">
                  Box 1: First Name
                </label>
                <input
                  id="back-f1"
                  ref={backF1Ref}
                  type="text"
                  value={backFields.f1}
                  onFocus={() => setBackFocus('f1')}
                  onKeyDown={(e) => handleBackKeyDown(e, 'f1')}
                  onChange={(e) => setBackFields((p) => ({ ...p, f1: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-md border border-[var(--border)] bg-[var(--bg-main)] text-[var(--text-primary)] font-mono-typing text-sm"
                />
              </div>

              <div>
                <label htmlFor="back-f2" className="block text-xs text-[var(--text-secondary)] mb-1.5">
                  Box 2: Last Name (Fix "Jonson" → "Johnson")
                </label>
                <input
                  id="back-f2"
                  type="text"
                  value={backFields.f2}
                  onFocus={() => setBackFocus('f2')}
                  onKeyDown={(e) => handleBackKeyDown(e, 'f2')}
                  onChange={(e) => setBackFields((p) => ({ ...p, f2: e.target.value }))}
                  className={`w-full px-3.5 py-2.5 rounded-md border bg-[var(--bg-main)] text-[var(--text-primary)] font-mono-typing text-sm ${
                    backFields.f2.trim() === 'Johnson' ? 'border-[var(--correct)]' : 'border-[var(--border)]'
                  }`}
                />
              </div>

              <div>
                <label htmlFor="back-f3" className="block text-xs text-[var(--text-secondary)] mb-1.5">
                  Box 3: City
                </label>
                <input
                  id="back-f3"
                  type="text"
                  value={backFields.f3}
                  onFocus={() => {
                    if (!backReachedF3First) {
                      setBackReachedF3First(true);
                      setBackStatus(
                        'Step 2: Now hold Shift and press Tab to move BACKWARD to Box 2, and fix "Jonson" to "Johnson".'
                      );
                    }
                    setBackFocus('f3');
                  }}
                  onKeyDown={(e) => handleBackKeyDown(e, 'f3')}
                  onChange={(e) => setBackFields((p) => ({ ...p, f3: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-md border border-[var(--border)] bg-[var(--bg-main)] text-[var(--text-primary)] font-mono-typing text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setBackFields({ f1: 'Margaret', f2: 'Jonson', f3: 'Boston' });
                  setBackUsedShiftTab(false);
                  setBackReachedF3First(false);
                  setBackFocus('f1');
                  setBackStatus('Step 1: Press Tab twice to move forward to Box 3 (City).');
                  backF1Ref.current?.focus();
                }}
                className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Reset Exercise
              </button>

              <button
                type="button"
                disabled={backFocus !== 'done' && !(backUsedShiftTab && backFields.f2.trim() === 'Johnson')}
                onClick={() => setPart('part-f')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span>Next: Appointment Form Exercise</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <InteractiveKeyboard
            os={prefs.os}
            pressedCodes={pressedCodes}
            highlightedCodes={['ShiftLeft', 'Tab']}
            shiftActive={true}
            showFunctionRow={false}
          />
        </div>
      )}

      {/* Part F: Second Realistic Appointment Request Form */}
      {part === 'part-f' && (
        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 space-y-5">
          <div className="space-y-1">
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">
              Part F: Appointment Request Form (Dropdowns, Radio Buttons & Comments)
            </h3>
            <p className="text-sm text-[var(--text-secondary)]">
              Tab also moves between dropdown menus, radio buttons, and comment boxes. Use <strong className="text-[var(--text-primary)]">Arrow keys</strong> to pick a dropdown or radio choice, and <strong className="text-[var(--text-primary)]">Enter</strong> to submit.
            </p>
          </div>

          <form onSubmit={handleApptSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
            <div>
              <label htmlFor="appt-name" className="block text-xs text-[var(--text-secondary)] mb-1.5">
                Full Name
              </label>
              <input
                id="appt-name"
                ref={apptNameRef}
                type="text"
                value={appt.name}
                onFocus={() => setApptVisited((p) => new Set(p).add('name'))}
                onKeyDown={(e) => e.key === 'Tab' && setApptTabCount((c) => c + 1)}
                onChange={(e) => setAppt((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Margaret Johnson"
                className="w-full px-3.5 py-2.5 rounded-md border border-[var(--border)] bg-[var(--bg-main)] text-[var(--text-primary)] text-sm"
              />
            </div>

            <div>
              <label htmlFor="appt-email" className="block text-xs text-[var(--text-secondary)] mb-1.5">
                Email Address
              </label>
              <input
                id="appt-email"
                type="email"
                value={appt.email}
                onFocus={() => setApptVisited((p) => new Set(p).add('email'))}
                onKeyDown={(e) => e.key === 'Tab' && setApptTabCount((c) => c + 1)}
                onChange={(e) => setAppt((p) => ({ ...p, email: e.target.value }))}
                placeholder="e.g. margaret@example.com"
                className="w-full px-3.5 py-2.5 rounded-md border border-[var(--border)] bg-[var(--bg-main)] text-[var(--text-primary)] text-sm"
              />
            </div>

            <div>
              <label htmlFor="appt-date" className="block text-xs text-[var(--text-secondary)] mb-1.5">
                Appointment Date
              </label>
              <input
                id="appt-date"
                type="date"
                value={appt.date}
                onFocus={() => setApptVisited((p) => new Set(p).add('date'))}
                onKeyDown={(e) => e.key === 'Tab' && setApptTabCount((c) => c + 1)}
                onChange={(e) => setAppt((p) => ({ ...p, date: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-md border border-[var(--border)] bg-[var(--bg-main)] text-[var(--text-primary)] text-sm"
              />
            </div>

            <div>
              <label htmlFor="appt-time" className="block text-xs text-[var(--text-secondary)] mb-1.5">
                Preferred Time (use ↑ ↓ arrows)
              </label>
              <select
                id="appt-time"
                value={appt.time}
                onFocus={() => setApptVisited((p) => new Set(p).add('time'))}
                onKeyDown={(e) => e.key === 'Tab' && setApptTabCount((c) => c + 1)}
                onChange={(e) => setAppt((p) => ({ ...p, time: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-md border border-[var(--border)] bg-[var(--bg-main)] text-[var(--text-primary)] text-sm"
              >
                <option value="">Select a time...</option>
                <option value="morning">Morning (9:00 AM – 12:00 PM)</option>
                <option value="afternoon">Afternoon (1:00 PM – 4:00 PM)</option>
                <option value="evening">Late Afternoon (4:00 PM – 5:30 PM)</option>
              </select>
            </div>

            <fieldset
              className="sm:col-span-2 p-3.5 rounded-md border border-[var(--border)] bg-[var(--bg-card)] space-y-2"
              onFocus={() => setApptVisited((p) => new Set(p).add('reason'))}
            >
              <legend className="text-xs font-medium text-[var(--text-secondary)] px-1">
                Reason for Appointment (use ← → arrows or Space)
              </legend>
              <div className="flex flex-wrap gap-5 text-sm">
                {[
                  { id: 'checkup', label: 'Routine Checkup' },
                  { id: 'followup', label: 'Follow-up Visit' },
                  { id: 'question', label: 'General Question' },
                ].map((opt) => (
                  <label key={opt.id} className="inline-flex items-center gap-2 cursor-pointer text-[var(--text-primary)]">
                    <input
                      type="radio"
                      name="appt-reason"
                      value={opt.id}
                      checked={appt.reason === opt.id}
                      onKeyDown={(e) => e.key === 'Tab' && setApptTabCount((c) => c + 1)}
                      onChange={(e) => setAppt((p) => ({ ...p, reason: e.target.value }))}
                      className="accent-[var(--accent-bg)] w-4 h-4"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="sm:col-span-2">
              <label htmlFor="appt-comments" className="block text-xs text-[var(--text-secondary)] mb-1.5">
                Additional Comments (optional)
              </label>
              <textarea
                id="appt-comments"
                rows={2}
                value={appt.comments}
                onFocus={() => setApptVisited((p) => new Set(p).add('comments'))}
                onKeyDown={(e) => e.key === 'Tab' && setApptTabCount((c) => c + 1)}
                onChange={(e) => setAppt((p) => ({ ...p, comments: e.target.value }))}
                placeholder="Any notes..."
                className="w-full px-3.5 py-2.5 rounded-md border border-[var(--border)] bg-[var(--bg-main)] text-[var(--text-primary)] text-sm resize-none"
              />
            </div>

            <div className="sm:col-span-2 flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer"
              >
                Request Appointment
              </button>
              <button
                type="button"
                onClick={() => {
                  setAppt({ name: '', email: '', date: '', time: '', reason: '', comments: '' });
                  setApptVisited(new Set());
                  setApptTabCount(0);
                  setApptFeedback('');
                  setApptSubmitted(false);
                  apptNameRef.current?.focus();
                }}
                className="px-4 py-2.5 rounded-md border border-[var(--border)] bg-[var(--bg-card)] text-xs text-[var(--text-primary)] cursor-pointer"
              >
                Reset
              </button>
              {apptSubmitted && (
                <button
                  type="button"
                  onClick={() => setPart('part-g')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[var(--correct)] text-[var(--correct)] text-sm font-medium cursor-pointer ml-auto"
                >
                  <span>Next: Knowledge Check</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </form>

          {apptFeedback && (
            <div
              role="status"
              className={`p-3 rounded-md border text-sm ${
                apptSubmitted
                  ? 'border-[var(--correct)]/50 bg-[var(--correct)]/10 text-[var(--correct)]'
                  : 'border-[var(--incorrect)]/50 bg-[var(--incorrect)]/10 text-[var(--incorrect)]'
              }`}
            >
              {apptFeedback}
            </div>
          )}
        </div>
      )}

      {/* Part G: Final Knowledge Check */}
      {part === 'part-g' && (
        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 space-y-6">
          <div className="space-y-1">
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">
              Part G: Final Knowledge Check
            </h3>
            <p className="text-sm text-[var(--text-secondary)]">
              Confirm your understanding of keyboard form navigation.
            </p>
          </div>

          <div className="space-y-4">
            {TAB_QUIZ.map((item, qIdx) => {
              const selected = quizAnswers[qIdx];
              const isCorrect = selected === item.answer;
              return (
                <div key={qIdx} className="p-4 rounded-md border border-[var(--border)] bg-[var(--bg-card)] space-y-2.5">
                  <p className="text-sm sm:text-base font-medium text-[var(--text-primary)]">
                    {qIdx + 1}. {item.q}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {item.options.map((opt, oIdx) => {
                      const chosen = selected === oIdx;
                      let cls = 'border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-primary)]';
                      if (chosen) {
                        cls =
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
                          className={`p-3 rounded-md border text-left text-sm cursor-pointer ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {selected !== undefined && (
                    <p className={`text-xs ${isCorrect ? 'text-[var(--correct)]' : 'text-[var(--incorrect)]'}`}>
                      {item.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={!allQuizCorrect}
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

      {part === 'complete' && (
        <div className="rounded-lg border border-[var(--correct)]/50 bg-[var(--bg-secondary)] p-6 space-y-5">
          <div className="flex items-center gap-3 text-[var(--correct)]">
            <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            <h3 className="text-xl font-semibold text-[var(--text-primary)]">
              Lesson 7 Complete
            </h3>
          </div>
          <p className="text-base text-[var(--text-primary)] max-w-xl">
            Excellent work! You now know how to move forward and backward through online forms, select choices, and submit forms using your keyboard.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onNextLesson}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer"
            >
              <span>Next Lesson: Enter, Spacebar & Other Keys</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setPart('part-a')}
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
