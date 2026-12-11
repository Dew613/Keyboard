import React from 'react';
import { FingerId, KeyDefinition, OperatingSystem } from '../types';

export const FINGER_COLORS: Record<NonNullable<KeyDefinition['finger']>, { bg: string; border: string; label: string }> = {
  'left-pinky': { bg: 'rgba(217, 121, 121, 0.16)', border: 'rgba(217, 121, 121, 0.55)', label: 'Left Pinky' },
  'left-ring': { bg: 'rgba(226, 183, 20, 0.16)', border: 'rgba(226, 183, 20, 0.55)', label: 'Left Ring' },
  'left-middle': { bg: 'rgba(128, 191, 160, 0.16)', border: 'rgba(128, 191, 160, 0.55)', label: 'Left Middle' },
  'left-index': { bg: 'rgba(99, 179, 237, 0.18)', border: 'rgba(99, 179, 237, 0.55)', label: 'Left Index' },
  'thumb': { bg: 'rgba(160, 174, 192, 0.14)', border: 'rgba(160, 174, 192, 0.45)', label: 'Thumbs' },
  'right-index': { bg: 'rgba(167, 139, 250, 0.18)', border: 'rgba(167, 139, 250, 0.55)', label: 'Right Index' },
  'right-middle': { bg: 'rgba(128, 191, 160, 0.16)', border: 'rgba(128, 191, 160, 0.55)', label: 'Right Middle' },
  'right-ring': { bg: 'rgba(226, 183, 20, 0.16)', border: 'rgba(226, 183, 20, 0.55)', label: 'Right Ring' },
  'right-pinky': { bg: 'rgba(217, 121, 121, 0.16)', border: 'rgba(217, 121, 121, 0.55)', label: 'Right Pinky' },
};

