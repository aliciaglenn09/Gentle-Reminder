import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, Sliders, Check, Copy, Heart, Volume2, Eye, Hand, Users, MicOff, Move, ShieldAlert, Sparkles, X, ChevronUp, ChevronDown, User, Phone } from 'lucide-react';
import { AppTone, GentleCommunicationSettings, GentleCommunicationLog } from '../types';
import { getToneHeartColor } from '../toneData';

export const DEFAULT_GENTLE_COMM_SETTINGS: GentleCommunicationSettings = {
  buildingPhrases: [
    "I need space right now",
    "I'm overstimulated — please give me quiet",
    "I can't talk right now but I'm okay",
    "I need to step away for a bit",
  ],
  shutdownMessage: "I am not in crisis and do not need emergency services. I am overstimulated and need quiet and space.",
  safePersonName: "",
  safePersonContact: "",
  sensoryTags: [
    "Too loud",
    "Too bright",
    "Too much touch",
    "Too many people talking",
    "Can't find words right now",
    "Need to move",
    "Need stillness",
  ],
};

interface GentleCommunicationToolProps {
  isNightActive: boolean;
  appTone: AppTone;
  gentleCommSettings?: GentleCommunicationSettings;
  onUpdateSettings?: (settings: GentleCommunicationSettings) => void;
  gentleCommLogs?: GentleCommunicationLog[];
  onAddLog?: (log: GentleCommunicationLog) => void;
  onNavigateToSettingsSubTab?: (
    subTab: 'apps' | 'routines' | 'tone' | 'permissions' | 'household' | 'data' | 'info',
    dataSubTab?: 'overview' | 'nightmares' | 'mood_feelings' | 'communication' | 'permission_slips'
  ) => void;
  isPinned?: boolean;
  onTogglePin?: () => void;
  reorderControls?: React.ReactNode;
}

