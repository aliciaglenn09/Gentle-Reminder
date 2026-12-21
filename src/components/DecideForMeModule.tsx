import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Dices, 
  Utensils, 
  Shirt, 
  CheckSquare, 
  Home, 
  Coffee, 
  HelpCircle, 
  Plus, 
  Trash2, 
  RotateCcw, 
  Check, 
  ArrowRight,
  ListFilter,
  PenTool,
  ToggleLeft,
  ToggleRight,
  Info
} from 'lucide-react';
import { Chore, PlannerTask } from '../types';

export type DecisionDomain = 'food' | 'outfit' | 'task' | 'chore' | 'free_time' | 'something_else';

interface DecideForMeModuleProps {
  chores?: Chore[];
  todaysTasks?: PlannerTask[];
  isNightActive?: boolean;
}

const DOMAIN_CONFIGS: Record<DecisionDomain, {
  label: string;
  icon: React.ElementType;
  defaultSavedIdeas: string[];
  placeholderPrefix: string;
}> = {
  food: {
    label: 'Food',
    icon: Utensils,
    placeholderPrefix: 'e.g. Cook pasta vs Order sushi',
    defaultSavedIdeas: [
      'Cook a simple meal at home',
      'Order easy takeout',
      'Warm soup & crusty bread',
      'Quick sandwich or wrap',
      'Reheat leftovers & fresh salad'
    ]
  },
  outfit: {
    label: 'Outfit',
    icon: Shirt,
    placeholderPrefix: 'e.g. Soft sweater vs Joggers set',
    defaultSavedIdeas: [
      'Comfy loungewear & soft socks',
      'Clean neutral sweater & favorite jeans',
      'Athletic soft tee & easy pants',
      'Layered cozy cardigan outfit'
    ]
  },
  task: {
    label: 'Task',
    icon: CheckSquare,
    placeholderPrefix: 'e.g. Clear inbox vs Draft summary',
    defaultSavedIdeas: [
      'Organize digital workspace',
      'Respond to pending messages',
      'Complete key focus task',
      'Tidy desk & file notes'
    ]
  },
  chore: {
    label: 'Chore',
    icon: Home,
    placeholderPrefix: 'e.g. Fold laundry vs Unload dishwasher',
    defaultSavedIdeas: [
      'Unload or load dishwasher',
      'Fold clean laundry pile',
      'Take out trash & recycling',
      'Wipe down kitchen counters',
      'Quick 5-minute floor sweep'
    ]
  },
  free_time: {
    label: 'Free Time',
    icon: Coffee,
    placeholderPrefix: 'e.g. Read a book vs Gentle walk',
    defaultSavedIdeas: [
      'Read a chapter of a book',
      'Go for a gentle 10-min walk',
      'Listen to a calming podcast or album',
      'Enjoy a quiet tea break with no screen',
      'Doodle, journal, or rest quietly'
    ]
  },
  something_else: {
    label: 'Something Else',
    icon: HelpCircle,
    placeholderPrefix: 'e.g. Option A vs Option B',
    defaultSavedIdeas: [
      'Go with Option A',
      'Go with Option B',
      'Take a 15-min pause before deciding',
      'Ask a friend or trusted partner'
    ]
  }
};

