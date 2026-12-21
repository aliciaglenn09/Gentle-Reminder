import { useState, FormEvent, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, Eye, EyeOff, KeyRound, AlertCircle, HelpCircle, ArrowLeft, CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';
import {
  verifySettingsPin,
  setSettingsSessionUnlocked,
  getSettingsLockData,
  verifySecurityAnswer,
  updateSettingsPin,
} from '../utils/settingsLock';

interface SettingsLockScreenProps {
  key?: string;
  onUnlockSuccess: () => void;
  isNightActive?: boolean;
  sectionName?: string;
}

export default function SettingsLockScreen({
  onUnlockSuccess,
  isNightActive = false,
  sectionName,
}: SettingsLockScreenProps) {
  // Screen mode: 'lock' | 'recovery_question' | 'recovery_new_pin' | 'recovery_success'
  const [viewMode, setViewMode] = useState<'lock' | 'recovery_question' | 'recovery_new_pin' | 'recovery_success'>('lock');

  // Lock screen PIN state
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Recovery state
  const [securityQuestion, setSecurityQuestion] = useState<string>('');
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [recoveryError, setRecoveryError] = useState<string | null>(null);
  const answerInputRef = useRef<HTMLInputElement>(null);

  // New PIN reset state
  const [newPin, setNewPin] = useState('');
  const [confirmNewPin, setConfirmNewPin] = useState('');
  const [showNewPin, setShowNewPin] = useState(false);
  const [newPinError, setNewPinError] = useState<string | null>(null);
  const newPinInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Focus input on mount
    if (viewMode === 'lock') {
      inputRef.current?.focus();
    } else if (viewMode === 'recovery_question') {
      answerInputRef.current?.focus();
    } else if (viewMode === 'recovery_new_pin') {
      newPinInputRef.current?.focus();
    }
  }, [viewMode]);

  const handleStartRecovery = () => {
    const lockData = getSettingsLockData();
    const q = lockData?.securityQuestion || 'What was the name of your first pet?';
    setSecurityQuestion(q);
    setSecurityAnswer('');
    setRecoveryError(null);
    setViewMode('recovery_question');
  };

  const handleVerifyAnswer = (e: FormEvent) => {
    e.preventDefault();
    setRecoveryError(null);

    const cleaned = securityAnswer.trim();
    if (!cleaned) {
      setRecoveryError('Please enter your answer.');
      return;
    }

    const isMatch = verifySecurityAnswer(cleaned);
    if (isMatch) {
      setNewPin('');
      setConfirmNewPin('');
      setNewPinError(null);
      setViewMode('recovery_new_pin');
    } else {
      setRecoveryError("That doesn't match, try again");
    }
  };

  const handleSaveNewPin = (e: FormEvent) => {
    e.preventDefault();
    setNewPinError(null);

    const cleanedPin = newPin.trim();
    const cleanedConfirm = confirmNewPin.trim();

    if (!/^\d{4}$/.test(cleanedPin)) {
      setNewPinError('Please enter a 4-digit numeric PIN.');
      return;
    }

    if (cleanedPin !== cleanedConfirm) {
      setNewPinError('PINs do not match. Please re-enter matching 4-digit PINs.');
      return;
    }

    const success = updateSettingsPin(cleanedPin);
    if (success) {
      setSettingsSessionUnlocked(true);
      setViewMode('recovery_success');
    } else {
      setNewPinError('Failed to update password. Please try again.');
    }
  };

  const handleCancelToLock = () => {
    setErrorMessage(null);
    setRecoveryError(null);
    setNewPinError(null);
    setPin('');
    setViewMode('lock');
  };

  const handleUnlock = (e?: FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage(null);

    const cleaned = pin.trim();
    if (cleaned.length === 0) {
      setErrorMessage('Please enter your 4-digit password.');
      return;
    }

    const isValid = verifySettingsPin(cleaned);
    if (isValid) {
      setSettingsSessionUnlocked(true);
      onUnlockSuccess();
    } else {
      setErrorMessage('Incorrect password, try again');
      setPin('');
      inputRef.current?.focus();
    }
  };

  const handleKeypadPress = (num: string) => {
    if (pin.length < 4) {
      const nextPin = pin + num;
      setPin(nextPin);
      if (errorMessage) setErrorMessage(null);
    }
  };

  const handleKeypadBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
    if (errorMessage) setErrorMessage(null);
  };

  const handleKeypadClear = () => {
    setPin('');
    if (errorMessage) setErrorMessage(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="max-w-md mx-auto my-4 text-left"
      id="settings-lock-screen"
    >
      <div
        className={`rounded-3xl p-6 sm:p-8 shadow-sm border text-center relative overflow-hidden transition-all ${
          isNightActive
            ? 'bg-[#1a1210] border-[#382622] text-[#f4e2c6]'
            : 'bg-white border-[#ece7dd] text-[#2c3e2b]'
        }`}
      >
        {/* VIEW 1: STANDARD LOCK SCREEN */}
        {viewMode === 'lock' && (
          <div className="space-y-4">
            {/* Lock Icon Emblem */}
            <div className="flex justify-center mb-1">
              <div
                className={`w-16 h-16 rounded-3xl flex items-center justify-center shadow-inner ${
                  isNightActive
                    ? 'bg-[#2a1d1b] text-[#d4bead] border border-[#3e2b27]'
                    : 'bg-[#faf6ee] text-[#5a6a59] border border-[#ede7dc]'
                }`}
              >
                <Lock size={28} className="text-[#8ba88f]" />
              </div>
            </div>

            {/* Heading & Subtitle */}
            <div className="space-y-1.5 mb-4">
              <h3 className="font-bold text-xl tracking-tight text-[#2c3e2b] dark:text-[#f4e2c6]">
                Enter your settings password
              </h3>
              <p className={`text-xs leading-relaxed max-w-xs mx-auto ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                {sectionName
                  ? `Enter your 4-digit PIN to access ${sectionName} and your settings.`
                  : 'Enter your 4-digit PIN to access your settings sections.'}
              </p>
            </div>

            {/* PIN Entry Form */}
            <form onSubmit={handleUnlock} className="space-y-4">
              <div className="relative max-w-[240px] mx-auto">
                <input
                  ref={inputRef}
                  type={showPin ? 'text' : 'password'}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={4}
                  value={pin}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                    setPin(val);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="••••"
                  autoFocus
                  className={`w-full py-3.5 px-4 text-center font-mono text-2xl tracking-[0.4em] rounded-2xl border transition-all focus:outline-hidden ${
                    errorMessage
                      ? 'border-rose-400 bg-rose-50/40 dark:bg-rose-950/20 text-rose-600 dark:text-rose-300'
                      : isNightActive
                      ? 'bg-[#221715] border-[#382622] text-[#f4e2c6] focus:border-[#8ba88f]'
                      : 'bg-[#faf8f5] border-[#e5e0d4] text-[#2c3e2b] focus:border-[#8ba88f]'
                  }`}
                  id="input-unlock-settings-pin"
                  aria-label="Settings 4-digit PIN"
                />
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7e8c7d] hover:text-[#2c3e2b] p-1.5 cursor-pointer"
                  aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                >
                  {showPin ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {/* Error Message */}
              <AnimatePresence>
                {errorMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 border border-rose-200 dark:border-rose-900/50 text-xs font-semibold"
                    id="lock-error-message"
                  >
                    <AlertCircle size={14} className="shrink-0" />
                    <span>{errorMessage}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Quick-tap numeric keypad */}
              <div className="grid grid-cols-3 gap-2 max-w-[260px] mx-auto pt-1">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => handleKeypadPress(num)}
                    className={`py-2.5 rounded-xl font-bold text-sm transition-all cursor-pointer select-none active:scale-95 ${
                      isNightActive
                        ? 'bg-[#241917] hover:bg-[#30211e] text-[#f4e2c6] border border-[#382622]'
                        : 'bg-[#faf8f5] hover:bg-[#f1ede4] text-[#2c3e2b] border border-[#ece7dd]'
                    }`}
                  >
                    {num}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleKeypadClear}
                  className={`py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer select-none ${
                    isNightActive
                      ? 'bg-[#241917] hover:bg-[#30211e] text-[#a89284] border border-[#382622]'
                      : 'bg-[#faf8f5] hover:bg-[#f1ede4] text-[#7e8c7d] border border-[#ece7dd]'
                  }`}
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => handleKeypadPress('0')}
                  className={`py-2.5 rounded-xl font-bold text-sm transition-all cursor-pointer select-none active:scale-95 ${
                    isNightActive
                      ? 'bg-[#241917] hover:bg-[#30211e] text-[#f4e2c6] border border-[#382622]'
                      : 'bg-[#faf8f5] hover:bg-[#f1ede4] text-[#2c3e2b] border border-[#ece7dd]'
                  }`}
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={handleKeypadBackspace}
                  className={`py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer select-none ${
                    isNightActive
                      ? 'bg-[#241917] hover:bg-[#30211e] text-[#a89284] border border-[#382622]'
                      : 'bg-[#faf8f5] hover:bg-[#f1ede4] text-[#7e8c7d] border border-[#ece7dd]'
                  }`}
                >
                  ⌫
                </button>
              </div>

              {/* Unlock Button */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={pin.length !== 4}
                  className={`w-full max-w-[260px] mx-auto py-3 px-6 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    pin.length === 4
                      ? 'bg-[#8ba88f] hover:bg-[#729276] text-white shadow-md shadow-[#8ba88f]/20 active:scale-[0.98]'
                      : 'bg-[#e5e0d4] text-[#8e8a80] cursor-not-allowed opacity-60'
                  }`}
                  id="btn-unlock-settings"
                >
                  <KeyRound size={16} />
                  <span>Unlock</span>
                </button>
              </div>

              {/* Forgot password link */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleStartRecovery}
                  className="text-xs font-semibold text-[#8ba88f] hover:text-[#5a6a59] dark:hover:text-[#a8c2ab] hover:underline cursor-pointer transition-colors"
                  id="link-forgot-settings-password"
                >
                  Forgot password?
                </button>
              </div>
            </form>
          </div>
        )}

        {/* VIEW 2: RECOVERY - SECURITY QUESTION */}
        {viewMode === 'recovery_question' && (
          <div className="space-y-5 text-left">
            <div className="flex items-center gap-3">
              <div
                className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                  isNightActive ? 'bg-[#2a1d1b] text-[#8ba88f]' : 'bg-[#dbf3e1] text-[#2c3e2b]'
                }`}
              >
                <HelpCircle size={20} />
              </div>
              <div>
                <h3 className="font-bold text-lg leading-tight text-[#2c3e2b] dark:text-[#f4e2c6]">
                  Password Recovery
                </h3>
                <p className={`text-xs mt-0.5 ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                  Answer your security question to reset your password
                </p>
              </div>
            </div>

            {/* Display Question */}
            <div
              className={`p-4 rounded-2xl border ${
                isNightActive
                  ? 'bg-[#221715] border-[#382622] text-[#f4e2c6]'
                  : 'bg-[#faf8f5] border-[#ede7dc] text-[#2c3e2b]'
              }`}
            >
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#7e8c7d] block mb-1">
                Security Question
              </span>
              <p className="font-bold text-sm sm:text-base leading-snug" id="recovery-question-text">
                {securityQuestion}
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleVerifyAnswer} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5a6a59]">
                  Your Answer
                </label>
                <input
                  ref={answerInputRef}
                  type="text"
                  value={securityAnswer}
                  onChange={(e) => {
                    setSecurityAnswer(e.target.value);
                    if (recoveryError) setRecoveryError(null);
                  }}
                  placeholder="Enter your security answer"
                  autoFocus
                  className={`w-full px-4 py-3 rounded-2xl border text-sm transition-all focus:outline-hidden ${
                    recoveryError
                      ? 'border-rose-400 bg-rose-50/40 dark:bg-rose-950/20'
                      : isNightActive
                      ? 'bg-[#221715] border-[#382622] text-[#f4e2c6] focus:border-[#8ba88f]'
                      : 'bg-[#faf8f5] border-[#e5e0d4] text-[#2c3e2b] focus:border-[#8ba88f]'
                  }`}
                  id="input-recovery-answer"
                />
              </div>

              {recoveryError && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 border border-rose-200 dark:border-rose-900/50 text-xs font-semibold flex items-center gap-2"
                  id="recovery-error-message"
                >
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{recoveryError}</span>
                </motion.div>
              )}

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleCancelToLock}
                  className={`py-3 px-4 rounded-2xl font-bold text-xs border transition-all cursor-pointer flex items-center gap-1.5 ${
                    isNightActive
                      ? 'border-[#382622] hover:bg-[#221715] text-[#d4bead]'
                      : 'border-[#e5e0d4] hover:bg-[#faf8f5] text-[#5a6a59]'
                  }`}
                  id="btn-cancel-recovery"
                >
                  <ArrowLeft size={14} />
                  <span>Cancel</span>
                </button>
                <button
                  type="submit"
                  disabled={!securityAnswer.trim()}
                  className={`flex-1 py-3 px-5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    securityAnswer.trim()
                      ? 'bg-[#8ba88f] hover:bg-[#729276] text-white shadow-md shadow-[#8ba88f]/20'
                      : 'bg-[#e5e0d4] text-[#8e8a80] cursor-not-allowed opacity-60'
                  }`}
                  id="btn-verify-recovery-answer"
                >
                  <ShieldCheck size={16} />
                  <span>Verify</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* VIEW 3: SET A NEW PASSWORD */}
        {viewMode === 'recovery_new_pin' && (
          <div className="space-y-5 text-left">
            <div className="flex items-center gap-3">
              <div
                className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                  isNightActive ? 'bg-[#2a1d1b] text-[#8ba88f]' : 'bg-[#dbf3e1] text-[#2c3e2b]'
                }`}
              >
                <KeyRound size={20} />
              </div>
              <div>
                <h3 className="font-bold text-lg leading-tight text-[#2c3e2b] dark:text-[#f4e2c6]">
                  Set a New Password
                </h3>
                <p className={`text-xs mt-0.5 ${isNightActive ? 'text-[#a89284]' : 'text-[#7e8c7d]'}`}>
                  Create a new 4-digit PIN for your settings
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveNewPin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5a6a59]">
                  New 4-Digit PIN
                </label>
                <div className="relative">
                  <input
                    ref={newPinInputRef}
                    type={showNewPin ? 'text' : 'password'}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={4}
                    value={newPin}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                      setNewPin(val);
                      if (newPinError) setNewPinError(null);
                    }}
                    placeholder="e.g. 1234"
                    autoFocus
                    className={`w-full px-4 py-3 rounded-2xl border text-lg tracking-widest font-mono transition-all focus:outline-hidden ${
                      isNightActive
                        ? 'bg-[#221715] border-[#382622] text-[#f4e2c6] focus:border-[#8ba88f]'
                        : 'bg-[#faf8f5] border-[#e5e0d4] text-[#2c3e2b] focus:border-[#8ba88f]'
                    }`}
                    id="input-new-recovery-pin"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPin(!showNewPin)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7e8c7d] hover:text-[#2c3e2b] p-1 cursor-pointer"
                    aria-label={showNewPin ? 'Hide PIN' : 'Show PIN'}
                  >
                    {showNewPin ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5a6a59]">
                  Confirm New 4-Digit PIN
                </label>
                <input
                  type={showNewPin ? 'text' : 'password'}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={4}
                  value={confirmNewPin}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                    setConfirmNewPin(val);
                    if (newPinError) setNewPinError(null);
                  }}
                  placeholder="Re-enter 4-digit PIN"
                  className={`w-full px-4 py-3 rounded-2xl border text-lg tracking-widest font-mono transition-all focus:outline-hidden ${
                    isNightActive
                      ? 'bg-[#221715] border-[#382622] text-[#f4e2c6] focus:border-[#8ba88f]'
                      : 'bg-[#faf8f5] border-[#e5e0d4] text-[#2c3e2b] focus:border-[#8ba88f]'
                  }`}
                  id="input-confirm-new-recovery-pin"
                />
              </div>

              {newPinError && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xs font-semibold text-rose-500 bg-rose-50 dark:bg-rose-950/40 p-2.5 rounded-xl border border-rose-200 dark:border-rose-900/50"
                  id="new-pin-error-message"
                >
                  {newPinError}
                </motion.p>
              )}

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleCancelToLock}
                  className={`py-3 px-4 rounded-2xl font-bold text-xs border transition-all cursor-pointer ${
                    isNightActive
                      ? 'border-[#382622] hover:bg-[#221715] text-[#d4bead]'
                      : 'border-[#e5e0d4] hover:bg-[#faf8f5] text-[#5a6a59]'
                  }`}
                  id="btn-cancel-new-pin"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={newPin.length !== 4 || confirmNewPin.length !== 4}
                  className={`flex-1 py-3 px-5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    newPin.length === 4 && confirmNewPin.length === 4
                      ? 'bg-[#8ba88f] hover:bg-[#729276] text-white shadow-md shadow-[#8ba88f]/20'
                      : 'bg-[#e5e0d4] text-[#8e8a80] cursor-not-allowed opacity-60'
                  }`}
                  id="btn-save-new-pin"
                >
                  <span>Save New Password</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </form>
          </div>
        )}

        {/* VIEW 4: RECOVERY SUCCESS / ACCESS UNLOCKED */}
        {viewMode === 'recovery_success' && (
          <div className="text-center py-4 space-y-4">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', damping: 15, stiffness: 200 }}
              className="w-16 h-16 rounded-full bg-[#dbf3e1] text-[#2c3e2b] mx-auto flex items-center justify-center shadow-md"
            >
              <CheckCircle2 size={36} className="text-[#2c3e2b]" />
            </motion.div>

            <div className="space-y-1.5">
              <h3 className="font-bold text-xl text-[#2c3e2b] dark:text-[#f4e2c6]">
                Password Reset Successfully!
              </h3>
              <p className="text-xs text-[#5a6a59] dark:text-[#a89284] max-w-xs mx-auto leading-relaxed">
                Your settings password has been updated. You now have access to your settings.
              </p>
            </div>

            <div className="pt-3">
              <button
                type="button"
                onClick={() => onUnlockSuccess()}
                className="w-full py-3 px-6 rounded-2xl font-bold text-sm bg-[#8ba88f] hover:bg-[#729276] text-white transition-all cursor-pointer shadow-md shadow-[#8ba88f]/20"
                id="btn-access-settings-after-recovery"
              >
                Continue to Settings
              </button>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