export const KEYBOARD_ROWS: KeyDefinition[][] = [
  // Function Row
  [
    { code: 'Escape', label: 'Esc', width: 1.15 },
    { code: 'F1', label: 'F1', width: 1 },
    { code: 'F2', label: 'F2', width: 1 },
    { code: 'F3', label: 'F3', width: 1 },
    { code: 'F4', label: 'F4', width: 1 },
    { code: 'F5', label: 'F5', width: 1 },
    { code: 'F6', label: 'F6', width: 1 },
    { code: 'F7', label: 'F7', width: 1 },
    { code: 'F8', label: 'F8', width: 1 },
    { code: 'F9', label: 'F9', width: 1 },
    { code: 'F10', label: 'F10', width: 1 },
    { code: 'F11', label: 'F11', width: 1 },
    { code: 'F12', label: 'F12', width: 1 },
    { code: 'Delete', label: 'Del', macLabel: 'Fwd Del', width: 1.15 },
  ],
  // Number Row
  [
    { code: 'Backquote', label: '`', shiftLabel: '~', width: 1, finger: 'left-pinky' },
    { code: 'Digit1', label: '1', shiftLabel: '!', width: 1, finger: 'left-pinky' },
    { code: 'Digit2', label: '2', shiftLabel: '@', width: 1, finger: 'left-ring' },
    { code: 'Digit3', label: '3', shiftLabel: '#', width: 1, finger: 'left-middle' },
    { code: 'Digit4', label: '4', shiftLabel: '$', width: 1, finger: 'left-index' },
    { code: 'Digit5', label: '5', shiftLabel: '%', width: 1, finger: 'left-index' },
    { code: 'Digit6', label: '6', shiftLabel: '^', width: 1, finger: 'right-index' },
    { code: 'Digit7', label: '7', shiftLabel: '&', width: 1, finger: 'right-index' },
    { code: 'Digit8', label: '8', shiftLabel: '*', width: 1, finger: 'right-middle' },
    { code: 'Digit9', label: '9', shiftLabel: '(', width: 1, finger: 'right-ring' },
    { code: 'Digit0', label: '0', shiftLabel: ')', width: 1, finger: 'right-pinky' },
    { code: 'Minus', label: '-', shiftLabel: '_', width: 1, finger: 'right-pinky' },
    { code: 'Equal', label: '=', shiftLabel: '+', width: 1, finger: 'right-pinky' },
    { code: 'Backspace', label: 'Backspace', macLabel: 'Delete', width: 2, isModifier: true, finger: 'right-pinky' },
  ],
  // QWERTY Top Row
  [
    { code: 'Tab', label: 'Tab', width: 1.5, isModifier: true, finger: 'left-pinky' },
    { code: 'KeyQ', label: 'Q', width: 1, finger: 'left-pinky' },
    { code: 'KeyW', label: 'W', width: 1, finger: 'left-ring' },
    { code: 'KeyE', label: 'E', width: 1, finger: 'left-middle' },
    { code: 'KeyR', label: 'R', width: 1, finger: 'left-index' },
    { code: 'KeyT', label: 'T', width: 1, finger: 'left-index' },
    { code: 'KeyY', label: 'Y', width: 1, finger: 'right-index' },
    { code: 'KeyU', label: 'U', width: 1, finger: 'right-index' },
    { code: 'KeyI', label: 'I', width: 1, finger: 'right-middle' },
    { code: 'KeyO', label: 'O', width: 1, finger: 'right-ring' },
    { code: 'KeyP', label: 'P', width: 1, finger: 'right-pinky' },
    { code: 'BracketLeft', label: '[', shiftLabel: '{', width: 1, finger: 'right-pinky' },
    { code: 'BracketRight', label: ']', shiftLabel: '}', width: 1, finger: 'right-pinky' },
    { code: 'Backslash', label: '\\', shiftLabel: '|', width: 1.5, finger: 'right-pinky' },
  ],
  // Home Row
  [
    { code: 'CapsLock', label: 'Caps Lock', width: 1.75, isModifier: true, finger: 'left-pinky' },
    { code: 'KeyA', label: 'A', width: 1, finger: 'left-pinky' },
    { code: 'KeyS', label: 'S', width: 1, finger: 'left-ring' },
    { code: 'KeyD', label: 'D', width: 1, finger: 'left-middle' },
    { code: 'KeyF', label: 'F', width: 1, finger: 'left-index', bump: true },
    { code: 'KeyG', label: 'G', width: 1, finger: 'left-index' },
    { code: 'KeyH', label: 'H', width: 1, finger: 'right-index' },
    { code: 'KeyJ', label: 'J', width: 1, finger: 'right-index', bump: true },
    { code: 'KeyK', label: 'K', width: 1, finger: 'right-middle' },
    { code: 'KeyL', label: 'L', width: 1, finger: 'right-ring' },
    { code: 'Semicolon', label: ';', shiftLabel: ':', width: 1, finger: 'right-pinky' },
    { code: 'Quote', label: "'", shiftLabel: '"', width: 1, finger: 'right-pinky' },
    { code: 'Enter', label: 'Enter', macLabel: 'Return', width: 2.25, isModifier: true, finger: 'right-pinky' },
  ],
  // Bottom Letter Row
  [
    { code: 'ShiftLeft', label: 'Shift', width: 2.25, isModifier: true, finger: 'left-pinky' },
    { code: 'KeyZ', label: 'Z', width: 1, finger: 'left-pinky' },
    { code: 'KeyX', label: 'X', width: 1, finger: 'left-ring' },
    { code: 'KeyC', label: 'C', width: 1, finger: 'left-middle' },
    { code: 'KeyV', label: 'V', width: 1, finger: 'left-index' },
    { code: 'KeyB', label: 'B', width: 1, finger: 'left-index' },
    { code: 'KeyN', label: 'N', width: 1, finger: 'right-index' },
    { code: 'KeyM', label: 'M', width: 1, finger: 'right-index' },
    { code: 'Comma', label: ',', shiftLabel: '<', width: 1, finger: 'right-middle' },
    { code: 'Period', label: '.', shiftLabel: '>', width: 1, finger: 'right-ring' },
    { code: 'Slash', label: '/', shiftLabel: '?', width: 1, finger: 'right-pinky' },
    { code: 'ShiftRight', label: 'Shift', width: 2.75, isModifier: true, finger: 'right-pinky' },
  ],
  // Bottom Modifier + Space + Arrows Row
  [
    { code: 'ControlLeft', label: 'Ctrl', macLabel: 'Control', width: 1.25, isModifier: true },
    { code: 'MetaLeft', label: 'Win', macLabel: 'Option', width: 1.15, isModifier: true },
    { code: 'AltLeft', label: 'Alt', macLabel: '⌘ Cmd', width: 1.35, isModifier: true },
    { code: 'Space', label: 'Space', width: 5.2, finger: 'thumb' },
    { code: 'AltRight', label: 'Alt', macLabel: '⌘ Cmd', width: 1.35, isModifier: true },
    { code: 'ControlRight', label: 'Ctrl', macLabel: 'Option', width: 1.15, isModifier: true },
    { code: 'ArrowLeft', label: '←', width: 0.9 },
    { code: 'ArrowUpDown', label: '↑↓', width: 0.9 },
    { code: 'ArrowRight', label: '→', width: 0.9 },
  ],
];

