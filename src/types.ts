export type AppCategory = 'short-form' | 'long-form';

export interface MonitoredApp {
  id: string;
  name: string;
  category: AppCategory;
  checkInMinutes: number; // e.g., 5 for short-form, 15 for long-form
  iconName: string; // lucide icon name
}

export interface MemoryItem {
  id: string;
  timestamp: string; // ISO string
  text: string;
  sourceApp: string; // e.g., "Instagram"
  isPinned?: boolean;
  acknowledged?: boolean;
  linkedTabId?: string;
}

export type ChoreFrequency = 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'bi-annual' | 'annual' | 'as_needed' | 'once';

export interface Chore {
  id: string;
  text: string;
  completed: boolean;
  createdAt: string; // ISO string
  completedAt?: string; // ISO string if done
  frequency: ChoreFrequency; // daily, weekly, monthly, quarterly, bi-annual, annual
  isPinned?: boolean;
  enableBeforeAfterPhoto?: boolean;
  beforePhoto?: string; // Base64 data URL
  afterPhoto?: string; // Base64 data URL
  beforePhotoTakenAt?: string; // ISO string
  afterPhotoTakenAt?: string; // ISO string
  keepPhotoPair?: boolean; // If true, excluded from weekly auto-deletion
  nextReminderAt?: string; // Calculated dynamically from completedAt + frequency
  lastCompletedAt?: string; // ISO string
  sourceTag?: string; // e.g., "Household Setup", "Life Event: Moved into a house"
}

export type LivingSituation = 'house' | 'apartment' | 'roommates';
export type PetSpecies = 'dog' | 'cat' | 'other';

export type AssignmentType = 'essay' | 'project' | 'reading' | 'exam' | 'other';

export interface SchoolAssignment {
  id: string;
  title: string;
  dueDate: string; // YYYY-MM-DD
  type?: AssignmentType;
  course?: string;
  notes?: string;
  status: 'todo' | 'in_progress' | 'completed';
  enableStartPrompts: boolean; // Opt-in setting ("Would you like gentle prompts to help you start this before it's due?")
  promptDaysAhead: number; // Default e.g. 5 days ahead
  suggestedFirstStep?: string; // e.g. "Open a blank document & write title"
  createdAt: string;
}

export interface SemesterRange {
  id: string;
  name?: string; // e.g., "Fall 2026", "Spring 2027"
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
}

export type SemesterProgressFormat = 'ring' | 'bar' | 'days' | 'weeks';

export interface HouseholdCircumstances {
  hasOptedIn: boolean; // false by default
  livingSituation?: LivingSituation[];
  hasVehicle?: 'none' | 'one_or_more';
  children?: {
    hasChildren: boolean;
    ages?: string;
    names?: string[];
  };
  hasSpouseOrPartner?: boolean;
  partnerName?: string;
  pets?: {
    hasPets: boolean;
    species?: PetSpecies[];
    names?: string[];
  };
  school?: {
    inSchool: boolean;
    progressFormat?: SemesterProgressFormat;
    semesters?: SemesterRange[];
    assignments?: SchoolAssignment[];
    lastMidSemesterCheckInDate?: string; // YYYY-MM-DD
    lastMidSemesterCheckInStatus?: 'on_track' | 'falling_behind' | 'overwhelmed';
  };
  userGender?: 'female' | 'male' | 'other';
  userAge?: string;
}

export interface LifeEvent {
  id: string;
  type: string; // e.g., "Moved into a house", "Bought a car", "Had a baby", "Got a pet"
  title: string;
  createdAt: string; // ISO string
}

export type TimingCategory = 'morning' | 'afternoon' | 'evening' | 'bedtime' | 'specific_times' | 'as_needed';

export interface MedicationItem {
  id: string;
  name: string;
  dosage: string;
  timing: TimingCategory;
  specificTimes?: string;
  notes?: string;
}

export interface SupplementItem {
  id: string;
  name: string;
  dosage: string;
  timing: TimingCategory;
  specificTimes?: string;
  notes?: string;
}

export interface AllergyItem {
  id: string;
  category: 'food' | 'medication' | 'environmental' | 'other';
  allergen: string;
  reactionNotes?: string;
}

