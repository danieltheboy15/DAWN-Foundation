import React, { useState, useEffect } from 'react';
import { Award, ArrowRight, Calendar, Sparkles, User } from 'lucide-react';
import { useCMS } from '../lib/cmsStore';

interface GalaHonoreesSectionProps {
  id?: string;
  onExploreGala?: () => void;
  onViewAwards?: () => void;
  showGalaRecapLink?: boolean;
  showGalaOverview?: boolean;
}

const getInitials = (name: string) =>
  name
    .split(/[\s,]+/)
    .filter((part) => part.length > 0 && !/^(MD|MPH|AAHIVS|Ed\.D\.?|Ph\.D\.?)$/i.test(part))
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

export default function GalaHonoreesSection({
  id = 'homepage-gala-honorees',
  onExploreGala,
  onViewAwards,
  showGalaRecapLink = true,
  showGalaOverview = true,
}: GalaHonoreesSectionProps) {
  const { galaHonorees } = useCMS();
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Reset image error flags whenever CMS honoree records update (e.g. new upload or pasted link)
  useEffect(() => {
    setFailedImages({});
  }, [galaHonorees]);

  if (!galaHonorees || galaHonorees.length === 0) {
    return null;
  }

  return (
    <section
      id={id}
      className="py-24 bg-white border-b border-brand-green-100"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Editorial Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-8 border-b border-brand-green-100">
          <div className="max-w-3xl space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.18em] text-brand-gold-700 font-semibold">
              <span>December 5, 2026</span>
              <span aria-hidden="true">·</span>
              <span>The Light We Carry</span>
              <span aria-hidden="true">·</span>
              <span>Inaugural Gala &amp; Awards</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-green-950 leading-tight text-balance">
              Inaugural Gala &amp; 2026 Awards
            </h2>

            <p className="text-sm sm:text-base text-brand-green-700 font-light leading-relaxed max-w-2xl">
              On Saturday, December 5, 2026, DAWN Foundation hosted its Inaugural Fundraising Gala - uniting community advocates, clinicians, educators, and sponsors to fund direct programs and honor extraordinary leaders whose work uplifts families.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {onViewAwards && (
              <button
                type="button"
                onClick={onViewAwards}
                className="inline-flex items-center space-x-2 px-6 py-3.5 rounded-xl bg-brand-gold-500 hover:bg-brand-gold-600 text-brand-green-950 text-xs font-bold uppercase tracking-wider shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-brand-gold-500"
              >
                <Award className="h-4 w-4" />
                <span>Explore Awards Page</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}

            {showGalaRecapLink && onExploreGala && (
              <button
                type="button"
                onClick={onExploreGala}
                className="inline-flex items-center space-x-2 px-5 py-3.5 rounded-xl border border-brand-green-200 hover:border-brand-green-400 hover:bg-brand-beige-50 text-brand-green-900 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-brand-gold-500"
              >
                <span>Gala Overview</span>
              </button>
            )}
          </div>
        </div>

        {/* Gala Narrative & Event Details Feature (Shown on Homepage) */}
        {showGalaOverview && (
          <div className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-brand-green-200/80 bg-brand-green-950 text-white shadow-sm items-stretch">
            <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full overflow-hidden bg-brand-green-900">
              <img
                src="/assets/gala_hero_banner.jpg"
                alt="DAWN Foundation Inaugural Gala - The Light We Carry"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-green-950 via-brand-green-950/35 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 space-y-1.5">
                <span className="text-[11px] uppercase tracking-[0.2em] text-brand-gold-400 font-semibold block">
                  Theme · Black Tie &amp; Cultural Elegance
                </span>
                <p className="font-serif text-2xl font-bold text-white leading-tight">
                  Rooted in Legacy. Rising in Purpose.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.18em] text-brand-gold-400 font-semibold">
                  <Calendar className="h-3.5 w-3.5 shrink-0" />
                  <span>Held Saturday, December 5, 2026</span>
                  <span aria-hidden="true">·</span>
                  <span>In Memory of HRM Samson Okirhioboh Omene</span>
                </div>

                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white leading-snug">
                  An Evening of Purpose, Gratitude &amp; Community Honors
                </h3>

                <p className="text-sm sm:text-base text-brand-green-100 font-light leading-relaxed">
                  Our Inaugural Gala celebrated the spirit of royal hospitality and collective responsibility. Proceeds from sponsorships and generosity continue funding tuition scholarships, zero-fee preventative healthcare screenings, and family nourishment drives in the United States and Nigeria.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-brand-green-800/80 text-xs">
                <div>
                  <span className="text-brand-gold-400 uppercase tracking-wider font-semibold block mb-1">
                    Event Focus
                  </span>
                  <span className="text-brand-green-100 leading-relaxed block">
                    Education, Healthcare &amp; Nourishment Relief
                  </span>
                </div>
                <div>
                  <span className="text-brand-gold-400 uppercase tracking-wider font-semibold block mb-1">
                    2026 Honors
                  </span>
                  <span className="text-brand-green-100 leading-relaxed block">
                    Community Health Impact &amp; Distinguished Service Awards
                  </span>
                </div>
                <div>
                  <span className="text-brand-gold-400 uppercase tracking-wider font-semibold block mb-1">
                    Ongoing Support
                  </span>
                  <button
                    type="button"
                    onClick={onExploreGala}
                    className="text-white hover:text-brand-gold-300 font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <span>Sponsorship &amp; Impact</span>
                    <ArrowRight className="h-3.5 w-3.5 text-brand-gold-400" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Featured Award Recipients Cards (Referencing Dedicated Awards Page) */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="font-serif text-2xl font-bold text-brand-green-950 flex items-center gap-2.5">
              <Sparkles className="h-5 w-5 text-brand-gold-600 shrink-0" />
              <span>2026 Gala Award Recipients</span>
            </h3>
            <span className="text-xs text-brand-green-700 font-medium">
              View official certificates, portraits &amp; complete biographies on the Awards page
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            {galaHonorees.map((honoree) => {
              const personalPhoto = honoree.image?.trim() || '';
              const certPhoto = honoree.certificateImage?.trim() || '';
              const displayImage = certPhoto || personalPhoto;
              const imgFailed = failedImages[`cert-${honoree.id}`];
              const portraitReady = Boolean(personalPhoto) && !failedImages[`portrait-${honoree.id}`];

              return (
                <article
                  key={honoree.id}
                  id={`honoree-card-${honoree.id}`}
                  className="bg-brand-beige-50 rounded-3xl border border-brand-green-100/90 overflow-hidden flex flex-col justify-between transition-shadow duration-200 hover:shadow-md"
                >
                  <div>
                    {/* Certificate Visual Header */}
                    <div className="relative bg-white border-b border-brand-green-100 aspect-[16/11] overflow-hidden">
                      {!imgFailed && displayImage ? (
                        <img
                          src={displayImage}
                          alt={`${honoree.awardTitle} Certificate - ${honoree.name}`}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({
                              ...prev,
                              [`cert-${honoree.id}`]: true,
                            }))
                          }
                          className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-[1.02]"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-brand-green-950 text-white">
                          <Award className="h-8 w-8 text-brand-gold-400 mb-3" />
                          <span className="font-serif text-xl font-bold text-brand-gold-300">
                            {honoree.awardTitle}
                          </span>
                          <span className="mt-1 text-sm text-brand-green-100">
                            {honoree.name}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Recipient Identity & Short Bio */}
                    <div className="p-6 sm:p-8 space-y-4">
                      <div className="flex items-center gap-4">
                        {/* Personal Portrait Photo (replaces initials whenever photo link/upload is set) */}
                        <div className="h-24 w-20 sm:h-28 sm:w-22 rounded-2xl overflow-hidden bg-brand-green-900 border-2 border-brand-gold-400/80 shadow-xs shrink-0 flex items-center justify-center">
                          {portraitReady ? (
                            <img
                              src={personalPhoto}
                              alt={`Portrait of ${honoree.name}`}
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setFailedImages((prev) => ({
                                  ...prev,
                                  [`portrait-${honoree.id}`]: true,
                                }))
                              }
                              className="w-full h-full object-cover object-top"
                            />
                          ) : (
                            <span className="font-serif text-xl font-bold text-brand-gold-300 tracking-wide">
                              {getInitials(honoree.name)}
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-brand-gold-700 font-bold">
                            <span>{honoree.awardTitle}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-brand-green-700">2026</span>
                          </div>
                          <h4 className="font-serif text-xl sm:text-2xl font-bold text-brand-green-950 leading-snug">
                            {honoree.name}
                          </h4>
                          <p className="text-xs text-brand-green-700 font-medium line-clamp-2">
                            {honoree.roleOrAffiliation}
                          </p>
                        </div>
                      </div>

                      <p className="text-sm text-brand-green-800 leading-relaxed font-light pt-3 border-t border-brand-green-200/70">
                        {honoree.shortCitation}
                      </p>
                    </div>
                  </div>

                  {/* Card Footer Action */}
                  <div className="px-6 sm:px-8 pb-6 sm:pb-8 pt-2 flex items-center justify-between gap-4">
                    <span className="text-[11px] text-brand-green-600 font-medium inline-flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5 text-brand-gold-600" />
                      <span>Certificate &amp; Full Biography</span>
                    </span>

                    {onViewAwards && (
                      <button
                        type="button"
                        onClick={onViewAwards}
                        className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-brand-green-900 hover:bg-brand-green-950 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:ring-2 focus-visible:ring-brand-gold-500"
                      >
                        <span>View on Awards Page</span>
                        <ArrowRight className="h-3.5 w-3.5 text-brand-gold-400" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
