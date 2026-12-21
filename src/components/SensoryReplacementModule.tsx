import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Heart, Star, Plus, Check, Search, Feather, Hand, 
  Smile, RefreshCw, Volume2, ShieldCheck, Flame, Compass, Eye,
  Layers, Zap, Coffee, Wind, Info, CheckCircle2
} from 'lucide-react';

interface SensoryReplacementModuleProps {
  isNightActive?: boolean;
}

export type SensoryCategory = 'texture' | 'pressure' | 'repetitive' | 'mouth' | 'other';

export interface SensoryItem {
  id: string;
  category: SensoryCategory;
  title: string;
  description: string;
  examples: string[];
  whyItHelps: string;
  iconName: string;
}

const DEFAULT_SENSORY_ITEMS: SensoryItem[] = [
  // Texture
  {
    id: 'tex-1',
    category: 'texture',
    title: 'Varied Texture Fidget Tools',
    description: 'Provide tactile contrast (rough, smooth, ribbed, spiky) to give fingertips rich feedback.',
    examples: ['Silicone spike pads', 'Textured ring or coin', 'Corduroy or velvet fabric patch', 'A rough sea shell or river stone'],
    whyItHelps: 'Redirects tactile seeking to a safe, highly stimulating texture surface.',
    iconName: 'Hand',
  },
  {
    id: 'tex-2',
    category: 'texture',
    title: 'Textured Putty or Slime with Beads',
    description: 'Squishing putty embedded with micro-beads or glitter gives deep tactile sensation.',
    examples: ['Therapy putty with beads', 'Kinetic sand', 'Textured slime'],
    whyItHelps: 'Engages fine motor nerve endings without causing skin stress.',
    iconName: 'Layers',
  },
  {
    id: 'tex-3',
    category: 'texture',
    title: 'Hook-and-Loop or Velcro Patch',
    description: 'Running fingers back and forth over the prickly hook side or soft loop side of Velcro.',
    examples: ['Adhesive Velcro strip on desk', 'Fidget strip on phone case'],
    whyItHelps: 'Delivers immediate high-contrast tactile feedback.',
    iconName: 'Feather',
  },

  // Pressure
  {
    id: 'press-1',
    category: 'pressure',
    title: 'High-Resistance Stress Ball or Dense Foam',
    description: 'Engages hand and forearm muscles with firm, heavy squeeze resistance.',
    examples: ['Dense foam egg', 'Heavy gel grip ball', 'Hand exerciser spring'],
    whyItHelps: 'Satisfies deep proprioceptive pressure seeking in hand joints.',
    iconName: 'Zap',
  },
  {
    id: 'press-2',
    category: 'pressure',
    title: 'Isometric Palm Press & Joint Compression',
    description: 'Firmly interlace fingers and press palms together, or squeeze fingers one by one.',
    examples: ['Palm press for 5 seconds', 'Hand massage with lotion', 'Weighted lap pad'],
    whyItHelps: 'Uses your own body power to deliver calming deep touch pressure immediately.',
    iconName: 'Hand',
  },
  {
    id: 'press-3',
    category: 'pressure',
    title: 'Resistance Band Pulls',
    description: 'Stretching a heavy rubber band between hands or fingers to create active tension.',
    examples: ['Finger resistance band', 'Exercise loop band pull-aparts'],
    whyItHelps: 'Provides heavy muscle resistance that grounds physical restlessness.',
    iconName: 'ShieldCheck',
  },

  // Repetitive Motion
  {
    id: 'rep-1',
    category: 'repetitive',
    title: 'Fidget Spinner, Infinity Cube, or Clicker',
    description: 'Keep fingers continuously moving in a fluid, rhythmic cycle.',
    examples: ['Infinity cube flip', 'Mechanical key switch clicker', 'Fidget spinner'],
    whyItHelps: 'Provides rhythmic motor engagement that grounds restless energy.',
    iconName: 'RefreshCw',
  },
  {
    id: 'rep-2',
    category: 'repetitive',
    title: 'String Braiding, Weaving, or Knitting Motion',
    description: 'Repetitive finger movements using thread, yarn, or shoelaces.',
    examples: ['Braiding embroidery floss', 'Crochet loops', 'Tying and untying knots'],
    whyItHelps: 'Combines visual rhythm with fine motor repetition.',
    iconName: 'Layers',
  },
  {
    id: 'rep-3',
    category: 'repetitive',
    title: 'Bubble Wrap & Pop-It Silicone Toys',
    description: 'Pushing silicone bubbles back and forth in continuous series.',
    examples: ['Silicone pop-it pad', 'Bubble wrap sheet', 'Keypad tapping'],
    whyItHelps: 'Delivers satisfying haptic click + visual rhythm.',
    iconName: 'CheckCircle2',
  },

  // Mouth Sensation
  {
    id: 'mouth-1',
    category: 'mouth',
    title: 'Food-Grade Chewy Fidget or Jewelry',
    description: 'Durable silicone pendant or tube designed specifically for oral sensory input.',
    examples: ['Silicone chew necklace', 'Chewable pencil topper', 'Textured chew tube'],
    whyItHelps: 'Safely meets intense oral proprioceptive seeking.',
    iconName: 'Smile',
  },
  {
    id: 'mouth-2',
    category: 'mouth',
    title: 'High-Crunch Snack or Chewy Gum',
    description: 'Engaging jaw muscles with strong resistance or crisp crunch.',
    examples: ['Carrot or celery sticks', 'Pretzel rods', 'Thick bubble gum', 'Ice chips'],
    whyItHelps: 'Provides heavy oral pressure and sensory stimulation through chew muscles.',
    iconName: 'Coffee',
  },
  {
    id: 'mouth-3',
    category: 'mouth',
    title: 'Cold Water Through a Narrow Straw',
    description: 'Sipping ice water through a narrow straw or spill-proof valve.',
    examples: ['Tumbler with narrow straw', 'Flavored sparkling water with ice'],
    whyItHelps: 'Combines oral suction motor effort with crisp temperature reset.',
    iconName: 'Wind',
  },

  // Other
  {
    id: 'oth-1',
    category: 'other',
    title: 'Temperature Reset (Ice or Cold Touch)',
    description: 'Holding an ice cube or splashing cold water on wrists and face.',
    examples: ['Holding a smooth ice cube', 'Cold pack on back of neck', 'Cold steel coin'],
    whyItHelps: 'Provides an immediate, grounding sensory shift for the nervous system.',
    iconName: 'Flame',
  },
  {
    id: 'oth-2',
    category: 'other',
    title: 'Liquid Motion Visual Focus',
    description: 'Watching colorful oil bubbles or sand fall slowly in an hourglass.',
    examples: ['Liquid motion bubbler', 'Sand art frame', 'Rhythmic pendulum'],
    whyItHelps: 'Gives the brain a soothing, predictable visual focal point.',
    iconName: 'Eye',
  },
  {
    id: 'oth-[3]',
    category: 'other',
    title: 'Rhythmic Swaying & Body Rocking',
    description: 'Gentle, continuous rocking motion or rhythmic heel tapping while seated.',
    examples: ['Rocking chair or swivel stool', 'Heel taps to a 60 bpm beat', 'Gentle torso sway'],
    whyItHelps: 'Activates the vestibular system to soothe internal over-arousal.',
    iconName: 'Compass',
  },
];

