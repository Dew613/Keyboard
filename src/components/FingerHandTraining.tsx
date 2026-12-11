import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Maximize2,
  Minimize2,
  RotateCcw,
  Square,
} from 'lucide-react';
import { AccessibilityPreferences, FingerId, FingerTrainingRecord } from '../types';
import { playKeySound } from '../utils/sound';
import {
  charToKeyCode,
  FINGER_COLORS,
  getFingerGuideForChar,
  InteractiveKeyboard,
} from './InteractiveKeyboard';

interface FingerHandTrainingProps {
  prefs: AccessibilityPreferences;
  history: FingerTrainingRecord[];
  focusMode: boolean;
  onToggleFocusMode: () => void;
  onSaveRecord: (record: FingerTrainingRecord) => void;
}

type SequenceLength = 10 | 20 | 30 | 50;
type DurationOption = 60 | 120 | 300 | 600 | null;
type TrainingPhase = 'setup' | 'practicing' | 'results';

interface CharSlot {
  char: string;
  status: 'pending' | 'correct' | 'incorrect';
}

const LEFT_FINGERS: FingerId[] = ['left-pinky', 'left-ring', 'left-middle', 'left-index'];
const RIGHT_FINGERS: FingerId[] = ['right-index', 'right-middle', 'right-ring', 'right-pinky'];
const ALL_FINGERS: FingerId[] = [...LEFT_FINGERS, 'thumb', ...RIGHT_FINGERS];

// Standard QWERTY typable characters per finger
const FINGER_LETTER_CHARS: Record<FingerId, { core: string[]; numbers: string[] }> = {
  'left-pinky': { core: ['q', 'a', 'z'], numbers: ['1'] },
  'left-ring': { core: ['w', 's', 'x'], numbers: ['2'] },
  'left-middle': { core: ['e', 'd', 'c'], numbers: ['3'] },
  'left-index': { core: ['r', 't', 'f', 'g', 'v', 'b'], numbers: ['4', '5'] },
  'thumb': { core: [' '], numbers: [] },
  'right-index': { core: ['y', 'u', 'h', 'j', 'n', 'm'], numbers: ['6', '7'] },
  'right-middle': { core: ['i', 'k', ','], numbers: ['8'] },
  'right-ring': { core: ['o', 'l', '.'], numbers: ['9'] },
  'right-pinky': { core: ['p', ';', "'", '/'], numbers: ['0', '-'] },
};

function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

function generateFingerSequence(
  selectedFingers: Set<FingerId>,
  includeNumbers: boolean,
  length: number,
  exerciseNumber: number
): string[] {
  const hasThumb = selectedFingers.has('thumb');
  const nonThumbPool: string[] = [];

  for (const finger of ALL_FINGERS) {
    if (finger === 'thumb' || !selectedFingers.has(finger)) continue;
    const defs = FINGER_LETTER_CHARS[finger];
    nonThumbPool.push(...defs.core);
    if (includeNumbers) nonThumbPool.push(...defs.numbers);
  }

  // If only thumb is selected
  if (nonThumbPool.length === 0) {
    return Array.from({ length }, () => ' ');
  }

  // Early exercises gently weight home-row / primary letters; later exercises mix freely
  const result: string[] = [];
  let charsSinceSpace = 0;
  const nextSpaceGap = () => 2 + Math.floor(Math.random() * 3); // 2-4 chars between spaces
  let targetGap = nextSpaceGap();

  for (let i = 0; i < length; i++) {
    if (
      hasThumb &&
      i > 1 &&
      i < length - 1 &&
      charsSinceSpace >= targetGap &&
      result[result.length - 1] !== ' '
    ) {
      result.push(' ');
      charsSinceSpace = 0;
      targetGap = nextSpaceGap();
      continue;
    }

    let candidatePool = nonThumbPool;
    // In first 2 exercises, slightly favor avoiding back-to-back identical chars unless pool size is 1
    if (nonThumbPool.length > 1) {
      const prevChar = result[result.length - 1];
      const filtered = nonThumbPool.filter((c) => c !== prevChar);
      if (filtered.length > 0 && (exerciseNumber > 2 || Math.random() < 0.8)) {
        candidatePool = filtered;
      }
    }

    const picked = candidatePool[Math.floor(Math.random() * candidatePool.length)];
    result.push(picked);
    charsSinceSpace += 1;
  }

  return result;
}

