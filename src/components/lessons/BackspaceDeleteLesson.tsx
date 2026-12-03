import React, { useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import { AccessibilityPreferences } from '../../types';
import { playKeySound } from '../../utils/sound';
import { InteractiveKeyboard } from '../InteractiveKeyboard';
import { SpeakButton } from '../SpeakButton';

interface BackspaceDeleteLessonProps {
  prefs: AccessibilityPreferences;
  isCompleted: boolean;
  onComplete: () => void;
  onNextLesson: () => void;
}

const INITIAL_SENTENCE = 'The sunny morningg brings warm light.';
const TARGET_SENTENCE = 'The sunny morning brings warm light.';

export const BackspaceDeleteLesson: React.FC<BackspaceDeleteLessonProps> = ({
  prefs,
  isCompleted,
  onComplete,
  onNextLesson,
}) => {
  const [text, setText] = useState(INITIAL_SENTENCE);
  const [cursorPos, setCursorPos] = useState(17); // right between the two g's in morningg
  const [triedBackspace, setTriedBackspace] = useState(false);
  const [triedForwardDelete, setTriedForwardDelete] = useState(false);
  const [lastAction, setLastAction] = useState('Place your cursor anywhere in the box and try Backspace or Delete.');
  const [done, setDone] = useState(false);

  // Second mini-sandbox for trying Delete on the right side
  const [deleteSandboxText, setDeleteSandboxText] = useState('Hello Xworld');
  const [deleteSandboxCursor, setDeleteSandboxCursor] = useState(6); // right before X

  const input1Ref = useRef<HTMLInputElement>(null);
  const input2Ref = useRef<HTMLInputElement>(null);

  const syncCursor1 = () => {
    if (input1Ref.current) {
      setCursorPos(input1Ref.current.selectionStart ?? text.length);
    }
  };

  const syncCursor2 = () => {
    if (input2Ref.current) {
      setDeleteSandboxCursor(input2Ref.current.selectionStart ?? deleteSandboxText.length);
    }
  };

  const handleKeyDown1 = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      setTriedBackspace(true);
      playKeySound('correct', prefs);
      setLastAction('Backspace removed the character to the LEFT of the cursor.');
    } else if (e.key === 'Delete') {
      setTriedForwardDelete(true);
      playKeySound('correct', prefs);
      setLastAction('Delete removed the character to the RIGHT of the cursor.');
    }
  };

  const handleChange1 = (val: string) => {
    setText(val);
    setTimeout(syncCursor1, 0);
    if (val === TARGET_SENTENCE) {
      playKeySound('correct', prefs);
    }
  };

  const handleKeyDown2 = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Delete') {
      setTriedForwardDelete(true);
      playKeySound('correct', prefs);
      setLastAction('Delete removed the character to the RIGHT of the cursor.');
    } else if (e.key === 'Backspace') {
      setTriedBackspace(true);
    }
  };

  const handleVirtualForwardDelete = () => {
    const pos = input2Ref.current?.selectionStart ?? deleteSandboxCursor;
    if (pos < deleteSandboxText.length) {
      const next = deleteSandboxText.slice(0, pos) + deleteSandboxText.slice(pos + 1);
      setDeleteSandboxText(next);
      setTriedForwardDelete(true);
      playKeySound('correct', prefs);
      setLastAction('Forward Delete removed the character to the RIGHT of the cursor.');
      setTimeout(() => {
        if (input2Ref.current) {
          input2Ref.current.focus();
          input2Ref.current.setSelectionRange(pos, pos);
          setDeleteSandboxCursor(pos);
        }
      }, 0);
    }
  };

  const resetAll = () => {
    setText(INITIAL_SENTENCE);
    setDeleteSandboxText('Hello Xworld');
    setTriedBackspace(false);
    setTriedForwardDelete(false);
    setDone(false);
    setLastAction('Place your cursor in each box and try Backspace and Delete.');
  };

  const leftChar = cursorPos > 0 ? text[cursorPos - 1] : '(start)';
  const rightChar = cursorPos < text.length ? text[cursorPos] : '(end)';
  const bothFixed = text === TARGET_SENTENCE && deleteSandboxText === 'Hello world';

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs text-[var(--text-muted)]">
            Lesson 5 of 9 · {isCompleted ? 'Completed' : 'Correcting Mistakes'}
          </div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            Backspace and Delete
          </h2>
        </div>
        <SpeakButton
          text="Backspace removes the character to the left of your blinking cursor. Delete removes the character to the right of your blinking cursor."
          autoSpeak={prefs.spokenByDefault}
        />
      </div>

      {/* Visual Explanation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-5 space-y-2.5">
          <div className="font-mono-typing text-sm text-[var(--accent)]">
            ← {prefs.os === 'mac' ? 'Delete (Backspace)' : 'Backspace'}
          </div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            Removes to the LEFT of the cursor
          </h3>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Use this when you make a typo while typing forward. It erases the letter just behind your cursor.
          </p>
        </div>

        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-5 space-y-2.5">
          <div className="font-mono-typing text-sm text-[var(--accent)]">
            {prefs.os === 'mac' ? 'Fn + Delete (Forward Delete)' : 'Delete'} →
          </div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            Removes to the RIGHT of the cursor
          </h3>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Use this when your cursor is sitting in front of an extra letter you want to remove.
            {prefs.os === 'mac' && ' On Mac laptops without a Forward Delete key, hold Fn and press Delete.'}
          </p>
        </div>
      </div>

      {/* Interactive Practice 1: Backspace */}
      <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            Part 1: Fix the extra "g" in "morningg" using Backspace
          </h3>
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
        <p className="text-sm text-[var(--text-secondary)]">
          Click right after the second <strong className="font-mono-typing text-[var(--text-primary)]">g</strong> in <span className="font-mono-typing text-[var(--text-primary)]">morningg</span> and press{' '}
          <strong className="text-[var(--accent)]">{prefs.os === 'mac' ? 'Delete' : 'Backspace'}</strong>.
        </p>

        <input
          ref={input1Ref}
          type="text"
          value={text}
          onKeyDown={handleKeyDown1}
          onClick={syncCursor1}
          onKeyUp={syncCursor1}
          onChange={(e) => handleChange1(e.target.value)}
          aria-label="Sentence with extra letter g to fix using Backspace"
          className="w-full px-4 py-3 rounded-md border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)] font-mono-typing text-lg"
        />

        {/* Visual Cursor Inspector */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border)] rounded-md px-4 py-2.5">
          <span>
            To the LEFT of cursor: <strong className="font-mono-typing text-[var(--text-primary)]">"{leftChar}"</strong>
          </span>
          <span>·</span>
          <span>
            To the RIGHT of cursor: <strong className="font-mono-typing text-[var(--text-primary)]">"{rightChar}"</strong>
          </span>
          {text === TARGET_SENTENCE && (
            <span className="text-[var(--correct)] font-medium ml-auto">✓ Sentence fixed</span>
          )}
        </div>
      </div>

      {/* Interactive Practice 2: Forward Delete */}
      <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 space-y-4">
        <h3 className="text-base font-semibold text-[var(--text-primary)]">
          Part 2: Remove the "X" in front of "world" using Delete
        </h3>
        <p className="text-sm text-[var(--text-secondary)]">
          Click just BEFORE the letter <strong className="font-mono-typing text-[var(--text-primary)]">X</strong> in{' '}
          <span className="font-mono-typing text-[var(--text-primary)]">Hello Xworld</span>, then press{' '}
          <strong className="text-[var(--accent)]">{prefs.os === 'mac' ? 'Fn + Delete' : 'Delete'}</strong>{' '}
          to remove the character to the right.
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            ref={input2Ref}
            type="text"
            value={deleteSandboxText}
            onKeyDown={handleKeyDown2}
            onClick={syncCursor2}
            onKeyUp={syncCursor2}
            onChange={(e) => {
              setDeleteSandboxText(e.target.value);
              setTimeout(syncCursor2, 0);
            }}
            aria-label="Sentence with X to remove using Forward Delete"
            className="flex-1 px-4 py-3 rounded-md border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)] font-mono-typing text-lg"
          />
          {prefs.os === 'mac' && (
            <button
              type="button"
              onClick={handleVirtualForwardDelete}
              className="px-4 py-2 rounded-md border border-[var(--border)] bg-[var(--bg-card)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer whitespace-nowrap"
            >
              Simulate Forward Delete
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-secondary)]">
          <span>{lastAction}</span>
          {deleteSandboxText === 'Hello world' && (
            <span className="text-[var(--correct)] font-medium">✓ "X" removed cleanly</span>
          )}
        </div>
      </div>

      <InteractiveKeyboard
        os={prefs.os}
        highlightedCodes={['Backspace', 'Delete']}
        showFunctionRow={true}
      />

      {!done ? (
        <div className="flex items-center justify-between">
          <span className="text-xs text-[var(--text-muted)]">
            {triedBackspace && triedForwardDelete
              ? 'You have tested both keys!'
              : 'Fix both examples above or test both keys to complete.'}
          </span>
          <button
            type="button"
            disabled={!bothFixed && !(triedBackspace && triedForwardDelete)}
            onClick={() => {
              playKeySound('complete', prefs);
              onComplete();
              setDone(true);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span>Complete Lesson</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="rounded-lg border border-[var(--correct)]/50 bg-[var(--bg-secondary)] p-6 space-y-4">
          <div className="flex items-center gap-2 text-[var(--correct)]">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            <span className="font-semibold text-[var(--text-primary)]">Lesson 5 Complete</span>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">
            You now know the difference between erasing to the left (Backspace) and erasing to the right (Delete).
          </p>
          <button
            type="button"
            onClick={onNextLesson}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer"
          >
            <span>Next Lesson: Arrow Keys</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
};