const STORAGE_FAVS_KEY = 'gentle_reminder_sensory_favs_v1';
const STORAGE_CUSTOM_KEY = 'gentle_reminder_sensory_custom_v1';

export default function SensoryReplacementModule({ isNightActive = false }: SensoryReplacementModuleProps) {
  const [selectedCategory, setSelectedCategory] = useState<SensoryCategory | 'all' | 'favorites'>('texture');
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_FAVS_KEY);
      return saved ? JSON.parse(saved) : ['tex-1', 'press-1'];
    } catch (e) {
      return ['tex-1', 'press-1'];
    }
  });

  const [customItems, setCustomItems] = useState<SensoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CUSTOM_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // New Custom Item Form Modal State
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<SensoryCategory>('texture');
  const [newDesc, setNewDesc] = useState('');
  const [newExamples, setNewExamples] = useState('');

  // Practice Timer State
  const [practicingItemId, setPracticingItemId] = useState<string | null>(null);
  const [practiceSeconds, setPracticeSeconds] = useState<number>(30);
  const [isPracticeRunning, setIsPracticeRunning] = useState<boolean>(false);

  // Save favorites to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FAVS_KEY, JSON.stringify(favorites));
    } catch (e) {
      // ignore
    }
  }, [favorites]);

  // Save custom items to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CUSTOM_KEY, JSON.stringify(customItems));
    } catch (e) {
      // ignore
    }
  }, [customItems]);

  // Practice Timer effect
  useEffect(() => {
    let timer: any = null;
    if (isPracticeRunning && practiceSeconds > 0) {
      timer = setInterval(() => setPracticeSeconds((prev) => prev - 1), 1000);
    } else if (isPracticeRunning && practiceSeconds === 0) {
      setIsPracticeRunning(false);
    }
    return () => clearInterval(timer);
  }, [isPracticeRunning, practiceSeconds]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newItem: SensoryItem = {
      id: `custom-${Date.now()}`,
      category: newCategory,
      title: newTitle.trim(),
      description: newDesc.trim() || 'Custom replacement behavior created by you.',
      examples: newExamples.trim()
        ? newExamples.split(',').map((s) => s.trim())
        : ['Custom item'],
      whyItHelps: 'Tailored specifically for what your body seeks.',
      iconName: 'Sparkles',
    };

    setCustomItems((prev) => [newItem, ...prev]);
    setFavorites((prev) => [...prev, newItem.id]);
    setNewTitle('');
    setNewDesc('');
    setNewExamples('');
    setShowAddForm(false);
  };

  const startPractice = (id: string) => {
    setPracticingItemId(id);
    setPracticeSeconds(30);
    setIsPracticeRunning(true);
  };

  const stopPractice = () => {
    setPracticingItemId(null);
    setIsPracticeRunning(false);
    setPracticeSeconds(30);
  };

  // Combine default items and custom items
  const allItems = [...customItems, ...DEFAULT_SENSORY_ITEMS];

  // Filter items by selected category or favorites
  const displayedItems = allItems.filter((item) => {
    if (selectedCategory === 'favorites') {
      return favorites.includes(item.id);
    }
    if (selectedCategory === 'all') {
      return true;
    }
    return item.category === selectedCategory;
  });

  const categoriesConfig: { key: SensoryCategory; label: string; icon: any; hint: string }[] = [
    {
      key: 'texture',
      label: 'Texture',
      icon: Layers,
      hint: 'Fingertip touch, rough/smooth surfaces, spiky silicone, velvet fabric',
    },
    {
      key: 'pressure',
      label: 'Pressure',
      icon: Zap,
      hint: 'Firm squeezing, heavy joints, palm pressing, muscle resistance',
    },
    {
      key: 'repetitive',
      label: 'Repetitive Motion',
      icon: RefreshCw,
      hint: 'Fidgeting, clicking, weaving, finger tapping, rolling',
    },
    {
      key: 'mouth',
      label: 'Mouth Sensation',
      icon: Coffee,
      hint: 'Chewing, crunching, drinking through a straw, strong flavors',
    },
    {
      key: 'other',
      label: 'Other Input',
      icon: Compass,
      hint: 'Temperature shift (ice), visual motion, rhythmic swaying',
    },
  ];

  return (
    <div className={`p-5 sm:p-6 rounded-3xl border space-y-6 ${
      isNightActive ? 'bg-[#1c1210] border-[#3a2825] text-[#e3ccb8]' : 'bg-[#fbfaf5] border-[#f1ede4] text-[#2c3e2b]'
    }`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-3 pb-4 border-b border-dashed border-[#edeae1] dark:border-[#3a2825]">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-2xl bg-[#8ba88f]/20 text-[#8ba88f]">
            <Sparkles size={20} />
          </div>
          <div>
            <h3 className="font-extrabold text-base tracking-tight flex items-center gap-2">
              <span>Sensory Need Alternatives</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full font-extrabold bg-[#8ba88f]/20 text-[#58735c] dark:text-[#a89284]">
                Body Curiosity
              </span>
            </h3>
            <p className="text-xs opacity-80 leading-relaxed">
              Explore safe, gentle replacement behaviors tailored to what your body is seeking right now — without shame or judgment.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-3 py-1.5 rounded-xl bg-[#8ba88f] hover:bg-[#729276] text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1 shrink-0 shadow-3xs"
        >
          <Plus size={14} />
          <span>Add Custom</span>
        </button>
      </div>

      {/* Gentle Frame Banner */}
      <div className="p-3.5 rounded-2xl bg-[#8ba88f]/10 border border-[#8ba88f]/20 text-xs text-[#58735c] dark:text-[#a89284] flex items-center gap-2.5">
        <Info size={16} className="text-[#8ba88f] shrink-0" />
        <p className="leading-relaxed text-[11px]">
          <strong className="font-extrabold">What is your body seeking right now?</strong> Sensations are neutral requests from your nervous system. Meeting the sensory need with a safe alternative keeps your body comfortable and grounded.
        </p>
      </div>

      {/* Category Selector Tabs */}
      <div className="space-y-2">
        <label className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] block">
          Select what kind of sensory input feels comforting or compelling:
        </label>

        <div className="flex flex-wrap gap-2">
          {categoriesConfig.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setSelectedCategory(cat.key)}
                className={`px-3.5 py-2 rounded-2xl border text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#8ba88f] text-white border-[#8ba88f] shadow-3xs'
                    : 'bg-white dark:bg-[#221614] border-[#edeae1] dark:border-[#3a2825] text-[#7e8c7d] hover:text-[#2c3e2b]'
                }`}
              >
                <Icon size={14} />
                <span>{cat.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setSelectedCategory('favorites')}
            className={`px-3.5 py-2 rounded-2xl border text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer ${
              selectedCategory === 'favorites'
                ? 'bg-amber-500 text-white border-amber-500 shadow-3xs'
                : 'bg-white dark:bg-[#221614] border-[#edeae1] dark:border-[#3a2825] text-[#7e8c7d] hover:text-amber-600'
            }`}
          >
            <Star size={14} className={selectedCategory === 'favorites' ? 'fill-white' : 'text-amber-500'} />
            <span>Starred Favorites ({favorites.length})</span>
          </button>
        </div>

        {/* Selected Category Hint */}
        {selectedCategory !== 'favorites' && selectedCategory !== 'all' && (
          <p className="text-[11px] text-[#7e8c7d] italic pt-1">
            {categoriesConfig.find((c) => c.key === selectedCategory)?.hint}
          </p>
        )}
      </div>

      {/* Add Custom Item Modal / Inline Form */}
      {showAddForm && (
        <form onSubmit={handleAddCustom} className="p-4 rounded-2xl bg-white dark:bg-[#120a08] border border-[#edeae1] dark:border-[#3a2825] space-y-3">
          <h4 className="font-extrabold text-xs text-[#2c3e2b] dark:text-[#f4e2c6] flex items-center gap-1.5">
            <Sparkles size={14} className="text-[#8ba88f]" />
            <span>Add Your Own Custom Replacement Behavior</span>
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-[#7e8c7d] block mb-1">Title / Name</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder='e.g., "Rubbing polished jade pendant"'
                className="w-full p-2.5 rounded-xl border text-xs bg-[#fbfaf5] dark:bg-[#1c1210] border-[#edeae1] dark:border-[#3a2825]"
                required
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-[#7e8c7d] block mb-1">Sensory Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as SensoryCategory)}
                className="w-full p-2.5 rounded-xl border text-xs bg-[#fbfaf5] dark:bg-[#1c1210] border-[#edeae1] dark:border-[#3a2825] font-semibold"
              >
                <option value="texture">Texture (Touch/Feel)</option>
                <option value="pressure">Pressure (Press/Squeeze)</option>
                <option value="repetitive">Repetitive Motion</option>
                <option value="mouth">Mouth Sensation (Chew/Sip)</option>
                <option value="other">Other Sensation</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-[#7e8c7d] block mb-1">Description / How to do it</label>
            <input
              type="text"
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="e.g., Keep stone in pocket and glide thumb across its smooth groove."
              className="w-full p-2.5 rounded-xl border text-xs bg-[#fbfaf5] dark:bg-[#1c1210] border-[#edeae1] dark:border-[#3a2825]"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-[#7e8c7d] block mb-1">Examples or Tools (comma-separated)</label>
            <input
              type="text"
              value={newExamples}
              onChange={(e) => setNewExamples(e.target.value)}
              placeholder="e.g., Jade stone, smooth coin, worry thumb-stone"
              className="w-full p-2.5 rounded-xl border text-xs bg-[#fbfaf5] dark:bg-[#1c1210] border-[#edeae1] dark:border-[#3a2825]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold text-[#7e8c7d] hover:text-[#2c3e2b]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-xl bg-[#8ba88f] hover:bg-[#729276] text-white text-xs font-extrabold shadow-3xs"
            >
              Save Custom Replacement
            </button>
          </div>
        </form>
      )}

      {/* Replacement Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <AnimatePresence>
          {displayedItems.length > 0 ? (
            displayedItems.map((item) => {
              const isFav = favorites.includes(item.id);
              const isPracticingThis = practicingItemId === item.id;

              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${
                    isFav
                      ? 'bg-amber-500/5 border-amber-500/30 dark:bg-amber-500/10 dark:border-amber-500/30'
                      : 'bg-white dark:bg-[#120a08] border-[#edeae1] dark:border-[#3a2825]'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-full bg-[#8ba88f]/20 text-[#58735c] dark:text-[#a89284]">
                          {item.category}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleFavorite(item.id)}
                        className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
                          isFav ? 'text-amber-500 bg-amber-500/10' : 'text-[#a8a192] hover:text-amber-500'
                        }`}
                        title={isFav ? 'Remove from favorites' : 'Mark as effective favorite'}
                      >
                        <Star size={16} className={isFav ? 'fill-amber-500' : ''} />
                      </button>
                    </div>

                    <h4 className="font-extrabold text-sm text-[#2c3e2b] dark:text-[#f4e2c6] leading-snug">
                      {item.title}
                    </h4>

                    <p className="text-xs text-[#7e8c7d] dark:text-[#a89284] leading-relaxed">
                      {item.description}
                    </p>

                    {/* Example pills */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {item.examples.map((ex, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] font-semibold px-2 py-1 rounded-lg bg-[#fbfaf5] dark:bg-[#221614] border border-[#edeae1] dark:border-[#3a2825] text-[#2c3e2b] dark:text-[#f4e2c6]"
                        >
                          • {ex}
                        </span>
                      ))}
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#8ba88f]/10 text-[11px] text-[#58735c] dark:text-[#a89284] leading-relaxed">
                      <strong className="font-bold">Why it helps: </strong>
                      {item.whyItHelps}
                    </div>
                  </div>

                  {/* Practice 30s Drawer */}
                  <div className="pt-2 border-t border-dashed border-[#edeae1] dark:border-[#3a2825] flex items-center justify-between">
                    {isPracticingThis ? (
                      <div className="w-full flex items-center justify-between gap-2 p-2 rounded-xl bg-[#2c3e2b] text-white">
                        <span className="text-xs font-bold flex items-center gap-1.5">
                          <Sparkles size={13} className="text-[#8ba88f] animate-spin" />
                          <span>Exploring sensation:</span>
                        </span>
                        <span className="font-mono font-extrabold text-sm">{practiceSeconds}s</span>
                        <button
                          type="button"
                          onClick={stopPractice}
                          className="px-2 py-1 rounded-lg bg-white/20 text-[10px] font-bold hover:bg-white/30 cursor-pointer"
                        >
                          Done ✓
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startPractice(item.id)}
                        className="text-xs font-extrabold text-[#8ba88f] hover:text-[#58735c] flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <RefreshCw size={12} />
                        <span>Try for 30 Seconds</span>
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })
          ) : (
            <div className="col-span-full py-8 text-center space-y-2">
              <Star size={24} className="mx-auto text-amber-500 opacity-50" />
              <p className="text-xs font-bold text-[#7e8c7d]">
                No replacement behaviors found in this selection.
              </p>
              <p className="text-[11px] text-[#7e8c7d]">
                Tap "Add Custom" above to save your favorite physical alternatives.
              </p>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
