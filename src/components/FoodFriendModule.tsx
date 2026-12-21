import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Utensils,
  Heart,
  Sparkles,
  Check,
  Plus,
  Trash2,
  Search,
  Info,
  X,
  BookOpen,
  Ticket,
  Smile,
  CheckCircle2,
  Dices,
  HeartHandshake,
  ShieldCheck,
  Compass,
  Lightbulb,
  Edit3,
  ArrowLeft,
  ChevronRight,
  History
} from 'lucide-react';

import { ChoreFrequency } from '../types';
import MealPrepHacksSection from './MealPrepHacksSection';

export interface FoodFriendEntry {
  id: string;
  type: 'pre_meal' | 'post_meal' | 'permission' | 'thought';
  timestamp: string; // ISO string
  title: string;
  details?: string;
  tags?: string[];
}

export interface SafeFoodItem {
  id: string;
  name: string;
  note?: string;
}

export interface SensoryNoteItem {
  id: string;
  title: string;
  type: 'easy' | 'hard' | 'combination' | 'general';
  note: string;
}

export interface MealPrepHackItem {
  id: string;
  title: string;
  category: 'Zero Prep' | 'Dish Reduction' | 'Visibility' | 'Sensory' | 'Custom';
  desc: string;
  isCustom?: boolean;
}

const LOCAL_STORAGE_FOOD_FRIEND_KEY = 'gentle_reminder_food_friend_entries';
const LOCAL_STORAGE_INFO_DISMISSED_KEY = 'gentle_reminder_food_friend_info_dismissed';
const LOCAL_STORAGE_SAFE_FOODS_KEY = 'gentle_reminder_safe_foods_v1';
const LOCAL_STORAGE_SENSORY_NOTES_KEY = 'gentle_reminder_sensory_notes_v1';
const LOCAL_STORAGE_MEAL_PREP_HACKS_KEY = 'gentle_reminder_meal_prep_hacks_v1';
const LOCAL_STORAGE_HACK_FAVORITES_KEY = 'gentle_reminder_meal_prep_hack_favorites';
const LOCAL_STORAGE_MINDFUL_TIPS_FAVORITES_KEY = 'gentle_reminder_mindful_tips_favorites';

export interface MindfulTipItem {
  id: string;
  title: string;
  category: 'Slowing Down' | 'Nervous System' | 'Environment' | 'Mindset';
  content: string;
}

export const CURATED_MINDFUL_TIPS: MindfulTipItem[] = [
  {
    id: 'tip-1',
    title: 'The First Three Bites Practice',
    category: 'Slowing Down',
    content: 'Focus fully on texture, temperature, and taste for just the first 3 bites. You do not need to maintain hyper-focus for the entire meal.',
  },
  {
    id: 'tip-2',
    title: 'Put Utensils Down Between Bites',
    category: 'Slowing Down',
    content: 'Setting your fork or sandwich down between bites gives your nervous system time to register satisfaction without rushing.',
  },
  {
    id: 'tip-3',
    title: 'Temperature Grounding',
    category: 'Nervous System',
    content: 'Notice whether warm or cold food feels more soothing. Warm foods tend to calm a nervous system, while cold crisp foods can awaken focus.',
  },
  {
    id: 'tip-4',
    title: 'Comfort-Distraction Permission',
    category: 'Environment',
    content: 'If silent eating causes anxiety, watch a comforting show or listen to music. You do not need a perfect distraction-free environment to nourish yourself.',
  },
  {
    id: 'tip-5',
    title: 'Release Food Guilt & Moral Labels',
    category: 'Mindset',
    content: 'Food is energy, texture, and comfort — not a test of moral goodness. Easy, pre-made, or convenience food is valid nourishment.',
  },
  {
    id: 'tip-6',
    title: 'Check-In at the Midpoint',
    category: 'Slowing Down',
    content: 'Halfway through eating, take one deep breath and ask your body: "How does this taste right now? Do I feel gently full?"',
  },
];

interface FoodFriendModuleProps {
  isNightActive?: boolean;
  onNavigateToDataTab?: () => void;
  onAddChore?: (text: string, frequency: ChoreFrequency, enableBeforeAfterPhoto?: boolean) => void;
  onNavigateToTool?: (toolId: string) => void;
}

// Default Seed Data (Safe Foods)
const DEFAULT_SAFE_FOODS: SafeFoodItem[] = [
  { id: 'sf-1', name: 'Butter Toast', note: 'Warm, predictable texture; zero prep when overwhelmed.' },
  { id: 'sf-2', name: 'Mac & Cheese', note: 'Soothing sensory comfort, easy microwave or 10-min stove prep.' },
  { id: 'sf-3', name: 'Greek Yogurt or Pudding', note: 'No chewing needed when physical energy is super low.' },
  { id: 'sf-4', name: 'Salted Crackers & Cheese', note: 'Quick crunchy bite, easy to eat directly standing at fridge.' },
];

// Default Seed Data (Sensory Notes)
const DEFAULT_SENSORY_NOTES: SensoryNoteItem[] = [
  {
    id: 'sn-1',
    title: 'Crunchy + Cold = High Alert Energy',
    type: 'easy',
    note: 'Chilled apples, celery, or cold crackers help ground me when my brain feels scattered or overstimulated.',
  },
  {
    id: 'sn-2',
    title: 'Chewing Exhaustion on Low-Energy Days',
    type: 'hard',
    note: 'Thick meat or raw tough vegetables take too much physical chewing effort when burnt out. Prefer smoothies or soups.',
  },
  {
    id: 'sn-3',
    title: 'Warm & Soft Soothing Combination',
    type: 'combination',
    note: 'Warm broth with soft noodles or warm oatmeal calms a nervous stomach when feeling anxious.',
  },
];

// Default Seed Data (Meal Prep Hacks)
const CURATED_MEAL_PREP_HACKS: MealPrepHackItem[] = [
  {
    id: 'mph-1',
    title: 'Bypass the Chopping Board',
    category: 'Zero Prep',
    desc: 'Buy pre-chopped frozen onions, minced garlic in a jar, or pre-washed spinach. Saves 15 minutes of prep and eliminates knife/board cleanup.',
  },
  {
    id: 'mph-2',
    title: 'One-Bowl / One-Pot Assembly',
    category: 'Dish Reduction',
    desc: 'Cook and eat directly out of the same microwave bowl or small saucepan. Skipping serving plates removes dish-washing dread.',
  },
  {
    id: 'mph-3',
    title: 'Keep Safe Foods Visible at Eye-Level',
    category: 'Visibility',
    desc: 'Store ready-to-eat safe snacks on the middle fridge shelf or on top of the counter. Out-of-sight food often spoils from object impermanence.',
  },
  {
    id: 'mph-4',
    title: 'The Electric Kettle Shortcut',
    category: 'Zero Prep',
    desc: 'Use a fast electric kettle to boil water in 60 seconds for instant oatmeal, noodles, couscous, or warm miso broth.',
  },
  {
    id: 'mph-5',
    title: 'Disposable Utensils for Burnout Days',
    category: 'Sensory',
    desc: 'Keep paper plates and wooden spoons in the pantry for low-spoon days. Removing dish pressure helps you actually eat.',
  },
  {
    id: 'mph-6',
    title: 'Deconstructed Component Assembly',
    category: 'Zero Prep',
    desc: 'You do not have to assemble a sandwich or salad. Eating deli slices, cheese chunks, and bread side-by-side provides exact same nourishment with zero effort.',
  },
  {
    id: 'mph-7',
    title: 'Batch Double Sauce / Rice Only',
    category: 'Dish Reduction',
    desc: 'Instead of cooking complex meals, cook extra rice or grain cups and microwave them as needed to pair with quick canned beans or sauces.',
  },
];

// 1. Not Hungry, But Should Eat — Options
const HUNGER_TYPES = [
  {
    id: 'physical',
    label: 'Physical Emptiness',
    desc: 'Stomach grumbling, hollow sensation, or physical hunger pangs.',
  },
  {
    id: 'blood_sugar',
    label: 'Low Energy / Shaky',
    desc: 'Foggy brain, lightheadedness, or feeling weak/irritable.',
  },
  {
    id: 'sensory',
    label: 'Sensory / Taste Craving',
    desc: 'Seeking a specific texture, temperature, or flavor profile.',
  },
  {
    id: 'emotional',
    label: 'Seeking Comfort or Break',
    desc: 'Needing warmth, grounding, a pause from work, or emotional ease.',
  },
  {
    id: 'executive_dysfunction',
    label: 'Forgot to Eat / Time Passed',
    desc: 'Noticed hours went by without food; need something approachable.',
  },
  {
    id: 'check_in',
    label: 'General Check-In',
    desc: 'Just pausing to check in with my body before eating.',
  },
];

