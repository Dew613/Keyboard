import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Command,
  Home,
  Keyboard,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  SlidersHorizontal,
  SquarePen,
  Sun,
  Type,
  X,
} from 'lucide-react';
import { AccessibilityPreferences, AppSection, OperatingSystem } from '../types';
import { InteractiveKeyboard } from './InteractiveKeyboard';

interface AppLayoutProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  prefs: AccessibilityPreferences;
  onChangeOs: (os: OperatingSystem) => void;
  onToggleTheme: () => void;
  focusMode?: boolean;
  onExitFocusMode?: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: AppSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  experience?: 'learning' | 'typing';
}[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'familiarity', label: 'Getting to Know Your Keyboard', icon: BookOpen, experience: 'learning' },
  { id: 'touch-typing', label: 'Learn to Touch Type', icon: Type, experience: 'typing' },
  { id: 'free-play', label: 'Free Play', icon: Play, experience: 'typing' },
  { id: 'interactive-keyboard', label: 'Interactive Keyboard', icon: Keyboard },
  { id: 'shortcuts', label: 'Keyboard Shortcuts', icon: Command },
  { id: 'sandbox', label: 'Practice Sandbox', icon: SquarePen },
  { id: 'settings', label: 'Accessibility & Settings', icon: SlidersHorizontal },
];

export const SECTION_LABELS: Record<AppSection, string> = {
  home: 'Home',
  familiarity: 'Getting to Know Your Keyboard',
  'touch-typing': 'Learn to Touch Type',
  'free-play': 'Free Play',
  'interactive-keyboard': 'Interactive Keyboard',
  shortcuts: 'Keyboard Shortcuts',
  sandbox: 'Practice Sandbox',
  settings: 'Accessibility & Settings',
};

