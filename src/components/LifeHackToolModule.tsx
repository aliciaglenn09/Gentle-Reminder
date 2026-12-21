import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Heart, Search, Plus, Trash2, ChevronRight, ArrowLeft, 
  CheckCircle2, Clock, Sliders, SunMedium, Home, TrendingUp,
  PlusCircle, Lightbulb, Check, ChevronDown, ChevronUp, Calendar, Zap, Bookmark
} from 'lucide-react';
import { ChoreFrequency } from '../types';

export interface LifeHackCategoryDef {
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

export const LIFE_HACK_CATEGORIES: LifeHackCategoryDef[] = [
  {
    id: 'touch_it_once',
    name: 'Touch It Once',
    description: 'Complete friction-heavy actions in one go or reduce intermediate steps.',
    icon: CheckCircle2,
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
    id: 'buy_time',
    name: 'Buy Back Your Time',
    description: 'Outsource searching, automate, or spend modestly to reclaim mental energy.',
    icon: Clock,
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
    id: 'lower_bar',
    name: 'Lower the Bar to Start',
    description: "Shrink definitions of 'done' and use momentum instead of waiting for motivation.",
    icon: Sliders,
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
    id: 'routines',
    name: 'Routines & Mornings',
    description: 'Staged transitions, departure alarms, habit anchors, and evening resets.',
    icon: SunMedium,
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
    id: 'home_chores',
    name: 'Home & Chores',
    description: 'Store items at point of use, embrace visual storage, and skip unneeded steps.',
    icon: Home,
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
    id: 'productivity',
    name: 'Productivity',
    description: 'Task-bouncing, body doubling, sensory boost, and brain-dump parking lots.',
    icon: TrendingUp,
    bgLight: 'bg-[#f0eef5]',
    bgNight: 'bg-[#231e2b]',
    textLight: 'text-[#816c9c]',
    textNight: 'text-[#b5a3cf]',
    borderLight: 'border-[#ddd7e8]',
    borderNight: 'border-[#382f45]',
    accentBgLight: 'bg-[#e4dde0]',
    accentBgNight: 'bg-[#332b40]',
  },
];

export interface LifeHackItem {
  id: string;
  categoryId: string;
  title: string;
  whyItHelps: string;
  isTaskLike?: boolean;
  taskChoreText?: string;
  defaultFrequency?: ChoreFrequency;
  isCustom?: boolean;
}

export const PREWRITTEN_LIFE_HACKS: LifeHackItem[] = [
  // Touch It Once
  {
    id: 'tio-1',
    categoryId: 'touch_it_once',
    title: 'Do it the improper way if the proper way creates too much friction.',
    whyItHelps: 'If "the right way" (soaking dishes, folding laundry, cooking from scratch) stops the task from happening at all, completion matters more than procedure. Run the dishwasher twice. Buy precut vegetables. Use paper plates on hard days.',
    isTaskLike: false,
  },
  {
    id: 'tio-2',
    categoryId: 'touch_it_once',
    title: 'Put "away" as close to "down" as possible.',
    whyItHelps: '"Don\'t put it down, put it away" fails when away means three steps and a drawer. Move the hamper to where clothes land, the hook to where keys land — now putting it away is putting it down.',
    isTaskLike: true,
    taskChoreText: 'Move hamper or hook to where items naturally land',
    defaultFrequency: 'once',
  },
  {
    id: 'tio-3',
    categoryId: 'touch_it_once',
    title: 'Capture thoughts in one place immediately, without stopping to act on them.',
    whyItHelps: 'Separates remembering from doing, so a mid-task thought doesn\'t derail the task you\'re already in. One trusted capture spot — not six notebooks and three apps.',
    isTaskLike: false,
  },
  {
    id: 'tio-4',
    categoryId: 'touch_it_once',
    title: 'Leave yourself a specific next-step note before stopping a task.',
    whyItHelps: '"Next: finish rows 17–24, then email Lisa" removes the need to reconstruct context tomorrow.',
    isTaskLike: false,
  },

  // Buy Back Your Time
  {
    id: 'bbyt-1',
    categoryId: 'buy_time',
    title: 'Duplicate cheap necessities across every place you need them.',
    whyItHelps: 'One pair of scissors "living" somewhere logical means walking there every time. Stocking cheap pairs of scissors, nail clippers, tweezers, and pens in every room eliminates searching.',
    isTaskLike: true,
    taskChoreText: 'Buy extra scissors, pens, clippers & tweezers for secondary rooms',
    defaultFrequency: 'once',
  },
  {
    id: 'bbyt-2',
    categoryId: 'buy_time',
    title: 'Attach bluetooth trackers to keys and wallet.',
    whyItHelps: 'Keys, wallet, remote, bag — outsourcing the physical search to a phone chime saves mental energy and prevents panic departures.',
    isTaskLike: true,
    taskChoreText: 'Attach bluetooth trackers to keys, wallet, or bag',
    defaultFrequency: 'once',
  },
  {
    id: 'bbyt-3',
    categoryId: 'buy_time',
    title: 'Automate predictable adulthood tasks.',
    whyItHelps: 'Autopay, recurring grocery orders, subscription refills remove recurring decisions and initiation points. Worth a periodic check that nothing unwanted is quietly renewing.',
    isTaskLike: true,
    taskChoreText: 'Set up autopay or subscription refills for essentials',
    defaultFrequency: 'monthly',
  },
  {
    id: 'bbyt-4',
    categoryId: 'buy_time',
    title: 'Pay for delivery, precut, or a service if it removes a blocking task.',
    whyItHelps: 'Grocery delivery, precut produce, or paying someone to handle a task you can afford to offload isn\'t indulgent — it\'s spending money to buy back energy you need elsewhere.',
    isTaskLike: false,
  },
  {
    id: 'bbyt-5',
    categoryId: 'buy_time',
    title: 'Keep extra phone chargers with long cables at every location.',
    whyItHelps: 'Bedside, couch, desk, car, work bag — long cables ensure the charger lives right where you use the device so you never wander around carrying cords.',
    isTaskLike: true,
    taskChoreText: 'Place extra phone chargers & long cables at desk, couch, bedside, and car',
    defaultFrequency: 'once',
  },
  {
    id: 'bbyt-6',
    categoryId: 'buy_time',
    title: 'Use a robot vacuum for low-effort floor maintenance.',
    whyItHelps: 'If affordable, offloading daily or weekly floor cleaning keeps dust under control without demanding initiation energy or scheduled manual cleaning.',
    isTaskLike: true,
    taskChoreText: 'Set up automated schedule for robot vacuum',
    defaultFrequency: 'once',
  },
  {
    id: 'bbyt-7',
    categoryId: 'buy_time',
    title: 'Plug high-anxiety appliances into smart plugs.',
    whyItHelps: 'Hair straighteners, irons, space heaters, or coffee pots on smart plugs let you check or cut power remotely from your phone instead of worrying or driving back home.',
    isTaskLike: true,
    taskChoreText: 'Set up smart plugs for hair tools, irons, or heaters',
    defaultFrequency: 'once',
  },
  {
    id: 'bbyt-8',
    categoryId: 'buy_time',
    title: 'Program smart bulbs on automated schedules.',
    whyItHelps: 'Automatically dimming lights in the evening signals wind-down time to your brain, while gentle morning light schedules help you wake up naturally.',
    isTaskLike: true,
    taskChoreText: 'Set up smart bulb routines for morning wake-up and evening wind-down',
    defaultFrequency: 'once',
  },
  {
    id: 'bbyt-9',
    categoryId: 'buy_time',
    title: 'Use a smart speaker for verbal reminders and timers.',
    whyItHelps: 'Setting a timer or reminder by speaking the moment you think of it prevents unlocking your phone and getting sidetracked by notifications.',
    isTaskLike: false,
  },
  {
    id: 'bbyt-10',
    categoryId: 'buy_time',
    title: 'Keep duplicate toiletries in each bathroom or a permanent travel kit.',
    whyItHelps: 'Dedicated bathroom stock or a permanently packed travel toiletry bag stops you from carrying items between rooms or stressing during trip packing.',
    isTaskLike: true,
    taskChoreText: 'Assemble a permanently packed travel toiletry kit',
    defaultFrequency: 'once',
  },

  // Lower the Bar to Start
  {
    id: 'ltb-1',
    categoryId: 'lower_bar',
    title: 'Use momentum instead of waiting for motivation.',
    whyItHelps: 'Instead of "how do I make myself clean the house," ask "what\'s one physical movement I can make right now."',
    isTaskLike: false,
  },
  {
    id: 'ltb-2',
    categoryId: 'lower_bar',
    title: 'Lower the definition of "done."',
    whyItHelps: '"Clean kitchen" is ambiguous and overwhelming. "Trash gone + food put away + sink usable" is concrete and reachable.',
    isTaskLike: false,
  },
  {
    id: 'ltb-3',
    categoryId: 'lower_bar',
    title: 'Have a minimum viable version of routines for low-capacity days.',
    whyItHelps: 'A washcloth-and-deodorant version of a shower routine prevents all-or-nothing thinking from turning 60% effort into 0%.',
    isTaskLike: false,
  },
  {
    id: 'ltb-4',
    categoryId: 'lower_bar',
    title: 'Make the wanted behavior physically easier than the unwanted one.',
    whyItHelps: 'Water visible and in reach beats "drink more water" as a goal. Clothes already laid out beats "exercise in the morning" as an intention.',
    isTaskLike: true,
    taskChoreText: 'Set out water bottle or clothes ahead of time',
    defaultFrequency: 'daily',
  },
  {
    id: 'ltb-5',
    categoryId: 'lower_bar',
    title: 'Keep as few organizational systems as possible.',
    whyItHelps: 'One calendar, one task list, one landing zone. A complex system can quietly become its own maintenance burden.',
    isTaskLike: false,
  },

  // Routines & Mornings
  {
    id: 'rm-1',
    categoryId: 'routines',
    title: 'Use staged transition warnings instead of one deadline alarm.',
    whyItHelps: '"30 min: leaving soon," "15 min: wrap up," "5 min: shoes/keys" gives attention time to disengage gradually.',
    isTaskLike: true,
    taskChoreText: 'Set 3 staged transition alarms for leaving or winding down',
    defaultFrequency: 'daily',
  },
  {
    id: 'rm-2',
    categoryId: 'routines',
    title: 'Set alarms for departure time, not appointment time.',
    whyItHelps: 'The action your brain needs is "leave the house," not "have an appointment."',
    isTaskLike: true,
    taskChoreText: 'Adjust calendar alarms to reflect departure time',
    defaultFrequency: 'as_needed',
  },
  {
    id: 'rm-3',
    categoryId: 'routines',
    title: 'Attach new habits to something that already reliably happens.',
    whyItHelps: '"After coffee → medication" uses an existing routine as the cue.',
    isTaskLike: false,
  },
  {
    id: 'rm-4',
    categoryId: 'routines',
    title: 'Do a "future-self favor" when you have unexpected momentum.',
    whyItHelps: 'Filling the water bottle, laying out clothes, or prepping coffee tonight hands tomorrow-you a ready environment.',
    isTaskLike: true,
    taskChoreText: 'Prep coffee, water, or clothes tonight for tomorrow',
    defaultFrequency: 'daily',
  },
  {
    id: 'rm-5',
    categoryId: 'routines',
    title: 'Run a short "closing shift" at the end of the day.',
    whyItHelps: 'A 10-minute reset (keys in landing zone, dishes moved, tomorrow\'s calendar checked) reframes cleanup as "closing the building."',
    isTaskLike: true,
    taskChoreText: '10-minute evening closing shift reset',
    defaultFrequency: 'daily',
  },
  {
    id: 'rm-6',
    categoryId: 'routines',
    title: 'Keep a single launch pad by the door for keys, wallet, bag, and anything leaving tomorrow.',
    whyItHelps: 'One location, minimal steps — hooks work better than drawers.',
    isTaskLike: true,
    taskChoreText: 'Set up launch pad tray or hook near the door',
    defaultFrequency: 'once',
  },
  {
    id: 'rm-7',
    categoryId: 'routines',
    title: 'Use a visual timer or cube timer to make time perceptible.',
    whyItHelps: 'A visual timer (like a shrinking colored disk or physical cube) turns abstract time into a visible physical quantity, reducing time blindness.',
    isTaskLike: false,
  },
  {
    id: 'rm-8',
    categoryId: 'routines',
    title: 'Hang a waterproof timer in the shower.',
    whyItHelps: 'The sensory environment of a shower distorts time sense; a visible timer prevents accidental 20-minute delays during morning routines.',
    isTaskLike: true,
    taskChoreText: 'Install a suction-cup waterproof timer in the shower',
    defaultFrequency: 'once',
  },
  {
    id: 'rm-9',
    categoryId: 'routines',
    title: 'Place clocks in bathroom, kitchen, at desk, and wherever transitions happen.',
    whyItHelps: 'Visible wall or desk clocks eliminate "checking the time" on your phone, removing a major distraction vector during routine transitions.',
    isTaskLike: true,
    taskChoreText: 'Put clocks in bathroom, kitchen, and workspace',
    defaultFrequency: 'once',
  },
  {
    id: 'rm-10',
    categoryId: 'routines',
    title: 'Use automatic sensor soap dispensers at sinks.',
    whyItHelps: 'Removes a tiny recurring friction point, speeds up handwashing, and keeps sink areas cleaner.',
    isTaskLike: true,
    taskChoreText: 'Set up automatic sensor soap dispensers at bathroom & kitchen sinks',
    defaultFrequency: 'once',
  },

  // Home & Chores
  {
    id: 'hc-1',
    categoryId: 'home_chores',
    title: 'Store things where you use them, not where they "belong."',
    whyItHelps: 'A toothbrush in the shower or scissors in three rooms works with your actual behavior pattern instead of fighting it.',
    isTaskLike: true,
    taskChoreText: 'Relocate items to where you actually use them',
    defaultFrequency: 'once',
  },
  {
    id: 'hc-2',
    categoryId: 'home_chores',
    title: 'Make important things visually obvious.',
    whyItHelps: 'Out of sight becomes out of mind fast. Clear bins, open shelving, and hooks turn your space into working memory.',
    isTaskLike: false,
  },
  {
    id: 'hc-3',
    categoryId: 'home_chores',
    title: 'Give the "doom pile" an official landing spot.',
    whyItHelps: 'A basket where the pile already forms contains the clutter without demanding it be solved immediately.',
    isTaskLike: true,
    taskChoreText: 'Place a designated clutter basket where doom piles form',
    defaultFrequency: 'once',
  },
  {
    id: 'hc-4',
    categoryId: 'home_chores',
    title: 'Stop folding what doesn\'t need folding.',
    whyItHelps: 'A bin system (underwear, socks, workout clothes) skips a step that has no real payoff for most items.',
    isTaskLike: true,
    taskChoreText: 'Switch socks/underwear/workout clothes to a bin system',
    defaultFrequency: 'once',
  },
  {
    id: 'hc-5',
    categoryId: 'home_chores',
    title: 'Use written checklists even for things you already know.',
    whyItHelps: 'ADHD is often a sequencing problem, not a knowledge problem — a checklist keeps the order intact even on a foggy day.',
    isTaskLike: true,
    taskChoreText: 'Create a written packing or departure checklist',
    defaultFrequency: 'weekly',
  },
  {
    id: 'hc-6',
    categoryId: 'home_chores',
    title: 'Mount hooks beside doors for keys, bags, jackets, and leashes.',
    whyItHelps: 'Hanging items on open hooks takes one second upon entering, keeping essential departure gear visible and ready.',
    isTaskLike: true,
    taskChoreText: 'Install wall hooks beside entry doors',
    defaultFrequency: 'once',
  },
  {
    id: 'hc-7',
    categoryId: 'home_chores',
    title: 'Use clear storage bins instead of opaque ones.',
    whyItHelps: 'Out of sight is out of mind. Transparent bins work as constant visual memory cues so stored items aren\'t forgotten.',
    isTaskLike: false,
  },
  {
    id: 'hc-8',
    categoryId: 'home_chores',
    title: 'Use open baskets for items that won\'t get neatly put away.',
    whyItHelps: 'Open containers eliminate lid-opening friction, capturing throw blankets, toys, or mail effortlessly.',
    isTaskLike: true,
    taskChoreText: 'Place open catch-all baskets in high-clutter areas',
    defaultFrequency: 'once',
  },
  {
    id: 'hc-9',
    categoryId: 'home_chores',
    title: 'Put small trash cans in every room where trash accumulates.',
    whyItHelps: 'Removing the walk to the kitchen means wrappers, tissues, and junk mail get tossed immediately.',
    isTaskLike: true,
    taskChoreText: 'Place small wastebaskets near desk, bedroom, and living area',
    defaultFrequency: 'once',
  },
  {
    id: 'hc-10',
    categoryId: 'home_chores',
    title: 'Place laundry hampers wherever clothes come off, and use extra baskets for clean laundry.',
    whyItHelps: 'Hampers directly where clothes hit the floor keep laundry off furniture. Extra baskets keep clean laundry organized even when unfolded.',
    isTaskLike: true,
    taskChoreText: 'Add hampers where clothes drop & get extra baskets for clean clothes',
    defaultFrequency: 'once',
  },
  {
    id: 'hc-11',
    categoryId: 'home_chores',
    title: 'Duplicate cleaning supplies per bathroom instead of one central closet.',
    whyItHelps: 'Toilet cleaner and glass wipes under every bathroom sink enable instant 30-second spot cleans whenever you notice dirt.',
    isTaskLike: true,
    taskChoreText: 'Stock dedicated cleaning supplies under every bathroom sink',
    defaultFrequency: 'once',
  },
  {
    id: 'hc-12',
    categoryId: 'home_chores',
    title: 'Keep cleaning wipes at high-mess spots.',
    whyItHelps: 'Wipes placed on kitchen counters, bathroom vanities, or desks allow immediate cleanup before spills harden into a big chore.',
    isTaskLike: true,
    taskChoreText: 'Place canisters of cleaning wipes near counters and desks',
    defaultFrequency: 'once',
  },
  {
    id: 'hc-13',
    categoryId: 'home_chores',
    title: 'Use a cordless stick vacuum or small handheld vacuum for quick messes.',
    whyItHelps: 'Removing cord unwinding and heavy lifting turns vacuuming from a dreaded chore into a 10-second impulse clean.',
    isTaskLike: false,
  },
  {
    id: 'hc-14',
    categoryId: 'home_chores',
    title: 'Use label makers, dry-erase boards, and fridge magnetic notepads as external memory.',
    whyItHelps: 'Physical visual notes offload working memory so grocery needs, reminders, and container contents are impossible to forget.',
    isTaskLike: true,
    taskChoreText: 'Hang a magnetic dry-erase board or notepad on the fridge',
    defaultFrequency: 'once',
  },
  {
    id: 'hc-15',
    categoryId: 'home_chores',
    title: 'Set catch-all trays wherever pockets get emptied.',
    whyItHelps: 'A small tray on the entry table, desk, or dresser gives lip balm, receipts, and coins a neat home.',
    isTaskLike: true,
    taskChoreText: 'Place catch-all trays on entryway table and nightstand',
    defaultFrequency: 'once',
  },
  {
    id: 'hc-16',
    categoryId: 'home_chores',
    title: 'Place a shoe rack or basket directly by the door.',
    whyItHelps: 'Shoes naturally get kicked off at the door; a rack or open basket right there stops entryway tripping hazards.',
    isTaskLike: true,
    taskChoreText: 'Set up shoe rack or open shoe basket at entry',
    defaultFrequency: 'once',
  },
  {
    id: 'hc-17',
    categoryId: 'home_chores',
    title: 'Keep a permanent donation basket for immediate drop-offs.',
    whyItHelps: 'When an item or piece of clothing no longer serves you, placing it directly into a designated donation bin keeps it from cluttering drawers.',
    isTaskLike: true,
    taskChoreText: 'Designate a permanent drop box for clothing and item donations',
    defaultFrequency: 'once',
  },
  {
    id: 'hc-18',
    categoryId: 'home_chores',
    title: 'Set up a cord organizer or charging station.',
    whyItHelps: 'Untangles wire nests and creates a clear, satisfying landing zone for devices at night.',
    isTaskLike: true,
    taskChoreText: 'Set up a cord organizer or multi-device charging station',
    defaultFrequency: 'once',
  },
  {
    id: 'hc-19',
    categoryId: 'home_chores',
    title: 'Apply transparent "Eat First" bin logic beyond food.',
    whyItHelps: 'Store medications, cosmetics, priority mail, or project supplies at eye level in clear bins so items you tend to forget stay visible.',
    isTaskLike: false,
  },

  // Productivity
  {
    id: 'prod-1',
    categoryId: 'productivity',
    title: 'Bounce between boring tasks if bouncing keeps you moving.',
    whyItHelps: 'Rotating between 2–3 predetermined tasks can maintain momentum better than forcing single-tasking, depending on the person.',
    isTaskLike: false,
  },
  {
    id: 'prod-2',
    categoryId: 'productivity',
    title: 'Add friction to impulsive behaviors.',
    whyItHelps: 'Remove saved cards from shopping sites, log out of distracting apps. The goal isn\'t willpower — it\'s buying the brain a few extra seconds to choose differently.',
    isTaskLike: true,
    taskChoreText: 'Remove saved credit cards from online shopping sites',
    defaultFrequency: 'once',
  },
  {
    id: 'prod-3',
    categoryId: 'productivity',
    title: 'Body double a task you\'re avoiding.',
    whyItHelps: 'Working alongside someone else, even just present in the room, can make starting a dreaded task easier.',
    isTaskLike: true,
    taskChoreText: 'Schedule a body doubling session for an avoided task',
    defaultFrequency: 'as_needed',
  },
  {
    id: 'prod-4',
    categoryId: 'productivity',
    title: 'Add stimulation to understimulating tasks.',
    whyItHelps: 'Music, a podcast, or a call during chores can make a boring task engaging enough to start.',
    isTaskLike: false,
  },
  {
    id: 'prod-5',
    categoryId: 'productivity',
    title: 'Use small dead-time windows productively, without planning ahead.',
    whyItHelps: 'Keep a running mental category of "things I can do while waiting."',
    isTaskLike: false,
  },
  {
    id: 'prod-6',
    categoryId: 'productivity',
    title: 'Use a brain-dump parking lot during focused work.',
    whyItHelps: 'Drop an unrelated thought into one running list instead of switching tasks — protects your current focus without losing the thought.',
    isTaskLike: false,
  },
  {
    id: 'prod-7',
    categoryId: 'productivity',
    title: 'Remove small everyday decisions where you can.',
    whyItHelps: 'A default breakfast, a saved grocery list, a few go-to dinners — every trivial decision removed leaves more capacity for ones that matter.',
    isTaskLike: true,
    taskChoreText: 'Create a standard go-to meal rotation or default list',
    defaultFrequency: 'weekly',
  },
];

const LOCAL_STORAGE_HACK_FAVORITES_KEY = 'gentle_reminder_life_hack_favorites';
const LOCAL_STORAGE_HACK_CUSTOM_KEY = 'gentle_reminder_life_hack_custom_entries';

interface LifeHackToolModuleProps {
  isNightActive?: boolean;
  onAddChore?: (text: string, frequency: ChoreFrequency, enableBeforeAfterPhoto?: boolean) => void;
  onNavigateToTool?: (toolId: string) => void;
}

export default function LifeHackToolModule({
  isNightActive = false,
  onAddChore,
  onNavigateToTool,
}: LifeHackToolModuleProps) {
  // Navigation & Filter state
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Favorites state
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_HACK_FAVORITES_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Custom User Hacks
  const [customHacks, setCustomHacks] = useState<LifeHackItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_HACK_CUSTOM_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Expandable "Why this helps" collapsed/expanded state (defaults to collapsed/expandable as per prompt)
  const [expandedHackIds, setExpandedHackIds] = useState<Set<string>>(new Set());

  // Add Custom Hack Modal/Inline Form state
  const [isAddingCustom, setIsAddingCustom] = useState<boolean>(false);
  const [customTitle, setCustomTitle] = useState<string>('');
  const [customWhy, setCustomWhy] = useState<string>('');
  const [customCategory, setCustomCategory] = useState<string>('touch_it_once');
  const [customIsTaskLike, setCustomIsTaskLike] = useState<boolean>(false);
  const [customDefaultFreq, setCustomDefaultFreq] = useState<ChoreFrequency>('daily');

  // Worth Doing Modal State for adding hack to Worth Doing
  const [worthDoingModalItem, setWorthDoingModalItem] = useState<{
    title: string;
    defaultFreq: ChoreFrequency;
  } | null>(null);
  const [worthDoingSelectedFreq, setWorthDoingSelectedFreq] = useState<ChoreFrequency>('daily');

  // Notification Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  // Sync favorites to localStorage
  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem(LOCAL_STORAGE_HACK_FAVORITES_KEY, JSON.stringify(next));
      } catch (err) {
        console.error('Failed to save life hack favorites:', err);
      }
      return next;
    });
    showToast(favoriteIds.includes(id) ? 'Removed from favorites' : 'Saved to favorites!');
  };

  const toggleExpand = (id: string) => {
    setExpandedHackIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Add custom hack
  const handleAddCustomHack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;

    const newHack: LifeHackItem = {
      id: 'custom_hack_' + Date.now(),
      categoryId: selectedCategory || customCategory,
      title: customTitle.trim(),
      whyItHelps: customWhy.trim() || 'Custom life hack note.',
      isTaskLike: customIsTaskLike,
      taskChoreText: customIsTaskLike ? customTitle.trim() : undefined,
      defaultFrequency: customDefaultFreq,
      isCustom: true,
    };

    const updated = [newHack, ...customHacks];
    setCustomHacks(updated);
    try {
      localStorage.setItem(LOCAL_STORAGE_HACK_CUSTOM_KEY, JSON.stringify(updated));
    } catch (err) {
      console.error('Failed to save custom life hack:', err);
    }

    setCustomTitle('');
    setCustomWhy('');
    setCustomIsTaskLike(false);
    setIsAddingCustom(false);
    showToast('Your custom life hack has been added!');
  };

  // Delete custom hack
  const handleDeleteCustomHack = (id: string) => {
    const updated = customHacks.filter((h) => h.id !== id);
    setCustomHacks(updated);
    try {
      localStorage.setItem(LOCAL_STORAGE_HACK_CUSTOM_KEY, JSON.stringify(updated));
    } catch (err) {
      console.error('Failed to delete custom hack:', err);
    }
    showToast('Custom life hack removed');
  };

  // Add chore to Worth Doing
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
        sourceTag: 'Life Hack',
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

  // Combine pre-written + custom hacks
  const allHacks = [...PREWRITTEN_LIFE_HACKS, ...customHacks];

  // Filtered Hacks list
  const activeCategoryDef = LIFE_HACK_CATEGORIES.find((c) => c.id === selectedCategory);

  const displayedHacks = allHacks.filter((hack) => {
    // Favorites filter
    if (showFavoritesOnly && !favoriteIds.includes(hack.id)) {
      return false;
    }

    // Category filter (if not in favorites view)
    if (!showFavoritesOnly && selectedCategory && hack.categoryId !== selectedCategory) {
      return false;
    }

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = hack.title.toLowerCase().includes(q);
      const matchWhy = hack.whyItHelps.toLowerCase().includes(q);
      const catDef = LIFE_HACK_CATEGORIES.find((c) => c.id === hack.categoryId);
      const matchCategory = catDef ? catDef.name.toLowerCase().includes(q) : false;
      return matchTitle || matchWhy || matchCategory;
    }

    return true;
  });

  return (
    <div className="space-y-6" id="life-hack-tool-module">
      {/* Toast Banner */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={`p-3 px-4 rounded-2xl text-xs font-bold border shadow-xs flex items-center gap-2 ${
              isNightActive
                ? 'bg-[#1e2a20] border-[#2d4233] text-[#8ba88f]'
                : 'bg-[#eef5f0] border-[#d2e5d5] text-[#4f7a53]'
            }`}
          >
            <Check size={14} />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Banner */}
      <div
        className={`p-5 rounded-3xl border transition-all space-y-2 ${
          isNightActive
            ? 'bg-[#18100e] border-[#2d1e1b] text-[#f4e2c6]'
            : 'bg-white border-[#f1ede4] text-[#2c3e2b] shadow-3xs'
        }`}
      >
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                isNightActive ? 'bg-[#292317] text-[#e0b253]' : 'bg-[#fcf7e8] text-[#b88523]'
              }`}
            >
              <Lightbulb size={20} />
            </div>
            <div>
              <h3 className="font-extrabold text-base">Life Hack Tool</h3>
              <p className={`text-xs font-medium ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                Friction-reducing strategies, permission shortcuts, and executive function workarounds.
              </p>
            </div>
          </div>

          {/* Favorites Filter Toggle */}
          <button
            type="button"
            onClick={() => {
              setShowFavoritesOnly((prev) => !prev);
              setSelectedCategory(null);
            }}
            className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer border ${
              showFavoritesOnly
                ? 'bg-red-500 text-white border-red-500 shadow-3xs'
                : favoriteIds.length > 0
                ? isNightActive
                  ? 'bg-[#281c19] text-[#f0a382] border-[#3a2825] hover:border-red-400'
                  : 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100'
                : isNightActive
                ? 'bg-[#120a08] text-[#a89284] border-[#2d1e1b]'
                : 'bg-[#fbfaf5] text-[#7e8c7d] border-[#edeae1]'
            }`}
          >
            <Heart size={14} className={showFavoritesOnly || favoriteIds.length > 0 ? 'fill-current' : ''} />
            <span>Saved Hacks ({favoriteIds.length})</span>
          </button>
        </div>

        <p className={`text-[11px] leading-relaxed italic pt-1 ${isNightActive ? 'text-[#8a766a]' : 'text-[#8a9889]'}`}>
          Plain, non-judgmental options — not obligations. Use what fits your day, and leave the rest without guilt.
        </p>
      </div>

      {/* Controls Bar: Search & Category Navigation */}
      <div
        className={`p-4 rounded-2xl border space-y-3 ${
          isNightActive ? 'bg-[#18100e] border-[#2d1e1b]' : 'bg-[#fbfaf5] border-[#edeae1]'
        }`}
      >
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          {/* Back button if inside a category */}
          {(selectedCategory || showFavoritesOnly) && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory(null);
                setShowFavoritesOnly(false);
              }}
              className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border shrink-0 ${
                isNightActive
                  ? 'bg-[#231715] text-[#f4e2c6] border-[#3a2825] hover:bg-[#2e1f1c]'
                  : 'bg-white text-[#2c3e2b] border-[#edeae1] hover:bg-[#f5f2e9]'
              }`}
            >
              <ArrowLeft size={14} />
              <span>All Categories</span>
            </button>
          )}

          {/* Search Bar */}
          <div className="relative flex-1">
            <Search
              size={14}
              className={`absolute left-3 top-1/2 -translate-y-1/2 ${
                isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
              }`}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search hacks, strategies, why it helps..."
              className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs focus:outline-none focus:ring-1 focus:ring-[#b88523] ${
                isNightActive
                  ? 'bg-[#120a08] border-[#3a2825] text-[#f4e2c6] placeholder-[#8a766a]'
                  : 'bg-white border-[#edeae1] text-[#2c3e2b] placeholder-[#a0aca0]'
              }`}
            />
          </div>
        </div>
      </div>

      {/* MAIN SCREEN: 6 Category Tiles (when no specific category or favorites selected) */}
      {!selectedCategory && !showFavoritesOnly && !searchQuery.trim() && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {LIFE_HACK_CATEGORIES.map((cat) => {
            const IconComp = cat.icon;
            const categoryHacks = allHacks.filter((h) => h.categoryId === cat.id);
            const favCount = categoryHacks.filter((h) => favoriteIds.includes(h.id)).length;

            return (
              <motion.div
                key={cat.id}
                whileHover={{ y: -2 }}
                onClick={() => setSelectedCategory(cat.id)}
                className={`p-5 rounded-3xl border transition-all cursor-pointer flex flex-col justify-between gap-4 group ${
                  isNightActive
                    ? `${cat.bgNight} ${cat.borderNight} hover:border-opacity-80`
                    : `${cat.bgLight} ${cat.borderLight} hover:border-opacity-80 shadow-3xs`
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
                          isNightActive ? cat.accentBgNight : cat.accentBgLight
                        } ${isNightActive ? cat.textNight : cat.textLight}`}
                      >
                        <IconComp size={18} />
                      </div>
                      <h4
                        className={`font-extrabold text-sm sm:text-base group-hover:underline ${
                          isNightActive ? cat.textNight : cat.textLight
                        }`}
                      >
                        {cat.name}
                      </h4>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {favCount > 0 && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 ${
                            isNightActive ? 'bg-red-950/60 text-red-300' : 'bg-red-100 text-red-600'
                          }`}
                        >
                          <Heart size={10} className="fill-current" /> {favCount}
                        </span>
                      )}
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                          isNightActive
                            ? 'bg-[#120a08] border-[#3a2825] text-[#a89284]'
                            : 'bg-white border-[#edeae1] text-[#7e8c7d]'
                        }`}
                      >
                        {categoryHacks.length} hacks
                      </span>
                    </div>
                  </div>

                  <p
                    className={`text-xs leading-relaxed font-medium ${
                      isNightActive ? 'text-[#c2b2a3]' : 'text-[#5a6a59]'
                    }`}
                  >
                    {cat.description}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs font-bold pt-1 border-t border-dashed border-current/10">
                  <span className={`text-[11px] ${isNightActive ? cat.textNight : cat.textLight}`}>
                    Browse category
                  </span>
                  <ChevronRight
                    size={16}
                    className={`transition-transform group-hover:translate-x-1 ${
                      isNightActive ? cat.textNight : cat.textLight
                    }`}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* CATEGORY HEADER BANNER (if category selected) */}
      {selectedCategory && activeCategoryDef && (
        <div
          className={`p-4 sm:p-5 rounded-3xl border flex items-center justify-between gap-3 ${
            isNightActive
              ? `${activeCategoryDef.bgNight} ${activeCategoryDef.borderNight}`
              : `${activeCategoryDef.bgLight} ${activeCategoryDef.borderLight}`
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                isNightActive ? activeCategoryDef.accentBgNight : activeCategoryDef.accentBgLight
              } ${isNightActive ? activeCategoryDef.textNight : activeCategoryDef.textLight}`}
            >
              {React.createElement(activeCategoryDef.icon, { size: 20 })}
            </div>
            <div>
              <h4 className={`font-extrabold text-base ${isNightActive ? activeCategoryDef.textNight : activeCategoryDef.textLight}`}>
                {activeCategoryDef.name}
              </h4>
              <p className={`text-xs font-medium ${isNightActive ? 'text-[#c2b2a3]' : 'text-[#5a6a59]'}`}>
                {activeCategoryDef.description}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* FAVORITES BANNER (if favorites mode active) */}
      {showFavoritesOnly && (
        <div
          className={`p-4 sm:p-5 rounded-3xl border flex items-center justify-between gap-3 ${
            isNightActive ? 'bg-[#281c19] border-[#3a2825]' : 'bg-red-50 border-red-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-500 text-white flex items-center justify-center shrink-0">
              <Heart size={20} className="fill-current" />
            </div>
            <div>
              <h4 className={`font-extrabold text-base ${isNightActive ? 'text-[#f4e2c6]' : 'text-red-900'}`}>
                Your Favorited Life Hacks
              </h4>
              <p className={`text-xs font-medium ${isNightActive ? 'text-[#a89284]' : 'text-red-700'}`}>
                {favoriteIds.length > 0
                  ? `Showing ${displayedHacks.length} saved strategy shortcut${displayedHacks.length === 1 ? '' : 's'}.`
                  : 'No hacks favorited yet. Tap the heart on any hack to save it here.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* HACKS LIST */}
      {(selectedCategory || showFavoritesOnly || searchQuery.trim()) && (
        <div className="space-y-3">
          {displayedHacks.length === 0 ? (
            <div
              className={`p-8 rounded-3xl border text-center space-y-3 ${
                isNightActive ? 'bg-[#18100e] border-[#2d1e1b]' : 'bg-white border-[#f1ede4] shadow-3xs'
              }`}
            >
              <div
                className={`w-12 h-12 rounded-2xl mx-auto flex items-center justify-center ${
                  isNightActive ? 'bg-[#292317] text-[#e0b253]' : 'bg-[#fcf7e8] text-[#b88523]'
                }`}
              >
                <Lightbulb size={24} />
              </div>
              <div className="space-y-1 max-w-sm mx-auto">
                <h4 className={`font-bold text-sm ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                  {showFavoritesOnly ? 'No Saved Hacks Yet' : 'No Hacks Match Your View'}
                </h4>
                <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                  {showFavoritesOnly
                    ? 'Tap the heart icon on any life hack to quickly bookmark it for instant access.'
                    : 'Try clearing your search query or choosing a different category.'}
                </p>
              </div>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="px-3.5 py-1.5 bg-[#b88523] text-white text-xs font-bold rounded-xl cursor-pointer hover:bg-[#a0721c]"
                >
                  Clear Search
                </button>
              )}
            </div>
          ) : (
            displayedHacks.map((hack) => {
              const catDef = LIFE_HACK_CATEGORIES.find((c) => c.id === hack.categoryId);
              const isFav = favoriteIds.includes(hack.id);
              const isExpanded = expandedHackIds.has(hack.id);

              return (
                <motion.div
                  key={hack.id}
                  initial={{ opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-4 sm:p-5 rounded-2xl border transition-all space-y-3 ${
                    isNightActive
                      ? 'bg-[#1e1412] border-[#3a2825] text-[#f4e2c6]'
                      : 'bg-white border-[#edeae1] text-[#2c3e2b] shadow-2xs'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 flex-1">
                      {/* Category Tag (especially helpful in search/favorites view) */}
                      {catDef && (
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-md text-[10px] font-extrabold flex items-center gap-1 ${
                              isNightActive
                                ? `${catDef.bgNight} ${catDef.textNight} border ${catDef.borderNight}`
                                : `${catDef.bgLight} ${catDef.textLight} border ${catDef.borderLight}`
                            }`}
                          >
                            {React.createElement(catDef.icon, { size: 10 })}
                            {catDef.name}
                          </span>
                          {hack.isCustom && (
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                                isNightActive
                                  ? 'bg-[#2a2015] text-[#e0b253] border-[#423824]'
                                  : 'bg-[#fffdf2] text-[#b88523] border-[#f2e6c2]'
                              }`}
                            >
                              Custom
                            </span>
                          )}
                        </div>
                      )}

                      {/* Hack Title */}
                      <h5 className="font-extrabold text-xs sm:text-sm pt-0.5 leading-snug">{hack.title}</h5>
                    </div>

                    {/* Action Icons: Heart & Delete (for custom) */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleFavorite(hack.id)}
                        className={`p-2 rounded-xl transition-all cursor-pointer ${
                          isFav
                            ? 'text-red-500 bg-red-50 dark:bg-red-950/40'
                            : isNightActive
                            ? 'text-[#a89284] hover:text-red-400 hover:bg-white/5'
                            : 'text-[#a89284] hover:text-red-500 hover:bg-red-50'
                        }`}
                        title={isFav ? 'Remove from favorites' : 'Save to favorites'}
                      >
                        <Heart size={16} className={isFav ? 'fill-current' : ''} />
                      </button>

                      {hack.isCustom && (
                        <button
                          type="button"
                          onClick={() => handleDeleteCustomHack(hack.id)}
                          className={`p-2 rounded-xl transition-colors cursor-pointer ${
                            isNightActive
                              ? 'text-[#a89284] hover:text-red-400 hover:bg-white/5'
                              : 'text-[#a89284] hover:text-red-500 hover:bg-red-50'
                          }`}
                          title="Delete custom hack"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Why This Helps Blurb (Expandable / Collapsible) */}
                  <div
                    className={`p-3 rounded-xl text-xs leading-relaxed space-y-1 border ${
                      isNightActive ? 'bg-[#140c0a] border-[#2d1e1b]' : 'bg-[#fbfaf5] border-[#f1ede4]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleExpand(hack.id)}
                      className="w-full flex items-center justify-between text-[11px] font-extrabold cursor-pointer group"
                    >
                      <span className={`flex items-center gap-1.5 ${isNightActive ? 'text-[#e0b253]' : 'text-[#b88523]'}`}>
                        <Lightbulb size={12} /> Why this helps:
                      </span>
                      <span
                        className={`text-[10px] font-bold flex items-center gap-1 group-hover:underline ${
                          isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'
                        }`}
                      >
                        {isExpanded ? 'Hide detail' : 'Read note'}
                        {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                      </span>
                    </button>

                    {/* Always visible brief snippet or expanded full note */}
                    <p
                      className={`font-medium transition-all ${
                        isExpanded ? 'block pt-1 opacity-100' : 'line-clamp-2 opacity-90'
                      } ${isNightActive ? 'text-[#c2b2a3]' : 'text-[#4a5a49]'}`}
                    >
                      {hack.whyItHelps}
                    </p>
                  </div>

                  {/* Task-like Hack: "Add to Worth Doing" Button */}
                  {hack.isTaskLike && (
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span
                        className={`text-[10px] font-medium italic ${
                          isNightActive ? 'text-[#8a766a]' : 'text-[#8a9889]'
                        }`}
                      >
                        Task-like hack • Add to Worth Doing list
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          setWorthDoingModalItem({
                            title: hack.taskChoreText || hack.title,
                            defaultFreq: hack.defaultFrequency || 'daily',
                          })
                        }
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                          isNightActive
                            ? 'bg-[#1e2a20] text-[#8ba88f] border border-[#2d4233] hover:bg-[#253d2d]'
                            : 'bg-[#eef5f0] text-[#4f7a53] border border-[#d2e5d5] hover:bg-[#d8e8dc]'
                        }`}
                      >
                        <PlusCircle size={13} />
                        <span>Add to Worth Doing</span>
                      </button>
                    </div>
                  )}
                </motion.div>
              );
            })
          )}
        </div>
      )}

      {/* "ADD YOUR OWN HACK" Section (at bottom of category or search view) */}
      <div
        className={`p-5 rounded-3xl border space-y-4 ${
          isNightActive ? 'bg-[#18100e] border-[#2d1e1b]' : 'bg-[#fbfaf5] border-[#edeae1]'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                isNightActive ? 'bg-[#292317] text-[#e0b253]' : 'bg-[#fcf7e8] text-[#b88523]'
              }`}
            >
              <Plus size={16} />
            </div>
            <div>
              <h4 className={`font-extrabold text-sm ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                Add Your Own Life Hack
              </h4>
              <p className={`text-xs ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                Save your personal workarounds and strategies for quick reference.
              </p>
            </div>
          </div>

          {!isAddingCustom && (
            <button
              type="button"
              onClick={() => setIsAddingCustom(true)}
              className="px-3.5 py-1.5 bg-[#b88523] text-white text-xs font-extrabold rounded-xl cursor-pointer hover:bg-[#a0721c] transition-all flex items-center gap-1 shadow-3xs"
            >
              <Plus size={14} />
              <span>Add Custom Hack</span>
            </button>
          )}
        </div>

        {isAddingCustom && (
          <form onSubmit={handleAddCustomHack} className="space-y-3 pt-2">
            {/* Title */}
            <div>
              <label className={`block text-xs font-bold mb-1 ${isNightActive ? 'text-[#c2b2a3]' : 'text-[#4a5a49]'}`}>
                Hack Title or Summary *
              </label>
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="e.g., Hang keys on magnet right inside the door"
                required
                className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:ring-1 focus:ring-[#b88523] ${
                  isNightActive
                    ? 'bg-[#120a08] border-[#3a2825] text-[#f4e2c6] placeholder-[#8a766a]'
                    : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                }`}
              />
            </div>

            {/* Why This Helps */}
            <div>
              <label className={`block text-xs font-bold mb-1 ${isNightActive ? 'text-[#c2b2a3]' : 'text-[#4a5a49]'}`}>
                Why This Helps (Optional note)
              </label>
              <textarea
                value={customWhy}
                onChange={(e) => setCustomWhy(e.target.value)}
                placeholder="e.g., Eliminates morning key hunts by putting the target directly in my line of sight."
                rows={2}
                className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:ring-1 focus:ring-[#b88523] ${
                  isNightActive
                    ? 'bg-[#120a08] border-[#3a2825] text-[#f4e2c6] placeholder-[#8a766a]'
                    : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                }`}
              />
            </div>

            {/* Category Select */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={`block text-xs font-bold mb-1 ${isNightActive ? 'text-[#c2b2a3]' : 'text-[#4a5a49]'}`}>
                  Category
                </label>
                <select
                  value={selectedCategory || customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none focus:ring-1 focus:ring-[#b88523] ${
                    isNightActive ? 'bg-[#120a08] border-[#3a2825] text-[#f4e2c6]' : 'bg-white border-[#edeae1] text-[#2c3e2b]'
                  }`}
                >
                  {LIFE_HACK_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Task-like Checkbox & Frequency */}
              <div>
                <label className={`block text-xs font-bold mb-1 ${isNightActive ? 'text-[#c2b2a3]' : 'text-[#4a5a49]'}`}>
                  Is this an actionable task/chore?
                </label>
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="customIsTaskLike"
                    checked={customIsTaskLike}
                    onChange={(e) => setCustomIsTaskLike(e.target.checked)}
                    className="w-4 h-4 rounded text-[#b88523] focus:ring-[#b88523] cursor-pointer"
                  />
                  <label htmlFor="customIsTaskLike" className={`text-xs cursor-pointer ${isNightActive ? 'text-[#f4e2c6]' : 'text-[#2c3e2b]'}`}>
                    Show "Add to Worth Doing" button
                  </label>
                </div>
              </div>
            </div>

            {/* Form buttons */}
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAddingCustom(false)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer border ${
                  isNightActive
                    ? 'bg-[#231715] text-[#a89284] border-[#3a2825]'
                    : 'bg-white text-[#7e8c7d] border-[#edeae1]'
                }`}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-[#b88523] text-white text-xs font-extrabold rounded-xl cursor-pointer hover:bg-[#a0721c]"
              >
                Save Custom Hack
              </button>
            </div>
          </form>
        )}
      </div>

      {/* WORTH DOING MODAL */}
      <AnimatePresence>
        {worthDoingModalItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`w-full max-w-md p-6 rounded-3xl border shadow-xl space-y-4 ${
                isNightActive ? 'bg-[#18100e] border-[#2d1e1b] text-[#f4e2c6]' : 'bg-white border-[#f1ede4] text-[#2c3e2b]'
              }`}
            >
              <div className="flex items-center justify-between border-b border-dashed border-current/10 pb-3">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                      isNightActive ? 'bg-[#1e2a20] text-[#8ba88f]' : 'bg-[#eef5f0] text-[#4f7a53]'
                    }`}
                  >
                    <PlusCircle size={18} />
                  </div>
                  <h4 className="font-extrabold text-sm">Add to Worth Doing</h4>
                </div>
                <button
                  type="button"
                  onClick={() => setWorthDoingModalItem(null)}
                  className={`text-xs font-bold p-1 rounded-lg ${
                    isNightActive ? 'text-[#a89284] hover:bg-white/5' : 'text-[#7e8c7d] hover:bg-gray-100'
                  }`}
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3">
                <p className={`text-xs font-medium ${isNightActive ? 'text-[#c2b2a3]' : 'text-[#5a6a59]'}`}>
                  Choose how often you would like this hack to appear in your Worth Doing routine list:
                </p>

                <div className={`p-3 rounded-xl border text-xs font-bold ${
                  isNightActive ? 'bg-[#120a08] border-[#3a2825]' : 'bg-[#fbfaf5] border-[#edeae1]'
                }`}>
                  "{worthDoingModalItem.title}"
                </div>

                <div className="space-y-1">
                  <label className={`block text-xs font-bold ${isNightActive ? 'text-[#c2b2a3]' : 'text-[#4a5a49]'}`}>
                    Repeat Frequency
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'daily', label: 'Daily Routine' },
                      { id: 'weekly', label: 'Weekly Routine' },
                      { id: 'monthly', label: 'Monthly Routine' },
                      { id: 'as_needed', label: 'As Needed / Once' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setWorthDoingSelectedFreq(f.id as ChoreFrequency)}
                        className={`p-2.5 rounded-xl text-xs font-bold border transition-all text-left cursor-pointer ${
                          worthDoingSelectedFreq === f.id
                            ? 'bg-[#4f7a53] text-white border-[#4f7a53] shadow-3xs'
                            : isNightActive
                            ? 'bg-[#231715] text-[#a89284] border-[#3a2825] hover:text-[#f4e2c6]'
                            : 'bg-white text-[#7e8c7d] border-[#edeae1] hover:text-[#2c3e2b]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-dashed border-current/10">
                <button
                  type="button"
                  onClick={() => setWorthDoingModalItem(null)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer border ${
                    isNightActive ? 'bg-[#231715] text-[#a89284] border-[#3a2825]' : 'bg-white text-[#7e8c7d] border-[#edeae1]'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleAddChoreToWorthDoing(worthDoingModalItem.title, worthDoingSelectedFreq)
                  }
                  className="px-4 py-1.5 bg-[#4f7a53] text-white text-xs font-extrabold rounded-xl cursor-pointer hover:bg-[#3f6243]"
                >
                  Save to Worth Doing
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
