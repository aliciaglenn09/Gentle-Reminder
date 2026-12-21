import { ChoreFrequency, HouseholdCircumstances, HouseholdReferenceInfo, LifeEvent, RoutineId } from '../types';

export interface CategorizedSuggestion {
  text: string;
  category: 'Kitchen' | 'Bathroom' | 'Bedroom' | 'Living Areas' | 'Exterior';
  isStarter?: boolean;
}

export const BASE_CATEGORIZED_SUGGESTIONS: Record<ChoreFrequency, CategorizedSuggestion[]> = {
  daily: [
    { text: 'Wash dishes/load dishwasher', category: 'Kitchen', isStarter: true },
    { text: 'Wipe counters', category: 'Kitchen', isStarter: true },
    { text: 'Wipe bathroom sink after use', category: 'Bathroom', isStarter: true },
    { text: 'Make bed', category: 'Bedroom', isStarter: true },
    { text: 'Quick tidy of common areas', category: 'Living Areas', isStarter: true },
  ],
  weekly: [
    { text: 'Vacuum/sweep floors', category: 'Living Areas', isStarter: true },
    { text: 'Mop hard floors', category: 'Living Areas', isStarter: true },
    { text: 'Clean bathroom (toilet, sink, shower)', category: 'Bathroom', isStarter: true },
    { text: 'Change bed sheets', category: 'Bedroom', isStarter: true },
    { text: 'Dust surfaces', category: 'Living Areas', isStarter: true },
    { text: 'Take out trash & recycling', category: 'Kitchen', isStarter: true },
    { text: 'Wipe kitchen appliance exteriors', category: 'Kitchen', isStarter: false },
    { text: 'Water indoor plants', category: 'Living Areas', isStarter: false },
    { text: 'Wipe light switches/door handles', category: 'Living Areas', isStarter: false },
  ],
  monthly: [
    { text: 'Deep clean fridge', category: 'Kitchen', isStarter: true },
    { text: 'Clean oven interior', category: 'Kitchen', isStarter: true },
    { text: 'Change HVAC filter', category: 'Living Areas', isStarter: true },
    { text: 'Dust ceiling fans/vents', category: 'Living Areas', isStarter: true },
    { text: 'Wipe baseboards', category: 'Living Areas', isStarter: true },
    { text: 'Clean shower liner', category: 'Bathroom', isStarter: true },
    { text: 'Clean garbage disposal', category: 'Kitchen', isStarter: false },
    { text: 'Descale coffee maker', category: 'Kitchen', isStarter: false },
    { text: 'Test smoke detectors', category: 'Living Areas', isStarter: false },
    { text: 'Organize one drawer/closet', category: 'Bedroom', isStarter: false },
  ],
  quarterly: [
    { text: 'Deep clean carpets/rugs', category: 'Living Areas', isStarter: true },
    { text: 'Wash interior windows', category: 'Living Areas', isStarter: true },
    { text: 'Rotate mattress', category: 'Bedroom', isStarter: true },
    { text: 'Clean dryer vent', category: 'Kitchen', isStarter: true },
    { text: 'Check grout/caulk', category: 'Bathroom', isStarter: true },
    { text: 'Declutter one area', category: 'Living Areas', isStarter: true },
    { text: 'Clean light fixtures', category: 'Living Areas', isStarter: false },
    { text: 'Wash pillows', category: 'Bedroom', isStarter: false },
  ],
  'bi-annual': [
    { text: 'Replace smoke detector batteries', category: 'Living Areas', isStarter: true },
    { text: 'Deep clean windows (in & out)', category: 'Exterior', isStarter: true },
    { text: 'Service HVAC', category: 'Living Areas', isStarter: true },
    { text: 'Wash curtains', category: 'Living Areas', isStarter: true },
    { text: 'Rotate seasonal wardrobe', category: 'Bedroom', isStarter: true },
    { text: 'Restock first aid kit', category: 'Bathroom', isStarter: true },
  ],
  annual: [
    { text: 'Clean gutters', category: 'Exterior', isStarter: true },
    { text: 'Power wash exterior', category: 'Exterior', isStarter: true },
    { text: 'Service water heater', category: 'Exterior', isStarter: true },
    { text: 'Inspect fire extinguishers', category: 'Living Areas', isStarter: true },
    { text: 'Inspect roof', category: 'Exterior', isStarter: true },
    { text: 'Whole-house declutter pass', category: 'Living Areas', isStarter: true },
  ],
  as_needed: [],
  once: [],
};

