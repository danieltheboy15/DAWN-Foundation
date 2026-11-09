import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ArrowRight, Calendar, Clock, Sparkles } from 'lucide-react';

interface GalaPopupProps {
  delayMs?: number;
  onNavigateToGala?: () => void;
}

export default function GalaPopup({ delayMs = 7000, onNavigateToGala }: GalaPopupProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  useEffect(() => {
    // Clear any previous session suppression so the popup reliably appears for the user
    try {
      sessionStorage.removeItem('dawn_has_seen_gala_popup');
    } catch (_e) {}

    const timer = setTimeout(() => {
      setIsOpen(true);
    }, delayMs);

    return () => clearTimeout(timer);
  }, [delayMs]);

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleViewMore = () => {
    setIsOpen(false);
    if (onNavigateToGala) {
      onNavigateToGala();
    } else {
      window.location.href = '/gala';
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto">
          {/* Backdrop overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-brand-green-950/80 backdrop-blur-xs cursor-pointer"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ scale: 0.94, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.94, y: 24, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="bg-brand-green-950 text-white w-full max-w-lg rounded-3xl shadow-2xl border border-brand-gold-500/30 overflow-hidden relative z-10 p-7 sm:p-9 my-auto"
          >
            {/* Ambient lighting glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-brand-gold-500/10 rounded-full blur-3xl pointer-events-none" />

            {/* Close button */}
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 p-2 text-brand-green-300 hover:text-white rounded-full hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Close gala announcement"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative z-10 space-y-6">
              
              {/* Header Title & Tagline */}
              <div className="space-y-3">
                <span className="text-brand-gold-400 font-mono text-xs uppercase tracking-widest font-semibold block">
                  Inaugural Gala Announcement
                </span>
                
                <h3 className="font-serif text-3xl sm:text-4xl font-black text-white leading-tight">
                  The Light We Carry
                </h3>

                <p className="text-sm sm:text-base text-brand-gold-200 font-serif italic">
                  Rooted in Legacy. Rising in Purpose.
                </p>

                <p className="text-xs sm:text-sm text-brand-green-100 leading-relaxed font-light pt-1">
                  You are warmly invited to celebrate heritage, hope, and community transformation at the DAWN Foundation Inaugural Gala on <strong>Saturday, December 5, 2026</strong>.
                </p>
              </div>

              {/* Event Quick Details */}
              <div className="grid grid-cols-2 gap-3 py-3 px-4 rounded-xl bg-white/5 border border-white/10 text-xs">
                <div>
                  <span className="text-brand-gold-400 font-mono uppercase text-[10px] block mb-0.5">Date & Time</span>
                  <span className="font-semibold text-white">Dec 5, 2026 • 6:00 PM</span>
                </div>
                <div>
                  <span className="text-brand-gold-400 font-mono uppercase text-[10px] block mb-0.5">Attire</span>
                  <span className="font-semibold text-white">Black Tie & Cultural</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={handleViewMore}
                  className="w-full sm:flex-1 py-3.5 px-6 rounded-xl bg-gradient-to-r from-brand-gold-500 to-brand-gold-600 hover:from-brand-gold-400 hover:to-brand-gold-500 text-brand-green-950 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg flex items-center justify-center space-x-2 hover:scale-[1.01]"
                >
                  <span>View Gala Information</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full sm:w-auto py-3.5 px-5 rounded-xl bg-white/10 hover:bg-white/15 text-brand-green-200 hover:text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>

            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
