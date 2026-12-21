import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Sliders,
  Sun,
  Brain,
  Globe,
  MessageSquare,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  X,
  Check,
  Heart,
  ChevronUp,
  ChevronDown,
  Locate
} from 'lucide-react';
import { ActiveTab } from '../types';

interface AppTourModalProps {
  isOpen: boolean;
  onClose: () => void;
  isNightActive: boolean;
  onNavigate: (tab: ActiveTab) => void;
  onSetSettingsSubTab: (subTab: 'apps' | 'routines' | 'tone' | 'permissions' | 'data' | 'info') => void;
  onToggleCustomizeTiles: () => void;
  onUpdateTodayMode: (mode: 'standard' | 'rough_day' | 'focus_push') => void;
  onOpenBrainDump: (mode?: 'general' | 'nighttime' | 'nightmare') => void;
  onOpenSparkMenu: () => void;
}

export default function AppTourModal({
  isOpen,
  onClose,
  isNightActive,
  onNavigate,
  onSetSettingsSubTab,
  onToggleCustomizeTiles,
  onUpdateTodayMode,
  onOpenBrainDump,
  onOpenSparkMenu,
}: AppTourModalProps) {
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [dontShowAgain, setDontShowAgain] = useState<boolean>(false);
  const [isMinimized, setIsMinimized] = useState<boolean>(false);

  // Animated pointer overlay position state for pointing directly at Heart or Reorder Arrow elements
  const [pointerTarget, setPointerTarget] = useState<'heart' | 'arrow' | null>(null);
  const [pointerPos, setPointerPos] = useState<{ top: number; left: number } | null>(null);

  // Automatically navigate to relevant screen & trigger actions as step changes
  useEffect(() => {
    if (!isOpen) return;

    // Reset pointer overlay when changing steps
    setPointerTarget(null);
    setPointerPos(null);

    switch (currentStep) {
      case 0:
        // Welcome & Home Overview
        onNavigate('home');
        break;
      case 1:
        // Home Screen Customization
        onNavigate('home');
        break;
      case 2:
        // Gentle Routines & Ritual Wizard
        onNavigate('transitions');
        break;
      case 3:
        // Brain Dump & Mental Offloading
        onOpenBrainDump('general');
        break;
      case 4:
        // Tab Saver & App Lockouts
        onNavigate('tabs');
        break;
      case 5:
        // ADHD Tone, Household & Settings
        onNavigate('settings');
        onSetSettingsSubTab('tone');
        break;
      default:
        break;
    }
  }, [currentStep, isOpen]);

  if (!isOpen) return null;

  const handleFinish = () => {
    if (dontShowAgain) {
      localStorage.setItem('gentle_reminder_has_seen_tour', 'true');
    }
    onClose();
  };

  const handleEndEarly = () => {
    localStorage.setItem('gentle_reminder_has_seen_tour', 'true');
    onClose();
  };

  // Interactive scroll-and-point helper that places an animated bouncing pointer directly over target element
  const highlightTargetElement = (targetSelectors: string[], highlightType: 'heart' | 'arrow') => {
    onNavigate('home');
    setTimeout(() => {
      let element: HTMLElement | null = null;
      for (const sel of targetSelectors) {
        const found = document.querySelector(sel) as HTMLElement;
        if (found) {
          element = found;
          break;
        }
      }

      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });

        setTimeout(() => {
          const rect = element!.getBoundingClientRect();
          setPointerPos({
            top: rect.top - 48,
            left: rect.left + rect.width / 2,
          });
          setPointerTarget(highlightType);

          // Clear animated pointer automatically after 4.5s
          setTimeout(() => {
            setPointerTarget(null);
            setPointerPos(null);
          }, 4500);
        }, 300);
      }
    }, 120);
  };

  const tourSteps = [
    {
      title: 'Welcome to Gentle Reminder',
      badge: 'Step 1 of 6',
      tabName: 'My Space Screen',
      icon: <Sparkles size={22} className="text-[#8ba88f]" />,
      content: (
        <div className="space-y-3 text-xs sm:text-sm">
          <p className="font-medium leading-relaxed text-[#2c3e2b] dark:text-[#e3ccb8]">
            Gentle Reminder is a sensory-safe workspace designed to keep your day structured <strong>without pressure, shame, or cognitive overload</strong>.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
            <div className="p-3 rounded-2xl bg-[#eef5ee] dark:bg-[#2d1e1b] border border-[#b8e0bc] dark:border-[#3a2825] space-y-1">
              <span className="font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-[#8ba88f]" /> Zero-Guilt Philosophy
              </span>
              <p className="text-[11px] text-[#5a6a59] dark:text-[#fceee0]">
                Missed a step or task? No penalty. Pick up right where you left off.
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-[#fffdf5] dark:bg-[#251816] border border-[#fff9db] dark:border-[#3a2825] space-y-1">
              <span className="font-bold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-1.5">
                <Brain size={14} className="text-[#d9a406]" /> Working Memory Aids
              </span>
              <p className="text-[11px] text-[#5a6a59] dark:text-[#fceee0]">
                Short 5-step routines & instant brain dumps offload mental clutter.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Modifying Your My Space Screen',
      badge: 'Step 2 of 6',
      tabName: 'My Space Customizer',
      icon: <Sliders size={22} className="text-[#d9a406]" />,
      content: (
        <div className="space-y-3 text-xs sm:text-sm">
          <p className="font-medium leading-relaxed text-[#2c3e2b] dark:text-[#e3ccb8]">
            Customize your My Space screen visually using Heart favorite buttons and Reorder Arrows:
          </p>

          {/* Visual Interactive Cards with Direct Scroll-and-Animated-Pointer Action */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            {/* Heart Pinning Interactive Card */}
            <div
              onClick={() =>
                highlightTargetElement(
                  ['.heart-pin-btn', '#home-section-pinned-wrapper', '#home-section-routines-wrapper'],
                  'heart'
                )
              }
              className="p-3.5 rounded-2xl bg-white dark:bg-[#251816] border border-[#edeae1] dark:border-[#3a2825] space-y-2 hover:border-[#c27052] cursor-pointer transition-all group shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-[#fff4f0] text-[#c27052] rounded-xl shrink-0 flex items-center justify-center">
                    <Heart size={16} className="fill-[#c27052]" />
                  </div>
                  <strong className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-1">
                    Pin Items with Heart Buttons
                  </strong>
                </div>
                <Locate size={14} className="text-[#c27052] group-hover:scale-110 transition-transform" />
              </div>
              <p className="text-[11px] text-[#5a6a59] dark:text-[#fceee0] leading-relaxed">
                Click the Heart button on any chore, memory, or ritual to pin it right to the top row of your My Space screen.
              </p>
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#c27052] underline pt-0.5">
                <span>Point an arrow at Heart buttons</span> →
              </span>
            </div>

            {/* Up/Down Arrow Reordering Interactive Card */}
            <div
              onClick={() =>
                highlightTargetElement(
                  ['.reorder-arrows-container', '#home-section-grounding-wrapper', '#home-section-routines-wrapper'],
                  'arrow'
                )
              }
              className="p-3.5 rounded-2xl bg-white dark:bg-[#251816] border border-[#edeae1] dark:border-[#3a2825] space-y-2 hover:border-[#8ba88f] cursor-pointer transition-all group shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-[#eef5ee] text-[#8ba88f] rounded-xl shrink-0 flex items-center gap-0.5">
                    <ChevronUp size={12} />
                    <ChevronDown size={12} />
                  </div>
                  <strong className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6]">
                    Move Sections Up & Down
                  </strong>
                </div>
                <Locate size={14} className="text-[#8ba88f] group-hover:scale-110 transition-transform" />
              </div>
              <p className="text-[11px] text-[#5a6a59] dark:text-[#fceee0] leading-relaxed">
                Look at section headers (Grounding, Routines, Focus Mode). Click Up or Down arrows to reorder sections.
              </p>
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#2c6e3b] underline pt-0.5">
                <span>Point an arrow at Reorder Arrows</span> →
              </span>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Routines & Rituals',
      badge: 'Step 3 of 6',
      tabName: 'Routines Wizard',
      icon: <Sun size={22} className="text-[#d9a406]" />,
      content: (
        <div className="space-y-3 text-xs sm:text-sm">
          <p className="font-medium leading-relaxed text-[#2c3e2b] dark:text-[#e3ccb8]">
            We have opened the <strong>Routine Step Wizard</strong> screen for you in the background!
          </p>

          <div className="p-3.5 rounded-2xl bg-[#fffdf5] dark:bg-[#1a1210] border border-[#fff9db] dark:border-[#2d1e1b] space-y-2 text-xs">
            <div className="font-bold text-[#d9a406] flex items-center gap-1.5">
              <Sparkles size={14} /> Single Step Focused View
            </div>
            <p className="text-[#5a6a59] dark:text-[#fceee0] leading-relaxed">
              When executive function is low, seeing a huge list of 20 chores freezes us. Gentle Reminder keeps every routine strictly capped at 5 short steps!
            </p>
          </div>
        </div>
      ),
    },
    {
      title: 'Brain Dump & Mental Offloading',
      badge: 'Step 4 of 6',
      tabName: 'Brain Dump',
      icon: <Brain size={22} className="text-[#7d5bb5]" />,
      content: (
        <div className="space-y-3 text-xs sm:text-sm">
          <p className="font-medium leading-relaxed text-[#2c3e2b] dark:text-[#e3ccb8]">
            We opened the live <strong>Brain Dump modal</strong> for you on screen!
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            <div className="p-3 rounded-2xl bg-white dark:bg-[#150d0c] border border-[#ede9dc] dark:border-[#2d1e1b] space-y-1">
              <strong className="text-[#2c3e2b] dark:text-[#f4e2c6] block">General Dump</strong>
              <p className="text-[10.5px] text-[#7e8c7d]">Capture raw ideas & random tasks anytime.</p>
            </div>
            <div className="p-3 rounded-2xl bg-white dark:bg-[#150d0c] border border-[#ede9dc] dark:border-[#2d1e1b] space-y-1">
              <strong className="text-[#7d5bb5] block">Nighttime Note</strong>
              <p className="text-[10.5px] text-[#7e8c7d]">Unload worries before turning off lights.</p>
            </div>
            <div className="p-3 rounded-2xl bg-white dark:bg-[#150d0c] border border-[#ede9dc] dark:border-[#2d1e1b] space-y-1">
              <strong className="text-[#c27052] block">Nightmare Reset</strong>
              <p className="text-[10.5px] text-[#7e8c7d]">Grounding prompts for anxiety.</p>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Open Loops & Focus Protection',
      badge: 'Step 5 of 6',
      tabName: 'Open Loops',
      icon: <Globe size={22} className="text-[#8ba88f]" />,
      content: (
        <div className="space-y-3 text-xs sm:text-sm">
          <p className="font-medium leading-relaxed text-[#2c3e2b] dark:text-[#e3ccb8]">
            We navigated you to the <strong>Open Loops</strong> screen in the background!
          </p>

          <div className="space-y-2 text-xs">
            <div className="p-3 rounded-2xl bg-[#eef5ee] dark:bg-[#1f1715] border border-[#b8e0bc] dark:border-[#2d1e1b] flex items-center gap-3">
              <Globe size={18} className="text-[#8ba88f] shrink-0" />
              <div>
                <strong>Open Loops:</strong> Save open loops and thoughts under topic drawers so you can clear your mind stress-free.
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-[#fff5f0] dark:bg-[#251816] border border-[#fbdad0] dark:border-[#3a2825] flex items-center gap-3">
              <Sliders size={18} className="text-[#c27052] shrink-0" />
              <div>
                <strong>Monitored App Lockouts:</strong> Set 5-second reflection pauses on distracting apps before opening them.
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Tone & Household Setup',
      badge: 'Step 6 of 6',
      tabName: 'App Tone & Household',
      icon: <MessageSquare size={22} className="text-[#8ba88f]" />,
      content: (
        <div className="space-y-3 text-xs sm:text-sm">
          <p className="font-medium leading-relaxed text-[#2c3e2b] dark:text-[#e3ccb8]">
            Customize encouragement voice in <strong>Settings → App Tone</strong>, or set up optional household chore suggestions in <strong>Settings → Household & Life</strong>:
          </p>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 rounded-2xl bg-white dark:bg-[#150d0c] border border-[#ede9dc] dark:border-[#2d1e1b]">
              <span className="font-bold text-[#8ba88f] block">Cozy & Warm</span>
              <span className="text-[10px] text-[#7e8c7d]">Soft, comforting voice</span>
            </div>
            <div className="p-2.5 rounded-2xl bg-white dark:bg-[#150d0c] border border-[#ede9dc] dark:border-[#2d1e1b]">
              <span className="font-bold text-[#5a6a59] block">Direct & Clear</span>
              <span className="text-[10px] text-[#7e8c7d]">No-nonsense action bullets</span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-[#f0f7f1] dark:bg-[#1a241b] border border-[#c3e0c7] dark:border-[#2d3a2e] space-y-1 text-xs">
            <strong className="text-[#2c6e3b] dark:text-[#8ba88f] flex items-center gap-1.5">
              <Sparkles size={14} /> Optional Household Suggestions
            </strong>
            <p className="text-[11px] text-[#4a5a49] dark:text-[#fceee0] leading-relaxed">
              Find customized chore suggestions anytime under <strong>Settings → Household & Life</strong>. Set up kids, pets, or vehicles to see tailored prompts — or skip it anytime.
            </p>
          </div>
        </div>
      ),
    },
  ];

  const currentStepData = tourSteps[currentStep];

  return (
    <>
      {/* ANIMATED BOUNCING POINTER OVERLAY POINTING DIRECTLY AT TARGET ELEMENTS */}
      <AnimatePresence>
        {pointerTarget && pointerPos && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: -15 }}
            animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{
              y: { repeat: Infinity, duration: 0.8, ease: 'easeInOut' },
              opacity: { duration: 0.2 },
            }}
            style={{ top: `${Math.max(16, pointerPos.top)}px`, left: `${pointerPos.left}px` }}
            className="fixed -translate-x-1/2 z-[999] pointer-events-none flex flex-col items-center"
            id="tour-animated-pointer-overlay"
          >
            <div
              className={`px-3 py-1.5 rounded-full text-xs font-extrabold shadow-2xl border flex items-center gap-1.5 ${
                pointerTarget === 'heart'
                  ? 'bg-[#c27052] text-white border-white'
                  : 'bg-[#8ba88f] text-white border-white'
              }`}
            >
              {pointerTarget === 'heart' ? (
                <>
                  <Heart size={14} className="fill-white" />
                  <span>Heart Button Here</span>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-0.5">
                    <ChevronUp size={12} />
                    <ChevronDown size={12} />
                  </div>
                  <span>Reorder Arrows Here</span>
                </>
              )}
            </div>

            {/* Downward pointing triangle arrow */}
            <div
              className={`w-0 h-0 border-l-[7px] border-l-transparent border-r-[7px] border-r-transparent border-t-[9px] -mt-0.5 ${
                pointerTarget === 'heart' ? 'border-t-[#c27052]' : 'border-t-[#8ba88f]'
              }`}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* DOCKED TOUR CONTROL BANNER OVERLAY AT BOTTOM WITH DIMMED BACKDROP */}
      <div className="fixed inset-0 bg-black/35 dark:bg-black/55 backdrop-blur-[1px] z-[975] pointer-events-none transition-opacity" />

      <div className="fixed bottom-4 left-4 right-4 sm:left-1/2 sm:-translate-x-1/2 sm:max-w-xl z-[980] pointer-events-auto max-h-[85vh] overflow-y-auto">
        <motion.div
          initial={{ y: 25, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className={`rounded-3xl border shadow-2xl p-4 sm:p-5 space-y-3 transition-colors duration-500 ${
            isNightActive
              ? 'bg-[#1c1210] border-[#3a2825] text-[#e3ccb8]'
              : 'bg-[#fbfaf5] border-[#edeae1] text-[#2c3e2b]'
          }`}
          id="tour-banner-control-bar"
        >
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-[#edeae1]/60 dark:border-[#3a2825]/60 pb-2.5">
            <div className="flex items-start sm:items-center gap-2.5 min-w-0">
              <div className="p-1.5 rounded-xl bg-[#eef5ee] dark:bg-[#2d1e1b] shrink-0 mt-0.5 sm:mt-0">
                {currentStepData.icon}
              </div>
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#eef5ee] dark:bg-[#2d1e1b] text-[#2c3e2b] dark:text-[#f4e2c6] border border-[#b8e0bc] dark:border-[#3a2825] inline-block whitespace-nowrap shrink-0">
                    {currentStepData.badge}
                  </span>
                </div>
                <h3 className="text-xs sm:text-sm font-extrabold leading-snug text-[#2c3e2b] dark:text-[#f4e2c6]">
                  {currentStepData.title}
                </h3>
              </div>
            </div>

            {/* END TOUR EARLY BUTTON & DETAILS TOGGLE */}
            <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-1 sm:pt-0 border-t sm:border-t-0 border-[#edeae1]/30 dark:border-[#3a2825]/30">
              <button
                type="button"
                onClick={handleEndEarly}
                className="px-2.5 py-1 bg-[#fff4f0] dark:bg-[#2a1d1b] hover:bg-[#fbdad0] dark:hover:bg-[#3a2520] text-[#c27052] dark:text-[#e6855e] border border-[#fbdad0] dark:border-[#e6855e]/40 text-[11px] font-bold rounded-xl transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap shadow-3xs"
                id="btn-tour-end-early"
                title="End guided tour early"
              >
                <X size={12} />
                <span>End tour early</span>
              </button>

              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="text-[11px] font-bold text-[#7e8c7d] hover:text-[#2c3e2b] dark:hover:text-[#f4e2c6] underline cursor-pointer px-1 whitespace-nowrap"
              >
                {isMinimized ? 'Expand' : 'Hide details'}
              </button>
            </div>
          </div>

          {/* Expandable Step Description Content */}
          <AnimatePresence>
            {!isMinimized && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                {currentStepData.content}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Step Progress Bar & Footer Navigation */}
          <div className="space-y-2 pt-1">
            <div className="w-full bg-[#f0ede4] dark:bg-[#150d0c] h-1.5 rounded-full overflow-hidden">
              <motion.div
                className="bg-[#8ba88f] h-full"
                initial={{ width: 0 }}
                animate={{ width: `${((currentStep + 1) / tourSteps.length) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <label className="flex items-center gap-1.5 text-[11px] text-[#7e8c7d] dark:text-[#fceee0] cursor-pointer">
                <input
                  type="checkbox"
                  checked={dontShowAgain}
                  onChange={(e) => setDontShowAgain(e.target.checked)}
                  className="rounded text-[#8ba88f] focus:ring-[#8ba88f]"
                />
                <span>Don't auto-show again</span>
              </label>

              <div className="flex items-center gap-2">
                {currentStep > 0 && (
                  <button
                    type="button"
                    onClick={() => setCurrentStep((prev) => prev - 1)}
                    className="px-3 py-1.5 rounded-xl border border-[#ede9dc] dark:border-[#523832] bg-white dark:bg-[#150d0c] text-xs font-bold text-[#5a6a59] dark:text-[#fceee0] hover:bg-[#f6f4ed] transition-all cursor-pointer flex items-center gap-1"
                    id="btn-tour-nav-prev"
                  >
                    <ArrowLeft size={13} />
                    <span>Back</span>
                  </button>
                )}

                {currentStep < tourSteps.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentStep((prev) => prev + 1)}
                    className="px-4 py-1.5 bg-[#8ba88f] hover:bg-[#6b846f] text-white text-xs font-extrabold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                    id="btn-tour-nav-next"
                  >
                    <span>Next Step</span>
                    <ArrowRight size={13} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleFinish}
                    className="px-4 py-1.5 bg-[#2c6e3b] hover:bg-[#20522b] text-white text-xs font-extrabold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                    id="btn-tour-nav-finish"
                  >
                    <Check size={13} />
                    <span>Finish Tour</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
}
