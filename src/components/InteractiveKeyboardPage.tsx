import React, { useEffect, useState } from 'react';
import { AccessibilityPreferences, OperatingSystem } from '../types';
import { InteractiveKeyboard } from './InteractiveKeyboard';

interface InteractiveKeyboardPageProps {
  prefs: AccessibilityPreferences;
  onChangeOs: (os: OperatingSystem) => void;
}

export const InteractiveKeyboardPage: React.FC<InteractiveKeyboardPageProps> = ({
  prefs,
  onChangeOs,
}) => {
  const [pressedCodes, setPressedCodes] = useState<Set<string>>(new Set());
  const [lastKeyInfo, setLastKeyInfo] = useState<{
    keyName: string;
    combo: string;
    code: string;
  } | null>(null);
  const [activeModifiers, setActiveModifiers] = useState<{
    shift: boolean;
    ctrl: boolean;
    alt: boolean;
    meta: boolean;
    caps: boolean;
  }>({
    shift: false,
    ctrl: false,
    alt: false,
    meta: false,
    caps: false,
  });

  // Customization options
  const [scale, setScale] = useState<'normal' | 'large'>('large');
  const [showFingerColors, setShowFingerColors] = useState(true);
  const [highlightOnPress, setHighlightOnPress] = useState(true);
  const [showShiftSymbols, setShowShiftSymbols] = useState(true);
  const [showFunctionRow, setShowFunctionRow] = useState(true);
  const [virtualHint, setVirtualHint] = useState<string>('');

  useEffect(() => {
    const syncModifiers = (e: KeyboardEvent) => {
      setActiveModifiers({
        shift: e.shiftKey,
        ctrl: e.ctrlKey,
        alt: e.altKey,
        meta: e.metaKey,
        caps: typeof e.getModifierState === 'function' ? e.getModifierState('CapsLock') : false,
      });
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      syncModifiers(e);
      setPressedCodes((prev) => new Set(prev).add(e.code));

      const mods: string[] = [];
      if (e.ctrlKey) mods.push('Ctrl');
      if (e.metaKey) mods.push(prefs.os === 'mac' ? 'Command' : 'Win');
      if (e.altKey) mods.push(prefs.os === 'mac' ? 'Option' : 'Alt');
      if (e.shiftKey) mods.push('Shift');

      const readableKey =
        e.key === ' '
          ? 'Spacebar'
          : e.key === 'Control'
          ? 'Ctrl'
          : e.key === 'Meta'
          ? prefs.os === 'mac'
            ? 'Command'
            : 'Windows Key'
          : e.key === 'Alt'
          ? prefs.os === 'mac'
            ? 'Option'
            : 'Alt'
          : e.key;

      const isPureModifier = ['Shift', 'Control', 'Alt', 'Meta', 'CapsLock'].includes(e.key);
      const combo = isPureModifier
        ? mods.length > 0
          ? mods.join(' + ')
          : readableKey
        : [...mods, readableKey.length === 1 ? readableKey.toUpperCase() : readableKey].join(' + ');

      setLastKeyInfo({
        keyName: readableKey,
        combo,
        code: e.code,
      });
      setVirtualHint('');
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      syncModifiers(e);
      setPressedCodes((prev) => {
        const next = new Set(prev);
        next.delete(e.code);
        return next;
      });
    };

    const handleBlur = () => {
      setPressedCodes(new Set());
      setActiveModifiers({ shift: false, ctrl: false, alt: false, meta: false, caps: false });
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [prefs.os]);

  const heldList = [
    activeModifiers.shift && 'Shift',
    activeModifiers.ctrl && 'Ctrl',
    activeModifiers.alt && (prefs.os === 'mac' ? 'Option' : 'Alt'),
    activeModifiers.meta && (prefs.os === 'mac' ? 'Command ⌘' : 'Win'),
    activeModifiers.caps && 'Caps Lock ON',
  ].filter(Boolean) as string[];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
            Interactive Keyboard
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Press any key or combination on your physical keyboard to see it light up in real time, or click any key below to inspect it.
          </p>
        </div>

        {/* Layout Selector */}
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
            Windows Layout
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
            Mac Layout
          </button>
        </div>
      </div>

      {/* Live Key Readout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-5 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs text-[var(--text-muted)]">Detected Input</div>
            <div className="font-mono-typing text-xl sm:text-2xl font-semibold text-[var(--accent)]">
              {lastKeyInfo ? lastKeyInfo.combo : virtualHint || 'Press any key...'}
            </div>
          </div>
          {lastKeyInfo && (
            <div className="text-right text-xs text-[var(--text-secondary)] font-mono-typing">
              {lastKeyInfo.code}
            </div>
          )}
        </div>

        <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-5 space-y-1.5">
          <div className="text-xs text-[var(--text-muted)]">Modifiers Currently Held</div>
          <div className="font-mono-typing text-base text-[var(--text-primary)]">
            {heldList.length > 0 ? heldList.join('  ·  ') : 'None'}
          </div>
        </div>
      </div>

      {/* Customization Controls */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 p-4 rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] text-xs sm:text-sm">
        <div className="flex items-center gap-2">
          <span className="text-[var(--text-secondary)]">Size:</span>
          <button
            type="button"
            onClick={() => setScale('normal')}
            className={`px-2.5 py-1 rounded cursor-pointer ${
              scale === 'normal' ? 'bg-[var(--accent-bg)] text-[var(--accent-text)] font-medium' : 'text-[var(--text-secondary)]'
            }`}
          >
            Standard
          </button>
          <button
            type="button"
            onClick={() => setScale('large')}
            className={`px-2.5 py-1 rounded cursor-pointer ${
              scale === 'large' ? 'bg-[var(--accent-bg)] text-[var(--accent-text)] font-medium' : 'text-[var(--text-secondary)]'
            }`}
          >
            Enlarged
          </button>
        </div>

        <label className="inline-flex items-center gap-2 cursor-pointer text-[var(--text-primary)]">
          <input
            type="checkbox"
            checked={showFingerColors}
            onChange={(e) => setShowFingerColors(e.target.checked)}
            className="accent-[var(--accent-bg)]"
          />
          <span>Finger colors</span>
        </label>

        <label className="inline-flex items-center gap-2 cursor-pointer text-[var(--text-primary)]">
          <input
            type="checkbox"
            checked={highlightOnPress}
            onChange={(e) => setHighlightOnPress(e.target.checked)}
            className="accent-[var(--accent-bg)]"
          />
          <span>Highlight pressed keys</span>
        </label>

        <label className="inline-flex items-center gap-2 cursor-pointer text-[var(--text-primary)]">
          <input
            type="checkbox"
            checked={showShiftSymbols}
            onChange={(e) => setShowShiftSymbols(e.target.checked)}
            className="accent-[var(--accent-bg)]"
          />
          <span>Show Shift symbols</span>
        </label>

        <label className="inline-flex items-center gap-2 cursor-pointer text-[var(--text-primary)]">
          <input
            type="checkbox"
            checked={showFunctionRow}
            onChange={(e) => setShowFunctionRow(e.target.checked)}
            className="accent-[var(--accent-bg)]"
          />
          <span>Show Function keys (F1–F12)</span>
        </label>
      </div>

      {/* Main Visual Keyboard */}
      <InteractiveKeyboard
        os={prefs.os}
        pressedCodes={highlightOnPress ? pressedCodes : new Set()}
        showFingerColors={showFingerColors}
        showShiftSymbols={showShiftSymbols}
        showFunctionRow={showFunctionRow}
        shiftActive={activeModifiers.shift}
        capsLockActive={activeModifiers.caps}
        scale={scale}
        onVirtualKeyPress={(code, label) => {
          setVirtualHint(`Clicked: ${label} (${code})`);
          setLastKeyInfo(null);
        }}
      />

      <p className="text-xs text-[var(--text-muted)]">
        Tip: Browser and operating system shortcuts (like opening a new browser tab or switching apps) are handled directly by your computer, so some system combinations may trigger outside this window.
      </p>
    </div>
  );
};
