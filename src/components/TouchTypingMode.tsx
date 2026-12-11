import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, RotateCcw } from 'lucide-react';
import {
  AccessibilityPreferences,
  CharacterSprintRecord,
  FingerTrainingRecord,
  TouchTypingLessonId,
  TypingAttempt,
  TypingTextSize,
  UserProgress,
} from '../types';
import { playKeySound } from '../utils/sound';
import { TOUCH_TYPING_LESSON_ORDER } from '../utils/storage';
import { generateWordRound } from '../utils/words';
import { CharacterSprint } from './CharacterSprint';
import { FingerHandTraining } from './FingerHandTraining';
import { charToKeyCode, InteractiveKeyboard } from './InteractiveKeyboard';
import { SpeakButton } from './SpeakButton';
import { TypingExercise, TypingSessionResult } from './TypingExercise';

type TouchTypingToolId = 'character-sprint' | 'finger-training';

interface TouchTypingModeProps {
  activeLessonId: TouchTypingLessonId;
  onSelectLesson: (id: TouchTypingLessonId) => void;
  onSaveAttempt: (lessonId: TouchTypingLessonId, attempt: TypingAttempt) => void;
  onSaveCharacterSprintRecord: (record: CharacterSprintRecord) => void;
  onSaveFingerTrainingRecord: (record: FingerTrainingRecord) => void;
  onReturnToDashboard: () => void;
  progress: UserProgress;
  prefs: AccessibilityPreferences;
  onChangeTypingTextSize: (size: TypingTextSize) => void;
  focusMode: boolean;
  onToggleFocusMode: () => void;
}

const LESSON_CONFIG: Record<
  Exclude<TouchTypingLessonId, 'home-row-intro'>,
  {
    lengthType: '3' | '4' | '5' | '6';
    title: string;
    examples: string[];
    nextLesson?: TouchTypingLessonId;
  }
> = {
  'three-letter': {
    lengthType: '3',
    title: 'Lesson 1: Three-Letter Words',
    examples: ['cat', 'dog', 'sun', 'hat', 'pen', 'cup', 'map', 'bed', 'run', 'big'],
    nextLesson: 'four-letter',
  },
  'four-letter': {
    lengthType: '4',
    title: 'Lesson 2: Four-Letter Words',
    examples: ['home', 'book', 'tree', 'hand', 'milk', 'bird', 'fish', 'door', 'love', 'game'],
    nextLesson: 'five-letter',
  },
  'five-letter': {
    lengthType: '5',
    title: 'Lesson 3: Five-Letter Words',
    examples: ['apple', 'chair', 'water', 'house', 'bread', 'plant', 'table', 'smile', 'green', 'light'],
    nextLesson: 'six-letter',
  },
  'six-letter': {
    lengthType: '6',
    title: 'Lesson 4: Six-Letter Words',
    examples: ['garden', 'family', 'orange', 'window', 'flower', 'friend', 'people', 'simple', 'little', 'school'],
  },
};

const HOME_ROW_KEYS = [
  { char: 'A', finger: 'Left Pinky' },
  { char: 'S', finger: 'Left Ring Finger' },
  { char: 'D', finger: 'Left Middle Finger' },
  { char: 'F', finger: 'Left Index Finger (raised bump)' },
  { char: 'J', finger: 'Right Index Finger (raised bump)' },
  { char: 'K', finger: 'Right Middle Finger' },
  { char: 'L', finger: 'Right Ring Finger' },
  { char: ';', finger: 'Right Pinky' },
  { char: ' ', finger: 'Either Thumb (Spacebar)', label: 'Space' },
];