export default function GentleCommunicationTool({
  isNightActive,
  appTone,
  gentleCommSettings = DEFAULT_GENTLE_COMM_SETTINGS,
  onUpdateSettings,
  gentleCommLogs = [],
  onAddLog,
  onNavigateToSettingsSubTab,
  isPinned,
  onTogglePin,
  reorderControls,
}: GentleCommunicationToolProps) {
  const toneHeartColor = getToneHeartColor(appTone);

  const [intensity, setIntensity] = useState<number | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedPhrase, setSelectedPhrase] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [copiedPhrase, setCopiedPhrase] = useState<boolean>(false);
  const [justLogged, setJustLogged] = useState<boolean>(false);
  const [showFullTakeover, setShowFullTakeover] = useState<boolean>(false);

  const activeSettings = {
    buildingPhrases: gentleCommSettings.buildingPhrases?.length
      ? gentleCommSettings.buildingPhrases
      : DEFAULT_GENTLE_COMM_SETTINGS.buildingPhrases,
    shutdownMessage: gentleCommSettings.shutdownMessage || DEFAULT_GENTLE_COMM_SETTINGS.shutdownMessage,
    safePersonName: gentleCommSettings.safePersonName || '',
    safePersonContact: gentleCommSettings.safePersonContact || '',
    sensoryTags: gentleCommSettings.sensoryTags?.length
      ? gentleCommSettings.sensoryTags
      : DEFAULT_GENTLE_COMM_SETTINGS.sensoryTags,
  };

  const handleSelectIntensity = (val: number) => {
    setIntensity(val);
    setJustLogged(false);
    if (val >= 8) {
      setShowFullTakeover(true);
    } else if (val >= 5 && activeSettings.buildingPhrases.length > 0) {
      if (!selectedPhrase) {
        setSelectedPhrase(activeSettings.buildingPhrases[0]);
      }
    }
  };

  const handleToggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleCopyPhrase = (textToCopy: string) => {
    navigator.clipboard.writeText(textToCopy);
    setCopiedPhrase(true);
    setTimeout(() => setCopiedPhrase(false), 2000);
  };

  const handleSaveCheckIn = (isTakeover = false) => {
    if (intensity === null) return;

    const newLog: GentleCommunicationLog = {
      id: `comm-log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      intensity,
      sensoryTags: intensity >= 5 ? selectedTags : [],
      selectedPhrase: intensity >= 8 ? activeSettings.shutdownMessage : (intensity >= 5 ? selectedPhrase : undefined),
      notes: notes.trim() || undefined,
      wasShutdownTakeover: isTakeover || intensity >= 8,
    };

    if (onAddLog) {
      onAddLog(newLog);
    }

    setJustLogged(true);
    if (isTakeover) {
      setShowFullTakeover(false);
    }

    // Reset fields after brief delay
    setTimeout(() => {
      setIntensity(null);
      setSelectedTags([]);
      setSelectedPhrase('');
      setNotes('');
      setJustLogged(false);
    }, 2500);
  };

  // Intensity color styling helpers (using app's natural warm greens, amber, and slate)
  const getIntensityBadgeClass = (level: number) => {
    if (level <= 4) {
      return isNightActive
        ? 'bg-[#1e2a22] text-[#9ec4a3] border-[#2e4033]'
        : 'bg-[#eef5f0] text-[#2c3e2b] border-[#c4d7c7]';
    }
    if (level <= 7) {
      return isNightActive
        ? 'bg-[#2b2416] text-[#e0b56c] border-[#423720]'
        : 'bg-[#fef7e7] text-[#855914] border-[#ebd39e]';
    }
    return isNightActive
      ? 'bg-[#2e1d21] text-[#e89b93] border-[#4a2e33]'
      : 'bg-[#fbf0ed] text-[#8f473c] border-[#e8c0b9]';
  };

  return (
    <div
      className={`p-5 sm:p-6 rounded-3xl border transition-all duration-300 relative ${
        isNightActive
          ? 'bg-[#1a0e0c] border-[#2d1e1b] text-[#e3ccb8]'
          : 'bg-[#fffdf9] border-[#edeae1] shadow-3xs text-[#2c3e2b]'
      }`}
      id="feelings-card-gentle-communication"
    >
      {/* Card Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div
            className={`p-2.5 rounded-2xl ${
              isNightActive
                ? 'bg-[#2d1e1b] text-[#a3c9a8]'
                : 'bg-[#eef5f0] text-[#8ba88f]'
            }`}
          >
            <MessageSquare size={20} />
          </div>
          <div>
            <h4
              className={`font-bold text-sm ${
                isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
              }`}
            >
              Gentle Communication Tool
            </h4>
            <p
              className={`text-xs ${
                isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
              }`}
            >
              Express what you're feeling when words are hard to find.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onTogglePin && (
            <button
              type="button"
              onClick={onTogglePin}
              className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full transition-all cursor-pointer"
              title={
                isPinned ? 'Unpin Gentle Communication' : 'Pin Gentle Communication'
              }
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

          {onNavigateToSettingsSubTab && (
            <button
              type="button"
              onClick={() => onNavigateToSettingsSubTab('data', 'communication')}
              className={`px-2.5 py-1 text-[11px] font-bold rounded-full border transition-all cursor-pointer flex items-center gap-1 ${
                isNightActive
                  ? 'bg-[#2a1d1b] border-[#3a2825] text-[#d4bead] hover:border-[#8ba88f]'
                  : 'bg-white border-[#edeae1] text-[#5a6a59] hover:border-[#8ba88f] shadow-3xs'
              }`}
              title="Set up your phrases & customize"
            >
              <Sliders size={12} />
              <span>Customize</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Form */}
      <div className="space-y-4">
        {/* Step 1: Intensity Scale (1 to 10) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className={isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}>
              1. Overstimulation & Intensity Level
            </span>
            {intensity !== null && (
              <span
                className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${getIntensityBadgeClass(
                  intensity
                )}`}
              >
                {intensity}/10 —{' '}
                {intensity <= 4
                  ? 'Mild'
                  : intensity <= 7
                  ? 'Building Overwhelm'
                  : 'Near Shutdown'}
              </span>
            )}
          </div>
          <p
            className={`text-[11px] ${
              isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
            }`}
          >
            Tap your current sensory intensity level:
          </p>

          <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 pt-1">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((val) => {
              const isSelected = intensity === val;
              let activeColor =
                'bg-[#8ba88f] text-white border-[#8ba88f] shadow-3xs';
              if (val >= 5 && val <= 7) {
                activeColor =
                  'bg-[#d99b26] text-white border-[#d99b26] shadow-3xs';
              } else if (val >= 8) {
                activeColor =
                  'bg-[#c27052] text-white border-[#c27052] shadow-3xs';
              }

              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleSelectIntensity(val)}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                    isSelected
                      ? activeColor
                      : isNightActive
                      ? 'bg-[#2a1d1b] border-[#3a2825] text-[#d4bead] hover:border-[#8ba88f]'
                      : 'bg-white border-[#edeae1] text-[#5a6a59] hover:border-[#8ba88f]'
                  }`}
                >
                  <span className="text-sm font-extrabold">{val}</span>
                  <span className="text-[9px] opacity-80">
                    {val <= 4 ? 'Mild' : val <= 7 ? 'Mod' : 'High'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Area based on Intensity */}
        <AnimatePresence mode="wait">
          {/* Level 1-4: Mild Acknowledgment */}
          {intensity !== null && intensity <= 4 && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className={`p-4 rounded-2xl border space-y-3 ${
                isNightActive
                  ? 'bg-[#18221a] border-[#2e4033]'
                  : 'bg-[#f4f8f5] border-[#d8e6da]'
              }`}
            >
              <div className="flex items-center gap-2">
                <Check className="text-[#8ba88f]" size={16} />
                <span className="font-bold text-xs text-[#2c3e2b] dark:text-[#f4e2c6]">
                  Noted — take what space you need
                </span>
              </div>
              <p className="text-xs text-[#5a6a59] dark:text-[#a89284] leading-relaxed">
                Your system is in a manageable range. No further action or escalation is required right now. Feel free to log a quick note if something is on your mind.
              </p>

              {/* Free Text Field */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#5a6a59] dark:text-[#a89284]">
                  What's bothering you right now? (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Mild background chatter, feeling tired..."
                  className={`w-full px-3 py-2 rounded-xl border text-xs outline-none transition-all ${
                    isNightActive
                      ? 'bg-[#120a08] border-[#3a2825] text-[#f4e2c6] focus:border-[#8ba88f]'
                      : 'bg-white border-[#edeae1] text-[#2c3e2b] focus:border-[#8ba88f]'
                  }`}
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => handleSaveCheckIn(false)}
                  className="px-4 py-2 bg-[#8ba88f] hover:bg-[#7a977e] text-white text-xs font-bold rounded-full transition-all cursor-pointer shadow-3xs"
                >
                  Log Check-In
                </button>
                {justLogged && (
                  <span className="text-xs font-bold text-[#8ba88f] flex items-center gap-1">
                    <Check size={14} /> Saved to log
                  </span>
                )}
              </div>
            </motion.div>
          )}

          {/* Level 5-7: Building Overwhelm */}
          {intensity !== null && intensity >= 5 && intensity <= 7 && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className={`p-4 sm:p-5 rounded-2xl border space-y-4 ${
                isNightActive
                  ? 'bg-[#221c13] border-[#3d311d]'
                  : 'bg-[#fffcf2] border-[#f2e5c9]'
              }`}
            >
              {/* Sensory Tags */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6] block">
                  Sensory Awareness Tags (Select what applies)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {activeSettings.sensoryTags.map((tag) => {
                    const isSelected = selectedTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => handleToggleTag(tag)}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-[#d99b26] text-white border-[#d99b26] shadow-3xs'
                            : isNightActive
                            ? 'bg-[#18100e] border-[#3a2825] text-[#d4bead]'
                            : 'bg-white border-[#edeae1] text-[#5a6a59]'
                        }`}
                      >
                        {isSelected && <Check size={12} />}
                        <span>{tag}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Editable Outward Phrases */}
              <div className="space-y-2 pt-1 border-t border-[#f2e5c9] dark:border-[#3d311d]">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6]">
                    Select phrase to communicate outward:
                  </label>
                  {onNavigateToSettingsSubTab && (
                    <button
                      type="button"
                      onClick={() => onNavigateToSettingsSubTab('data', 'communication')}
                      className="text-[10px] text-[#8ba88f] hover:underline font-bold"
                    >
                      Edit phrase list
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {activeSettings.buildingPhrases.map((phrase) => {
                    const isSelected = selectedPhrase === phrase;
                    return (
                      <button
                        key={phrase}
                        type="button"
                        onClick={() => setSelectedPhrase(phrase)}
                        className={`p-2.5 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer flex items-start gap-2 ${
                          isSelected
                            ? 'bg-[#8ba88f] text-white border-[#8ba88f] shadow-3xs'
                            : isNightActive
                            ? 'bg-[#18100e] border-[#3a2825] text-[#d4bead]'
                            : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                        }`}
                      >
                        <MessageSquare size={14} className="shrink-0 mt-0.5" />
                        <span>"{phrase}"</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Display card for selected phrase */}
              {selectedPhrase && (
                <div
                  className={`p-3.5 rounded-xl border space-y-2 ${
                    isNightActive
                      ? 'bg-[#18100e] border-[#3a2825]'
                      : 'bg-white border-[#edeae1] shadow-3xs'
                  }`}
                >
                  <span className="text-[10px] uppercase font-bold text-[#8ba88f] tracking-wider block">
                    Outward Display Card
                  </span>
                  <p className="text-sm sm:text-base font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] leading-snug">
                    "{selectedPhrase}"
                  </p>

                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => handleCopyPhrase(selectedPhrase)}
                      className="px-3 py-1 bg-[#eef5f0] dark:bg-[#2d1e1b] text-[#2c3e2b] dark:text-[#f4e2c6] text-[11px] font-bold rounded-lg border border-[#c4d7c7] dark:border-[#3a2825] hover:border-[#8ba88f] transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      {copiedPhrase ? <Check size={12} /> : <Copy size={12} />}
                      <span>{copiedPhrase ? 'Copied!' : 'Copy phrase'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Free Text Field */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#5a6a59] dark:text-[#a89284]">
                  What's bothering you right now? (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Too many overlapping noises in the room..."
                  className={`w-full px-3 py-2 rounded-xl border text-xs outline-none transition-all ${
                    isNightActive
                      ? 'bg-[#120a08] border-[#3a2825] text-[#f4e2c6] focus:border-[#8ba88f]'
                      : 'bg-white border-[#edeae1] text-[#2c3e2b] focus:border-[#8ba88f]'
                  }`}
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => handleSaveCheckIn(false)}
                  className="px-5 py-2 bg-[#d99b26] hover:bg-[#c48a1f] text-white text-xs font-bold rounded-full transition-all cursor-pointer shadow-3xs"
                >
                  Log & Save Check-In
                </button>
                {justLogged && (
                  <span className="text-xs font-bold text-[#8ba88f] flex items-center gap-1">
                    <Check size={14} /> Saved to log
                  </span>
                )}
              </div>
            </motion.div>
          )}

          {/* Level 8-10 trigger button if modal closed */}
          {intensity !== null && intensity >= 8 && !showFullTakeover && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className={`p-4 rounded-2xl border space-y-3 ${
                isNightActive
                  ? 'bg-[#2e1d21] border-[#4a2e33]'
                  : 'bg-[#fbf0ed] border-[#e8c0b9]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-[#8f473c] dark:text-[#e89b93]">
                  Level {intensity}/10 — Near-Shutdown Support Ready
                </span>
                <button
                  type="button"
                  onClick={() => setShowFullTakeover(true)}
                  className="px-3 py-1.5 bg-[#c27052] text-white text-xs font-bold rounded-full cursor-pointer"
                >
                  Open Full-Screen Display
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* FULL-SCREEN TAKEOVER MODAL (Intensity 8-10 / Near-Shutdown) */}
      <AnimatePresence>
        {showFullTakeover && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-[#faf8f5]/95 dark:bg-[#160d0b]/95 backdrop-blur-md overflow-y-auto"
            style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
          >
            <div className="max-w-2xl w-full mx-auto space-y-6 my-auto text-left p-6 sm:p-10 bg-white dark:bg-[#201412] rounded-3xl border border-[#e2ded2] dark:border-[#3d2b27] shadow-xl">
              {/* Non-alarming, calm banner */}
              <div className="flex items-center justify-between pb-3 border-b border-[#f0ece1] dark:border-[#382622]">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#f4ece1] dark:bg-[#342420] text-[#785b4f] dark:text-[#e0c4b8] text-xs font-extrabold uppercase tracking-wider">
                    Near-Shutdown Communication
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowFullTakeover(false)}
                  className="p-2 rounded-full hover:bg-[#f0ece1] dark:hover:bg-[#342420] text-[#7e8c7d] dark:text-[#a89284] cursor-pointer"
                  title="Close display"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Big, crisp pre-written message */}
              <div className="space-y-4">
                <p className="text-xl sm:text-2xl font-black text-[#2c3e2b] dark:text-[#f4e2c6] leading-relaxed">
                  "{activeSettings.shutdownMessage}"
                </p>

                {/* Selected Sensory Tags */}
                {selectedTags.length > 0 && (
                  <div className="space-y-1 pt-2">
                    <span className="text-xs font-bold text-[#7e8c7d] dark:text-[#a89284]">
                      Current Sensory Triggers:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedTags.map((tag) => (
                        <span
                          key={tag}
                          className="px-3 py-1 rounded-xl bg-[#eef5f0] dark:bg-[#2b1f1c] text-[#2c3e2b] dark:text-[#f4e2c6] text-xs font-bold border border-[#c4d7c7] dark:border-[#3a2825]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Safe Person Contact info if set */}
                {(activeSettings.safePersonName || activeSettings.safePersonContact) && (
                  <div className="p-4 rounded-2xl bg-[#f8f6f0] dark:bg-[#1a100e] border border-[#e6e2d5] dark:border-[#362521] space-y-1">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#8ba88f]">
                      Safe Contact Person
                    </span>
                    <div className="flex flex-wrap items-center gap-3 text-sm font-bold text-[#2c3e2b] dark:text-[#f4e2c6]">
                      {activeSettings.safePersonName && (
                        <span className="flex items-center gap-1">
                          <User size={14} className="text-[#8ba88f]" />
                          {activeSettings.safePersonName}
                        </span>
                      )}
                      {activeSettings.safePersonContact && (
                        <span className="flex items-center gap-1">
                          <Phone size={14} className="text-[#8ba88f]" />
                          {activeSettings.safePersonContact}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Free Text Field in takeover */}
                <div className="space-y-1 pt-2">
                  <label className="text-xs font-bold text-[#5a6a59] dark:text-[#a89284]">
                    Add a quick note for your history (Optional):
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Taking 15 minutes in a quiet room..."
                    className="w-full px-4 py-2.5 rounded-2xl border text-sm outline-none transition-all bg-[#faf8f5] dark:bg-[#180e0c] border-[#edeae1] dark:border-[#3a2825] text-[#2c3e2b] dark:text-[#f4e2c6]"
                  />
                </div>
              </div>

              {/* Large Acknowledge / Dismiss Button */}
              <div className="pt-4 border-t border-[#f0ece1] dark:border-[#382622]">
                <button
                  type="button"
                  onClick={() => handleSaveCheckIn(true)}
                  className="w-full py-4 bg-[#8ba88f] hover:bg-[#7a977e] text-white font-extrabold text-base rounded-2xl transition-all cursor-pointer shadow-md text-center"
                >
                  Acknowledge & Close
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
