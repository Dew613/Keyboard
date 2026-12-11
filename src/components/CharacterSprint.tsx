import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Keyboard,
  Maximize2,
  Minimize2,
  RotateCcw,
  SlidersHorizontal,
  Trophy,
} from 'lucide-react';
import { AccessibilityPreferences, CharacterSprintRecord } from '../types';
import { playKeySound } from '../utils/sound';
import { shuffleArray } from '../utils/words';
import { getFingerGuideForChar, InteractiveKeyboard } from './InteractiveKeyboard';

interface CharacterSprintProps {
  prefs: AccessibilityPreferences;
  history: CharacterSprintRecord[];
  focusMode: boolean;
  onToggleFocusMode: () => void;
  onSaveRecord: (record: CharacterSprintRecord) => void;
}

type LetterMode = 'none' | 'lowercase' | 'uppercase' | 'both';
type TimeMode = 'auto' | 'custom' | 'none';
type PaceOption = 'relaxed' | 'steady' | 'brisk';
type SprintPhase = 'setup' | 'playing' | 'results';

interface SprintSlot {
  char: string;
  status: 'pending' | 'correct' | 'incorrect';
  typed?: string;
}

const LOWERCASE_CHARS = 'abcdefghijklmnopqrstuvwxyz'.split('');
const UPPERCASE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const NUMBER_CHARS = '0123456789'.split('');
// Standard US QWERTY symbols including Shift symbols, avoiding dead-key characters
const SYMBOL_CHARS = [
  '!', '@', '#', '$', '%', '^', '&', '*', '(', ')',
  '-', '_', '=', '+', ':', ';', ',', '.', '?', '/',
];

const PACE_SEC_PER_CHAR: Record<PaceOption, { sec: number; label: string; desc: string }> = {
  relaxed: { sec: 3.0, label: 'Relaxed', desc: '3.0s per key' },
  steady: { sec: 2.0, label: 'Steady', desc: '2.0s per key' },
  brisk: { sec: 1.2, label: 'Brisk', desc: '1.2s per key' },
};

function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

