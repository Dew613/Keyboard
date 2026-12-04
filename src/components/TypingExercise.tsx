import React, { useEffect, useRef, useState } from 'react';
import { Keyboard, Maximize2, Minimize2, Pause, Play, RotateCcw } from 'lucide-react';
import { AccessibilityPreferences, TypingTextSize } from '../types';
import { playKeySound } from '../utils/sound';
import { getFingerGuideForChar, InteractiveKeyboard } from './InteractiveKeyboard';

export interface TypingSessionResult {
  wpm: number;
  accuracy: number;
  wordsCompleted: number;
  correctWords: number;
  mistypedWords: number;
  elapsedSeconds: number;
}

interface TypingExerciseProps {
  mode: 'word-by-word' | 'stream';
  words?: string[];
  passage?: string;
  timerSeconds?: number | null; // null = no timer
  prefs: AccessibilityPreferences;
  onChangeTypingTextSize?: (size: TypingTextSize) => void;
  focusMode: boolean;
  onToggleFocusMode: () => void;
  showWpm?: boolean;
  showAccuracy?: boolean;
  showProgress?: boolean;
  highlightErrors?: boolean;
  soundEnabled?: boolean;
  showKeyboardGuide?: boolean;
  onToggleKeyboardGuide?: () => void;
  onComplete: (result: TypingSessionResult) => void;
  onRestartRequested?: () => void;
  autoFocus?: boolean;
}

const EMPTY_WORDS: string[] = [];