export const DEFAULT_FREQUENCY_SUGGESTIONS: Record<ChoreFrequency, string[]> = {
  daily: BASE_CATEGORIZED_SUGGESTIONS.daily.map(s => s.text),
  weekly: BASE_CATEGORIZED_SUGGESTIONS.weekly.map(s => s.text),
  monthly: BASE_CATEGORIZED_SUGGESTIONS.monthly.map(s => s.text),
  quarterly: BASE_CATEGORIZED_SUGGESTIONS.quarterly.map(s => s.text),
  'bi-annual': BASE_CATEGORIZED_SUGGESTIONS['bi-annual'].map(s => s.text),
  annual: BASE_CATEGORIZED_SUGGESTIONS.annual.map(s => s.text),
  as_needed: [],
  once: [],
};

export interface AutoPullRoutineSuggestion {
  id: string;
  text: string;
  badge: string;
  targetRoutineId: string; // e.g. "morning", "bedtime", "mealtime"
  sourceType: 'medication' | 'supplement' | 'pet';
}

export function getRoutineAutoPullSuggestions(
  routineId: string,
  refInfo?: HouseholdReferenceInfo,
  circumstances?: HouseholdCircumstances
): AutoPullRoutineSuggestion[] {
  const results: AutoPullRoutineSuggestion[] = [];
  const rId = routineId.toLowerCase();

  // 1. Health & Medical Auto-Pull (Medications & Supplements)
  if (refInfo) {
    const isMorning = rId.includes('morning') || rId === 'morning';
    const isBedtime = rId.includes('bed') || rId === 'bedtime' || rId.includes('evening') || rId.includes('night');
    const isAfternoon = rId.includes('afternoon') || rId.includes('meal') || rId.includes('lunch');

    refInfo.medications?.forEach((med) => {
      const timing = med.timing;
      let matches = false;
      if (timing === 'morning' && isMorning) matches = true;
      if ((timing === 'evening' || timing === 'bedtime') && isBedtime) matches = true;
      if (timing === 'afternoon' && isAfternoon) matches = true;
      if (timing === 'specific_times' || timing === 'as_needed') {
        if (isMorning) matches = true;
      }

      if (matches) {
        results.push({
          id: `autopull-med-${med.id}-${routineId}`,
          text: `Take ${med.name}${med.dosage ? ` (${med.dosage})` : ''}`,
          badge: 'Medication Ref',
          targetRoutineId: routineId,
          sourceType: 'medication'
        });
      }
    });

    refInfo.supplements?.forEach((supp) => {
      const timing = supp.timing;
      let matches = false;
      if (timing === 'morning' && isMorning) matches = true;
      if ((timing === 'evening' || timing === 'bedtime') && isBedtime) matches = true;
      if (timing === 'afternoon' && isAfternoon) matches = true;
      if (timing === 'specific_times' || timing === 'as_needed') {
        if (isMorning) matches = true;
      }

      if (matches) {
        results.push({
          id: `autopull-supp-${supp.id}-${routineId}`,
          text: `Take ${supp.name}${supp.dosage ? ` (${supp.dosage})` : ''}`,
          badge: 'Supplement Ref',
          targetRoutineId: routineId,
          sourceType: 'supplement'
        });
      }
    });
  }

  // 2. Pet Care Auto-Pull
  if (circumstances?.pets?.hasPets) {
    const isMorning = rId.includes('morning') || rId === 'morning';
    const isBedtime = rId.includes('bed') || rId === 'bedtime' || rId.includes('evening') || rId.includes('night');

    if (isMorning) {
      results.push({
        id: `autopull-pet-morning-${routineId}`,
        text: 'Feed pet(s) & refresh water bowl',
        badge: 'Pet Care Ref',
        targetRoutineId: routineId,
        sourceType: 'pet'
      });
    }
    if (isBedtime) {
      results.push({
        id: `autopull-pet-evening-${routineId}`,
        text: 'Evening pet feeding & check water',
        badge: 'Pet Care Ref',
        targetRoutineId: routineId,
        sourceType: 'pet'
      });
    }
  }

  return results;
}