export default function DecideForMeModule({
  chores = [],
  todaysTasks = [],
  isNightActive = false,
}: DecideForMeModuleProps) {
  const [domain, setDomain] = useState<DecisionDomain>('food');
  const [mode, setMode] = useState<'custom' | 'saved'>('custom');

  // Custom Options state (2 to 4 options)
  const [customInputs, setCustomInputs] = useState<string[]>(['', '']);

  // Saved Selected items state
  const [selectedSavedIndices, setSelectedSavedIndices] = useState<number[]>([]);
  // Selected chores / tasks IDs
  const [selectedChoreIds, setSelectedChoreIds] = useState<string[]>([]);
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);

  // Result state
  const [isShuffling, setIsShuffling] = useState<boolean>(false);
  const [shuffleDisplay, setShuffleDisplay] = useState<string>('');
  const [result, setResult] = useState<string | null>(null);

  // Reversibility toggle state
  const [canChangeMind, setCanChangeMind] = useState<boolean>(true);

  // Helper to handle domain change
  const handleDomainChange = (d: DecisionDomain) => {
    setDomain(d);
    setResult(null);
    setSelectedSavedIndices([]);
    setSelectedChoreIds([]);
    setSelectedTaskIds([]);
  };

  // Helper for custom inputs change
  const handleCustomInputChange = (index: number, val: string) => {
    const updated = [...customInputs];
    updated[index] = val;
    setCustomInputs(updated);
    setResult(null);
  };

  const handleAddCustomInput = () => {
    if (customInputs.length < 4) {
      setCustomInputs([...customInputs, '']);
    }
  };

  const handleRemoveCustomInput = (index: number) => {
    if (customInputs.length > 2) {
      const updated = customInputs.filter((_, i) => i !== index);
      setCustomInputs(updated);
      setResult(null);
    }
  };

  // Get current active options array based on mode
  const getActiveOptions = (): string[] => {
    if (mode === 'custom') {
      return customInputs.map(s => s.trim()).filter(Boolean);
    }

    if (domain === 'chore') {
      const activeChores = chores.filter(c => !c.completed);
      if (activeChores.length > 0) {
        return activeChores
          .filter(c => selectedChoreIds.includes(c.id))
          .map(c => c.text);
      }
    }

    if (domain === 'task') {
      const activeTasks = todaysTasks.filter(t => !t.completed);
      if (activeTasks.length > 0) {
        return activeTasks
          .filter(t => selectedTaskIds.includes(t.id))
          .map(t => t.text);
      }
    }

    // Default saved ideas
    const ideas = DOMAIN_CONFIGS[domain].defaultSavedIdeas;
    return selectedSavedIndices.map(i => ideas[i]).filter(Boolean);
  };

  const activeOptions = getActiveOptions();
  const canPick = activeOptions.length >= 2;

  // Pick action
  const handlePickForMe = () => {
    if (!canPick || isShuffling) return;

    setIsShuffling(true);
    setResult(null);

    let count = 0;
    const interval = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * activeOptions.length);
      setShuffleDisplay(activeOptions[randomIndex]);
      count++;

      if (count >= 10) {
        clearInterval(interval);
        const finalChoice = activeOptions[Math.floor(Math.random() * activeOptions.length)];
        setResult(finalChoice);
        setIsShuffling(false);
      }
    }, 60);
  };

  // Saved list source items
  const uncompletedChores = chores.filter(c => !c.completed);
  const uncompletedTasks = todaysTasks.filter(t => !t.completed);
  const defaultIdeas = DOMAIN_CONFIGS[domain].defaultSavedIdeas;

  const toggleSavedIndex = (idx: number) => {
    if (selectedSavedIndices.includes(idx)) {
      setSelectedSavedIndices(selectedSavedIndices.filter(i => i !== idx));
    } else {
      if (selectedSavedIndices.length < 4) {
        setSelectedSavedIndices([...selectedSavedIndices, idx]);
      }
    }
    setResult(null);
  };

  const toggleChoreSelection = (id: string) => {
    if (selectedChoreIds.includes(id)) {
      setSelectedChoreIds(selectedChoreIds.filter(i => i !== id));
    } else {
      if (selectedChoreIds.length < 4) {
        setSelectedChoreIds([...selectedChoreIds, id]);
      }
    }
    setResult(null);
  };

  const toggleTaskSelection = (id: string) => {
    if (selectedTaskIds.includes(id)) {
      setSelectedTaskIds(selectedTaskIds.filter(i => i !== id));
    } else {
      if (selectedTaskIds.length < 4) {
        setSelectedTaskIds([...selectedTaskIds, id]);
      }
    }
    setResult(null);
  };

  return (
    <div className={`p-5 rounded-3xl border space-y-6 ${
      isNightActive ? 'bg-[#1c1210] border-[#3a2825] text-[#e3ccb8]' : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
    }`} id="decide-for-me-tool">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-dashed border-[#edeae1] dark:border-[#3a2825] pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-2xl bg-[#8ba88f]/15 text-[#8ba88f]">
              <Dices size={20} />
            </div>
            <div>
              <h3 className="font-extrabold text-base tracking-tight flex items-center gap-2">
                <span>Decide For Me</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-extrabold bg-[#e6ede8] dark:bg-[#281a17] text-[#58735c] dark:text-[#e6855e]">
                  Toolkit Tool
                </span>
              </h3>
              <p className="text-xs opacity-80 leading-relaxed">
                Stuck between options? Let gentle chance make the call and remove decision weight.
              </p>
            </div>
          </div>
        </div>

        {result && (
          <button
            onClick={() => setResult(null)}
            className="px-3 py-1.5 rounded-xl border border-[#edeae1] dark:border-[#3a2825] text-xs font-bold text-[#58735c] dark:text-[#a89284] hover:bg-[#fbfaf5] dark:hover:bg-[#221614] transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>Reset Decision</span>
          </button>
        )}
      </div>

      {/* Step 1: Select Domain */}
      <div className="space-y-2.5">
        <label className="text-xs font-extrabold text-[#58735c] dark:text-[#a89284] uppercase tracking-wider block">
          1. What domain are you deciding for?
        </label>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
          {(Object.keys(DOMAIN_CONFIGS) as DecisionDomain[]).map((dKey) => {
            const cfg = DOMAIN_CONFIGS[dKey];
            const IconComp = cfg.icon;
            const isSelected = domain === dKey;

            return (
              <button
                key={dKey}
                type="button"
                onClick={() => handleDomainChange(dKey)}
                className={`p-3 rounded-2xl border text-center flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#e6ede8] dark:bg-[#281a17] border-[#8ba88f] text-[#2c3e2b] dark:text-[#f4e2c6] shadow-3xs'
                    : 'bg-[#fbfaf5] dark:bg-[#221614] border-[#f1ede4] dark:border-[#3a2825] opacity-75 hover:opacity-100'
                }`}
              >
                <IconComp size={18} className={isSelected ? 'text-[#8ba88f]' : 'text-[#8a8370]'} />
                <span className="text-xs font-extrabold">{cfg.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Choose Option Source (Custom vs Saved) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-extrabold text-[#58735c] dark:text-[#a89284] uppercase tracking-wider block">
            2. Enter 2 to 4 options to choose between
          </label>

          <div className="flex items-center gap-1 bg-[#f0eee6] dark:bg-[#221614] p-1 rounded-xl text-xs font-bold">
            <button
              type="button"
              onClick={() => setMode('custom')}
              className={`px-3 py-1 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                mode === 'custom'
                  ? 'bg-white dark:bg-[#1c1210] text-[#2c3e2b] dark:text-[#f4e2c6] shadow-3xs'
                  : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
              }`}
            >
              <PenTool size={12} />
              <span>Type Options</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('saved')}
              className={`px-3 py-1 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                mode === 'saved'
                  ? 'bg-white dark:bg-[#1c1210] text-[#2c3e2b] dark:text-[#f4e2c6] shadow-3xs'
                  : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
              }`}
            >
              <ListFilter size={12} />
              <span>Pick Saved / Ideas</span>
            </button>
          </div>
        </div>

        {/* CUSTOM INPUTS FORM */}
        {mode === 'custom' && (
          <div className="space-y-2.5 p-4 rounded-2xl bg-[#fbfaf5] dark:bg-[#221614] border border-[#f1ede4] dark:border-[#3a2825]">
            <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284]">
              Type 2 to 4 options you are currently stuck between:
            </p>

            <div className="space-y-2">
              {customInputs.map((val, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-6 text-center text-xs font-extrabold text-[#8ba88f]">
                    {idx + 1}.
                  </span>
                  <input
                    type="text"
                    value={val}
                    onChange={(e) => handleCustomInputChange(idx, e.target.value)}
                    placeholder={`Option ${idx + 1} (${DOMAIN_CONFIGS[domain].placeholderPrefix})`}
                    className="flex-1 px-3 py-2 rounded-xl border text-xs bg-white dark:bg-[#1c1210] border-[#edeae1] dark:border-[#3a2825] focus:outline-hidden font-medium"
                  />
                  {customInputs.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveCustomInput(idx)}
                      className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg cursor-pointer transition-colors"
                      title="Remove option"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {customInputs.length < 4 && (
              <button
                type="button"
                onClick={handleAddCustomInput}
                className="text-xs font-bold text-[#8ba88f] hover:underline flex items-center gap-1 cursor-pointer pt-1"
              >
                <Plus size={13} />
                <span>+ Add another option (up to 4)</span>
              </button>
            )}
          </div>
        )}

        {/* SAVED ITEMS SELECTOR */}
        {mode === 'saved' && (
          <div className="p-4 rounded-2xl bg-[#fbfaf5] dark:bg-[#221614] border border-[#f1ede4] dark:border-[#3a2825] space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284]">
                Tap 2 to 4 items below to add to your decision pool:
              </p>
              <span className="text-[11px] font-bold text-[#58735c] dark:text-[#a89284]">
                {activeOptions.length} of 4 selected
              </span>
            </div>

            {/* If domain is chore and chores exist */}
            {domain === 'chore' && uncompletedChores.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {uncompletedChores.map((c) => {
                  const isSel = selectedChoreIds.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => toggleChoreSelection(c.id)}
                      className={`p-2.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between gap-2 transition-all cursor-pointer ${
                        isSel
                          ? 'bg-[#e6ede8] dark:bg-[#281a17] border-[#8ba88f] text-[#2c3e2b] dark:text-[#f4e2c6]'
                          : 'bg-white dark:bg-[#1c1210] border-[#edeae1] dark:border-[#3a2825] opacity-80 hover:opacity-100'
                      }`}
                    >
                      <span className="truncate">{c.text}</span>
                      {isSel && <Check size={14} className="text-[#8ba88f] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            ) : domain === 'task' && uncompletedTasks.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {uncompletedTasks.map((t) => {
                  const isSel = selectedTaskIds.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleTaskSelection(t.id)}
                      className={`p-2.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between gap-2 transition-all cursor-pointer ${
                        isSel
                          ? 'bg-[#e6ede8] dark:bg-[#281a17] border-[#8ba88f] text-[#2c3e2b] dark:text-[#f4e2c6]'
                          : 'bg-white dark:bg-[#1c1210] border-[#edeae1] dark:border-[#3a2825] opacity-80 hover:opacity-100'
                      }`}
                    >
                      <span className="truncate">{t.text}</span>
                      {isSel && <Check size={14} className="text-[#8ba88f] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            ) : (
              /* Fallback to default domain ideas */
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {defaultIdeas.map((idea, idx) => {
                  const isSel = selectedSavedIndices.includes(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => toggleSavedIndex(idx)}
                      className={`p-2.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between gap-2 transition-all cursor-pointer ${
                        isSel
                          ? 'bg-[#e6ede8] dark:bg-[#281a17] border-[#8ba88f] text-[#2c3e2b] dark:text-[#f4e2c6]'
                          : 'bg-white dark:bg-[#1c1210] border-[#edeae1] dark:border-[#3a2825] opacity-80 hover:opacity-100'
                      }`}
                    >
                      <span className="truncate">{idea}</span>
                      {isSel && <Check size={14} className="text-[#8ba88f] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ACTION BUTTON & ACTIVE POOL PREVIEW */}
      <div className="space-y-3 pt-1">
        {activeOptions.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="font-extrabold opacity-70">Active options pool:</span>
            {activeOptions.map((opt, i) => (
              <span
                key={i}
                className="px-2.5 py-0.5 rounded-full bg-[#f0eee6] dark:bg-[#281a17] font-semibold text-[#2c3e2b] dark:text-[#f4e2c6] border border-[#edeae1] dark:border-[#3a2825]"
              >
                {i + 1}. {opt}
              </span>
            ))}
          </div>
        )}

        <button
          type="button"
          disabled={!canPick || isShuffling}
          onClick={handlePickForMe}
          className={`w-full py-3.5 px-5 rounded-2xl font-extrabold text-sm transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm ${
            !canPick || isShuffling
              ? 'bg-gray-200 dark:bg-[#281a17] text-gray-400 dark:text-gray-600 cursor-not-allowed shadow-none'
              : 'bg-[#8ba88f] hover:bg-[#729276] text-white'
          }`}
        >
          <Sparkles size={16} className={isShuffling ? 'animate-spin' : ''} />
          <span>{isShuffling ? `Shuffling... (${shuffleDisplay})` : 'Pick for Me'}</span>
        </button>

        {!canPick && (
          <p className="text-[11px] text-center text-[#e6855e] font-semibold">
            Please enter or select at least 2 options above to decide.
          </p>
        )}
      </div>

      {/* RESULT CARD & REVERSIBILITY TOGGLE */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            className={`p-5 rounded-3xl border space-y-4 ${
              isNightActive
                ? 'bg-[#251715] border-[#3a2825]'
                : 'bg-[#e6ede8] border-[#8ba88f]/40 text-[#2c3e2b]'
            }`}
          >
            <div className="space-y-1 text-center">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#58735c] dark:text-[#e6855e]">
                Decision Answer
              </span>
              <p className="text-xs font-semibold opacity-90 italic">
                "Any of these would've been fine — here's your answer:"
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-[#120a08] border border-[#8ba88f]/30 text-center shadow-3xs space-y-1">
              <h4 className="text-base sm:text-lg font-black text-[#2c3e2b] dark:text-[#f4e2c6]">
                {result}
              </h4>
              <p className="text-[11px] text-[#7e8c7d] dark:text-[#a89284]">
                Domain: <span className="capitalize font-bold">{DOMAIN_CONFIGS[domain].label}</span>
              </p>
            </div>

            {/* OPTIONAL REVERSIBILITY TOGGLE / NOTE */}
            <div className="pt-2 border-t border-dashed border-[#8ba88f]/30 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-1.5 cursor-pointer">
                  <button
                    type="button"
                    onClick={() => setCanChangeMind(!canChangeMind)}
                    className="text-[#8ba88f] focus:outline-hidden"
                  >
                    {canChangeMind ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
                  </button>
                  <span>You can always change your mind later</span>
                </label>
              </div>

              {canChangeMind && (
                <p className="text-[11px] text-[#58735c] dark:text-[#a89284] leading-relaxed flex items-start gap-1.5 pl-7">
                  <Info size={13} className="shrink-0 mt-0.5 text-[#8ba88f]" />
                  <span>
                    If seeing this result gave you an immediate flash of relief or quiet preference for another option, honor that intuition! Random selection is often a gentle tool to reveal what you actually wanted all along.
                  </span>
                </p>
              )}
            </div>

            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={handlePickForMe}
                className="px-4 py-2 rounded-xl bg-white dark:bg-[#1c1210] border border-[#edeae1] dark:border-[#3a2825] text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] hover:bg-gray-50 transition-all cursor-pointer flex items-center gap-1.5 shadow-3xs"
              >
                <RotateCcw size={13} />
                <span>Pick Again</span>
              </button>

              <button
                type="button"
                onClick={() => setResult(null)}
                className="px-4 py-2 rounded-xl bg-[#8ba88f] hover:bg-[#729276] text-white text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 shadow-3xs"
              >
                <Check size={13} />
                <span>Done</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
