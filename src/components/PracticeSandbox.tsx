import React, { useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { AccessibilityPreferences } from '../types';

interface PracticeSandboxProps {
  prefs: AccessibilityPreferences;
}

export const PracticeSandbox: React.FC<PracticeSandboxProps> = ({ prefs }) => {
  const [text, setText] = useState('');
  const [sampleChecked, setSampleChecked] = useState(false);
  const [sampleChoice, setSampleChoice] = useState('coffee');
  const [lastAction, setLastAction] = useState(
    'This is a completely safe practice space. You cannot break anything here—type anything you like.'
  );

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const modLabel = prefs.os === 'mac' ? '⌘ Command' : 'Ctrl';

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const mod = prefs.os === 'mac' ? e.metaKey : e.ctrlKey;
    const k = e.key.toLowerCase();

    if (mod && k === 'c') {
      setLastAction(`${modLabel} + C: Copied any highlighted text onto your clipboard.`);
    } else if (mod && k === 'v') {
      setLastAction(`${modLabel} + V: Pasted text from your clipboard.`);
    } else if (mod && k === 'x') {
      setLastAction(`${modLabel} + X: Cut the highlighted text so you can move it.`);
    } else if (mod && k === 'z') {
      setLastAction(`${modLabel} + Z: Undid your previous change.`);
    } else if (mod && k === 'a') {
      setLastAction(`${modLabel} + A: Selected all text in the box.`);
    } else if (e.key === 'Backspace') {
      setLastAction('Backspace: Erased the character to the left of your cursor.');
    } else if (e.key === 'Delete') {
      setLastAction('Delete: Erased the character to the right of your cursor.');
    } else if (e.key === 'Enter') {
      setLastAction('Enter: Started a brand new line.');
    } else if (e.key === ' ') {
      setLastAction('Spacebar: Added a blank space between words.');
    } else if (e.key === 'Shift') {
      setLastAction('Shift: Holding Shift lets you type capital letters or top symbols.');
    } else if (e.key.startsWith('Arrow')) {
      setLastAction(`${e.key.replace('Arrow', '')} Arrow: Moved your cursor without erasing any text.`);
    } else if (e.key === 'Tab') {
      setLastAction('Tab: Moved focus to the next control below.');
    } else if (e.key.length === 1) {
      setLastAction(`Typed "${e.key}".`);
    }
  };

  const handleReset = () => {
    setText('');
    setSampleChecked(false);
    setSampleChoice('coffee');
    setLastAction('Sandbox cleared. Ready whenever you are.');
    textareaRef.current?.focus();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            Practice Sandbox
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            A quiet, safe blank area to test typing, Backspace, Delete, arrows, Shift, shortcuts, and Tab navigation without any scoring.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Reset Sandbox</span>
        </button>
      </div>

      <div className="space-y-3">
        <label htmlFor="practice-sandbox-area" className="block text-xs text-[var(--text-muted)]">
          Free Typing Area (click here and try any key)
        </label>
        <textarea
          id="practice-sandbox-area"
          ref={textareaRef}
          rows={9}
          value={text}
          onKeyDown={handleKeyDown}
          onChange={(e) => setText(e.target.value)}
          placeholder="Start typing here... Try capital letters with Shift, new lines with Enter, arrows to move around, or Ctrl/Command shortcuts."
          className="w-full p-5 rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-primary)] font-mono-typing text-base sm:text-lg leading-relaxed focus:border-[var(--accent)]"
        />

        <div
          role="status"
          aria-live="polite"
          className="p-3.5 rounded-md border border-[var(--border)] bg-[var(--bg-card)] text-sm text-[var(--accent)]"
        >
          {lastAction}
        </div>
      </div>

      {/* Sample Tab-Navigable Controls */}
      <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-5 space-y-4">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Practice Tabbing Between Controls
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Press <strong className="text-[var(--accent)]">Tab</strong> from the text area above to jump through this checkbox, dropdown menu, and button.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <label className="inline-flex items-center gap-2 text-sm text-[var(--text-primary)] cursor-pointer">
            <input
              type="checkbox"
              checked={sampleChecked}
              onChange={(e) => {
                setSampleChecked(e.target.checked);
                setLastAction(`Checkbox ${e.target.checked ? 'checked' : 'unchecked'} (press Spacebar when focused to toggle).`);
              }}
              className="w-4 h-4 accent-[var(--accent-bg)]"
            />
            <span>Sample Checkbox (Spacebar toggles)</span>
          </label>

          <div className="flex items-center gap-2">
            <label htmlFor="sandbox-select" className="text-xs text-[var(--text-secondary)]">
              Sample Menu:
            </label>
            <select
              id="sandbox-select"
              value={sampleChoice}
              onChange={(e) => {
                setSampleChoice(e.target.value);
                setLastAction(`Selected "${e.target.value}" from the dropdown menu.`);
              }}
              className="px-3 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-card)] text-sm text-[var(--text-primary)]"
            >
              <option value="coffee">Morning Coffee</option>
              <option value="tea">Herbal Tea</option>
              <option value="water">Cold Water</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-card)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
          >
            Clear All Text
          </button>
        </div>
      </div>

      {/* Plain English Quick Guide */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs text-[var(--text-secondary)]">
        <div className="p-3 rounded border border-[var(--border)] bg-[var(--bg-secondary)]">
          <strong className="text-[var(--text-primary)]">Shift + Letter:</strong> Types a single capital letter.
        </div>
        <div className="p-3 rounded border border-[var(--border)] bg-[var(--bg-secondary)]">
          <strong className="text-[var(--text-primary)]">Backspace / Delete:</strong> Erases left or right of cursor.
        </div>
        <div className="p-3 rounded border border-[var(--border)] bg-[var(--bg-secondary)]">
          <strong className="text-[var(--text-primary)]">Arrow Keys:</strong> Moves cursor without erasing.
        </div>
        <div className="p-3 rounded border border-[var(--border)] bg-[var(--bg-secondary)]">
          <strong className="text-[var(--text-primary)]">{modLabel} + C / V:</strong> Copy and paste highlighted text.
        </div>
        <div className="p-3 rounded border border-[var(--border)] bg-[var(--bg-secondary)]">
          <strong className="text-[var(--text-primary)]">{modLabel} + Z:</strong> Undoes your last mistake.
        </div>
        <div className="p-3 rounded border border-[var(--border)] bg-[var(--bg-secondary)]">
          <strong className="text-[var(--text-primary)]">Tab / Shift + Tab:</strong> Moves between boxes and buttons.
        </div>
      </div>
    </div>
  );
};
