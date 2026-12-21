import { OpenLoopReminderSchedule, OpenLoopReminderType, TabItem } from '../types';

/**
 * Calculates the next trigger timestamp (ISO string) for a given reminder schedule.
 */
export function calculateNextReminderDate(
  type: OpenLoopReminderType,
  dailyTime?: string,
  specificDate?: string,
  specificTime?: string,
  fromBaseDate: Date = new Date()
): string | undefined {
  if (type === 'skip') {
    return undefined;
  }

  const now = new Date(fromBaseDate);

  if (type === '3_days') {
    const target = new Date(now);
    target.setDate(target.getDate() + 3);
    target.setHours(9, 0, 0, 0);
    // If 3 days ahead at 9am is in the past (e.g. baseline was earlier today), ensure future
    if (target.getTime() <= now.getTime()) {
      target.setTime(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    }
    return target.toISOString();
  }

  if (type === 'saturday') {
    const target = new Date(now);
    target.setHours(9, 0, 0, 0);
    const day = target.getDay(); // 0 is Sunday, 6 is Saturday
    let daysUntilSaturday = (6 - day + 7) % 7;
    if (daysUntilSaturday === 0 && target.getTime() <= now.getTime()) {
      daysUntilSaturday = 7;
    }
    target.setDate(target.getDate() + daysUntilSaturday);
    return target.toISOString();
  }

  if (type === 'sunday') {
    const target = new Date(now);
    target.setHours(9, 0, 0, 0);
    const day = target.getDay(); // 0 is Sunday
    let daysUntilSunday = (0 - day + 7) % 7;
    if (daysUntilSunday === 0 && target.getTime() <= now.getTime()) {
      daysUntilSunday = 7;
    }
    target.setDate(target.getDate() + daysUntilSunday);
    return target.toISOString();
  }

  if (type === 'daily_time') {
    const [hoursStr, minsStr] = (dailyTime || '09:00').split(':');
    const hours = parseInt(hoursStr || '9', 10);
    const minutes = parseInt(minsStr || '0', 10);

    const target = new Date(now);
    target.setHours(hours, minutes, 0, 0);
    if (target.getTime() <= now.getTime()) {
      // Time has already passed today, schedule for tomorrow
      target.setDate(target.getDate() + 1);
    }
    return target.toISOString();
  }

  if (type === 'specific_date') {
    if (!specificDate) {
      return undefined;
    }
    const [yearStr, monthStr, dayStr] = specificDate.split('-');
    const [hoursStr, minsStr] = (specificTime || '09:00').split(':');
    const year = parseInt(yearStr, 10);
    const month = parseInt(monthStr, 10) - 1;
    const day = parseInt(dayStr, 10);
    const hours = parseInt(hoursStr || '9', 10);
    const minutes = parseInt(minsStr || '0', 10);

    const target = new Date(year, month, day, hours, minutes, 0, 0);
    return target.toISOString();
  }

  return undefined;
}

/**
 * Calculates the next recurring occurrence after user dismisses an active alert.
 * Recurring schedules (Saturday, Sunday, Daily) will compute their next future time.
 * One-time schedules (3_days, specific_date) return undefined.
 */
export function calculateNextRecurringDateAfterDismiss(
  schedule?: OpenLoopReminderSchedule,
  fromBaseDate: Date = new Date()
): string | undefined {
  if (!schedule) return undefined;

  if (schedule.type === 'saturday') {
    const target = new Date(fromBaseDate);
    target.setHours(9, 0, 0, 0);
    target.setDate(target.getDate() + 7);
    return target.toISOString();
  }

  if (schedule.type === 'sunday') {
    const target = new Date(fromBaseDate);
    target.setHours(9, 0, 0, 0);
    target.setDate(target.getDate() + 7);
    return target.toISOString();
  }

  if (schedule.type === 'daily_time') {
    const [hoursStr, minsStr] = (schedule.dailyTime || '09:00').split(':');
    const hours = parseInt(hoursStr || '9', 10);
    const minutes = parseInt(minsStr || '0', 10);

    const target = new Date(fromBaseDate);
    target.setDate(target.getDate() + 1);
    target.setHours(hours, minutes, 0, 0);
    return target.toISOString();
  }

  // One-time reminders don't recur
  return undefined;
}

/**
 * Human-readable label for a reminder schedule.
 */
export function formatScheduleLabel(schedule?: OpenLoopReminderSchedule): string {
  if (!schedule || schedule.type === 'skip') {
    return 'No reminder set';
  }

  const formatTimeStr = (timeStr?: string) => {
    if (!timeStr) return '9:00 AM';
    const [h, m] = timeStr.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    const displayH = h % 12 === 0 ? 12 : h % 12;
    const displayM = m.toString().padStart(2, '0');
    return `${displayH}:${displayM} ${period}`;
  };

  switch (schedule.type) {
    case '3_days':
      return 'In 3 days';
    case 'saturday':
      return 'Every Saturday at 9:00 AM';
    case 'sunday':
      return 'Every Sunday at 9:00 AM';
    case 'daily_time':
      return `Daily at ${formatTimeStr(schedule.dailyTime)}`;
    case 'specific_date': {
      if (!schedule.specificDate) return 'Specific date';
      const [y, m, d] = schedule.specificDate.split('-').map(Number);
      const dateObj = new Date(y, m - 1, d);
      const formattedDate = dateObj.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
      return `${formattedDate} at ${formatTimeStr(schedule.specificTime)}`;
    }
    default:
      return 'Reminder active';
  }
}

/**
 * Plays the app's signature gentle 4-tone ascending bell chime
 */
export function playGentleOpenLoopChime() {
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const playTone = (freq: number, start: number, duration: number, type: OscillatorType = 'sine') => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.12, start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(start);
      osc.stop(start + duration);
    };
    const now = audioCtx.currentTime;
    playTone(523.25, now, 0.4); // C5
    playTone(659.25, now + 0.15, 0.4); // E5
    playTone(783.99, now + 0.3, 0.6); // G5
    playTone(1046.50, now + 0.45, 1.0); // C6
  } catch (e) {
    console.warn('Gentle chime audio playback skipped:', e);
  }
}

/**
 * Checks if a tab has an active reminder due at the given timestamp.
 */
export function isTabReminderDue(tab: TabItem, now: Date = new Date()): boolean {
  if (tab.isArchived || tab.worthDoingStatus !== 'worth_doing' || !tab.reminderSchedule) {
    return false;
  }

  const nowMs = now.getTime();

  // If snoozed, check snooze timestamp
  if (tab.reminderSchedule.snoozeUntil) {
    const snoozeMs = new Date(tab.reminderSchedule.snoozeUntil).getTime();
    if (!isNaN(snoozeMs) && snoozeMs <= nowMs) {
      return true;
    }
    // If still in snooze period, don't trigger regular nextReminderAt yet
    if (!isNaN(snoozeMs) && snoozeMs > nowMs) {
      return false;
    }
  }

  // Check main nextReminderAt
  if (tab.reminderSchedule.nextReminderAt) {
    const nextMs = new Date(tab.reminderSchedule.nextReminderAt).getTime();
    if (!isNaN(nextMs) && nextMs <= nowMs) {
      return true;
    }
  }

  return false;
}