// Map a character or key name to KeyboardEvent.code
export function charToKeyCode(char: string): string | null {
  if (!char) return null;
  if (char === ' ') return 'Space';
  const upper = char.toUpperCase();
  if (/^[A-Z]$/.test(upper)) return `Key${upper}`;
  if (/^[0-9]$/.test(char)) return `Digit${char}`;
  const shiftMap: Record<string, string> = {
    '!': 'Digit1', '@': 'Digit2', '#': 'Digit3', '$': 'Digit4', '%': 'Digit5',
    '^': 'Digit6', '&': 'Digit7', '*': 'Digit8', '(': 'Digit9', ')': 'Digit0',
    '~': 'Backquote', '`': 'Backquote',
    '_': 'Minus', '-': 'Minus',
    '+': 'Equal', '=': 'Equal',
    '{': 'BracketLeft', '[': 'BracketLeft',
    '}': 'BracketRight', ']': 'BracketRight',
    '|': 'Backslash', '\\': 'Backslash',
    ':': 'Semicolon', ';': 'Semicolon',
    '"': 'Quote', "'": 'Quote',
    '<': 'Comma', ',': 'Comma',
    '>': 'Period', '.': 'Period',
    '?': 'Slash', '/': 'Slash',
  };
  return shiftMap[char] || null;
}

const CODE_TO_KEYDEF = new Map<string, KeyDefinition>(
  KEYBOARD_ROWS.flat().map((k) => [k.code, k])
);

const SHIFT_REQUIRED_CHARS = new Set(
  '~!@#$%^&*()_+{}|:"<>?'.split('')
);

export function getFingerGuideForChar(char: string): {
  code: string;
  shiftCode?: 'ShiftLeft' | 'ShiftRight';
  finger?: FingerId;
  fingerLabel: string;
  needsShift: boolean;
  displayKey: string;
} | null {
  if (!char) return null;
  const code = charToKeyCode(char);
  if (!code) return null;

  const keyDef = CODE_TO_KEYDEF.get(code);
  const finger = keyDef?.finger;
  const fingerLabel = finger ? FINGER_COLORS[finger].label : 'Finger';
  const needsShift = /^[A-Z]$/.test(char) || SHIFT_REQUIRED_CHARS.has(char);

  let shiftCode: 'ShiftLeft' | 'ShiftRight' | undefined;
  if (needsShift) {
    const isLeftHand = finger?.startsWith('left-');
    shiftCode = isLeftHand ? 'ShiftRight' : 'ShiftLeft';
  }

  return {
    code,
    shiftCode,
    finger,
    fingerLabel,
    needsShift,
    displayKey: char === ' ' ? 'Spacebar' : char,
  };
}

interface InteractiveKeyboardProps {
  os: OperatingSystem;
  pressedCodes?: Set<string>;
  highlightedCodes?: string[];
  correctCodes?: string[];
  incorrectCodes?: string[];
  showFingerColors?: boolean;
  showFingerLegend?: boolean;
  activeFingers?: Set<FingerId>;
  activeFingerHighlight?: FingerId | null;
  showShiftSymbols?: boolean;
  showFunctionRow?: boolean;
  capsLockActive?: boolean;
  shiftActive?: boolean;
  scale?: 'compact' | 'normal' | 'large';
  onVirtualKeyPress?: (code: string, label: string, finger?: FingerId) => void;
}