export function isSchoolActive(circumstances?: HouseholdCircumstances, targetDateStr?: string): boolean {
  if (!circumstances?.school?.inSchool) return false;
  const semesters = circumstances.school.semesters;
  if (!semesters || semesters.length === 0) return true; // Default to active if marked in school without specific semester dates
  
  const todayStr = targetDateStr || new Date().toISOString().split('T')[0];
  
  return semesters.some((sem) => {
    if (!sem.startDate || !sem.endDate) return false;
    return todayStr >= sem.startDate && todayStr <= sem.endDate;
  });
}

export interface SemesterProgressInfo {
  isActive: boolean;
  semesterName: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  daysElapsed: number;
  daysRemaining: number;
  percentComplete: number;
  totalWeeks: number;
  currentWeek: number;
  weeksRemaining: number;
}

export function getSemesterProgressInfo(
  circumstances?: HouseholdCircumstances,
  targetDateStr?: string
): SemesterProgressInfo | null {
  if (!circumstances?.school?.inSchool) return null;
  const semesters = circumstances.school.semesters;
  if (!semesters || semesters.length === 0) return null;

  const todayStr = targetDateStr || new Date().toISOString().split('T')[0];
  const todayDate = new Date(todayStr + 'T00:00:00');

  // Find active semester first, or closest semester
  let targetSem = semesters.find(
    (s) => s.startDate && s.endDate && todayStr >= s.startDate && todayStr <= s.endDate
  );
  if (!targetSem) {
    targetSem = semesters[0];
  }

  if (!targetSem || !targetSem.startDate || !targetSem.endDate) return null;

  const start = new Date(targetSem.startDate + 'T00:00:00');
  const end = new Date(targetSem.endDate + 'T00:00:00');

  const totalTimeMs = end.getTime() - start.getTime();
  const totalDays = Math.max(1, Math.ceil(totalTimeMs / (1000 * 60 * 60 * 24)));

  const elapsedTimeMs = todayDate.getTime() - start.getTime();
  const daysElapsed = Math.max(0, Math.min(totalDays, Math.floor(elapsedTimeMs / (1000 * 60 * 60 * 24))));
  const daysRemaining = Math.max(0, totalDays - daysElapsed);

  const percentComplete = Math.max(0, Math.min(100, Math.round((daysElapsed / totalDays) * 100)));

  const totalWeeks = Math.max(1, Math.ceil(totalDays / 7));
  const currentWeek = Math.min(totalWeeks, Math.max(1, Math.ceil((daysElapsed + 1) / 7)));
  const weeksRemaining = Math.max(0, totalWeeks - currentWeek);

  const isActive = todayStr >= targetSem.startDate && todayStr <= targetSem.endDate;

  return {
    isActive,
    semesterName: targetSem.name || 'Semester',
    startDate: targetSem.startDate,
    endDate: targetSem.endDate,
    totalDays,
    daysElapsed,
    daysRemaining,
    percentComplete,
    totalWeeks,
    currentWeek,
    weeksRemaining,
  };
}

export function isMidSemesterCheckInDue(circumstances?: HouseholdCircumstances): boolean {
  if (!circumstances?.school?.inSchool) return false;
  if (!isSchoolActive(circumstances)) return false;

  const lastCheckIn = circumstances.school.lastMidSemesterCheckInDate;
  if (!lastCheckIn) return true;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const lastDate = new Date(lastCheckIn + 'T00:00:00');
  const diffDays = Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
  return diffDays >= 7; // Prompt once every 7 days
}

