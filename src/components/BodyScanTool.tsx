import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Smile, Activity, RefreshCw, Sparkles, Wind, Heart, 
  Compass, ChevronRight, ChevronLeft, Check, RotateCcw, 
  X, Info, ShieldAlert, Play, CheckCircle2
} from 'lucide-react';
import { AppTone } from '../types';
import { getToneHeartColor } from '../toneData';

export interface BodyScanStep {
  id: string;
  name: string;
  question: string;
  releaseAction: string;
  releaseInstruction: string;
  icon: React.ElementType;
  iconColor: string;
  bgLight: string;
  bgDark: string;
}

const BODY_SCAN_STEPS: BodyScanStep[] = [
  {
    id: 'jaw',
    name: 'Jaw & Face',
    question: 'Any tightness in your jaw right now?',
    releaseAction: 'Unclench your teeth, take a slow breath, and let your jaw hang loose',
    releaseInstruction: 'Take a soft breath in. As you exhale, unclench your teeth, let your tongue rest behind your upper front teeth, and soften your mouth and face.',
    icon: Smile,
    iconColor: 'text-[#8ba88f]',
    bgLight: 'bg-white border-[#edeae1]',
    bgDark: 'bg-[#1e1412] border-[#2d1e1b]'
  },
  {
    id: 'shoulders',
    name: 'Shoulders',
    question: 'Are your shoulders holding onto extra tension?',
    releaseAction: 'Inhale as you roll them back, exhale as you let them drop',
    releaseInstruction: 'Lift your shoulders gently toward your ears as you breathe in, roll them backward in a slow circle, and drop them down with a relaxing exhale.',
    icon: Activity,
    iconColor: 'text-[#c27052]',
    bgLight: 'bg-white border-[#edeae1]',
    bgDark: 'bg-[#1e1412] border-[#2d1e1b]'
  },
  {
    id: 'neck',
    name: 'Neck & Head',
    question: 'How is your neck feeling right now?',
    releaseAction: 'Gently tilt your head side to side with quiet breaths',
    releaseInstruction: 'Tilt your left ear slowly toward your left shoulder for one gentle breath, then exhale and ease over to the right side with a deep breath.',
    icon: RefreshCw,
    iconColor: 'text-[#d4a359]',
    bgLight: 'bg-white border-[#edeae1]',
    bgDark: 'bg-[#1e1412] border-[#2d1e1b]'
  },
  {
    id: 'hands',
    name: 'Hands & Fists',
    question: 'Noticing any tension in your hands or fingers?',
    releaseAction: 'Inhale and squeeze fists, exhale as you open and soften',
    releaseInstruction: 'Squeeze both hands into firm fists as you breathe in for 3 seconds, then exhale slowly, spread your fingers wide, and let them rest softly.',
    icon: Sparkles,
    iconColor: 'text-[#8ba88f]',
    bgLight: 'bg-white border-[#edeae1]',
    bgDark: 'bg-[#1e1412] border-[#2d1e1b]'
  },
  {
    id: 'chest',
    name: 'Chest & Breath',
    question: 'Is your chest or breathing feeling tight?',
    releaseAction: 'Take one slow deep breath, feel your belly expand',
    releaseInstruction: 'Inhale slowly through your nose for 4 seconds, letting your lower ribs and stomach rise gently, then exhale slowly through your mouth with a quiet sigh.',
    icon: Wind,
    iconColor: 'text-[#c27052]',
    bgLight: 'bg-white border-[#edeae1]',
    bgDark: 'bg-[#1e1412] border-[#2d1e1b]'
  },
  {
    id: 'stomach',
    name: 'Stomach & Abdomen',
    question: 'Are your stomach muscles holding tight?',
    releaseAction: 'Soften your belly and breathe out a gentle sigh',
    releaseInstruction: 'Release any holding or pulling in your stomach. Allow your abdominal muscles to completely soften as you take a deep, soothing breath.',
    icon: Heart,
    iconColor: 'text-[#d4a359]',
    bgLight: 'bg-white border-[#edeae1]',
    bgDark: 'bg-[#1e1412] border-[#2d1e1b]'
  },
  {
    id: 'back',
    name: 'Lower Back & Hips',
    question: 'How does your lower back or seat feel right now?',
    releaseAction: 'Shift weight gently, inhale deeply, and settle into your seat',
    releaseInstruction: 'Slightly shift your weight side to side, take a deep breath in, and sink comfortably back into your seat as you exhale.',
    icon: Compass,
    iconColor: 'text-[#8ba88f]',
    bgLight: 'bg-white border-[#edeae1]',
    bgDark: 'bg-[#1e1412] border-[#2d1e1b]'
  }
];