export const TypingExercise: React.FC<TypingExerciseProps> = ({
  mode,
  words = EMPTY_WORDS,
  passage = '',
  timerSeconds = null,
  prefs,
  onChangeTypingTextSize,
  focusMode,
  onToggleFocusMode,
  showWpm = true,
  showAccuracy = true,
  showProgress = true,
  highlightErrors = true,
  soundEnabled = true,
  showKeyboardGuide = false,
  onToggleKeyboardGuide,
  onComplete,
  onRestartRequested,
  autoFocus = true,
}) => {
  // Word-by-word state
  const [wordIndex, setWordIndex] = useState(0);
  const [currentInput, setCurrentInput] = useState('');
  const [hadErrorInCurrentWord, setHadErrorInCurrentWord] = useState(false);
  const [correctWordsCount, setCorrectWordsCount] = useState(0);
  const [mistypedWordsCount, setMistypedWordsCount] = useState(0);

  // Stream mode state
  const [streamInput, setStreamInput] = useState('');

  // Shared metrics & timer
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [pausedMsTotal, setPausedMsTotal] = useState(0);
  const [pauseStartedAt, setPauseStartedAt] = useState<number | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState(0);
  const [isFocused, setIsFocused] = useState(autoFocus);
  const [finished, setFinished] = useState(false);
  const [pressedCodes, setPressedCodes] = useState<Set<string>>(new Set());

  const inputRef = useRef<HTMLInputElement>(null);
  const finishedRef = useRef(false);
  const wordsKey = words.join('\u0001');

  // Track physical key presses when keyboard guide is visible
  useEffect(() => {
    if (!showKeyboardGuide) {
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
  }, [showKeyboardGuide]);

  // Reset only when actual exercise content/mode/timer changes
  useEffect(() => {
    setWordIndex(0);
    setCurrentInput('');
    setHadErrorInCurrentWord(false);
    setCorrectWordsCount(0);
    setMistypedWordsCount(0);
    setStreamInput('');
    setStartedAt(null);
    setPaused(false);
    setPausedMsTotal(0);
    setPauseStartedAt(null);
    setElapsedSec(0);
    setTotalKeystrokes(0);
    setCorrectKeystrokes(0);
    setFinished(false);
    finishedRef.current = false;

    if (autoFocus) {
      const timer = setTimeout(() => {
        const active = document.activeElement;
        const isEditingOtherField =
          active &&
          active !== inputRef.current &&
          ['INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName);
        if (!isEditingOtherField) {
          inputRef.current?.focus();
          setIsFocused(true);
        }
      }, 40);
      return () => clearTimeout(timer);
    } else {
      setIsFocused(false);
    }
  }, [wordsKey, passage, timerSeconds, mode, autoFocus]);

  const computeStats = (
    overrideCorrectWords?: number,
    overrideMistypedWords?: number,
    overrideCorrectKeys?: number,
    overrideTotalKeys?: number
  ): TypingSessionResult => {
    const now = Date.now();
    const activeMs = startedAt
      ? Math.max(1000, now - startedAt - pausedMsTotal - (pauseStartedAt ? now - pauseStartedAt : 0))
      : 1000;
    const mins = activeMs / 60000;

    const cKeys = overrideCorrectKeys ?? correctKeystrokes;
    const tKeys = overrideTotalKeys ?? totalKeystrokes;
    const accuracy = tKeys > 0 ? Math.round((cKeys / tKeys) * 100) : 100;
    const wpm = Math.max(0, Math.round(cKeys / 5 / mins));

    let completedW = 0;
    let cWords = overrideCorrectWords ?? correctWordsCount;
    let mWords = overrideMistypedWords ?? mistypedWordsCount;

    if (mode === 'stream') {
      const targetWords = passage.split(' ');
      const typedWords = streamInput.trim().split(/\s+/).filter(Boolean);
      completedW = typedWords.length;
      cWords = 0;
      mWords = 0;
      typedWords.forEach((tw, i) => {
        if (targetWords[i] === tw) cWords++;
        else mWords++;
      });
    } else {
      completedW = cWords + mWords;
    }

    return {
      wpm,
      accuracy,
      wordsCompleted: completedW,
      correctWords: cWords,
      mistypedWords: mWords,
      elapsedSeconds: Math.round(activeMs / 1000),
    };
  };

  const latestComputeStatsRef = useRef(computeStats);
  latestComputeStatsRef.current = computeStats;
  const latestOnCompleteRef = useRef(onComplete);
  latestOnCompleteRef.current = onComplete;

  // Timer tick
  useEffect(() => {
    if (!startedAt || paused || finished) return;
    const id = setInterval(() => {
      const now = Date.now();
      const activeSec = Math.floor((now - startedAt - pausedMsTotal) / 1000);
      setElapsedSec(activeSec);
      if (timerSeconds && activeSec >= timerSeconds && !finishedRef.current) {
        finishedRef.current = true;
        setFinished(true);
        if (soundEnabled) playKeySound('complete', prefs);
        latestOnCompleteRef.current(latestComputeStatsRef.current());
      }
    }, 250);
    return () => clearInterval(id);
  }, [startedAt, paused, finished, pausedMsTotal, timerSeconds, soundEnabled, prefs]);

  const togglePause = () => {
    if (finished) return;
    if (!paused) {
      setPaused(true);
      setPauseStartedAt(Date.now());
    } else {
      if (pauseStartedAt) {
        setPausedMsTotal((p) => p + (Date.now() - pauseStartedAt));
      }
      setPauseStartedAt(null);
      setPaused(false);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  };

  const handleRestart = () => {
    if (onRestartRequested) {
      onRestartRequested();
    } else {
      setWordIndex(0);
      setCurrentInput('');
      setStreamInput('');
      setStartedAt(null);
      setElapsedSec(0);
      setTotalKeystrokes(0);
      setCorrectKeystrokes(0);
      setCorrectWordsCount(0);
      setMistypedWordsCount(0);
      setHadErrorInCurrentWord(false);
      setPaused(false);
      setFinished(false);
      finishedRef.current = false;
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  };

  const handleInputChange = (val: string) => {
    if (paused || finished) return;
    if (!startedAt && val.length > 0) {
      setStartedAt(Date.now());
    }

    if (mode === 'word-by-word') {
      const targetWord = words[wordIndex] || '';
      // Ignore leading space if user pressed space right after auto-advance
      if (val === ' ' && currentInput === '') {
        return;
      }

      const trimmedEnd = val.endsWith(' ') ? val.slice(0, -1) : val;

      // Keystroke tracking on character addition
      let nextTotalKeys = totalKeystrokes;
      let nextCorrectKeys = correctKeystrokes;
      if (val.length > currentInput.length) {
        const addedIdx = val.length - 1;
        const addedChar = val[addedIdx];
        if (addedChar !== ' ') {
          nextTotalKeys += 1;
          setTotalKeystrokes(nextTotalKeys);
          if (targetWord[addedIdx] === addedChar) {
            nextCorrectKeys += 1;
            setCorrectKeystrokes(nextCorrectKeys);
            if (soundEnabled) playKeySound('correct', prefs);
          } else {
            setHadErrorInCurrentWord(true);
            if (soundEnabled) playKeySound('error', prefs);
          }
        }
      }

      // Check completion of current word (exact match auto-advances immediately!)
      if (trimmedEnd === targetWord) {
        const newCorrectWords = correctWordsCount + (hadErrorInCurrentWord ? 0 : 1);
        const newMistypedWords = mistypedWordsCount + (hadErrorInCurrentWord ? 1 : 0);
        setCorrectWordsCount(newCorrectWords);
        setMistypedWordsCount(newMistypedWords);

        if (wordIndex + 1 >= words.length) {
          finishedRef.current = true;
          setFinished(true);
          if (soundEnabled) playKeySound('complete', prefs);
          onComplete(
            computeStats(newCorrectWords, newMistypedWords, nextCorrectKeys, nextTotalKeys)
          );
          return;
        }

        setWordIndex((i) => i + 1);
        setCurrentInput('');
        setHadErrorInCurrentWord(false);
        return;
      }

      setCurrentInput(val.replace(/\s+/g, ''));
    } else {
      // Stream mode
      if (val.length > streamInput.length) {
        const idx = val.length - 1;
        const ch = val[idx];
        const nextTotal = totalKeystrokes + 1;
        setTotalKeystrokes(nextTotal);
        if (passage[idx] === ch) {
          const nextCorrect = correctKeystrokes + 1;
          setCorrectKeystrokes(nextCorrect);
          if (soundEnabled) playKeySound('correct', prefs);
        } else {
          if (soundEnabled) playKeySound('error', prefs);
        }
      }

      setStreamInput(val);

      if (val.length >= passage.length && !finishedRef.current) {
        finishedRef.current = true;
        setFinished(true);
        if (soundEnabled) playKeySound('complete', prefs);
        setTimeout(() => {
          onComplete(computeStats());
        }, 50);
      }
    }
  };

  const liveStats = computeStats();
  const remainingSec = timerSeconds ? Math.max(0, timerSeconds - elapsedSec) : null;
  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${rem.toString().padStart(2, '0')}`;
  };

  const wordTextSizeClass =
    prefs.typingTextSize === 'xlarge'
      ? 'text-4xl sm:text-6xl'
      : prefs.typingTextSize === 'large'
      ? 'text-3xl sm:text-5xl'
      : 'text-2xl sm:text-4xl';

  const streamTextSizeClass =
    prefs.typingTextSize === 'xlarge'
      ? 'text-2xl sm:text-3xl leading-relaxed'
      : prefs.typingTextSize === 'large'
      ? 'text-xl sm:text-2xl leading-relaxed'
      : 'text-lg sm:text-xl leading-relaxed';

  return (
    <div className="space-y-8">
      {/* Minimal Top Metric & Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
        <div className="flex flex-wrap items-center gap-6 font-mono-typing tabular-nums">
          {showProgress && mode === 'word-by-word' && (
            <div>
              <span className="text-xs text-[var(--text-muted)] block font-sans">Progress</span>
              <span className="text-lg font-semibold text-[var(--accent)]">
                Word {Math.min(wordIndex + 1, words.length)} / {words.length}
              </span>
            </div>
          )}

          {showProgress && timerSeconds !== null && remainingSec !== null && (
            <div>
              <span className="text-xs text-[var(--text-muted)] block font-sans">Time Left</span>
              <span className="text-lg font-semibold text-[var(--accent)]">
                {formatTime(remainingSec)}
              </span>
            </div>
          )}

          {showProgress && timerSeconds === null && mode === 'stream' && (
            <div>
              <span className="text-xs text-[var(--text-muted)] block font-sans">Characters</span>
              <span className="text-lg font-semibold text-[var(--accent)]">
                {streamInput.length} / {passage.length}
              </span>
            </div>
          )}

          {showWpm && (
            <div>
              <span className="text-xs text-[var(--text-muted)] block font-sans">Speed</span>
              <span className="text-lg text-[var(--text-primary)]">{liveStats.wpm} wpm</span>
            </div>
          )}

          {showAccuracy && (
            <div>
              <span className="text-xs text-[var(--text-muted)] block font-sans">Accuracy</span>
              <span className="text-lg text-[var(--text-primary)]">{liveStats.accuracy}%</span>
            </div>
          )}
        </div>

        {/* Independent Typing Text Size & Minimal Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {onChangeTypingTextSize && (
            <div className="inline-flex items-center rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] p-0.5 text-xs">
              {(['normal', 'large', 'xlarge'] as TypingTextSize[]).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => onChangeTypingTextSize(sz)}
                  className={`px-2.5 py-1 rounded transition-colors cursor-pointer whitespace-nowrap ${
                    prefs.typingTextSize === sz
                      ? 'bg-[var(--bg-card)] text-[var(--accent)] font-medium'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {sz === 'normal' ? 'A' : sz === 'large' ? 'A+' : 'A++'}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={togglePause}
            aria-label={paused ? 'Resume typing' : 'Pause typing'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            <span>{paused ? 'Resume' : 'Pause'}</span>
          </button>

          <button
            type="button"
            onClick={handleRestart}
            aria-label="Restart exercise"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restart</span>
          </button>

          {onToggleKeyboardGuide && (
            <button
              type="button"
              onClick={() => {
                onToggleKeyboardGuide();
                setTimeout(() => inputRef.current?.focus(), 20);
              }}
              aria-pressed={showKeyboardGuide}
              title={showKeyboardGuide ? 'Hide finger guide keyboard' : 'Show finger guide keyboard'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs transition-colors cursor-pointer whitespace-nowrap ${
                showKeyboardGuide
                  ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold'
                  : 'border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Keyboard className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{showKeyboardGuide ? 'Hide Keyboard' : 'Show Keyboard'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleFocusMode}
            title={focusMode ? 'Show navigation' : 'Distraction-free mode'}
            aria-label={focusMode ? 'Show navigation' : 'Distraction-free mode'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {focusMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{focusMode ? 'Exit Focus' : 'Focus Mode'}</span>
          </button>
        </div>
      </div>

      {/* Distraction-Free Typing Stage */}
      <div
        onClick={() => inputRef.current?.focus()}
        className="relative min-h-[220px] flex flex-col items-center justify-center py-8 px-4 sm:px-8 rounded-lg border border-[var(--border)]/60 bg-[var(--bg-main)] cursor-text select-none"
      >
        <input
          ref={inputRef}
          type="text"
          value={mode === 'word-by-word' ? currentInput : streamInput}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          aria-label="Typing practice area"
          className="absolute opacity-0 w-1 h-1 pointer-events-none"
        />

        {paused ? (
          <div className="text-center space-y-3">
            <p className="text-lg font-medium text-[var(--text-primary)]">Session Paused</p>
            <button
              type="button"
              onClick={togglePause}
              className="px-5 py-2 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] text-sm font-semibold cursor-pointer"
            >
              Resume Typing
            </button>
          </div>
        ) : mode === 'word-by-word' ? (
          <div className="w-full flex flex-col items-center space-y-8">
            {/* Active Word */}
            <div className={`font-mono-typing tracking-wider ${wordTextSizeClass}`}>
              {(words[wordIndex] || '').split('').map((ch, idx) => {
                const typedChar = currentInput[idx];
                const isCurrent = idx === currentInput.length;
                let charClass = 'text-[var(--text-muted)]';

                if (idx < currentInput.length) {
                  if (typedChar === ch) {
                    charClass = 'text-[var(--correct)]';
                  } else {
                    charClass = highlightErrors
                      ? 'text-[var(--incorrect)] underline decoration-2 underline-offset-4'
                      : 'text-[var(--text-primary)]';
                  }
                } else if (isCurrent) {
                  charClass = 'text-[var(--accent)] relative';
                }

                return (
                  <span key={idx} className={charClass}>
                    {isCurrent && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 -bottom-1 w-full h-[3px] bg-[var(--accent)] animate-caret"
                      />
                    )}
                    {ch}
                  </span>
                );
              })}
              {/* Extra mistyped chars */}
              {currentInput.length > (words[wordIndex] || '').length && (
                <span className="text-[var(--incorrect)] opacity-80">
                  {currentInput.slice((words[wordIndex] || '').length)}
                </span>
              )}
            </div>

            {/* Subtle Upcoming Words Queue */}
            <div className="flex flex-wrap items-center justify-center gap-4 font-mono-typing text-base sm:text-lg text-[var(--text-muted)]">
              {words.slice(wordIndex + 1, wordIndex + 5).map((nextW, i) => (
                <span key={`${nextW}-${i}`}>{nextW}</span>
              ))}
            </div>
          </div>
        ) : (
          /* Stream / Sentence / Free Play Passage View */
          <div className={`w-full max-w-3xl font-mono-typing tracking-wide break-words ${streamTextSizeClass}`}>
            {passage.split('').map((ch, idx) => {
              const typedChar = streamInput[idx];
              const isCurrent = idx === streamInput.length;
              let cls = 'text-[var(--text-muted)]';
              if (idx < streamInput.length) {
                if (typedChar === ch) {
                  cls = 'text-[var(--correct)]';
                } else {
                  cls = highlightErrors
                    ? 'text-[var(--incorrect)] bg-[var(--incorrect)]/15 rounded-sm'
                    : 'text-[var(--text-primary)]';
                }
              } else if (isCurrent) {
                cls = 'text-[var(--accent)] relative';
              }

              return (
                <span key={idx} className={cls}>
                  {isCurrent && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-0 bottom-0 w-[2px] bg-[var(--accent)] animate-caret"
                    />
                  )}
                  {ch}
                </span>
              );
            })}
          </div>
        )}

        {!isFocused && !paused && !finished && (
          <div className="absolute inset-0 bg-[var(--bg-main)]/85 backdrop-blur-[2px] flex items-center justify-center rounded-lg">
            <span className="px-4 py-2 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] text-sm text-[var(--text-primary)]">
              Click here to focus and begin typing
            </span>
          </div>
        )}
      </div>

      {/* Quiet Progress Bar */}
      {showProgress && mode === 'word-by-word' && words.length > 0 && (
        <div className="w-full h-1 bg-[var(--bg-secondary)] rounded-full overflow-hidden">
          <div
            className="h-full bg-[var(--accent)] transition-[width] duration-200"
            style={{ width: `${Math.round((wordIndex / words.length) * 100)}%` }}
          />
        </div>
      )}

      {/* Optional Visual Finger-Guide Keyboard */}
      {showKeyboardGuide && !paused && !finished && (() => {
        const targetWord = words[wordIndex] || '';
        const needsBackspace =
          mode === 'word-by-word' && currentInput.length > targetWord.length;
        const nextChar =
          mode === 'word-by-word'
            ? targetWord[currentInput.length] || ''
            : passage[streamInput.length] || '';
        const guide = needsBackspace ? null : getFingerGuideForChar(nextChar);

        const highlighted = needsBackspace
          ? ['Backspace']
          : guide
          ? guide.shiftCode
            ? [guide.shiftCode, guide.code]
            : [guide.code]
          : [];

        return (
          <div className="space-y-2.5 pt-1" onClick={() => inputRef.current?.focus()}>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
              <div>
                {needsBackspace ? (
                  <span>
                    Extra letter typed — press{' '}
                    <strong className="font-mono-typing text-[var(--accent)]">
                      {prefs.os === 'mac' ? 'Delete' : 'Backspace'}
                    </strong>{' '}
                    with your <strong className="text-[var(--text-primary)]">Right Pinky</strong>
                  </span>
                ) : guide ? (
                  <span>
                    Next key:{' '}
                    <strong className="font-mono-typing text-[var(--accent)]">
                      {guide.displayKey}
                    </strong>{' '}
                    ·{' '}
                    <strong className="text-[var(--text-primary)]">
                      {guide.needsShift
                        ? `Hold ${guide.shiftCode === 'ShiftLeft' ? 'Left' : 'Right'} Shift + ${guide.fingerLabel}`
                        : guide.fingerLabel}
                    </strong>
                  </span>
                ) : (
                  <span>Visual finger placement guide</span>
                )}
              </div>
              <span className="text-[var(--text-muted)]">
                Color-coded by finger · Yellow shows the next key
              </span>
            </div>

            <InteractiveKeyboard
              os={prefs.os}
              pressedCodes={pressedCodes}
              highlightedCodes={highlighted}
              showFingerColors={true}
              showShiftSymbols={true}
              showFunctionRow={false}
              shiftActive={Boolean(guide?.needsShift)}
              scale="compact"
            />
          </div>
        );
      })()}
    </div>
  );
};
