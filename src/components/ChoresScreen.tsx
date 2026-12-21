import { useState, FormEvent, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Chore, ChoreFrequency, AppTone, HouseholdCircumstances, LifeEvent } from '../types';
import { CheckSquare, Plus, Trash2, RefreshCw, Sparkles, PlusCircle, Play, Clock, Zap, Check, Hourglass, Heart, X, Camera, Image, Columns, Bookmark, ShieldCheck, MoreVertical, Utensils, Droplets, Wind, Moon, Shirt, Sun, ChevronDown, ChevronUp } from 'lucide-react';
import { CHORE_COPY, getToneHeartColor } from '../toneData';
import BeforeAfterPhotoModal from './BeforeAfterPhotoModal';
import CameraPermissionModal from './CameraPermissionModal';
import { getGroupedCategorizedSuggestions, getStarterSuggestions } from '../utils/householdSuggestions';

const getChoreIcon = (text: string) => {
  const lower = text.toLowerCase();
  if (lower.includes('dish') || lower.includes('counter') || lower.includes('kitchen') || lower.includes('plate') || lower.includes('meal') || lower.includes('fridge')) return Utensils;
  if (lower.includes('water') || lower.includes('plant') || lower.includes('soil') || lower.includes('rinse')) return Droplets;
  if (lower.includes('breath') || lower.includes('stretch') || lower.includes('meditat')) return Wind;
  if (lower.includes('vacuum') || lower.includes('sweep') || lower.includes('floor') || lower.includes('window') || lower.includes('mirror') || lower.includes('clean')) return Sparkles;
  if (lower.includes('bed') || lower.includes('sheet') || lower.includes('pillow') || lower.includes('mattress')) return Moon;
  if (lower.includes('trash') || lower.includes('recycling') || lower.includes('bin')) return Trash2;
  if (lower.includes('filter') || lower.includes('battery') || lower.includes('detector') || lower.includes('smoke')) return ShieldCheck;
  if (lower.includes('clothes') || lower.includes('laundry') || lower.includes('wardrobe')) return Shirt;
  return CheckSquare;
};

interface ChoresScreenProps {
  chores: Chore[];
  appTone: AppTone;
  onToggleChore: (id: string) => void;
  onUpdateChore?: (id: string, updates: Partial<Chore>) => void;
  onAddChore: (text: string, frequency: ChoreFrequency, enableBeforeAfterPhoto?: boolean) => void;
  onResetChores: (frequency?: ChoreFrequency) => void;
  onDeleteChore: (id: string) => void;
  onToggleChorePin?: (id: string) => void;
  cameraPermissionEnabled?: boolean;
  setCameraPermissionEnabled?: (enabled: boolean) => void;
  galleryPermissionEnabled?: boolean;
  setGalleryPermissionEnabled?: (enabled: boolean) => void;
  isNightActive: boolean;
  isDailyFlowPinned?: boolean;
  onToggleDailyFlowPin?: () => void;
  isWeeklyFlowPinned?: boolean;
  onToggleWeeklyFlowPin?: () => void;
  householdCircumstances?: HouseholdCircumstances;
  lifeEvents?: LifeEvent[];
  initialFrequency?: ChoreFrequency | 'upcoming';
  showTitleHeader?: boolean;
}

const getTinyFirstStep = (taskText: string): string => {
  const text = taskText.toLowerCase();
  if (text.includes('plant') || text.includes('water')) {
    return "Just walk over and touch the watering can or plant soil. You don't need to pour water yet";
  }
  if (text.includes('dish') || text.includes('kitchen') || text.includes('plate')) {
    return "Just stand by the sink and rinse ONE spoon. No need to wash any plates";
  }
  if (text.includes('vacuum') || text.includes('sweep') || text.includes('floor') || text.includes('clean')) {
    return "Just pick up the broom or stand next to the vacuum. You don't have to turn it on yet";
  }
  if (text.includes('stretch') || text.includes('breath') || text.includes('med')) {
    return "Just close your eyes and take ONE slow deep breath. No timer required";
  }
  if (text.includes('fridge') || text.includes('trash') || text.includes('bin')) {
    return "Just open the container door or pick up a single empty item";
  }
  if (text.includes('bed') || text.includes('sheet') || text.includes('pillow')) {
    return "Just smooth out the pillow or pull up one side of the blanket";
  }
  if (text.includes('clothes') || text.includes('laundry') || text.includes('wardrobe')) {
    return "Just select ONE sock or shirt and place it in the bin";
  }
  if (text.includes('battery') || text.includes('alarm') || text.includes('smoke') || text.includes('phone')) {
    return "Just look at the device screen or pick it up for 3 seconds";
  }
  return "Just pick up or stand next to the tool you need for 10 seconds. No pressure to start the actual chore";
};

