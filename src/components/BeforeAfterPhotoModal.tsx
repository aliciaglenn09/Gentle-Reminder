import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Upload, X, Check, Bookmark, Calendar, ArrowRight, RefreshCw, Trash2, Columns, Sliders, ShieldCheck, Clock, Sparkles, Image } from 'lucide-react';
import { Chore } from '../types';

interface BeforeAfterPhotoModalProps {
  isOpen: boolean;
  onClose: () => void;
  chore: Chore;
  captureType?: 'before' | 'after' | 'view'; // whether we're snapping before, snapping after, or viewing comparison
  onSavePhoto: (type: 'before' | 'after', dataUrl: string) => void;
  onToggleKeepPhotoPair: (keep: boolean) => void;
  onRemovePhotoPair?: () => void;
  cameraPermissionEnabled?: boolean;
  galleryPermissionEnabled?: boolean;
  onRequestPermission?: (type: 'camera' | 'gallery') => void;
}

export default function BeforeAfterPhotoModal({
  isOpen,
  onClose,
  chore,
  captureType = 'view',
  onSavePhoto,
  onToggleKeepPhotoPair,
  onRemovePhotoPair,
  cameraPermissionEnabled = false,
  galleryPermissionEnabled = false,
  onRequestPermission,
}: BeforeAfterPhotoModalProps) {
  const [activeTab, setActiveTab] = useState<'capture' | 'view'>(
    captureType === 'view' ? 'view' : 'capture'
  );
  const [photoTypeToSnap, setPhotoTypeToSnap] = useState<'before' | 'after'>(
    captureType === 'after' ? 'after' : 'before'
  );

  // Comparison view mode: 'side-by-side' | 'slider'
  const [viewMode, setViewMode] = useState<'side-by-side' | 'slider'>('side-by-side');
  const [sliderPosition, setSliderPosition] = useState<number>(50);

  // Live camera stream state
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const handleStartCameraClicked = async () => {
    let hasCam = cameraPermissionEnabled || localStorage.getItem('gentle_reminder_camera_permission') === 'true';
    if (!hasCam && typeof navigator !== 'undefined' && navigator.permissions?.query) {
      try {
        const res = await navigator.permissions.query({ name: 'camera' as any });
        if (res.state === 'granted') {
          hasCam = true;
          localStorage.setItem('gentle_reminder_camera_permission', 'true');
        }
      } catch (e) {}
    }

    if (!hasCam && onRequestPermission) {
      onRequestPermission('camera');
      return;
    }
    startCamera();
  };

  const handleSelectGalleryClicked = () => {
    const hasGal = galleryPermissionEnabled || localStorage.getItem('gentle_reminder_gallery_permission') === 'true';
    if (!hasGal && onRequestPermission) {
      onRequestPermission('gallery');
      return;
    }
    galleryInputRef.current?.click();
  };

  useEffect(() => {
    if (isOpen) {
      if (captureType === 'view') {
        setActiveTab('view');
      } else {
        setActiveTab('capture');
        setPhotoTypeToSnap(captureType);
      }
    } else {
      stopCamera();
    }
  }, [isOpen, captureType]);

  const startCamera = async () => {
    setCameraError(null);
    try {
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 960 } },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
      localStorage.setItem('gentle_reminder_camera_permission', 'true');
    } catch (err: any) {
      console.warn("Unable to access live webcam stream:", err);
      setCameraError("Live camera preview not available. You can easily pick or take a photo using your file launcher below.");
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const snapLivePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    const v = videoRef.current;
    canvas.width = v.videoWidth || 800;
    canvas.height = v.videoHeight || 600;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.75);
      stopCamera();
      onSavePhoto(photoTypeToSnap, dataUrl);
      setActiveTab('view');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 1000;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.75);
          stopCamera();
          onSavePhoto(photoTypeToSnap, dataUrl);
          setActiveTab('view');
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  if (!isOpen) return null;

  const hasBefore = !!chore.beforePhoto;
  const hasAfter = !!chore.afterPhoto;

  return (
    <div className="fixed inset-0 bg-black/65 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 z-50 select-none overflow-y-auto" id="before-after-photo-modal">
      <motion.div
        initial={{ scale: 0.95, y: 15, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.95, y: 15, opacity: 0 }}
        className="bg-[#fbfaf5] w-full max-w-lg rounded-[32px] border border-[#edeae1] shadow-2xl p-5 sm:p-6 space-y-5 relative overflow-hidden my-auto max-h-[92vh] flex flex-col"
      >
        {/* Close Button */}
        <button
          onClick={() => {
            stopCamera();
            onClose();
          }}
          className="absolute top-4 right-4 p-1.5 rounded-full transition-colors cursor-pointer z-20 text-[#aba595] hover:text-[#2c3e2b] hover:bg-[#ede9dc]"
          title="Close"
          id="btn-close-photo-modal"
        >
          <X size={18} />
        </button>

        {/* Modal Header */}
        <div className="space-y-1 pr-8 shrink-0">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#7e8c7d]">
            <Camera size={14} className="text-[#8ba88f]" />
            <span>Before & After Transformation</span>
          </div>
          <h3 className="text-base font-extrabold text-[#2c3e2b] leading-tight">
            "{chore.text}"
          </h3>
        </div>

        {/* Tab Selection if photos exist */}
        {(hasBefore || hasAfter) && (
          <div className="flex bg-[#ede9dc]/60 p-1 rounded-full gap-1 shrink-0">
            <button
              onClick={() => {
                stopCamera();
                setActiveTab('view');
              }}
              className={`flex-1 py-1.5 text-xs font-bold rounded-full transition-all cursor-pointer ${
                activeTab === 'view'
                  ? 'bg-white text-[#2c3e2b] shadow-3xs'
                  : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
              }`}
            >
              View Comparison
            </button>
            <button
              onClick={() => {
                setActiveTab('capture');
              }}
              className={`flex-1 py-1.5 text-xs font-bold rounded-full transition-all cursor-pointer ${
                activeTab === 'capture'
                  ? 'bg-white text-[#2c3e2b] shadow-3xs'
                  : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
              }`}
            >
              Snap / Update Photo
            </button>
          </div>
        )}

        {/* MODE 1: CAPTURE PHOTO */}
        {activeTab === 'capture' && (
          <div className="space-y-4 overflow-y-auto pr-1 flex-1" id="photo-capture-section">
            <div className="flex justify-between items-center bg-[#f0ede4] p-2 rounded-2xl">
              <span className="text-xs font-bold text-[#5a6a59] px-2">
                Capturing {photoTypeToSnap === 'before' ? 'BEFORE' : 'AFTER'} photo
              </span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => {
                    stopCamera();
                    setPhotoTypeToSnap('before');
                  }}
                  className={`px-3 py-1 rounded-xl text-[11px] font-bold cursor-pointer transition-all ${
                    photoTypeToSnap === 'before'
                      ? 'bg-[#8ba88f] text-white shadow-3xs'
                      : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
                  }`}
                >
                  Before
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopCamera();
                    setPhotoTypeToSnap('after');
                  }}
                  className={`px-3 py-1 rounded-xl text-[11px] font-bold cursor-pointer transition-all ${
                    photoTypeToSnap === 'after'
                      ? 'bg-[#d98a6c] text-white shadow-3xs'
                      : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
                  }`}
                >
                  After
                </button>
              </div>
            </div>

            {/* Camera Viewfinder / Preview */}
            <div className="relative bg-[#fbfaf5] dark:bg-[#1c1210] border border-[#edeae1] dark:border-[#523832] rounded-2xl overflow-hidden min-h-[220px] flex items-center justify-center text-[#7e8c7d] dark:text-[#fceee0]">
              {cameraActive ? (
                <div className="relative w-full h-full flex items-center justify-center">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full h-64 object-cover"
                  />
                  <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-3">
                    <button
                      type="button"
                      onClick={snapLivePhoto}
                      className="px-5 py-2.5 bg-[#8ba88f] hover:bg-[#6b846f] text-white font-bold text-xs rounded-full shadow-lg flex items-center gap-1.5 cursor-pointer"
                    >
                      <Camera size={16} />
                      <span>Snap {photoTypeToSnap.toUpperCase()} Photo</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-5 sm:p-6 w-full space-y-4">
                  <div className="text-center space-y-1">
                    <p className="text-xs font-bold text-[#2c3e2b] dark:text-[#f4e2c6]">
                      Add {photoTypeToSnap.toUpperCase()} Photo for "{chore.text}"
                    </p>
                    <p className="text-[11px] text-[#7e8c7d] dark:text-[#fceee0] max-w-xs mx-auto leading-relaxed">
                      Take a new photo with your camera or select an existing image from your gallery.
                    </p>
                  </div>

                  {cameraError && (
                    <p className="text-[11px] text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/60 p-2.5 rounded-xl border border-amber-200 dark:border-amber-900/40 text-center">
                      {cameraError}
                    </p>
                  )}

                  {/* SIDE-BY-SIDE CHOICE CARDS */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {/* Option 1: Live Camera */}
                    <button
                      type="button"
                      onClick={handleStartCameraClicked}
                      className="p-4 bg-[#8ba88f] hover:bg-[#6b846f] text-white rounded-2xl transition-all flex flex-col items-center justify-center text-center gap-2 cursor-pointer shadow-sm group"
                      id="btn-take-photo-camera"
                    >
                      <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Camera size={20} />
                      </div>
                      <div>
                        <p className="text-xs font-extrabold">Take Photo with Camera</p>
                        <p className="text-[10px] opacity-85 font-medium mt-0.5">Live camera viewfinder</p>
                      </div>
                    </button>

                    {/* Option 2: Device Gallery */}
                    <button
                      type="button"
                      onClick={handleSelectGalleryClicked}
                      className="p-4 bg-[#f1ede4] hover:bg-[#ede9dc] dark:bg-[#251816] dark:hover:bg-[#2d1e1b] text-[#2c3e2b] dark:text-[#f4e2c6] border border-[#edeae1] dark:border-[#3a2825] rounded-2xl transition-all flex flex-col items-center justify-center text-center gap-2 cursor-pointer shadow-sm group"
                      id="btn-select-gallery-photo"
                    >
                      <div className="w-10 h-10 rounded-full bg-white/60 dark:bg-[#32201d] flex items-center justify-center text-[#8ba88f] group-hover:scale-110 transition-transform">
                        <Image size={20} />
                      </div>
                      <div>
                        <p className="text-xs font-extrabold">Select from Device Gallery</p>
                        <p className="text-[10px] text-[#7e8c7d] dark:text-[#fceee0] font-medium mt-0.5">Choose existing image</p>
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Hidden Gallery Input (without forced capture attribute so device photo picker opens) */}
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            {/* Hidden Camera Fallback Input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />

            {/* Skippable Action Bar */}
            <div className="pt-2 flex flex-col sm:flex-row gap-2 justify-between items-center border-t border-[#f1ede4]">
              <p className="text-[11px] text-[#7e8c7d] italic">
                Photos are 100% optional — skip anytime if device isn't handy!
              </p>
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  onClose();
                }}
                className="w-full sm:w-auto px-4 py-2 bg-[#ede9dc] hover:bg-[#e4decb] text-[#5a6a59] text-xs font-bold rounded-xl cursor-pointer"
              >
                Skip for now
              </button>
            </div>
          </div>
        )}

        {/* MODE 2: COMPARISON VIEW */}
        {activeTab === 'view' && (
          <div className="space-y-4 overflow-y-auto pr-1 flex-1" id="photo-comparison-section">
            {/* Toggle view mode: Side-by-Side vs Slider */}
            {hasBefore && hasAfter && (
              <div className="flex justify-between items-center bg-[#f0ede4]/80 p-2 rounded-2xl">
                <span className="text-[11px] font-bold text-[#5a6a59] flex items-center gap-1">
                  <Sparkles size={12} className="text-[#8ba88f]" /> Comparison View
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => setViewMode('side-by-side')}
                    className={`px-2.5 py-1 rounded-xl text-[10px] font-bold cursor-pointer transition-all flex items-center gap-1 ${
                      viewMode === 'side-by-side'
                        ? 'bg-white text-[#2c3e2b] shadow-3xs'
                        : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
                    }`}
                  >
                    <Columns size={12} />
                    <span>Side-by-Side</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('slider')}
                    className={`px-2.5 py-1 rounded-xl text-[10px] font-bold cursor-pointer transition-all flex items-center gap-1 ${
                      viewMode === 'slider'
                        ? 'bg-white text-[#2c3e2b] shadow-3xs'
                        : 'text-[#7e8c7d] hover:text-[#2c3e2b]'
                    }`}
                  >
                    <Sliders size={12} />
                    <span>Interactive Slider</span>
                  </button>
                </div>
              </div>
            )}

            {/* SIDE-BY-SIDE DISPLAY */}
            {viewMode === 'side-by-side' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* BEFORE IMAGE CARD */}
                <div className="bg-white rounded-2xl border border-[#edeae1] p-3 space-y-2">
                  <div className="flex justify-between items-center text-[10px] font-extrabold uppercase tracking-wider text-[#7e8c7d]">
                    <span className="bg-[#e6ede8] text-[#58735c] px-2 py-0.5 rounded-full">BEFORE</span>
                    {chore.beforePhotoTakenAt && (
                      <span className="text-[9px] text-[#aba595]">
                        {new Date(chore.beforePhotoTakenAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>

                  {chore.beforePhoto ? (
                    <div className="relative aspect-4/3 rounded-xl overflow-hidden bg-stone-100 group">
                      <img
                        src={chore.beforePhoto}
                        alt="Before task"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="aspect-4/3 rounded-xl bg-[#fbfaf5] border border-dashed border-[#edeae1] flex flex-col items-center justify-center p-4 text-center space-y-2">
                      <Camera size={24} className="text-[#aba595]" />
                      <p className="text-[11px] text-[#7e8c7d]">No Before photo taken</p>
                      <button
                        type="button"
                        onClick={() => {
                          setPhotoTypeToSnap('before');
                          setActiveTab('capture');
                        }}
                        className="px-3 py-1 bg-[#8ba88f] text-white text-[10px] font-bold rounded-lg cursor-pointer"
                      >
                        Add Before Photo
                      </button>
                    </div>
                  )}
                </div>

                {/* AFTER IMAGE CARD */}
                <div className="bg-white rounded-2xl border border-[#edeae1] p-3 space-y-2">
                  <div className="flex justify-between items-center text-[10px] font-extrabold uppercase tracking-wider text-[#7e8c7d]">
                    <span className="bg-[#fbe9e2] text-[#c27052] px-2 py-0.5 rounded-full">AFTER</span>
                    {chore.afterPhotoTakenAt && (
                      <span className="text-[9px] text-[#aba595]">
                        {new Date(chore.afterPhotoTakenAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>

                  {chore.afterPhoto ? (
                    <div className="relative aspect-4/3 rounded-xl overflow-hidden bg-stone-100 group">
                      <img
                        src={chore.afterPhoto}
                        alt="After task"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="aspect-4/3 rounded-xl bg-[#fbfaf5] border border-dashed border-[#edeae1] flex flex-col items-center justify-center p-4 text-center space-y-2">
                      <Camera size={24} className="text-[#aba595]" />
                      <p className="text-[11px] text-[#7e8c7d]">No After photo taken yet</p>
                      <button
                        type="button"
                        onClick={() => {
                          setPhotoTypeToSnap('after');
                          setActiveTab('capture');
                        }}
                        className="px-3 py-1 bg-[#d98a6c] text-white text-[10px] font-bold rounded-lg cursor-pointer"
                      >
                        Snap After Photo
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* INTERACTIVE SLIDER COMPARISON */}
            {viewMode === 'slider' && hasBefore && hasAfter && (
              <div className="space-y-2">
                <div className="relative aspect-4/3 rounded-2xl overflow-hidden bg-stone-900 border border-[#edeae1] select-none touch-none">
                  {/* Underneath image: BEFORE */}
                  <img
                    src={chore.beforePhoto}
                    alt="Before"
                    className="absolute inset-0 w-full h-full object-cover"
                  />

                  {/* Overlaid image: AFTER (clipped by slider handle position) */}
                  <div
                    className="absolute inset-0 overflow-hidden"
                    style={{ width: `${sliderPosition}%` }}
                  >
                    <img
                      src={chore.afterPhoto}
                      alt="After"
                      className="absolute inset-0 h-full max-w-none object-cover"
                      style={{ width: '100%', height: '100%' }}
                    />
                  </div>

                  {/* Vertical Divider Line */}
                  <div
                    className="absolute top-0 bottom-0 w-1 bg-white shadow-xl cursor-ew-resize flex items-center justify-center z-10"
                    style={{ left: `${sliderPosition}%` }}
                  >
                    <div className="w-7 h-7 rounded-full bg-white text-[#2c3e2b] shadow-md flex items-center justify-center text-[10px] font-extrabold border border-stone-200">
                      ⇄
                    </div>
                  </div>

                  {/* On-image Badges */}
                  <span className="absolute top-3 left-3 bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur-xs">
                    AFTER
                  </span>
                  <span className="absolute top-3 right-3 bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur-xs">
                    BEFORE
                  </span>
                </div>

                {/* Range Slider Control */}
                <div className="flex items-center gap-3 px-1 pt-1">
                  <span className="text-[10px] font-bold text-[#c27052]">AFTER</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={sliderPosition}
                    onChange={(e) => setSliderPosition(Number(e.target.value))}
                    className="flex-1 h-2 bg-[#ede9dc] rounded-lg appearance-none cursor-pointer accent-[#8ba88f]"
                  />
                  <span className="text-[10px] font-bold text-[#58735c]">BEFORE</span>
                </div>
              </div>
            )}

            {/* REQUIREMENT 5: CLEAR VISIBLE KEEP THIS PHOTO OPTION & ARCHIVE STATUS */}
            <div className="bg-white p-4 rounded-2xl border border-[#edeae1] space-y-3 shadow-3xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#2c3e2b]">
                    <Bookmark size={14} className={chore.keepPhotoPair ? 'text-[#8ba88f] fill-[#8ba88f]' : 'text-[#aba595]'} />
                    <span>Weekly Cleanup Protection</span>
                  </div>
                  <p className="text-[11px] text-[#7e8c7d]">
                    By default, photo pairs are auto-deleted during the weekly compilation to keep storage light.
                  </p>
                </div>

                {/* Prominent Labeled Toggle Button */}
                <button
                  type="button"
                  onClick={() => onToggleKeepPhotoPair(!chore.keepPhotoPair)}
                  className={`px-4 py-2 rounded-full font-bold text-xs transition-all cursor-pointer flex items-center gap-1.5 shrink-0 border ${
                    chore.keepPhotoPair
                      ? 'bg-[#dbf3e1] text-[#2c3e2b] border-[#8ba88f] shadow-3xs'
                      : 'bg-[#fbfaf5] text-[#5a6a59] border-[#edeae1] hover:border-[#8ba88f]'
                  }`}
                  id="btn-keep-photo-pair"
                >
                  <Bookmark size={14} className={chore.keepPhotoPair ? 'fill-[#2c3e2b]' : 'text-[#7e8c7d]'} />
                  <span>
                    {chore.keepPhotoPair ? '✓ Kept in Archive' : 'Keep this photo'}
                  </span>
                </button>
              </div>

              {/* Explicit status badge box */}
              <div className={`p-3 rounded-xl text-[11px] font-medium leading-relaxed flex items-start gap-2 border ${
                chore.keepPhotoPair
                  ? 'bg-[#f6fbf7] border-[#d6e2d8] text-[#3c523e]'
                  : 'bg-[#fffdf9] border-[#f5ece1] text-[#7c6359]'
              }`}>
                {chore.keepPhotoPair ? (
                  <>
                    <ShieldCheck size={16} className="text-[#8ba88f] shrink-0 mt-0.5" />
                    <p>
                      <strong>Saved in Archive:</strong> This photo pair will be saved permanently and excluded from weekly automatic deletion.
                    </p>
                  </>
                ) : (
                  <>
                    <Clock size={16} className="text-[#d98a6c] shrink-0 mt-0.5" />
                    <p>
                      <strong>Scheduled for weekly cleanup:</strong> This temporary photo pair will be automatically cleared during the weekly cleanup (in 7 days) unless marked to keep.
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex flex-wrap gap-2 justify-between items-center pt-2 border-t border-[#f1ede4]">
              {onRemovePhotoPair && (
                <button
                  type="button"
                  onClick={() => {
                    if (confirm("Remove these photos from this task?")) {
                      onRemovePhotoPair();
                      onClose();
                    }
                  }}
                  className="px-3 py-1.5 text-xs font-semibold text-[#c27052] hover:bg-[#fff5f0] rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                >
                  <Trash2 size={13} />
                  <span>Delete Photos</span>
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 bg-[#2c3e2b] hover:bg-black text-white text-xs font-bold rounded-full transition-all cursor-pointer ml-auto"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