export function getHouseholdDynamicSuggestions(
  frequency: ChoreFrequency,
  circumstances?: HouseholdCircumstances,
  lifeEvents: LifeEvent[] = []
): string[] {

  const suggestionsSet = new Set<string>(DEFAULT_FREQUENCY_SUGGESTIONS[frequency] || []);

  // 1. If user opted in to household circumstances:
  if (circumstances?.hasOptedIn) {
    // Living Situation
    if (circumstances.livingSituation?.includes('house')) {
      if (frequency === 'monthly') suggestionsSet.add('Clean roof gutters & downspouts');
      if (frequency === 'quarterly') suggestionsSet.add('Inspect exterior roof & siding');
      if (frequency === 'bi-annual') suggestionsSet.add('Change furnace air filter');
      if (frequency === 'annual') suggestionsSet.add('Power wash driveway & patio');
    }
    if (circumstances.livingSituation?.includes('apartment')) {
      if (frequency === 'monthly') suggestionsSet.add('Wipe balcony railing & outdoor chairs');
      if (frequency === 'bi-annual') suggestionsSet.add('Deep clean entry hallway rug');
    }
    if (circumstances.livingSituation?.includes('roommates')) {
      if (frequency === 'weekly') suggestionsSet.add('Wipe shared kitchen & bathroom counters');
      if (frequency === 'monthly') suggestionsSet.add('Restock shared supplies (toilet paper, soap)');
    }

    // Vehicles
    if (circumstances.hasVehicle === 'one_or_more') {
      if (frequency === 'monthly') suggestionsSet.add('Check tire pressure & wiper fluid');
      if (frequency === 'quarterly') suggestionsSet.add('Wash car exterior & vacuum seats');
      if (frequency === 'bi-annual') suggestionsSet.add('Schedule oil change & tire rotation');
      if (frequency === 'annual') suggestionsSet.add('Renew vehicle registration & inspection');
    }

    // Children & Baby / Young Child Module
    if (circumstances.children?.hasChildren) {
      if (frequency === 'daily') {
        suggestionsSet.add('Wash bottles/pump parts');
        suggestionsSet.add('Prep daily formula/milk');
        suggestionsSet.add('Bath routine (if daily)');
        suggestionsSet.add('Sanitize toys & high-touch handles');
      }
      if (frequency === 'weekly') {
        suggestionsSet.add('Rotate/wash baby clothes');
        suggestionsSet.add('Wash baby bedding/swaddles');
        suggestionsSet.add('Sanitize toys');
        suggestionsSet.add('Restock diaper bag');
        suggestionsSet.add('Organize kid laundry & school bags');
      }
      if (frequency === 'monthly') {
        suggestionsSet.add('Check clothing/shoe sizing');
        suggestionsSet.add('Deep clean high chair');
        suggestionsSet.add('Check car seat fit');
        suggestionsSet.add('Sort outgrown clothes & toys');
      }
      if (frequency === 'quarterly') {
        suggestionsSet.add('Baby-proofing checks');
        suggestionsSet.add('Pediatric appointment reminders');
      }
      if (frequency === 'annual') {
        suggestionsSet.add('Update pediatrician & school forms');
      }
    }

    // Spouse / Partner
    if (circumstances.hasSpouseOrPartner) {
      if (frequency === 'weekly') suggestionsSet.add('Plan date night or quiet evening');
      if (frequency === 'monthly') suggestionsSet.add('Coordinate shared household budget');
    }

    // Pets
    if (circumstances.pets?.hasPets) {
      const species = circumstances.pets.species || [];
      if (species.includes('dog')) {
        if (frequency === 'daily') suggestionsSet.add('Wipe dog paws & brush fur');
        if (frequency === 'weekly') suggestionsSet.add('Wash dog food bowls & bed');
        if (frequency === 'monthly') suggestionsSet.add('Apply flea & tick preventative');
        if (frequency === 'annual') suggestionsSet.add('Schedule annual vet checkup & vaccinations');
      }
      if (species.includes('cat')) {
        if (frequency === 'daily') suggestionsSet.add('Scoop cat litter box');
        if (frequency === 'weekly') suggestionsSet.add('Change cat litter completely');
        if (frequency === 'monthly') suggestionsSet.add('Inspect cat scratching posts');
        if (frequency === 'annual') suggestionsSet.add('Schedule annual vet checkup & vaccines');
      }
      if (species.includes('other')) {
        // Other Pet module (fish, birds, small mammals, reptiles)
        if (frequency === 'daily') suggestionsSet.add('Check habitat temperature & water');
        if (frequency === 'weekly') suggestionsSet.add('Clean pet habitat / cage / tank');
        if (frequency === 'monthly') suggestionsSet.add('Restock pet food & habitat supplies');
        if (frequency === 'quarterly') suggestionsSet.add('Deep clean & sanitize pet habitat');
        if (frequency === 'bi-annual') suggestionsSet.add('Inspect habitat heating & lighting lamps');
      }
    }

    // School / Student Module (Only active during semester date ranges)
    if (circumstances.school?.inSchool && isSchoolActive(circumstances)) {
      if (frequency === 'daily') {
        suggestionsSet.add('Pack school bag & check tomorrow\'s class schedule');
      }
      if (frequency === 'weekly') {
        suggestionsSet.add('Review class notes & upcoming assignment deadlines');
        suggestionsSet.add('Organize school bag & study workspace');
      }
      if (frequency === 'monthly') {
        suggestionsSet.add('Back up study notes & project files');
      }
      if (frequency === 'annual') {
        suggestionsSet.add('Review semester degree plan & course registration');
      }
    }
  }

  // 2. Add Life Events suggestions (Always ADD on top without resetting existing suggestions)
  for (const event of lifeEvents) {
    const typeLower = (event.type + ' ' + event.title).toLowerCase();

    if (typeLower.includes('house') || typeLower.includes('home') || typeLower.includes('moved')) {
      if (frequency === 'monthly') suggestionsSet.add('Clean roof gutters & downspouts');
      if (frequency === 'quarterly') suggestionsSet.add('Inspect exterior roof & siding');
      if (frequency === 'bi-annual') suggestionsSet.add('Change furnace air filter');
      if (frequency === 'annual') suggestionsSet.add('Power wash driveway & patio');
    }

    if (typeLower.includes('car') || typeLower.includes('vehicle')) {
      if (frequency === 'monthly') suggestionsSet.add('Check tire pressure & wiper fluid');
      if (frequency === 'quarterly') suggestionsSet.add('Wash car exterior & vacuum seats');
      if (frequency === 'bi-annual') suggestionsSet.add('Schedule oil change & tire rotation');
      if (frequency === 'annual') suggestionsSet.add('Renew vehicle registration & inspection');
    }

    if (typeLower.includes('baby') || typeLower.includes('child') || typeLower.includes('kid')) {
      if (frequency === 'daily') {
        suggestionsSet.add('Wash bottles/pump parts');
        suggestionsSet.add('Prep daily formula/milk');
        suggestionsSet.add('Bath routine (if daily)');
      }
      if (frequency === 'weekly') {
        suggestionsSet.add('Rotate/wash baby clothes');
        suggestionsSet.add('Wash baby bedding/swaddles');
        suggestionsSet.add('Sanitize toys');
        suggestionsSet.add('Restock diaper bag');
      }
      if (frequency === 'monthly') {
        suggestionsSet.add('Check clothing/shoe sizing');
        suggestionsSet.add('Deep clean high chair');
        suggestionsSet.add('Check car seat fit');
      }
      if (frequency === 'quarterly') {
        suggestionsSet.add('Baby-proofing checks');
        suggestionsSet.add('Pediatric appointment reminders');
      }
    }

    if (typeLower.includes('dog') || typeLower.includes('cat') || typeLower.includes('pet') || typeLower.includes('fish') || typeLower.includes('bird') || typeLower.includes('reptile')) {
      if (frequency === 'daily') suggestionsSet.add('Check pet food & water bowls');
      if (frequency === 'weekly') suggestionsSet.add('Clean pet habitat / cage / tank');
      if (frequency === 'monthly') suggestionsSet.add('Restock pet food & supplies');
      if (frequency === 'annual') suggestionsSet.add('Schedule annual vet checkup');
    }

    if (typeLower.includes('garden') || typeLower.includes('plant')) {
      if (frequency === 'weekly') suggestionsSet.add('Prune garden plants & weed soil');
      if (frequency === 'monthly') suggestionsSet.add('Fertilize indoor & outdoor plants');
      if (frequency === 'bi-annual') suggestionsSet.add('Mulch garden beds & soil');
    }
  }

  return Array.from(suggestionsSet);
}

