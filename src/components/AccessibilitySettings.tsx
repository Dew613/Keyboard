import React, { useState } from 'react';
import { RotateCcw, Volume2 } from 'lucide-react';
import { AccessibilityPreferences, TextSizeOption, TypingTextSize } from '../types';
import { playKeySound } from '../utils/sound';
import { isSpeechSupported, speakText } from '../utils/speech';

interface AccessibilitySettingsProps {
  prefs: AccessibilityPreferences;
  onUpdatePrefs: (patch: Partial<AccessibilityPreferences>) => void;
  onResetProgress: () => void;
}

export const AccessibilitySettings: React.FC<AccessibilitySettingsProps> = ({
  prefs,
  onUpdatePrefs,
  onResetProgress,
}) => {
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [resetDoneMessage, setResetDoneMessage] = useState(false);

  const textSizes: { id: TextSizeOption; label: string }[] = [
    { id: 'small', label: 'Small' },
    { id: 'medium', label: 'Medium' },
    { id: 'large', label: 'Large' },
    { id: 'xlarge', label: 'Extra Large' },
  ];

  const typingSizes: { id: TypingTextSize; label: string }[] = [
    { id: 'normal', label: 'Standard' },
    { id: 'large', label: 'Large' },
    { id: 'xlarge', label: 'Extra Large' },
  ];

  const handleConfirmReset = () => {
    onResetProgress();
    setConfirmResetOpen(false);
    setResetDoneMessage(true);
    setTimeout(() => setResetDoneMessage(false), 4000);
  };

  return (
    <div className="max-w-3xl space-y-10">
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold text-[var(--text-primary)]">
          Accessibility & Settings
        </h2>
        <p className="text-sm text-[var(--text-secondary)]">
          Adjust text size, display contrast, sound feedback, spoken audio, and your keyboard layout.
          All preferences are saved automatically on this device.
        </p>
      </div>

      {/* Operating System */}
      <section className="space-y-4 pt-6 border-t border-[var(--border)]">
        <div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">Keyboard Type (Operating System)</h3>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Adjusts key names like Ctrl vs Command and Backspace vs Delete throughout lessons and shortcuts.
          </p>
        </div>
        <div className="inline-flex rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] p-1 gap-1">
          <button
            type="button"
            onClick={() => onUpdatePrefs({ os: 'windows' })}
            className={`px-4 py-2 rounded text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
              prefs.os === 'windows'
                ? 'bg-[var(--accent-bg)] text-[var(--accent-text)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Windows / PC Keyboard
          </button>
          <button
            type="button"
            onClick={() => onUpdatePrefs({ os: 'mac' })}
            className={`px-4 py-2 rounded text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
              prefs.os === 'mac'
                ? 'bg-[var(--accent-bg)] text-[var(--accent-text)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Mac Keyboard
          </button>
        </div>
      </section>

      {/* Text Size */}
      <section className="space-y-5 pt-6 border-t border-[var(--border)]">
        <div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">Text Size</h3>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Increase or decrease text size across menus, lessons, and buttons.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <div className="text-xs text-[var(--text-muted)] mb-2">Application Text Size</div>
            <div className="flex flex-wrap gap-2">
              {textSizes.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdatePrefs({ textSize: opt.id })}
                  className={`px-4 py-2 rounded-md border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    prefs.textSize === opt.id
                      ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)]'
                      : 'border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:border-[var(--text-secondary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs text-[var(--text-muted)] mb-2">Typing Exercise Word Size</div>
            <div className="flex flex-wrap gap-2">
              {typingSizes.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdatePrefs({ typingTextSize: opt.id })}
                  className={`px-4 py-2 rounded-md border text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    prefs.typingTextSize === opt.id
                      ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)]'
                      : 'border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:border-[var(--text-secondary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Display */}
      <section className="space-y-4 pt-6 border-t border-[var(--border)]">
        <div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">Display</h3>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Choose a color theme and visual comfort options.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onUpdatePrefs({ theme: 'dark' })}
            className={`px-4 py-2 rounded-md border text-sm font-medium transition-colors cursor-pointer ${
              prefs.theme === 'dark'
                ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)]'
                : 'border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-primary)]'
            }`}
          >
            Dark Mode (Default)
          </button>
          <button
            type="button"
            onClick={() => onUpdatePrefs({ theme: 'light' })}
            className={`px-4 py-2 rounded-md border text-sm font-medium transition-colors cursor-pointer ${
              prefs.theme === 'light'
                ? 'border-[var(--accent)] bg-[var(--accent-bg)] text-[var(--accent-text)]'
                : 'border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-primary)]'
            }`}
          >
            Light Mode
          </button>
        </div>

        <div className="space-y-3 pt-2">
          <label className="flex items-center justify-between gap-4 py-2 cursor-pointer">
            <div>
              <div className="text-sm font-medium text-[var(--text-primary)]">High Contrast Mode</div>
              <div className="text-xs text-[var(--text-secondary)]">
                Increases text contrast and border visibility.
              </div>
            </div>
            <input
              type="checkbox"
              checked={prefs.highContrast}
              onChange={(e) => onUpdatePrefs({ highContrast: e.target.checked })}
              className="w-5 h-5 accent-[var(--accent-bg)] cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-4 py-2 cursor-pointer">
            <div>
              <div className="text-sm font-medium text-[var(--text-primary)]">Reduced Motion</div>
              <div className="text-xs text-[var(--text-secondary)]">
                Minimizes animations and transitions across the interface.
              </div>
            </div>
            <input
              type="checkbox"
              checked={prefs.reducedMotion}
              onChange={(e) => onUpdatePrefs({ reducedMotion: e.target.checked })}
              className="w-5 h-5 accent-[var(--accent-bg)] cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-4 py-2 cursor-pointer">
            <div>
              <div className="text-sm font-medium text-[var(--text-primary)]">Larger Controls</div>
              <div className="text-xs text-[var(--text-secondary)]">
                Increases button and input field height for easier clicking and tapping.
              </div>
            </div>
            <input
              type="checkbox"
              checked={prefs.largerControls}
              onChange={(e) => onUpdatePrefs({ largerControls: e.target.checked })}
              className="w-5 h-5 accent-[var(--accent-bg)] cursor-pointer"
            />
          </label>
        </div>
      </section>

      {/* Sound Feedback */}
      <section className="space-y-4 pt-6 border-t border-[var(--border)]">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">Sound Feedback</h3>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Subtle audio cues when pressing keys or finishing a lesson.
            </p>
          </div>
          <button
            type="button"
            onClick={() => playKeySound('complete', { ...prefs, soundEnabled: true, completionSound: true })}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer whitespace-nowrap"
          >
            <Volume2 className="w-4 h-4" aria-hidden="true" />
            <span>Test Sound</span>
          </button>
        </div>

        <div className="space-y-3">
          <label className="flex items-center justify-between gap-4 py-1 cursor-pointer">
            <span className="text-sm font-medium text-[var(--text-primary)]">Enable Sound Feedback</span>
            <input
              type="checkbox"
              checked={prefs.soundEnabled}
              onChange={(e) => onUpdatePrefs({ soundEnabled: e.target.checked })}
              className="w-5 h-5 accent-[var(--accent-bg)] cursor-pointer"
            />
          </label>

          <div className="flex items-center justify-between gap-4 py-1">
            <label htmlFor="sound-volume" className="text-sm text-[var(--text-secondary)]">
              Volume: <span className="font-mono-typing text-[var(--text-primary)]">{Math.round(prefs.soundVolume * 100)}%</span>
            </label>
            <input
              id="sound-volume"
              type="range"
              min={0}
              max={100}
              value={Math.round(prefs.soundVolume * 100)}
              onChange={(e) => onUpdatePrefs({ soundVolume: Number(e.target.value) / 100 })}
              className="w-48 accent-[var(--accent-bg)] cursor-pointer"
            />
          </div>

          <label className="flex items-center justify-between gap-4 py-1 cursor-pointer">
            <span className="text-sm text-[var(--text-secondary)]">Correct key sound</span>
            <input
              type="checkbox"
              checked={prefs.correctSound}
              disabled={!prefs.soundEnabled}
              onChange={(e) => onUpdatePrefs({ correctSound: e.target.checked })}
              className="w-5 h-5 accent-[var(--accent-bg)] cursor-pointer disabled:opacity-40"
            />
          </label>

          <label className="flex items-center justify-between gap-4 py-1 cursor-pointer">
            <span className="text-sm text-[var(--text-secondary)]">Error key sound</span>
            <input
              type="checkbox"
              checked={prefs.errorSound}
              disabled={!prefs.soundEnabled}
              onChange={(e) => onUpdatePrefs({ errorSound: e.target.checked })}
              className="w-5 h-5 accent-[var(--accent-bg)] cursor-pointer disabled:opacity-40"
            />
          </label>

          <label className="flex items-center justify-between gap-4 py-1 cursor-pointer">
            <span className="text-sm text-[var(--text-secondary)]">Lesson completion sound</span>
            <input
              type="checkbox"
              checked={prefs.completionSound}
              disabled={!prefs.soundEnabled}
              onChange={(e) => onUpdatePrefs({ completionSound: e.target.checked })}
              className="w-5 h-5 accent-[var(--accent-bg)] cursor-pointer disabled:opacity-40"
            />
          </label>
        </div>
      </section>

      {/* Spoken Instructions */}
      <section className="space-y-4 pt-6 border-t border-[var(--border)]">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">Spoken Instructions</h3>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Read lesson instructions aloud using your device voice.
            </p>
          </div>
          {isSpeechSupported() && (
            <button
              type="button"
              onClick={() => speakText('Spoken instructions are ready. Take your time and practice comfortably.')}
              className="px-3 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer whitespace-nowrap"
            >
              Test Voice
            </button>
          )}
        </div>

        <label className="flex items-center justify-between gap-4 py-1 cursor-pointer">
          <div>
            <div className="text-sm font-medium text-[var(--text-primary)]">
              Read instructions aloud automatically
            </div>
            <div className="text-xs text-[var(--text-secondary)]">
              {isSpeechSupported()
                ? 'Automatically speaks new lesson steps when they appear.'
                : 'Text-to-speech is not available in this browser.'}
            </div>
          </div>
          <input
            type="checkbox"
            checked={prefs.spokenByDefault}
            disabled={!isSpeechSupported()}
            onChange={(e) => onUpdatePrefs({ spokenByDefault: e.target.checked })}
            className="w-5 h-5 accent-[var(--accent-bg)] cursor-pointer disabled:opacity-40"
          />
        </label>
      </section>

      {/* Progress Reset */}
      <section className="space-y-4 pt-6 border-t border-[var(--border)]">
        <div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">Saved Progress</h3>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Your completed lessons and typing history are saved locally on this device.
          </p>
        </div>

        {!confirmResetOpen ? (
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--incorrect)] hover:border-[var(--incorrect)] text-sm font-medium transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset All Progress</span>
            </button>
            {resetDoneMessage && (
              <span className="text-sm text-[var(--correct)]">
                Progress has been reset.
              </span>
            )}
          </div>
        ) : (
          <div className="p-4 rounded-lg border border-[var(--incorrect)]/50 bg-[var(--bg-secondary)] space-y-3">
            <p className="text-sm text-[var(--text-primary)]">
              Are you sure you want to clear your completed lessons and typing history? Your accessibility settings will be kept.
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-4 py-2 rounded-md bg-[var(--incorrect)] text-[#181A1B] text-sm font-semibold cursor-pointer"
              >
                Yes, Reset Progress
              </button>
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 rounded-md border border-[var(--border)] text-sm text-[var(--text-primary)] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
