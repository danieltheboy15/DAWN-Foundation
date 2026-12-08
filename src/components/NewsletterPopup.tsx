import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Mail, Phone, User, CheckCircle, ArrowRight, ExternalLink } from 'lucide-react';
import { submitToFormEndpoint } from '../config';

interface NewsletterPopupProps {
  delayMs?: number;
}

export default function NewsletterPopup({ delayMs = 7000 }: NewsletterPopupProps) {
  const ZEFFY_TICKETING_URL = "https://www.zeffy.com/en-US/ticketing/inaugural-fundraising-gala-2";
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
  });

  useEffect(() => {
    // Clear any previous session suppression so the popup reliably appears for the user
    try {
      sessionStorage.removeItem('dawn_has_seen_newsletter_popup');
    } catch (_e) {}

    const timer = setTimeout(() => {
      setIsOpen(true);
    }, delayMs);

    return () => clearTimeout(timer);
  }, [delayMs]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const result = await submitToFormEndpoint(
        {
          'First Name': formData.firstName,
          'Last Name': formData.lastName,
          'Phone Number': formData.phone,
          'Email Address': formData.email,
          'Inquiry / Registration Type': 'Stay Connected & Community Updates',
          'Submission Source': 'Website Welcome Contact Form Popup'
        },
        {
          subject: `DAWN Foundation: New Contact Form Submission from ${formData.firstName} ${formData.lastName}`,
          replyTo: formData.email
        }
      );

      if (!result.success) {
        setSubmitError(result.message || 'Unable to submit form right now. Please try again.');
        return;
      }

      setIsSuccess(true);
    } catch (_err) {
      setSubmitError('Unable to submit form right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openZeffy = () => {
    window.open(ZEFFY_TICKETING_URL, '_blank', 'noopener,noreferrer');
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
            className="fixed inset-0 bg-brand-green-950/75 backdrop-blur-xs cursor-pointer"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ scale: 0.95, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 20, opacity: 0 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-brand-green-150 overflow-hidden relative z-10 p-6 sm:p-8 my-auto"
          >
            {/* Close button */}
            <button
              onClick={handleClose}
              className="absolute top-4 right-4 p-2 text-brand-green-400 hover:text-brand-green-900 rounded-full hover:bg-brand-green-50 transition-colors cursor-pointer"
              aria-label="Close form"
            >
              <X className="h-5 w-5" />
            </button>

            <AnimatePresence mode="wait">
              {!isSuccess ? (
                <motion.div
                  key="form-view"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  {/* Heading & Community Invitation */}
                  <div className="space-y-2 pr-6">
                    <span className="text-brand-gold-600 font-bold text-xs uppercase tracking-widest font-mono block">
                      Stay Connected · DAWN Foundation
                    </span>
                    <h3 className="font-serif font-black text-2xl text-brand-green-900 leading-tight">
                      The Light We Carry
                    </h3>
                    <p className="text-xs sm:text-sm text-brand-green-700 leading-relaxed font-light">
                      Join our community of heritage, hope, and transformation. Enter your details to receive foundation impact stories, outreach announcements, and sponsorship updates.
                    </p>
                  </div>

                  {/* Form */}
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* First Name */}
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-brand-green-900 uppercase font-mono tracking-wide">First Name</label>
                        <div className="relative">
                          <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-green-400" />
                          <input
                            type="text"
                            name="firstName"
                            required
                            value={formData.firstName}
                            onChange={handleInputChange}
                            placeholder="John"
                            className="w-full pl-10 pr-4 py-2.5 bg-brand-beige-50 border border-brand-green-150 rounded-xl text-sm focus:outline-none focus:border-brand-gold-500 focus:bg-white text-brand-green-950"
                          />
                        </div>
                      </div>

                      {/* Last Name */}
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-brand-green-900 uppercase font-mono tracking-wide">Last Name</label>
                        <div className="relative">
                          <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-green-400" />
                          <input
                            type="text"
                            name="lastName"
                            required
                            value={formData.lastName}
                            onChange={handleInputChange}
                            placeholder="Doe"
                            className="w-full pl-10 pr-4 py-2.5 bg-brand-beige-50 border border-brand-green-150 rounded-xl text-sm focus:outline-none focus:border-brand-gold-500 focus:bg-white text-brand-green-950"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Email */}
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-brand-green-900 uppercase font-mono tracking-wide">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-green-400" />
                        <input
                          type="email"
                          name="email"
                          required
                          value={formData.email}
                          onChange={handleInputChange}
                          placeholder="john.doe@example.com"
                          className="w-full pl-10 pr-4 py-2.5 bg-brand-beige-50 border border-brand-green-150 rounded-xl text-sm focus:outline-none focus:border-brand-gold-500 focus:bg-white text-brand-green-950"
                        />
                      </div>
                    </div>

                    {/* Phone Number */}
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-brand-green-900 uppercase font-mono tracking-wide">Phone Number</label>
                      <div className="relative">
                        <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-green-400" />
                        <input
                          type="tel"
                          name="phone"
                          required
                          value={formData.phone}
                          onChange={handleInputChange}
                          placeholder="+1 (555) 000-0000"
                          className="w-full pl-10 pr-4 py-2.5 bg-brand-beige-50 border border-brand-green-150 rounded-xl text-sm focus:outline-none focus:border-brand-gold-500 focus:bg-white text-brand-green-950"
                        />
                      </div>
                    </div>

                    {submitError && (
                      <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
                        {submitError}
                      </div>
                    )}

                    {/* Dual Action: Submit Inquiry & Direct Zeffy Link */}
                    <div className="pt-2 space-y-2.5">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-3.5 rounded-xl bg-brand-green-800 hover:bg-brand-green-900 text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer text-center disabled:opacity-50 flex items-center justify-center space-x-2 shadow-sm"
                      >
                        {isSubmitting ? (
                          <span>Submitting...</span>
                        ) : (
                          <span>Keep In Touch &amp; Receive Updates</span>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={openZeffy}
                        className="w-full py-3 rounded-xl bg-brand-gold-500 hover:bg-brand-gold-600 text-brand-green-950 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center space-x-2"
                      >
                        <span>Support or Sponsor on Zeffy</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </form>
                </motion.div>
              ) : (
                <motion.div
                  key="success-view"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center py-6 space-y-4"
                >
                  <div className="inline-flex p-3 bg-brand-green-500/10 text-brand-green-700 rounded-full">
                    <CheckCircle className="h-10 w-10 text-brand-gold-500" />
                  </div>
                  <h3 className="font-serif font-bold text-2xl text-brand-green-900">
                    Message Received!
                  </h3>
                  <p className="text-sm text-brand-green-700 leading-relaxed font-light max-w-sm mx-auto">
                    Thank you! We've sent your contact details to our team at info@dawnfdn.org and will keep you informed on community programs, events, and sponsorship opportunities.
                  </p>
                  <div className="pt-2 flex justify-center gap-3">
                    <button
                      onClick={handleClose}
                      className="px-6 py-2.5 bg-brand-green-800 hover:bg-brand-green-900 rounded-xl text-xs font-bold text-white transition-colors cursor-pointer"
                    >
                      Back to Website
                    </button>
                    <button
                      onClick={openZeffy}
                      className="px-6 py-2.5 bg-brand-gold-500 hover:bg-brand-gold-600 rounded-xl text-xs font-bold text-brand-green-950 transition-colors cursor-pointer"
                    >
                      Sponsor on Zeffy
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