export type AppointmentTarget = 'me' | 'partner' | 'child' | 'pet';

export interface AppointmentItem {
  id: string;
  forWho: AppointmentTarget;
  personName: string; // e.g. "Me", "Alex", "Leo (Child)", "Max (Dog)"
  appointmentType: string; // e.g. "Annual Physical", "Dental Cleaning & Exam"
  recurrenceInterval: string; // e.g. "months_1", "months_3", "months_6", "yearly", "years_2", "as_needed"
  recurrenceLabel: string; // e.g. "Every 6 months", "Yearly", "As needed"
  lastDate?: string; // YYYY-MM-DD
  nextDueDate?: string; // YYYY-MM-DD
  notes?: string;
  isCompleted?: boolean;
  createdAt: string; // ISO string
}

export interface HouseholdReferenceInfo {
  medications: MedicationItem[];
  supplements: SupplementItem[];
  allergies: AllergyItem[];
  dietaryRestrictions: string;
  otherMedicalNotes: string;
  appointments?: AppointmentItem[];
}

export type RoutineId = string;

export interface RoutineStep {
  id: string;
  text: string;
  completed: boolean;
}

export interface Routine {
  id: RoutineId;
  name: string;
  enabled: boolean;
  time: string; // e.g. "08:00" or "22:00"
  promptText: string;
  steps: RoutineStep[];
  isPinned?: boolean;
  isSchoolOnly?: boolean;
}

export interface PlannerTask {
  id: string;
  text: string;
  completed: boolean;
  createdAt: string; // ISO string
  carriedForward: boolean;
  carriedCount?: number;
  scheduledAt?: string; // Optional ISO string
  notNowDate?: string; // Optional YYYY-MM-DD
  notNowTime?: string; // Optional HH:mm
}

export interface NighttimeNote {
  id: string;
  timestamp: string; // ISO string
  text: string;
  mode?: 'general' | 'nighttime' | 'nightmare';
  feeling?: string;
  releaseMethod?: string;
  themes?: string[];
}

export type ActiveTab = 'home' | 'mymind' | 'transitions' | 'tabs' | 'settings' | 'simulator';

export type AppTone =
  | 'warm'
  | 'friendly'
  | 'direct'
  | 'straightforward'
  | 'witty'
  | 'hype'
  | 'zen'
  | 'coach'
  | 'minimalist';

export type OpenLoopWorthDoingStatus = 'worth_doing' | 'not_now';

export type OpenLoopReminderType = '3_days' | 'saturday' | 'sunday' | 'daily_time' | 'specific_date' | 'skip';

export interface OpenLoopReminderSchedule {
  type: OpenLoopReminderType;
  dailyTime?: string; // e.g. "09:00"
  specificDate?: string; // YYYY-MM-DD
  specificTime?: string; // e.g. "09:00"
  nextReminderAt?: string; // ISO string
  snoozeUntil?: string; // ISO string
  lastTriggeredAt?: string; // ISO string
  lastDismissedAt?: string; // ISO string
}

export interface TabItem {
  id: string;
  text: string;
  createdAt: string;
  lastTouchedAt: string;
  category?: string;
  dueDate?: string;
  whyItMatters?: string;
  reminderPrompt?: string;
  archiveAfterDays?: number; // e.g. 1, 3, 7, or never
  isArchived: boolean;
  triageGroup?: 'today' | 'week' | 'later';
  dismissedNudge?: boolean;
  isPinned?: boolean;
  notes?: string;
  noteLastUpdatedAt?: string;
  worthDoingStatus?: OpenLoopWorthDoingStatus;
  reminderSchedule?: OpenLoopReminderSchedule;
}

export interface MoodCheckIn {
  id: string;
  timestamp: string; // ISO string
  vibe: string; // e.g. "Overwhelmed", "Low energy", etc.
  rating: number; // 1 to 5
  notes?: string;
  // Guided Feelings Reflection fields
  states?: string[];
  feelings?: string[];
  needs?: string[];
  needNotes?: string;
  senseReflection?: string;
  responseOptions?: string[];
  isReflection?: boolean;
}

