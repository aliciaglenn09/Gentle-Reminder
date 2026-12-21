import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Wrench,
  ShoppingCart,
  Snowflake,
  Layers,
  Zap,
  Cookie,
  Gauge,
  Eye,
  RefreshCw,
  Calendar,
  DollarSign,
  Heart,
  Search,
  Plus,
  Trash2,
  ChevronRight,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Check,
  ChevronDown,
  ChevronUp,
  Utensils,
  Lightbulb,
  PlusCircle,
  Bookmark,
  Info,
  ShieldCheck,
  Flame,
  Package,
  Activity,
  Smile
} from 'lucide-react';
import { ChoreFrequency } from '../types';

export interface MealPrepCategoryDef {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  bgLight: string;
  bgNight: string;
  textLight: string;
  textNight: string;
  borderLight: string;
  borderNight: string;
  accentBgLight: string;
  accentBgNight: string;
}

export const MEAL_PREP_CATEGORIES: MealPrepCategoryDef[] = [
  {
    id: 'kitchen_tools',
    name: 'Kitchen Tools Worth It',
    description: 'Buy the one appliance or tool that removes the step that repeatedly stops you from eating.',
    icon: Wrench,
    bgLight: 'bg-[#f0f4f8]',
    bgNight: 'bg-[#1a2530]',
    textLight: 'text-[#4e79a7]',
    textNight: 'text-[#7ca0c7]',
    borderLight: 'border-[#d4e1ed]',
    borderNight: 'border-[#2c3d4f]',
    accentBgLight: 'bg-[#d7e5f2]',
    accentBgNight: 'bg-[#233547]',
  },
  {
    id: 'buy_halfway',
    name: 'Buy It Halfway Done',
    description: 'Convenience food isn\'t inferior — it extends the window in which future-you can actually eat.',
    icon: ShoppingCart,
    bgLight: 'bg-[#fcf7e8]',
    bgNight: 'bg-[#292317]',
    textLight: 'text-[#b88523]',
    textNight: 'text-[#e0b253]',
    borderLight: 'border-[#f2e6c2]',
    borderNight: 'border-[#423824]',
    accentBgLight: 'bg-[#f7ebc6]',
    accentBgNight: 'bg-[#3d321d]',
  },
  {
    id: 'freezer_accommodation',
    name: 'Treat the Freezer as an Accommodation',
    description: 'Always have "I can feed myself in five minutes" food ready without expiration panic.',
    icon: Snowflake,
    bgLight: 'bg-[#eef7fa]',
    bgNight: 'bg-[#17262b]',
    textLight: 'text-[#2b7a8c]',
    textNight: 'text-[#5eb3c7]',
    borderLight: 'border-[#cce5eb]',
    borderNight: 'border-[#233f47]',
    accentBgLight: 'bg-[#d2ecf2]',
    accentBgNight: 'bg-[#1e343b]',
  },
  {
    id: 'prep_components',
    name: 'Prep Components, Not Meals',
    description: 'Base + Protein + Produce + Flavor formula — assemble instead of following complex recipes.',
    icon: Layers,
    bgLight: 'bg-[#f5edf7]',
    bgNight: 'bg-[#271b29]',
    textLight: 'text-[#8e44ad]',
    textNight: 'text-[#be7bd8]',
    borderLight: 'border-[#e8d2f0]',
    borderNight: 'border-[#402645]',
    accentBgLight: 'bg-[#ecd8f5]',
    accentBgNight: 'bg-[#35203b]',
  },
  {
    id: 'fast_assembly',
    name: 'Fast Assembly Meals',
    description: 'Quick 5-minute meal ideas with minimal slicing and easy pan/bag tossing.',
    icon: Zap,
    bgLight: 'bg-[#fef5e7]',
    bgNight: 'bg-[#2e2115]',
    textLight: 'text-[#d35400]',
    textNight: 'text-[#f39c12]',
    borderLight: 'border-[#fadbd8]',
    borderNight: 'border-[#482d19]',
    accentBgLight: 'bg-[#fdebd0]',
    accentBgNight: 'bg-[#3d2715]',
  },
  {
    id: 'snack_plates',
    name: 'Snack Plates & Zero-Cook Meals',
    description: 'A plate of cheese, crackers, turkey, and hummus counts as a full, valid meal.',
    icon: Cookie,
    bgLight: 'bg-[#eef5f0]',
    bgNight: 'bg-[#1b291f]',
    textLight: 'text-[#4f7a53]',
    textNight: 'text-[#8ba88f]',
    borderLight: 'border-[#d2e5d5]',
    borderNight: 'border-[#2d4233]',
    accentBgLight: 'bg-[#d8e8dc]',
    accentBgNight: 'bg-[#253d2d]',
  },
  {
    id: 'three_levels',
    name: 'Three Food Difficulty Levels',
    description: 'Green (Cook), Yellow (Assemble), Red (Fuel) — Red meals are the system working as designed.',
    icon: Gauge,
    bgLight: 'bg-[#f7f0e8]',
    bgNight: 'bg-[#2b201a]',
    textLight: 'text-[#c27052]',
    textNight: 'text-[#f0a382]',
    borderLight: 'border-[#f0ded3]',
    borderNight: 'border-[#453026]',
    accentBgLight: 'bg-[#f5e2d5]',
    accentBgNight: 'bg-[#3d2b22]',
  },
  {
    id: 'make_forgetting_harder',
    name: 'Make Forgetting Harder',
    description: 'Keep perishable food visible at eye level instead of hiding in dark produce drawers.',
    icon: Eye,
    bgLight: 'bg-[#f4efe8]',
    bgNight: 'bg-[#28211b]',
    textLight: 'text-[#8c6d52]',
    textNight: 'text-[#c2a68a]',
    borderLight: 'border-[#e6dbc8]',
    borderNight: 'border-[#3f342a]',
    accentBgLight: 'bg-[#eadfcd]',
    accentBgNight: 'bg-[#382d23]',
  },
  {
    id: 'shop_prep_one_motion',
    name: 'Shop and Prep in One Motion',
    description: 'Portion immediately after shopping while momentum is alive; cook double and freeze single.',
    icon: RefreshCw,
    bgLight: 'bg-[#edf7f5]',
    bgNight: 'bg-[#162725]',
    textLight: 'text-[#16a085]',
    textNight: 'text-[#48c9b0]',
    borderLight: 'border-[#c8ebd9]',
    borderNight: 'border-[#22403b]',
    accentBgLight: 'bg-[#d2f3e3]',
    accentBgNight: 'bg-[#1d3833]',
  },
  {
    id: 'remove_weekly_decision',
    name: 'Remove the Weekly Decision',
    description: 'Permanent default grocery lists and fixed meal rotations eliminate decision fatigue.',
    icon: Calendar,
    bgLight: 'bg-[#f0f4f8]',
    bgNight: 'bg-[#1a2530]',
    textLight: 'text-[#2980b9]',
    textNight: 'text-[#5adeff]',
    borderLight: 'border-[#d4e1ed]',
    borderNight: 'border-[#2c3d4f]',
    accentBgLight: 'bg-[#d7e5f2]',
    accentBgNight: 'bg-[#233547]',
  },
  {
    id: 'convenience_math',
    name: 'The Convenience Math',
    description: 'Reframe spending: a $1 onion that rots cost more than a $3 pre-chopped one you actually eat.',
    icon: DollarSign,
    bgLight: 'bg-[#fcf7e8]',
    bgNight: 'bg-[#292317]',
    textLight: 'text-[#d4ac0d]',
    textNight: 'text-[#f4d03f]',
    borderLight: 'border-[#f9e79f]',
    borderNight: 'border-[#423824]',
    accentBgLight: 'bg-[#fcf3cf]',
    accentBgNight: 'bg-[#3d321d]',
  },
];

