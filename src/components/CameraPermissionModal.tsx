import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Camera, Smartphone, Check, ArrowRight, CheckCircle, X, Shield, Image, Clock, Folder } from 'lucide-react';

interface CameraPermissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPermissionGranted: () => void;
  permissionType?: 'camera' | 'gallery' | 'both';
}

export default function CameraPermissionModal({
  isOpen,
  onClose,
  onPermissionGranted,
  permissionType = 'both',
}: CameraPermissionModalProps) {
  const [modalStep, setModalStep] = useState<number>(1);

  if (!isOpen) return null;

  const simulateGrantPermission = () => {
    setModalStep(2); // Loading step
    setTimeout(() => {
      onPermissionGranted();
      setModalStep(3); // Success step
    }, 1200);
  };

  const handleFinish = () => {
    setModalStep(1);
    onClose();
  };

  const isGalleryOnly = permissionType === 'gallery';
  const isCameraOnly = permissionType === 'camera';

  return (
    <div className="fixed inset-0 bg-[#2c3e2b]/55 backdrop-blur-md flex items-center justify-center p-4 z-50 select-none" id="camera-permission-modal">
      <motion.div
        initial={{ scale: 0.95, y: 15, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.95, y: 15, opacity: 0 }}
        className="bg-[#fbfaf5] w-full max-w-md rounded-[32px] border border-[#edeae1] shadow-2xl p-6 sm:p-7 space-y-5 relative overflow-hidden"
      >
        {/* Absolute Close X Button */}
        <button
          onClick={handleFinish}
          className="absolute top-4 right-4 p-1.5 rounded-full transition-colors cursor-pointer z-10 text-[#aba595] hover:text-[#2c3e2b] hover:bg-[#ede9dc]"
          title="Close"
          id="btn-close-camera-permission"
        >
          <X size={18} />
        </button>

        {/* Soothing background blob */}
        <div className="absolute -right-12 -top-12 w-32 h-32 bg-[#e6ede8] rounded-full filter blur-2xl opacity-40" />

        {/* HEADER */}
        <div className="flex items-center gap-3 border-b border-[#f1ede4] pb-4">
          <div className="w-11 h-11 bg-[#e6ede8] rounded-2xl flex items-center justify-center text-[#58735c] shrink-0">
            {isGalleryOnly ? (
              <Image size={22} />
            ) : isCameraOnly ? (
              <Camera size={22} />
            ) : (
              <Folder size={22} />
            )}
          </div>
          <div>
            <h4 className="font-bold text-sm text-[#2c3e2b]">
              {isGalleryOnly
                ? 'Device Gallery Access Guide'
                : isCameraOnly
                ? 'Camera Access Setup Guide'
                : 'Camera & Gallery Access Guide'}
            </h4>
            <p className="text-[10px] text-[#7e8c7d] font-semibold uppercase tracking-wider flex items-center gap-1">
              <Smartphone size={10} /> Android System Permissions
            </p>
          </div>
        </div>

        {/* STEP 1: EXPLANATION AND SYSTEM STEPS */}
        {modalStep === 1 && (
          <div className="space-y-4" id="camera-permission-step-1">
            <div className="space-y-2">
              <p className="text-xs text-[#5a6a59] leading-relaxed">
                {isGalleryOnly
                  ? 'Android security models require explicit permission to access your photo gallery so you can choose existing images for "Before" and "After" task progress.'
                  : isCameraOnly
                  ? 'Android security models require explicit permission to access your camera for snapping optional "Before" and "After" photos of your chores.'
                  : 'Android security models require explicit permission to access your camera and photo gallery for capturing or uploading optional "Before" and "After" task progress photos.'}
              </p>

              {/* REQUIRED NOTE DISCLOSURE */}
              <div className="bg-[#fffcf3] p-3.5 rounded-2xl border border-[#f5ece1] flex items-start gap-2.5 text-[11px] text-[#7c6359]">
                <Clock size={18} className="shrink-0 mt-0.5 text-[#d98a6c]" />
                <div className="space-y-1">
                  <p className="font-extrabold text-[#2c3e2b] text-[11.5px]">Important Storage & Cleanup Note:</p>
                  <p className="leading-relaxed text-[#5a6a59] text-[11px]">
                    Any photo you add here — whether newly taken or selected from your gallery — will be automatically deleted from Gentle Reminder after one week unless you mark it to keep. This only deletes the copy inside the app; if you selected a photo from your gallery, the original on your device is never affected. Remember to save or mark "Keep this photo" on anything you want to hold onto.
                  </p>
                </div>
              </div>
              
              <div className="bg-[#f6fbf7] p-3 rounded-2xl border border-[#d6e2d8] flex items-start gap-2 text-[11px] text-[#58735c]">
                <Shield size={16} className="shrink-0 mt-0.5 text-[#8ba88f]" />
                <p className="leading-snug">
                  <strong>100% Private & Local:</strong> Photos added to Gentle Reminder stay exclusively on your local device. Nothing is ever uploaded to any cloud server or external service.
                </p>
              </div>
            </div>

            {/* Android-like visual instruction flow list */}
            <div className="space-y-2.5 bg-[#ede9dc]/40 p-3.5 rounded-2xl border border-[#edeae1]">
              <div className="flex items-start gap-2.5 text-xs text-[#2c3e2b]">
                <span className="w-5 h-5 bg-[#8ba88f] text-white rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">1</span>
                <p className="leading-relaxed font-semibold">
                  Tap <strong className="text-[#c27052]">"Simulate Settings Link"</strong> below to open system permissions.
                </p>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-[#2c3e2b]">
                <span className="w-5 h-5 bg-[#8ba88f] text-white rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">2</span>
                <p className="leading-relaxed font-semibold">
                  Select <strong className="text-[#8ba88f]">"Gentle Reminder"</strong> from your application list.
                </p>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-[#2c3e2b]">
                <span className="w-5 h-5 bg-[#8ba88f] text-white rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">3</span>
                <p className="leading-relaxed font-semibold">
                  Allow <strong className="text-[#8ba88f]">{isGalleryOnly ? 'Photos and Videos' : 'Camera & Photos'}</strong> access.
                </p>
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={handleFinish}
                className="flex-1 py-3 bg-[#f0ede4] hover:bg-[#ede9dc] text-[#5a6a59] text-xs font-bold rounded-xl transition-all cursor-pointer text-center"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={simulateGrantPermission}
                className="flex-1 py-3 bg-[#8ba88f] hover:bg-[#6b846f] text-white text-xs font-bold rounded-xl transition-all cursor-pointer text-center shadow-2xs"
                id="btn-simulate-camera-permission"
              >
                Simulate Settings Link
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: SIMULATING / LOADING */}
        {modalStep === 2 && (
          <div className="py-8 text-center space-y-4" id="camera-permission-step-2">
            <div className="w-12 h-12 border-4 border-[#8ba88f] border-t-transparent rounded-full animate-spin mx-auto" />
            <div className="space-y-1">
              <p className="text-xs font-bold text-[#2c3e2b]">Opening Permission Panel...</p>
              <p className="text-[10px] text-[#7e8c7d]">Configuring local device media access</p>
            </div>
          </div>
        )}

        {/* STEP 3: SUCCESS STATE */}
        {modalStep === 3 && (
          <div className="py-4 text-center space-y-5" id="camera-permission-step-3">
            <div className="flex justify-center">
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                className="w-14 h-14 bg-[#e6ede8] text-[#8ba88f] rounded-full flex items-center justify-center"
              >
                <CheckCircle size={32} className="stroke-[2.5px]" />
              </motion.div>
            </div>

            <div className="space-y-1 max-w-xs mx-auto">
              <p className="text-sm font-extrabold text-[#2c3e2b]">Media Permission Granted!</p>
              <p className="text-[11px] text-[#5a6a59] leading-relaxed">
                Gentle Reminder is ready to snap or select Before & After photos to celebrate your progress visually and privately.
              </p>
            </div>

            <button
              type="button"
              onClick={handleFinish}
              className="w-full py-3 bg-[#2c3e2b] hover:bg-black text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
              id="btn-close-camera-permission-wizard"
            >
              Continue
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}

