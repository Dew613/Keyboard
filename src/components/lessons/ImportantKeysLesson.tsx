import React, { useRef, useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { AccessibilityPreferences } from '../../types';
import { playKeySound } from '../../utils/sound';
import { InteractiveKeyboard } from '../InteractiveKeyboard';
import { SpeakButton } from '../SpeakButton';

interface ImportantKeysLessonProps {
  prefs: AccessibilityPreferences;
  isCompleted: boolean;
  onComplete: () => void;
  onNextLesson: () => void;
}

export const ImportantKeysLesson: React.FC<ImportantKeysLessonProps> = ({
  prefs,
  isCompleted,
  onComplete,
  onNextLesson,
}) => {
  const [testedKeys, setTestedKeys] = useState<Set<string>>(new Set());
  const [editorText, setEditorText] = useState('First line of text.\nSecond line of text.');
  const [escapePopupOpen, setEscapePopupOpen] = useState(false);
  const [scrollMessage, setScrollMessage] = useState('');
  const [done, setDone] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);

  const markTested = (name: string) => {
    setTestedKeys((prev) => new Set(prev).add(name));
    playKeySound('correct', prefs);
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter') markTested('Enter');
    else if (e.key === ' ') markTested('Space');
    else if (e.key === 'Home') markTested('Home');
    else if (e.key === 'End') markTested('End');
  };

  const handleScrollKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'PageDown') {
      markTested('PageDown');
      setScrollMessage('Page Down scrolled down through the passage.');
    } else if (e.key === 'PageUp') {
      markTested('PageUp');
      setScrollMessage('Page Up scrolled back up through the passage.');
    }
  };

  const handleEscapeKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      markTested('Escape');
      setEscapePopupOpen(false);
    }
  };

  const keyGuides = [
    {
      id: 'Enter',
      name: prefs.os === 'mac' ? 'Return / Enter' : 'Enter',
      desc: 'Starts a new line when typing, or activates a selected button/link.',
    },
    {
      id: 'Space',
      name: 'Spacebar',
      desc: 'The long bar at the bottom. Adds a blank space between words or scrolls down a webpage.',
    },
    {
      id: 'Escape',
      name: 'Escape (Esc)',
      desc: 'Top-left corner. Cancels an action or closes a pop-up window or menu.',
    },
    {
      id: 'Home',
      name: prefs.os === 'mac' ? 'Home (or Fn + ←)' : 'Home',
      desc: 'Jumps your cursor straight to the beginning of the current line.',
    },
    {
      id: 'End',
      name: prefs.os === 'mac' ? 'End (or Fn + →)' : 'End',
      desc: 'Jumps your cursor straight to the end of the current line.',
    },
    {
      id: 'PageUp',
      name: prefs.os === 'mac' ? 'Page Up (or Fn + ↑)' : 'Page Up',
      desc: 'Scrolls up one screen height on long pages or documents.',
    },
    {
      id: 'PageDown',
      name: prefs.os === 'mac' ? 'Page Down (or Fn + ↓)' : 'Page Down',
      desc: 'Scrolls down one screen height on long pages or documents.',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs text-[var(--text-muted)]">
            Lesson 8 of 9 · {isCompleted ? 'Completed' : 'Navigation & Formatting Keys'}
          </div>
          <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            Enter, Spacebar, and Other Important Keys
          </h2>
        </div>
        <SpeakButton
          text="Enter starts a new line. Spacebar adds a space between words. Escape closes pop-ups. Home and End jump to the start or end of a line, and Page Up and Page Down scroll longer pages."
          autoSpeak={prefs.spokenByDefault}
        />
      </div>

      {/* Key Glossary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {keyGuides.map((k) => {
          const tested = testedKeys.has(k.id);
          return (
            <div
              key={k.id}
              className={`p-4 rounded-lg border space-y-1.5 ${
                tested
                  ? 'border-[var(--correct)]/60 bg-[var(--correct)]/10'
                  : 'border-[var(--border)] bg-[var(--bg-secondary)]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-typing text-sm font-semibold text-[var(--accent)]">
                  {k.name}
                </span>
                {tested && <span className="text-xs text-[var(--correct)]">Tried ✓</span>}
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{k.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Practice 1: Enter, Spacebar, Home, End */}
      <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-6 space-y-4">
        <h3 className="text-base font-semibold text-[var(--text-primary)]">
          Exercise 1: Try Enter, Spacebar, Home, and End
        </h3>
        <p className="text-sm text-[var(--text-secondary)]">
          Click inside the box below. Press <strong className="text-[var(--text-primary)]">Enter</strong> to add a new line,{' '}
          <strong className="text-[var(--text-primary)]">Spacebar</strong> to add spaces, and{' '}
          <strong className="text-[var(--text-primary)]">{prefs.os === 'mac' ? 'Home / End (Fn + ← / →)' : 'Home / End'}</strong> to jump across a line.
        </p>
        <textarea
          rows={4}
          value={editorText}
          onKeyDown={handleEditorKeyDown}
          onChange={(e) => setEditorText(e.target.value)}
          aria-label="Practice box for Enter, Spacebar, Home, and End"
          className="w-full p-4 rounded-md border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)] font-mono-typing text-base resize-none focus:border-[var(--accent)]"
        />
      </div>

      {/* Practice 2: Escape & Page Up / Page Down */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-5 space-y-4">
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            Exercise 2: Close a Box with Escape (Esc)
          </h3>
          <p className="text-sm text-[var(--text-secondary)]">
            Open the practice pop-up below, then press the <strong className="text-[var(--accent)]">Esc</strong> key at the top-left of your keyboard to close it.
          </p>
          <button
            type="button"
            onClick={() => setEscapePopupOpen(true)}
            className="px-4 py-2 rounded-md border border-[var(--border)] bg-[var(--bg-card)] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
          >
            Open Practice Pop-up
          </button>

          {escapePopupOpen && (
            <div
              role="dialog"
              tabIndex={0}
              autoFocus
              onKeyDown={handleEscapeKeyDown}
              className="p-4 rounded-md border border-[var(--accent)] bg-[var(--bg-card)] space-y-2"
            >
              <div className="text-sm font-semibold text-[var(--text-primary)]">
                Press the Escape (Esc) key now to close me!
              </div>
              <button
                type="button"
                onClick={() => {
                  markTested('Escape');
                  setEscapePopupOpen(false);
                }}
                className="text-xs text-[var(--text-secondary)] underline cursor-pointer"
              >
                Or click here to close
              </button>
            </div>
          )}
        </div>

        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-5 space-y-3">
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            Exercise 3: Scroll with Page Up & Page Down
          </h3>
          <p className="text-sm text-[var(--text-secondary)]">
            Click inside the reading box below, then press <strong className="text-[var(--accent)]">Page Down</strong> and <strong className="text-[var(--accent)]">Page Up</strong>.
          </p>
          <div
            ref={scrollRef}
            tabIndex={0}
            onKeyDown={handleScrollKeyDown}
            className="h-32 overflow-y-auto p-3.5 rounded-md border border-[var(--border)] bg-[var(--bg-card)] text-xs text-[var(--text-secondary)] space-y-3 focus:border-[var(--accent)]"
          >
            <p>Paragraph 1: Scrolling helps you read long letters, recipes, and articles comfortably.</p>
            <p>Paragraph 2: Instead of dragging a small scrollbar on the side, Page Down jumps down smoothly.</p>
            <p>Paragraph 3: Page Up jumps back toward the top of the page.</p>
            <p>Paragraph 4: On compact laptops without dedicated Page keys, hold Fn and press Up or Down arrow.</p>
            <p>Paragraph 5: You have reached the bottom of this practice passage!</p>
          </div>
          {scrollMessage && <div className="text-xs text-[var(--correct)]">{scrollMessage}</div>}
        </div>
      </div>

      <InteractiveKeyboard
        os={prefs.os}
        highlightedCodes={['Escape', 'Enter', 'Space']}
        showFunctionRow={true}
      />

      {!done ? (
        <div className="flex items-center justify-between">
          <span className="text-xs text-[var(--text-muted)] tabular-nums">
            Tried {testedKeys.size} of 7 keys (try at least Enter, Space, and Escape)
          </span>
          <button
            type="button"
            disabled={!testedKeys.has('Enter') || !testedKeys.has('Space')}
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
            <span className="font-semibold text-[var(--text-primary)]">Lesson 8 Complete</span>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">
            Great progress! In the final lesson of this section, you will learn time-saving shortcuts like Copy, Paste, Undo, and Save.
          </p>
          <button
            type="button"
            onClick={onNextLesson}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold text-sm cursor-pointer"
          >
            <span>Next Lesson: Ctrl and Command Shortcuts</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
};
