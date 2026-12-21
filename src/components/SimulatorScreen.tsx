import { useState, useEffect, useRef, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MonitoredApp, MemoryItem, AppTone, FocusModeState, ActiveCountdownState } from '../types';
import { Smartphone, Sparkles, Play, RotateCcw, ArrowLeft, Send, CheckCircle2, AlertTriangle, MessageSquare, Heart, Clock, Compass, Zap } from 'lucide-react';
import DynamicIcon from './DynamicIcon';
import { INTERRUPT_COPY, getAnchorReminderCopy, getContextualToneCopy, getFocusModeAlertCopy } from '../toneData';

interface SimulatorScreenProps {
  monitoredApps: MonitoredApp[];
  appTone: AppTone;
  focusMode: FocusModeState;
  overlayPermissionEnabled: boolean;
  onAddMemory: (text: string, sourceApp: string) => void;
  onNavigateToTab: (tab: 'home' | 'memory' | 'chores' | 'settings' | 'simulator') => void;
  isNightActive: boolean;
  onTrackBehavior?: (type: 'interrupt' | 'meantToBeHere' | 'mentalBreak' | 'anchorCreated', appName?: string) => void;
  onNavigateToSettingsSubTab?: (subTab: 'apps' | 'routines' | 'tone' | 'permissions' | 'data' | 'info', dataSubTab?: 'overview' | 'nightmares' | 'mood_feelings' | 'communication' | 'permission_slips') => void;
}

// Creative mock content for social media feeds, keeping it cozy and peaceful
const MOCK_FEEDS: Record<string, Array<{ user: string; content: string; likes: string; tag: string }>> = {
  Instagram: [
    { user: 'cozy_spaces', content: 'Morning light through a clean window. Cozy blankets and a warm tea.', likes: '1.2k', tag: 'interior' },
    { user: 'plant_parent_alice', content: 'My monstera just popped a brand new leaf! Look at that soft sage green.', likes: '948', tag: 'houseplants' },
    { user: 'baking_therapy', content: 'Slow-motion garlic bread butter melting. Sound up for the absolute crunch.', likes: '4.5k', tag: 'bread' },
  ],
  TikTok: [
    { user: '@quiet_journaling', content: 'POV: You decided to close the feed and go paint one small leaf with watercolor. Here is your sign.', likes: '12.8k', tag: 'creative' },
    { user: '@asmr_gardening', content: 'Trimming dried twigs from a bonsai tree. Crisp shears sound. Very peaceful.', likes: '54.2k', tag: 'satisfying' },
    { user: '@nature_sounds', content: 'Rain falling gently on giant green lotus pads in Kyoto. Take a deep breath.', likes: '110k', tag: 'soothing' },
  ],
  YouTube: [
    { user: 'Forest Cabin Vibes', content: '3 Hours of Rain and Gentle Fireplace Crackle in a Redwood Cabin (No Ads/Relaxation)', likes: '98k', tag: 'ambient' },
    { user: 'Study With Me', content: '25-Minute Pomodoro Session with Soft Lo-Fi Beats and Steaming Tea', likes: '12k', tag: 'focus' },
    { user: 'The Honest Guide', content: 'How to organize one single drawer when you feel completely overwhelmed', likes: '3.4k', tag: 'adhd_help' },
  ],
  Reddit: [
    { user: 'u/nature_lover', content: 'What is the most soothing sound you heard this week? For me, it is the mourning doves.', likes: '240', tag: 'r/casual' },
    { user: 'u/gentle_soul', content: 'Friendly reminder: You do not need to prove anything to anyone today. Just being here is perfect.', likes: '1.1k', tag: 'r/mindful' },
  ],
};