export const AppLayout: React.FC<AppLayoutProps> = ({
  activeSection,
  onNavigate,
  sidebarCollapsed,
  onToggleSidebar,
  prefs,
  onChangeOs,
  onToggleTheme,
  focusMode = false,
  onExitFocusMode,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [floatingKbOpen, setFloatingKbOpen] = useState(false);
  const [livePressed, setLivePressed] = useState<Set<string>>(new Set());
  const [liveShift, setLiveShift] = useState(false);
  const [liveCaps, setLiveCaps] = useState(false);

  // Track live keyboard events only when floating keyboard drawer is open
  useEffect(() => {
    if (!floatingKbOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      setLivePressed((prev) => {
        const next = new Set(prev);
        next.add(e.code);
        return next;
      });
      setLiveShift(e.shiftKey);
      if (typeof e.getModifierState === 'function') {
        setLiveCaps(e.getModifierState('CapsLock'));
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      setLivePressed((prev) => {
        const next = new Set(prev);
        next.delete(e.code);
        return next;
      });
      setLiveShift(e.shiftKey);
      if (typeof e.getModifierState === 'function') {
        setLiveCaps(e.getModifierState('CapsLock'));
      }
    };

    const handleBlur = () => {
      setLivePressed(new Set());
      setLiveShift(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [floatingKbOpen]);

  const handleNavClick = (section: AppSection) => {
    onNavigate(section);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-[var(--bg-main)] text-[var(--text-primary)]">
      {/* Desktop Collapsible Left Sidebar */}
      {!focusMode && (
        <aside
          aria-label="Primary navigation"
          className={`hidden lg:flex flex-col shrink-0 border-r border-[var(--border)] bg-[var(--bg-secondary)] transition-[width] duration-200 ${
            sidebarCollapsed ? 'w-[72px]' : 'w-[272px]'
          }`}
        >
          <div className="h-16 px-4 flex items-center justify-between border-b border-[var(--border)]">
            {!sidebarCollapsed && (
              <button
                type="button"
                onClick={() => handleNavClick('home')}
                className="flex items-center gap-2.5 text-left cursor-pointer"
              >
                <span className="w-7 h-7 rounded bg-[var(--accent-bg)] text-[var(--accent-text)] flex items-center justify-center font-mono-typing font-bold text-sm">
                  K
                </span>
                <span className="font-mono-typing font-semibold tracking-tight text-lg text-[var(--text-primary)] whitespace-nowrap">
                  keyboard
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={onToggleSidebar}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className={`p-2 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)] transition-colors cursor-pointer ${
                sidebarCollapsed ? 'mx-auto' : ''
              }`}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="w-5 h-5" />
              ) : (
                <PanelLeftClose className="w-5 h-5" />
              )}
            </button>
          </div>

          <nav className="flex-1 py-4 px-2.5 flex flex-col gap-1 overflow-y-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  title={sidebarCollapsed ? item.label : undefined}
                  aria-label={item.label}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer text-left ${
                    isActive
                      ? 'bg-[var(--bg-card)] text-[var(--accent)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]/60'
                  } ${sidebarCollapsed ? 'justify-center px-0' : ''}`}
                >
                  <Icon
                    className={`w-5 h-5 shrink-0 ${
                      isActive ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]'
                    }`}
                  />
                  {!sidebarCollapsed && (
                    <span className="truncate">{item.label}</span>
                  )}
                  {sidebarCollapsed && (
                    <span
                      role="tooltip"
                      className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity absolute left-full ml-2.5 px-2.5 py-1.5 rounded bg-[var(--bg-card)] border border-[var(--border)] text-xs text-[var(--text-primary)] whitespace-nowrap z-50"
                    >
                      {item.label}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {!sidebarCollapsed && (
            <div className="p-4 border-t border-[var(--border)] space-y-3">
              <div>
                <div className="text-xs text-[var(--text-muted)] mb-1.5">Theme</div>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-md bg-[var(--bg-main)] border border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => {
                      if (prefs.theme !== 'dark') onToggleTheme();
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 py-1.5 px-2 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      prefs.theme === 'dark'
                        ? 'bg-[var(--bg-card)] text-[var(--accent)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Dark</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (prefs.theme !== 'light') onToggleTheme();
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 py-1.5 px-2 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      prefs.theme === 'light'
                        ? 'bg-[var(--bg-card)] text-[var(--accent)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Light</span>
                  </button>
                </div>
              </div>

              <div>
                <div className="text-xs text-[var(--text-muted)] mb-1.5">Keyboard Layout</div>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-md bg-[var(--bg-main)] border border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => onChangeOs('windows')}
                    className={`py-1.5 px-2 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      prefs.os === 'windows'
                        ? 'bg-[var(--bg-card)] text-[var(--accent)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    Windows
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeOs('mac')}
                    className={`py-1.5 px-2 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      prefs.os === 'mac'
                        ? 'bg-[var(--bg-card)] text-[var(--accent)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    Mac
                  </button>
                </div>
              </div>
            </div>
          )}
        </aside>
      )}

      {/* Mobile / Tablet Slide-out Navigation Drawer */}
      {mobileMenuOpen && !focusMode && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside
            aria-label="Mobile navigation"
            className="relative w-72 max-w-[85vw] bg-[var(--bg-secondary)] border-r border-[var(--border)] flex flex-col h-full z-10"
          >
            <div className="h-16 px-4 flex items-center justify-between border-b border-[var(--border)]">
              <span className="font-mono-typing font-semibold text-lg text-[var(--text-primary)]">
                keyboard
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 py-4 px-3 flex flex-col gap-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`flex items-center gap-3 px-3 py-3 rounded-md text-sm font-medium transition-colors cursor-pointer text-left ${
                      isActive
                        ? 'bg-[var(--bg-card)] text-[var(--accent)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-[var(--border)] space-y-3">
              <div>
                <div className="text-xs text-[var(--text-muted)] mb-1.5">Theme</div>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-md bg-[var(--bg-main)] border border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => {
                      if (prefs.theme !== 'dark') onToggleTheme();
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded text-xs font-medium cursor-pointer ${
                      prefs.theme === 'dark' ? 'bg-[var(--bg-card)] text-[var(--accent)]' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Dark</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (prefs.theme !== 'light') onToggleTheme();
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded text-xs font-medium cursor-pointer ${
                      prefs.theme === 'light' ? 'bg-[var(--bg-card)] text-[var(--accent)]' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Light</span>
                  </button>
                </div>
              </div>

              <div>
                <div className="text-xs text-[var(--text-muted)] mb-1.5">Keyboard Layout</div>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-md bg-[var(--bg-main)] border border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => onChangeOs('windows')}
                    className={`py-2 px-2 rounded text-xs font-medium cursor-pointer ${
                      prefs.os === 'windows' ? 'bg-[var(--bg-card)] text-[var(--accent)]' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    Windows
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeOs('mac')}
                    className={`py-2 px-2 rounded text-xs font-medium cursor-pointer ${
                      prefs.os === 'mac' ? 'bg-[var(--bg-card)] text-[var(--accent)]' : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    Mac
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Minimalist Header */}
        {focusMode ? (
          <header className="h-14 px-6 flex items-center justify-between">
            <button
              type="button"
              onClick={onExitFocusMode}
              className="text-sm font-mono-typing text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              keyboard
            </button>
            <button
              type="button"
              onClick={onExitFocusMode}
              className="px-3 py-1.5 rounded-md text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border)] hover:border-[var(--text-secondary)] transition-colors cursor-pointer whitespace-nowrap"
            >
              Show Navigation
            </button>
          </header>
        ) : (
          <header className="h-16 px-4 sm:px-8 border-b border-[var(--border)] flex items-center justify-between gap-4 bg-[var(--bg-main)]">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-2 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('home')}
                className="lg:hidden font-mono-typing font-semibold text-base text-[var(--text-primary)] whitespace-nowrap shrink-0 cursor-pointer"
              >
                keyboard
              </button>
              <span className="hidden sm:inline text-[var(--text-muted)] lg:hidden">/</span>
              <h1 className="text-sm sm:text-base font-medium text-[var(--text-primary)] truncate">
                {SECTION_LABELS[activeSection]}
              </h1>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={prefs.theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                title={prefs.theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[var(--border)] bg-[var(--bg-secondary)] text-xs sm:text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {prefs.theme === 'dark' ? (
                  <>
                    <Sun className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                    <span className="hidden sm:inline">Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                    <span className="hidden sm:inline">Dark</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleNavClick('home')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeSection === 'home'
                    ? 'text-[var(--accent)] bg-[var(--bg-secondary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
                }`}
              >
                <Home className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Home</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavClick('settings')}
                aria-label="Accessibility and Settings"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeSection === 'settings'
                    ? 'text-[var(--accent)] bg-[var(--bg-secondary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Accessibility</span>
              </button>
            </div>
          </header>
        )}

        <main className="flex-1 w-full max-w-[1160px] mx-auto px-4 sm:px-8 py-6 sm:py-10">
          {children}
        </main>
      </div>

      {/* Floating Keyboard Toggle Button (hidden on dedicated interactive keyboard page or active focus mode) */}
      {!focusMode && activeSection !== 'interactive-keyboard' && (
        <div className="fixed bottom-5 right-5 z-40">
          <button
            type="button"
            onClick={() => setFloatingKbOpen((v) => !v)}
            aria-label={floatingKbOpen ? 'Hide live keyboard' : 'Show live keyboard'}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent)] text-xs sm:text-sm font-medium transition-colors cursor-pointer"
          >
            <Keyboard className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
            <span>{floatingKbOpen ? 'Hide Keyboard' : 'Keyboard'}</span>
          </button>
        </div>
      )}

      {/* Floating Live Keyboard Drawer */}
      {floatingKbOpen && !focusMode && activeSection !== 'interactive-keyboard' && (
        <div
          role="dialog"
          aria-label="Floating live visual keyboard"
          className="fixed bottom-16 right-4 left-4 lg:left-auto lg:w-[780px] z-40 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] p-4 shadow-lg"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-[var(--text-primary)]">
                Live Visual Keyboard ({prefs.os === 'mac' ? 'Mac' : 'Windows'})
              </span>
              <span className="text-xs text-[var(--text-secondary)]">
                Press any physical key to see it light up
              </span>
            </div>
            <button
              type="button"
              onClick={() => setFloatingKbOpen(false)}
              aria-label="Close floating keyboard"
              className="p-1.5 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <InteractiveKeyboard
            os={prefs.os}
            pressedCodes={livePressed}
            shiftActive={liveShift}
            capsLockActive={liveCaps}
            showFunctionRow={false}
            scale="compact"
          />
        </div>
      )}
    </div>
  );
};
