export interface SettingsLockData {
  isConfigured: boolean;
  pin: string;
  securityQuestion: string;
  securityAnswer: string;
  createdAt: string;
  updatedAt: string;
}

export const SETTINGS_LOCK_STORAGE_KEY = 'gentle_reminder_settings_lock';
export const SETTINGS_SESSION_STORAGE_KEY = 'gentle_reminder_settings_unlocked_session';

export const PRESET_SECURITY_QUESTIONS = [
  'What was the name of your first pet?',
  'What city were you born in?',
  'What was your childhood nickname?',
  'What is your favorite book or movie?',
  'What was the make of your first car?',
  'What is your mother’s maiden name?',
  'Write a custom question...',
];

export function getSettingsLockData(): SettingsLockData | null {
  try {
    const raw = localStorage.getItem(SETTINGS_LOCK_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.pin === 'string' && parsed.pin.length > 0) {
      return parsed;
    }
    return null;
  } catch (err) {
    console.error('Error reading settings lock data:', err);
    return null;
  }
}

export function isSettingsPasswordConfigured(): boolean {
  const data = getSettingsLockData();
  return Boolean(data && data.isConfigured && data.pin);
}

export function isSettingsSessionUnlocked(): boolean {
  // If no password is configured, settings are open by default
  if (!isSettingsPasswordConfigured()) {
    return true;
  }
  try {
    return sessionStorage.getItem(SETTINGS_SESSION_STORAGE_KEY) === 'true';
  } catch (err) {
    console.error('Error checking settings session unlock state:', err);
    return false;
  }
}

export function setSettingsSessionUnlocked(unlocked: boolean): void {
  try {
    if (unlocked) {
      sessionStorage.setItem(SETTINGS_SESSION_STORAGE_KEY, 'true');
    } else {
      sessionStorage.removeItem(SETTINGS_SESSION_STORAGE_KEY);
    }
    window.dispatchEvent(new CustomEvent('gentle_settings_session_changed', { detail: { unlocked } }));
  } catch (err) {
    console.error('Error setting settings session unlock state:', err);
  }
}

export function lockSettingsSession(): void {
  setSettingsSessionUnlocked(false);
}

export function saveSettingsLockData(
  pin: string,
  securityQuestion: string,
  securityAnswer: string
): SettingsLockData {
  const existing = getSettingsLockData();
  const now = new Date().toISOString();
  const data: SettingsLockData = {
    isConfigured: true,
    pin: pin.trim(),
    securityQuestion: securityQuestion.trim(),
    securityAnswer: securityAnswer.trim().toLowerCase(),
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };

  try {
    localStorage.setItem(SETTINGS_LOCK_STORAGE_KEY, JSON.stringify(data));
    setSettingsSessionUnlocked(true); // Automatically unlock current session upon setup
    window.dispatchEvent(new CustomEvent('gentle_settings_lock_updated', { detail: data }));
  } catch (err) {
    console.error('Error saving settings lock data:', err);
  }

  return data;
}

export function updateSettingsPin(newPin: string): boolean {
  const existing = getSettingsLockData();
  if (!existing) return false;
  const now = new Date().toISOString();
  const updated: SettingsLockData = {
    ...existing,
    pin: newPin.trim(),
    updatedAt: now,
  };

  try {
    localStorage.setItem(SETTINGS_LOCK_STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('gentle_settings_lock_updated', { detail: updated }));
    return true;
  } catch (err) {
    console.error('Error updating settings PIN:', err);
    return false;
  }
}

export function clearSettingsLockData(): void {
  try {
    localStorage.removeItem(SETTINGS_LOCK_STORAGE_KEY);
    sessionStorage.removeItem(SETTINGS_SESSION_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent('gentle_settings_lock_updated', { detail: null }));
    window.dispatchEvent(new CustomEvent('gentle_settings_session_changed', { detail: { unlocked: true } }));
  } catch (err) {
    console.error('Error clearing settings lock data:', err);
  }
}

export function verifySettingsPin(enteredPin: string): boolean {
  const data = getSettingsLockData();
  if (!data || !data.pin) return false;
  return data.pin.trim() === enteredPin.trim();
}

export function verifySecurityAnswer(enteredAnswer: string): boolean {
  const data = getSettingsLockData();
  if (!data || !data.securityAnswer) return false;
  return data.securityAnswer.trim().toLowerCase() === enteredAnswer.trim().toLowerCase();
}