const TEXTURE_PREFERENCES = [
  { id: 'warm', label: 'Warm & Soothing', desc: 'Soup, oatmeal, toast, tea, warm bowl' },
  { id: 'crunchy', label: 'Crunchy & Crispy', desc: 'Crackers, chips, carrots, nuts, toast' },
  { id: 'soft', label: 'Soft & Low-Effort', desc: 'Smoothie, yogurt, mashed food, eggs' },
  { id: 'cool', label: 'Cool & Refreshing', desc: 'Fruit, iced drink, salad, chilled snack' },
  { id: 'savory', label: 'Savory & Salty', desc: 'Cheese, broth, pickles, savory snack' },
  { id: 'sweet', label: 'Gentle Sweetness', desc: 'Berries, dark chocolate, honey, muffin' },
];

const EFFORT_LEVELS = [
  { id: 'zero', label: 'Zero Effort', desc: 'Eat directly from fridge or pantry (no prep, no utensils)' },
  { id: 'minimal', label: 'Minimal Prep', desc: 'Microwave, toaster, or simple 2-minute assembly' },
  { id: 'moderate', label: 'Moderate Energy', desc: 'Stovetop cooking, chopping, or 10-15 minute prep' },
];

// 2. Mindful Pause — Somatic Check-In Options
const MINDFUL_PAUSE_OPTIONS = [
  {
    id: 'nourished',
    label: 'Gently Nourished & Grounded',
    desc: 'Feeling settled, satisfied, and energized.',
    guidance: 'Wonderful. Take a moment to appreciate giving your body nourishment today.',
  },
  {
    id: 'craving',
    label: 'Craving or Seeking Specific Taste',
    desc: 'Seeking a specific crunch, sweetness, saltiness, or sensory comfort.',
    guidance: 'Cravings are your body or nervous system asking for satisfaction, texture, or quick energy. Give yourself permission to enjoy without guilt.',
  },
  {
    id: 'comfort_break',
    label: 'Seeking Comfort or Emotional Break',
    desc: 'Feeling stressed, lonely, or needing a soothing pause.',
    guidance: 'Food provides real comfort and sensory regulation. You can honor this need gently while checking in with what else your mind or heart might need.',
  },
  {
    id: 'still_hungry',
    label: 'Still a Bit Hungry',
    desc: 'Need a little extra food or a small follow-up snack.',
    guidance: 'It is completely normal to need more food. Grab a small add-on or snack without overthinking.',
  },
  {
    id: 'pleasantly_full',
    label: 'Pleasantly Full',
    desc: 'Comfortable fullness with no physical heaviness.',
    guidance: 'A sweet spot of physical comfort. Return to your day at a calm pace.',
  },
  {
    id: 'sluggish',
    label: 'Slightly Heavy or Sluggish',
    desc: 'Body is directing energy toward digestion.',
    guidance: 'Digestion requires real physical energy. Give yourself 15 minutes to sit comfortably and let your body work.',
  },
  {
    id: 'uncomfortable',
    label: 'Full or Bloated',
    desc: 'Feeling physically stuffed, tight, or uncomfortable.',
    guidance: 'Unbutton tight pants, sip warm water, or lie down. Fullness is temporary and not a failure. Your body knows how to digest.',
  },
];

// 3. Permission Slips Library
const PERMISSION_SLIPS_LIBRARY = [
  {
    id: 'fp-1',
    category: 'Executive Dysfunction',
    pattern: 'I should cook a "proper" meal instead of eating snacks.',
    permission: 'Permission to eat a snack plate of random ingredients and call it a full, valid meal.',
  },
  {
    id: 'fp-2',
    category: 'Executive Dysfunction',
    pattern: 'I forgot to eat so now it is too late.',
    permission: 'Permission to eat whenever you notice hunger, regardless of the time on the clock.',
  },
  {
    id: 'fp-3',
    category: 'Food Neutrality',
    pattern: 'Feeling guilty about eating a convenience or processed food.',
    permission: 'Permission to value convenience and accessibility without moral judgement.',
  },
  {
    id: 'fp-4',
    category: 'Food Neutrality',
    pattern: 'Feeling like I need to "earn" or "burn off" food.',
    permission: 'Permission to nourish your body unconditionally. Hunger is a biological need, not a reward.',
  },
  {
    id: 'fp-5',
    category: 'Sensory Safe Foods',
    pattern: 'Eating the same food three days in a row.',
    permission: 'Permission to stick with safe, predictable foods when your sensory cup is full.',
  },
  {
    id: 'fp-6',
    category: 'Unconventional Meals',
    pattern: 'Eating breakfast foods at night or dinner foods in the morning.',
    permission: 'Permission to eat whatever foods feel appetizing regardless of traditional meal times.',
  },
];

// 4. Low-Effort Food Ideas
const LOW_EFFORT_IDEAS = [
  {
    id: 'idea-1',
    title: 'The Snack Plate',
    category: 'No-Cook',
    desc: 'Cheese stick or slice + handful of crackers + apple or grapes + nuts or seeds.',
    effort: '1 min',
  },
  {
    id: 'idea-2',
    title: 'Warm Microwave Bowl',
    category: 'Microwave',
    desc: 'Microwave rice or quinoa cup + canned beans or chickpeas + soy sauce or dressing.',
    effort: '2 mins',
  },
  {
    id: 'idea-3',
    title: 'Upgraded Toast',
    category: 'Simple Prep',
    desc: 'Toasted bread + peanut butter, avocado, or hummus + pinch of salt or honey.',
    effort: '3 mins',
  },
  {
    id: 'idea-4',
    title: 'Liquid / Soft Start',
    category: 'Easy Chew',
    desc: 'Protein shake, yogurt pouch, or warm mug of broth when chewing feels exhausting.',
    effort: '1 min',
  },
  {
    id: 'idea-5',
    title: 'The Quesadilla Wrap',
    category: 'Simple Prep',
    desc: 'Tortilla + shredded cheese or beans, folded and warmed in a skillet or microwave.',
    effort: '3 mins',
  },
  {
    id: 'idea-6',
    title: 'Fruit & Nut Butter Dip',
    category: 'No-Cook',
    desc: 'Sliced banana or apple + spoonful of almond or peanut butter + pretzels.',
    effort: '2 mins',
  },
];

export type FoodFriendFunctionId =
  | 'safe_foods'
  | 'sensory_notes'
  | 'hacks_library'
  | 'not_hungry'
  | 'mindful_pause'
  | 'eating_tips'
  | 'journal';

