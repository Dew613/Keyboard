import React, { useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import { AccessibilityPreferences } from '../../types';
import { playKeySound } from '../../utils/sound';
import { InteractiveKeyboard } from '../InteractiveKeyboard';
import { SpeakButton } from '../SpeakButton';

interface ShortcutsLessonProps {
  prefs: AccessibilityPreferences;
  isCompleted: boolean;
  onComplete: () => void;
  onFinishCourse: () => void;
}

export const ShortcutsLesson: React.FC<ShortcutsLessonProps> = ({
  prefs,
  isCompleted,
  onComplete,
  onFinishCourse,
}) => {
  const modLabel = prefs.os === 'mac' ? '⌘ Command' : 'Ctrl';
  const [practiceText, setPracticeText] = useState(
    'Hello Margaret! Try selecting this sentence, copying it, and pasting it below.\n\n'
  );
  const [triedShortcuts, setTriedShortcuts] = useState<Set<string>>(new Set());
  const [statusMessage, setStatusMessage] = useState(
    `Click inside the practice box and hold ${modLabel} while tapping C, V, X, Z, A, or S.`
  );
  const [done, setDone] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const shortcuts = [
    { id: 'select-all', key: 'A', action: 'Select All', desc: 'Highlights all text in the box at once.' },
    { id: 'copy', key: 'C', action: 'Copy', desc: 'Copies the highlighted text without removing it.' },
    { id: 'paste', key: 'V', action: 'Paste', desc: 'Places your copied text wherever the cursor sits.' },
    { id: 'cut', key: 'X', action: 'Cut', desc: 'Removes highlighted text so you can paste it elsewhere.' },
    { id: 'undo', key: 'Z', action: 'Undo', desc: 'Takes back your last change if you made a mistake.' },
    { id: 'save', key: 'S', action: 'Save', desc: 'Saves your document (simulated safely here).' },
  ];

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const modPressed = prefs.os === 'mac' ? e.metaKey : e.ctrlKey;
    if (!modPressed) return;

    const k = e.key.toLowerCase();
    if (k === 's') {
      e.preventDefault(); // Prevent browser Save Page dialog
      setTriedShortcuts((p) => new Set(p).add('save'));
      playKeySound('correct', prefs);
      setStatusMessage(`Great! ${modLabel} + S triggered Save safely inside this practice area.`);
    } else if (k === 'a') {
      setTriedShortcuts((p) => new Set(p).add('select-all'));
      playKeySound('correct', prefs);
      setStatusMessage(`${modLabel} + A selected all the text.`);
    } else if (k === 'c') {
      setTriedShortcuts((p) => new Set(p).add('copy'));
      playKeySound('correct', prefs);
      setStatusMessage(`${modLabel} + C copied the highlighted text. Now move to a blank line and press ${modLabel} + V.`);
    } else if (k === 'v') {
      setTriedShortcuts((p) => new Set(p).add('paste'));
      playKeySound('correct', prefs);
      setStatusMessage(`${modLabel} + V pasted your copied text!`);
    } else if (k === 'x') {
      setTriedShortcuts((p) => new Set(p).add('cut'));
      playKeySound('correct', prefs);
      setStatusMessage(`${modLabel} + X cut the highlighted text.`);
    } else if (k === 'z') {
      setTriedShortcuts((p) => new Set(p).add('undo'));
      playKeySound('correct', prefs);
      setStatusMessage(`${modLabel} + Z undid your last change.`);
    }
  };

  const resetSandbox = () => {
    setPracticeText('Hello Margaret! Try selecting this sentence, copying it, and pasting it below.\n\n');
    setTriedShortcuts(new Set());
    setStatusMessage(`Click inside the practice box and hold ${modLabel} while tapping C, V, X, Z, A, or S.`);
    textareaRef.current?.focus();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs text-[var(--text-muted)]">
            Lesson 9 of 9 · {prefs.os === 'mac' ? 'Mac Layout' : 'Windows Layout'} ·{' '}
            {isCompleted ? 'Completed' : 'Everyday Shortcuts'}
          </div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            {prefs.os === 'mac' ? 'Command' : 'Ctrl'} Keyboard Shortcuts
          </h2>
        </div>
        <SpeakButton
          text={`To use a shortcut, hold down the ${modLabel} key, tap the letter once, and then release both keys.`}
          autoSpeak={prefs.spokenByDefault}
        />
      </div>

      {/* Tap vs Hold Explanation */}
      <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 space-y-4">
        <h3 className="text-lg font-semibold text-[var(--text-primary)]">
          Tapping a Key vs. Holding a Modifier Key
        </h3>
        <p className="text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
          Just like holding Shift to make a capital letter, shortcuts use a two-step motion:
          <strong className="text-[var(--text-primary)]"> hold down {modLabel}</strong>, <strong className="text-[var(--text-primary)]">tap the letter once</strong>, and then release both keys.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
          {shortcuts.map((s) => {
            const tried = triedShortcuts.has(s.id);
            return (
              <div
                key={s.id}
                className={`p-3.5 rounded-md border space-y-1 ${
                  tried
                    ? 'border-[var(--correct)]/60 bg-[var(--correct)]/10'
                    : 'border-[var(--border)] bg-[var(--bg-card)]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-typing text-sm font-semibold text-[var(--accent)]">
                    {modLabel} + {s.key}
                  </span>
                  {tried && <span className="text-xs text-[var(--correct)]">Tried ✓</span>}
                </div>
                <div className="text-sm font-medium text-[var(--text-primary)]">{s.action}</div>
                <div className="text-xs text-[var(--text-secondary)]">{s.desc}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Practice Area */}
      <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            Interactive Shortcut Practice Box
          </h3>
          <button
            type="button"
            onClick={resetSandbox}
            className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Text</span>
          </button>
        </div>

        <p className="text-sm text-[var(--text-secondary)]">
          Try this sequence: press <span className="font-mono-typing text-[var(--text-primary)]">{modLabel} + A</span> to select everything,{' '}
          <span className="font-mono-typing text-[var(--text-primary)]">{modLabel} + C</span> to copy, click at the bottom, and press{' '}
          <span className="font-mono-typing text-[var(--text-primary)]">{modLabel} + V</span> to paste!
        </p>

        <textarea
          ref={textareaRef}
          rows={5}
          value={practiceText}
          onKeyDown={handleKeyDown}
          onChange={(e) => setPracticeText(e.target.value)}
          aria-label="Practice shortcuts like Select All, Copy, Paste, Cut, Undo, and Save"
          className="w-full p-4 rounded-md border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)] font-mono-typing text-base resize-none focus:border-[var(--accent)]"
        />

        <div role="status" className="text-sm text-[var(--accent)]">
          {statusMessage}
        </div>
      </div>

      <InteractiveKeyboard
        os={prefs.os}
        highlightedCodes={
          prefs.os === 'mac'
            ? ['AltLeft', 'KeyA', 'KeyC', 'KeyV', 'KeyX', 'KeyZ', 'KeyS']
            : ['ControlLeft', 'KeyA', 'KeyC', 'KeyV', 'KeyX', 'KeyZ', 'KeyS']
        }
        showFunctionRow={false}
      />

      {!done ? (
        <div className="flex items-center justify-between">
          <span className="text-xs text-[var(--text-muted)] tabular-nums">
            Tried {triedShortcuts.size} of 6 shortcuts (try at least 2 to finish)
          </span>
          <button
            type="button"
            disabled={triedShortcuts.size < 2}
            onClick={() => {
              playKeySound('complete', prefs);
              onComplete();
              setDone(true);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span>Complete Lesson 9</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="rounded-lg border border-[var(--correct)]/50 bg-[var(--bg-secondary)] p-6 space-y-5">
          <div className="flex items-center gap-3 text-[var(--correct)]">
            <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            <h3 className="text-xl font-semibold text-[var(--text-primary)]">
              You Finished All Keyboard Familiarity Lessons!
            </h3>
          </div>
          <p className="text-base text-[var(--text-secondary)] max-w-2xl">
            Congratulations! You now know how to find keys, capitalize letters with Shift, use symbols, fix mistakes, move with arrows, navigate online forms with Tab, and use everyday shortcuts.
          </p>
          <button
            type="button"
            onClick={onFinishCourse}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer"
          >
            <span>Start Touch Typing Course</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
};