export interface MealPrepHackItem {
  id: string;
  categoryId: string;
  title: string;
  whyItHelps?: string;
  whyItHelpsDetail?: string;
  isTaskLike?: boolean;
  taskChoreText?: string;
  defaultFrequency?: ChoreFrequency;
  isCustom?: boolean;
}

export const PREPOPULATED_MEAL_HACKS: MealPrepHackItem[] = [
  // 1. Kitchen Tools Worth It
  {
    id: 'kt-1',
    categoryId: 'kitchen_tools',
    title: 'High-Impact Workhorse Appliances',
    whyItHelps: 'Air fryer, rice cooker, slow cooker, multicooker, or electric kettle. Buy the ONE appliance that removes the step that repeatedly stops you from eating — not every gadget, just the blocker.',
    isTaskLike: true,
    taskChoreText: 'Identify the one kitchen appliance that removes your main cooking blocker',
    defaultFrequency: 'once',
  },
  {
    id: 'kt-2',
    categoryId: 'kitchen_tools',
    title: 'Low-Effort Prep Accessories',
    whyItHelps: 'Vegetable chopper, mini food chopper, kitchen shears, immersion blender, and digital meat thermometer. Kitchen shears let you cut chicken directly over the pan without a board.',
    isTaskLike: false,
  },
  {
    id: 'kt-3',
    categoryId: 'kitchen_tools',
    title: 'Clean-Up Savers & Liners',
    whyItHelps: 'Parchment paper, aluminum foil, silicone baking mats, sheet pans, and prioritizing dishwasher-safe kitchenware. Tossing parchment paper means zero pan scrubbing.',
    isTaskLike: false,
  },
  {
    id: 'kt-4',
    categoryId: 'kitchen_tools',
    title: 'Visual Storage & Pantry Helpers',
    whyItHelps: 'Clear freezer-safe containers, grab-and-go snack cups, a Lazy Susan for fridge sauces, "Eat First" fridge bins, magnetic grocery lists, and a Sharpie taped near the freezer for dating leftovers.',
    isTaskLike: true,
    taskChoreText: 'Place a Sharpie marker near freezer & set up a Lazy Susan for sauces',
    defaultFrequency: 'once',
  },

  // 2. Buy It Halfway Done
  {
    id: 'bh-1',
    categoryId: 'buy_halfway',
    title: 'Pre-Cut & Jarred Aromatic Bases',
    whyItHelps: 'Precut or frozen chopped onions, minced garlic in a jar, and ginger paste save 15 minutes of knife work and eliminate eye-stinging chopping fatigue.',
    isTaskLike: false,
  },
  {
    id: 'bh-2',
    categoryId: 'buy_halfway',
    title: 'Steam-in-Bag & Pre-Cut Vegetables',
    whyItHelps: 'Frozen steam-in-bag veggies, precut broccoli florets, baby carrots, precut fruit cups, salad kits, and bagged shredded cabbage or cheese.',
    isTaskLike: false,
  },
  {
    id: 'bh-3',
    categoryId: 'buy_halfway',
    title: 'Pre-Cooked Proteins & Rapid Carbs',
    whyItHelps: 'Rotisserie chicken, hard-boiled eggs, microwave rice/quinoa pouches, canned beans, frozen meatballs/burgers, individual hummus cups, cheese sticks, and protein shakes.',
    whyItHelpsDetail: 'Convenience food isn\'t nutritionally inferior — the real win is that it extends the window in which future-you can actually eat.',
    isTaskLike: true,
    taskChoreText: 'Stock up on rotisserie chicken, microwave rice, and hard-boiled eggs',
    defaultFrequency: 'weekly',
  },

  // 3. Treat the Freezer as an Accommodation
  {
    id: 'fa-1',
    categoryId: 'freezer_accommodation',
    title: 'Keep 5-Minute Emergency Freezer Staples Stocked',
    whyItHelps: 'Keep frozen veggies, fruit, rice, grilled chicken strips, meatballs, fish fillets, dumplings, burritos, breakfast sandwiches, waffles, soup, and frozen meals on hand at all times.',
    isTaskLike: true,
    taskChoreText: 'Restock 5-minute emergency freezer meals',
    defaultFrequency: 'weekly',
  },
  {
    id: 'fa-2',
    categoryId: 'freezer_accommodation',
    title: 'Eliminate Expiration Stress with Frozen Storage',
    whyItHelps: 'Fresh food creates a countdown timer that causes guilt when energy drops. Frozen food waits patiently until you are ready.',
    isTaskLike: false,
  },

  // 4. Prep Components, Not Meals
  {
    id: 'pc-1',
    categoryId: 'prep_components',
    title: 'The Component Remix Strategy',
    whyItHelps: 'Cook 1 protein + 1 carb + 1-2 veggies + keep 3 sauces. Remix across the week: Teriyaki chicken bowl Monday, Chicken salsa taco Tuesday, Chicken stir-fry Wednesday.',
    isTaskLike: false,
  },
  {
    id: 'pc-2',
    categoryId: 'prep_components',
    title: 'Base + Protein + Produce + Flavor Formula',
    whyItHelps: 'Assemble instead of following a rigid recipe. Pick a base (rice/greens), add a protein (rotisserie chicken/beans), add produce (cucumbers/carrots), add flavor (dressing/salsa).',
    isTaskLike: false,
  },

  // 5. Fast Assembly Meals
  {
    id: 'fam-1',
    categoryId: 'fast_assembly',
    title: '5-Minute Microwave Bowl',
    whyItHelps: 'Microwave rice pouch + pre-cooked protein + frozen veggies + favorite bottled sauce = hot dinner in 5 minutes with 1 bowl.',
    isTaskLike: false,
  },
  {
    id: 'fam-2',
    categoryId: 'fast_assembly',
    title: 'Shaken Salad Kit Hack',
    whyItHelps: 'Open bagged salad kit, add rotisserie chicken or tuna packet directly into the bag, pour dressing inside, roll top closed, and shake! Eat right from the bag or bowl.',
    isTaskLike: false,
  },
  {
    id: 'fam-3',
    categoryId: 'fast_assembly',
    title: 'Rotisserie Chicken Versatility',
    whyItHelps: 'Use one rotisserie chicken as a zero-effort base for tacos, quesadillas, chicken salad, quick soup, wraps, or pasta tossing.',
    isTaskLike: false,
  },
  {
    id: 'fam-4',
    categoryId: 'fast_assembly',
    title: 'Shears & Sheet Pan Shortcuts',
    whyItHelps: 'Use kitchen shears to snip herbs and meats directly over the pan. Use parchment paper on sheet pans for roasted meat & veggies so clean-up takes 5 seconds.',
    isTaskLike: false,
  },
  {
    id: 'fam-5',
    categoryId: 'fast_assembly',
    title: 'Slow Cooker Dump Meals',
    whyItHelps: 'Chicken breasts + jar of salsa + taco seasoning in the slow cooker. No pre-searing, no knife work. Shred 4 hours later for easy tacos or bowls.',
    isTaskLike: true,
    taskChoreText: 'Make salsa chicken in slow cooker for easy weeknight protein',
    defaultFrequency: 'weekly',
  },

  // 6. Snack Plates & Zero-Cook Meals Count
  {
    id: 'sp-1',
    categoryId: 'snack_plates',
    title: 'Snack Plate as a Full Meal',
    whyItHelps: 'A plate with cheese, crackers, turkey slices, hummus, baby carrots, fruit, nuts, or a hard-boiled egg is a complete, nourishing meal.',
    isTaskLike: false,
  },
  {
    id: 'sp-2',
    categoryId: 'snack_plates',
    title: 'The "Base + Bonus" Mindset',
    whyItHelps: 'Have a base you can ALWAYS manage (e.g., crackers). Add bonus items as capacity allows (cheese, turkey, grapes). You don\'t lose if you only reach Base!',
    isTaskLike: false,
  },
  {
    id: 'sp-3',
    categoryId: 'snack_plates',
    title: 'Keep 5+ True Zero-Cook Meals in Rotation',
    whyItHelps: '1) Yogurt + granola, 2) Tuna packet + crackers, 3) Deli turkey wrap, 4) Cereal + milk/berries, 5) Bagel + cream cheese + smoked salmon.',
    isTaskLike: false,
  },

  // 7. Three Food Difficulty Levels
  {
    id: 'dl-1',
    categoryId: 'three_levels',
    title: '🟢 Green Level: I Can Cook',
    whyItHelps: 'When energy is high: Stovetop stir-fry, homemade tacos, sheet-pan roast, or trying a new recipe.',
    isTaskLike: false,
  },
  {
    id: 'dl-2',
    categoryId: 'three_levels',
    title: '🟡 Yellow Level: I Can Assemble',
    whyItHelps: 'When energy is moderate: Quesadillas, deli sandwiches, Greek yogurt bowls, salad kits with chicken, microwave bowls.',
    isTaskLike: false,
  },
  {
    id: 'dl-3',
    categoryId: 'three_levels',
    title: '🔴 Red Level: Feeding Myself is the Task',
    whyItHelps: 'When energy is depleted: Protein shake, bowl of cereal, frozen burrito, PB toast, or crackers with cheese. Red meals are NOT failed Green meals — they are the system working as designed!',
    isTaskLike: false,
  },

  // 8. Make Forgetting Harder
  {
    id: 'mfh-1',
    categoryId: 'make_forgetting_harder',
    title: 'The Transparent "Eat First" Fridge Bin',
    whyItHelps: 'Place a clear bin at eye level on the middle fridge shelf for leftovers, cut fruit, or items close to expiring so they aren\'t forgotten.',
    isTaskLike: true,
    taskChoreText: 'Set up an eye-level clear "Eat First" bin in the fridge',
    defaultFrequency: 'once',
  },
  {
    id: 'mfh-2',
    categoryId: 'make_forgetting_harder',
    title: 'Invert the Produce Drawer Logic',
    whyItHelps: 'Keep highly perishable produce visible on eye-level shelves. Use dark bottom drawers for long-lasting items like apples, citrus, or condiments.',
    isTaskLike: false,
  },

  // 9. Shop and Prep in One Motion
  {
    id: 'spm-1',
    categoryId: 'shop_prep_one_motion',
    title: 'Portion Immediately After Shopping',
    whyItHelps: 'Unpack and prep while shopping momentum is active: wash grapes, divide snacks into containers, pull rotisserie meat off the bone.',
    isTaskLike: true,
    taskChoreText: 'Wash fruit & portion snacks immediately after unpacking groceries',
    defaultFrequency: 'weekly',
  },
  {
    id: 'spm-2',
    categoryId: 'shop_prep_one_motion',
    title: 'Cook Double, Freeze Single',
    whyItHelps: 'Whenever cooking soup, chili, or grains, double the batch! Freeze individual single-serve portions so future-you gets a 3-minute microwave meal.',
    isTaskLike: false,
  },

  // 10. Remove the Weekly Decision
  {
    id: 'rwd-1',
    categoryId: 'remove_weekly_decision',
    title: 'Build One Permanent Default Grocery List',
    whyItHelps: 'Create a static master list of proteins, easy carbs, produce, emergency meals, and snacks. Shopping becomes "what needs replenishing" instead of staring at a blank slate.',
    isTaskLike: true,
    taskChoreText: 'Create a permanent default master grocery list',
    defaultFrequency: 'once',
  },
  {
    id: 'rwd-2',
    categoryId: 'remove_weekly_decision',
    title: 'Fixed Meal Rotation Framework',
    whyItHelps: 'Keep a fixed rotation: ~10 default dinner ideas, 5 breakfasts, 5 lunches, and 5 emergency meals. Novelty becomes optional, not a requirement.',
    isTaskLike: false,
  },

  // 11. The Convenience Math
  {
    id: 'cm-1',
    categoryId: 'convenience_math',
    title: 'The Real Cost of Food Waste',
    whyItHelps: 'A $1 whole onion that rots in the crisp drawer cost $1 per onion eaten. A $3 pre-chopped onion that you actually use costs $3 per onion eaten and saves a meal. What will you ACTUALLY use?',
    isTaskLike: false,
  },
  {
    id: 'cm-[#convenience_math]',
    categoryId: 'convenience_math',
    title: 'Release Guilt Over Prepared Foods',
    whyItHelps: 'Grocery delivery, pre-sliced meat, salad kits, and pre-cut produce aren\'t wasteful — they are accommodations that keep you nourished.',
    isTaskLike: false,
  },
];

