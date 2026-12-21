import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Heart, RefreshCw, X, Flame, BookOpen } from 'lucide-react';
import { AppTone } from '../types';
import { getToneHeartColor } from '../toneData';
import DynamicIcon from './DynamicIcon';

export interface SparkItem {
  id: string;
  category: 'Movement' | 'Sensory' | 'Novelty' | 'Social' | 'Small Reward';
  text: string;
  icon: string;
  emoji?: string;
}

export const SPARK_ITEMS: SparkItem[] = [
  // Movement
  { id: 'move-stretch', category: 'Movement', text: 'Stand up and stretch for 30 seconds', icon: 'Activity' },
  { id: 'move-rolls', category: 'Movement', text: 'Do 5 gentle shoulder rolls forward and backward', icon: 'RotateCw' },
  { id: 'move-walk', category: 'Movement', text: 'Take a 1-minute slow, mindful walk around your room', icon: 'Footprints' },
  { id: 'move-shake', category: 'Movement', text: 'Shake out your hands and arms for 10 seconds to release tension', icon: 'Zap' },
  { id: 'move-neck', category: 'Movement', text: 'Do a gentle neck stretch, holding for 10 seconds on each side', icon: 'UserCheck' },

  // Sensory
  { id: 'sensory-water', category: 'Sensory', text: 'Splash cool water on your face', icon: 'Droplet' },
  { id: 'sensory-ice', category: 'Sensory', text: 'Hold an ice cube or run cold water over your wrists', icon: 'Snowflake' },
  { id: 'sensory-breeze', category: 'Sensory', text: 'Step outside or open a window to feel the breeze on your face', icon: 'Wind' },
  { id: 'sensory-sounds', category: 'Sensory', text: 'Close your eyes and focus on 3 distant sounds you can hear', icon: 'Ear' },
  { id: 'sensory-smell', category: 'Sensory', text: 'Smell something pleasant (like coffee, tea, an essential oil, or a candle)', icon: 'Coffee' },

  // Novelty
  { id: 'novelty-blue', category: 'Novelty', text: 'Look around and find 3 objects that are the color blue', icon: 'Eye' },
  { id: 'novelty-doodle', category: 'Novelty', text: 'Doodle a tiny, silly stick figure on a scrap piece of paper', icon: 'Edit3' },
  { id: 'novelty-balance', category: 'Novelty', text: 'Find a small object and balance it on the back of your hand for 20 seconds', icon: 'Scale' },
  { id: 'novelty-book', category: 'Novelty', text: 'Open a book or webpage to a random page and read just one sentence', icon: 'BookOpen' },
  { id: 'novelty-music', category: 'Novelty', text: 'Listen to a completely new genre of music for 1 minute', icon: 'Music' },

  // Social
  { id: 'social-text', category: 'Social', text: 'Send one short, warm text to someone you like talking to', icon: 'MessageSquare' },
  { id: 'social-wave', category: 'Social', text: 'Wave or say a gentle hello to someone nearby or a pet', icon: 'Hand' },
  { id: 'social-appreciate', category: 'Social', text: 'Write down one thing you appreciate about a friend or family member', icon: 'FileText' },
  { id: 'social-greeting', category: 'Social', text: 'Send a funny meme or drawing to a friend with no explanation', icon: 'Smile' },
  { id: 'social-share', category: 'Social', text: 'Share a silly thought or a small win with a supportive online space', icon: 'Users' },

  // Small Reward
  { id: 'reward-sip', category: 'Small Reward', text: 'Sip a cold glass of water or hot tea mindfully, noticing the temperature', icon: 'Coffee' },
  { id: 'reward-bite', category: 'Small Reward', text: 'Enjoy one small bite of a treat, noticing the texture and flavor', icon: 'Utensils' },
  { id: 'reward-cozy', category: 'Small Reward', text: 'Wrap yourself in a warm blanket or put on comfortable, fuzzy socks', icon: 'Feather' },
  { id: 'reward-song', category: 'Small Reward', text: 'Listen to your absolute favorite song for the next 3 minutes', icon: 'Headphones' },
  { id: 'reward-massage', category: 'Small Reward', text: 'Give yourself a gentle 10-second hand or temple massage', icon: 'Heart' }
];

interface SparkMenuProps {
  isOpen: boolean;
  onClose: () => void;
  isNightActive: boolean;
  appTone?: AppTone;
}

