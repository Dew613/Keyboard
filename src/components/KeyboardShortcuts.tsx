import React, { useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { AccessibilityPreferences, OperatingSystem } from '../types';
import { playKeySound } from '../utils/sound';

interface KeyboardShortcutsProps {
  prefs: AccessibilityPreferences;
  onChangeOs: (os: OperatingSystem) => void;
}

interface ShortcutItem {
  id: string;
  name: string;
  winKeys: string[];
  macKeys: string[];
  description: string;
  tryType?: 'text' | 'browser-sim';
  tryHint?: string;
}

const CATEGORIES: { title: string; items: ShortcutItem[] }[] = [
  {
    title: 'Everyday Shortcuts',
    items: [
      {
        id: 'copy',
        name: 'Copy',
        winKeys: ['Ctrl', 'C'],
        macKeys: ['⌘ Cmd', 'C'],
        description: 'Copies selected text or an item without removing the original.',
        tryType: 'text',
        tryHint: 'Highlight a word in the box below, then press Copy.',
      },
      {
        id: 'paste',
        name: 'Paste',
        winKeys: ['Ctrl', 'V'],
        macKeys: ['⌘ Cmd', 'V'],
        description: 'Places whatever you last copied at your cursor position.',
        tryType: 'text',
        tryHint: 'After copying a word, click on a new line and press Paste.',
      },
      {
        id: 'cut',
        name: 'Cut',
        winKeys: ['Ctrl', 'X'],
        macKeys: ['⌘ Cmd', 'X'],
        description: 'Removes the selected text so you can move and paste it elsewhere.',
        tryType: 'text',
        tryHint: 'Highlight a word and press Cut to remove it onto your clipboard.',
      },
      {
        id: 'undo',
        name: 'Undo',
        winKeys: ['Ctrl', 'Z'],
        macKeys: ['⌘ Cmd', 'Z'],
        description: 'Takes back your most recent typing or editing mistake.',
        tryType: 'text',
        tryHint: 'Type or delete something in the box, then press Undo.',
      },
      {
        id: 'redo',
        name: 'Redo',
        winKeys: ['Ctrl', 'Y'],
        macKeys: ['⌘ Cmd', 'Shift', 'Z'],
        description: 'Brings back a change that you just undid.',
        tryType: 'text',
        tryHint: 'After pressing Undo, press Redo to restore the change.',
      },
      {
        id: 'select-all',
        name: 'Select All',
        winKeys: ['Ctrl', 'A'],
        macKeys: ['⌘ Cmd', 'A'],
        description: 'Highlights all text inside the active box or document.',
        tryType: 'text',
        tryHint: 'Click inside the practice box and press Select All.',
      },
      {
        id: 'save',
        name: 'Save',
        winKeys: ['Ctrl', 'S'],
        macKeys: ['⌘ Cmd', 'S'],
        description: 'Saves your document or file.',
        tryType: 'text',
        tryHint: 'Press Save inside the practice box (safely simulated here).',
      },
      {
        id: 'print',
        name: 'Print',
        winKeys: ['Ctrl', 'P'],
        macKeys: ['⌘ Cmd', 'P'],
        description: 'Opens the print menu for the current page or document.',
      },
      {
        id: 'find',
        name: 'Find',
        winKeys: ['Ctrl', 'F'],
        macKeys: ['⌘ Cmd', 'F'],
        description: 'Opens a small search bar to find a specific word on a webpage.',
      },
    ],
  },
  {
    title: 'Text Editing',
    items: [
      {
        id: 'line-start',
        name: 'Beginning of line',
        winKeys: ['Home'],
        macKeys: ['⌘ Cmd', '←'],
        description: 'Jumps your cursor straight to the start of the current line.',
        tryType: 'text',
        tryHint: 'Click in the middle of a line and press Beginning of line.',
      },
      {
        id: 'line-end',
        name: 'End of line',
        winKeys: ['End'],
        macKeys: ['⌘ Cmd', '→'],
        description: 'Jumps your cursor straight to the end of the current line.',
        tryType: 'text',
        tryHint: 'Click at the start of a line and press End of line.',
      },
      {
        id: 'select-text',
        name: 'Selecting text',
        winKeys: ['Shift', '← / →'],
        macKeys: ['Shift', '← / →'],
        description: 'Hold Shift and tap arrow keys to highlight text one letter at a time.',
        tryType: 'text',
        tryHint: 'Hold Shift and tap Left or Right arrow inside the box.',
      },
      {
        id: 'delete-word',
        name: 'Deleting a word',
        winKeys: ['Ctrl', 'Backspace'],
        macKeys: ['Option', 'Delete'],
        description: 'Erases an entire word to the left of the cursor at once.',
        tryType: 'text',
        tryHint: 'Place cursor after a word and try deleting the whole word.',
      },
      {
        id: 'move-word',
        name: 'Moving through text',
        winKeys: ['Ctrl', '← / →'],
        macKeys: ['Option', '← / →'],
        description: 'Jumps your cursor one whole word at a time instead of letter by letter.',
        tryType: 'text',
        tryHint: 'Hold the modifier and press Right or Left arrow to hop word by word.',
      },
    ],
  },
  {
    title: 'Browser Shortcuts',
    items: [
      {
        id: 'new-tab',
        name: 'Open a new tab',
        winKeys: ['Ctrl', 'T'],
        macKeys: ['⌘ Cmd', 'T'],
        description: 'Opens a fresh blank tab at the top of your web browser.',
      },
      {
        id: 'close-tab',
        name: 'Close a tab',
        winKeys: ['Ctrl', 'W'],
        macKeys: ['⌘ Cmd', 'W'],
        description: 'Closes the website tab you are currently viewing.',
      },
      {
        id: 'reopen-tab',
        name: 'Reopen a closed tab',
        winKeys: ['Ctrl', 'Shift', 'T'],
        macKeys: ['⌘ Cmd', 'Shift', 'T'],
        description: 'Brings back the last tab if you closed it by accident!',
      },
      {
        id: 'refresh',
        name: 'Refresh page',
        winKeys: ['Ctrl', 'R'],
        macKeys: ['⌘ Cmd', 'R'],
        description: 'Reloads the current webpage to show updated information.',
      },
      {
        id: 'zoom-in',
        name: 'Zoom in (Make text larger)',
        winKeys: ['Ctrl', '+'],
        macKeys: ['⌘ Cmd', '+'],
        description: 'Makes words and images on any website larger and easier to read.',
      },
      {
        id: 'zoom-out',
        name: 'Zoom out (Make text smaller)',
        winKeys: ['Ctrl', '-'],
        macKeys: ['⌘ Cmd', '-'],
        description: 'Makes words and images on a website smaller.',
      },
    ],
  },
];

export const KeyboardShortcuts: React.FC<KeyboardShortcutsProps> = ({ prefs, onChangeOs }) => {
  const [activeTryItem, setActiveTryItem] = useState<ShortcutItem | null>(null);
  const [tryText, setTryText] = useState(
    'Try practicing this shortcut right here.\nYou can select words, jump across lines, or undo changes safely.'
  );
  const [tryStatus, setTryStatus] = useState('');
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const openTryIt = (item: ShortcutItem) => {
    setActiveTryItem(item);
    setTryStatus(item.tryHint || 'Try the shortcut inside the box below.');
    setTimeout(() => textareaRef.current?.focus(), 40);
  };

  const markDone = (id: string, msg: string) => {
    setCompletedIds((p) => new Set(p).add(id));
    setTryStatus(msg);
    playKeySound('correct', prefs);
  };

  const handleTryKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!activeTryItem) return;
    const mod = prefs.os === 'mac' ? e.metaKey : e.ctrlKey;
    const wordMod = prefs.os === 'mac' ? e.altKey : e.ctrlKey;
    const k = e.key.toLowerCase();

    if (activeTryItem.id === 'save' && mod && k === 's') {
      e.preventDefault();
      markDone('save', 'Great! Save shortcut detected safely.');
    } else if (activeTryItem.id === 'copy' && mod && k === 'c') {
      markDone('copy', 'Copied! Your selection is ready to paste.');
    } else if (activeTryItem.id === 'paste' && mod && k === 'v') {
      markDone('paste', 'Pasted!');
    } else if (activeTryItem.id === 'cut' && mod && k === 'x') {
      markDone('cut', 'Cut! The text was moved to your clipboard.');
    } else if (activeTryItem.id === 'undo' && mod && !e.shiftKey && k === 'z') {
      markDone('undo', 'Undid the last change.');
    } else if (
      activeTryItem.id === 'redo' &&
      ((prefs.os === 'windows' && mod && k === 'y') || (prefs.os === 'mac' && mod && e.shiftKey && k === 'z'))
    ) {
      markDone('redo', 'Redid the change!');
    } else if (activeTryItem.id === 'select-all' && mod && k === 'a') {
      markDone('select-all', 'All text selected!');
    } else if (
      activeTryItem.id === 'line-start' &&
      ((prefs.os === 'windows' && e.key === 'Home') || (prefs.os === 'mac' && e.metaKey && e.key === 'ArrowLeft'))
    ) {
      markDone('line-start', 'Jumped to the beginning of the line!');
    } else if (
      activeTryItem.id === 'line-end' &&
      ((prefs.os === 'windows' && e.key === 'End') || (prefs.os === 'mac' && e.metaKey && e.key === 'ArrowRight'))
    ) {
      markDone('line-end', 'Jumped to the end of the line!');
    } else if (activeTryItem.id === 'select-text' && e.shiftKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      markDone('select-text', 'Nice! You are selecting text with Shift + Arrows.');
    } else if (activeTryItem.id === 'delete-word' && wordMod && e.key === 'Backspace') {
      markDone('delete-word', 'Deleted an entire word!');
    } else if (activeTryItem.id === 'move-word' && wordMod && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      markDone('move-word', 'Jumped across a full word!');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            Keyboard Shortcuts
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            A clear reference guide showing {prefs.os === 'mac' ? 'Mac (⌘ Command)' : 'Windows (Ctrl)'} shortcuts. Hold the first key, tap the second key, then release both.
          </p>
        </div>

        <div className="inline-flex rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] p-1 gap-1">
          <button
            type="button"
            onClick={() => onChangeOs('windows')}
            className={`px-3 py-1.5 rounded text-xs font-medium cursor-pointer ${
              prefs.os === 'windows'
                ? 'bg-[var(--accent-bg)] text-[var(--accent-text)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Windows
          </button>
          <button
            type="button"
            onClick={() => onChangeOs('mac')}
            className={`px-3 py-1.5 rounded text-xs font-medium cursor-pointer ${
              prefs.os === 'mac'
                ? 'bg-[var(--accent-bg)] text-[var(--accent-text)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Mac
          </button>
        </div>
      </div>

      {/* Try It Drawer when active */}
      {activeTryItem && (
        <div className="rounded-lg border border-[var(--accent)] bg-[var(--bg-secondary)] p-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-base font-semibold text-[var(--text-primary)]">
                Try It: {activeTryItem.name}
              </span>
              <span className="font-mono-typing text-xs text-[var(--accent)]">
                ({(prefs.os === 'mac' ? activeTryItem.macKeys : activeTryItem.winKeys).join(' + ')})
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTryItem(null)}
              aria-label="Close practice box"
              className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">{tryStatus}</p>
          <textarea
            ref={textareaRef}
            rows={3}
            value={tryText}
            onKeyDown={handleTryKeyDown}
            onChange={(e) => setTryText(e.target.value)}
            className="w-full p-3.5 rounded-md border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)] font-mono-typing text-sm resize-none"
          />
        </div>
      )}

      {/* Categories */}
      <div className="space-y-10">
        {CATEGORIES.map((category) => (
          <section key={category.title} className="space-y-4">
            <h3 className="text-base font-semibold text-[var(--text-primary)] border-b border-[var(--border)] pb-2">
              {category.title}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {category.items.map((item) => {
                const keys = prefs.os === 'mac' ? item.macKeys : item.winKeys;
                const tried = completedIds.has(item.id);
                return (
                  <div
                    key={item.id}
                    className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-sm text-[var(--text-primary)]">
                          {item.name}
                        </span>
                        {tried && <Check className="w-4 h-4 text-[var(--correct)]" aria-label="Practiced" />}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {keys.map((k, idx) => (
                          <React.Fragment key={idx}>
                            <kbd className="px-2.5 py-1 rounded border border-[var(--key-border)] bg-[var(--key-bg)] font-mono-typing text-xs font-semibold text-[var(--accent)]">
                              {k}
                            </kbd>
                            {idx < keys.length - 1 && (
                              <span className="text-xs text-[var(--text-muted)]">+</span>
                            )}
                          </React.Fragment>
                        ))}
                      </div>

                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    {item.tryType === 'text' && (
                      <div>
                        <button
                          type="button"
                          onClick={() => openTryIt(item)}
                          className="text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
                        >
                          Try It →
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
