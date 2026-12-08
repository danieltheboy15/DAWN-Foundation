import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Award, ArrowRight, Heart, Maximize2, X, User, Check } from 'lucide-react';
import { useCMS } from '../lib/cmsStore';
import { GalaHonoree } from '../types';

interface AwardsViewProps {
  setCurrentTab?: (tab: string) => void;
}

const getInitials = (name: string) =>
  name
    .split(/[\s,]+/)
    .filter((part) => part.length > 0 && !/^(MD|MPH|AAHIVS|Ed\.D\.?|Ph\.D\.?)$/i.test(part))
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

export default function AwardsView({ setCurrentTab }: AwardsViewProps) {
  const { galaHonorees } = useCMS();
  const [enlargedCertificate, setEnlargedCertificate] = useState<GalaHonoree | null>(null);
  const [failedPortraits, setFailedPortraits] = useState<Record<string, boolean>>({});
  const [failedCertificates, setFailedCertificates] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!enlargedCertificate) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEnlargedCertificate(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enlargedCertificate]);

  useEffect(() => {
    setFailedPortraits({});
    setFailedCertificates({});
  }, [galaHonorees]);

  const navigateTo = (tabId: string) => {
    if (setCurrentTab) {
      setCurrentTab(tabId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div id="awards-page-view" className="bg-brand-beige-50 min-h-screen text-brand-green-950">
      {/* 1. EDITORIAL AWARDS HERO HEADER */}
      <section className="relative bg-brand-green-950 text-white py-20 sm:py-28 overflow-hidden border-b border-brand-green-800">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(230,158,46,0.14),transparent_65%)] pointer-events-none" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs uppercase tracking-[0.22em] text-brand-gold-400 font-semibold">
            <span>December 5, 2026</span>
            <span aria-hidden="true">·</span>
            <span>The Light We Carry</span>
            <span aria-hidden="true">·</span>
            <span>Inaugural Gala Honors</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight leading-tight text-balance max-w-4xl mx-auto">
            DAWN Foundation Gala Awards
          </h1>

          <p className="text-base sm:text-lg text-brand-green-100 font-light leading-relaxed max-w-3xl mx-auto">
            Presented in memory of HRM Samson Okirhioboh Omene during our Inaugural Fundraising Gala, these awards recognize extraordinary leaders whose lifelong dedication strengthens community health, nourishment, education, and human dignity.
          </p>
        </div>
      </section>

      {/* 2. DEDICATED AWARD RECIPIENT MONOGRAPHS */}
      <section className="py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-24">
          {galaHonorees.map((honoree, index) => {
            const portraitValid = Boolean(honoree.image?.trim()) && !failedPortraits[honoree.id];
            const certValid = Boolean(honoree.certificateImage?.trim()) && !failedCertificates[honoree.id];
            const bioParagraphs = honoree.fullBio.split('\n\n').filter(Boolean);

            return (
              <article
                key={honoree.id}
                id={`award-recipient-${honoree.id}`}
                className="scroll-mt-24 pb-20 border-b border-brand-green-200/80 last:border-b-0 last:pb-0"
              >
                {/* Recipient Header */}
                <header className="mb-10 pb-6 border-b border-brand-green-200/70 space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.18em] text-brand-gold-700 font-bold">
                    <span className="tabular-nums">0{index + 1}</span>
                    <span aria-hidden="true">·</span>
                    <span>{honoree.awardTitle}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-brand-green-700">December 5, 2026</span>
                  </div>

                  <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-green-950 leading-tight text-balance">
                    {honoree.name}
                  </h2>

                  <p className="text-sm sm:text-base text-brand-green-700 font-medium max-w-4xl leading-relaxed">
                    {honoree.roleOrAffiliation}
                  </p>
                </header>

                {/* Two-Column Visuals (Portrait + Certificate) and Full Biography */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
                  {/* Left Column: Personal Portrait + Official Certificate */}
                  <div className="lg:col-span-5 space-y-8">
                    {/* Personal Picture */}
                    <figure className="space-y-2.5">
                      <div className="aspect-[3/4] w-full max-w-md mx-auto lg:max-w-none rounded-2xl overflow-hidden border border-brand-green-200 bg-brand-green-950 shadow-sm relative">
                        {portraitValid ? (
                          <img
                            src={honoree.image}
                            alt={`Portrait of ${honoree.name}`}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedPortraits((prev) => ({ ...prev, [honoree.id]: true }))
                            }
                            className="w-full h-full object-cover object-top"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-b from-brand-green-900 via-brand-green-950 to-brand-green-950 text-white">
                            <div className="h-24 w-24 rounded-full border border-brand-gold-400/50 bg-brand-green-900/80 flex items-center justify-center mb-5 shadow-inner">
                              <span className="font-serif text-3xl font-bold tracking-wider text-brand-gold-300">
                                {getInitials(honoree.name)}
                              </span>
                            </div>
                            <span className="text-xs uppercase tracking-[0.2em] text-brand-gold-400 font-semibold mb-2">
                              Honoree Portrait
                            </span>
                            <p className="font-serif text-xl font-bold text-white leading-snug max-w-xs">
                              {honoree.name}
                            </p>
                            <p className="mt-3 text-xs text-brand-green-200/85 font-light max-w-xs leading-relaxed">
                              Personal portrait photograph will appear here once uploaded.
                            </p>
                            <div className="mt-5 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-brand-gold-300/90 font-medium">
                              <User className="h-3.5 w-3.5" />
                              <span>2026 Award Recipient</span>
                            </div>
                          </div>
                        )}
                      </div>
                      <figcaption className="text-xs font-serif italic text-brand-green-600 text-center lg:text-left">
                        Fig. {index * 2 + 1} - Personal portrait of {honoree.name}.
                      </figcaption>
                    </figure>

                    {/* Official Award Certificate Picture */}
                    <figure className="space-y-2.5">
                      <div className="rounded-2xl overflow-hidden border border-brand-gold-300/80 bg-white shadow-sm">
                        {certValid ? (
                          <div className="relative group">
                            <img
                              src={honoree.certificateImage}
                              alt={`${honoree.awardTitle} Certificate presented to ${honoree.name}`}
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setFailedCertificates((prev) => ({ ...prev, [honoree.id]: true }))
                              }
                              className="w-full h-auto object-contain block"
                            />
                            <button
                              type="button"
                              onClick={() => setEnlargedCertificate(honoree)}
                              className="w-full py-3 px-4 bg-brand-green-950 hover:bg-brand-green-900 text-white text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-brand-gold-500"
                            >
                              <Maximize2 className="h-3.5 w-3.5 text-brand-gold-400" />
                              <span>View Full Certificate</span>
                            </button>
                          </div>
                        ) : (
                          <div className="aspect-[4/3] flex flex-col items-center justify-center p-8 text-center bg-brand-beige-50 text-brand-green-800">
                            <Award className="h-9 w-9 text-brand-gold-600 mb-3" />
                            <p className="font-serif text-lg font-bold text-brand-green-950">
                              {honoree.awardTitle}
                            </p>
                            <p className="text-xs text-brand-green-700 mt-1">
                              Proudly presented to {honoree.name} · 2026
                            </p>
                          </div>
                        )}
                      </div>
                      <figcaption className="text-xs font-serif italic text-brand-green-600 text-center lg:text-left">
                        Fig. {index * 2 + 2} - Official DAWN Foundation {honoree.awardTitle} Certificate (2026).
                      </figcaption>
                    </figure>
                  </div>

                  {/* Right Column: Full Biography + Leadership & Highlights */}
                  <div className="lg:col-span-7 space-y-8">
                    {/* Citation Pull Statement */}
                    <div className="py-5 border-y border-brand-green-200/80">
                      <p className="font-serif text-xl sm:text-2xl italic text-brand-green-900 leading-relaxed">
                        “{honoree.shortCitation}”
                      </p>
                    </div>

                    {/* Biography Prose */}
                    <div className="space-y-5 max-w-prose text-base text-brand-green-900 leading-[1.75] font-normal">
                      {bioParagraphs.map((paragraph, pIdx) => (
                        <p
                          key={pIdx}
                          className={
                            pIdx === 0
                              ? 'first-letter:text-5xl first-letter:font-serif first-letter:font-bold first-letter:text-brand-green-950 first-letter:float-left first-letter:mr-3 first-letter:leading-none first-letter:mt-1'
                              : undefined
                          }
                        >
                          {paragraph}
                        </p>
                      ))}
                    </div>

                    {/* Current Leadership & Career Highlights Ledger */}
                    {((honoree.currentLeadership && honoree.currentLeadership.length > 0) ||
                      (honoree.careerHighlights && honoree.careerHighlights.length > 0)) && (
                      <div className="pt-8 border-t border-brand-green-200 grid grid-cols-1 md:grid-cols-2 gap-8">
                        {honoree.currentLeadership && honoree.currentLeadership.length > 0 && (
                          <div className="space-y-4">
                            <h3 className="text-xs uppercase tracking-[0.18em] text-brand-gold-700 font-bold">
                              Current Leadership
                            </h3>
                            <dl className="divide-y divide-brand-green-200/70 border-y border-brand-green-200/70">
                              {honoree.currentLeadership.map((item, lIdx) => (
                                <div key={lIdx} className="py-3.5">
                                  <dt className="font-serif font-bold text-base text-brand-green-950">
                                    {item.role}
                                  </dt>
                                  <dd className="text-sm text-brand-green-700 mt-0.5">
                                    {item.organization}
                                  </dd>
                                </div>
                              ))}
                            </dl>
                          </div>
                        )}

                        {honoree.careerHighlights && honoree.careerHighlights.length > 0 && (
                          <div className="space-y-4">
                            <h3 className="text-xs uppercase tracking-[0.18em] text-brand-gold-700 font-bold">
                              Career Highlights
                            </h3>
                            <ul className="space-y-2.5">
                              {honoree.careerHighlights.map((highlight, hIdx) => (
                                <li
                                  key={hIdx}
                                  className="flex items-start gap-2.5 text-sm text-brand-green-900 leading-snug"
                                >
                                  <Check className="h-4 w-4 text-brand-gold-600 shrink-0 mt-0.5" />
                                  <span>{highlight}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3. CONTINUING THE LEGACY CTA FOOTER BAND */}
      <section className="py-16 sm:py-20 bg-brand-green-950 text-white border-t border-brand-green-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="flex items-center justify-center gap-2 text-xs uppercase tracking-[0.2em] text-brand-gold-400 font-semibold">
            <span>The Light We Carry</span>
            <span aria-hidden="true">·</span>
            <span>Continue the Impact</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white leading-tight text-balance">
            Honor Their Service by Supporting Our Mission
          </h2>

          <p className="text-sm sm:text-base text-brand-green-100 font-light max-w-2xl mx-auto leading-relaxed">
            Every scholarship granted, preventative medical screening funded, and family meal delivered carries forward the spirit recognized at our Inaugural Gala.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => navigateTo('gala')}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-brand-gold-500"
            >
              <span>Explore Inaugural Gala</span>
              <ArrowRight className="h-4 w-4 text-brand-gold-400" />
            </button>

            <button
              type="button"
              onClick={() => navigateTo('donate')}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-brand-gold-500 hover:bg-brand-gold-600 text-brand-green-950 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer inline-flex items-center justify-center gap-2 shadow-lg whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-brand-gold-500"
            >
              <Heart className="h-4 w-4 fill-current" />
              <span>Support DAWN Foundation</span>
            </button>
          </div>
        </div>
      </section>

      {/* CERTIFICATE LIGHTBOX MODAL */}
      <AnimatePresence>
        {enlargedCertificate && enlargedCertificate.certificateImage && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="certificate-lightbox-title"
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEnlargedCertificate(null)}
              className="fixed inset-0 bg-brand-green-950/90 backdrop-blur-xs cursor-pointer"
            />

            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="relative z-10 max-w-5xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl border border-brand-gold-400/50"
            >
              <div className="flex items-center justify-between px-5 py-3.5 bg-brand-green-950 text-white border-b border-brand-green-800">
                <div className="min-w-0 pr-4">
                  <h3 id="certificate-lightbox-title" className="font-serif text-base sm:text-lg font-bold text-white truncate">
                    {enlargedCertificate.awardTitle} - {enlargedCertificate.name}
                  </h3>
                  <p className="text-xs text-brand-gold-300">
                    DAWN Foundation Inaugural Gala · December 5, 2026
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setEnlargedCertificate(null)}
                  aria-label="Close certificate preview"
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer shrink-0 focus-visible:ring-2 focus-visible:ring-brand-gold-500"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="p-3 sm:p-6 bg-brand-beige-50 flex items-center justify-center max-h-[82vh] overflow-auto">
                <img
                  src={enlargedCertificate.certificateImage}
                  alt={`${enlargedCertificate.awardTitle} Certificate for ${enlargedCertificate.name}`}
                  referrerPolicy="no-referrer"
                  className="max-h-[75vh] w-auto object-contain rounded-lg shadow-md"
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
