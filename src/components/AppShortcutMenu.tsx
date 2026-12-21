import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Compass,
  Sparkles,
  Home,
  Brain,
  CheckSquare,
  Sliders,
  Sun,
  Moon,
  Smartphone,
  MessageSquare,
  ShieldAlert,
  BarChart3,
  Flame,
  Globe,
  HelpCircle,
  Heart,
  Clock,
  Zap,
  ChevronRight,
  X
} from 'lucide-react';
import { ActiveTab } from '../types';

interface AppShortcutMenuProps {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  isNightActive: boolean;
  onStartTour: () => void;
  onNavigate: (tab: ActiveTab) => void;
  onSetMyMindSubTab: (subTab: 'memory' | 'worthdoing' | 'routines' | 'feelings' | 'toolkit' | 'captured' | 'todo') => void;
  onSetSettingsSubTab: (subTab: 'apps' | 'routines' | 'tone' | 'permissions' | 'data' | 'info') => void;
  onOpenBrainDump: (mode?: 'general' | 'nighttime' | 'nightmare') => void;
  onOpenSparkMenu: () => void;
  onToggleCustomizeTiles: () => void;
  onUpdateTodayMode: (mode: 'standard' | 'rough_day' | 'focus_push') => void;
}

export default function AppShortcutMenu({
  isOpen,
  onToggle,
  onClose,
  isNightActive,
  onStartTour,
  onNavigate,
  onSetMyMindSubTab,
  onSetSettingsSubTab,
  onOpenBrainDump,
  onOpenSparkMenu,
  onToggleCustomizeTiles,
  onUpdateTodayMode,
}: AppShortcutMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [filterQuery, setFilterQuery] = useState('');

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  // Handle keyboard ESC
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const shortcutGroups = [
    {
      title: 'My Space',
      items: [
        {
          label: 'My Space Dashboard',
          desc: 'Primary overview & active widgets',
          icon: <Home size={15} className="text-[#8ba88f]" />,
          action: () => {
            onNavigate('home');
            onClose();
          },
        },
        {
          label: 'Rough Day Mode (1 Task)',
          desc: 'Switch to low-friction single task mode',
          icon: <Zap size={15} className="text-[#c27052]" />,
          action: () => {
            onNavigate('home');
            onUpdateTodayMode('rough_day');
            onClose();
          },
        },
        {
          label: 'Focus Push Mode',
          desc: 'Boost focus when energy is high',
          icon: <Sparkles size={15} className="text-[#7d5bb5]" />,
          action: () => {
            onNavigate('home');
            onUpdateTodayMode('focus_push');
            onClose();
          },
        },
        {
          label: 'Standard Overview',
          desc: 'Default balanced view for day-to-day tracking',
          icon: <Sun size={15} className="text-[#d9a406]" />,
          action: () => {
            onNavigate('home');
            onUpdateTodayMode('standard');
            onClose();
          },
        },
        {
          label: 'General Brain Dump',
          desc: 'Offload racing thoughts instantly',
          icon: <Brain size={15} className="text-[#8ba88f]" />,
          action: () => {
            onOpenBrainDump('general');
            onClose();
          },
        },
        {
          label: 'Spark Energy Menu',
          desc: '30-second low-friction dopamine micro-activities',
          icon: <Flame size={15} className="text-[#c27052]" />,
          action: () => {
            onOpenSparkMenu();
            onClose();
          },
        },
      ],
    },
    {
      title: 'My Mind',
      items: [
        {
          label: 'Memory & Reminders',
          desc: 'Things you meant to get back to, whenever you\'re ready',
          icon: <Brain size={15} className="text-[#7d5bb5]" />,
          action: () => {
            onNavigate('mymind');
            onSetMyMindSubTab('memory');
            onClose();
          },
        },
        {
          label: 'Worth Doing & Micro-Chores',
          desc: 'Everyday things worth doing & low-pressure chores',
          icon: <CheckSquare size={15} className="text-[#8ba88f]" />,
          action: () => {
            onNavigate('mymind');
            onSetMyMindSubTab('worthdoing');
            onClose();
          },
        },
        {
          label: 'Routines & Micro-Habits',
          desc: 'Configure & guide daily routine steps',
          icon: <Sun size={15} className="text-[#d9a406]" />,
          action: () => {
            onNavigate('mymind');
            onSetMyMindSubTab('routines');
            onClose();
          },
        },
        {
          label: 'Body Basics Check-In',
          desc: 'Gentle physical check-in for water, caffeine, food & rest',
          icon: <Heart size={15} className="text-[#8ba88f]" />,
          action: () => {
            onNavigate('mymind');
            onSetMyMindSubTab('feelings');
            onClose();
          },
        },
        {
          label: 'Mood & Feelings Tracker',
          desc: 'Track emotional energy & mood check-ins',
          icon: <Heart size={15} className="text-[#c27052]" />,
          action: () => {
            onNavigate('mymind');
            onSetMyMindSubTab('feelings');
            onClose();
          },
        },
        {
          label: 'Nighttime Wind-Down Note',
          desc: 'Clear mind before going to bed',
          icon: <Moon size={15} className="text-[#7d5bb5]" />,
          action: () => {
            onOpenBrainDump('nighttime');
            onClose();
          },
        },
        {
          label: 'Nightmare / Anxiety Reset',
          desc: 'Grounding prompt for distressing moments',
          icon: <ShieldAlert size={15} className="text-[#c27052]" />,
          action: () => {
            onOpenBrainDump('nightmare');
            onClose();
          },
        },
      ],
    },
    {
      title: 'My Time',
      items: [
        {
          label: 'Time Awareness Companion',
          desc: 'Ambient clock & time blindness support',
          icon: <Clock size={15} className="text-[#5a6a59]" />,
          action: () => {
            onNavigate('transitions');
            onClose();
          },
        },
        {
          label: 'Visual Time Estimator',
          desc: 'Dread vs. reality task duration breakdown',
          icon: <Zap size={15} className="text-[#d9a406]" />,
          action: () => {
            onNavigate('transitions');
            onClose();
          },
        },
        {
          label: 'Focus Buddy Mode',
          desc: 'Virtual co-working partner & timer',
          icon: <Sparkles size={15} className="text-[#8ba88f]" />,
          action: () => {
            onNavigate('transitions');
            onClose();
          },
        },
        {
          label: 'Transition Rituals & Buffers',
          desc: 'Guided steps for shifting between tasks',
          icon: <Compass size={15} className="text-[#e76f51]" />,
          action: () => {
            onNavigate('transitions');
            onClose();
          },
        },
      ],
    },
    {
      title: 'Open Loops',
      items: [
        {
          label: 'Open Loops & Tab Parking Lot',
          desc: 'Capture open tabs & unorganized thoughts',
          icon: <Globe size={15} className="text-[#8ba88f]" />,
          action: () => {
            onNavigate('tabs');
            onClose();
          },
        },
        {
          label: 'Choose For Me (Randomizer)',
          desc: 'Low-friction task picker for choice paralysis',
          icon: <Sparkles size={15} className="text-[#d9a406]" />,
          action: () => {
            onNavigate('tabs');
            onClose();
          },
        },
      ],
    },
    {
      title: 'Settings',
      items: [
        {
          label: 'Monitored Apps & Friction Locks',
          desc: 'Set soft limits on distracting apps',
          icon: <Smartphone size={15} className="text-[#c27052]" />,
          action: () => {
            onSetSettingsSubTab('apps');
            onClose();
          },
        },
        {
          label: 'Tone, Vibe & Color Themes',
          desc: 'Customize app encouragement style & colors',
          icon: <MessageSquare size={15} className="text-[#8ba88f]" />,
          action: () => {
            onSetSettingsSubTab('tone');
            onClose();
          },
        },
        {
          label: 'Permissions & System Overlays',
          desc: 'Safety resources & system permissions',
          icon: <ShieldAlert size={15} className="text-[#c27052]" />,
          action: () => {
            onSetSettingsSubTab('permissions');
            onClose();
          },
        },
        {
          label: 'Your Data & Insights',
          desc: 'View gentle progress statistics & data options',
          icon: <BarChart3 size={15} className="text-[#8ba88f]" />,
          action: () => {
            onSetSettingsSubTab('data');
            onClose();
          },
        },
        {
          label: 'About & Crisis Safety Resources',
          desc: 'ADHD design info & emergency helplines',
          icon: <HelpCircle size={15} className="text-[#7d5bb5]" />,
          action: () => {
            onSetSettingsSubTab('info');
            onClose();
          },
        },
      ],
    },
  ];

  const filteredGroups = shortcutGroups.map((group) => {
    if (!filterQuery.trim()) return group;
    const query = filterQuery.toLowerCase();
    const items = group.items.filter(
      (item) =>
        item.label.toLowerCase().includes(query) ||
        item.desc.toLowerCase().includes(query)
    );
    return { ...group, items };
  }).filter((group) => group.items.length > 0);

  return (
    <div className="relative inline-block" ref={menuRef}>
      {/* Top Header Trigger Button */}
      <button
        onClick={onToggle}
        className={`flex items-center gap-1.5 py-1 px-2.5 sm:px-3 rounded-full text-[11px] sm:text-xs font-bold transition-all cursor-pointer border shrink-0 ${
          isOpen
            ? 'bg-[#e6ede8] text-[#2c3e2b] border-[#8ba88f]/50 shadow-3xs'
            : 'bg-[#f0ede4] text-[#5a6a59] border-[#edeae1] hover:bg-[#ede6da] shadow-3xs hover:scale-102'
        }`}
        title="App Shortcuts & Interactive Tour"
        id="header-shortcut-menu-btn"
      >
        <Compass size={14} className={`shrink-0 ${isOpen ? 'animate-spin-slow text-[#8ba88f]' : 'text-[#7e8c7d]'}`} />
        <span>Menu</span>
      </button>

      {/* Animated Dropdown Menu Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className={`absolute right-0 top-full mt-2.5 w-[330px] sm:w-[380px] rounded-3xl border shadow-2xl p-4 sm:p-5 z-[950] overflow-hidden flex flex-col max-h-[82vh] ${
              isNightActive
                ? 'bg-[#1c1210] border-[#3a2825] text-[#e3ccb8]'
                : 'bg-[#fbfaf5] border-[#edeae1] text-[#2c3e2b]'
            }`}
            id="app-shortcut-dropdown-panel"
          >
            {/* Header with Tour Button */}
            <div className="space-y-3 pb-3 border-b border-[#edeae1]/40 shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`p-2 rounded-2xl ${isNightActive ? 'bg-[#2d1e1b] text-[#e6855e]' : 'bg-[#eef5ee] text-[#2c3e2b]'}`}>
                    <Compass size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6] leading-tight">
                      Quick Shortcuts & Tour
                    </h3>
                    <p className="text-[11px] text-[#aba595] dark:text-[#fceee0]">
                      Jump to any feature or launch guided tour
                    </p>
                  </div>
                </div>

                <button
                  onClick={onClose}
                  className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-full transition-colors cursor-pointer"
                  id="btn-close-shortcut-menu"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Interactive Tour Card (Featured Button) */}
              <button
                onClick={() => {
                  onStartTour();
                  onClose();
                }}
                className={`w-full p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between group shadow-2xs ${
                  isNightActive
                    ? 'bg-gradient-to-r from-[#2d1e1b] to-[#3a2520] border-[#e6855e]/40 hover:border-[#e6855e]'
                    : 'bg-gradient-to-r from-[#eef5ee] to-[#fffdf5] border-[#b8e0bc] hover:border-[#8ba88f]'
                }`}
                id="btn-shortcut-start-tour"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-[#8ba88f] text-white rounded-xl shadow-2xs shrink-0 group-hover:scale-105 transition-transform">
                    <HelpCircle size={18} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-[#2c3e2b] dark:text-[#f4e2c6]">
                        Take Guided App Tour
                      </span>
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#8ba88f] text-white">
                        Interactive
                      </span>
                    </div>
                    <p className="text-[11px] text-[#5a6a59] dark:text-[#c4ab99] mt-0.5">
                      Learn feature highlights & how to customize My Space Screen
                    </p>
                  </div>
                </div>
                <ChevronRight size={16} className="text-[#8ba88f] group-hover:translate-x-1 transition-transform shrink-0" />
              </button>

              {/* Quick Search Input */}
              <div className="relative">
                <input
                  type="text"
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  placeholder="Filter features (e.g., routines, brain dump, tone)..."
                  className={`w-full text-xs p-2.5 pl-8 rounded-2xl border focus:outline-none focus:ring-1 ${
                    isNightActive
                      ? 'bg-[#150d0c] border-[#2d1e1b] text-[#e3ccb8] focus:ring-[#e6855e]'
                      : 'bg-white border-[#ede9dc] text-[#2c3e2b] focus:ring-[#8ba88f]'
                  }`}
                />
                <Compass size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#aba595]" />
                {filterQuery && (
                  <button
                    onClick={() => setFilterQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-[#aba595] hover:text-[#2c3e2b]"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Scrollable List of Feature Shortcuts */}
            <div className="flex-1 overflow-y-auto py-2 space-y-4 pr-1 mt-1 scrollbar-thin">
              {filteredGroups.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#aba595] italic">
                  No features found matching "{filterQuery}"
                </div>
              ) : (
                filteredGroups.map((group, gIdx) => (
                  <div key={gIdx} className="space-y-1.5">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#aba595] dark:text-[#fceee0] px-1 block">
                      {group.title}
                    </span>
                    <div className="grid grid-cols-1 gap-1">
                      {group.items.map((item, iIdx) => (
                        <button
                          key={iIdx}
                          onClick={item.action}
                          className={`w-full p-2.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between group ${
                            isNightActive
                              ? 'bg-[#150d0c]/50 border-[#2d1e1b] hover:bg-[#251816] hover:border-[#3a2825]'
                              : 'bg-white border-[#f1ede4] hover:bg-[#f6f4ed] hover:border-[#8ba88f]/40 shadow-3xs'
                          }`}
                          id={`btn-shortcut-item-${item.label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className={`p-1.5 rounded-xl shrink-0 ${
                              isNightActive ? 'bg-[#2a1d1b]' : 'bg-[#f0ede4]'
                            }`}>
                              {item.icon}
                            </div>
                            <div className="min-w-0">
                              <span className="text-xs font-bold text-[#2c3e2b] dark:text-[#e3ccb8] block break-words leading-tight">
                                {item.label}
                              </span>
                              <span className="text-[10px] text-[#7e8c7d] dark:text-[#fceee0] block break-words leading-tight mt-0.5">
                                {item.desc}
                              </span>
                            </div>
                          </div>
                          <ChevronRight size={13} className="text-[#aba595] group-hover:text-[#2c3e2b] dark:group-hover:text-[#e6855e] group-hover:translate-x-0.5 transition-all shrink-0 ml-1" />
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer note */}
            <div className="pt-2.5 border-t border-dashed border-[#edeae1]/40 text-center text-[10px] text-[#aba595] shrink-0">
              Gentle Reminder Space • Click anywhere outside to dismiss
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
