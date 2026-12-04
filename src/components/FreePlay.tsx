import React, { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { AccessibilityPreferences, TypingAttempt, TypingTextSize } from '../types';
import { generateSentencePrompt, generateWordRound } from '../utils/words';
import { TypingExercise, TypingSessionResult } from './TypingExercise';

interface FreePlayProps {
  prefs: AccessibilityPreferences;
  onChangeTypingTextSize: (size: TypingTextSize) => void;
  focusMode: boolean;
  onToggleFocusMode: () => void;
  onRecordAttempt: (attempt: TypingAttempt) => void;
}

type FreePlaySource = '3' | '4' | '5' | '6' | 'mixed' | 'sentences' | 'custom';
type TimerOption = 60 | 180 | 300 | null;

export const FreePlay: React.FC<FreePlayProps> = ({
  prefs,
  onChangeTypingTextSize,
  focusMode,
  onToggleFocusMode,
  onRecordAttempt,
}) => {
  const [source, setSource] = useState<FreePlaySource>('mixed');
  const [timer, setTimer] = useState<TimerOption>(60);
  const [customText, setCustomText] = useState(
    'Today is a calm day to practice typing at my own comfortable pace.'
  );
  const [showWpm, setShowWpm] = useState(true);
  const [showAccuracy, setShowAccuracy] = useState(true);
  const [showProgress, setShowProgress] = useState(true);
  const [highlightErrors, setHighlightErrors] = useState(true);
  const [soundFeedback, setSoundFeedback] = useState(prefs.soundEnabled);
  const [showKeyboardGuide, setShowKeyboardGuide] = useState(false);
  const [seed, setSeed] = useState(0);
  const [summary, setSummary] = useState<TypingSessionResult | null>(null);

  const passage = useMemo(() => {
    void seed;
    if (source === 'custom') {
      return customText.trim() || 'Type your custom text here.';
    }
    if (source === 'sentences') {
      return generateSentencePrompt(4);
    }
    return generateWordRound(source, 45).join(' ');
  }, [source, customText, seed]);

  const regenerate = () => {
    setSummary(null);
    setSeed((s) => s + 1);
  };

  const handleComplete = (res: TypingSessionResult) => {
    setSummary(res);
    onRecordAttempt({
      id: `${Date.now()}`,
      lessonId: `free-play-${source}`,
      timestamp: Date.now(),
      wpm: res.wpm,
      accuracy: res.accuracy,
      wordsCompleted: res.wordsCompleted,
      correctWords: res.correctWords,
      mistypedWords: res.mistypedWords,
    });
  };

  return (
    <div className="space-y-8">
      {/* Monkeytype-style minimalist config strip (hidden in focus mode) */}
      {!focusMode && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-[var(--text-primary)]">Free Play</h2>
            <button
              type="button"
              onClick={regenerate}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>New Text</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 p-3 rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] text-xs">
            {/* Text Source */}
            <div className="flex flex-wrap items-center gap-1">
              {(
                [
                  { id: '3', label: '3-letter' },
                  { id: '4', label: '4-letter' },
                  { id: '5', label: '5-letter' },
                  { id: '6', label: '6-letter' },
                  { id: 'mixed', label: 'Mixed' },
                  { id: 'sentences', label: 'Sentences' },
                  { id: 'custom', label: 'Custom' },
                ] as { id: FreePlaySource; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setSource(opt.id);
                    setSummary(null);
                  }}
                  className={`px-2.5 py-1.5 rounded transition-colors cursor-pointer whitespace-nowrap ${
                    source === opt.id
                      ? 'bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <span className="hidden sm:inline text-[var(--border)]">|</span>

            {/* Timer */}
            <div className="flex flex-wrap items-center gap-1">
              {(
                [
                  { id: 60, label: '1 min' },
                  { id: 180, label: '3 min' },
                  { id: 300, label: '5 min' },
                  { id: null, label: 'No timer' },
                ] as { id: TimerOption; label: string }[]
              ).map((t) => (
                <button
                  key={String(t.id)}
                  type="button"
                  onClick={() => {
                    setTimer(t.id);
                    setSummary(null);
                  }}
                  className={`px-2.5 py-1.5 rounded transition-colors cursor-pointer whitespace-nowrap ${
                    timer === t.id
                      ? 'bg-[var(--bg-card)] text-[var(--accent)] font-semibold border border-[var(--accent)]/50'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Toggle Options */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--text-secondary)]">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={showWpm}
                onChange={(e) => setShowWpm(e.target.checked)}
                className="accent-[var(--accent-bg)]"
              />
              <span>Typing speed</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={showAccuracy}
                onChange={(e) => setShowAccuracy(e.target.checked)}
                className="accent-[var(--accent-bg)]"
              />
              <span>Accuracy</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={showProgress}
                onChange={(e) => setShowProgress(e.target.checked)}
                className="accent-[var(--accent-bg)]"
              />
              <span>Progress</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={highlightErrors}
                onChange={(e) => setHighlightErrors(e.target.checked)}
                className="accent-[var(--accent-bg)]"
              />
              <span>Error highlighting</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={soundFeedback}
                onChange={(e) => setSoundFeedback(e.target.checked)}
                className="accent-[var(--accent-bg)]"
              />
              <span>Sound feedback</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={showKeyboardGuide}
                onChange={(e) => setShowKeyboardGuide(e.target.checked)}
                className="accent-[var(--accent-bg)]"
              />
              <span>Keyboard guide</span>
            </label>
          </div>

          {source === 'custom' && (
            <div className="space-y-1.5">
              <label htmlFor="custom-freeplay-text" className="block text-xs text-[var(--text-secondary)]">
                Enter your own text to practice:
              </label>
              <textarea
                id="custom-freeplay-text"
                rows={2}
                value={customText}
                onChange={(e) => {
                  setCustomText(e.target.value);
                  setSummary(null);
                }}
                className="w-full p-3 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-primary)] font-mono-typing text-sm resize-none"
              />
            </div>
          )}
        </div>
      )}

      {!summary ? (
        <TypingExercise
          mode="stream"
          passage={passage}
          timerSeconds={timer}
          prefs={prefs}
          onChangeTypingTextSize={onChangeTypingTextSize}
          focusMode={focusMode}
          onToggleFocusMode={onToggleFocusMode}
          showWpm={showWpm}
          showAccuracy={showAccuracy}
          showProgress={showProgress}
          highlightErrors={highlightErrors}
          soundEnabled={soundFeedback}
          showKeyboardGuide={showKeyboardGuide}
          onToggleKeyboardGuide={() => setShowKeyboardGuide((v) => !v)}
          onComplete={handleComplete}
          onRestartRequested={regenerate}
          autoFocus={source !== 'custom'}
        />
      ) : (
        <div className="max-w-xl rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 space-y-5">
          <div className="space-y-1">
            <div className="text-xs text-[var(--correct)] font-medium">Free Play Complete</div>
            <h3 className="text-2xl font-semibold text-[var(--text-primary)]">Session Summary</h3>
          </div>
          <div className="grid grid-cols-3 gap-4 py-3 border-t border-b border-[var(--border)] font-mono-typing tabular-nums">
            <div>
              <div className="text-xs text-[var(--text-muted)] font-sans">Speed</div>
              <div className="text-2xl font-semibold text-[var(--accent)]">{summary.wpm} wpm</div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)] font-sans">Accuracy</div>
              <div className="text-2xl font-semibold text-[var(--correct)]">{summary.accuracy}%</div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)] font-sans">Words</div>
              <div className="text-2xl font-semibold text-[var(--text-primary)]">{summary.wordsCompleted}</div>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={regenerate}
              className="px-5 py-2.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer"
            >
              Practice New Text
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