const LOCAL_STORAGE_CUSTOM_MEAL_HACKS = 'gentle_reminder_custom_meal_hacks_v2';
const LOCAL_STORAGE_MEAL_FAVORITES = 'gentle_reminder_meal_hack_favs_v2';

interface MealPrepHacksSectionProps {
  isNightActive?: boolean;
  onAddChore?: (text: string, frequency: ChoreFrequency) => void;
  showToast?: (msg: string) => void;
}

export const MealPrepHacksSection: React.FC<MealPrepHacksSectionProps> = ({
  isNightActive = false,
  onAddChore,
  showToast,
}) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [favoritesOnlyFilter, setFavoritesOnlyFilter] = useState(false);
  const [activeDifficultyTab, setActiveDifficultyTab] = useState<'green' | 'yellow' | 'red'>('green');

  // Custom Hacks & Favorites State
  const [customHacks, setCustomHacks] = useState<MealPrepHackItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_CUSTOM_MEAL_HACKS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_MEAL_FAVORITES);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Expanded "Why it helps" cards state
  const [expandedHackIds, setExpandedHackIds] = useState<Record<string, boolean>>({});

  // Form State for Adding Custom Hack inside Category
  const [newHackTitle, setNewHackTitle] = useState('');
  const [newHackWhy, setNewHackWhy] = useState('');
  const [newHackCategory, setNewHackCategory] = useState('kitchen_tools');

  // Worth Doing Modal / Adding to Worth Doing
  const [worthDoingModalItem, setWorthDoingModalItem] = useState<{
    title: string;
    defaultFreq: ChoreFrequency;
  } | null>(null);
  const [selectedFrequency, setSelectedFrequency] = useState<ChoreFrequency>('weekly');

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_CUSTOM_MEAL_HACKS, JSON.stringify(customHacks));
    } catch (e) {
      console.error('Failed saving custom meal hacks:', e);
    }
  }, [customHacks]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_MEAL_FAVORITES, JSON.stringify(favorites));
    } catch (e) {
      console.error('Failed saving meal hack favorites:', e);
    }
  }, [favorites]);

  const allHacks = [...PREPOPULATED_MEAL_HACKS, ...customHacks];

  const toggleFavorite = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleExpand = (id: string) => {
    setExpandedHackIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddCustomHack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHackTitle.trim()) return;

    const newHack: MealPrepHackItem = {
      id: `custom-meal-hack-${Date.now()}`,
      categoryId: selectedCategoryId || newHackCategory,
      title: newHackTitle.trim(),
      whyItHelps: newHackWhy.trim() || undefined,
      isCustom: true,
      isTaskLike: true,
      taskChoreText: newHackTitle.trim(),
      defaultFrequency: 'weekly',
    };

    setCustomHacks((prev) => [newHack, ...prev]);
    setNewHackTitle('');
    setNewHackWhy('');
    if (showToast) showToast('Saved custom meal prep hack!');
  };

  const handleDeleteCustomHack = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCustomHacks((prev) => prev.filter((h) => h.id !== id));
    setFavorites((prev) => prev.filter((fav) => fav !== id));
    if (showToast) showToast('Deleted custom hack.');
  };

  const handleConfirmAddToWorthDoing = () => {
    if (worthDoingModalItem && onAddChore) {
      onAddChore(worthDoingModalItem.title, selectedFrequency);
      if (showToast) showToast(`Added "${worthDoingModalItem.title}" to Worth Doing!`);
      setWorthDoingModalItem(null);
    }
  };

  // Filtered list
  const filteredHacks = allHacks.filter((hack) => {
    if (favoritesOnlyFilter && !favorites.includes(hack.id)) return false;
    if (selectedCategoryId && hack.categoryId !== selectedCategoryId) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = hack.title.toLowerCase().includes(q);
      const matchWhy = hack.whyItHelps?.toLowerCase().includes(q) || false;
      return matchTitle || matchWhy;
    }
    return true;
  });

  const selectedCategoryObj = MEAL_PREP_CATEGORIES.find((c) => c.id === selectedCategoryId);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base sm:text-lg font-black tracking-tight flex items-center gap-2">
            <Lightbulb size={20} className="text-[#c27052]" />
            <span>Meal Prep Hacks Library</span>
          </h3>
          <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
            Frictionless shortcuts, convenience strategies, and executive function workarounds for feeding yourself.
          </p>
        </div>

        {/* Global Controls: Search & Favorites Filter */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFavoritesOnlyFilter(!favoritesOnlyFilter)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
              favoritesOnlyFilter
                ? 'bg-[#c27052] text-white border-[#c27052]'
                : isNightActive
                ? 'bg-[#211614] border-[#3a2825] text-[#d4c3b5] hover:bg-[#2c1d1a]'
                : 'bg-white border-[#f1ede4] text-[#7e8c7d] hover:bg-[#fbfaf5] shadow-3xs'
            }`}
          >
            <Heart size={14} className={favoritesOnlyFilter ? 'fill-white' : ''} />
            <span>Saved ({favorites.length})</span>
          </button>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search size={15} className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${isNightActive ? 'text-[#8c786a]' : 'text-[#a0ac9f]'}`} />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search meal prep hacks, tools, fast assembly ideas..."
          className={`w-full pl-9 pr-4 py-2.5 rounded-2xl border text-xs focus:outline-none focus:ring-2 focus:ring-[#c27052]/40 transition-all ${
            isNightActive
              ? 'bg-[#211614] border-[#3a2825] text-[#f4efe8] placeholder:text-[#8c786a]'
              : 'bg-white border-[#f1ede4] text-[#2c3e2b] placeholder:text-[#a0ac9f] shadow-3xs'
          }`}
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#8c786a] hover:text-[#c27052]"
          >
            Clear
          </button>
        )}
      </div>

      {/* MODE A: Category Grid Selection (if no category selected and no active search/favorites) */}
      {!selectedCategoryId && !searchQuery && !favoritesOnlyFilter && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {MEAL_PREP_CATEGORIES.map((cat) => {
            const IconComp = cat.icon;
            const count = allHacks.filter((h) => h.categoryId === cat.id).length;
            return (
              <motion.button
                key={cat.id}
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                type="button"
                onClick={() => setSelectedCategoryId(cat.id)}
                className={`p-4 rounded-3xl border text-left transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                  isNightActive
                    ? `${cat.bgNight} ${cat.borderNight}`
                    : `${cat.bgLight} ${cat.borderLight}`
                } hover:shadow-md`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`p-2.5 rounded-2xl ${
                      isNightActive ? cat.accentBgNight : cat.accentBgLight
                    }`}
                  >
                    <IconComp
                      size={20}
                      className={isNightActive ? cat.textNight : cat.textLight}
                    />
                  </div>
                  <span
                    className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                      isNightActive ? 'bg-black/20 text-[#a89284]' : 'bg-white/60 text-[#7e8c7d]'
                    }`}
                  >
                    {count} hacks
                  </span>
                </div>

                <div>
                  <h4
                    className={`font-black text-sm tracking-tight ${
                      isNightActive ? cat.textNight : cat.textLight
                    }`}
                  >
                    {cat.name}
                  </h4>
                  <p
                    className={`text-xs mt-1 leading-relaxed ${
                      isNightActive ? 'text-[#a89284]' : 'text-[#5c6a5b]'
                    }`}
                  >
                    {cat.description}
                  </p>
                </div>

                <div className="pt-2 flex items-center justify-between text-xs font-bold opacity-80">
                  <span className={isNightActive ? cat.textNight : cat.textLight}>Explore strategies</span>
                  <ChevronRight size={15} className={isNightActive ? cat.textNight : cat.textLight} />
                </div>
              </motion.button>
            );
          })}
        </div>
      )}

      {/* MODE B: Detailed Category View or Search Results */}
      {(selectedCategoryId || searchQuery || favoritesOnlyFilter) && (
        <div className="space-y-5">
          {/* Top Navigation & Breadcrumb */}
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedCategoryId(null);
                setFavoritesOnlyFilter(false);
                setSearchQuery('');
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                isNightActive ? 'bg-[#291e1c] text-[#d4c3b5] hover:bg-[#382825]' : 'bg-[#f4efe8] text-[#5c6a5b] hover:bg-[#eae2d5]'
              }`}
            >
              <ArrowLeft size={14} />
              <span>All Categories</span>
            </button>

            {selectedCategoryObj && (
              <div className="flex items-center gap-2">
                <span
                  className={`text-xs font-extrabold px-3 py-1 rounded-xl ${
                    isNightActive ? selectedCategoryObj.bgNight + ' ' + selectedCategoryObj.textNight : selectedCategoryObj.bgLight + ' ' + selectedCategoryObj.textLight
                  }`}
                >
                  {selectedCategoryObj.name}
                </span>
              </div>
            )}
          </div>

          {/* Interactive Food Difficulty Levels Display (If inside 'three_levels' or searching it) */}
          {(selectedCategoryId === 'three_levels' || (searchQuery && 'three levels difficulty'.includes(searchQuery.toLowerCase()))) && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-5 rounded-3xl border space-y-4 ${
                isNightActive ? 'bg-[#1e1412] border-[#3a2825]' : 'bg-white border-[#f1ede4] shadow-sm'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="font-black text-sm text-[#c27052] flex items-center gap-2">
                    <Gauge size={18} />
                    <span>Interactive Three Food Difficulty Levels</span>
                  </h4>
                  <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                    Tap your current capacity level to see the right meal expectation.
                  </p>
                </div>
              </div>

              {/* Difficulty Level Tabs */}
              <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-[#f4efe8] dark:bg-[#251a18]">
                <button
                  type="button"
                  onClick={() => setActiveDifficultyTab('green')}
                  className={`py-2 px-3 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeDifficultyTab === 'green'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : isNightActive ? 'text-[#a89284]' : 'text-[#5c6a5b]'
                  }`}
                >
                  <span>🟢 Green (Cook)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveDifficultyTab('yellow')}
                  className={`py-2 px-3 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeDifficultyTab === 'yellow'
                      ? 'bg-amber-500 text-white shadow-xs'
                      : isNightActive ? 'text-[#a89284]' : 'text-[#5c6a5b]'
                  }`}
                >
                  <span>🟡 Yellow (Assemble)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveDifficultyTab('red')}
                  className={`py-2 px-3 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    activeDifficultyTab === 'red'
                      ? 'bg-rose-600 text-white shadow-xs'
                      : isNightActive ? 'text-[#a89284]' : 'text-[#5c6a5b]'
                  }`}
                >
                  <span>🔴 Red (Fuel)</span>
                </button>
              </div>

              {/* Level Details Card */}
              <AnimatePresence mode="wait">
                {activeDifficultyTab === 'green' && (
                  <motion.div
                    key="green"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-2 text-emerald-900 dark:text-emerald-200 text-xs"
                  >
                    <div className="font-extrabold text-sm flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                      <Sparkles size={16} />
                      <span>Green Level: "I Can Cook"</span>
                    </div>
                    <p className="leading-relaxed">
                      You have full energy, focus, and time. You can handle multi-step stovetop cooking, chopping, roasting, or trying new recipes.
                    </p>
                    <div className="pt-1 font-bold">
                      Examples: Stovetop stir-fry, homemade tacos, sheet-pan roasted chicken & veg, pasta from scratch.
                    </div>
                  </motion.div>
                )}

                {activeDifficultyTab === 'yellow' && (
                  <motion.div
                    key="yellow"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 space-y-2 text-amber-900 dark:text-amber-200 text-xs"
                  >
                    <div className="font-extrabold text-sm flex items-center gap-2 text-amber-700 dark:text-amber-400">
                      <Zap size={16} />
                      <span>Yellow Level: "I Can Assemble"</span>
                    </div>
                    <p className="leading-relaxed">
                      You don't have the bandwidth for slicing or long stove duty, but you can combine pre-cooked or easy components.
                    </p>
                    <div className="pt-1 font-bold">
                      Examples: Quesadilla, turkey sandwich, Greek yogurt bowl with granola, salad kit + rotisserie chicken, microwave rice bowl.
                    </div>
                  </motion.div>
                )}

                {activeDifficultyTab === 'red' && (
                  <motion.div
                    key="red"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 space-y-2 text-rose-900 dark:text-rose-200 text-xs"
                  >
                    <div className="font-extrabold text-sm flex items-center gap-2 text-rose-700 dark:text-rose-400">
                      <ShieldCheck size={16} />
                      <span>Red Level: "Feeding Myself is the Task"</span>
                    </div>
                    <p className="leading-relaxed">
                      Your energy is zero or executive function is depleted. The goal is simply getting calories into your body without shame or friction.
                    </p>
                    <div className="pt-1 font-bold">
                      Examples: Protein shake, bowl of cereal, frozen burrito, peanut butter toast, cheese sticks & crackers.
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Gentle Reassuring Motto Banner */}
              <div className="p-3.5 rounded-2xl bg-[#c27052]/10 border border-[#c27052]/20 flex items-start gap-2.5 text-xs text-[#c27052] font-semibold">
                <Heart size={16} className="shrink-0 mt-0.5 fill-[#c27052]" />
                <p>
                  <strong>Remember:</strong> Red meals are <em>not</em> failed Green meals — they are the accommodation system working exactly as designed!
                </p>
              </div>
            </motion.div>
          )}

          {/* List of Hacks */}
          <div className="space-y-3">
            {filteredHacks.length === 0 ? (
              <div className="p-8 text-center rounded-3xl border border-dashed opacity-60 text-xs">
                No meal prep hacks found matching your selection.
              </div>
            ) : (
              filteredHacks.map((hack) => {
                const isFav = favorites.includes(hack.id);
                const isExpanded = !!expandedHackIds[hack.id];
                const catDef = MEAL_PREP_CATEGORIES.find((c) => c.id === hack.categoryId);

                return (
                  <motion.div
                    key={hack.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`p-4 rounded-3xl border transition-all ${
                      isNightActive ? 'bg-[#1e1412] border-[#3a2825]' : 'bg-white border-[#f1ede4] shadow-3xs'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1.5 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h5 className="font-extrabold text-sm tracking-tight text-[#2c3e2b] dark:text-[#f4efe8]">
                            {hack.title}
                          </h5>
                          {catDef && !selectedCategoryId && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#f4efe8] dark:bg-[#2b201a] text-[#7e8c7d] dark:text-[#a89284]">
                              {catDef.name}
                            </span>
                          )}
                          {hack.isCustom && (
                            <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-[#c27052]/15 text-[#c27052]">
                              Custom
                            </span>
                          )}
                        </div>

                        {/* Why it helps / Description */}
                        {hack.whyItHelps && (
                          <div className="space-y-2">
                            <p className={`text-xs leading-relaxed ${isNightActive ? 'text-[#a89284]' : 'text-[#5c6a5b]'}`}>
                              {hack.whyItHelps}
                            </p>

                            {hack.whyItHelpsDetail && (
                              <button
                                type="button"
                                onClick={() => toggleExpand(hack.id)}
                                className="text-[11px] font-bold text-[#c27052] hover:underline flex items-center gap-1 cursor-pointer"
                              >
                                <span>{isExpanded ? 'Show Less' : 'Why this helps'}</span>
                                {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                              </button>
                            )}

                            {isExpanded && hack.whyItHelpsDetail && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                className="p-3 rounded-2xl bg-[#fbfaf5] dark:bg-[#251816] text-xs leading-relaxed border border-[#f1ede4] dark:border-[#3a2825] text-[#5c6a5b] dark:text-[#a89284]"
                              >
                                {hack.whyItHelpsDetail}
                              </motion.div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Controls (Favorite, Add to Worth Doing, Delete Custom) */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => toggleFavorite(hack.id, e)}
                          title={isFav ? 'Unfavorite' : 'Save as Favorite'}
                          className={`p-2 rounded-xl transition-all cursor-pointer ${
                            isFav
                              ? 'bg-rose-500/15 text-rose-500'
                              : isNightActive
                              ? 'text-[#a89284] hover:bg-[#2c1d1a]'
                              : 'text-[#a0ac9f] hover:bg-[#f4efe8]'
                          }`}
                        >
                          <Heart size={16} className={isFav ? 'fill-rose-500' : ''} />
                        </button>

                        {hack.isTaskLike && onAddChore && (
                          <button
                            type="button"
                            onClick={() =>
                              setWorthDoingModalItem({
                                title: hack.taskChoreText || hack.title,
                                defaultFreq: hack.defaultFrequency || 'weekly',
                              })
                            }
                            title="Add to Worth Doing list"
                            className="px-2.5 py-1.5 rounded-xl bg-[#c27052]/10 hover:bg-[#c27052]/20 text-[#c27052] font-bold text-xs transition-all cursor-pointer flex items-center gap-1"
                          >
                            <PlusCircle size={14} />
                            <span className="hidden sm:inline">Add to Worth Doing</span>
                          </button>
                        )}

                        {hack.isCustom && (
                          <button
                            type="button"
                            onClick={(e) => handleDeleteCustomHack(hack.id, e)}
                            className="p-2 rounded-xl text-red-400 hover:text-red-600 transition-colors cursor-pointer"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>

          {/* Form: Add Custom Hack inside Category View */}
          <form
            onSubmit={handleAddCustomHack}
            className={`p-4 rounded-3xl border space-y-3 mt-6 ${
              isNightActive ? 'bg-[#1e1412] border-[#3a2825]' : 'bg-white border-[#f1ede4] shadow-3xs'
            }`}
          >
            <h5 className="font-extrabold text-xs flex items-center gap-1.5 text-[#c27052]">
              <Plus size={15} />
              <span>Add Your Own Meal Prep Strategy</span>
            </h5>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                value={newHackTitle}
                onChange={(e) => setNewHackTitle(e.target.value)}
                placeholder="Strategy title (e.g., Frozen Dumplings in Instant Pot)..."
                className={`sm:col-span-2 p-2.5 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-[#c27052]/40 ${
                  isNightActive ? 'bg-[#251816] border-[#3a2825] text-[#f4efe8]' : 'bg-[#fbfaf5] border-[#f1ede4] text-[#2c3e2b]'
                }`}
              />

              {!selectedCategoryId && (
                <select
                  value={newHackCategory}
                  onChange={(e) => setNewHackCategory(e.target.value)}
                  className={`p-2.5 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-[#c27052]/40 ${
                    isNightActive ? 'bg-[#251816] border-[#3a2825] text-[#f4efe8]' : 'bg-[#fbfaf5] border-[#f1ede4] text-[#2c3e2b]'
                  }`}
                >
                  {MEAL_PREP_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <textarea
              value={newHackWhy}
              onChange={(e) => setNewHackWhy(e.target.value)}
              placeholder="Why this helps / how it removes friction..."
              rows={2}
              className={`w-full p-2.5 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-[#c27052]/40 ${
                isNightActive ? 'bg-[#251816] border-[#3a2825] text-[#f4efe8]' : 'bg-[#fbfaf5] border-[#f1ede4] text-[#2c3e2b]'
              }`}
            />

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#c27052] hover:bg-[#b06145] text-white font-bold text-xs transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
              >
                <Plus size={15} />
                <span>Save Strategy</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Worth Doing Frequency Modal */}
      <AnimatePresence>
        {worthDoingModalItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className={`p-5 rounded-3xl max-w-sm w-full border space-y-4 ${
                isNightActive ? 'bg-[#1e1412] border-[#3a2825] text-[#f4efe8]' : 'bg-white border-[#f1ede4] text-[#2c3e2b] shadow-xl'
              }`}
            >
              <h4 className="font-extrabold text-sm text-[#c27052] flex items-center gap-2">
                <PlusCircle size={18} />
                <span>Add to Worth Doing List</span>
              </h4>

              <p className="text-xs leading-relaxed font-semibold">
                "{worthDoingModalItem.title}"
              </p>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold opacity-70">How often should this repeat?</label>
                <select
                  value={selectedFrequency}
                  onChange={(e) => setSelectedFrequency(e.target.value as ChoreFrequency)}
                  className={`w-full p-2.5 rounded-xl border text-xs ${
                    isNightActive ? 'bg-[#251816] border-[#3a2825] text-[#f4efe8]' : 'bg-[#fbfaf5] border-[#f1ede4] text-[#2c3e2b]'
                  }`}
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="as_needed">As Needed</option>
                  <option value="once">Once (One-time chore)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setWorthDoingModalItem(null)}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold text-[#7e8c7d]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmAddToWorthDoing}
                  className="px-4 py-2 rounded-xl bg-[#c27052] text-white font-bold text-xs"
                >
                  Confirm Add
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MealPrepHacksSection;
