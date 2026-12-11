/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AccessibilitySettings } from './components/AccessibilitySettings';
import { AppLayout } from './components/AppLayout';
import { Dashboard } from './components/Dashboard';
import { FreePlay } from './components/FreePlay';
import { InteractiveKeyboardPage } from './components/InteractiveKeyboardPage';
import { KeyboardShortcuts } from './components/KeyboardShortcuts';
import { KeyboardLessonsHub } from './components/lessons/KeyboardLessonsHub';
import { PracticeSandbox } from './components/PracticeSandbox';
import { TouchTypingMode } from './components/TouchTypingMode';
import {
  AccessibilityPreferences,
  AppSection,
  CharacterSprintRecord,
  FamiliarityLessonId,
  FingerTrainingRecord,
  OperatingSystem,
  TouchTypingLessonId,
  TypingAttempt,
  TypingTextSize,
  UserProgress,
} from './types';
import {
  loadPreferences,
  loadProgress,
  resetAllProgress,
  savePreferences,
  saveProgress,
} from './utils/storage';

export default function App() {
  const [prefs, setPrefs] = useState<AccessibilityPreferences>(() => loadPreferences());
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [activeSection, setActiveSection] = useState<AppSection>('home');
  const [activeFamiliarityLesson, setActiveFamiliarityLesson] = useState<FamiliarityLessonId>(
    () => loadProgress().lastFamiliarityLesson
  );
  const [activeTouchTypingLesson, setActiveTouchTypingLesson] = useState<TouchTypingLessonId>(
    () => loadProgress().lastTouchTypingLesson
  );
  const [focusMode, setFocusMode] = useState(false);

  // Sync accessibility preferences to <html> classes & data attributes
  useEffect(() => {
    const root = document.documentElement;
    if (prefs.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    if (prefs.highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }

    if (prefs.reducedMotion) {
      root.classList.add('reduced-motion');
    } else {
      root.classList.remove('reduced-motion');
    }

    if (prefs.largerControls) {
      root.classList.add('larger-controls');
    } else {
      root.classList.remove('larger-controls');
    }

    root.setAttribute('data-text-size', prefs.textSize);
    savePreferences(prefs);
  }, [prefs]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const updatePrefs = (patch: Partial<AccessibilityPreferences>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  };

  const handleChangeOs = (os: OperatingSystem) => {
    updatePrefs({ os });
  };

  const handleChangeTypingTextSize = (typingTextSize: TypingTextSize) => {
    updatePrefs({ typingTextSize });
  };

  const handleNavigate = (section: AppSection) => {
    setActiveSection(section);
    if (section !== 'touch-typing' && section !== 'free-play') {
      setFocusMode(false);
    }
  };

  const handleToggleSidebar = () => {
    setProgress((prev) => ({ ...prev, sidebarCollapsed: !prev.sidebarCollapsed }));
  };

  const handleOpenFamiliarityLesson = (lessonId: FamiliarityLessonId) => {
    setActiveFamiliarityLesson(lessonId);
    setProgress((prev) => ({ ...prev, lastFamiliarityLesson: lessonId }));
    setFocusMode(false);
    setActiveSection('familiarity');
  };

  const handleCompleteFamiliarityLesson = (lessonId: FamiliarityLessonId) => {
    setProgress((prev) => {
      const exists = prev.completedFamiliarityLessons.includes(lessonId);
      return {
        ...prev,
        completedFamiliarityLessons: exists
          ? prev.completedFamiliarityLessons
          : [...prev.completedFamiliarityLessons, lessonId],
        totalSessions: prev.totalSessions + 1,
      };
    });
  };

  const handleOpenTouchTypingLesson = (lessonId: TouchTypingLessonId) => {
    setActiveTouchTypingLesson(lessonId);
    setProgress((prev) => ({ ...prev, lastTouchTypingLesson: lessonId }));
    setActiveSection('touch-typing');
  };

  const handleSaveTouchTypingAttempt = (lessonId: TouchTypingLessonId, attempt: TypingAttempt) => {
    setProgress((prev) => {
      const completed = prev.completedTouchTypingLessons.includes(lessonId)
        ? prev.completedTouchTypingLessons
        : [...prev.completedTouchTypingLessons, lessonId];
      return {
        ...prev,
        completedTouchTypingLessons: completed,
        lastTouchTypingLesson: lessonId,
        totalSessions: prev.totalSessions + 1,
        attempts: lessonId === 'home-row-intro' ? prev.attempts : [...prev.attempts, attempt].slice(-50),
      };
    });
  };

  const handleRecordFreePlayAttempt = (attempt: TypingAttempt) => {
    setProgress((prev) => ({
      ...prev,
      totalSessions: prev.totalSessions + 1,
      attempts: [...prev.attempts, attempt].slice(-50),
    }));
  };

  const handleSaveCharacterSprintRecord = (record: CharacterSprintRecord) => {
    setProgress((prev) => ({
      ...prev,
      totalSessions: prev.totalSessions + 1,
      characterSprintHistory: [...(prev.characterSprintHistory || []), record].slice(-50),
    }));
  };

  const handleSaveFingerTrainingRecord = (record: FingerTrainingRecord) => {
    setProgress((prev) => ({
      ...prev,
      totalSessions: prev.totalSessions + 1,
      fingerTrainingHistory: [...(prev.fingerTrainingHistory || []), record].slice(-50),
    }));
  };

  const handleResetProgress = () => {
    const fresh = resetAllProgress();
    setProgress(fresh);
    setActiveFamiliarityLesson('finding-keys');
    setActiveTouchTypingLesson('home-row-intro');
  };

  return (
    <AppLayout
      activeSection={activeSection}
      onNavigate={handleNavigate}
      sidebarCollapsed={progress.sidebarCollapsed}
      onToggleSidebar={handleToggleSidebar}
      prefs={prefs}
      onChangeOs={handleChangeOs}
      onToggleTheme={() => updatePrefs({ theme: prefs.theme === 'dark' ? 'light' : 'dark' })}
      focusMode={focusMode}
      onExitFocusMode={() => setFocusMode(false)}
    >
      {activeSection === 'home' && (
        <Dashboard
          progress={progress}
          prefs={prefs}
          onNavigate={handleNavigate}
          onOpenFamiliarityLesson={handleOpenFamiliarityLesson}
          onOpenTouchTypingLesson={handleOpenTouchTypingLesson}
        />
      )}

      {activeSection === 'familiarity' && (
        <KeyboardLessonsHub
          activeLessonId={activeFamiliarityLesson}
          onSelectLesson={handleOpenFamiliarityLesson}
          onCompleteLesson={handleCompleteFamiliarityLesson}
          onStartTouchTyping={() => handleOpenTouchTypingLesson('home-row-intro')}
          progress={progress}
          prefs={prefs}
        />
      )}

      {activeSection === 'touch-typing' && (
        <TouchTypingMode
          activeLessonId={activeTouchTypingLesson}
          onSelectLesson={handleOpenTouchTypingLesson}
          onSaveAttempt={handleSaveTouchTypingAttempt}
          onSaveCharacterSprintRecord={handleSaveCharacterSprintRecord}
          onSaveFingerTrainingRecord={handleSaveFingerTrainingRecord}
          onReturnToDashboard={() => handleNavigate('home')}
          progress={progress}
          prefs={prefs}
          onChangeTypingTextSize={handleChangeTypingTextSize}
          focusMode={focusMode}
          onToggleFocusMode={() => setFocusMode((f) => !f)}
        />
      )}

      {activeSection === 'free-play' && (
        <FreePlay
          prefs={prefs}
          onChangeTypingTextSize={handleChangeTypingTextSize}
          focusMode={focusMode}
          onToggleFocusMode={() => setFocusMode((f) => !f)}
          onRecordAttempt={handleRecordFreePlayAttempt}
        />
      )}

      {activeSection === 'interactive-keyboard' && (
        <InteractiveKeyboardPage prefs={prefs} onChangeOs={handleChangeOs} />
      )}

      {activeSection === 'shortcuts' && (
        <KeyboardShortcuts prefs={prefs} onChangeOs={handleChangeOs} />
      )}

      {activeSection === 'sandbox' && <PracticeSandbox prefs={prefs} />}

      {activeSection === 'settings' && (
        <AccessibilitySettings
          prefs={prefs}
          onUpdatePrefs={updatePrefs}
          onResetProgress={handleResetProgress}
        />
      )}
    </AppLayout>
  );
}