export const CharacterSprint: React.FC<CharacterSprintProps> = ({
  prefs,
  history,
  focusMode,
  onToggleFocusMode,
  onSaveRecord,
}) => {
  // Customization state
  const [letterMode, setLetterMode] = useState<LetterMode>('lowercase');
  const [includeNumbers, setIncludeNumbers] = useState(false);
  const [includeSymbols, setIncludeSymbols] = useState(false);
  const [timeMode, setTimeMode] = useState<TimeMode>('auto');
  const [pace, setPace] = useState<PaceOption>('steady');
  const [customSeconds, setCustomSeconds] = useState(60);
  const [showKeyboardGuide, setShowKeyboardGuide] = useState(true);

  // Gameplay state
  const [phase, setPhase] = useState<SprintPhase>('setup');
  const [slots, setSlots] = useState<SprintSlot[]>([]);
  const [cursor, setCursor] = useState(0);
  const [uniqueTyped, setUniqueTyped] = useState<Set<string>>(new Set());
  const [incorrectKeystrokes, setIncorrectKeystrokes] = useState(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isFocused, setIsFocused] = useState(true);
  const [pressedCodes, setPressedCodes] = useState<Set<string>>(new Set());
  const [latestResult, setLatestResult] = useState<CharacterSprintRecord | null>(null);
  const [previousBest, setPreviousBest] = useState<CharacterSprintRecord | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const finishedRef = useRef(false);
  const setupAnchorRef = useRef<'chars' | 'time' | null>(null);
  const charSectionRef = useRef<HTMLDivElement>(null);
  const timeSectionRef = useRef<HTMLDivElement>(null);

  const selectedChars = useMemo(() => {
    const list: string[] = [];
    if (letterMode === 'lowercase' || letterMode === 'both') list.push(...LOWERCASE_CHARS);
    if (letterMode === 'uppercase' || letterMode === 'both') list.push(...UPPERCASE_CHARS);
    if (includeNumbers) list.push(...NUMBER_CHARS);
    if (includeSymbols) list.push(...SYMBOL_CHARS);
    return list;
  }, [letterMode, includeNumbers, includeSymbols]);

  const configLabel = useMemo(() => {
    const parts: string[] = [];
    if (letterMode === 'lowercase') parts.push('Lowercase');
    else if (letterMode === 'uppercase') parts.push('Uppercase');
    else if (letterMode === 'both') parts.push('Lower + Upper');
    if (includeNumbers) parts.push('Numbers');
    if (includeSymbols) parts.push('Symbols');
    return parts.length > 0 ? parts.join(' + ') : 'None selected';
  }, [letterMode, includeNumbers, includeSymbols]);

  const configKey = `${letterMode}-${includeNumbers ? 1 : 0}-${includeSymbols ? 1 : 0}`;

  const autoTimeLimitSeconds = useMemo(() => {
    if (selectedChars.length === 0) return 0;
    return Math.max(15, Math.round(selectedChars.length * PACE_SEC_PER_CHAR[pace].sec + 8));
  }, [selectedChars.length, pace]);

  const activeTimeLimitSeconds = useMemo(() => {
    if (timeMode === 'none') return null;
    if (timeMode === 'auto') return autoTimeLimitSeconds;
    return Math.max(10, customSeconds);
  }, [timeMode, autoTimeLimitSeconds, customSeconds]);

  // Personal best for current config
  const currentConfigBest = useMemo(() => {
    const completedForConfig = history.filter(
      (r) => r.configKey === configKey && r.completed
    );
    if (completedForConfig.length === 0) return null;
    return completedForConfig.reduce((best, cur) => {
      if (cur.timeTakenSeconds < best.timeTakenSeconds) return cur;
      if (cur.timeTakenSeconds === best.timeTakenSeconds && cur.accuracy > best.accuracy) {
        return cur;
      }
      return best;
    });
  }, [history, configKey]);

  // Track physical keys for visual keyboard
  useEffect(() => {
    if (phase !== 'playing' || !showKeyboardGuide) {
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
  }, [phase, showKeyboardGuide]);

  const finishSprint = (
    completed: boolean,
    finalUniqueCount: number,
    finalIncorrect: number,
    finalTotal: number,
    overrideElapsed?: number
  ) => {
    if (finishedRef.current) return;
    finishedRef.current = true;

    const secondsUsed =
      overrideElapsed !== undefined
        ? overrideElapsed
        : startedAt
        ? Math.max(1, Math.round((Date.now() - startedAt) / 1000))
        : 0;
    const accuracy =
      finalTotal > 0 ? Math.max(0, Math.round(((finalTotal - finalIncorrect) / finalTotal) * 100)) : 100;

    setPreviousBest(currentConfigBest);

    const record: CharacterSprintRecord = {
      id: `${Date.now()}`,
      timestamp: Date.now(),
      completed,
      totalUniqueRequired: selectedChars.length,
      uniqueTyped: finalUniqueCount,
      timeTakenSeconds: secondsUsed,
      incorrectKeystrokes: finalIncorrect,
      accuracy,
      configLabel,
      configKey,
    };

    if (completed) {
      playKeySound('complete', prefs);
    } else {
      playKeySound('error', prefs);
    }

    setLatestResult(record);
    setPhase('results');
    if (focusMode) onToggleFocusMode();
    onSaveRecord(record);
  };

  const finishRef = useRef(finishSprint);
  finishRef.current = finishSprint;

  // Countdown / Elapsed timer tick
  useEffect(() => {
    if (phase !== 'playing' || !startedAt) return;
    const id = setInterval(() => {
      const sec = Math.floor((Date.now() - startedAt) / 1000);
      setElapsedSec(sec);
      if (activeTimeLimitSeconds !== null && sec >= activeTimeLimitSeconds && !finishedRef.current) {
        finishRef.current(
          false,
          uniqueTyped.size,
          incorrectKeystrokes,
          totalKeystrokes,
          activeTimeLimitSeconds
        );
      }
    }, 200);
    return () => clearInterval(id);
  }, [
    phase,
    startedAt,
    activeTimeLimitSeconds,
    uniqueTyped.size,
    incorrectKeystrokes,
    totalKeystrokes,
  ]);

  const startSprint = () => {
    if (selectedChars.length === 0) return;
    const randomized = shuffleArray(selectedChars).map((char) => ({
      char,
      status: 'pending' as const,
    }));
    setSlots(randomized);
    setCursor(0);
    setUniqueTyped(new Set());
    setIncorrectKeystrokes(0);
    setTotalKeystrokes(0);
    setStartedAt(Date.now());
    setElapsedSec(0);
    setLatestResult(null);
    finishedRef.current = false;
    setPhase('playing');
    setTimeout(() => {
      inputRef.current?.focus();
      setIsFocused(true);
    }, 40);
  };

  const handleSprintKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (phase !== 'playing' || finishedRef.current) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === 'Backspace') {
      e.preventDefault();
      if (cursor > 0 && slots[cursor - 1]?.status === 'incorrect') {
        const nextSlots = [...slots];
        nextSlots[cursor - 1] = { char: nextSlots[cursor - 1].char, status: 'pending' };
        setSlots(nextSlots);
        setCursor(cursor - 1);
      }
      return;
    }

    // Ignore pure modifier / navigation keys
    if (e.key.length !== 1) return;
    e.preventDefault();

    const typedChar = e.key;
    const currentSlot = slots[cursor];
    if (!currentSlot) return;

    const nextTotal = totalKeystrokes + 1;
    setTotalKeystrokes(nextTotal);

    if (typedChar === currentSlot.char) {
      playKeySound('correct', prefs);
      const nextUnique = new Set(uniqueTyped);
      nextUnique.add(currentSlot.char);

      const nextSlots = [...slots];
      nextSlots[cursor] = { char: currentSlot.char, status: 'correct', typed: typedChar };

      // Advance past any trailing slots whose unique character is already satisfied
      let nextCursor = cursor + 1;
      while (nextCursor < nextSlots.length && nextUnique.has(nextSlots[nextCursor].char)) {
        nextSlots[nextCursor] = { ...nextSlots[nextCursor], status: 'correct' };
        nextCursor += 1;
      }

      setSlots(nextSlots);
      setUniqueTyped(nextUnique);
      setCursor(nextCursor);

      if (nextUnique.size >= selectedChars.length) {
        finishSprint(true, nextUnique.size, incorrectKeystrokes, nextTotal);
      }
    } else {
      playKeySound('error', prefs);
      const nextIncorrect = incorrectKeystrokes + 1;
      setIncorrectKeystrokes(nextIncorrect);

      const nextSlots = [...slots];
      nextSlots[cursor] = { char: currentSlot.char, status: 'incorrect', typed: typedChar };

      // Ensure missed character still appears later if not already satisfied and not already queued ahead
      const stillQueuedAhead = nextSlots
        .slice(cursor + 1)
        .some((s) => s.char === currentSlot.char);
      if (!uniqueTyped.has(currentSlot.char) && !stillQueuedAhead) {
        nextSlots.push({ char: currentSlot.char, status: 'pending' });
      }

      setSlots(nextSlots);
      setCursor(cursor + 1);
    }
  };

  // Scroll back to requested setup section when navigating from results
  useEffect(() => {
    if (phase === 'setup' && setupAnchorRef.current) {
      const target =
        setupAnchorRef.current === 'chars' ? charSectionRef.current : timeSectionRef.current;
      setupAnchorRef.current = null;
      setTimeout(() => target?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 40);
    }
  }, [phase]);

  const currentTargetChar = slots[cursor]?.char || '';
  const nextGuide = getFingerGuideForChar(currentTargetChar);
  const remainingTime =
    activeTimeLimitSeconds !== null ? Math.max(0, activeTimeLimitSeconds - elapsedSec) : null;

  const liveAccuracy =
    totalKeystrokes > 0
      ? Math.max(0, Math.round(((totalKeystrokes - incorrectKeystrokes) / totalKeystrokes) * 100))
      : 100;

  return (
    <div className="space-y-8">
      {/* SETUP / OVERVIEW PHASE */}
      {phase === 'setup' && (
        <div className="space-y-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
                Character Sprint
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                Practice finding every key in your chosen character set. Type every unique character
                at least once in randomized order before time runs out—or practice without a timer.
              </p>
            </div>

            {currentConfigBest && (
              <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] px-4 py-3 text-xs space-y-1">
                <div className="flex items-center gap-1.5 text-[var(--accent)] font-medium">
                  <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Personal Best ({configLabel})</span>
                </div>
                <div className="font-mono-typing text-sm text-[var(--text-primary)] tabular-nums">
                  {formatDuration(currentConfigBest.timeTakenSeconds)} · {currentConfigBest.accuracy}% accuracy
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Character Customization */}
            <div
              ref={charSectionRef}
              className="lg:col-span-2 rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 space-y-6"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  1. Choose Characters
                </h3>
                <span className="font-mono-typing text-xs text-[var(--accent)] tabular-nums">
                  {selectedChars.length} unique {selectedChars.length === 1 ? 'character' : 'characters'}
                </span>
              </div>

              {/* Letters */}
              <div className="space-y-2.5">
                <div className="text-xs font-medium text-[var(--text-secondary)]">Letters (A–Z)</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { id: 'lowercase', label: 'Lowercase (a–z)' },
                      { id: 'uppercase', label: 'Uppercase (A–Z)' },
                      { id: 'both', label: 'Both (a–z, A–Z)' },
                      { id: 'none', label: 'No Letters' },
                    ] as { id: LetterMode; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLetterMode(opt.id)}
                      className={`px-3 py-2.5 rounded-md border text-xs sm:text-sm font-medium transition-colors cursor-pointer text-center ${
                        letterMode === opt.id
                          ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)]'
                          : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--text-secondary)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Numbers & Symbols */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[var(--border)]">
                <label className="flex items-start justify-between gap-3 p-3.5 rounded-md border border-[var(--border)] bg-[var(--bg-card)] cursor-pointer hover:border-[var(--text-secondary)]">
                  <div className="space-y-1">
                    <div className="text-sm font-medium text-[var(--text-primary)]">
                      Numbers (0–9)
                    </div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      Adds all 10 number keys along the top row.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={includeNumbers}
                    onChange={(e) => setIncludeNumbers(e.target.checked)}
                    className="w-5 h-5 mt-0.5 accent-[var(--accent-bg)] cursor-pointer"
                  />
                </label>

                <label className="flex items-start justify-between gap-3 p-3.5 rounded-md border border-[var(--border)] bg-[var(--bg-card)] cursor-pointer hover:border-[var(--text-secondary)]">
                  <div className="space-y-1">
                    <div className="text-sm font-medium text-[var(--text-primary)]">
                      Symbols ({SYMBOL_CHARS.length} keys)
                    </div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      Includes Shift symbols like ! @ # $ % & * ( ) ? : plus - _ = + ; , . /
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={includeSymbols}
                    onChange={(e) => setIncludeSymbols(e.target.checked)}
                    className="w-5 h-5 mt-0.5 accent-[var(--accent-bg)] cursor-pointer"
                  />
                </label>
              </div>

              <div className="text-xs text-[var(--text-muted)]">
                Layout compatibility: Standard QWERTY symbols ({prefs.os === 'mac' ? 'Mac' : 'Windows'} keyboard).
                Combine any categories freely.
              </div>
            </div>

            {/* Time Settings & Start Summary */}
            <div
              ref={timeSectionRef}
              className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 flex flex-col justify-between gap-6"
            >
              <div className="space-y-5">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  2. Time Settings
                </h3>

                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-md bg-[var(--bg-main)] border border-[var(--border)]">
                  {(
                    [
                      { id: 'auto', label: 'Automatic' },
                      { id: 'custom', label: 'Custom' },
                      { id: 'none', label: 'No Limit' },
                    ] as { id: TimeMode; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setTimeMode(opt.id)}
                      className={`py-2 px-2 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        timeMode === opt.id
                          ? 'bg-[var(--bg-card)] text-[var(--accent)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {timeMode === 'auto' && (
                  <div className="space-y-2.5">
                    <div className="text-xs text-[var(--text-secondary)]">
                      Target Typing Pace (scales with {selectedChars.length} characters)
                    </div>
                    <div className="space-y-1.5">
                      {(['relaxed', 'steady', 'brisk'] as PaceOption[]).map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setPace(p)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-md border text-xs transition-colors cursor-pointer ${
                            pace === p
                              ? 'border-[var(--accent)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                              : 'border-[var(--border)] bg-[var(--bg-main)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          <span className="font-medium">{PACE_SEC_PER_CHAR[p].label}</span>
                          <span className="text-[var(--text-muted)]">{PACE_SEC_PER_CHAR[p].desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {timeMode === 'custom' && (
                  <div className="space-y-3">
                    <label htmlFor="sprint-custom-seconds" className="block text-xs text-[var(--text-secondary)]">
                      Custom Time Limit (seconds)
                    </label>
                    <input
                      id="sprint-custom-seconds"
                      type="number"
                      min={10}
                      max={600}
                      step={5}
                      value={customSeconds}
                      onChange={(e) => setCustomSeconds(Math.max(10, Number(e.target.value) || 10))}
                      className="w-full px-3.5 py-2.5 rounded-md border border-[var(--border)] bg-[var(--bg-main)] text-[var(--text-primary)] font-mono-typing text-sm"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {[30, 60, 90, 120, 180].map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => setCustomSeconds(sec)}
                          className={`px-2.5 py-1 rounded text-xs border cursor-pointer ${
                            customSeconds === sec
                              ? 'border-[var(--accent)] text-[var(--accent)] bg-[var(--bg-card)]'
                              : 'border-[var(--border)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {formatDuration(sec)}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {timeMode === 'none' && (
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    No countdown timer. Take as much time as you like until every selected character is typed correctly.
                  </p>
                )}

                {/* Estimated Summary */}
                <div className="pt-3 border-t border-[var(--border)] space-y-1.5 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-secondary)]">Unique characters:</span>
                    <span className="font-mono-typing font-semibold text-[var(--text-primary)] tabular-nums">
                      {selectedChars.length}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-secondary)]">Time limit:</span>
                    <span className="font-mono-typing font-semibold text-[var(--accent)] tabular-nums">
                      {activeTimeLimitSeconds !== null
                        ? formatDuration(activeTimeLimitSeconds)
                        : 'No limit'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                {selectedChars.length === 0 && (
                  <p className="text-xs text-[var(--incorrect)]">
                    Select at least one character category to begin.
                  </p>
                )}
                <button
                  type="button"
                  disabled={selectedChars.length === 0}
                  onClick={startSprint}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <span>Start Character Sprint</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Previous Sprint History */}
          {history.length > 0 && (
            <section className="space-y-3 pt-2">
              <h3 className="text-sm font-medium text-[var(--text-secondary)]">
                Recent Character Sprint Results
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
                          {item.configLabel}{' '}
                          <span className={item.completed ? 'text-[var(--correct)]' : 'text-[var(--incorrect)]'}>
                            · {item.completed ? 'Completed' : 'Time Expired'}
                          </span>
                        </div>
                        <div className="text-xs text-[var(--text-muted)]">
                          {new Date(item.timestamp).toLocaleDateString()} · {item.uniqueTyped}/{item.totalUniqueRequired} unique keys
                        </div>
                      </div>
                      <div className="font-mono-typing text-xs sm:text-sm text-[var(--text-primary)] tabular-nums">
                        {formatDuration(item.timeTakenSeconds)} · {item.accuracy}% accuracy
                      </div>
                    </div>
                  ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* ACTIVE SPRINT GAMEPLAY */}
      {phase === 'playing' && (
        <div className="space-y-6">
          {/* Top Metric Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-6 font-mono-typing tabular-nums">
              <div>
                <span className="text-xs text-[var(--text-muted)] block font-sans">Unique Keys</span>
                <span className="text-lg font-semibold text-[var(--accent)]">
                  {uniqueTyped.size} / {selectedChars.length}
                </span>
              </div>

              <div>
                <span className="text-xs text-[var(--text-muted)] block font-sans">
                  {remainingTime !== null ? 'Time Left' : 'Elapsed'}
                </span>
                <span
                  className={`text-lg font-semibold ${
                    remainingTime !== null && remainingTime <= 10
                      ? 'text-[var(--incorrect)]'
                      : 'text-[var(--text-primary)]'
                  }`}
                >
                  {formatDuration(remainingTime !== null ? remainingTime : elapsedSec)}
                </span>
              </div>

              <div>
                <span className="text-xs text-[var(--text-muted)] block font-sans">Errors</span>
                <span className="text-lg text-[var(--text-primary)]">{incorrectKeystrokes}</span>
              </div>

              <div>
                <span className="text-xs text-[var(--text-muted)] block font-sans">Accuracy</span>
                <span className="text-lg text-[var(--text-primary)]">{liveAccuracy}%</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowKeyboardGuide((v) => !v);
                  setTimeout(() => inputRef.current?.focus(), 20);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs transition-colors cursor-pointer whitespace-nowrap ${
                  showKeyboardGuide
                    ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold'
                    : 'border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Keyboard className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{showKeyboardGuide ? 'Hide Keyboard' : 'Show Keyboard'}</span>
              </button>

              <button
                type="button"
                onClick={startSprint}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Restart</span>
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

          {/* Typing Sequence Stage */}
          <div
            onClick={() => inputRef.current?.focus()}
            className="relative min-h-[200px] flex flex-col items-center justify-center p-6 sm:p-8 rounded-lg border border-[var(--border)] bg-[var(--bg-main)] cursor-text select-none"
          >
            <input
              ref={inputRef}
              type="text"
              value=""
              onChange={() => {}}
              onKeyDown={handleSprintKeyDown}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              aria-label="Character Sprint typing area"
              className="absolute opacity-0 w-1 h-1 pointer-events-none"
            />

            <div className="w-full max-w-3xl flex flex-wrap items-center justify-center gap-x-3 gap-y-3 font-mono-typing text-2xl sm:text-3xl leading-relaxed">
              {slots.map((slot, idx) => {
                const isCurrent = idx === cursor;
                let cls = 'text-[var(--text-muted)]';
                if (slot.status === 'correct') {
                  cls = 'text-[var(--correct)]';
                } else if (slot.status === 'incorrect') {
                  cls = 'text-[var(--incorrect)] bg-[var(--incorrect)]/15 rounded px-1';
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
                    {slot.char}
                  </span>
                );
              })}
            </div>

            {!isFocused && (
              <div className="absolute inset-0 bg-[var(--bg-main)]/85 backdrop-blur-[2px] flex items-center justify-center rounded-lg">
                <span className="px-4 py-2 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] text-sm text-[var(--text-primary)]">
                  Click here to focus and continue typing
                </span>
              </div>
            )}
          </div>

          {/* Progress Bar & Unique Character Coverage Strip */}
          <div className="space-y-3">
            <div className="w-full h-1.5 bg-[var(--bg-secondary)] rounded-full overflow-hidden">
              <div
                className="h-full bg-[var(--accent)] transition-[width] duration-200"
                style={{
                  width: `${
                    selectedChars.length > 0
                      ? Math.round((uniqueTyped.size / selectedChars.length) * 100)
                      : 0
                  }%`,
                }}
              />
            </div>

            <div className="flex flex-wrap gap-1.5" aria-label="Unique character coverage">
              {selectedChars.map((ch) => {
                const done = uniqueTyped.has(ch);
                const isNext = ch === currentTargetChar;
                return (
                  <span
                    key={ch}
                    className={`w-7 h-7 rounded border font-mono-typing text-xs flex items-center justify-center transition-colors ${
                      done
                        ? 'border-[var(--correct)]/60 bg-[var(--correct)]/15 text-[var(--correct)] font-semibold'
                        : isNext
                        ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)] font-bold'
                        : 'border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-muted)]'
                    }`}
                  >
                    {ch}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Optional Visual Finger-Guide Keyboard */}
          {showKeyboardGuide && (
            <div className="space-y-2" onClick={() => inputRef.current?.focus()}>
              {nextGuide && (
                <div className="text-xs text-[var(--text-secondary)]">
                  Next key:{' '}
                  <strong className="font-mono-typing text-[var(--accent)]">
                    {nextGuide.displayKey}
                  </strong>{' '}
                  ·{' '}
                  <strong className="text-[var(--text-primary)]">
                    {nextGuide.needsShift
                      ? `Hold ${nextGuide.shiftCode === 'ShiftLeft' ? 'Left' : 'Right'} Shift + ${nextGuide.fingerLabel}`
                      : nextGuide.fingerLabel}
                  </strong>
                </div>
              )}
              <InteractiveKeyboard
                os={prefs.os}
                pressedCodes={pressedCodes}
                highlightedCodes={
                  nextGuide
                    ? nextGuide.shiftCode
                      ? [nextGuide.shiftCode, nextGuide.code]
                      : [nextGuide.code]
                    : []
                }
                showFingerColors={true}
                showShiftSymbols={true}
                showFunctionRow={false}
                shiftActive={Boolean(nextGuide?.needsShift)}
                scale="compact"
              />
            </div>
          )}
        </div>
      )}

      {/* RESULTS SCREEN */}
      {phase === 'results' && latestResult && (
        <div className="max-w-2xl space-y-8 py-2">
          <div className="space-y-2">
            <div
              className={`text-xs font-medium ${
                latestResult.completed ? 'text-[var(--correct)]' : 'text-[var(--incorrect)]'
              }`}
            >
              {latestResult.completed ? 'Challenge Completed' : 'Time Expired — Incomplete'}
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
              {latestResult.completed
                ? `You typed all ${latestResult.totalUniqueRequired} unique characters!`
                : `You covered ${latestResult.uniqueTyped} of ${latestResult.totalUniqueRequired} unique characters.`}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Character Set: <span className="text-[var(--text-primary)]">{latestResult.configLabel}</span>
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 border-t border-b border-[var(--border)] py-5 font-mono-typing tabular-nums">
            <div>
              <div className="text-xs text-[var(--text-muted)] font-sans">Unique Characters Typed</div>
              <div className="text-2xl font-semibold text-[var(--accent)] mt-1">
                {latestResult.uniqueTyped} / {latestResult.totalUniqueRequired}
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)] font-sans">Time Taken</div>
              <div className="text-2xl font-semibold text-[var(--text-primary)] mt-1">
                {formatDuration(latestResult.timeTakenSeconds)}
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)] font-sans">Accuracy</div>
              <div className="text-2xl font-semibold text-[var(--correct)] mt-1">
                {latestResult.accuracy}%
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)] font-sans">Incorrect Keystrokes</div>
              <div className="text-2xl font-semibold text-[var(--text-primary)] mt-1">
                {latestResult.incorrectKeystrokes}
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)] font-sans">Personal Best</div>
              <div className="text-2xl font-semibold text-[var(--text-primary)] mt-1">
                {latestResult.completed &&
                (!previousBest || latestResult.timeTakenSeconds <= previousBest.timeTakenSeconds)
                  ? `${formatDuration(latestResult.timeTakenSeconds)} (New!)`
                  : previousBest
                  ? formatDuration(previousBest.timeTakenSeconds)
                  : '—'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={startSprint}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Retry Same Challenge</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setupAnchorRef.current = 'chars';
                setPhase('setup');
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
              <span>Change Characters</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setupAnchorRef.current = 'time';
                setPhase('setup');
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
            >
              <Clock className="w-4 h-4" aria-hidden="true" />
              <span>Change Time Settings</span>
            </button>

            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="px-4 py-2.5 rounded-md text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Character Sprint Overview
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