export const InteractiveKeyboard: React.FC<InteractiveKeyboardProps> = ({
  os,
  pressedCodes = new Set(),
  highlightedCodes = [],
  correctCodes = [],
  incorrectCodes = [],
  showFingerColors = false,
  showFingerLegend,
  activeFingers,
  activeFingerHighlight = null,
  showShiftSymbols = true,
  showFunctionRow = true,
  capsLockActive = false,
  shiftActive = false,
  scale = 'normal',
  onVirtualKeyPress,
}) => {
  const displayLegend = showFingerLegend ?? showFingerColors;
  const rows = showFunctionRow ? KEYBOARD_ROWS : KEYBOARD_ROWS.slice(1);
  const highlightSet = new Set(highlightedCodes);
  const correctSet = new Set(correctCodes);
  const incorrectSet = new Set(incorrectCodes);

  const keyHeightClass =
    scale === 'compact' ? 'h-9 text-xs' : scale === 'large' ? 'h-14 text-sm' : 'h-11 sm:h-12 text-xs sm:text-sm';

  const getKeyLabel = (key: KeyDefinition) => {
    if (os === 'mac' && key.macLabel) return key.macLabel;
    return key.label;
  };

  // Remap Mac bottom modifier codes visually when physical Meta/Alt events happen
  const isCodeActive = (code: string, set: Set<string>) => {
    if (set.has(code)) return true;
    if (code === 'ArrowUpDown' && (set.has('ArrowUp') || set.has('ArrowDown'))) return true;
    if (os === 'mac') {
      if (code === 'AltLeft' && set.has('MetaLeft')) return true;
      if (code === 'AltRight' && set.has('MetaRight')) return true;
      if (code === 'MetaLeft' && set.has('AltLeft')) return true;
    }
    return false;
  };

  return (
    <div
      className="w-full select-none rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-2.5 sm:p-3.5 overflow-x-auto"
      role="region"
      aria-label="Interactive visual keyboard"
    >
      <div className="min-w-[640px] flex flex-col gap-1.5">
        {rows.map((row, rowIdx) => (
          <div key={rowIdx} className="flex gap-1.5 w-full">
            {row.map((key) => {
              if (key.code === 'ArrowUpDown') {
                const upPressed = pressedCodes.has('ArrowUp');
                const downPressed = pressedCodes.has('ArrowDown');
                const upHighlight = highlightSet.has('ArrowUp');
                const downHighlight = highlightSet.has('ArrowDown');
                return (
                  <div
                    key={key.code}
                    style={{ flex: key.width || 1 }}
                    className={`flex flex-col gap-0.5 ${keyHeightClass}`}
                  >
                    <button
                      type="button"
                      onClick={() => onVirtualKeyPress?.('ArrowUp', 'Arrow Up')}
                      className={`flex-1 rounded border flex items-center justify-center font-mono-typing text-[11px] transition-transform duration-100 cursor-pointer ${
                        upPressed || upHighlight
                          ? 'bg-[var(--accent-bg)] text-[var(--accent-text)] border-[var(--accent-bg)] font-semibold'
                          : 'bg-[var(--key-bg)] text-[var(--text-primary)] border-[var(--key-border)] hover:border-[var(--accent)]'
                      } ${upPressed ? 'translate-y-[1px] scale-[0.97]' : ''}`}
                      aria-label="Up Arrow key"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      onClick={() => onVirtualKeyPress?.('ArrowDown', 'Arrow Down')}
                      className={`flex-1 rounded border flex items-center justify-center font-mono-typing text-[11px] transition-transform duration-100 cursor-pointer ${
                        downPressed || downHighlight
                          ? 'bg-[var(--accent-bg)] text-[var(--accent-text)] border-[var(--accent-bg)] font-semibold'
                          : 'bg-[var(--key-bg)] text-[var(--text-primary)] border-[var(--key-border)] hover:border-[var(--accent)]'
                      } ${downPressed ? 'translate-y-[1px] scale-[0.97]' : ''}`}
                      aria-label="Down Arrow key"
                    >
                      ↓
                    </button>
                  </div>
                );
              }

              const isPressed = isCodeActive(key.code, pressedCodes);
              const isHighlighted = isCodeActive(key.code, highlightSet);
              const isCorrect = isCodeActive(key.code, correctSet);
              const isIncorrect = isCodeActive(key.code, incorrectSet);
              const fingerInfo = showFingerColors && key.finger ? FINGER_COLORS[key.finger] : null;
              const isCapsKey = key.code === 'CapsLock';

              let bgStyle: React.CSSProperties = {};
              let stateClasses =
                'bg-[var(--key-bg)] text-[var(--text-primary)] border-[var(--key-border)] hover:border-[var(--text-secondary)]';

              if (isIncorrect) {
                stateClasses = 'bg-[var(--incorrect)] text-[#181A1B] border-[var(--incorrect)] font-semibold';
              } else if (isCorrect) {
                stateClasses = 'bg-[var(--correct)] text-[#181A1B] border-[var(--correct)] font-semibold';
              } else if (isPressed || isHighlighted) {
                stateClasses =
                  'bg-[var(--key-active-bg)] text-[var(--key-active-text)] border-[var(--key-active-bg)] font-semibold';
              } else if (fingerInfo) {
                bgStyle = {
                  backgroundColor: fingerInfo.bg,
                  borderColor: fingerInfo.border,
                };
              }

              const primaryLabel = getKeyLabel(key);
              const shiftSym = os === 'mac' && key.macShiftLabel ? key.macShiftLabel : key.shiftLabel;
              const isSmallRow = showFunctionRow && rowIdx === 0;
              const isDimmedByFilter =
                Boolean(activeFingers) &&
                (!key.finger || !activeFingers!.has(key.finger)) &&
                !isPressed &&
                !isHighlighted;

              return (
                <button
                  key={key.code}
                  type="button"
                  onClick={() => onVirtualKeyPress?.(key.code, primaryLabel, key.finger)}
                  style={{ flex: key.width || 1, ...bgStyle }}
                  aria-label={`${primaryLabel} key`}
                  className={`relative rounded border flex flex-col items-center justify-center px-1 transition-all duration-100 cursor-pointer ${
                    isSmallRow ? 'h-8 text-[11px]' : keyHeightClass
                  } ${stateClasses} ${isPressed ? 'translate-y-[2px] scale-[0.97]' : ''} ${
                    isDimmedByFilter ? 'opacity-25' : ''
                  }`}
                >
                  {showShiftSymbols && shiftSym && (
                    <span
                      className={`text-[10px] leading-none font-mono-typing mb-0.5 ${
                        shiftActive ? 'text-[var(--accent)] font-bold' : 'opacity-65'
                      }`}
                    >
                      {shiftSym}
                    </span>
                  )}
                  <span className="font-mono-typing leading-none truncate max-w-full">
                    {primaryLabel}
                  </span>
                  {key.bump && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-1 w-3 h-[2px] rounded-full bg-current opacity-50"
                    />
                  )}
                  {isCapsKey && (
                    <span
                      aria-label={capsLockActive ? 'Caps Lock is on' : 'Caps Lock is off'}
                      className={`absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full ${
                        capsLockActive ? 'bg-[var(--correct)]' : 'bg-[var(--text-muted)] opacity-40'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {displayLegend && (
        <div className="mt-3 pt-2.5 border-t border-[var(--border)] flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--text-secondary)]">
          <span className="font-medium text-[var(--text-primary)]">Finger Guide:</span>
          {(['left-pinky', 'left-ring', 'left-middle', 'left-index', 'thumb', 'right-index', 'right-middle', 'right-ring', 'right-pinky'] as const).map(
            (finger) => {
              const isSelected = !activeFingers || activeFingers.has(finger);
              const isHighlighted = activeFingerHighlight === finger;
              return (
                <span
                  key={finger}
                  className={`inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded transition-colors ${
                    isHighlighted
                      ? 'bg-[var(--accent-bg)] text-[var(--accent-text)] font-semibold'
                      : isSelected
                      ? 'text-[var(--text-primary)]'
                      : 'opacity-35'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-sm border"
                    style={{
                      backgroundColor: FINGER_COLORS[finger].bg,
                      borderColor: FINGER_COLORS[finger].border,
                    }}
                  />
                  <span>{FINGER_COLORS[finger].label}</span>
                </span>
              );
            }
          )}
        </div>
      )}
    </div>
  );
};