export const TouchTypingMode: React.FC<TouchTypingModeProps> = ({
  activeLessonId,
  onSelectLesson,
  onSaveAttempt,
  onSaveCharacterSprintRecord,
  onSaveFingerTrainingRecord,
  onReturnToDashboard,
  progress,
  prefs,
  onChangeTypingTextSize,
  focusMode,
  onToggleFocusMode,
}) => {
  const [activeTool, setActiveTool] = useState<TouchTypingToolId | null>(null);

  // Home row interactive practice state
  const [homeIdx, setHomeIdx] = useState(0);
  const [homePressedCodes, setHomePressedCodes] = useState<Set<string>>(new Set());
  const [homeFeedback, setHomeFeedback] = useState('');
  const [homeCompleted, setHomeCompleted] = useState(false);

  // Word round state
  const [phase, setPhase] = useState<'intro' | 'typing' | 'summary'>('intro');
  const [roundWords, setRoundWords] = useState<string[]>([]);
  const [lastResult, setLastResult] = useState<TypingSessionResult | null>(null);
  const [previousAttempt, setPreviousAttempt] = useState<TypingAttempt | null>(null);
  const [showKeyboardGuide, setShowKeyboardGuide] = useState(true);

  useEffect(() => {
    setPhase('intro');
    setLastResult(null);
    setHomeIdx(0);
    setHomeFeedback('');
    setHomeCompleted(false);
    if (activeLessonId !== 'home-row-intro') {
      const cfg = LESSON_CONFIG[activeLessonId];
      setRoundWords(generateWordRound(cfg.lengthType, 30));
    }
  }, [activeLessonId]);

  // Home row key listener
  useEffect(() => {
    if (activeTool !== null || activeLessonId !== 'home-row-intro') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      setHomePressedCodes((prev) => new Set(prev).add(e.code));

      if (homeCompleted) return;
      const target = HOME_ROW_KEYS[homeIdx];
      const expected = target.char.toLowerCase();
      if (e.key.toLowerCase() === expected) {
        playKeySound('correct', prefs);
        setHomeFeedback(`Good! ${target.label || target.char} uses your ${target.finger}.`);
        if (homeIdx + 1 >= HOME_ROW_KEYS.length) {
          playKeySound('complete', prefs);
          setHomeCompleted(true);
          onSaveAttempt('home-row-intro', {
            id: `${Date.now()}`,
            lessonId: 'home-row-intro',
            timestamp: Date.now(),
            wpm: 0,
            accuracy: 100,
            wordsCompleted: 9,
            correctWords: 9,
            mistypedWords: 0,
          });
        } else {
          setHomeIdx((i) => i + 1);
        }
      } else if (!['Shift', 'CapsLock', 'Tab'].includes(e.key)) {
        playKeySound('error', prefs);
        setHomeFeedback(
          `Look for the highlighted key (${target.label || target.char}) for your ${target.finger}.`
        );
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      setHomePressedCodes((prev) => {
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
  }, [activeTool, activeLessonId, homeIdx, homeCompleted, prefs, onSaveAttempt]);

  const startRound = () => {
    if (activeLessonId === 'home-row-intro') return;
    const cfg = LESSON_CONFIG[activeLessonId];
    setRoundWords(generateWordRound(cfg.lengthType, 30));
    setPhase('typing');
  };

  const handleSessionComplete = (result: TypingSessionResult) => {
    if (activeLessonId === 'home-row-intro') return;
    const prior = [...progress.attempts]
      .reverse()
      .find((a) => a.lessonId === activeLessonId);
    setPreviousAttempt(prior || null);
    setLastResult(result);
    setPhase('summary');
    onSaveAttempt(activeLessonId, {
      id: `${Date.now()}`,
      lessonId: activeLessonId,
      timestamp: Date.now(),
      wpm: result.wpm,
      accuracy: result.accuracy,
      wordsCompleted: result.wordsCompleted,
      correctWords: result.correctWords,
      mistypedWords: result.mistypedWords,
    });
  };

  return (
    <div className="space-y-8">
      {/* Lesson Bar (hidden in focus mode during active typing) */}
      {!focusMode && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-[var(--text-muted)]">
              Touch Typing Mode · Accuracy & Comfort First
            </span>
            <span className="text-xs text-[var(--text-secondary)] tabular-nums">
              {progress.completedTouchTypingLessons.length} of {TOUCH_TYPING_LESSON_ORDER.length} completed
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-2">
            {TOUCH_TYPING_LESSON_ORDER.map((item) => {
              const done = progress.completedTouchTypingLessons.includes(item.id);
              const active = activeTool === null && item.id === activeLessonId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTool(null);
                    onSelectLesson(item.id);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)]'
                      : done
                      ? 'border-[var(--correct)]/40 bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:border-[var(--accent)]'
                      : 'border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span>{item.title}</span>
                  {done && !active && <Check className="w-3.5 h-3.5 text-[var(--correct)]" />}
                </button>
              );
            })}

            <span className="h-5 w-px bg-[var(--border)] mx-1 shrink-0" aria-hidden="true" />

            {(
              [
                { id: 'character-sprint', label: 'Character Sprint' },
                { id: 'finger-training', label: 'Finger & Hand Training' },
              ] as { id: TouchTypingToolId; label: string }[]
            ).map((tool) => {
              const active = activeTool === tool.id;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => setActiveTool(tool.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)]'
                      : 'border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--text-secondary)]'
                  }`}
                >
                  <span>{tool.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Training Tools */}
      {activeTool === 'character-sprint' && (
        <CharacterSprint
          prefs={prefs}
          history={progress.characterSprintHistory || []}
          focusMode={focusMode}
          onToggleFocusMode={onToggleFocusMode}
          onSaveRecord={onSaveCharacterSprintRecord}
        />
      )}

      {activeTool === 'finger-training' && (
        <FingerHandTraining
          prefs={prefs}
          history={progress.fingerTrainingHistory || []}
          focusMode={focusMode}
          onToggleFocusMode={onToggleFocusMode}
          onSaveRecord={onSaveFingerTrainingRecord}
        />
      )}

      {/* Home Row Finger Placement Lesson */}
      {activeTool === null && activeLessonId === 'home-row-intro' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
                Finger Placement & The Home Row
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Learn where your fingers rest so you can type smoothly without looking down.
              </p>
            </div>
            <SpeakButton
              text="Place your left fingers on A, S, D, and F, and your right fingers on J, K, L, and semicolon. Feel for the small raised bumps on F and J with your index fingers."
              autoSpeak={prefs.spokenByDefault}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-5 space-y-2.5">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">Left Hand</h3>
              <ul className="space-y-1 text-sm text-[var(--text-secondary)] font-mono-typing">
                <li>Pinky finger → <strong className="text-[var(--text-primary)]">A</strong></li>
                <li>Ring finger → <strong className="text-[var(--text-primary)]">S</strong></li>
                <li>Middle finger → <strong className="text-[var(--text-primary)]">D</strong></li>
                <li>Index finger → <strong className="text-[var(--accent)]">F</strong> (has a raised bump)</li>
              </ul>
            </div>

            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-5 space-y-2.5">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">Right Hand & Thumbs</h3>
              <ul className="space-y-1 text-sm text-[var(--text-secondary)] font-mono-typing">
                <li>Index finger → <strong className="text-[var(--accent)]">J</strong> (has a raised bump)</li>
                <li>Middle finger → <strong className="text-[var(--text-primary)]">K</strong></li>
                <li>Ring finger → <strong className="text-[var(--text-primary)]">L</strong></li>
                <li>Pinky finger → <strong className="text-[var(--text-primary)]">;</strong> (Semicolon)</li>
                <li>Thumbs → <strong className="text-[var(--text-primary)]">Spacebar</strong></li>
              </ul>
            </div>
          </div>

          {/* Interactive Home Row Placement Check */}
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 space-y-4">
            {!homeCompleted ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[var(--text-muted)] tabular-nums">
                    Home Row Check · Key {homeIdx + 1} of {HOME_ROW_KEYS.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setHomeIdx(0);
                      setHomeFeedback('');
                    }}
                    className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restart</span>
                  </button>
                </div>
                <p className="text-base sm:text-lg font-medium text-[var(--text-primary)]">
                  Press <span className="font-mono-typing text-[var(--accent)]">{HOME_ROW_KEYS[homeIdx].label || HOME_ROW_KEYS[homeIdx].char}</span> using your{' '}
                  <span className="text-[var(--accent)]">{HOME_ROW_KEYS[homeIdx].finger}</span>.
                </p>
                {homeFeedback && <p className="text-sm text-[var(--text-secondary)]">{homeFeedback}</p>}
              </>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-[var(--correct)]">
                    Home Row Placement Complete!
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] mt-1">
                    Your fingers know their resting spots. You are ready for Lesson 1: Three-Letter Words.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectLesson('three-letter')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer"
                >
                  <span>Start Lesson 1: Three-Letter Words</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <InteractiveKeyboard
            os={prefs.os}
            pressedCodes={homePressedCodes}
            highlightedCodes={
              homeCompleted
                ? ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Space']
                : [charToKeyCode(HOME_ROW_KEYS[homeIdx].char) || 'Space']
            }
            showFingerColors={true}
            showFunctionRow={false}
          />
        </div>
      )}

      {/* Word Lessons 1 to 4 */}
      {activeTool === null && activeLessonId !== 'home-row-intro' && (
        <>
          {phase === 'intro' && (
            <div className="max-w-2xl space-y-6 py-4">
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
                  {LESSON_CONFIG[activeLessonId].title}
                </h2>
                <p className="text-base text-[var(--text-secondary)] leading-relaxed">
                  You will practice typing 30 everyday words one at a time. Rest your fingers lightly on the home row, take your time, and focus on accuracy rather than speed.
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-xs text-[var(--text-muted)]">Example words in this lesson</div>
                <div className="flex flex-wrap gap-2.5 font-mono-typing text-base text-[var(--text-primary)]">
                  {LESSON_CONFIG[activeLessonId].examples.map((w) => (
                    <span
                      key={w}
                      className="px-3 py-1.5 rounded border border-[var(--border)] bg-[var(--bg-secondary)]"
                    >
                      {w}
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={startRound}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer hover:opacity-90"
              >
                <span>Begin 30-Word Practice</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {phase === 'typing' && (
            <TypingExercise
              mode="word-by-word"
              words={roundWords}
              prefs={prefs}
              onChangeTypingTextSize={onChangeTypingTextSize}
              focusMode={focusMode}
              onToggleFocusMode={onToggleFocusMode}
              showKeyboardGuide={showKeyboardGuide}
              onToggleKeyboardGuide={() => setShowKeyboardGuide((v) => !v)}
              onComplete={handleSessionComplete}
              onRestartRequested={startRound}
            />
          )}

          {phase === 'summary' && lastResult && (
            <div className="max-w-2xl space-y-8 py-4">
              <div className="space-y-2">
                <div className="text-xs font-medium text-[var(--correct)]">Session Complete</div>
                <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
                  {lastResult.accuracy >= 90
                    ? 'Steady and accurate work!'
                    : 'Nice practice! Every session builds muscle memory.'}
                </h2>
                <p className="text-sm text-[var(--text-secondary)]">
                  Confidence and comfort come first—speed grows naturally over time.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-b border-[var(--border)] py-5">
                <div>
                  <div className="text-xs text-[var(--text-muted)]">Words Completed</div>
                  <div className="text-2xl font-mono-typing font-semibold text-[var(--text-primary)] tabular-nums mt-1">
                    {lastResult.wordsCompleted}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[var(--text-muted)]">Accuracy</div>
                  <div className="text-2xl font-mono-typing font-semibold text-[var(--correct)] tabular-nums mt-1">
                    {lastResult.accuracy}%
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[var(--text-muted)]">Typing Speed</div>
                  <div className="text-2xl font-mono-typing font-semibold text-[var(--accent)] tabular-nums mt-1">
                    {lastResult.wpm} wpm
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[var(--text-muted)]">Clean / Mistyped</div>
                  <div className="text-2xl font-mono-typing font-semibold text-[var(--text-primary)] tabular-nums mt-1">
                    {lastResult.correctWords} / {lastResult.mistypedWords}
                  </div>
                </div>
              </div>

              {previousAttempt && (
                <div className="text-sm text-[var(--text-secondary)]">
                  Previous attempt on this lesson:{' '}
                  <span className="font-mono-typing text-[var(--text-primary)]">
                    {previousAttempt.accuracy}% accuracy · {previousAttempt.wpm} wpm
                  </span>
                </div>
              )}

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={startRound}
                  className="px-5 py-2.5 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
                >
                  Practice Again
                </button>

                {LESSON_CONFIG[activeLessonId].nextLesson && (
                  <button
                    type="button"
                    onClick={() => onSelectLesson(LESSON_CONFIG[activeLessonId].nextLesson!)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer"
                  >
                    <span>Continue to Next Lesson</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={onReturnToDashboard}
                  className="px-4 py-2.5 rounded-md text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Return to Dashboard
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