export default function ChoresScreen({
  chores,
  appTone,
  onToggleChore,
  onUpdateChore,
  onAddChore,
  onResetChores,
  onDeleteChore,
  onToggleChorePin,
  cameraPermissionEnabled = false,
  setCameraPermissionEnabled,
  galleryPermissionEnabled = false,
  setGalleryPermissionEnabled,
  isNightActive,
  isDailyFlowPinned,
  onToggleDailyFlowPin,
  isWeeklyFlowPinned,
  onToggleWeeklyFlowPin,
  householdCircumstances,
  lifeEvents,
  initialFrequency,
  showTitleHeader = true,
}: ChoresScreenProps) {
  const toneHeartColor = getToneHeartColor(appTone);
  const [selectedFrequency, setSelectedFrequency] = useState<ChoreFrequency | 'upcoming'>(initialFrequency || 'daily');
  const [newChoreText, setNewChoreText] = useState('');

  useEffect(() => {
    if (initialFrequency) {
      setSelectedFrequency(initialFrequency);
    }
  }, [initialFrequency]);
  const [enableBeforeAfterPhotoNew, setEnableBeforeAfterPhotoNew] = useState(false);
  const [addedSuggestions, setAddedSuggestions] = useState<string[]>([]);
  const [openMenuChoreId, setOpenMenuChoreId] = useState<string | null>(null);
  const [showFullLibrary, setShowFullLibrary] = useState<boolean>(false);

  // Close popup menu on outside click
  useEffect(() => {
    const handleOutsideClick = () => setOpenMenuChoreId(null);
    window.addEventListener('click', handleOutsideClick);
    return () => window.removeEventListener('click', handleOutsideClick);
  }, []);

  // Before & After photo states
  const [photoModalChore, setPhotoModalChore] = useState<Chore | null>(null);
  const [photoModalType, setPhotoModalType] = useState<'before' | 'after' | 'view'>('view');
  const [showCameraPermissionWizard, setShowCameraPermissionWizard] = useState(false);
  const [permissionWizardType, setPermissionWizardType] = useState<'camera' | 'gallery' | 'both'>('both');
  const [pendingAction, setPendingAction] = useState<{ type: 'before' | 'after' | 'view'; chore: Chore } | null>(null);

  // Task initiation state for chores
  const [initiationItem, setInitiationItem] = useState<{ id: string; text: string } | null>(null);
  const [initiationMode, setInitiationMode] = useState<'options' | 'timer' | 'tinyStep'>('options');
  const [timerSeconds, setTimerSeconds] = useState(120);
  const [timerIsActive, setTimerIsActive] = useState(false);
  const [timerCompleted, setTimerCompleted] = useState(false);

  // Timer runner
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (timerIsActive && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            setTimerIsActive(false);
            setTimerCompleted(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerIsActive, timerSeconds]);

  const handleOpenPhotoModal = async (chore: Chore, type: 'before' | 'after' | 'view') => {
    let hasCam = cameraPermissionEnabled || localStorage.getItem('gentle_reminder_camera_permission') === 'true';
    let hasGal = galleryPermissionEnabled || localStorage.getItem('gentle_reminder_gallery_permission') === 'true';

    if (!hasCam && typeof navigator !== 'undefined' && navigator.permissions?.query) {
      try {
        const res = await navigator.permissions.query({ name: 'camera' as any });
        if (res.state === 'granted') {
          hasCam = true;
          setCameraPermissionEnabled?.(true);
          localStorage.setItem('gentle_reminder_camera_permission', 'true');
        }
      } catch (e) {}
    }

    if ((!hasCam || !hasGal) && type !== 'view') {
      setPendingAction({ type, chore });
      setPermissionWizardType(!hasCam && !hasGal ? 'both' : !hasCam ? 'camera' : 'gallery');
      setShowCameraPermissionWizard(true);
    } else {
      if (hasCam && !cameraPermissionEnabled) setCameraPermissionEnabled?.(true);
      if (hasGal && !galleryPermissionEnabled) setGalleryPermissionEnabled?.(true);
      setPhotoModalChore(chore);
      setPhotoModalType(type);
    }
  };

  const handlePermissionGranted = () => {
    if (permissionWizardType === 'camera' || permissionWizardType === 'both') {
      setCameraPermissionEnabled?.(true);
    }
    if (permissionWizardType === 'gallery' || permissionWizardType === 'both') {
      setGalleryPermissionEnabled?.(true);
    }
    setShowCameraPermissionWizard(false);
    if (pendingAction) {
      setPhotoModalChore(pendingAction.chore);
      setPhotoModalType(pendingAction.type);
      setPendingAction(null);
    }
  };

  const handleSavePhoto = (type: 'before' | 'after', dataUrl: string) => {
    if (!photoModalChore || !onUpdateChore) return;
    const now = new Date().toISOString();
    const updates: Partial<Chore> = {
      enableBeforeAfterPhoto: true,
    };
    if (type === 'before') {
      updates.beforePhoto = dataUrl;
      updates.beforePhotoTakenAt = now;
    } else {
      updates.afterPhoto = dataUrl;
      updates.afterPhotoTakenAt = now;
    }
    onUpdateChore(photoModalChore.id, updates);
    setPhotoModalChore((prev) => (prev ? { ...prev, ...updates } : null));
  };

  const handleToggleKeepPhotoPair = (keep: boolean) => {
    if (!photoModalChore || !onUpdateChore) return;
    onUpdateChore(photoModalChore.id, { keepPhotoPair: keep });
    setPhotoModalChore((prev) => (prev ? { ...prev, keepPhotoPair: keep } : null));
  };

  const handleRemovePhotoPair = () => {
    if (!photoModalChore || !onUpdateChore) return;
    const updates: Partial<Chore> = {
      beforePhoto: undefined,
      afterPhoto: undefined,
      beforePhotoTakenAt: undefined,
      afterPhotoTakenAt: undefined,
      keepPhotoPair: false,
    };
    onUpdateChore(photoModalChore.id, updates);
    setPhotoModalChore(null);
  };

  const handleToggleChoreWithPhotos = (chore: Chore) => {
    const isCompleting = !chore.completed;
    onToggleChore(chore.id);

    // If user enabled before/after photos and is now marking it complete, but hasn't taken after photo
    if (isCompleting && chore.enableBeforeAfterPhoto && !chore.afterPhoto) {
      handleOpenPhotoModal(chore, 'after');
    }
  };

  const handleJustStart = (chore: Chore) => {
    setInitiationItem({ id: chore.id, text: chore.text });
    setInitiationMode('options');
    setTimerSeconds(120);
    setTimerIsActive(false);
    setTimerCompleted(false);

    if (chore.enableBeforeAfterPhoto && !chore.beforePhoto) {
      handleOpenPhotoModal(chore, 'before');
    }
  };

  const handleTogglePhotoForChore = (chore: Chore) => {
    if (!onUpdateChore) return;
    const newValue = !chore.enableBeforeAfterPhoto;
    onUpdateChore(chore.id, { enableBeforeAfterPhoto: newValue });
    if (newValue && !chore.beforePhoto) {
      handleOpenPhotoModal(chore, 'before');
    }
  };

  const getChoreNextDueDate = (chore: Chore): Date => {
    if (chore.nextReminderAt) {
      const d = new Date(chore.nextReminderAt);
      if (!isNaN(d.getTime())) return d;
    }
    const baseDateStr = chore.lastCompletedAt || chore.completedAt || chore.createdAt;
    const baseDate = baseDateStr ? new Date(baseDateStr) : new Date();
    const dueDate = new Date(baseDate);
    switch (chore.frequency) {
      case 'monthly':
        dueDate.setDate(dueDate.getDate() + 30);
        break;
      case 'quarterly':
        dueDate.setDate(dueDate.getDate() + 90);
        break;
      case 'bi-annual':
        dueDate.setDate(dueDate.getDate() + 180);
        break;
      case 'annual':
        dueDate.setDate(dueDate.getDate() + 365);
        break;
      case 'weekly':
        dueDate.setDate(dueDate.getDate() + 7);
        break;
      case 'daily':
        dueDate.setDate(dueDate.getDate() + 1);
        break;
    }
    return dueDate;
  };

  const isUpcomingMode = selectedFrequency === 'upcoming';
  const effectiveFreqForSuggestions: ChoreFrequency = isUpcomingMode ? 'monthly' : (selectedFrequency as ChoreFrequency);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newChoreText.trim()) return;
    onAddChore(newChoreText.trim(), effectiveFreqForSuggestions, enableBeforeAfterPhotoNew);
    setNewChoreText('');
    setEnableBeforeAfterPhotoNew(false);
  };

  const handleSuggestionClick = (suggestion: string) => {
    onAddChore(suggestion, effectiveFreqForSuggestions);
    setAddedSuggestions((prev) => [...prev, `${effectiveFreqForSuggestions}:${suggestion}`]);
  };

  // Filter chores for selected frequency
  let filteredChores = isUpcomingMode
    ? chores.filter((c) => ['monthly', 'quarterly', 'bi-annual', 'annual'].includes(c.frequency))
    : chores.filter((c) => c.frequency === selectedFrequency);

  if (isUpcomingMode) {
    filteredChores = [...filteredChores].sort(
      (a, b) => getChoreNextDueDate(a).getTime() - getChoreNextDueDate(b).getTime()
    );
  }

  // Get starter suggestions (5-8 items) and filter out already added items
  const starterSuggestions = getStarterSuggestions(effectiveFreqForSuggestions).filter((suggestion) => {
    const key = `${effectiveFreqForSuggestions}:${suggestion}`;
    const isAddedInState = addedSuggestions.includes(key);
    const isAlreadyInChores = filteredChores.some(
      (c) => c.text.trim().toLowerCase() === suggestion.trim().toLowerCase()
    );
    return !isAddedInState && !isAlreadyInChores;
  });

  // Get room-categorized full suggestion library and filter out already added items
  const groupedSuggestions = getGroupedCategorizedSuggestions(
    effectiveFreqForSuggestions,
    householdCircumstances,
    lifeEvents
  ).map((group) => {
    const availableItems = group.items.filter((item) => {
      const key = `${effectiveFreqForSuggestions}:${item}`;
      const isAddedInState = addedSuggestions.includes(key);
      const isAlreadyInChores = filteredChores.some(
        (c) => c.text.trim().toLowerCase() === item.trim().toLowerCase()
      );
      return !isAddedInState && !isAlreadyInChores;
    });
    return {
      category: group.category,
      items: availableItems,
    };
  }).filter((group) => group.items.length > 0);

  const completedCount = filteredChores.filter((c) => c.completed).length;
  const totalCount = filteredChores.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Gentle, pressure-free dynamic feedback messages based on completion level
  const getFeedbackMessage = () => {
    const copy = CHORE_COPY[appTone];
    if (totalCount === 0) return copy.empty;
    if (progressPercent === 0) return copy.zero;
    if (progressPercent < 40) return copy.under40;
    if (progressPercent < 80) return copy.under80;
    if (progressPercent < 100) return copy.under100;
    return copy.full;
  };

  const formatFriendlyDate = (isoStr?: string) => {
    if (!isoStr) return '';
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getRelativeDaysText = (targetIsoStr?: string) => {
    if (!targetIsoStr) return '';
    const target = new Date(targetIsoStr);
    const now = new Date();
    const diffTime = target.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return 'reminder due';
    if (diffDays === 0) return 'due today';
    if (diffDays === 1) return 'due tomorrow';
    if (diffDays < 30) return `in ${diffDays} days`;
    const months = Math.round(diffDays / 30);
    if (months === 1) return 'in ~1 month';
    return `in ~${months} months`;
  };

  const frequencies: { value: ChoreFrequency | 'upcoming'; label: string }[] = [
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'quarterly', label: 'Quarterly' },
    { value: 'bi-annual', label: 'Bi-Annual' },
    { value: 'annual', label: 'Annual' },
    { value: 'upcoming', label: 'Upcoming' },
  ];

  return (
    <div className="space-y-6">
      {/* Informative introductory description */}
      {showTitleHeader && (
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-[#2c3e2b] flex items-center gap-2">
            <CheckSquare className="text-[#8ba88f]" size={22} />
            Worth Doing
          </h2>
          <p className="text-xs text-[#5a6a59] leading-relaxed">
            The everyday things worth doing, whenever you get to them. No pressure, no deadlines — just here when you're ready.
          </p>
        </div>
      )}

      {/* Tabs navigation for Chore Frequencies */}
      <div className="flex bg-[#f1ede4] p-1 rounded-full gap-1 overflow-x-auto no-scrollbar transition-colors max-w-full">
        {frequencies.map((freq) => (
          <button
            key={freq.value}
            onClick={() => setSelectedFrequency(freq.value)}
            className={`px-3.5 sm:px-4 py-2 text-xs font-bold rounded-full transition-all cursor-pointer whitespace-nowrap shrink-0 sm:shrink sm:flex-1 flex items-center justify-center ${
              selectedFrequency === freq.value
                ? 'bg-white text-[#2c3e2b] shadow-3xs'
                : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
            }`}
            id={`tab-chore-frequency-${freq.value}`}
          >
            {freq.label}
          </button>
        ))}
      </div>

      {/* Progress Card (Supportive, low-stimulation) */}
      <div className="bg-[#e6ede8] p-6 rounded-3xl border border-[#d6e2d8] flex flex-col sm:flex-row items-center justify-between gap-4 shadow-2xs">
        <div className="space-y-2 text-center sm:text-left">
          <div className="text-xs font-semibold text-[#58735c] uppercase tracking-wider flex items-center justify-center sm:justify-start gap-1">
            <Sparkles size={12} />
            <span>{selectedFrequency === 'upcoming' ? 'Upcoming Check-ins' : selectedFrequency.charAt(0).toUpperCase() + selectedFrequency.slice(1) + ' Flow'}</span>
            {(selectedFrequency === 'daily' || selectedFrequency === 'weekly') && (
              <button
                onClick={() => {
                  if (selectedFrequency === 'daily' && onToggleDailyFlowPin) {
                    onToggleDailyFlowPin();
                  } else if (selectedFrequency === 'weekly' && onToggleWeeklyFlowPin) {
                    onToggleWeeklyFlowPin();
                  }
                }}
                className="p-1 rounded-full transition-all cursor-pointer ml-1.5"
                title={(selectedFrequency === 'daily' ? isDailyFlowPinned : isWeeklyFlowPinned) ? "Unmirror Flow from My Space" : "Mirror Flow to My Space"}
              >
                <Heart
                  size={13}
                  style={
                    (selectedFrequency === 'daily' ? isDailyFlowPinned : isWeeklyFlowPinned)
                      ? { fill: toneHeartColor, color: toneHeartColor }
                      : { fill: 'none', color: '#aba595' }
                  }
                />
              </button>
            )}
          </div>
          <p className="text-base font-bold text-[#2c3e2b] leading-tight">
            {completedCount} of {totalCount} gentle things complete
          </p>
          <p className="text-xs text-[#5a6a59] max-w-sm italic">
            "{getFeedbackMessage()}"
          </p>
        </div>

        {/* Visual progress circle or status bar */}
        <div className="relative flex items-center justify-center w-20 h-20 shrink-0">
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="40"
              cy="40"
              r="34"
              className="stroke-[#f0ede4]"
              strokeWidth="6"
              fill="transparent"
            />
            <motion.circle
              cx="40"
              cy="40"
              r="34"
              className="stroke-[#8ba88f]"
              strokeWidth="6"
              fill="transparent"
              strokeDasharray={2 * Math.PI * 34}
              animate={{ strokeDashoffset: 2 * Math.PI * 34 * (1 - progressPercent / 100) }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              strokeLinecap="round"
            />
          </svg>
          <span className="absolute text-sm font-bold text-[#3c4f3e]">{progressPercent}%</span>
        </div>
      </div>

      {/* Add Chore Form */}
      <form onSubmit={handleSubmit} className="space-y-2" id="form-add-chore">
        <input
          type="text"
          value={newChoreText}
          onChange={(e) => setNewChoreText(e.target.value)}
          placeholder={`e.g., ${starterSuggestions[0] || 'Wash dishes'}...`}
          className="w-full p-3.5 px-5 rounded-full border border-[#ede9dc] bg-white text-sm text-[#2c3e2b] placeholder-[#aba595] focus:outline-hidden focus:border-[#8ba88f] transition-colors font-medium shadow-3xs"
          maxLength={80}
          id="input-chore-text"
        />

        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          className="w-full p-3 px-6 bg-[#8ba88f] hover:bg-[#6b846f] text-white rounded-full font-bold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-2xs focus:outline-hidden cursor-pointer"
          id="btn-add-chore"
        >
          <Plus size={16} />
          <span>Add</span>
        </motion.button>

        <div className="flex items-center gap-2 px-3 pt-0.5">
          <button
            type="button"
            onClick={() => setEnableBeforeAfterPhotoNew(!enableBeforeAfterPhotoNew)}
            className={`text-[11px] font-semibold flex items-center gap-1.5 px-3 py-1 rounded-full transition-all cursor-pointer ${
              enableBeforeAfterPhotoNew
                ? 'bg-[#e6ede8] text-[#2c3e2b] border border-[#8ba88f]'
                : 'text-[#7e8c7d] hover:text-[#2c3e2b] bg-white/60 border border-transparent'
            }`}
            id="toggle-enable-photo-new"
          >
            <Camera size={13} className={enableBeforeAfterPhotoNew ? 'text-[#8ba88f]' : ''} />
            <span>Enable Before & After photo for this task</span>
            {enableBeforeAfterPhotoNew && <Check size={12} className="text-[#8ba88f] stroke-[3]" />}
          </button>
        </div>
      </form>

      {/* Suggested Chores Library (Starter Pack & Full Categorized Library) */}
      {(starterSuggestions.length > 0 || groupedSuggestions.length > 0) && (
        <div className="space-y-3 bg-[#fbfaf5] p-4.5 sm:p-5 rounded-3xl border border-[#edeae1]">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-[10.5px] font-bold text-[#5a6a59] uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles size={12} className="text-[#8ba88f]" />
              <span>
                Suggested {selectedFrequency.charAt(0).toUpperCase() + selectedFrequency.slice(1)} Starting Points
              </span>
            </h4>
            <button
              type="button"
              onClick={() => setShowFullLibrary(!showFullLibrary)}
              className="text-[11px] font-bold text-[#8ba88f] hover:text-[#4c6e5d] flex items-center gap-1 cursor-pointer transition-colors"
            >
              {showFullLibrary ? (
                <>
                  <span>Show Starter Set</span>
                  <ChevronUp size={13} />
                </>
              ) : (
                <>
                  <span>See More Categories</span>
                  <ChevronDown size={13} />
                </>
              )}
            </button>
          </div>

          {!showFullLibrary ? (
            /* Starter Set (5-8 items) */
            <div>
              {starterSuggestions.length === 0 ? (
                <p className="text-xs text-[#7e8c7d] italic">All starter suggestions added!</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {starterSuggestions.map((suggestion) => {
                    const SugIcon = getChoreIcon(suggestion);
                    return (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => handleSuggestionClick(suggestion)}
                        className="text-[11px] font-bold bg-white text-[#2c3e2b] hover:bg-[#8ba88f] hover:text-white border border-[#edeae1] hover:border-transparent py-1.5 px-3 rounded-full transition-all flex items-center gap-1.5 cursor-pointer shadow-3xs"
                      >
                        <SugIcon size={12} className="shrink-0 text-[#8ba88f]" />
                        <span>{suggestion}</span>
                        <PlusCircle size={10} className="shrink-0 opacity-60 ml-0.5" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            /* Full Categorized Library (Grouped by Room/Category) */
            <div className="space-y-3.5 pt-1">
              {groupedSuggestions.length === 0 ? (
                <p className="text-xs text-[#7e8c7d] italic">All library suggestions added!</p>
              ) : (
                groupedSuggestions.map((group) => {
                  let CatIcon = Sparkles;
                  if (group.category === 'Kitchen') CatIcon = Utensils;
                  else if (group.category === 'Bathroom') CatIcon = Droplets;
                  else if (group.category === 'Bedroom') CatIcon = Moon;
                  else if (group.category === 'Living Areas') CatIcon = Sparkles;
                  else if (group.category === 'Exterior') CatIcon = Sun;

                  return (
                    <div key={group.category} className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#2c3e2b] border-b border-[#edeae1] pb-1">
                        <CatIcon size={13} className="text-[#8ba88f]" />
                        <span>{group.category}</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {group.items.map((suggestion) => {
                          const SugIcon = getChoreIcon(suggestion);
                          return (
                            <button
                              key={suggestion}
                              type="button"
                              onClick={() => handleSuggestionClick(suggestion)}
                              className="text-[11px] font-bold bg-white text-[#2c3e2b] hover:bg-[#8ba88f] hover:text-white border border-[#edeae1] hover:border-transparent py-1.5 px-3 rounded-full transition-all flex items-center gap-1.5 cursor-pointer shadow-3xs"
                            >
                              <SugIcon size={12} className="shrink-0 text-[#8ba88f]" />
                              <span>{suggestion}</span>
                              <PlusCircle size={10} className="shrink-0 opacity-60 ml-0.5" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      )}

      {/* Chores List */}
      <div className="space-y-3" id="chores-list-container">
        {filteredChores.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-8 text-center bg-white rounded-3xl border border-[#edeae1] border-dashed text-[#7e8c7d] space-y-2.5"
          >
            <div className="w-10 h-10 bg-[#fbfaf5] rounded-full flex items-center justify-center mx-auto text-[#8ba88f]">
              <CheckSquare size={18} />
            </div>
            <p className="text-sm font-semibold text-[#2c3e2b]">
              {selectedFrequency === 'upcoming' ? 'No upcoming longer-cycle tasks right now.' : `Your ${selectedFrequency} chore canvas is clear.`}
            </p>
            <p className="text-xs max-w-xs mx-auto text-[#5a6a59]">
              Click any of the starting points above, or type your own custom task to keep things moving gently.
            </p>
          </motion.div>
        ) : (
          <AnimatePresence initial={false}>
            {filteredChores.map((chore) => {
              const ChoreIcon = getChoreIcon(chore.text);
              return (
                <motion.div
                  key={chore.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`p-3.5 sm:p-4 rounded-2xl border transition-all flex flex-col gap-2.5 relative ${
                    openMenuChoreId === chore.id ? 'z-30' : 'z-10'
                  } ${
                    chore.completed
                      ? 'bg-[#fbfaf5] border-[#f1ede4] text-[#8ca08d]'
                      : 'bg-white border-[#edeae1] text-[#2c3e2b] shadow-3xs hover:border-[#dcd5c5]'
                  }`}
                  id={`chore-item-${chore.id}`}
                >
                  {/* ROW 1: Checkbox + Icon Chip + Full-Width Task Name */}
                  <div className="flex items-start gap-2.5 sm:gap-3 w-full">
                    {/* Checkbox */}
                    <button
                      type="button"
                      onClick={() => handleToggleChoreWithPhotos(chore)}
                      className="relative shrink-0 mt-0.5 w-5 h-5 flex items-center justify-center cursor-pointer"
                      id={`btn-toggle-chore-${chore.id}`}
                      aria-label={chore.completed ? `Mark "${chore.text}" as incomplete` : `Mark "${chore.text}" as complete`}
                    >
                      <div
                        className={`w-5 h-5 rounded-lg border-2 transition-colors flex items-center justify-center ${
                          chore.completed
                            ? 'bg-[#8ba88f] border-[#8ba88f]'
                            : 'border-[#94a896] hover:border-[#58735c] bg-white'
                        }`}
                      >
                        {chore.completed && (
                          <motion.svg
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="w-3.5 h-3.5 text-white stroke-3"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </motion.svg>
                        )}
                      </div>
                    </button>

                    {/* Icon Chip */}
                    <div className={`p-1.5 rounded-xl shrink-0 mt-0.5 ${chore.completed ? 'bg-[#f1ede4] text-[#8ca08d]' : 'bg-[#e6ede8] text-[#4c6e5d]'}`}>
                      <ChoreIcon size={14} />
                    </div>

                    {/* Task Title taking up all remaining full width */}
                    <span
                      onClick={() => handleToggleChoreWithPhotos(chore)}
                      className={`text-sm sm:text-[14.5px] font-semibold leading-snug cursor-pointer flex-1 min-w-0 break-normal ${
                        chore.completed ? 'line-through text-[#8ca08d]' : 'text-[#2c3e2b]'
                      }`}
                      title={chore.text}
                    >
                      {chore.text}
                    </span>
                  </div>

                  {/* ROW 2: Supporting Details (Photo pill, Next Due, History) */}
                  <div className="flex flex-wrap items-center gap-2 pl-9 sm:pl-9.5 text-[11px] leading-normal text-[#7e8c7d] w-full">
                    {/* Frequency pill in upcoming view */}
                    {selectedFrequency === 'upcoming' && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#e6ede8] text-[#4c6e5d] capitalize shrink-0">
                        {chore.frequency}
                      </span>
                    )}

                    {/* Photo indicator badge if enabled */}
                    {chore.enableBeforeAfterPhoto && (
                      <button
                        type="button"
                        onClick={() => handleOpenPhotoModal(chore, chore.beforePhoto ? 'after' : 'before')}
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#f1ede4] text-[#5a6a59] hover:bg-[#e6ede8] transition-colors inline-flex items-center gap-1 shrink-0 cursor-pointer"
                        title="View / Take Before & After Photos"
                      >
                        <Camera size={11} className="text-[#8ba88f]" />
                        <span>
                          {chore.beforePhoto && chore.afterPhoto ? '2 Photos' : chore.beforePhoto ? 'Before Photo' : 'Add Photo'}
                        </span>
                      </button>
                    )}

                    {/* Completion History & Next Due Reminder */}
                    {(() => {
                      const nextDueIso = chore.nextReminderAt || getChoreNextDueDate(chore).toISOString();
                      return (
                        <div className="flex flex-wrap items-center gap-x-2 text-[11px] leading-normal text-[#7e8c7d]">
                          {(chore.lastCompletedAt || chore.completedAt) && (
                            <span className="flex items-center gap-1">
                              <Clock size={10.5} className="text-[#8ba88f] shrink-0" />
                              <span>Last done: {formatFriendlyDate(chore.lastCompletedAt || chore.completedAt)}</span>
                              <span>•</span>
                            </span>
                          )}
                          <span className="font-medium text-[#5a6a59]">
                            Next due: {formatFriendlyDate(nextDueIso)} ({getRelativeDaysText(nextDueIso)})
                          </span>
                        </div>
                      );
                    })()}
                  </div>

                  {/* ROW 3: Bottom Action Row (Just Start + Overflow Menu on the left, Pinned status on the right) */}
                  <div className="flex items-center justify-between pt-2 border-t border-[#edeae1]/60 w-full mt-0.5 pl-9 sm:pl-9.5">
                    <div className="flex items-center gap-2">
                      {!chore.completed && (
                        <button
                          type="button"
                          onClick={() => handleJustStart(chore)}
                          className="text-[10.5px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 border bg-white border-[#edeae1] hover:border-[#8ba88f] hover:bg-[#eef5f0] text-[#2c3e2b] transition-all cursor-pointer shadow-3xs"
                        >
                          <Play size={9} className="fill-current text-[#8ba88f]" />
                          <span>Just Start</span>
                        </button>
                      )}

                      {/* Action Menu (...) */}
                      <div className="relative">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuChoreId(openMenuChoreId === chore.id ? null : chore.id);
                          }}
                          className="p-1.5 rounded-lg hover:bg-[#f1ede4] text-[#7e8c7d] hover:text-[#2c3e2b] transition-colors cursor-pointer flex items-center justify-center"
                          title="More options"
                        >
                          <MoreVertical size={15} />
                        </button>

                        {openMenuChoreId === chore.id && (
                          <div 
                            className="absolute left-0 top-full mt-1.5 w-48 rounded-xl bg-white border border-[#edeae1] shadow-2xl z-50 p-1.5 space-y-0.5 text-xs text-[#2c3e2b]"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {onToggleChorePin && (
                              <button
                                type="button"
                                onClick={() => {
                                  onToggleChorePin(chore.id);
                                  setOpenMenuChoreId(null);
                                }}
                                className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-[#f1ede4] flex items-center gap-2 font-medium cursor-pointer text-[#2c3e2b]"
                              >
                                <Heart size={13} style={chore.isPinned ? { fill: toneHeartColor, color: toneHeartColor } : { fill: 'none' }} />
                                <span>{chore.isPinned ? "Unpin from My Space" : "Pin to My Space"}</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => {
                                handleTogglePhotoForChore(chore);
                                setOpenMenuChoreId(null);
                              }}
                              className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-[#f1ede4] flex items-center gap-2 font-medium cursor-pointer text-[#2c3e2b]"
                            >
                              <Camera size={13} className={chore.enableBeforeAfterPhoto ? "text-[#8ba88f]" : ""} />
                              <span>{chore.enableBeforeAfterPhoto ? "Disable Photos" : "Enable Photos"}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                onDeleteChore(chore.id);
                                setOpenMenuChoreId(null);
                              }}
                              className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-red-50 text-red-600 flex items-center gap-2 font-medium cursor-pointer"
                              id={`btn-delete-chore-${chore.id}`}
                            >
                              <Trash2 size={13} />
                              <span>Delete Chore</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {chore.isPinned && (
                      <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#58735c] px-2 py-0.5 rounded-full bg-[#e6ede8]" title="Pinned to My Space">
                        <Heart size={10.5} style={{ fill: toneHeartColor, color: toneHeartColor }} />
                        <span>Pinned</span>
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      {/* Gentle Reset Option */}
      <div className="pt-4 border-t border-[#f1ede4] flex flex-col items-center justify-center gap-2 text-center">
        <p className="text-xs text-[#7e8c7d]">Chores are automatically kept until you decide to refresh.</p>
        <button
          onClick={() => onResetChores(selectedFrequency)}
          className="flex items-center gap-1.5 px-5 py-2 bg-[#f1ede4] hover:bg-[#ede6da] text-[#5a6a59] hover:text-[#2c3e2b] font-bold text-xs rounded-full transition-colors focus:outline-hidden cursor-pointer"
          id="btn-reset-chores"
        >
          <RefreshCw size={12} />
          <span>Clear Completed {selectedFrequency.charAt(0).toUpperCase() + selectedFrequency.slice(1)} Chores</span>
        </button>
      </div>

      {/* Chores Screen Task Initiation Modal */}
      <AnimatePresence>
        {initiationItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-50 select-none"
            id="chore-initiation-overlay"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="w-full max-w-md rounded-[32px] border bg-[#fbfaf5] border-[#edeae1] text-[#2c3e2b] shadow-2xl p-6 sm:p-7 space-y-6 relative overflow-hidden text-center"
            >
              <button
                onClick={() => setInitiationItem(null)}
                className="absolute top-4 right-4 p-1.5 rounded-full transition-colors cursor-pointer z-10 text-[#aba595] hover:text-[#2c3e2b] hover:bg-[#ede9dc]"
                title="Close"
                id="btn-close-chore-initiation"
              >
                <X size={18} />
              </button>

              <div className="absolute -left-12 -top-12 w-32 h-32 rounded-full filter blur-2xl opacity-35 bg-[#8ba88f]" />

              <div className="space-y-4">
                <div className="flex justify-center">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-[#fff5f0] text-[#c27052]">
                    <Zap size={22} className="animate-pulse" />
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#7e8c7d]">
                    Task Initiation Helper
                  </span>
                  <h3 className="text-base font-extrabold tracking-tight leading-snug">
                    "{initiationItem.text}"
                  </h3>
                </div>
              </div>

              {/* Mode: Selection Options */}
              {initiationMode === 'options' && (
                <div className="space-y-4 pt-2">
                  <p className="text-xs text-[#7e8c7d] max-w-xs mx-auto leading-relaxed">
                    Starting can be the hardest part. Let's make it small and pressure-free. How would you like to begin?
                  </p>

                  <div className="flex flex-col gap-2.5">
                    <button
                      onClick={() => setInitiationMode('tinyStep')}
                      className="w-full p-3.5 text-xs font-bold rounded-full transition-all flex items-center justify-center gap-1.5 border bg-white border-[#f1ede4] hover:border-[#8ba88f] text-[#2c3e2b] hover:bg-[#eefcf0] cursor-pointer"
                    >
                      <Sparkles size={14} className="text-[#8ba88f]" />
                      <span>Take One Tiny First Step</span>
                    </button>

                    <button
                      onClick={() => {
                        setInitiationMode('timer');
                        setTimerSeconds(120);
                        setTimerIsActive(true);
                        setTimerCompleted(false);
                      }}
                      className="w-full p-3.5 text-xs font-bold rounded-full transition-all flex items-center justify-center gap-1.5 text-white bg-[#d98a6c] hover:bg-[#c27052] cursor-pointer"
                    >
                      <Clock size={14} />
                      <span>Try a 2-Minute Preview</span>
                    </button>

                    <button
                      onClick={() => setInitiationItem(null)}
                      className="w-full py-2.5 text-xs font-bold rounded-full transition-all bg-[#f0ede4] hover:bg-[#ede9dc] text-[#5a6a59] cursor-pointer"
                    >
                      Never mind, close
                    </button>
                  </div>
                </div>
              )}

              {/* Mode: Tiny Step */}
              {initiationMode === 'tinyStep' && (
                <div className="space-y-5 pt-1">
                  <div className="p-4 rounded-2xl text-xs font-medium leading-relaxed bg-[#fffcf7] border border-[#f5ece1]">
                    <p className="font-bold text-[#c27052] mb-1">Your micro-step:</p>
                    <p className="text-base font-semibold leading-snug">
                      {getTinyFirstStep(initiationItem.text)}
                    </p>
                  </div>

                  <p className="text-[11px] text-[#7e8c7d] italic">
                    "Just do this one small thing. There is absolutely no obligation to do anything more."
                  </p>

                  <div className="flex flex-col gap-2 pt-2">
                    <button
                      onClick={() => {
                        onToggleChore(initiationItem.id);
                        setInitiationItem(null);
                      }}
                      className="w-full py-3 bg-[#8ba88f] text-white text-xs font-bold rounded-full cursor-pointer"
                    >
                      I did it! Mark completed ✓
                    </button>
                    <button
                      onClick={() => setInitiationItem(null)}
                      className="w-full py-2 text-xs font-semibold text-[#aba595] hover:text-[#7e8c7d] cursor-pointer"
                    >
                      Stop without guilt
                    </button>
                  </div>
                </div>
              )}

              {/* Mode: 2-Minute Preview Timer */}
              {initiationMode === 'timer' && (
                <div className="space-y-5 py-2">
                  <div className="flex justify-center flex-col items-center">
                    <div className="text-3xl font-mono font-extrabold text-[#c27052] p-4 bg-black/10 rounded-2xl w-28 tracking-wider">
                      {Math.floor(timerSeconds / 60)}:{(timerSeconds % 60).toString().padStart(2, '0')}
                    </div>
                    <p className="text-[10px] text-[#aba595] font-extrabold tracking-widest mt-1.5 uppercase">
                      Preview Timer
                    </p>
                  </div>

                  {!timerCompleted ? (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold leading-relaxed">
                        Commit to just 2 minutes. When the time is up, you are fully permitted to stop without any guilt!
                      </p>
                      <button
                        onClick={() => setTimerIsActive(!timerIsActive)}
                        className="text-xs font-bold px-3 py-1 rounded-lg border border-[#edeae1] text-[#5a6a59] cursor-pointer"
                      >
                        {timerIsActive ? 'Pause' : 'Resume'}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-xs font-extrabold text-green-500">
                        Time's up! You did the 2-minute preview!
                      </p>
                      <p className="text-xs leading-relaxed">
                        You showed up. Would you like to check this off, or stop without any guilt? Either choice is a massive victory.
                      </p>
                    </div>
                  )}

                  <div className="flex flex-col gap-2 pt-2">
                    {timerCompleted ? (
                      <>
                        {chores.some(c => c.id === initiationItem.id) ? (
                          <button
                            onClick={() => {
                              onToggleChore(initiationItem.id);
                              setInitiationItem(null);
                            }}
                            className="w-full py-3 bg-[#8ba88f] hover:bg-[#58735c] text-white text-xs font-bold rounded-full cursor-pointer"
                          >
                            Check it off! ✓
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              setInitiationItem(null);
                            }}
                            className="w-full py-3 bg-[#8ba88f] hover:bg-[#58735c] text-white text-xs font-bold rounded-full cursor-pointer"
                          >
                            I did it!
                          </button>
                        )}
                        <button
                          onClick={() => setInitiationItem(null)}
                          className="w-full py-2.5 bg-[#f0ede4] hover:bg-[#ede9dc] text-[#5a6a59] text-xs font-bold rounded-full cursor-pointer"
                        >
                          Stop without guilt
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => setInitiationItem(null)}
                        className="w-full py-2 text-xs font-semibold text-[#aba595] hover:text-red-400 cursor-pointer"
                      >
                        Cancel preview early
                      </button>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Camera & Gallery Permission Modal */}
      <CameraPermissionModal
        isOpen={showCameraPermissionWizard}
        permissionType={permissionWizardType}
        onClose={() => {
          setShowCameraPermissionWizard(false);
          setPendingAction(null);
        }}
        onPermissionGranted={handlePermissionGranted}
      />

      {/* Before & After Photo Modal */}
      {photoModalChore && (
        <BeforeAfterPhotoModal
          isOpen={!!photoModalChore}
          onClose={() => setPhotoModalChore(null)}
          chore={photoModalChore}
          captureType={photoModalType}
          onSavePhoto={handleSavePhoto}
          onToggleKeepPhotoPair={handleToggleKeepPhotoPair}
          onRemovePhotoPair={handleRemovePhotoPair}
          cameraPermissionEnabled={cameraPermissionEnabled}
          galleryPermissionEnabled={galleryPermissionEnabled}
          onRequestPermission={(type) => {
            setPermissionWizardType(type);
            setShowCameraPermissionWizard(true);
          }}
        />
      )}
    </div>
  );
}