export const FingerHandTraining: React.FC<FingerHandTrainingProps> = ({
  prefs,
  history,
  focusMode,
  onToggleFocusMode,
  onSaveRecord,
}) => {
  // Selection & Customization state
  const [selectedFingers, setSelectedFingers] = useState<Set<FingerId>>(
    () => new Set<FingerId>(['right-index'])
  );
  const [includeNumbers, setIncludeNumbers] = useState(false);
  const [sequenceLength, setSequenceLength] = useState<SequenceLength>(20);
  const [duration, setDuration] = useState<DurationOption>(120);
  const [showKeyboard, setShowKeyboard] = useState(true);
  const [highlightNextKey, setHighlightNextKey] = useState(true);
  const [highlightFinger, setHighlightFinger] = useState(true);
  const [showFingerLabels, setShowFingerLabels] = useState(true);

  // Active Practice state
  const [phase, setPhase] = useState<TrainingPhase>('setup');
  const [exerciseNumber, setExerciseNumber] = useState(1);
  const [slots, setSlots] = useState<CharSlot[]>([]);
  const [cursor, setCursor] = useState(0);
  const [totalCharsTyped, setTotalCharsTyped] = useState(0);
  const [correctChars, setCorrectChars] = useState(0);
  const [incorrectChars, setIncorrectChars] = useState(0);
  const [completedExercises, setCompletedExercises] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isFocused, setIsFocused] = useState(true);
  const [pressedCodes, setPressedCodes] = useState<Set<string>>(new Set());
  const [lastFeedback, setLastFeedback] = useState<string>('');
  const [latestResult, setLatestResult] = useState<FingerTrainingRecord | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const finishedRef = useRef(false);

  const availableKeysPreview = useMemo(() => {
    const keys: string[] = [];
    for (const f of ALL_FINGERS) {
      if (!selectedFingers.has(f)) continue;
      const defs = FINGER_LETTER_CHARS[f];
      keys.push(...defs.core.map((c) => (c === ' ' ? 'Space' : c.toUpperCase())));
      if (includeNumbers) keys.push(...defs.numbers);
    }
    return keys;
  }, [selectedFingers, includeNumbers]);

  const highlightedKeyCodesForSelection = useMemo(() => {
    const codes: string[] = [];
    for (const f of ALL_FINGERS) {
      if (!selectedFingers.has(f)) continue;
      const defs = FINGER_LETTER_CHARS[f];
      const allChars = includeNumbers ? [...defs.core, ...defs.numbers] : defs.core;
      for (const ch of allChars) {
        const code = charToKeyCode(ch);
        if (code) codes.push(code);
      }
    }
    return codes;
  }, [selectedFingers, includeNumbers]);

  const fingersSummaryLabel = useMemo(() => {
    const leftAll = LEFT_FINGERS.every((f) => selectedFingers.has(f));
    const rightAll = RIGHT_FINGERS.every((f) => selectedFingers.has(f));
    if (leftAll && rightAll) return 'Both Hands';
    if (leftAll && selectedFingers.size <= 5) return 'Left Hand';
    if (rightAll && selectedFingers.size <= 5) return 'Right Hand';
    return Array.from(selectedFingers)
      .map((f) => FINGER_COLORS[f].label)
      .join(', ');
  }, [selectedFingers]);

  const toggleFinger = (finger: FingerId) => {
    setSelectedFingers((prev) => {
      const next = new Set(prev);
      if (next.has(finger)) next.delete(finger);
      else next.add(finger);
      return next;
    });
  };

  // Live physical key highlighting during practice
  useEffect(() => {
    if (phase !== 'practicing' || !showKeyboard) {
      setPressedCodes(new Set());
      return;
    }
    const onDown = (e: KeyboardEvent) => {
      setPressedCodes((prev) => new Set(prev).add(e.code));
    };
    const onUp = (e: KeyboardEvent) => {
      setPressedCodes((prev) => {
        const next = new Set(prev);
        next.delete(e.code);
        return next;
      });
    };
    const onBlur = () => setPressedCodes(new Set());
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [phase, showKeyboard]);

  const endSession = (
    overrideTotal?: number,
    overrideCorrect?: number,
    overrideIncorrect?: number,
    overrideCompletedExercises?: number,
    overrideDuration?: number
  ) => {
    if (finishedRef.current) return;
    finishedRef.current = true;

    const total = overrideTotal ?? totalCharsTyped;
    const correct = overrideCorrect ?? correctChars;
    const incorrect = overrideIncorrect ?? incorrectChars;
    const completedEx = overrideCompletedExercises ?? completedExercises;
    const sec =
      overrideDuration !== undefined
        ? overrideDuration
        : startedAt
        ? Math.max(1, Math.round((Date.now() - startedAt) / 1000))
        : 0;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 100;

    playKeySound('complete', prefs);

    const record: FingerTrainingRecord = {
      id: `${Date.now()}`,
      timestamp: Date.now(),
      fingersLabel: fingersSummaryLabel,
      totalCharsTyped: total,
      correctChars: correct,
      incorrectChars: incorrect,
      accuracy,
      completedExercises: completedEx,
      durationSeconds: sec,
    };

    setLatestResult(record);
    setPhase('results');
    if (focusMode) onToggleFocusMode();
    if (total > 0 || completedEx > 0) {
      onSaveRecord(record);
    }
  };

  const endSessionRef = useRef(endSession);
  endSessionRef.current = endSession;

  // Timer tick
  useEffect(() => {
    if (phase !== 'practicing' || !startedAt) return;
    const id = setInterval(() => {
      const sec = Math.floor((Date.now() - startedAt) / 1000);
      setElapsedSec(sec);
      if (duration !== null && sec >= duration && !finishedRef.current) {
        endSessionRef.current(undefined, undefined, undefined, undefined, duration);
      }
    }, 200);
    return () => clearInterval(id);
  }, [phase, startedAt, duration]);

  const startSession = () => {
    if (selectedFingers.size === 0) return;
    const seq = generateFingerSequence(selectedFingers, includeNumbers, sequenceLength, 1);
    setSlots(seq.map((char) => ({ char, status: 'pending' })));
    setCursor(0);
    setExerciseNumber(1);
    setTotalCharsTyped(0);
    setCorrectChars(0);
    setIncorrectChars(0);
    setCompletedExercises(0);
    setStartedAt(Date.now());
    setElapsedSec(0);
    setLastFeedback('');
    setLatestResult(null);
    finishedRef.current = false;
    setPhase('practicing');
    setTimeout(() => {
      inputRef.current?.focus();
      setIsFocused(true);
    }, 40);
  };

  const handlePracticeKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (phase !== 'practicing' || finishedRef.current) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key.length !== 1) return;

    e.preventDefault();
    const expected = slots[cursor]?.char;
    if (!expected) return;

    const nextTotal = totalCharsTyped + 1;
    setTotalCharsTyped(nextTotal);

    if (e.key === expected) {
      playKeySound('correct', prefs);
      const nextCorrect = correctChars + 1;
      setCorrectChars(nextCorrect);

      const nextSlots = [...slots];
      nextSlots[cursor] = { char: expected, status: 'correct' };

      if (cursor + 1 >= nextSlots.length) {
        // Exercise completed! Automatically generate a fresh randomized sequence
        const nextExDone = completedExercises + 1;
        setCompletedExercises(nextExDone);
        const nextExNum = exerciseNumber + 1;
        setExerciseNumber(nextExNum);
        const freshSeq = generateFingerSequence(
          selectedFingers,
          includeNumbers,
          sequenceLength,
          nextExNum
        );
        setSlots(freshSeq.map((char) => ({ char, status: 'pending' })));
        setCursor(0);
        setLastFeedback(`Exercise ${nextExDone} complete — fresh sequence ready!`);
      } else {
        setSlots(nextSlots);
        setCursor(cursor + 1);
        setLastFeedback('');
      }
    } else {
      playKeySound('error', prefs);
      const nextIncorrect = incorrectChars + 1;
      setIncorrectChars(nextIncorrect);
      const nextSlots = [...slots];
      nextSlots[cursor] = { char: expected, status: 'incorrect' };
      setSlots(nextSlots);

      const guide = getFingerGuideForChar(expected);
      const expectedLabel = expected === ' ' ? 'Spacebar' : expected;
      setLastFeedback(
        `Pressed "${e.key === ' ' ? 'Space' : e.key}" — try "${expectedLabel}"${
          guide ? ` with your ${guide.fingerLabel}` : ''
        }.`
      );
    }
  };

  const currentTargetChar = slots[cursor]?.char || '';
  const nextGuide = getFingerGuideForChar(currentTargetChar);
  const activeRequiredFinger: FingerId | null =
    highlightFinger && nextGuide?.finger ? nextGuide.finger : null;

  const remainingTime = duration !== null ? Math.max(0, duration - elapsedSec) : null;
  const liveAccuracy =
    totalCharsTyped > 0 ? Math.round((correctChars / totalCharsTyped) * 100) : 100;

  return (
    <div className="space-y-8">
      {/* SETUP / FINGER SELECTION VIEW */}
      {phase === 'setup' && (
        <div className="space-y-8">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
              Finger & Hand Training
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Choose one finger, multiple fingers, or an entire hand. We will generate continuous
              exercises using only the keys assigned to your selection.
            </p>
          </div>

          {/* Finger Selection Controls */}
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  1. Select Fingers or Hands
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Click any finger below or click keys on the keyboard to include or exclude that finger.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedFingers(new Set(LEFT_FINGERS))}
                  className="px-3 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer whitespace-nowrap"
                >
                  Left Hand
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedFingers(new Set(RIGHT_FINGERS))}
                  className="px-3 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer whitespace-nowrap"
                >
                  Right Hand
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedFingers(new Set(ALL_FINGERS))}
                  className="px-3 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer whitespace-nowrap"
                >
                  Both Hands
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedFingers(new Set())}
                  className="px-3 py-1.5 rounded-md border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
                >
                  Clear Selection
                </button>
              </div>
            </div>

            {/* Individual Finger Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-9 gap-2">
              {ALL_FINGERS.map((finger) => {
                const selected = selectedFingers.has(finger);
                const color = FINGER_COLORS[finger];
                return (
                  <button
                    key={finger}
                    type="button"
                    onClick={() => toggleFinger(finger)}
                    aria-pressed={selected}
                    style={
                      selected
                        ? { backgroundColor: color.bg, borderColor: color.border }
                        : undefined
                    }
                    className={`p-2.5 rounded-md border text-left transition-colors cursor-pointer space-y-1 ${
                      selected
                        ? 'text-[var(--text-primary)] font-medium'
                        : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className="w-2.5 h-2.5 rounded-sm border shrink-0"
                        style={{ backgroundColor: color.bg, borderColor: color.border }}
                      />
                      {selected && <Check className="w-3.5 h-3.5 text-[var(--accent)]" />}
                    </div>
                    <div className="text-xs leading-tight">{color.label}</div>
                    <div className="font-mono-typing text-[11px] opacity-80 truncate">
                      {FINGER_LETTER_CHARS[finger].core
                        .map((c) => (c === ' ' ? 'Space' : c.toUpperCase()))
                        .join(' ')}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Visual Preview Keyboard showing Included vs Excluded Keys */}
            <InteractiveKeyboard
              os={prefs.os}
              highlightedCodes={highlightedKeyCodesForSelection}
              showFingerColors={true}
              showFingerLegend={true}
              activeFingers={selectedFingers}
              showShiftSymbols={false}
              showFunctionRow={false}
              scale="compact"
              onVirtualKeyPress={(_code, _label, finger) => {
                if (finger) toggleFinger(finger);
              }}
            />

            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-secondary)]">
              <div>
                Included keys:{' '}
                <span className="font-mono-typing text-[var(--text-primary)]">
                  {availableKeysPreview.length > 0 ? availableKeysPreview.join(' ') : 'None selected'}
                </span>
              </div>
              <label className="inline-flex items-center gap-2 cursor-pointer text-[var(--text-primary)]">
                <input
                  type="checkbox"
                  checked={includeNumbers}
                  onChange={(e) => setIncludeNumbers(e.target.checked)}
                  className="accent-[var(--accent-bg)]"
                />
                <span>Include number row (0–9)</span>
              </label>
            </div>
          </div>

          {/* Practice Customization */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 space-y-5">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                2. Practice Settings
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Sequence Length */}
                <div className="space-y-2">
                  <div className="text-xs font-medium text-[var(--text-secondary)]">
                    Sequence Length
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {([10, 20, 30, 50] as SequenceLength[]).map((len) => (
                      <button
                        key={len}
                        type="button"
                        onClick={() => setSequenceLength(len)}
                        className={`px-3 py-2 rounded-md border text-xs font-medium cursor-pointer ${
                          sequenceLength === len
                            ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)]'
                            : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                        }`}
                      >
                        {len} characters
                      </button>
                    ))}
                  </div>
                </div>

                {/* Practice Duration */}
                <div className="space-y-2">
                  <div className="text-xs font-medium text-[var(--text-secondary)]">
                    Practice Duration
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { val: 60, label: '1 min' },
                        { val: 120, label: '2 min' },
                        { val: 300, label: '5 min' },
                        { val: 600, label: '10 min' },
                        { val: null, label: 'No limit' },
                      ] as { val: DurationOption; label: string }[]
                    ).map((opt) => (
                      <button
                        key={String(opt.val)}
                        type="button"
                        onClick={() => setDuration(opt.val)}
                        className={`px-3 py-2 rounded-md border text-xs font-medium cursor-pointer whitespace-nowrap ${
                          duration === opt.val
                            ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)]'
                            : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Visual Guidance Options */}
              <div className="pt-3 border-t border-[var(--border)] space-y-2.5">
                <div className="text-xs font-medium text-[var(--text-secondary)]">Visual Guidance</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-[var(--text-primary)]">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showKeyboard}
                      onChange={(e) => setShowKeyboard(e.target.checked)}
                      className="accent-[var(--accent-bg)]"
                    />
                    <span>Show on-screen keyboard</span>
                  </label>

                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={highlightNextKey}
                      onChange={(e) => setHighlightNextKey(e.target.checked)}
                      className="accent-[var(--accent-bg)]"
                    />
                    <span>Highlight next key to press</span>
                  </label>

                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={highlightFinger}
                      onChange={(e) => setHighlightFinger(e.target.checked)}
                      className="accent-[var(--accent-bg)]"
                    />
                    <span>Highlight corresponding finger</span>
                  </label>

                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showFingerLabels}
                      onChange={(e) => setShowFingerLabels(e.target.checked)}
                      className="accent-[var(--accent-bg)]"
                    />
                    <span>Show finger labels</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Start Card */}
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3 text-sm">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">Ready to Train</h3>
                <div className="space-y-1.5 text-xs">
                  <div className="text-[var(--text-secondary)]">
                    Selected: <span className="text-[var(--text-primary)] font-medium">{fingersSummaryLabel || 'None'}</span>
                  </div>
                  <div className="text-[var(--text-secondary)]">
                    Sequence: <span className="text-[var(--text-primary)] font-medium">{sequenceLength} characters per round</span>
                  </div>
                  <div className="text-[var(--text-secondary)]">
                    Duration: <span className="text-[var(--text-primary)] font-medium">{duration ? `${duration / 60} min` : 'No time limit'}</span>
                  </div>
                </div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed pt-1">
                  Note: Standard keyboards cannot detect which physical finger pressed a key. Follow the visual finger guide to build accurate habits.
                </p>
              </div>

              <div className="space-y-2">
                {selectedFingers.size === 0 && (
                  <p className="text-xs text-[var(--incorrect)]">
                    Please select at least one finger above.
                  </p>
                )}
                <button
                  type="button"
                  disabled={selectedFingers.size === 0}
                  onClick={startSession}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <span>Start Training</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Saved Practice History */}
          {history.length > 0 && (
            <section className="space-y-3 pt-2">
              <h3 className="text-sm font-medium text-[var(--text-secondary)]">
                Recent Finger & Hand Training Sessions
              </h3>
              <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] divide-y divide-[var(--border)]">
                {[...history]
                  .reverse()
                  .slice(0, 6)
                  .map((item) => (
                    <div
                      key={item.id}
                      className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm"
                    >
                      <div className="space-y-0.5">
                        <div className="font-medium text-[var(--text-primary)]">
                          {item.fingersLabel}
                        </div>
                        <div className="text-xs text-[var(--text-muted)]">
                          {new Date(item.timestamp).toLocaleDateString()} · {item.completedExercises}{' '}
                          {item.completedExercises === 1 ? 'exercise' : 'exercises'} ·{' '}
                          {item.totalCharsTyped} chars
                        </div>
                      </div>
                      <div className="font-mono-typing text-xs sm:text-sm text-[var(--text-primary)] tabular-nums">
                        {item.accuracy}% accuracy · {formatDuration(item.durationSeconds)}
                      </div>
                    </div>
                  ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* FOCUSED PRACTICE SCREEN */}
      {phase === 'practicing' && (
        <div className="space-y-6">
          {/* Top Metrics & Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-6 font-mono-typing tabular-nums">
              <div>
                <span className="text-xs text-[var(--text-muted)] block font-sans">Exercise</span>
                <span className="text-lg font-semibold text-[var(--accent)]">
                  #{exerciseNumber} · {cursor + 1}/{slots.length}
                </span>
              </div>

              <div>
                <span className="text-xs text-[var(--text-muted)] block font-sans">
                  {remainingTime !== null ? 'Time Left' : 'Practice Time'}
                </span>
                <span className="text-lg font-semibold text-[var(--text-primary)]">
                  {formatDuration(remainingTime !== null ? remainingTime : elapsedSec)}
                </span>
              </div>

              <div>
                <span className="text-xs text-[var(--text-muted)] block font-sans">Correct / Errors</span>
                <span className="text-lg text-[var(--text-primary)]">
                  <span className="text-[var(--correct)]">{correctChars}</span> /{' '}
                  <span className="text-[var(--incorrect)]">{incorrectChars}</span>
                </span>
              </div>

              <div>
                <span className="text-xs text-[var(--text-muted)] block font-sans">Accuracy</span>
                <span className="text-lg text-[var(--text-primary)]">{liveAccuracy}%</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => endSession()}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] text-xs font-semibold cursor-pointer"
              >
                <Square className="w-3 h-3" aria-hidden="true" />
                <span>Finish Session</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  finishedRef.current = true;
                  if (focusMode) onToggleFocusMode();
                  setPhase('setup');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Setup</span>
              </button>

              <button
                type="button"
                onClick={onToggleFocusMode}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                {focusMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{focusMode ? 'Exit Focus' : 'Focus Mode'}</span>
              </button>
            </div>
          </div>

          {/* Next Key & Finger Prompt Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] px-5 py-3.5">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-md border-2 border-[var(--accent)] bg-[var(--bg-card)] flex items-center justify-center font-mono-typing text-2xl font-bold text-[var(--accent)]">
                {currentTargetChar === ' ' ? '␣' : currentTargetChar}
              </div>
              <div className="space-y-0.5">
                <div className="text-sm font-medium text-[var(--text-primary)]">
                  Press{' '}
                  <span className="font-mono-typing text-[var(--accent)]">
                    {currentTargetChar === ' ' ? 'Spacebar' : currentTargetChar}
                  </span>
                </div>
                {showFingerLabels && nextGuide && (
                  <div className="text-xs text-[var(--text-secondary)]">
                    Recommended finger:{' '}
                    <strong className="text-[var(--text-primary)]">{nextGuide.fingerLabel}</strong>
                  </div>
                )}
              </div>
            </div>

            {lastFeedback && (
              <div className="text-xs text-[var(--text-secondary)]">{lastFeedback}</div>
            )}
          </div>

          {/* Character Sequence Stage */}
          <div
            onClick={() => inputRef.current?.focus()}
            className="relative min-h-[170px] flex flex-col items-center justify-center p-6 sm:p-8 rounded-lg border border-[var(--border)] bg-[var(--bg-main)] cursor-text select-none"
          >
            <input
              ref={inputRef}
              type="text"
              value=""
              onChange={() => {}}
              onKeyDown={handlePracticeKeyDown}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              aria-label="Finger and Hand Training typing area"
              className="absolute opacity-0 w-1 h-1 pointer-events-none"
            />

            <div className="w-full max-w-3xl flex flex-wrap items-center justify-center gap-x-3 gap-y-3 font-mono-typing text-2xl sm:text-3xl">
              {slots.map((slot, idx) => {
                const isCurrent = idx === cursor;
                const displayChar = slot.char === ' ' ? '␣' : slot.char;
                let cls = 'text-[var(--text-muted)]';
                if (slot.status === 'correct') {
                  cls = 'text-[var(--correct)]';
                } else if (slot.status === 'incorrect') {
                  cls = `text-[var(--incorrect)] underline decoration-2 underline-offset-4${
                    isCurrent ? ' relative' : ''
                  }`;
                } else if (isCurrent) {
                  cls = 'text-[var(--accent)] relative font-bold';
                }
                return (
                  <span key={`${slot.char}-${idx}`} className={cls}>
                    {isCurrent && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 -bottom-1 w-full h-[3px] bg-[var(--accent)] animate-caret"
                      />
                    )}
                    {displayChar}
                  </span>
                );
              })}
            </div>

            {!isFocused && (
              <div className="absolute inset-0 bg-[var(--bg-main)]/85 backdrop-blur-[2px] flex items-center justify-center rounded-lg">
                <span className="px-4 py-2 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] text-sm text-[var(--text-primary)]">
                  Click here to focus and continue training
                </span>
              </div>
            )}
          </div>

          {/* Visual Finger Strip */}
          {highlightFinger && (
            <div className="flex flex-wrap items-center justify-center gap-1.5" aria-label="Finger indicator">
              {ALL_FINGERS.map((f) => {
                const isInExercise = selectedFingers.has(f);
                const isRequiredNow = activeRequiredFinger === f;
                const color = FINGER_COLORS[f];
                return (
                  <div
                    key={f}
                    style={
                      isRequiredNow
                        ? undefined
                        : isInExercise
                        ? { backgroundColor: color.bg, borderColor: color.border }
                        : undefined
                    }
                    className={`px-2.5 py-1.5 rounded border text-xs transition-colors ${
                      isRequiredNow
                        ? 'bg-[var(--accent-bg)] text-[var(--accent-text)] border-[var(--accent-bg)] font-semibold'
                        : isInExercise
                        ? 'text-[var(--text-primary)]'
                        : 'border-[var(--border)] text-[var(--text-muted)] opacity-35'
                    }`}
                  >
                    {showFingerLabels ? color.label : f === 'thumb' ? 'Space' : color.label.split(' ')[1]}
                  </div>
                );
              })}
            </div>
          )}

          {/* On-Screen Visual Keyboard */}
          {showKeyboard && (
            <div onClick={() => inputRef.current?.focus()}>
              <InteractiveKeyboard
                os={prefs.os}
                pressedCodes={pressedCodes}
                highlightedCodes={highlightNextKey && nextGuide ? [nextGuide.code] : []}
                showFingerColors={true}
                showFingerLegend={showFingerLabels}
                activeFingers={selectedFingers}
                activeFingerHighlight={activeRequiredFinger}
                showShiftSymbols={false}
                showFunctionRow={false}
                scale="compact"
              />
            </div>
          )}
        </div>
      )}

      {/* SESSION RESULTS SCREEN */}
      {phase === 'results' && latestResult && (
        <div className="max-w-2xl space-y-8 py-2">
          <div className="space-y-2">
            <div className="text-xs font-medium text-[var(--correct)]">
              Training Session Complete
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
              {latestResult.accuracy >= 90
                ? 'Steady control and finger accuracy!'
                : 'Good practice—consistent repetition builds muscle memory.'}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Trained: <span className="text-[var(--text-primary)]">{latestResult.fingersLabel}</span>
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 border-t border-b border-[var(--border)] py-5 font-mono-typing tabular-nums">
            <div>
              <div className="text-xs text-[var(--text-muted)] font-sans">Total Characters Typed</div>
              <div className="text-2xl font-semibold text-[var(--text-primary)] mt-1">
                {latestResult.totalCharsTyped}
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)] font-sans">Correct Characters</div>
              <div className="text-2xl font-semibold text-[var(--correct)] mt-1">
                {latestResult.correctChars}
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)] font-sans">Incorrect Characters</div>
              <div className="text-2xl font-semibold text-[var(--incorrect)] mt-1">
                {latestResult.incorrectChars}
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)] font-sans">Accuracy</div>
              <div className="text-2xl font-semibold text-[var(--accent)] mt-1">
                {latestResult.accuracy}%
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)] font-sans">Completed Exercises</div>
              <div className="text-2xl font-semibold text-[var(--text-primary)] mt-1">
                {latestResult.completedExercises}
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)] font-sans">Total Practice Time</div>
              <div className="text-2xl font-semibold text-[var(--text-primary)] mt-1">
                {formatDuration(latestResult.durationSeconds)}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={startSession}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Practice Again</span>
            </button>

            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="px-4 py-2.5 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
            >
              Change Fingers & Settings
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