export interface BodyScanToolProps {
  isNightActive: boolean;
  appTone?: AppTone;
  isPinned?: boolean;
  onTogglePin?: () => void;
  reorderControls?: React.ReactNode;
  onCloseModal?: () => void;
  isModal?: boolean;
}

export default function BodyScanTool({
  isNightActive,
  appTone = 'warm',
  isPinned = false,
  onTogglePin,
  reorderControls,
  onCloseModal,
  isModal = false,
}: BodyScanToolProps) {
  const toneHeartColor = getToneHeartColor(appTone);

  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [noticedTension, setNoticedTension] = useState<Record<string, boolean>>({});
  const [activeReleaseTimer, setActiveReleaseTimer] = useState<boolean>(false);
  const [releaseSeconds, setReleaseSeconds] = useState<number>(5);
  const [completedScan, setCompletedScan] = useState<boolean>(false);

  const currentStep = BODY_SCAN_STEPS[currentIndex];
  const totalSteps = BODY_SCAN_STEPS.length;

  const handleToggleNoticed = (stepId: string) => {
    setNoticedTension(prev => ({ ...prev, [stepId]: !prev[stepId] }));
  };

  const startReleaseTimer = () => {
    setActiveReleaseTimer(true);
    setReleaseSeconds(5);
    const timer = setInterval(() => {
      setReleaseSeconds(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setActiveReleaseTimer(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleNext = () => {
    if (currentIndex < totalSteps - 1) {
      setCurrentIndex(prev => prev + 1);
      setActiveReleaseTimer(false);
    } else {
      setCompletedScan(true);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setActiveReleaseTimer(false);
    }
  };

  const handleReset = () => {
    setCurrentIndex(0);
    setCompletedScan(false);
    setNoticedTension({});
    setActiveReleaseTimer(false);
  };

  const StepIcon = currentStep.icon;

  return (
    <div 
      className={`rounded-3xl border p-5 sm:p-6 transition-all relative overflow-hidden ${
        isNightActive 
          ? 'bg-[#1a1210] border-[#3a2825] text-[#e3ccb8]' 
          : 'bg-[#fbfaf5] border-[#edeae1] text-[#2c3e2b] shadow-xs'
      }`}
      id="body-scan-tool-wrapper"
    >
      {/* Header Bar */}
      <div className={`flex justify-between items-start gap-3 pb-4 border-b border-dashed ${
        isNightActive ? 'border-[#3a2825]' : 'border-[#edeae1]/60'
      }`}>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h3 className={`text-base sm:text-lg font-extrabold ${
              isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
            }`}>
              Body Scan — Gentle Tension Walkthrough
            </h3>
          </div>
          <p className={`text-xs leading-relaxed max-w-lg ${
            isNightActive ? 'text-[#e3ccb8]' : 'text-[#5a6a59]'
          }`}>
            A quiet step-by-step walkthrough to notice physical tension and gently invite release at your own comfortable pace.
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onTogglePin && (
            <button
              type="button"
              onClick={onTogglePin}
              className={`p-1 rounded-full transition-all cursor-pointer shrink-0 ${
                isNightActive ? 'hover:bg-[#2d1e1b]' : 'hover:bg-[#fbf0eb]'
              }`}
              title={isPinned ? 'Unmirror Body Scan from My Space' : 'Heart & Mirror Body Scan to My Space'}
              id="btn-pin-body-scan"
            >
              <Heart
                size={14}
                style={
                  isPinned
                    ? { fill: toneHeartColor, color: toneHeartColor }
                    : { fill: 'none', color: '#aba595' }
                }
              />
            </button>
          )}
          {reorderControls}

          {isModal && onCloseModal && (
            <button
              type="button"
              onClick={onCloseModal}
              className={`p-2 rounded-full transition-colors cursor-pointer ${
                isNightActive ? 'hover:bg-[#2d1e1b] text-[#a89284]' : 'hover:bg-gray-100 text-gray-400'
              }`}
              id="btn-close-body-scan-modal"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {!completedScan ? (
        <div className="mt-5 space-y-5">
          {/* Step Progress Bar & Chips */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className={`font-bold ${isNightActive ? 'text-[#e6855e]' : 'text-[#c27052]'}`}>
                Area {currentIndex + 1} of {totalSteps} — {currentStep.name}
              </span>
              <span className={`text-[11px] ${isNightActive ? 'text-[#e3ccb8]' : 'text-[#7e8c7d]'}`}>
                Tap any area to jump
              </span>
            </div>

            {/* Step Selector Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {BODY_SCAN_STEPS.map((step, idx) => {
                const isCurrent = idx === currentIndex;
                const isNoticed = noticedTension[step.id];

                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => {
                      setCurrentIndex(idx);
                      setActiveReleaseTimer(false);
                    }}
                    className={`px-3 py-1 rounded-full text-[10px] font-bold transition-all cursor-pointer shrink-0 border flex items-center gap-1 ${
                      isCurrent
                        ? 'bg-[#c27052] border-[#c27052] text-white shadow-3xs'
                        : isNoticed
                        ? isNightActive
                          ? 'bg-amber-950/80 border-amber-700 text-amber-200'
                          : 'bg-amber-100 border-amber-300 text-amber-900'
                        : isNightActive
                        ? 'bg-[#251816] border-[#3a2825] text-[#e3ccb8] hover:bg-[#2d1e1b]'
                        : 'bg-white border-[#edeae1] text-[#5a6a59] hover:bg-[#f5f2e9]'
                    }`}
                  >
                    <span>{idx + 1}. {step.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Area Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep.id}
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              transition={{ duration: 0.2 }}
              className={`p-5 sm:p-6 rounded-3xl border space-y-4 transition-all ${
                isNightActive ? currentStep.bgDark : currentStep.bgLight
              }`}
            >
              {/* Question Header */}
              <div className="flex items-start gap-3">
                <div className={`p-3 rounded-2xl shadow-3xs shrink-0 ${currentStep.iconColor} ${
                  isNightActive ? 'bg-[#281a17] border border-[#3a2825]' : 'bg-white'
                }`}>
                  <StepIcon size={22} />
                </div>
                <div className="space-y-1 flex-1 min-w-0">
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${
                    isNightActive ? 'text-[#e3ccb8]' : 'text-[#7e8c7d]'
                  }`}>
                    Noticing Area: {currentStep.name}
                  </span>
                  <h4 className={`text-base sm:text-lg font-bold leading-snug ${
                    isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                  }`}>
                    "{currentStep.question}"
                  </h4>
                </div>
              </div>

              {/* Release Action Box */}
              <div className={`p-4 rounded-2xl border space-y-3 ${
                isNightActive 
                  ? 'bg-[#251816] border-[#3a2825]' 
                  : 'bg-white/90 border-[#edeae1]'
              }`}>
                <div className={`flex items-center gap-2 text-xs font-bold ${
                  isNightActive ? 'text-[#f0a382]' : 'text-[#c27052]'
                }`}>
                  <Sparkles size={14} />
                  <span>Optional Gentle Release:</span>
                </div>
                
                <p className={`text-sm font-semibold ${
                  isNightActive ? 'text-[#f5ebfc]' : 'text-[#2c3e2b]'
                }`}>
                  "{currentStep.releaseAction}"
                </p>

                <p className={`text-xs leading-relaxed font-normal ${
                  isNightActive ? 'text-[#f4e2c6]' : 'text-[#4a5849]'
                }`}>
                  {currentStep.releaseInstruction}
                </p>

                {/* Interactive Release Action Trigger */}
                <div className="pt-1 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={startReleaseTimer}
                    disabled={activeReleaseTimer}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                      activeReleaseTimer
                        ? 'bg-amber-500 text-white animate-pulse'
                        : 'bg-[#c27052] hover:bg-[#a65d43] text-white shadow-3xs'
                    }`}
                  >
                    <Play size={13} className={activeReleaseTimer ? 'animate-spin' : ''} />
                    <span>
                      {activeReleaseTimer 
                        ? `Holding Release... (${releaseSeconds}s)` 
                        : 'Try Release Action (5s)'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleNoticed(currentStep.id)}
                    className={`px-3.5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer border flex items-center gap-1.5 ${
                      noticedTension[currentStep.id]
                        ? isNightActive
                          ? 'bg-amber-950/80 border-amber-700 text-amber-200'
                          : 'bg-amber-100 border-amber-300 text-amber-900'
                        : isNightActive
                        ? 'bg-[#1e1412] border-[#3a2825] text-[#f4e2c6] hover:bg-[#2d1e1b]'
                        : 'bg-white border-[#edeae1] text-[#3b4a3a] hover:bg-[#f5f2e9]'
                    }`}
                  >
                    <CheckCircle2 size={13} className={noticedTension[currentStep.id] ? (isNightActive ? 'text-amber-400' : 'text-amber-600') : (isNightActive ? 'text-[#e3ccb8]' : 'text-gray-400')} />
                    <span>
                      {noticedTension[currentStep.id] ? 'Tension Noticed' : 'Mark Tension Noticed'}
                    </span>
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Footer Controls & Navigation */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className={`w-full sm:w-auto px-4 py-2 rounded-full text-xs font-bold disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-1 cursor-pointer ${
                isNightActive 
                  ? 'bg-[#2d1e1b] text-[#f4e2c6] hover:bg-[#3a2825]'
                  : 'bg-[#f1ede4] text-[#5a6a59] hover:bg-[#ede9dc]'
              }`}
            >
              <ChevronLeft size={14} />
              <span>Previous</span>
            </button>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={handleNext}
                className="flex-1 sm:flex-none px-6 py-2.5 rounded-full text-xs font-extrabold bg-[#8ba88f] hover:bg-[#78967c] text-white shadow-3xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>{currentIndex === totalSteps - 1 ? 'Complete Scan' : 'Next Area'}</span>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Summary / Completion Screen */
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`mt-5 p-6 rounded-3xl border space-y-4 text-center ${
            isNightActive 
              ? 'bg-[#18261e] border-[#253a2d]' 
              : 'bg-[#f6fbf7] border-[#d6e2d8]'
          }`}
        >
          <div className="w-12 h-12 rounded-full bg-[#8ba88f]/20 text-[#8ba88f] flex items-center justify-center mx-auto">
            <Sparkles size={22} />
          </div>

          <div className="space-y-1">
            <h4 className={`text-lg font-extrabold ${
              isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
            }`}>
              Body Scan Walkthrough Complete
            </h4>
            <p className={`text-xs max-w-md mx-auto leading-relaxed ${
              isNightActive ? 'text-[#e3ccb8]' : 'text-[#5a6a59]'
            }`}>
              Thank you for pausing to check in with your body. Simply noticing tension is a meaningful step toward gentle relief.
            </p>
          </div>

          {/* Noticed summary */}
          {Object.keys(noticedTension).filter(k => noticedTension[k]).length > 0 && (
            <div className={`p-3.5 rounded-2xl border text-left max-w-md mx-auto space-y-1.5 ${
              isNightActive
                ? 'bg-[#121c16] border-[#2d1e1b]'
                : 'bg-white/90 border-[#edeae1]'
            }`}>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#c27052]">
                Areas Where You Noticed Tension Today:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {Object.keys(noticedTension).filter(k => noticedTension[k]).map(id => {
                  const area = BODY_SCAN_STEPS.find(s => s.id === id);
                  return (
                    <span key={id} className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                      isNightActive 
                        ? 'bg-amber-950/80 border-amber-700 text-amber-200' 
                        : 'bg-amber-100 border-amber-300 text-amber-900'
                    }`}>
                      {area?.name}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          <div className="pt-2 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              className={`px-5 py-2.5 rounded-full text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer shadow-3xs ${
                isNightActive 
                  ? 'bg-[#251816] border-[#3a2825] text-[#f4e2c6] hover:bg-[#2d1e1b]'
                  : 'bg-white border-[#edeae1] text-[#2c3e2b] hover:bg-[#fbfaf5]'
              }`}
            >
              <RotateCcw size={13} />
              <span>Start Fresh Walkthrough</span>
            </button>
          </div>
        </motion.div>
      )}

      {/* Quiet Non-Clinical Disclaimer */}
      <div className={`mt-6 pt-4 border-t border-dashed flex items-start gap-2 text-[10.5px] leading-relaxed ${
        isNightActive ? 'border-[#3a2825] text-[#e3ccb8]' : 'border-[#edeae1]/60 text-[#7e8c7d]'
      }`}>
        <Info size={13} className="shrink-0 mt-0.5 text-[#c27052]" />
        <p>
          <span className={`font-semibold ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>Quiet reminder:</span> If physical tension is frequent, severe, or painful, it's worth mentioning to a healthcare professional — this tool is a gentle noticing check-in, not medical advice.
        </p>
      </div>
    </div>
  );
}