export default function SimulatorScreen({
  monitoredApps,
  appTone,
  focusMode,
  overlayPermissionEnabled,
  onAddMemory,
  onNavigateToTab,
  isNightActive,
  onTrackBehavior,
  onNavigateToSettingsSubTab,
}: SimulatorScreenProps) {
  const [selectedApp, setSelectedApp] = useState<MonitoredApp | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(15);
  const [initialTimerSeconds, setInitialTimerSeconds] = useState(15);
  const [isSpeedRun, setIsSpeedRun] = useState(true); // Default to fast test mode so users don't wait 15 mins!
  const [elapsedSeconds, setElapsedSeconds] = useState(0); // Count UP elapsed time
  const [simulatedHour, setSimulatedHour] = useState(() => new Date().getHours()); // Simulated time-of-day

  // Task Anchor states
  const [selectedAppToLaunch, setSelectedAppToLaunch] = useState<MonitoredApp | null>(null);
  const [showAnchorSetup, setShowAnchorSetup] = useState(false);
  const [taskAnchorInput, setTaskAnchorInput] = useState('');
  const [taskAnchor, setTaskAnchor] = useState('');
  
  // Timer state
  const [showPrompt, setShowPrompt] = useState(false);
  const [promptStage, setPromptStage] = useState<1 | 2>(1); // Stage 1: first check, Stage 2: after first snooze
  const [snoozeCount, setSnoozeCount] = useState(0);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  // Take me back to that inputs
  const [showMemoryInput, setShowMemoryInput] = useState(false);
  const [memoryText, setMemoryText] = useState('');

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const phoneViewportRef = useRef<HTMLDivElement>(null);


  // Clear timers on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Handle active simulation countdown
  useEffect(() => {
    if (isSimulating && secondsRemaining > 0 && !showPrompt) {
      timerRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isSimulating, secondsRemaining, showPrompt]);

  // When timer reaches 0 during simulation, safely trigger interrupt outside of state reconciliation
  useEffect(() => {
    if (isSimulating && secondsRemaining === 0 && !showPrompt) {
      triggerInterrupt();
    }
  }, [isSimulating, secondsRemaining, showPrompt]);

  const handleInitiateSimulation = (app: MonitoredApp) => {
    setSelectedAppToLaunch(app);
    setTaskAnchorInput('');
    setShowAnchorSetup(true);
  };

  // Helper to read active countdown state from localStorage
  const getActiveCountdownState = (): ActiveCountdownState | null => {
    const saved = localStorage.getItem('gentle_active_running_countdown_step');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.isActive) return parsed;
      } catch (e) {}
    }
    return null;
  };

  const handleStartSimulation = (app: MonitoredApp) => {
    setSelectedApp(app);
    // Determine countdown length
    // If Countdown Planner has an active running countdown step, shorten interrupt window significantly
    const activeCountdown = getActiveCountdownState();
    let seconds = 0;
    if (activeCountdown) {
      seconds = isSpeedRun ? 3 : 120; // 3s in speedrun mode, 2 mins in real mode during live countdown
    } else {
      seconds = isSpeedRun
        ? (focusMode.isActive ? 4 : 12)
        : (focusMode.isActive ? Math.ceil((app.checkInMinutes * 60) / 4) : app.checkInMinutes * 60);
    }

    setInitialTimerSeconds(seconds);
    setSecondsRemaining(seconds);
    setElapsedSeconds(0); // Reset count-up elapsed timer
    setIsSimulating(true);
    setShowPrompt(false);
    setPromptStage(1);
    setSnoozeCount(0);
    setFeedbackMessage(null);
    setShowMemoryInput(false);
    setMemoryText('');
    setShowAnchorSetup(false);
  };

  const triggerInterrupt = () => {
    setShowPrompt(true);
    if (selectedApp && onTrackBehavior) {
      onTrackBehavior('interrupt', selectedApp.name);
    }
  };

  const handleExitSimulation = () => {
    setIsSimulating(false);
    setSelectedApp(null);
    setShowPrompt(false);
    setFeedbackMessage(null);
    setTaskAnchor('');
  };

  // Option 1: "I meant to be here" (15m snooze)
  const handleImeantToBeHere = () => {
    const baseSnooze = isSpeedRun ? 8 : 15 * 60;
    const snoozeTime = focusMode.isActive ? Math.ceil(baseSnooze / 4) : baseSnooze;

    setInitialTimerSeconds(snoozeTime);
    setSecondsRemaining(snoozeTime);
    setElapsedSeconds(0); // Reset elapsed count up on snooze
    setShowPrompt(false);
    setSnoozeCount((prev) => prev + 1);
    setPromptStage(2); // Next prompt will be softer/stage 2
    
    if (onTrackBehavior) {
      onTrackBehavior('meantToBeHere');
    }

    setFeedbackMessage(
      focusMode.isActive
        ? "Focus Mode snooze. Stay aware!"
        : "Snoozed for 15 minutes. Enjoy your time, completely guilt-free."
    );
    setTimeout(() => setFeedbackMessage(null), 4000);
  };

  // Option 2: "Just taking a mental break" (20-30m snooze)
  const handleMentalBreak = () => {
    const baseSnooze = isSpeedRun ? 12 : 25 * 60;
    const snoozeTime = focusMode.isActive ? Math.ceil(baseSnooze / 4) : baseSnooze;

    setInitialTimerSeconds(snoozeTime);
    setSecondsRemaining(snoozeTime);
    setElapsedSeconds(0); // Reset elapsed count up on snooze
    setShowPrompt(false);
    setSnoozeCount((prev) => prev + 1);
    setPromptStage(2);
    
    if (onTrackBehavior) {
      onTrackBehavior('mentalBreak');
    }

    setFeedbackMessage(
      focusMode.isActive
        ? "Focus Mode snooze. Stay aware!"
        : "Mental breaks are necessary. Rest your mind, no judgment here."
    );
    setTimeout(() => setFeedbackMessage(null), 4000);
  };

  // Option 3: "Take me back to that"
  const handleTakeMeBackToThat = () => {
    setShowMemoryInput(true);
  };

  const handleSaveIntentionSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;

    if (memoryText.trim()) {
      // Add to memories global state
      onAddMemory(memoryText.trim(), `${selectedApp.name} Anchor`);
      if (onTrackBehavior) {
        onTrackBehavior('anchorCreated');
      }
      
      // Reset and send user to the Memory Screen!
      setIsSimulating(false);
      setSelectedApp(null);
      setShowPrompt(false);
      setShowMemoryInput(false);
      
      // Redirect to Memory tab
      onNavigateToTab('memory');
    } else {
      // If empty, just close simulation gently without forcing a memory entry
      setIsSimulating(false);
      setSelectedApp(null);
      setShowPrompt(false);
      setShowMemoryInput(false);
    }
  };

  // Format countdown text beautifully
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const formatElapsedTime = (sec: number) => {
    if (sec < 60) {
      return `${sec}s`;
    }
    const mins = Math.floor(sec / 60);
    return `${mins}m`;
  };

  // Progress percent calculation
  const progressPercent = ((initialTimerSeconds - secondsRemaining) / initialTimerSeconds) * 100;

  // Use general fallback app if configured list is empty
  const activeApps = monitoredApps.length > 0 ? monitoredApps : [];

  return (
    <div className="space-y-6">
      {/* Informative header explaining the simulation */}
      {!isSimulating && (
        <div className="space-y-3 animate-fade-in">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-[#2c3e2b] flex items-center gap-2">
              <Smartphone className="text-[#c27052]" size={22} />
              Focus Shield Simulator
            </h2>
            <p className="text-xs text-[#5a6a59] leading-relaxed">
              See exactly how Gentle Reminder operates on your phone. Start a simulation below to open a social app. When the timer check-in ticks down, a warm, non-judgmental prompt will gently nudge you back to yourself.
            </p>
          </div>

          {/* Focus Mode active indicator */}
          {focusMode.isActive && (
            <motion.div
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-[#fffcf0] border border-[#f5e3b5] p-4 rounded-2xl flex items-center justify-between text-[#856404] text-xs gap-3 shadow-3xs"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-[#fff5cc] text-[#b28900] rounded-xl flex items-center justify-center shrink-0">
                  <Zap size={16} className="animate-pulse" />
                </div>
                <div>
                  <h5 className="font-bold">Focus Mode Active: "{focusMode.task}"</h5>
                  <p className="text-[11px] text-[#8a722e]">Simulated app check-ins will fire <strong>4x faster</strong> and use <strong>assertive focus shield alerts</strong>!</p>
                </div>
              </div>
              <span className="font-mono text-sm font-bold bg-[#fff5cc] px-2.5 py-1 rounded-lg shrink-0">
                {formatTime(focusMode.secondsRemaining)}
              </span>
            </motion.div>
          )}
        </div>
      )}

      {/* Simulator setup area */}
      {!isSimulating ? (
        <div className="space-y-4">
          {/* Quick toggle for speed test & Time-of-Day */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="bg-[#fcf8f2] p-4 rounded-2xl border border-[#f3e9da] flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-[#c27052] flex items-center gap-1.5 uppercase tracking-wider">
                  <Sparkles size={13} />
                  Speed-Test Mode
                </h4>
                <p className="text-[11px] text-[#5a6a59] leading-relaxed">
                  Fast 12s checks so you can test interrupts instantly!
                </p>
              </div>
              <button
                onClick={() => setIsSpeedRun(!isSpeedRun)}
                className={`p-1.5 px-4 rounded-full text-[11px] font-bold border transition-all cursor-pointer shrink-0 ${
                  isSpeedRun
                    ? 'bg-[#d98a6c] border-[#d98a6c] text-white'
                    : 'bg-white border-[#f1ede4] text-[#7e8c7d]'
                }`}
                id="btn-toggle-speed-test"
              >
                {isSpeedRun ? 'On (12s)' : 'Off (Real)'}
              </button>
            </div>

            <div className="bg-[#f2f5f7] p-4 rounded-2xl border border-[#d6dfe2] flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold text-[#3c5a66] flex items-center gap-1.5 uppercase tracking-wider">
                  <Clock size={13} />
                  Time-of-Day Test
                </h4>
                <p className="text-[11px] text-[#52646c] leading-relaxed">
                  Softer late night, focused work hours.
                </p>
              </div>
              <select
                value={simulatedHour}
                onChange={(e) => setSimulatedHour(parseInt(e.target.value))}
                className="p-1.5 px-4 rounded-full text-[11px] font-bold border border-[#c3cfd4] bg-white text-[#3c5a66] outline-hidden cursor-pointer shrink-0"
              >
                <option value={10}>Work (10 AM)</option>
                <option value={14}>Standard (2 PM)</option>
                <option value={22}>Night (10 PM)</option>
              </select>
            </div>
          </div>

          {showAnchorSetup && selectedAppToLaunch ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-5 rounded-3xl border border-[#f1ede4] shadow-xs space-y-4"
              id="anchor-setup-card"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 bg-[#fbf0eb] text-[#d98a6c] rounded-2xl flex items-center justify-center shrink-0">
                  <Compass size={20} className="animate-spin" style={{ animationDuration: '15s' }} />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#2c3e2b]">Set a Task Anchor (Optional)</h3>
                  <p className="text-[11px] text-[#7e8c7d]">
                    Giving your visit to <strong>{selectedAppToLaunch.name}</strong> an anchor helps you step away.
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-1">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#5a6a59] uppercase tracking-wider">What is your quick 2-minute intention?</label>
                  <input
                    type="text"
                    value={taskAnchorInput}
                    onChange={(e) => setTaskAnchorInput(e.target.value)}
                    placeholder="e.g., Reply to Sarah, look up that dinner recipe..."
                    className="w-full p-3 rounded-2xl border border-[#ede9dc] bg-[#fbfaf5] text-sm text-[#2c3e2b] placeholder-[#aba595] focus:outline-hidden focus:border-[#d98a6c] transition-colors font-medium"
                    id="input-task-anchor"
                    maxLength={100}
                    autoFocus
                  />
                </div>

                {/* Preset intentions */}
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {[
                    'Reply to Sarah\'s text',
                    'Check bus/train times',
                    'Look up dinner recipe',
                    'Quick 2-min brain break',
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setTaskAnchorInput(preset)}
                      className="px-3 py-1 bg-[#fbfaf5] hover:bg-[#ede9dc] text-[10.5px] text-[#5a6a59] font-semibold rounded-lg border border-[#ede9dc] transition-all cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#fbf9f6] gap-2">
                  <button
                    onClick={() => {
                      setShowAnchorSetup(false);
                      setSelectedAppToLaunch(null);
                    }}
                    className="px-4 py-1.5 bg-white hover:bg-[#fbfaf5] border border-[#f1ede4] text-[#aba595] hover:text-[#7e8c7d] text-[11px] font-bold rounded-full transition-all cursor-pointer"
                  >
                    Cancel
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setTaskAnchor('');
                        handleStartSimulation(selectedAppToLaunch);
                      }}
                      className="px-4 py-1.5 bg-white hover:bg-[#fbfaf5] border border-[#ede9dc] text-[#5a6a59] text-[11px] font-bold rounded-full transition-all cursor-pointer"
                    >
                      Skip Anchor
                    </button>

                    <button
                      onClick={() => {
                        const anchorText = taskAnchorInput.trim();
                        setTaskAnchor(anchorText);
                        if (anchorText && onAddMemory) {
                          onAddMemory(anchorText, `${selectedAppToLaunch.name} Pre-Launch Anchor`);
                        }
                        if (anchorText && onTrackBehavior) {
                          onTrackBehavior('anchorCreated');
                        }
                        handleStartSimulation(selectedAppToLaunch);
                      }}
                      className="px-5 py-2 bg-[#c27052] hover:bg-[#a65d43] active:bg-[#8a4a34] text-white text-xs font-extrabold rounded-full shadow-md transition-all cursor-pointer active:scale-95 flex items-center gap-1.5"
                    >
                      <span>Launch {selectedAppToLaunch.name} ✓</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-[#7e8c7d] uppercase tracking-wider">
                Choose an app to launch:
              </h3>

              {activeApps.length === 0 ? (
                <div className="p-6 text-center bg-white rounded-3xl border border-[#f1ede4]">
                  <p className="text-sm text-[#7e8c7d] mb-3">No monitored apps in settings.</p>
                  <button
                    onClick={() => onNavigateToTab('settings')}
                    className="px-5 py-2.5 bg-[#8ba88f] hover:bg-[#6b846f] text-white font-semibold text-xs rounded-full transition-colors"
                  >
                    Configure Monitored Apps
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" id="simulator-app-select-grid">
                  {activeApps.map((app) => (
                    <motion.button
                      key={app.id}
                      whileHover={{ scale: 1.01, y: -2 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => handleInitiateSimulation(app)}
                      className="p-4 bg-white rounded-2xl border border-[#f1ede4] hover:border-[#d98a6c] text-left transition-all flex items-center justify-between cursor-pointer focus:outline-hidden"
                      id={`btn-simulate-app-${app.id}`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                            app.category === 'short-form'
                              ? 'bg-[#e6ede8] text-[#58735c]'
                              : 'bg-[#fbf0eb] text-[#c27052]'
                          }`}
                        >
                          <DynamicIcon name={app.iconName} size={20} />
                        </div>
                        <div>
                          <h4 className="font-bold text-sm text-[#2c3e2b]">{app.name}</h4>
                          <p className="text-[10px] text-[#7e8c7d]">
                            Timer: {isSpeedRun ? '12 sec test' : `${app.checkInMinutes} min`}
                          </p>
                        </div>
                      </div>
                      <div className="p-2 bg-[#fbfaf5] group-hover:bg-[#fbf0eb] rounded-xl text-[#7e8c7d] transition-colors">
                        <Play size={14} className="fill-[#7e8c7d]" />
                      </div>
                    </motion.button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="pt-4 mt-6 border-t border-[#edeae1] dark:border-[#2d1e1b] flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#7e8c7d] dark:text-[#a89284]">Looking for your intervention history & distraction logs?</span>
            <button
              type="button"
              onClick={() => onNavigateToSettingsSubTab?.('data', 'overview')}
              className="px-3.5 py-1.5 bg-[#8ba88f]/10 hover:bg-[#8ba88f]/20 text-[#2c3e2b] dark:text-[#f4e2c6] text-xs font-bold rounded-full transition-all flex items-center gap-1.5 cursor-pointer border border-[#8ba88f]/30"
              id="btn-link-simulator-data-patterns"
            >
              <span>My Focus & Interruption Data &rarr;</span>
            </button>
          </div>
        </div>
      ) : (
        /* ACTIVE APP SIMULATION DEVICE MOCKUP */
        <div className="flex justify-center" id="active-simulation-viewport">
          <div className="w-full max-w-sm bg-[#161a16] p-4.5 rounded-[44px] border-[10px] border-[#2d332d] shadow-2xl relative overflow-hidden flex flex-col h-[540px]">
            {/* Phone Ear Speaker / Camera Notch */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-[#2d332d] rounded-b-2xl z-40 flex justify-center items-center">
              <div className="w-12 h-1 bg-[#1c221c] rounded-full" />
            </div>

            {/* Custom Interactive Status Bar */}
            <div className="flex justify-between items-center text-[10px] font-bold text-gray-400 px-4 pt-1 pb-3 z-30 select-none">
              <span>9:41</span>
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] bg-neutral-800 text-neutral-300 px-1 py-0.5 rounded-sm">LTE</span>
                <span className="inline-block w-4 h-2 bg-neutral-400 rounded-xs" />
              </div>
            </div>

            {/* Simulated Live Toast Feedback messages */}
            <AnimatePresence>
              {feedbackMessage && (
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="absolute top-12 left-4 right-4 bg-[#fbfaf5] border border-[#ede9dc] text-[#58735c] text-xs font-semibold p-3 rounded-xl shadow-lg z-50 flex items-center gap-2"
                >
                  <CheckCircle2 size={16} className="text-[#8ba88f] shrink-0" />
                  <span>{feedbackMessage}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Simulating App Container */}
            <div ref={phoneViewportRef} className="flex-1 bg-[#faf8f4] rounded-[28px] overflow-hidden flex flex-col relative z-20">
              
              {/* Floating draggable Focus Watch overlay badge (Simulated Android feature) */}
              {overlayPermissionEnabled && (
                <motion.div
                  drag
                  dragConstraints={phoneViewportRef}
                  dragElastic={0.1}
                  dragMomentum={false}
                  className={`absolute bottom-16 right-4 text-[10.5px] font-extrabold py-2 px-3.5 rounded-full shadow-lg cursor-grab active:cursor-grabbing z-40 flex flex-col items-center gap-1 select-none border ${
                    focusMode.isActive
                      ? 'bg-[#fff5f2] text-[#c27052] border-[#c27052] animate-pulse'
                      : taskAnchor
                      ? 'bg-[#fffcf9] text-[#d98a6c] border-[#d98a6c] border-dashed'
                      : 'bg-[#e6ede8]/95 text-[#3c4f3e] border-[#8ba88f]/40'
                  }`}
                  id="floating-focus-watch"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="relative flex h-2 w-2">
                      <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                        focusMode.isActive ? 'bg-[#c27052]' : 'bg-[#8ba88f]'
                      }`}></span>
                      <span className={`relative inline-flex rounded-full h-2 w-2 ${
                        focusMode.isActive ? 'bg-[#c27052]' : 'bg-[#8ba88f]'
                      }`}></span>
                    </span>
                    <span>
                      {focusMode.isActive ? 'Focus Mode: ' : 'Focus Watch: '}
                      {formatElapsedTime(elapsedSeconds)} in {selectedApp?.name || 'App'}
                    </span>
                  </div>
                  {taskAnchor && (
                    <div className="text-[8px] font-semibold text-amber-800 tracking-tight mt-0.5 max-w-[180px] sm:max-w-xs break-words leading-tight">
                      Anchor: "{taskAnchor}"
                    </div>
                  )}
                </motion.div>
              )}

              {/* Simulated App Title Bar */}
              <div className="bg-[#f0ede4] p-3 border-b border-[#e5dfd3] flex items-center justify-between">
                <button
                  onClick={handleExitSimulation}
                  className="text-xs font-bold text-[#5a6a59] flex items-center gap-1 focus:outline-hidden"
                >
                  <ArrowLeft size={14} />
                  <span>Exit</span>
                </button>
                <div className="flex items-center gap-1.5">
                  <DynamicIcon name={selectedApp?.iconName || 'Smartphone'} size={14} className="text-[#c27052]" />
                  <span className="text-xs font-bold text-[#2c3e2b]">{selectedApp?.name}</span>
                </div>
                <div className="w-10 text-right">
                  <span className="text-[10px] font-mono font-bold bg-[#dbf3e1] text-[#3c4f3e] px-1.5 py-0.5 rounded-sm">
                    {formatTime(secondsRemaining)}
                  </span>
                </div>
              </div>

              {/* Countdown Tracker Line at top of viewport */}
              <div className="w-full bg-[#f1ede4] h-1">
                <motion.div
                  className="bg-[#d98a6c] h-full"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              {/* Active App Scrolling Feed Content */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                <div className="flex items-center justify-between text-[11px] text-[#aba595] pb-2 border-b border-[#f1ede4]">
                  <span>Active Scrolling Feed</span>
                  <span className="animate-pulse flex items-center gap-1 text-[#d98a6c]">
                    <span className="w-1.5 h-1.5 bg-[#d98a6c] rounded-full" /> Live Scrolling Simulation
                  </span>
                </div>

                {/* Speed check trigger button to save time */}
                <div className="bg-white p-3 rounded-xl border border-[#ede9dc] text-center space-y-1.5">
                  <p className="text-[10px] text-[#5a6a59] font-medium leading-relaxed">
                    Don't want to wait {formatTime(secondsRemaining)}?
                  </p>
                  <button
                    onClick={triggerInterrupt}
                    className="w-full py-1 bg-[#8ba88f] text-white text-[10px] font-bold rounded-lg hover:bg-[#6b846f] transition-all"
                  >
                    Fast Trigger Interrupt
                  </button>
                </div>

                {/* Dynamic feeds based on selection */}
                {selectedApp && MOCK_FEEDS[selectedApp.name]?.map((item, idx) => (
                  <div key={idx} className="bg-white p-3 rounded-xl border border-[#f1ede4] space-y-2 shadow-3xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#3c4f3e]">{item.user}</span>
                      <span className="text-[9px] font-bold text-[#c27052] bg-[#fbf0eb] px-1.5 py-0.5 rounded-sm">#{item.tag}</span>
                    </div>
                    <p className="text-xs text-[#5a6a59] leading-relaxed">{item.content}</p>
                    <div className="flex items-center gap-1.5 pt-1.5 border-t border-[#fcfbf9] text-[10px] text-[#aba595]">
                      <Heart size={10} className="fill-[#aba595]" /> <span>{item.likes}</span>
                    </div>
                  </div>
                ))}

                {/* Loop-safe decorative spacer */}
                <div className="text-center text-[10px] text-[#aba595] py-4">
                  --- End of simulated feed ---
                </div>
              </div>

              {/* SCREEN-TIME BOTTOM SHEET DIALOG COMPONENT */}
              <AnimatePresence>
                {showPrompt && (
                  <motion.div
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '100%' }}
                    transition={{ type: 'spring', damping: 22, stiffness: 180 }}
                    className="absolute inset-x-0 bottom-0 bg-white rounded-t-[24px] border-t border-[#f1ede4] shadow-2xl p-5 z-50 space-y-4 max-h-[90%] overflow-y-auto"
                    id="simulated-bottom-sheet"
                  >
                    {/* Small dragging indicator handlebar */}
                    <div className="w-10 h-1 bg-[#ede9dc] rounded-full mx-auto -mt-2 mb-2" />

                    {!showMemoryInput ? (
                      (() => {
                        const activeCountdown = getActiveCountdownState();
                        return (
                          <>
                            <div className="space-y-1 text-center">
                              <span className={`inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                                activeCountdown
                                  ? 'bg-[#c27052] text-white animate-pulse'
                                  : focusMode.isActive
                                  ? 'bg-[#ffebee] text-[#c62828] animate-pulse'
                                  : 'bg-[#fbf0eb] text-[#c27052]'
                              }`}>
                                {activeCountdown
                                  ? `LIVE COUNTDOWN: ${activeCountdown.eventTitle.toUpperCase()}`
                                  : focusMode.isActive
                                  ? 'FOCUS MODE SHIELD ACTIVE'
                                  : promptStage === 1
                                  ? 'A gentle check-in'
                                  : 'Still here? That is okay'}
                              </span>
                              
                              <h3 className="font-bold text-base text-[#2c3e2b] leading-snug">
                                {activeCountdown ? (
                                  `You're supposed to be getting ready for ${activeCountdown.eventTitle} (${activeCountdown.currentStepTitle}) — still on track?`
                                ) : focusMode.isActive ? (
                                  getFocusModeAlertCopy(appTone, focusMode.task)
                                ) : taskAnchor ? (
                                  getAnchorReminderCopy(appTone, taskAnchor)
                                ) : (
                                  getContextualToneCopy(
                                    promptStage === 1 
                                      ? INTERRUPT_COPY[appTone].stage1 
                                      : INTERRUPT_COPY[appTone].stage2,
                                    appTone,
                                    simulatedHour
                                  )
                                )}
                              </h3>
                              
                              <p className="text-[11px] text-[#7e8c7d] leading-relaxed max-w-xs mx-auto">
                                {activeCountdown
                                  ? `Step ${activeCountdown.currentStepIndex + 1} of ${activeCountdown.totalSteps} • ${Math.ceil(activeCountdown.secondsRemaining / 60)} min left for this step.`
                                  : focusMode.isActive 
                                  ? 'This session is shielded to protect your goals. Step back into focus whenever you are ready.'
                                  : 'No alarms, no lockout, no stress. Just a soft breath to check in with what you want.'}
                              </p>
                            </div>

                            {/* Interactive action buttons */}
                            <div className="space-y-2 pt-2">
                              {activeCountdown ? (
                                <>
                                  <button
                                    onClick={handleExitSimulation}
                                    className="w-full p-2.5 px-5 bg-[#c27052] hover:bg-[#a65d43] active:bg-[#8a4a34] text-white text-xs font-extrabold rounded-full transition-all text-center flex items-center justify-center gap-1.5 shadow-md active:scale-95 cursor-pointer"
                                  >
                                    <span>Return to getting ready</span>
                                    <span className="text-[10px] text-white font-medium opacity-90">• Exit {selectedApp?.name}</span>
                                  </button>

                                  <button
                                    onClick={() => {
                                      const savedEventStr = localStorage.getItem('gentle_active_countdown_event');
                                      if (savedEventStr) {
                                        try {
                                          const savedEvent = JSON.parse(savedEventStr);
                                          const currentIdx = activeCountdown.currentStepIndex;
                                          savedEvent.steps = savedEvent.steps.map((s: any, idx: number) => {
                                            if (idx === currentIdx || s.id === activeCountdown.currentStepId) {
                                              return { ...s, completed: true };
                                            }
                                            return s;
                                          });
                                          localStorage.setItem('gentle_active_countdown_event', JSON.stringify(savedEvent));

                                          const nextIdx = currentIdx + 1;
                                          if (nextIdx < savedEvent.steps.length) {
                                            const nextStep = savedEvent.steps[nextIdx];
                                            const durMins = (nextStep.durationMinutes || 15) + (nextStep.addedBufferMinutes || 0);
                                            const nextState: ActiveCountdownState = {
                                              isActive: true,
                                              eventId: savedEvent.id,
                                              eventTitle: savedEvent.title,
                                              eventTimeFormatted: activeCountdown.eventTimeFormatted,
                                              currentStepId: nextStep.id,
                                              currentStepTitle: nextStep.title,
                                              currentStepIndex: nextIdx,
                                              totalSteps: savedEvent.steps.length,
                                              durationMinutes: durMins,
                                              secondsRemaining: durMins * 60,
                                              totalDurationSeconds: durMins * 60,
                                              isPaused: false,
                                            };
                                            localStorage.setItem('gentle_active_running_countdown_step', JSON.stringify(nextState));
                                          } else {
                                            localStorage.removeItem('gentle_active_running_countdown_step');
                                          }
                                          window.dispatchEvent(new Event('gentle_countdown_state_changed'));
                                        } catch (e) {
                                          localStorage.removeItem('gentle_active_running_countdown_step');
                                          window.dispatchEvent(new Event('gentle_countdown_state_changed'));
                                        }
                                      }
                                      setShowPrompt(false);
                                    }}
                                    className="w-full p-2.5 px-5 bg-[#8ba88f] hover:bg-[#739277] text-white text-xs font-bold rounded-full transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer shadow-3xs"
                                  >
                                    <span>Mark step done & continue</span>
                                    <span className="text-[10px] text-emerald-100 font-normal">• Next step</span>
                                  </button>

                                  <button
                                    onClick={handleImeantToBeHere}
                                    className="w-full p-2.5 px-5 bg-[#fbfaf5] hover:bg-[#ede9dc] text-[#2c3e2b] text-xs font-bold rounded-full border border-[#ede9dc] transition-all text-center flex items-center justify-center gap-1.5"
                                  >
                                    <span>Yes, taking a quick pause</span>
                                    <span className="text-[10px] text-[#7e8c7d] font-normal">• Snooze 2m</span>
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    onClick={handleImeantToBeHere}
                                    className="w-full p-2.5 px-5 bg-[#e6ede8] hover:bg-[#d6e2d8] text-[#2c3e2b] text-xs font-bold rounded-full border border-[#d6e2d8] transition-all text-center flex items-center justify-center gap-1.5"
                                  >
                                    <span>I meant to be here</span>
                                    <span className="text-[10px] text-[#58735c] font-normal">• Snooze 15m</span>
                                  </button>

                                  <button
                                    onClick={handleMentalBreak}
                                    className="w-full p-2.5 px-5 bg-[#fbf0eb] hover:bg-[#f5e3db] text-[#2c3e2b] text-xs font-bold rounded-full border border-[#f5e3db] transition-all text-center flex items-center justify-center gap-1.5"
                                  >
                                    <span>Just taking a mental break</span>
                                    <span className="text-[10px] text-[#c27052] font-normal">• Snooze 20m</span>
                                  </button>

                                  <button
                                    onClick={handleTakeMeBackToThat}
                                    className="w-full p-2.5 px-5 bg-[#c27052] hover:bg-[#a65d43] active:bg-[#8a4a34] text-white text-xs font-extrabold rounded-full transition-all text-center flex items-center justify-center gap-1.5 shadow-md active:scale-95 cursor-pointer"
                                  >
                                    <span>Oh — take me back to that</span>
                                    <span className="text-[10px] text-white font-medium opacity-90">• Save Anchor</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      setIsSimulating(false);
                                      setSelectedApp(null);
                                      setShowPrompt(false);
                                    }}
                                    className="w-full p-2.5 px-5 bg-[#f7f5f0] hover:bg-[#ede9dc] text-[#5a6a59] text-xs font-bold rounded-full border border-[#ede9dc] transition-all text-center flex items-center justify-center"
                                  >
                                    <span>Skip & Close Simulation</span>
                                  </button>
                                </>
                              )}
                            </div>
                          </>
                        );
                      })()
                    ) : (
                      /* Oh take me back to that intention recorder */
                      <form onSubmit={handleSaveIntentionSubmit} className="space-y-3.5" id="form-simulation-save-anchor">
                        <div className="space-y-1.5">
                          <h4 className="font-bold text-sm text-[#2c3e2b]">
                            Let's capture that intention
                          </h4>
                          <p className="text-[10px] text-[#7e8c7d] leading-relaxed">
                            What was the task, thought, or errand you got distracted from? Write it down, and we'll keep it safe for you in your Memory Screen.
                          </p>
                        </div>

                        <div className="space-y-2">
                          <input
                            type="text"
                            value={memoryText}
                            onChange={(e) => setMemoryText(e.target.value)}
                            placeholder="e.g., Change laundry, water plants, text Mom back..."
                            className="w-full p-2.5 px-5 text-xs rounded-full border border-[#ede9dc] bg-[#fbfaf5] text-[#2c3e2b] placeholder-[#aba595] focus:outline-hidden focus:border-[#d98a6c] font-medium"
                            autoFocus
                            maxLength={100}
                            id="input-sim-memory-text"
                          />
                        </div>

                        <div className="flex gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setShowMemoryInput(false)}
                            className="flex-1 py-2 text-[11px] text-[#7e8c7d] font-bold bg-[#f7f5f0] rounded-full border border-[#f1ede4]"
                          >
                            Back
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIsSimulating(false);
                              setSelectedApp(null);
                              setShowPrompt(false);
                              setShowMemoryInput(false);
                            }}
                            className="flex-1 py-2 text-[11px] text-[#c27052] font-bold bg-[#fff5f0] hover:bg-[#fbe4db] border border-[#fbe4db] rounded-full"
                          >
                            Skip & Exit
                          </button>
                          <button
                            type="submit"
                            className="flex-1 py-2 text-[11px] text-white font-extrabold bg-[#2c6e3b] hover:bg-[#3f8f52] active:bg-[#1e522a] rounded-full flex items-center justify-center gap-1 shadow-md active:scale-95 cursor-pointer"
                            id="btn-sim-memory-submit"
                          >
                            <Send size={10} />
                            <span>Save & Exit</span>
                          </button>
                        </div>
                      </form>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

            </div>

            {/* Simulated Android Gesture Navigation Pill at bottom */}
            <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-28 h-1 bg-[#475247] rounded-full z-40 select-none" />
          </div>
        </div>
      )}
    </div>
  );
}