export default function SparkMenu({ isOpen, onClose, isNightActive, appTone = 'warm' }: SparkMenuProps) {
  const toneHeartColor = getToneHeartColor(appTone);
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('gentle_reminder_spark_favorites');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [activeTab, setActiveTab] = useState<'random' | 'browse'>('random');
  const [randomItem, setRandomItem] = useState<SparkItem | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  useEffect(() => {
    localStorage.setItem('gentle_reminder_spark_favorites', JSON.stringify(favorites));
  }, [favorites]);

  const handleToggleFavorite = (id: string) => {
    setFavorites(prev => 
      prev.includes(id) ? prev.filter(fav => fav !== id) : [...prev, id]
    );
  };

  const handleGiveMeOne = () => {
    const randomIndex = Math.floor(Math.random() * SPARK_ITEMS.length);
    setRandomItem(SPARK_ITEMS[randomIndex]);
  };

  useEffect(() => {
    if (isOpen && !randomItem) {
      handleGiveMeOne();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const categories = ['All', 'Favorites', 'Movement', 'Sensory', 'Novelty', 'Social', 'Small Reward'];

  const getFilteredItems = () => {
    let items = [...SPARK_ITEMS];
    if (selectedCategory === 'Favorites') {
      return items.filter(item => favorites.includes(item.id));
    }
    if (selectedCategory !== 'All') {
      items = items.filter(item => item.category === selectedCategory);
    }
    
    return items.sort((a, b) => {
      const aFav = favorites.includes(a.id);
      const bFav = favorites.includes(b.id);
      if (aFav && !bFav) return -1;
      if (!aFav && bFav) return 1;
      return 0;
    });
  };

  const filteredItems = getFilteredItems();

  return (
    <div className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4 z-[999] select-none">
      <motion.div
        initial={{ scale: 0.95, y: 15, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.95, y: 15, opacity: 0 }}
        className={`w-full max-w-md rounded-[32px] border shadow-2xl p-6 sm:p-7 space-y-5 relative overflow-hidden transition-colors duration-500 max-h-[85vh] flex flex-col ${
          isNightActive 
            ? 'bg-[#1c1210] border-[#3a2825] text-[#e3ccb8]' 
            : 'bg-[#fbfaf5] border-[#edeae1] text-[#2c3e2b]'
        }`}
        id="spark-menu-container"
      >
        {/* Decorative background gradients */}
        <div className="absolute top-0 right-0 w-36 h-36 bg-[#c27052]/5 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-36 h-36 bg-[#8ba88f]/5 rounded-full blur-2xl pointer-events-none" />

        {/* Header */}
        <div className="flex justify-between items-start shrink-0 relative z-10">
          <div className="space-y-1 pr-6">
            <div className="flex items-center gap-1.5">
              <Flame size={18} className="text-[#c27052] fill-[#c27052] animate-pulse" />
              <h3 className="text-base font-extrabold text-[#c27052]">The Spark Menu</h3>
            </div>
            <p className="text-[11px] leading-relaxed text-[#aba595]">
              Quick, low-effort sparks to help you transition or re-engage when your energy or focus is low. No pressure to finish!
            </p>
          </div>
          <button
            onClick={onClose}
            className={`p-1.5 rounded-full transition-colors cursor-pointer ${
              isNightActive ? 'hover:bg-[#2d1e1b] text-gray-400' : 'hover:bg-gray-100 text-gray-400'
            }`}
            id="btn-close-spark-menu"
          >
            <X size={16} />
          </button>
        </div>

        {/* Tab switcher */}
        <div className={`flex p-1 rounded-2xl shrink-0 relative z-10 ${
          isNightActive ? 'bg-[#150d0c]' : 'bg-[#f0ede4]/60'
        }`}>
          <button
            onClick={() => setActiveTab('random')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeTab === 'random'
                ? (isNightActive ? 'bg-[#32201d] text-[#e3ccb8]' : 'bg-white text-[#2c3e2b] shadow-2xs')
                : 'text-gray-400 hover:text-gray-600 dark:hover:text-[#a89284]'
            }`}
            id="tab-spark-random"
          >
            Give Me One
          </button>
          <button
            onClick={() => setActiveTab('browse')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeTab === 'browse'
                ? (isNightActive ? 'bg-[#32201d] text-[#e3ccb8]' : 'bg-white text-[#2c3e2b] shadow-2xs')
                : 'text-gray-400 hover:text-gray-600 dark:hover:text-[#a89284]'
            }`}
            id="tab-spark-browse"
          >
            Browse Menu
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto pr-1 min-h-[220px] relative z-10">
          {activeTab === 'random' ? (
            <AnimatePresence mode="wait">
              {randomItem && (
                <motion.div
                  key={randomItem.id}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className="h-full flex flex-col justify-center items-center py-4 text-center space-y-5"
                >
                  <div className="space-y-3.5 max-w-sm flex flex-col items-center">
                    <span className={`inline-block px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded-full ${
                      isNightActive ? 'bg-[#2a1d1b] text-[#e6855e]' : 'bg-[#fff5f0] text-[#c27052]'
                    }`}>
                      {randomItem.category}
                    </span>
                    
                    <div className="p-3.5 rounded-2xl bg-[#c27052]/10 border border-[#c27052]/20 my-1 animate-bounce text-[#c27052]" style={{ animationDuration: '4s' }}>
                      <DynamicIcon name={randomItem.icon || 'Sparkles'} size={32} />
                    </div>
                    
                    <p className={`text-sm sm:text-base font-extrabold leading-relaxed px-4 ${
                      isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'
                    }`}>
                      "{randomItem.text}"
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 pt-3 shrink-0">
                    <button
                      onClick={() => handleToggleFavorite(randomItem.id)}
                      className={`p-2 rounded-full border transition-all cursor-pointer ${
                        favorites.includes(randomItem.id)
                          ? 'bg-[#c27052]/10 border-[#c27052] text-[#c27052]'
                          : `bg-transparent border-gray-200 text-gray-400 ${isNightActive ? 'border-gray-800' : 'border-gray-200'}`
                      }`}
                      title={favorites.includes(randomItem.id) ? "Remove from Favorites" : "Mark as Favorite"}
                      id="btn-fav-random-spark"
                    >
                      <Heart size={14} className={favorites.includes(randomItem.id) ? 'fill-[#c27052]' : ''} />
                    </button>

                    <button
                      onClick={handleGiveMeOne}
                      className="px-4 py-2 bg-[#c27052] hover:bg-[#a65d43] text-white text-[11px] font-extrabold rounded-full transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                      id="btn-roll-spark"
                    >
                      <RefreshCw size={11} className="animate-spin-slow" />
                      <span>Try another</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          ) : (
            <div className="space-y-3">
              {/* Category pills */}
              <div className="flex gap-1 overflow-x-auto pb-1.5 scrollbar-none shrink-0 -mx-1 px-1">
                {categories.map(cat => {
                  const isActive = selectedCategory === cat;
                  const isFavTab = cat === 'Favorites';
                  if (isFavTab && favorites.length === 0) return null;
                  
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-2.5 py-1 rounded-full text-[9px] font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 border ${
                        isActive
                          ? 'bg-[#c27052] border-[#c27052] text-white shadow-3xs'
                          : (isNightActive 
                              ? 'bg-[#120a08]/50 border-[#2d1e1b] text-[#a89284] hover:bg-[#251816]' 
                              : 'bg-white border-gray-100 text-gray-500 hover:bg-gray-50')
                      }`}
                      id={`btn-spark-category-${cat.toLowerCase().replace(/ /g, '-')}`}
                    >
                      {cat === 'Favorites' ? `★ Favorites (${favorites.length})` : cat}
                    </button>
                  );
                })}
              </div>

              {/* Browse Menu List */}
              <div className="grid grid-cols-1 gap-2">
                {filteredItems.length > 0 ? (
                  filteredItems.map(item => {
                    const isFav = favorites.includes(item.id);
                    return (
                      <div
                        key={item.id}
                        className={`p-3 rounded-2xl border flex items-center gap-3 justify-between transition-all ${
                          isNightActive 
                            ? 'bg-[#150d0c]/45 border-[#2d1e1b]/70 hover:border-[#3a2825]' 
                            : 'bg-white border-[#f0ede4]/55 hover:border-[#edeae1] shadow-3xs'
                        }`}
                        id={`spark-item-card-${item.id}`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="p-2 rounded-xl bg-[#c27052]/10 text-[#c27052] shrink-0">
                            <DynamicIcon name={item.icon || 'Sparkles'} size={18} />
                          </div>
                          <div className="space-y-0.5 min-w-0">
                            <span className="text-[8px] font-bold text-[#c27052] tracking-wider uppercase block">
                              {item.category}
                            </span>
                            <p className={`text-xs font-bold leading-relaxed truncate-2-lines ${
                              isNightActive ? 'text-[#e3ccb8]' : 'text-[#2c3e2b]'
                            }`}>
                              {item.text}
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={() => handleToggleFavorite(item.id)}
                          className="p-1.5 rounded-full hover:bg-[#fff5f2] dark:hover:bg-[#2a1d1b] transition-all cursor-pointer shrink-0"
                          id={`btn-fav-spark-item-${item.id}`}
                        >
                          <Heart
                            size={12}
                            style={
                              isFav
                                ? { fill: toneHeartColor, color: toneHeartColor }
                                : { fill: 'none', color: '#aba595' }
                            }
                          />
                        </button>
                      </div>
                    );
                  })
                ) : (
                  <div className="py-10 text-center text-xs text-gray-400">
                    No items here yet.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer info message */}
        <div className={`pt-2 border-t border-dashed border-[#edeae1]/30 flex justify-between items-center text-[9px] text-[#aba595] shrink-0 relative z-10`}>
          <span>No pressure to complete them.</span>
          <span>Care first</span>
        </div>
      </motion.div>
    </div>
  );
}