export interface CategoryGroup {
  category: string;
  items: string[];
}

export function getGroupedCategorizedSuggestions(
  frequency: ChoreFrequency,
  circumstances?: HouseholdCircumstances,
  lifeEvents: LifeEvent[] = []
): CategoryGroup[] {
  const categoryOrder = ['Kitchen', 'Bathroom', 'Bedroom', 'Living Areas', 'Exterior'];
  const categories: Record<string, string[]> = {
    'Kitchen': [],
    'Bathroom': [],
    'Bedroom': [],
    'Living Areas': [],
    'Exterior': [],
  };

  // 1. Add Base Categorized Suggestions
  const baseItems = BASE_CATEGORIZED_SUGGESTIONS[frequency] || [];
  baseItems.forEach((item) => {
    if (!categories[item.category]) {
      categories[item.category] = [];
    }
    if (!categories[item.category].includes(item.text)) {
      categories[item.category].push(item.text);
    }
  });

  // 2. Add Dynamic Suggestions from Circumstances / Life Events
  const dynamicItems = getHouseholdDynamicSuggestions(frequency, circumstances, lifeEvents);
  dynamicItems.forEach((item) => {
    // Determine category
    const lower = item.toLowerCase();
    let cat = 'Living Areas';
    if (lower.includes('kitchen') || lower.includes('dish') || lower.includes('fridge') || lower.includes('oven') || lower.includes('meal') || lower.includes('appliances') || lower.includes('disposal') || lower.includes('coffee')) {
      cat = 'Kitchen';
    } else if (lower.includes('bath') || lower.includes('toilet') || lower.includes('sink') || lower.includes('shower') || lower.includes('mirror') || lower.includes('liner') || lower.includes('grout') || lower.includes('first aid')) {
      cat = 'Bathroom';
    } else if (lower.includes('bed') || lower.includes('mattress') || lower.includes('wardrobe') || lower.includes('closet') || lower.includes('drawer') || lower.includes('sheets') || lower.includes('pillow')) {
      cat = 'Bedroom';
    } else if (lower.includes('gutter') || lower.includes('roof') || lower.includes('exterior') || lower.includes('patio') || lower.includes('driveway') || lower.includes('balcony') || lower.includes('garden') || lower.includes('yard') || lower.includes('window')) {
      cat = 'Exterior';
    }

    if (!categories[cat]) {
      categories[cat] = [];
    }
    if (!categories[cat].includes(item)) {
      categories[cat].push(item);
    }
  });

  return categoryOrder
    .filter((cat) => categories[cat] && categories[cat].length > 0)
    .map((cat) => ({
      category: cat,
      items: categories[cat],
    }));
}

export function getStarterSuggestions(
  frequency: ChoreFrequency
): string[] {
  const starters = (BASE_CATEGORIZED_SUGGESTIONS[frequency] || [])
    .filter((s) => s.isStarter !== false)
    .map((s) => s.text);
  return starters.slice(0, 8);
}