export interface FoodFriendTileDef {
  id: FoodFriendFunctionId;
  name: string;
  tagline: string;
  badge: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const FOOD_FRIEND_TILES: FoodFriendTileDef[] = [
  {
    id: 'safe_foods',
    name: 'Safe Foods',
    tagline: 'Foods that feel manageable, saved for easy access.',
    badge: 'Manageable list',
    icon: ShieldCheck,
  },
  {
    id: 'sensory_notes',
    name: 'Texture & Sensory Notes',
    tagline: "What feels okay, and what doesn't.",
    badge: 'Sensory observations',
    icon: Compass,
  },
  {
    id: 'hacks_library',
    name: 'Meal Prep Hacks',
    tagline: 'Easy prep ideas you can add to your routine.',
    badge: 'Low-demand ideas',
    icon: Lightbulb,
  },
  {
    id: 'not_hungry',
    name: 'Not Hungry, But Should Eat',
    tagline: 'A gentle check-in for when eating feels hard to start.',
    badge: 'Pre-meal check-in',
    icon: Smile,
  },
  {
    id: 'mindful_pause',
    name: 'Mindful Pause',
    tagline: 'A quick check-in for cravings or big feelings.',
    badge: 'Cravings & feelings',
    icon: HeartHandshake,
  },
  {
    id: 'eating_tips',
    name: 'Mindful Eating Tips',
    tagline: 'Simple ideas for slowing down at meals.',
    badge: 'Permissions & tips',
    icon: Sparkles,
  },
];

export default function FoodFriendModule({
  isNightActive = false,
  onNavigateToDataTab,
  onAddChore,
  onNavigateToTool,
}: FoodFriendModuleProps) {
  // Active Function Selection state (null = Main Tile Screen)
  const [activeFunction, setActiveFunction] = useState<FoodFriendFunctionId | null>(null);

  // Info banner collapse state
  const [isInfoCollapsed, setIsInfoCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(LOCAL_STORAGE_INFO_DISMISSED_KEY) === 'true';
    } catch {
      return false;
    }
  });

  // Not Hungry / Pre-meal form state
  const [selectedHunger, setSelectedHunger] = useState<string | null>(null);
  const [selectedTexture, setSelectedTexture] = useState<string | null>(null);
  const [selectedEffort, setSelectedEffort] = useState<string | null>(null);
  const [preMealNotes, setPreMealNotes] = useState<string>('');
  const [preMealSaved, setPreMealSaved] = useState<boolean>(false);

  // Mindful Pause / Post-meal form state
  const [selectedPauseFeeling, setSelectedPauseFeeling] = useState<string | null>(null);
  const [pauseMealNotes, setPauseMealNotes] = useState<string>('');
  const [pauseSaved, setPauseSaved] = useState<boolean>(false);

  // Safe Foods List State
  const [safeFoods, setSafeFoods] = useState<SafeFoodItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_SAFE_FOODS_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_SAFE_FOODS;
    } catch {
      return DEFAULT_SAFE_FOODS;
    }
  });
  const [newSafeFoodName, setNewSafeFoodName] = useState('');
  const [newSafeFoodNote, setNewSafeFoodNote] = useState('');
  const [editingSafeFoodId, setEditingSafeFoodId] = useState<string | null>(null);
  const [editingSafeFoodName, setEditingSafeFoodName] = useState('');
  const [editingSafeFoodNote, setEditingSafeFoodNote] = useState('');
  const [safeFoodSearch, setSafeFoodSearch] = useState('');

  // Sensory Notes State
  const [sensoryNotes, setSensoryNotes] = useState<SensoryNoteItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_SENSORY_NOTES_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_SENSORY_NOTES;
    } catch {
      return DEFAULT_SENSORY_NOTES;
    }
  });
  const [newSensoryTitle, setNewSensoryTitle] = useState('');
  const [newSensoryType, setNewSensoryType] = useState<'easy' | 'hard' | 'combination' | 'general'>('easy');
  const [newSensoryNote, setNewSensoryNote] = useState('');
  const [editingSensoryId, setEditingSensoryId] = useState<string | null>(null);
  const [editingSensoryTitle, setEditingSensoryTitle] = useState('');
  const [editingSensoryType, setEditingSensoryType] = useState<'easy' | 'hard' | 'combination' | 'general'>('easy');
  const [editingSensoryNote, setEditingSensoryNote] = useState('');
  const [sensoryFilter, setSensoryFilter] = useState<'all' | 'easy' | 'hard' | 'combination' | 'general'>('all');

  // Meal Prep Life Hacks State
  const [mealPrepHacks, setMealPrepHacks] = useState<MealPrepHackItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_MEAL_PREP_HACKS_KEY);
      return saved ? JSON.parse(saved) : CURATED_MEAL_PREP_HACKS;
    } catch {
      return CURATED_MEAL_PREP_HACKS;
    }
  });
  const [favoriteHackIds, setFavoriteHackIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_HACK_FAVORITES_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [newHackTitle, setNewHackTitle] = useState('');
  const [newHackCategory, setNewHackCategory] = useState<'Zero Prep' | 'Dish Reduction' | 'Visibility' | 'Sensory' | 'Custom'>('Zero Prep');
  const [newHackDesc, setNewHackDesc] = useState('');
  const [editingHackId, setEditingHackId] = useState<string | null>(null);
  const [editingHackTitle, setEditingHackTitle] = useState('');
  const [editingHackCategory, setEditingHackCategory] = useState<'Zero Prep' | 'Dish Reduction' | 'Visibility' | 'Sensory' | 'Custom'>('Zero Prep');
  const [editingHackDesc, setEditingHackDesc] = useState('');
  const [hackCategoryFilter, setHackCategoryFilter] = useState<string>('All');

  // Mindful Eating Tips State
  const [favoriteTipIds, setFavoriteTipIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_MINDFUL_TIPS_FAVORITES_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [tipCategoryFilter, setTipCategoryFilter] = useState<string>('All');
  const [tipSearchQuery, setTipSearchQuery] = useState<string>('');

  // Worth Doing Modal State for adding hack/reminder to Worth Doing
  const [worthDoingModalItem, setWorthDoingModalItem] = useState<{
    title: string;
    defaultFreq: ChoreFrequency;
  } | null>(null);
  const [worthDoingSelectedFreq, setWorthDoingSelectedFreq] = useState<ChoreFrequency>('daily');

  // Permission custom state
  const [signedName, setSignedName] = useState<string>('');
  const [permissionSaved, setPermissionSaved] = useState<boolean>(false);

  // Sparks randomizer
  const [selectedIdeaFilter, setSelectedIdeaFilter] = useState<string>('All');
  const [randomizedIdea, setRandomizedIdea] = useState<typeof LOW_EFFORT_IDEAS[0] | null>(null);

  // Saved Entries Log
  const [entries, setEntries] = useState<FoodFriendEntry[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_FOOD_FRIEND_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Manual Journal Note input
  const [journalNoteText, setJournalNoteText] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Toast message
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 2800);
  };

  const toggleInfoCollapsed = () => {
    setIsInfoCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(LOCAL_STORAGE_INFO_DISMISSED_KEY, String(next));
      } catch {}
      return next;
    });
  };

  // Safe Foods Storage Handlers
  const saveSafeFoodsList = (newList: SafeFoodItem[]) => {
    setSafeFoods(newList);
    try {
      localStorage.setItem(LOCAL_STORAGE_SAFE_FOODS_KEY, JSON.stringify(newList));
    } catch (err) {
      console.error('Failed to save safe foods:', err);
    }
  };

  const handleAddSafeFood = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSafeFoodName.trim()) return;
    const newItem: SafeFoodItem = {
      id: 'sf_' + Date.now(),
      name: newSafeFoodName.trim(),
      note: newSafeFoodNote.trim() || undefined,
    };
    const updated = [newItem, ...safeFoods];
    saveSafeFoodsList(updated);
    setNewSafeFoodName('');
    setNewSafeFoodNote('');
    showToast('Added to Safe Foods');
  };

  const handleUpdateSafeFood = (id: string) => {
    if (!editingSafeFoodName.trim()) return;
    const updated = safeFoods.map((sf) =>
      sf.id === id
        ? { ...sf, name: editingSafeFoodName.trim(), note: editingSafeFoodNote.trim() || undefined }
        : sf
    );
    saveSafeFoodsList(updated);
    setEditingSafeFoodId(null);
    showToast('Safe food updated');
  };

  const handleDeleteSafeFood = (id: string) => {
    const updated = safeFoods.filter((sf) => sf.id !== id);
    saveSafeFoodsList(updated);
    showToast('Safe food removed');
  };

  // Sensory Notes Storage Handlers
  const saveSensoryNotesList = (newList: SensoryNoteItem[]) => {
    setSensoryNotes(newList);
    try {
      localStorage.setItem(LOCAL_STORAGE_SENSORY_NOTES_KEY, JSON.stringify(newList));
    } catch (err) {
      console.error('Failed to save sensory notes:', err);
    }
  };

  const handleAddSensoryNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSensoryTitle.trim() || !newSensoryNote.trim()) return;
    const newItem: SensoryNoteItem = {
      id: 'sn_' + Date.now(),
      title: newSensoryTitle.trim(),
      type: newSensoryType,
      note: newSensoryNote.trim(),
    };
    const updated = [newItem, ...sensoryNotes];
    saveSensoryNotesList(updated);
    setNewSensoryTitle('');
    setNewSensoryNote('');
    showToast('Sensory note added');
  };

  const handleUpdateSensoryNote = (id: string) => {
    if (!editingSensoryTitle.trim() || !editingSensoryNote.trim()) return;
    const updated = sensoryNotes.map((sn) =>
      sn.id === id
        ? { ...sn, title: editingSensoryTitle.trim(), type: editingSensoryType, note: editingSensoryNote.trim() }
        : sn
    );
    saveSensoryNotesList(updated);
    setEditingSensoryId(null);
    showToast('Sensory note updated');
  };

  const handleDeleteSensoryNote = (id: string) => {
    const updated = sensoryNotes.filter((sn) => sn.id !== id);
    saveSensoryNotesList(updated);
    showToast('Sensory note removed');
  };

  // Meal Prep Hacks Storage Handlers
  const saveMealPrepHacksList = (newList: MealPrepHackItem[]) => {
    setMealPrepHacks(newList);
    try {
      localStorage.setItem(LOCAL_STORAGE_MEAL_PREP_HACKS_KEY, JSON.stringify(newList));
    } catch (err) {
      console.error('Failed to save meal prep hacks:', err);
    }
  };

  const handleAddMealPrepHack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHackTitle.trim() || !newHackDesc.trim()) return;
    const newItem: MealPrepHackItem = {
      id: 'mph_' + Date.now(),
      title: newHackTitle.trim(),
      category: newHackCategory,
      desc: newHackDesc.trim(),
      isCustom: true,
    };
    const updated = [newItem, ...mealPrepHacks];
    saveMealPrepHacksList(updated);
    setNewHackTitle('');
    setNewHackDesc('');
    showToast('Life hack added to library');
  };

  const handleUpdateMealPrepHack = (id: string) => {
    if (!editingHackTitle.trim() || !editingHackDesc.trim()) return;
    const updated = mealPrepHacks.map((mph) =>
      mph.id === id
        ? { ...mph, title: editingHackTitle.trim(), category: editingHackCategory, desc: editingHackDesc.trim() }
        : mph
    );
    saveMealPrepHacksList(updated);
    setEditingHackId(null);
    showToast('Life hack updated');
  };

  const handleDeleteMealPrepHack = (id: string) => {
    const updated = mealPrepHacks.filter((mph) => mph.id !== id);
    saveMealPrepHacksList(updated);
    showToast('Life hack removed');
  };

  const toggleFavoriteHack = (id: string) => {
    setFavoriteHackIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem(LOCAL_STORAGE_HACK_FAVORITES_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
    showToast(favoriteHackIds.includes(id) ? 'Removed from favorites' : 'Saved to hack favorites!');
  };

  const toggleFavoriteTip = (id: string) => {
    setFavoriteTipIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem(LOCAL_STORAGE_MINDFUL_TIPS_FAVORITES_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
    showToast(favoriteTipIds.includes(id) ? 'Removed from favorites' : 'Saved to tip favorites!');
  };

  const handleAddChoreToWorthDoing = (text: string, frequency: ChoreFrequency) => {
    if (onAddChore) {
      onAddChore(text, frequency);
    }
    try {
      const existing = localStorage.getItem('gentle_reminder_chores');
      const chores = existing ? JSON.parse(existing) : [];
      const newChore = {
        id: 'chore_' + Date.now(),
        text,
        completed: false,
        createdAt: new Date().toISOString(),
        frequency,
        sourceTag: 'Food Friend',
      };
      localStorage.setItem('gentle_reminder_chores', JSON.stringify([newChore, ...chores]));
      window.dispatchEvent(new CustomEvent('chores_updated'));
    } catch (err) {
      console.error('Failed to save chore:', err);
    }
    const freqLabel = frequency.charAt(0).toUpperCase() + frequency.slice(1);
    showToast(`Added "${text}" to Worth Doing (${freqLabel})`);
    setWorthDoingModalItem(null);
  };

  // Entry Log Saver
  const saveEntryToLog = (entry: Omit<FoodFriendEntry, 'id' | 'timestamp'>) => {
    const newEntry: FoodFriendEntry = {
      ...entry,
      id: 'food_friend_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      timestamp: new Date().toISOString(),
    };

    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_FOOD_FRIEND_KEY);
      const existing: FoodFriendEntry[] = saved ? JSON.parse(saved) : [];
      const updated = [newEntry, ...existing];
      localStorage.setItem(LOCAL_STORAGE_FOOD_FRIEND_KEY, JSON.stringify(updated));
      setEntries(updated);
      window.dispatchEvent(new CustomEvent('food_friend_entries_updated'));
    } catch (err) {
      console.error('Failed to save Food Friend entry:', err);
    }
  };

  const handleDeleteEntry = (id: string) => {
    const updated = entries.filter((e) => e.id !== id);
    setEntries(updated);
    try {
      localStorage.setItem(LOCAL_STORAGE_FOOD_FRIEND_KEY, JSON.stringify(updated));
    } catch (err) {
      console.error('Failed to update entries:', err);
    }
    showToast('Entry removed.');
  };

  // Submit Pre-Meal Check-In
  const handleSaveNotHungryCheckIn = () => {
    if (!selectedHunger && !selectedTexture && !selectedEffort && !preMealNotes.trim()) {
      showToast('Please select at least one feeling or note.');
      return;
    }

    const hungerObj = HUNGER_TYPES.find((h) => h.id === selectedHunger);
    const textureObj = TEXTURE_PREFERENCES.find((t) => t.id === selectedTexture);
    const effortObj = EFFORT_LEVELS.find((e) => e.id === selectedEffort);

    const titleParts = [];
    if (hungerObj) titleParts.push(hungerObj.label);
    if (textureObj) titleParts.push(textureObj.label);

    const title = titleParts.length > 0 ? `Check-In: ${titleParts.join(' • ')}` : 'Not Hungry Check-In';

    const detailsArr = [];
    if (effortObj) detailsArr.push(`Prep Energy: ${effortObj.label}`);
    if (preMealNotes.trim()) detailsArr.push(`Notes: ${preMealNotes.trim()}`);

    saveEntryToLog({
      type: 'pre_meal',
      title,
      details: detailsArr.join('\n'),
      tags: [hungerObj?.label, textureObj?.label, effortObj?.label].filter(Boolean) as string[],
    });

    setPreMealSaved(true);
    showToast('Saved to your Noticing Journal.');
  };

  // Submit Mindful Pause Check-In
  const handleSaveMindfulPause = () => {
    if (!selectedPauseFeeling && !pauseMealNotes.trim()) {
      showToast('Please select how you feel or add a note.');
      return;
    }

    const pauseObj = MINDFUL_PAUSE_OPTIONS.find((p) => p.id === selectedPauseFeeling);
    const title = pauseObj ? `Mindful Pause: ${pauseObj.label}` : 'Mindful Pause Check-In';

    const detailsArr = [];
    if (pauseObj) detailsArr.push(pauseObj.guidance);
    if (pauseMealNotes.trim()) detailsArr.push(`Notes: ${pauseMealNotes.trim()}`);

    saveEntryToLog({
      type: 'post_meal',
      title,
      details: detailsArr.join('\n'),
      tags: [pauseObj?.label].filter(Boolean) as string[],
    });

    setPauseSaved(true);
    showToast('Saved to your Noticing Journal.');
  };

  // Submit Food Permission Slip
  const handleSavePermission = (pattern: string, permission: string) => {
    const title = `Permission Slip: ${permission}`;
    const details = `Reframing: "${pattern}"\nSigned by: ${signedName.trim() || 'Self'}`;

    saveEntryToLog({
      type: 'permission',
      title,
      details,
      tags: ['Permission Slip'],
    });

    setPermissionSaved(true);
    showToast('Signed & saved to your journal.');
  };

  // Submit Manual Thought Note
  const handleAddJournalNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!journalNoteText.trim()) return;

    saveEntryToLog({
      type: 'thought',
      title: 'Gentle Food Thought',
      details: journalNoteText.trim(),
      tags: ['Noticing'],
    });

    setJournalNoteText('');
    showToast('Added to your journal.');
  };

  // Spin Low-Effort Randomizer
  const handlePickRandomIdea = () => {
    const filtered =
      selectedIdeaFilter === 'All'
        ? LOW_EFFORT_IDEAS
        : LOW_EFFORT_IDEAS.filter((i) => i.category === selectedIdeaFilter);
    if (filtered.length === 0) return;
    const randomIndex = Math.floor(Math.random() * filtered.length);
    setRandomizedIdea(filtered[randomIndex]);
  };

  // Filtered entries for Journal
  const filteredEntries = entries.filter((e) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      e.title.toLowerCase().includes(q) ||
      (e.details && e.details.toLowerCase().includes(q)) ||
      (e.tags && e.tags.some((t) => t.toLowerCase().includes(q)))
    );
  });

  // Filtered safe foods
  const filteredSafeFoods = safeFoods.filter((sf) => {
    if (!safeFoodSearch.trim()) return true;
    const q = safeFoodSearch.toLowerCase();
    return sf.name.toLowerCase().includes(q) || (sf.note && sf.note.toLowerCase().includes(q));
  });

  // Helper for active function title
  const activeTileDef = FOOD_FRIEND_TILES.find((t) => t.id === activeFunction);

  return (
    <div className="space-y-5" id="food-friend-module">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed top-4 right-4 z-50 px-4 py-2.5 rounded-2xl bg-[#8ba88f] text-white font-bold text-xs shadow-md flex items-center gap-2"
          >
            <Check size={16} />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Header Banner */}
      <div
        className={`p-4 sm:p-5 rounded-3xl border ${
          isNightActive ? 'bg-[#1e1412] border-[#3a2825] text-[#f4efe8]' : 'bg-[#fbfaf5] border-[#f1ede4] text-[#2c3e2b]'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-[#c27052]/15 text-[#c27052] shrink-0">
              <Utensils size={20} />
            </div>
            <div>
              <h3 className="font-extrabold text-base tracking-tight">Food Friend</h3>
              <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                Gentle check-ins, safe foods, sensory alignment, and low-pressure permissions around nourishment.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleInfoCollapsed}
            className={`p-1.5 rounded-xl transition-colors cursor-pointer shrink-0 ${
              isNightActive ? 'text-[#a89284] hover:bg-[#2d1e1b]' : 'text-[#7e8c7d] hover:bg-[#ede8db]'
            }`}
            title={isInfoCollapsed ? 'Show philosophy guide' : 'Hide philosophy guide'}
          >
            <Info size={18} />
          </button>
        </div>

        {/* Collapsible Philosophy Banner */}
        <AnimatePresence>
          {!isInfoCollapsed && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden pt-3.5"
            >
              <div
                className={`p-3.5 rounded-2xl border text-xs leading-relaxed space-y-1.5 ${
                  isNightActive ? 'bg-[#251816] border-[#3a2825] text-[#d0c0b4]' : 'bg-[#f8f4ed] border-[#eee7d9] text-[#5c6a5b]'
                }`}
              >
                <div className="font-bold flex items-center gap-1.5 text-[#c27052]">
                  <Heart size={14} className="fill-current" />
                  <span>Nourishment Without Pressure</span>
                </div>
                <p>
                  Food Friend is not a food or calorie tracker. There are no calorie logs, macro counts, or moral labels ("good" or "bad" food). Every tool here is designed to support self-awareness, ease decision fatigue, and offer gentle permission around eating.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ========================================================= */}
      {/* SCREEN 1: MAIN FUNCTION TILES (when activeFunction === null) */}
      {/* ========================================================= */}
      {activeFunction === null && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Header */}
          <div className="px-1 flex items-center justify-between gap-2">
            <div>
              <h3 className={`text-xs font-bold uppercase tracking-wider ${
                isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
              }`}>
                Select a function
              </h3>
              <p className={`text-xs mt-0.5 ${
                isNightActive ? 'text-[#8c7a6e]' : 'text-[#8a9889]'
              }`}>
                Tap any function below to start a check-in, explore ideas, or access safe foods.
              </p>
            </div>
          </div>

          {/* 6 Tiles Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {FOOD_FRIEND_TILES.map((tile) => {
              const TileIcon = tile.icon;
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => setActiveFunction(tile.id)}
                  className={`p-4 sm:p-5 rounded-3xl border text-left transition-all cursor-pointer group flex flex-col justify-between hover:scale-[1.01] ${
                    isNightActive
                      ? 'bg-[#1e1412] border-[#2d1e1b] hover:bg-[#281a17] hover:border-[#422c27]'
                      : 'bg-white border-[#edeae1] hover:bg-[#fbf9f4] hover:border-[#dcd5c4] shadow-2xs'
                  }`}
                  id={`btn-tile-${tile.id}`}
                >
                  <div className="space-y-1.5 mb-2">
                    <div className="flex items-center justify-between w-full">
                      <span className={`font-bold text-sm sm:text-base ${
                        isNightActive ? 'text-[#f4efe8]' : 'text-[#2c3e2b]'
                      }`}>
                        {tile.name}
                      </span>
                      <div className={`p-2 rounded-xl shrink-0 ${
                        isNightActive ? 'bg-[#2a1d1b] text-[#c27052]' : 'bg-[#f8f0eb] text-[#c27052]'
                      }`}>
                        <TileIcon size={18} />
                      </div>
                    </div>
                    <p className={`text-xs leading-relaxed ${
                      isNightActive ? 'text-[#a89284]' : 'text-[#6b7a6a]'
                    }`}>
                      "{tile.tagline}"
                    </p>
                  </div>

                  <div className="pt-2 flex items-center justify-between border-t border-dashed border-opacity-40">
                    <span className={`text-[11px] font-medium ${
                      isNightActive ? 'text-[#8c7a6e]' : 'text-[#8a9889]'
                    }`}>
                      {tile.badge}
                    </span>
                    <span className={`text-[11px] font-bold flex items-center gap-0.5 ${
                      isNightActive ? 'text-[#e8a382]' : 'text-[#c27052]'
                    }`}>
                      Open <ChevronRight size={14} />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Bottom link to past check-ins */}
          <div className="pt-2 flex justify-center">
            <button
              type="button"
              onClick={() => setActiveFunction('journal')}
              className={`px-4 py-2.5 rounded-2xl border text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                isNightActive
                  ? 'bg-[#1e1412] border-[#2d1e1b] text-[#a89284] hover:text-[#f4efe8] hover:bg-[#281a17]'
                  : 'bg-white border-[#edeae1] text-[#7e8c7d] hover:text-[#2c3e2b] hover:bg-[#fbf9f4] shadow-3xs'
              }`}
              id="btn-view-past-checkins"
            >
              <History size={15} className="text-[#c27052]" />
              <span>View past check-ins</span>
            </button>
          </div>
        </motion.div>
      )}

      {/* ========================================================= */}
      {/* SUB-SCREEN TOP BAR (when activeFunction !== null) */}
      {/* ========================================================= */}
      {activeFunction !== null && (
        <div className="flex items-center justify-between pb-1 border-b border-black/5 dark:border-white/5">
          <button
            type="button"
            onClick={() => {
              setActiveFunction(null);
              setPreMealSaved(false);
              setPauseSaved(false);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              isNightActive
                ? 'bg-[#2a1d1b] text-[#f4efe8] hover:bg-[#382623]'
                : 'bg-white border border-[#f1ede4] text-[#2c3e2b] hover:bg-[#fbfaf5]'
            }`}
            id="btn-back-to-functions"
          >
            <ArrowLeft size={15} />
            <span>Back to functions</span>
          </button>

          {activeTileDef && (
            <span className="text-xs font-bold text-[#c27052] flex items-center gap-1">
              {activeTileDef.name}
            </span>
          )}
          {activeFunction === 'journal' && (
            <span className="text-xs font-bold text-[#c27052]">
              Noticing Journal
            </span>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* FUNCTION 1: SAFE FOODS */}
      {/* ========================================================= */}
      {activeFunction === 'safe_foods' && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          <div className="space-y-1">
            <h4 className="font-extrabold text-sm tracking-tight flex items-center gap-2">
              <ShieldCheck size={18} className="text-[#c27052]" />
              <span>Safe Foods</span>
            </h4>
            <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
              Foods that feel manageable, saved for easy access when decision fatigue hits.
            </p>
          </div>

          {/* Add New Safe Food Form */}
          <form
            onSubmit={handleAddSafeFood}
            className={`p-4 rounded-3xl border space-y-3 ${
              isNightActive ? 'bg-[#1e1412] border-[#3a2825]' : 'bg-white border-[#f1ede4] shadow-3xs'
            }`}
          >
            <h5 className="font-extrabold text-xs flex items-center gap-1.5 text-[#c27052]">
              <Plus size={15} />
              <span>Add a Safe Food</span>
            </h5>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={newSafeFoodName}
                onChange={(e) => setNewSafeFoodName(e.target.value)}
                placeholder="Food name (e.g., Toast with butter, Mac & cheese)..."
                className={`w-full p-2.5 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-[#c27052]/40 ${
                  isNightActive ? 'bg-[#251816] border-[#3a2825] text-[#f4efe8]' : 'bg-[#fbfaf5] border-[#f1ede4] text-[#2c3e2b]'
                }`}
                id="input-safe-food-name"
              />

              <input
                type="text"
                value={newSafeFoodNote}
                onChange={(e) => setNewSafeFoodNote(e.target.value)}
                placeholder="Optional short note (e.g., 'easy when overwhelmed', 'no prep')..."
                className={`w-full p-2.5 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-[#c27052]/40 ${
                  isNightActive ? 'bg-[#251816] border-[#3a2825] text-[#f4efe8]' : 'bg-[#fbfaf5] border-[#f1ede4] text-[#2c3e2b]'
                }`}
                id="input-safe-food-note"
              />
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#c27052] hover:bg-[#b06145] text-white font-bold text-xs transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
                id="btn-add-safe-food"
              >
                <Plus size={15} />
                <span>Save Safe Food</span>
              </button>
            </div>
          </form>

          {/* Search Bar */}
          <div className="relative">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 opacity-40" />
            <input
              type="text"
              value={safeFoodSearch}
              onChange={(e) => setSafeFoodSearch(e.target.value)}
              placeholder="Search your safe foods list..."
              className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-[#c27052]/40 ${
                isNightActive ? 'bg-[#1e1412] border-[#3a2825] text-[#f4efe8]' : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
              }`}
            />
          </div>

          {/* Safe Foods List */}
          {filteredSafeFoods.length === 0 ? (
            <div
              className={`p-8 rounded-3xl border text-center space-y-2 ${
                isNightActive ? 'bg-[#1e1412] border-[#3a2825] text-[#a89284]' : 'bg-[#fbfaf5] border-[#f1ede4] text-[#7e8c7d]'
              }`}
            >
              <ShieldCheck size={28} className="mx-auto opacity-40 text-[#c27052]" />
              <p className="font-bold text-xs sm:text-sm">No safe foods listed yet</p>
              <p className="text-[11px] max-w-xs mx-auto">
                Add simple, predictable foods above so you have an easy reference when decision fatigue hits.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredSafeFoods.map((item) => {
                const isEditing = editingSafeFoodId === item.id;
                return (
                  <div
                    key={item.id}
                    className={`p-4 rounded-2xl border transition-all ${
                      isNightActive ? 'bg-[#1e1412] border-[#3a2825]' : 'bg-white border-[#f1ede4] shadow-3xs'
                    }`}
                  >
                    {isEditing ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={editingSafeFoodName}
                          onChange={(e) => setEditingSafeFoodName(e.target.value)}
                          className={`w-full p-2 rounded-xl border text-xs ${
                            isNightActive ? 'bg-[#251816] border-[#3a2825] text-[#f4efe8]' : 'bg-[#fbfaf5] border-[#f1ede4] text-[#2c3e2b]'
                          }`}
                        />
                        <input
                          type="text"
                          value={editingSafeFoodNote}
                          onChange={(e) => setEditingSafeFoodNote(e.target.value)}
                          placeholder="Optional note..."
                          className={`w-full p-2 rounded-xl border text-xs ${
                            isNightActive ? 'bg-[#251816] border-[#3a2825] text-[#f4efe8]' : 'bg-[#fbfaf5] border-[#f1ede4] text-[#2c3e2b]'
                          }`}
                        />
                        <div className="flex items-center justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setEditingSafeFoodId(null)}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold text-[#7e8c7d]"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateSafeFood(item.id)}
                            className="px-3 py-1 rounded-lg bg-[#c27052] text-white text-xs font-bold"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <span className="font-bold text-xs sm:text-sm text-[#2c3e2b] dark:text-[#f4efe8]">
                            {item.name}
                          </span>
                          {item.note && (
                            <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                              {item.note}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSafeFoodId(item.id);
                              setEditingSafeFoodName(item.name);
                              setEditingSafeFoodNote(item.note || '');
                            }}
                            className={`p-1.5 rounded-lg opacity-60 hover:opacity-100 transition-opacity cursor-pointer ${
                              isNightActive ? 'text-[#a89284] hover:bg-[#2a1d1b]' : 'text-[#7e8c7d] hover:bg-[#f4efe8]'
                            }`}
                            title="Edit entry"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSafeFood(item.id)}
                            className="p-1.5 rounded-lg text-red-400 hover:text-red-600 opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
                            title="Delete entry"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>
      )}

      {/* ========================================================= */}
      {/* FUNCTION 2: TEXTURE & SENSORY NOTES */}
      {/* ========================================================= */}
      {activeFunction === 'sensory_notes' && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          <div className="space-y-1">
            <h4 className="font-extrabold text-sm tracking-tight flex items-center gap-2">
              <Compass size={18} className="text-[#c27052]" />
              <span>Texture & Sensory Notes</span>
            </h4>
            <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
              What feels okay, and what doesn't. Record textures, temperatures, and combinations that soothe or exhaust you.
            </p>
          </div>

          {/* Add Sensory Note Form */}
          <form
            onSubmit={handleAddSensoryNote}
            className={`p-4 rounded-3xl border space-y-3 ${
              isNightActive ? 'bg-[#1e1412] border-[#3a2825]' : 'bg-white border-[#f1ede4] shadow-3xs'
            }`}
          >
            <h5 className="font-extrabold text-xs flex items-center gap-1.5 text-[#c27052]">
              <Plus size={15} />
              <span>Add Sensory Observation</span>
            </h5>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                value={newSensoryTitle}
                onChange={(e) => setNewSensoryTitle(e.target.value)}
                placeholder="Title (e.g. Crunchy + Cold, Chewing Fatigue)..."
                className={`sm:col-span-2 p-2.5 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-[#c27052]/40 ${
                  isNightActive ? 'bg-[#251816] border-[#3a2825] text-[#f4efe8]' : 'bg-[#fbfaf5] border-[#f1ede4] text-[#2c3e2b]'
                }`}
                id="input-sensory-title"
              />

              <select
                value={newSensoryType}
                onChange={(e) => setNewSensoryType(e.target.value as any)}
                className={`p-2.5 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-[#c27052]/40 ${
                  isNightActive ? 'bg-[#251816] border-[#3a2825] text-[#f4efe8]' : 'bg-[#fbfaf5] border-[#f1ede4] text-[#2c3e2b]'
                }`}
              >
                <option value="easy">Easy / Soothing</option>
                <option value="hard">Hard / Exhausting</option>
                <option value="combination">Combination</option>
                <option value="general">General Note</option>
              </select>
            </div>

            <textarea
              value={newSensoryNote}
              onChange={(e) => setNewSensoryNote(e.target.value)}
              placeholder="Describe what feels easy or hard about this texture, temperature, or combination..."
              rows={2}
              className={`w-full p-2.5 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-[#c27052]/40 ${
                isNightActive ? 'bg-[#251816] border-[#3a2825] text-[#f4efe8]' : 'bg-[#fbfaf5] border-[#f1ede4] text-[#2c3e2b]'
              }`}
              id="input-sensory-note"
            />

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#c27052] hover:bg-[#b06145] text-white font-bold text-xs transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
                id="btn-add-sensory-note"
              >
                <Plus size={15} />
                <span>Save Sensory Note</span>
              </button>
            </div>
          </form>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            <span className="text-[11px] font-bold opacity-60 mr-1 shrink-0">Filter:</span>
            {[
              { id: 'all', label: 'All Notes' },
              { id: 'easy', label: 'Easy / Soothing' },
              { id: 'hard', label: 'Hard / Exhausting' },
              { id: 'combination', label: 'Combinations' },
              { id: 'general', label: 'General' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setSensoryFilter(f.id as any)}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  sensoryFilter === f.id
                    ? 'bg-[#c27052] text-white'
                    : isNightActive
                    ? 'bg-[#2a1d1b] text-[#a89284]'
                    : 'bg-[#f4efe8] text-[#7e8c7d]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Sensory Notes List */}
          <div className="space-y-3">
            {sensoryNotes
              .filter((sn) => sensoryFilter === 'all' || sn.type === sensoryFilter)
              .map((sn) => {
                const isEditing = editingSensoryId === sn.id;
                return (
                  <div
                    key={sn.id}
                    className={`p-4 rounded-2xl border transition-all ${
                      isNightActive ? 'bg-[#1e1412] border-[#3a2825]' : 'bg-white border-[#f1ede4] shadow-3xs'
                    }`}
                  >
                    {isEditing ? (
                      <div className="space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={editingSensoryTitle}
                            onChange={(e) => setEditingSensoryTitle(e.target.value)}
                            className={`sm:col-span-2 p-2 rounded-xl border text-xs ${
                              isNightActive ? 'bg-[#251816] border-[#3a2825] text-[#f4efe8]' : 'bg-[#fbfaf5] border-[#f1ede4] text-[#2c3e2b]'
                            }`}
                          />
                          <select
                            value={editingSensoryType}
                            onChange={(e) => setEditingSensoryType(e.target.value as any)}
                            className={`p-2 rounded-xl border text-xs ${
                              isNightActive ? 'bg-[#251816] border-[#3a2825] text-[#f4efe8]' : 'bg-[#fbfaf5] border-[#f1ede4] text-[#2c3e2b]'
                            }`}
                          >
                            <option value="easy">Easy / Soothing</option>
                            <option value="hard">Hard / Exhausting</option>
                            <option value="combination">Combination</option>
                            <option value="general">General</option>
                          </select>
                        </div>
                        <textarea
                          value={editingSensoryNote}
                          onChange={(e) => setEditingSensoryNote(e.target.value)}
                          rows={2}
                          className={`w-full p-2 rounded-xl border text-xs ${
                            isNightActive ? 'bg-[#251816] border-[#3a2825] text-[#f4efe8]' : 'bg-[#fbfaf5] border-[#f1ede4] text-[#2c3e2b]'
                          }`}
                        />
                        <div className="flex items-center justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setEditingSensoryId(null)}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold text-[#7e8c7d]"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateSensoryNote(sn.id)}
                            className="px-3 py-1 rounded-lg bg-[#c27052] text-white text-xs font-bold"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-xs sm:text-sm">{sn.title}</span>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                                  sn.type === 'easy'
                                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                    : sn.type === 'hard'
                                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                                    : 'bg-[#c27052]/15 text-[#c27052]'
                                }`}
                              >
                                {sn.type === 'easy'
                                  ? 'Easy / Soothing'
                                  : sn.type === 'hard'
                                  ? 'Hard / Exhausting'
                                  : sn.type === 'combination'
                                  ? 'Combination'
                                  : 'General'}
                              </span>
                            </div>
                            <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#5c6a5b]'}`}>
                              {sn.note}
                            </p>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingSensoryId(sn.id);
                                setEditingSensoryTitle(sn.title);
                                setEditingSensoryType(sn.type);
                                setEditingSensoryNote(sn.note);
                              }}
                              className={`p-1.5 rounded-lg opacity-60 hover:opacity-100 transition-opacity cursor-pointer ${
                                isNightActive ? 'text-[#a89284] hover:bg-[#2a1d1b]' : 'text-[#7e8c7d] hover:bg-[#f4efe8]'
                              }`}
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteSensoryNote(sn.id)}
                              className="p-1.5 rounded-lg text-red-400 hover:text-red-600 opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </motion.div>
      )}

      {/* ========================================================= */}
      {/* FUNCTION 3: MEAL PREP HACKS */}
      {/* ========================================================= */}
      {activeFunction === 'hacks_library' && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
          <MealPrepHacksSection
            isNightActive={isNightActive}
            onAddChore={onAddChore}
            showToast={showToast}
          />
        </motion.div>
      )}

      {/* ========================================================= */}
      {/* FUNCTION 4: NOT HUNGRY, BUT SHOULD EAT */}
      {/* ========================================================= */}
      {activeFunction === 'not_hungry' && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          <div className="space-y-1">
            <h4 className="font-extrabold text-sm tracking-tight flex items-center gap-2">
              <Smile size={18} className="text-[#c27052]" />
              <span>Not Hungry, But Should Eat</span>
            </h4>
            <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
              A gentle check-in for when eating feels hard to start. Take it step by step with zero pressure.
            </p>
          </div>

          {preMealSaved ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`p-6 rounded-3xl border text-center space-y-4 ${
                isNightActive ? 'bg-[#1e1412] border-[#3a2825]' : 'bg-[#fbfaf5] border-[#f1ede4]'
              }`}
            >
              <div className="w-12 h-12 rounded-full bg-[#8ba88f]/20 text-[#8ba88f] flex items-center justify-center mx-auto">
                <CheckCircle2 size={28} />
              </div>

              <div className="space-y-1">
                <h5 className="font-extrabold text-sm sm:text-base">Check-In Recorded</h5>
                <p className={`text-xs max-w-sm mx-auto ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                  You've taken a gentle step toward nourishing your body. Grab a safe food, a simple snack plate, or liquid nourishment at your own pace.
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setPreMealSaved(false);
                    setSelectedHunger(null);
                    setSelectedTexture(null);
                    setSelectedEffort(null);
                    setPreMealNotes('');
                  }}
                  className="px-4 py-2 rounded-xl bg-[#c27052] text-white font-bold text-xs transition-all cursor-pointer"
                >
                  New Check-In
                </button>
                <button
                  type="button"
                  onClick={() => setActiveFunction(null)}
                  className={`px-4 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    isNightActive ? 'bg-[#2a1d1b] border-[#3a2825] text-[#f4efe8]' : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
                  }`}
                >
                  Return to Menu
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="space-y-5">
              {/* Step 1: Body sensation */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#c27052]">
                  1. What is happening in your body right now?
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {HUNGER_TYPES.map((h) => {
                    const isSel = selectedHunger === h.id;
                    return (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => setSelectedHunger(isSel ? null : h.id)}
                        className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                          isSel
                            ? 'bg-[#c27052] border-[#c27052] text-white shadow-2xs'
                            : isNightActive
                            ? 'bg-[#1e1412] border-[#3a2825] text-[#f4efe8] hover:bg-[#251816]'
                            : 'bg-white border-[#f1ede4] text-[#2c3e2b] hover:bg-[#fbfaf5]'
                        }`}
                      >
                        <div className="font-bold text-xs">{h.label}</div>
                        <div className={`text-[11px] mt-0.5 ${isSel ? 'text-white/90' : isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                          {h.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Texture preference */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#c27052]">
                  2. What texture or temperature feels most approachable?
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {TEXTURE_PREFERENCES.map((t) => {
                    const isSel = selectedTexture === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setSelectedTexture(isSel ? null : t.id)}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                          isSel
                            ? 'bg-[#c27052] border-[#c27052] text-white shadow-2xs'
                            : isNightActive
                            ? 'bg-[#1e1412] border-[#3a2825] text-[#f4efe8] hover:bg-[#251816]'
                            : 'bg-white border-[#f1ede4] text-[#2c3e2b] hover:bg-[#fbfaf5]'
                        }`}
                      >
                        <div className="font-bold text-xs">{t.label}</div>
                        <div className={`text-[10px] mt-0.5 truncate ${isSel ? 'text-white/90' : isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                          {t.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Prep Effort */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#c27052]">
                  3. How much energy do you have for prep?
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {EFFORT_LEVELS.map((e) => {
                    const isSel = selectedEffort === e.id;
                    return (
                      <button
                        key={e.id}
                        type="button"
                        onClick={() => setSelectedEffort(isSel ? null : e.id)}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                          isSel
                            ? 'bg-[#c27052] border-[#c27052] text-white shadow-2xs'
                            : isNightActive
                            ? 'bg-[#1e1412] border-[#3a2825] text-[#f4efe8] hover:bg-[#251816]'
                            : 'bg-white border-[#f1ede4] text-[#2c3e2b] hover:bg-[#fbfaf5]'
                        }`}
                      >
                        <div className="font-bold text-xs">{e.label}</div>
                        <div className={`text-[10px] mt-0.5 ${isSel ? 'text-white/90' : isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                          {e.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 4: Notes */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#c27052]">
                  4. Gentle Notes or Ideas (Optional)
                </label>
                <textarea
                  value={preMealNotes}
                  onChange={(e) => setPreMealNotes(e.target.value)}
                  placeholder="e.g. 'Feeling overwhelmed by chopping, will just make toast or grab yogurt'... "
                  rows={2}
                  className={`w-full p-3 rounded-2xl border text-xs focus:outline-none focus:ring-2 focus:ring-[#c27052]/40 ${
                    isNightActive ? 'bg-[#1e1412] border-[#3a2825] text-[#f4efe8]' : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
                  }`}
                />
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleSaveNotHungryCheckIn}
                  className="w-full py-3 rounded-2xl bg-[#c27052] hover:bg-[#b06145] text-white font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm"
                  id="btn-save-not-hungry"
                >
                  <Check size={16} />
                  <span>Save Check-In to Noticing Journal</span>
                </button>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* ========================================================= */}
      {/* FUNCTION 5: MINDFUL PAUSE */}
      {/* ========================================================= */}
      {activeFunction === 'mindful_pause' && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          <div className="space-y-1">
            <h4 className="font-extrabold text-sm tracking-tight flex items-center gap-2">
              <HeartHandshake size={18} className="text-[#c27052]" />
              <span>Mindful Pause</span>
            </h4>
            <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
              A quick check-in for cravings, emotional hunger, or somatic sensations after eating.
            </p>
          </div>

          {pauseSaved ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`p-6 rounded-3xl border text-center space-y-4 ${
                isNightActive ? 'bg-[#1e1412] border-[#3a2825]' : 'bg-[#fbfaf5] border-[#f1ede4]'
              }`}
            >
              <div className="w-12 h-12 rounded-full bg-[#8ba88f]/20 text-[#8ba88f] flex items-center justify-center mx-auto">
                <CheckCircle2 size={28} />
              </div>

              <div className="space-y-1">
                <h5 className="font-extrabold text-sm sm:text-base">Mindful Pause Saved</h5>
                <p className={`text-xs max-w-sm mx-auto ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                  Thank you for taking a gentle moment to listen to your body without judgment.
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setPauseSaved(false);
                    setSelectedPauseFeeling(null);
                    setPauseMealNotes('');
                  }}
                  className="px-4 py-2 rounded-xl bg-[#c27052] text-white font-bold text-xs transition-all cursor-pointer"
                >
                  New Mindful Pause
                </button>
                <button
                  type="button"
                  onClick={() => setActiveFunction(null)}
                  className={`px-4 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    isNightActive ? 'bg-[#2a1d1b] border-[#3a2825] text-[#f4efe8]' : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
                  }`}
                >
                  Return to Menu
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#c27052]">
                  How does your body or mind feel right now?
                </label>

                <div className="space-y-2">
                  {MINDFUL_PAUSE_OPTIONS.map((p) => {
                    const isSel = selectedPauseFeeling === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedPauseFeeling(isSel ? null : p.id)}
                        className={`w-full p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                          isSel
                            ? 'bg-[#c27052] border-[#c27052] text-white shadow-2xs'
                            : isNightActive
                            ? 'bg-[#1e1412] border-[#3a2825] text-[#f4efe8] hover:bg-[#251816]'
                            : 'bg-white border-[#f1ede4] text-[#2c3e2b] hover:bg-[#fbfaf5]'
                        }`}
                      >
                        <div className="font-bold text-xs">{p.label}</div>
                        <div className={`text-xs mt-1 leading-relaxed ${isSel ? 'text-white/90' : isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                          {p.desc}
                        </div>
                        {isSel && (
                          <div className="mt-2 pt-2 border-t border-white/20 text-[11px] font-medium leading-relaxed italic">
                            💡 {p.guidance}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#c27052]">
                  Reflection Notes (Optional)
                </label>
                <textarea
                  value={pauseMealNotes}
                  onChange={(e) => setPauseMealNotes(e.target.value)}
                  placeholder="e.g., 'Noticed a sweet craving after work. Had a square of chocolate and sat quietly for 5 minutes'... "
                  rows={2}
                  className={`w-full p-3 rounded-2xl border text-xs focus:outline-none focus:ring-2 focus:ring-[#c27052]/40 ${
                    isNightActive ? 'bg-[#1e1412] border-[#3a2825] text-[#f4efe8]' : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
                  }`}
                />
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleSaveMindfulPause}
                  className="w-full py-3 rounded-2xl bg-[#c27052] hover:bg-[#b06145] text-white font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm"
                  id="btn-save-pause"
                >
                  <Check size={16} />
                  <span>Save Mindful Pause to Journal</span>
                </button>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* ========================================================= */}
      {/* FUNCTION 6: MINDFUL EATING TIPS */}
      {/* ========================================================= */}
      {activeFunction === 'eating_tips' && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="space-y-1">
            <h4 className="font-extrabold text-sm tracking-tight flex items-center gap-2">
              <Sparkles size={18} className="text-[#c27052]" />
              <span>Mindful Eating Tips & Permissions</span>
            </h4>
            <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
              Simple ideas for slowing down at meals, releasing food guilt, and finding low-pressure combinations.
            </p>
          </div>

          {/* Section 1: Gentle Mindful Eating Practices */}
          <div className="space-y-3">
            <h5 className="font-bold text-xs sm:text-sm text-[#c27052] flex items-center gap-1.5">
              <Smile size={16} />
              <span>4 Simple Practices for Slowing Down</span>
            </h5>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className={`p-4 rounded-2xl border space-y-1.5 ${isNightActive ? 'bg-[#1e1412] border-[#3a2825]' : 'bg-white border-[#f1ede4] shadow-3xs'}`}>
                <span className="font-bold text-xs text-[#c27052]">1. The First Three Bites</span>
                <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#5c6a5b]'}`}>
                  Pay close attention to texture, temperature, and taste for just the first 3 bites. You don't need to stay hyper-focused for the whole meal.
                </p>
              </div>

              <div className={`p-4 rounded-2xl border space-y-1.5 ${isNightActive ? 'bg-[#1e1412] border-[#3a2825]' : 'bg-white border-[#f1ede4] shadow-3xs'}`}>
                <span className="font-bold text-xs text-[#c27052]">2. Put the Utensil Down</span>
                <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#5c6a5b]'}`}>
                  Setting your fork or sandwich down between bites gives your throat and mind time to breathe without rushing ahead.
                </p>
              </div>

              <div className={`p-4 rounded-2xl border space-y-1.5 ${isNightActive ? 'bg-[#1e1412] border-[#3a2825]' : 'bg-white border-[#f1ede4] shadow-3xs'}`}>
                <span className="font-bold text-xs text-[#c27052]">3. Temperature Grounding</span>
                <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#5c6a5b]'}`}>
                  Notice whether warm or cold food feels more soothing right now. Chilled foods can stimulate, while warm foods help a nervous system settle.
                </p>
              </div>

              <div className={`p-4 rounded-2xl border space-y-1.5 ${isNightActive ? 'bg-[#1e1412] border-[#3a2825]' : 'bg-white border-[#f1ede4] shadow-3xs'}`}>
                <span className="font-bold text-xs text-[#c27052]">4. Low-Pressure Environment</span>
                <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#5c6a5b]'}`}>
                  If quiet eating causes anxiety, watch a comforting show or listen to music. You do not need a "perfect" distraction-free setting to nourish yourself.
                </p>
              </div>
            </div>
          </div>

          {/* Section 2: Permission Slips */}
          <div className="space-y-3 pt-2">
            <h5 className="font-bold text-xs sm:text-sm text-[#c27052] flex items-center gap-1.5">
              <Ticket size={16} />
              <span>Food Permission Slips</span>
            </h5>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PERMISSION_SLIPS_LIBRARY.map((item) => (
                <div
                  key={item.id}
                  className={`p-4 rounded-2xl border space-y-2 flex flex-col justify-between ${
                    isNightActive ? 'bg-[#1e1412] border-[#3a2825]' : 'bg-white border-[#f1ede4] shadow-3xs'
                  }`}
                >
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#c27052]/15 text-[#c27052]">
                      {item.category}
                    </span>
                    <p className="text-xs font-bold italic opacity-80">"{item.pattern}"</p>
                    <p className="text-xs font-semibold leading-relaxed text-[#c27052]">
                      {item.permission}
                    </p>
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => handleSavePermission(item.pattern, item.permission)}
                      className="w-full py-1.5 rounded-xl bg-[#c27052]/10 hover:bg-[#c27052]/20 text-[#c27052] font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Ticket size={13} />
                      <span>Sign Permission</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: Low-Effort Meal Ideas Randomizer */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <h5 className="font-bold text-xs sm:text-sm text-[#c27052] flex items-center gap-1.5">
                <Dices size={16} />
                <span>Low-Effort Meal Ideas Picker</span>
              </h5>

              <button
                type="button"
                onClick={handlePickRandomIdea}
                className="px-3 py-1.5 rounded-xl bg-[#c27052] text-white font-bold text-xs transition-all cursor-pointer flex items-center gap-1 shadow-2xs"
              >
                <Dices size={14} />
                <span>Pick Random Idea</span>
              </button>
            </div>

            {randomizedIdea && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`p-4 rounded-2xl border space-y-1.5 ${
                  isNightActive ? 'bg-[#251816] border-[#3a2825]' : 'bg-[#f8f4ed] border-[#eee7d9]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-xs sm:text-sm text-[#c27052]">{randomizedIdea.title}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#c27052]/15 text-[#c27052]">
                    {randomizedIdea.effort}
                  </span>
                </div>
                <p className="text-xs leading-relaxed">{randomizedIdea.desc}</p>
              </motion.div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {LOW_EFFORT_IDEAS.map((idea) => (
                <div
                  key={idea.id}
                  className={`p-4 rounded-2xl border space-y-1.5 ${
                    isNightActive ? 'bg-[#1e1412] border-[#3a2825]' : 'bg-white border-[#f1ede4] shadow-3xs'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs sm:text-sm">{idea.title}</span>
                    <span className="text-[10px] font-semibold opacity-70">{idea.effort}</span>
                  </div>
                  <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                    {idea.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* ========================================================= */}
      {/* FUNCTION 7: NOTICING JOURNAL */}
      {/* ========================================================= */}
      {activeFunction === 'journal' && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          <div className="space-y-1">
            <h4 className="font-extrabold text-sm tracking-tight flex items-center gap-2">
              <BookOpen size={18} className="text-[#c27052]" />
              <span>Noticing Journal & Past Check-Ins</span>
            </h4>
            <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
              A private archive of your gentle observations, permission slips, and somatic check-ins.
            </p>
          </div>

          {/* Quick Add Manual Thought */}
          <form
            onSubmit={handleAddJournalNote}
            className={`p-4 rounded-3xl border space-y-3 ${
              isNightActive ? 'bg-[#1e1412] border-[#3a2825]' : 'bg-white border-[#f1ede4] shadow-3xs'
            }`}
          >
            <label className="block text-xs font-bold">Add a Gentle Food Thought or Observation</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={journalNoteText}
                onChange={(e) => setJournalNoteText(e.target.value)}
                placeholder="e.g., Noticed warm soup felt super soothing when my throat was dry..."
                className={`flex-1 p-2.5 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-[#c27052]/40 ${
                  isNightActive ? 'bg-[#251816] border-[#3a2825] text-[#f4efe8]' : 'bg-[#fbfaf5] border-[#f1ede4] text-[#2c3e2b]'
                }`}
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-[#c27052] hover:bg-[#b06145] text-white font-bold text-xs transition-all cursor-pointer shrink-0"
              >
                Add
              </button>
            </div>
          </form>

          {/* Search Bar */}
          <div className="relative">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 opacity-40" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your food journal entries..."
              className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-[#c27052]/40 ${
                isNightActive ? 'bg-[#1e1412] border-[#3a2825] text-[#f4efe8]' : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
              }`}
            />
          </div>

          {/* Journal Entries List */}
          {filteredEntries.length === 0 ? (
            <div
              className={`p-8 rounded-3xl border text-center space-y-2 ${
                isNightActive ? 'bg-[#1e1412] border-[#3a2825] text-[#a89284]' : 'bg-[#fbfaf5] border-[#f1ede4] text-[#7e8c7d]'
              }`}
            >
              <Utensils size={28} className="mx-auto opacity-40 text-[#c27052]" />
              <p className="font-bold text-xs sm:text-sm">No entries found in your journal</p>
              <p className="text-[11px] max-w-xs mx-auto">
                Check-ins, signed permission slips, and manual thoughts will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredEntries.map((entry) => (
                <div
                  key={entry.id}
                  className={`p-4 rounded-2xl border space-y-2 relative group ${
                    isNightActive ? 'bg-[#1e1412] border-[#3a2825]' : 'bg-white border-[#f1ede4] shadow-3xs'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 pr-6">
                    <div className="space-y-1">
                      <span className="font-bold text-xs sm:text-sm text-[#c27052]">{entry.title}</span>
                      <p className={`text-xs whitespace-pre-line leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#5c6a5b]'}`}>
                        {entry.details}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteEntry(entry.id)}
                      className="p-1.5 rounded-lg text-red-400 hover:text-red-600 opacity-60 hover:opacity-100 transition-opacity cursor-pointer shrink-0"
                      title="Delete entry"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-[10px] opacity-60 pt-1 border-t border-black/5 dark:border-white/5">
                    <span>{new Date(entry.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                    {entry.tags && entry.tags.length > 0 && (
                      <div className="flex items-center gap-1">
                        {entry.tags.map((t, i) => (
                          <span key={i} className="px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10 font-medium">
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