export interface HomeTile {
  id: string;
  label: string;
  enabled: boolean;
}

export interface DailyLogEntry {
  interruptsByApp: Record<string, number>;
  redirectsByHour: Record<number, number>;
  choicesCount: {
    mentalBreak: number;
    meantToBeHere: number;
    anchorCreated: number;
  };
  interrupts: number;
}

export interface BehaviorStats {
  interruptsByApp: Record<string, number>;
  redirectsByHour: Record<number, number>;
  choicesCount: {
    mentalBreak: number;
    meantToBeHere: number;
    anchorCreated: number;
  };
  dailyLog?: Record<string, DailyLogEntry>;
  firstUsedDate?: string;
}

export interface AppState {
  monitoredApps: MonitoredApp[];
  memories: MemoryItem[];
  chores: Chore[];
  routines: Routine[];
}

export interface FocusModeState {
  isActive: boolean;
  task: string;
  durationMinutes: number;
  secondsRemaining: number;
  totalDurationSeconds: number;
}

export type StepCategory = 'personal' | 'logistics' | 'food' | 'parenting' | 'custom';

export interface PrepStep {
  id: string;
  title: string;
  durationMinutes: number;
  category: StepCategory;
  completed?: boolean;
  actualDurationMinutes?: number;
  addedBufferMinutes?: number;
  startTimeFormatted?: string;
  endTimeFormatted?: string;
}

export interface CountdownReminderSettings {
  headsUpOneHourBefore: boolean;
  stepStartAlarms: boolean;
  periodicCheckIns: boolean;
}

export interface CountdownEvent {
  id: string;
  title: string;
  eventTime: string; // e.g. "18:00" or "6:00 PM"
  whatToBring?: string; // Optional notes/items to bring
  steps: PrepStep[];
  reminderSettings: CountdownReminderSettings;
  isActive?: boolean;
  createdAt: string;
}

export interface CountdownTemplate {
  id: string;
  title: string;
  whatToBring?: string;
  steps: Omit<PrepStep, 'id' | 'completed' | 'actualDurationMinutes'>[];
  reminderSettings: CountdownReminderSettings;
}

export interface ActiveCountdownState {
  isActive: boolean;
  eventId: string;
  eventTitle: string;
  eventTimeFormatted: string;
  whatToBring?: string;
  currentStepId: string;
  currentStepTitle: string;
  currentStepIndex: number;
  totalSteps: number;
  durationMinutes: number;
  secondsRemaining: number;
  totalDurationSeconds: number;
  isPaused: boolean;
}

export interface DreadHistoryEntry {
  id: string;
  taskId: string;
  taskName: string;
  dreadRating: number; // 1 to 10 scale
  actualRating: number; // 1 to 10 scale ("How bad was it, really?")
  reasons: string[];
  customReason?: string;
  timestamp: number;
}

export interface SignedPermissionSlip {
  id: string;
  pattern: string; // The rigid thought or issue working through
  counterPermission: string; // The granted permission
  category?: string;
  signature: string; // Typed name or drawn base64 image
  signatureType: 'typed' | 'drawn';
  signedAt: string; // ISO timestamp
}

export interface GentleCommunicationSettings {
  buildingPhrases: string[];
  shutdownMessage: string;
  safePersonName?: string;
  safePersonContact?: string;
  sensoryTags?: string[];
}

export interface GentleCommunicationLog {
  id: string;
  timestamp: string; // ISO timestamp
  intensity: number; // 1 to 10
  sensoryTags: string[];
  selectedPhrase?: string;
  notes?: string; // "What's bothering you right now?"
  wasShutdownTakeover?: boolean;
}

export interface DeclutterDecisionEntry {
  id: string;
  photo?: string | null;
  description?: string;
  answers: {
    lastUsed?: string;
    easilyReplaced?: string;
    feelingImagineGone?: string;
    buyAgainToday?: string;
  };
  action: 'Keep' | 'Let Go' | 'Not Sure Yet';
  timestamp: string; // ISO timestamp
}

export interface DeclutterRuleEntry {
  id: string;
  text: string;
  createdAt: string; // ISO timestamp
  updatedAt?: string; // ISO timestamp
}






