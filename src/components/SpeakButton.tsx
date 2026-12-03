import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { isSpeechSupported, speakText, stopSpeaking } from '../utils/speech';

interface SpeakButtonProps {
  text: string;
  autoSpeak?: boolean;
  label?: string;
}

export const SpeakButton: React.FC<SpeakButtonProps> = ({
  text,
  autoSpeak = false,
  label = 'Read aloud',
}) => {
  const [speaking, setSpeaking] = useState(false);
  const supported = isSpeechSupported();

  useEffect(() => {
    if (autoSpeak && supported && text) {
      setSpeaking(true);
      speakText(text, () => setSpeaking(false));
    }
    return () => {
      if (autoSpeak) stopSpeaking();
    };
  }, [text, autoSpeak, supported]);

  if (!supported) return null;

  const handleToggle = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
    } else {
      setSpeaking(true);
      speakText(text, () => setSpeaking(false));
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={speaking ? 'Stop reading aloud' : label}
      title={speaking ? 'Stop reading aloud' : label}
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
    >
      {speaking ? (
        <>
          <VolumeX className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
          <span>Stop Audio</span>
        </>
      ) : (
        <>
          <Volume2 className="w-4 h-4" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
};
