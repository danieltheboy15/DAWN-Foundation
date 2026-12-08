import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar, Award, Check, ArrowRight, 
  ExternalLink, Download, Heart, Users, Mail, Phone,
  ChevronDown, ChevronUp, FileText, Send
} from 'lucide-react';
import { submitToFormEndpoint } from '../config';
import GalaHonoreesSection from './GalaHonoreesSection';

interface GalaViewProps {
  setCurrentTab?: (tab: string) => void;
}

export default function GalaView({ setCurrentTab }: GalaViewProps) {
  const ZEFFY_SPONSORSHIP_URL = "https://www.zeffy.com/en-US/ticketing/inaugural-fundraising-gala-2";
  const PDF_DOWNLOAD_PATH = "/assets/aistudio/Dawn_Foundation_2026_Gala_Sponsorship_Deck_a3eb3c40.pdf";

  const [inquiryTier, setInquiryTier] = useState<string>('Beacon ($5,000)');
  const [formData, setFormData] = useState({
    name: '',
    organization: '',
    email: '',
    phone: '',
    tier: 'Beacon ($5,000)',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const sponsorshipTiers = [
    {
      id: 'beacon',
      name: 'Beacon',
      tagline: 'Lead with purpose',
      amount: '$5,000',
      badge: 'Premier Leadership',
      highlight: true,
      description: 'The highest echelon of inaugural sponsorship, providing foundational leadership across all four pillars with paramount stage presence.',
      seats: '8 Reserved Event Admissions',
      recognition: 'Priority Logo Placement & Featured Sponsor Spotlight',
      acknowledgment: 'Premier Stage Acknowledgment',
      features: [
        '8 Reserved event admissions with VIP table placement',
        'Premier stage acknowledgment during formal remarks',
        'Featured sponsor spotlight profile in gala media',
        'Priority logo placement across digital & print displays',
        'Event program acknowledgment (full dedication)',
        'Sponsor recognition display throughout evening reception',
        'Gala promotional and post-event acknowledgement'
      ]
    },
    {
      id: 'legacy',
      name: 'Legacy',
      tagline: 'Carry the story forward',
      amount: '$2,500',
      badge: 'Heritage Partner',
      highlight: false,
      description: 'Honoring heritage and advancing coordinated service across community health, scholarships, and nourishment.',
      seats: '4 Reserved Event Admissions',
      recognition: 'Digital & Print Displays',
      acknowledgment: 'Included Stage Acknowledgment',
      features: [
        '4 Reserved event admissions with reserved seating',
        'Included stage acknowledgment during presentations',
        'Event program acknowledgment',
        'Sponsor recognition display in reception and ballroom',
        'Gala promotional acknowledgement across social channels',
        'Direct alignment with scholarship & healthcare cohorts'
      ]
    },
    {
      id: 'light',
      name: 'Light',
      tagline: 'Help carry the light',
      amount: '$1,000',
      badge: 'Community Anchor',
      highlight: false,
      description: 'An essential investment in grassroots impact, welcoming dedicated civic, family, and professional advocates to our table.',
      seats: '2 Reserved Event Admissions',
      recognition: 'Program & Welcome Display',
      acknowledgment: 'Commemorative Roll',
      features: [
        '2 Reserved event admissions to evening celebration',
        'Event program acknowledgment',
        'Sponsor recognition display during hospitality reception',
        'Gala promotional acknowledgment',
        'Commemorative Foundation Keepsake Program'
      ]
    }
  ];

  const benefitsComparison = [
    { benefit: 'Reserved Event Admissions', beacon: '8 Seats (VIP)', legacy: '4 Seats', light: '2 Seats' },
    { benefit: 'Stage Acknowledgment', beacon: 'Premier', legacy: 'Included', light: '-' },
    { benefit: 'Featured Sponsor Spotlight', beacon: 'Included', legacy: '-', light: '-' },
    { benefit: 'Priority Logo Placement', beacon: 'Included', legacy: '-', light: '-' },
    { benefit: 'Event Program Acknowledgment', beacon: 'Included', legacy: 'Included', light: 'Included' },
    { benefit: 'Sponsor Recognition Display', beacon: 'Included', legacy: 'Included', light: 'Included' },
    { benefit: 'Gala Promotional Acknowledgment', beacon: 'Included', legacy: 'Included', light: 'Included' },
  ];

  const faqs = [
    {
      q: 'When did the Inaugural Gala take place?',
      a: 'The DAWN Foundation Inaugural Gala ("The Light We Carry") took place on Saturday, December 5, 2026, bringing together sponsors, families, and civic leaders to recognize our inaugural community award recipients.'
    },
    {
      q: 'Who were the December 5, 2026 Award Recipients?',
      a: 'At the Inaugural Gala, DAWN Foundation presented the Community Health Impact Award to Zandraetta Tims Cook, MD, MPH, AAHIVS, and the Distinguished Service & Leadership Award to Chef Jesse McNair. Full portraits, certificates, and biographies appear on our dedicated Awards page.'
    },
    {
      q: 'How are Gala contributions and ongoing sponsorships used?',
      a: 'Proceeds directly advance the DAWN Foundation\'s general mission and programs across its four interconnected pillars: Hope, Healthcare Access, Nourishment / Food Security, and Educational Scholarships.'
    },
    {
      q: 'Can custom or ongoing corporate sponsorships still be arranged?',
      a: 'Yes. Ongoing sponsorships, corporate CSR partnerships, and in-kind contributions can be arranged year-round with the DAWN Foundation planning team via the inquiry form below.'
    },
    {
      q: 'How can I continue supporting DAWN Foundation after the Gala?',
      a: 'You can make a 100% fee-free contribution through Zeffy using the Sponsor buttons on this page or visit our Donate & Support portal to fund specific healthcare and scholarship initiatives.'
    }
  ];

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const result = await submitToFormEndpoint(
        {
          'Full Name': formData.name,
          'Organization / Family Name': formData.organization || 'Individual',
          'Email': formData.email,
          'Phone': formData.phone,
          'Selected Sponsorship Tier': formData.tier,
          'Message / Custom Request': formData.message,
          'Submission Source': 'Inaugural Gala Sponsorship Inquiry'
        },
        {
          subject: `DAWN Gala Sponsorship Inquiry: ${formData.tier} - ${formData.name}`,
          replyTo: formData.email
        }
      );

      if (!result.success) {
        setSubmitError(result.message || 'Unable to submit your inquiry right now. Please try again.');
        return;
      }

      setIsSuccess(true);
      setFormData({
        name: '',
        organization: '',
        email: '',
        phone: '',
        tier: 'Beacon ($5,000)',
        message: ''
      });
    } catch (_err) {
      setSubmitError('Unable to submit your inquiry right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openSponsorZeffy = () => {
    window.open(ZEFFY_SPONSORSHIP_URL, '_blank', 'noopener,noreferrer');
  };

  const selectTierForInquiry = (tierName: string, amount: string) => {
    const formatted = `${tierName} (${amount})`;
    setInquiryTier(formatted);
    setFormData(prev => ({ ...prev, tier: formatted }));
    const formElement = document.getElementById('sponsorship-inquiry-section');
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div id="gala-page-view" className="bg-brand-beige-50 min-h-screen text-brand-green-950">
      
      {/* 1. HERO SECTION - ATMOSPHERIC, ELEGANT & REFINED */}
      <section className="relative min-h-[85vh] flex items-center justify-center bg-brand-green-950 text-white overflow-hidden py-24 sm:py-32">
        {/* Background Gala Artwork */}
<div className="absolute inset-0 z-0 overflow-hidden bg-brand-green-950">
  <img
    src="/assets/gala_hero_banner.jpg"
    alt="The Light We Carry Gala Ambience"
    className="absolute inset-0 w-full h-full object-cover object-center z-0 opacity-55"
  />

  {/* Rich dark green overlay */}
  <div className="absolute inset-0 bg-brand-green-950/50 z-10" />

  {/* Stronger bottom gradient for text readability */}
  <div className="absolute inset-0 bg-gradient-to-b from-brand-green-950/55 via-brand-green-950/65 to-brand-green-950/95 z-20" />

  {/* Cinematic vignette */}
  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_15%,#050806_100%)] z-20 opacity-60" />
</div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 text-center flex flex-col items-center">
          
          {/* Main Titles - Post-Event Commemoration */}
          <div className="space-y-4 mb-8">
            <span className="text-brand-gold-400 font-mono text-xs sm:text-sm uppercase tracking-[0.25em] font-semibold block drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] filter">
              Commemorating December 5, 2026 · DAWN Foundation Inaugural Gala
            </span>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)] filter">
              The Light We Carry
            </h1>

            <p className="text-base sm:text-xl text-brand-gold-200 font-serif italic tracking-wide drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] filter">
              Rooted in Legacy. Rising in Purpose.
            </p>

            <p className="text-xs uppercase tracking-[0.2em] text-brand-green-100 font-mono font-medium drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] filter">
              Celebrating Our Honorees, Heritage, Hope &amp; Impact
            </p>
          </div>

          {/* Key Event Details (Clean, translucent strip) */}
          <div className="w-full max-w-2xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8 py-4 px-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md text-xs sm:text-sm mb-10 shadow-lg">
            <div className="flex items-center space-x-2 text-brand-green-100">
              <Calendar className="h-4 w-4 text-brand-gold-400 shrink-0" />
              <span className="font-semibold text-white">Held Saturday, Dec 5, 2026</span>
            </div>
            <div className="hidden sm:block h-3 w-px bg-white/20" />
            <div className="flex items-center space-x-2 text-brand-green-100">
              <Award className="h-4 w-4 text-brand-gold-400 shrink-0" />
              <span className="font-semibold text-white">Community Award Honors</span>
            </div>
            <div className="hidden sm:block h-3 w-px bg-white/20" />
            <div className="flex items-center space-x-2 text-brand-green-100">
              <span className="text-brand-gold-400 font-mono uppercase text-[10px]">Theme:</span>
              <span className="font-semibold text-white">Black Tie &amp; Cultural Elegance</span>
            </div>
          </div>

          {/* Action CTAs: Meet Award Recipients & Support Foundation */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-lg">
            <button
              type="button"
              onClick={() => setCurrentTab && setCurrentTab('awards')}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-brand-gold-500 to-brand-gold-600 hover:from-brand-gold-400 hover:to-brand-gold-500 text-brand-green-950 font-bold text-xs uppercase tracking-wider shadow-xl shadow-brand-gold-500/20 hover:scale-[1.02] transition-all cursor-pointer flex items-center justify-center space-x-2 whitespace-nowrap shrink-0"
            >
              <Award className="h-4 w-4 text-current" />
              <span>View Awards Page</span>
            </button>

            <button
              type="button"
              onClick={openSponsorZeffy}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/25 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center space-x-2 hover:border-brand-gold-400 backdrop-blur-xs hover:scale-[1.02] whitespace-nowrap shrink-0"
            >
              <Heart className="h-4 w-4 text-brand-gold-400" />
              <span>Sponsor Impact</span>
              <ExternalLink className="h-3.5 w-3.5 ml-1" />
            </button>
          </div>

        </div>
      </section>

      {/* 1B. DECEMBER 5, 2026 AWARD RECIPIENTS */}
      <GalaHonoreesSection
        id="gala-honorees-section"
        showGalaRecapLink={false}
        showGalaOverview={false}
        onViewAwards={() => setCurrentTab && setCurrentTab('awards')}
      />

      {/* 2. THE STORY & MISSION NARRATIVE */}
      <section className="py-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-12">
          <span className="text-brand-gold-600 font-mono text-xs uppercase tracking-widest font-bold block">
            Our Story & Legacy
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-black text-brand-green-900 tracking-tight">
            A legacy of service. A unified purpose.
          </h2>
          <p className="text-base sm:text-lg text-brand-green-700 max-w-2xl mx-auto font-light leading-relaxed">
            Honoring a King’s Legacy • Rooted in Legacy. Rising in Purpose.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 sm:gap-14 items-center">
          <div className="space-y-5 text-brand-green-800 leading-relaxed text-base">
            <h3 className="font-serif text-2xl font-bold text-brand-green-950 leading-snug">
              The work did not begin with the Foundation.
            </h3>
            <p>
              DAWN Foundation brings together a longstanding commitment to community service - shaped by family, healthcare, relationships, and hands-on support - under one intentional mission.
            </p>
            <p className="text-sm text-brand-green-700 font-light">
              Inspired by the boundless generosity of our founder's late father, we are mobilizing sustainable interventions that provide dignity, nourishment, health, and bright educational futures to families in the United States and Nigeria.
            </p>
          </div>

          <div className="space-y-6">
            <div className="border-l-4 border-brand-gold-500 pl-6 py-1">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-brand-gold-700 block mb-1">
                Rooted in Heritage
              </span>
              <p className="text-sm sm:text-base text-brand-green-900 font-medium">
                Honoring a father’s legacy of generosity, compassion, and tireless service to individuals and families in need.
              </p>
            </div>

            <div className="border-l-4 border-brand-green-700 pl-6 py-1">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-brand-green-700 block mb-1">
                Rising in Purpose
              </span>
              <p className="text-sm sm:text-base text-brand-green-900 font-medium">
                Coordinating and expanding vital medical outreach, primary scholar tuition, and food distribution efforts already underway.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FOUR PILLARS */}
      <section className="py-16 bg-brand-green-900 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 space-y-2">
            <span className="text-brand-gold-400 font-mono text-xs uppercase tracking-widest font-bold block">
              One Shared Purpose
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Four pillars. One shared purpose.
            </h2>
            <p className="text-sm sm:text-base text-brand-green-200 max-w-2xl mx-auto font-light">
              Organizing existing service efforts around four interconnected priorities that strengthen individuals, families, and communities.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-brand-gold-400/50 transition-colors">
              <div className="h-10 w-10 rounded-xl bg-brand-gold-500/20 text-brand-gold-300 flex items-center justify-center font-bold text-lg mb-4">
                01
              </div>
              <h3 className="font-serif text-xl font-bold text-white mb-2">HOPE</h3>
              <p className="text-xs sm:text-sm text-brand-green-200 leading-relaxed font-light">
                Supporting connection, encouragement, and brighter possibilities for underserved families.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-brand-gold-400/50 transition-colors">
              <div className="h-10 w-10 rounded-xl bg-brand-gold-500/20 text-brand-gold-300 flex items-center justify-center font-bold text-lg mb-4">
                02
              </div>
              <h3 className="font-serif text-xl font-bold text-white mb-2">HEALTH</h3>
              <p className="text-xs sm:text-sm text-brand-green-200 leading-relaxed font-light">
                Strengthening direct access to primary care, preventive screenings, and clinical resources.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-brand-gold-400/50 transition-colors">
              <div className="h-10 w-10 rounded-xl bg-brand-gold-500/20 text-brand-gold-300 flex items-center justify-center font-bold text-lg mb-4">
                03
              </div>
              <h3 className="font-serif text-xl font-bold text-white mb-2">NOURISHMENT</h3>
              <p className="text-xs sm:text-sm text-brand-green-200 leading-relaxed font-light">
                Advancing food security, nutritional distribution, and dignity for vulnerable households.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-brand-gold-400/50 transition-colors">
              <div className="h-10 w-10 rounded-xl bg-brand-gold-500/20 text-brand-gold-300 flex items-center justify-center font-bold text-lg mb-4">
                04
              </div>
              <h3 className="font-serif text-xl font-bold text-white mb-2">EDUCATION</h3>
              <p className="text-xs sm:text-sm text-brand-green-200 leading-relaxed font-light">
                Creating tangible pathways to learning, scholarship awards, and lifelong opportunity.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SPONSORSHIP TIERS SECTION (BEACON, LEGACY, LIGHT) */}
      <section id="sponsorship-tiers" className="py-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-14">
          <span className="text-brand-gold-600 font-mono text-xs uppercase tracking-widest font-bold block">
            Sponsorship Opportunities
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-black text-brand-green-900 tracking-tight">
            Choose how you will carry the light
          </h2>
          <p className="text-base sm:text-lg text-brand-green-700 max-w-2xl mx-auto font-light leading-relaxed">
            Three sponsorship opportunities for businesses, families, and individuals who want to build on this legacy of service.
          </p>
        </div>

        {/* The 3 Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch mb-14">
          {sponsorshipTiers.map((tier) => (
            <div
              key={tier.id}
              className={`rounded-3xl p-8 flex flex-col justify-between transition-all duration-300 relative ${
                tier.highlight
                  ? 'bg-brand-green-900 text-white shadow-2xl border-2 border-brand-gold-400 scale-[1.02]'
                  : 'bg-white text-brand-green-950 border border-brand-green-150 shadow-sm hover:shadow-md'
              }`}
            >
              {tier.highlight && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-brand-gold-500 text-brand-green-950 font-mono text-[10px] font-bold uppercase tracking-widest shadow-md">
                  Premier Level
                </div>
              )}

              <div className="space-y-6">
                <div>
                  <span className={`text-xs font-mono font-bold uppercase tracking-wider block mb-1 ${
                    tier.highlight ? 'text-brand-gold-400' : 'text-brand-green-600'
                  }`}>
                    {tier.badge}
                  </span>
                  <div className="flex items-baseline justify-between">
                    <h3 className="font-serif text-3xl font-black">{tier.name}</h3>
                    <span className={`font-mono text-3xl font-black ${
                      tier.highlight ? 'text-brand-gold-400' : 'text-brand-green-900'
                    }`}>
                      {tier.amount}
                    </span>
                  </div>
                  <p className={`text-xs font-serif italic mt-1 ${
                    tier.highlight ? 'text-brand-green-200' : 'text-brand-green-600'
                  }`}>
                    {tier.tagline}
                  </p>
                </div>

                <p className={`text-xs sm:text-sm leading-relaxed ${
                  tier.highlight ? 'text-brand-green-100' : 'text-brand-green-700'
                }`}>
                  {tier.description}
                </p>

                <div className="pt-4 border-t border-brand-green-100/20 space-y-3">
                  <span className={`block text-[11px] font-mono font-bold uppercase tracking-wider ${
                    tier.highlight ? 'text-brand-gold-300' : 'text-brand-green-900'
                  }`}>
                    Included Package Benefits:
                  </span>
                  <ul className="space-y-2.5 text-xs">
                    {tier.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start space-x-2.5">
                        <Check className={`h-4 w-4 shrink-0 mt-0.5 ${
                          tier.highlight ? 'text-brand-gold-400' : 'text-brand-green-700'
                        }`} />
                        <span className={tier.highlight ? 'text-brand-green-50' : 'text-brand-green-800'}>
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Direct sponsorship CTA button for every tier */}
              <div className="mt-8 pt-6 border-t border-brand-green-100/20 space-y-2.5">
                <button
                  onClick={openSponsorZeffy}
                  className={`w-full py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center space-x-2 ${
                    tier.highlight
                      ? 'bg-brand-gold-500 hover:bg-brand-gold-400 text-brand-green-950 shadow-md hover:scale-[1.01]'
                      : 'bg-brand-green-700 hover:bg-brand-green-800 text-white shadow-md hover:scale-[1.01]'
                  }`}
                >
                  <Heart className="h-3.5 w-3.5 fill-current text-current" />
                  <span>Sponsor</span>
                  <ExternalLink className="h-3.5 w-3.5 ml-1" />
                </button>

                <button
                  type="button"
                  onClick={() => selectTierForInquiry(tier.name, tier.amount)}
                  className={`w-full py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-colors cursor-pointer text-center ${
                    tier.highlight
                      ? 'text-brand-gold-300 hover:text-white hover:bg-white/5'
                      : 'text-brand-green-700 hover:text-brand-green-950 hover:bg-brand-green-50'
                  }`}
                >
                  Inquire / Custom Arrangements →
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Custom Sponsorships Callout Strip */}
        <div className="text-center p-6 rounded-2xl bg-brand-gold-50 border border-brand-gold-200">
          <p className="text-xs sm:text-sm text-brand-green-900 font-medium">
            Custom sponsorships, corporate CSR initiatives, and in-kind partnerships may also be arranged by conversation.
          </p>
          <p className="text-xs text-brand-green-700 mt-1">
            Benefits and reserved admissions will be finalized with each sponsor before commitment.
          </p>
        </div>
      </section>

      {/* 5. SPONSORSHIP BENEFITS COMPARISON TABLE */}
      <section className="py-16 bg-white border-y border-brand-green-150">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10 space-y-2">
            <span className="text-brand-gold-600 font-mono text-xs uppercase tracking-widest font-bold block">
              Recognition & Hospitality
            </span>
            <h2 className="font-serif text-3xl font-bold text-brand-green-900">
              Sponsorship Benefits Comparison
            </h2>
            <p className="text-xs sm:text-sm text-brand-green-600 font-light">
              Proposed recognition and hospitality opportunities, subject to final event arrangements.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-brand-green-200 text-brand-green-950 font-mono uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4 font-bold">Sponsor Benefit</th>
                  <th className="py-3 px-4 font-bold text-center text-brand-gold-700">Beacon ($5,000)</th>
                  <th className="py-3 px-4 font-bold text-center text-brand-green-800">Legacy ($2,500)</th>
                  <th className="py-3 px-4 font-bold text-center text-brand-green-700">Light ($1,000)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-green-100">
                {benefitsComparison.map((row, idx) => (
                  <tr key={idx} className={idx % 2 === 0 ? 'bg-brand-beige-50/50' : 'bg-white'}>
                    <td className="py-3.5 px-4 font-medium text-brand-green-900">{row.benefit}</td>
                    <td className="py-3.5 px-4 text-center font-bold text-brand-gold-700">{row.beacon}</td>
                    <td className="py-3.5 px-4 text-center font-medium text-brand-green-800">{row.legacy}</td>
                    <td className="py-3.5 px-4 text-center font-medium text-brand-green-700">{row.light}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-8 text-center">
            <button
              onClick={openSponsorZeffy}
              className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-brand-green-800 hover:bg-brand-green-900 text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-sm"
            >
              <span>Sponsor Online via Zeffy</span>
              <ExternalLink className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 6. WHY PARTNER SECTION */}
      <section className="py-16 bg-brand-beige-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 space-y-2">
            <span className="text-brand-gold-600 font-mono text-xs uppercase tracking-widest font-bold block">
              Why Partner
            </span>
            <h2 className="font-serif text-3xl font-bold text-brand-green-900">
              Your partnership carries the work further
            </h2>
            <p className="text-sm text-brand-green-700 max-w-2xl mx-auto font-light">
              The inaugural gala celebrates service already underway and builds support to coordinate, sustain, and expand that work.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-2">
              <span className="text-brand-gold-600 font-mono font-bold text-xl block">01</span>
              <h3 className="font-serif font-bold text-lg text-brand-green-950">Honor the Legacy</h3>
              <p className="text-xs sm:text-sm text-brand-green-700 leading-relaxed font-light">
                Join an evening recognizing heritage, service, and community changemakers across healthcare, education, and humanitarian relief.
              </p>
            </div>

            <div className="space-y-2">
              <span className="text-brand-gold-600 font-mono font-bold text-xl block">02</span>
              <h3 className="font-serif font-bold text-lg text-brand-green-950">Amplify the Mission</h3>
              <p className="text-xs sm:text-sm text-brand-green-700 leading-relaxed font-light">
                Support coordinated efforts spanning hope, health, nourishment, and education with direct, transparent community outcomes.
              </p>
            </div>

            <div className="space-y-2">
              <span className="text-brand-gold-600 font-mono font-bold text-xl block">03</span>
              <h3 className="font-serif font-bold text-lg text-brand-green-950">Build Connections</h3>
              <p className="text-xs sm:text-sm text-brand-green-700 leading-relaxed font-light">
                Engage with civic, business, healthcare, education, and community leaders committed to sustainable generational change.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. DIRECT INQUIRIES & CUSTOM PARTNERSHIP FORM (WITH PROMINENT SUBMIT BUTTON) */}
      <section id="sponsorship-inquiry-section" className="py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-brand-green-150 shadow-md">
          <div className="text-center space-y-2 mb-8">
            <span className="text-brand-gold-600 font-mono text-xs uppercase tracking-widest font-bold block">
              Direct Inquiries
            </span>
            <h2 className="font-serif text-3xl font-bold text-brand-green-900">
              Confirm a Sponsorship or Custom Partnership
            </h2>
            <p className="text-xs sm:text-sm text-brand-green-700 font-light max-w-lg mx-auto">
              Ready to sponsor or discuss a tailored corporate partnership? Submit your details below or complete your reservation directly on Zeffy.
            </p>
          </div>

          {isSuccess ? (
            <div className="p-8 bg-brand-green-500/10 border border-brand-green-200 rounded-2xl text-center space-y-3">
              <Check className="h-10 w-10 text-brand-green-700 mx-auto" />
              <h3 className="font-serif text-2xl font-bold text-brand-green-950">Inquiry Transmitted</h3>
              <p className="text-xs sm:text-sm text-brand-green-700 max-w-md mx-auto leading-relaxed">
                Thank you! Your gala sponsorship inquiry has been routed to our gala planning committee at <strong>info@dawnfdn.org</strong>. We will be in touch shortly.
              </p>
              <div className="pt-4 flex justify-center gap-3">
                <button
                  onClick={() => setIsSuccess(false)}
                  className="px-5 py-2.5 rounded-xl bg-brand-green-800 text-white text-xs font-bold uppercase tracking-wider hover:bg-brand-green-900 transition-colors cursor-pointer"
                >
                  Submit Another Note
                </button>
                <button
                  onClick={openSponsorZeffy}
                  className="px-5 py-2.5 rounded-xl bg-brand-gold-500 text-brand-green-950 text-xs font-bold uppercase tracking-wider hover:bg-brand-gold-600 transition-colors cursor-pointer"
                >
                  Sponsor on Zeffy
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleInquirySubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-mono font-bold uppercase tracking-wider text-brand-green-900">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Dr. Jane Smith"
                    className="w-full px-4 py-3 bg-brand-beige-50 border border-brand-green-150 rounded-xl text-sm focus:outline-none focus:border-brand-gold-500 text-brand-green-950"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono font-bold uppercase tracking-wider text-brand-green-900">
                    Company / Organization / Family
                  </label>
                  <input
                    type="text"
                    value={formData.organization}
                    onChange={(e) => setFormData(prev => ({ ...prev, organization: e.target.value }))}
                    placeholder="e.g., Smith Family Trust / Acme Corp"
                    className="w-full px-4 py-3 bg-brand-beige-50 border border-brand-green-150 rounded-xl text-sm focus:outline-none focus:border-brand-gold-500 text-brand-green-950"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-mono font-bold uppercase tracking-wider text-brand-green-900">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="name@organization.org"
                    className="w-full px-4 py-3 bg-brand-beige-50 border border-brand-green-150 rounded-xl text-sm focus:outline-none focus:border-brand-gold-500 text-brand-green-950"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono font-bold uppercase tracking-wider text-brand-green-900">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="+1 (555) 000-0000"
                    className="w-full px-4 py-3 bg-brand-beige-50 border border-brand-green-150 rounded-xl text-sm focus:outline-none focus:border-brand-gold-500 text-brand-green-950"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono font-bold uppercase tracking-wider text-brand-green-900">
                  Sponsorship Tier of Interest *
                </label>
                <select
                  value={formData.tier}
                  onChange={(e) => setFormData(prev => ({ ...prev, tier: e.target.value }))}
                  className="w-full px-4 py-3 bg-brand-beige-50 border border-brand-green-150 rounded-xl text-sm focus:outline-none focus:border-brand-gold-500 text-brand-green-950"
                >
                  <option value="Beacon ($5,000)">Beacon Level - $5,000 (8 Reserved Admissions + Premier Recognition)</option>
                  <option value="Legacy ($2,500)">Legacy Level - $2,500 (4 Reserved Admissions + Stage Acknowledgment)</option>
                  <option value="Light ($1,000)">Light Level - $1,000 (2 Reserved Admissions + Program Acknowledgment)</option>
                  <option value="Custom Partnership / In-Kind">Custom Partnership / Corporate CSR / In-Kind</option>
                  <option value="General Gala Ticketing / Table Inquiry">General Gala Ticketing / Table Inquiry</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono font-bold uppercase tracking-wider text-brand-green-900">
                  Notes, Special Inquiries or Questions
                </label>
                <textarea
                  rows={3}
                  value={formData.message}
                  onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                  placeholder="Share any special seating requirements, logo details, or questions for our gala committee..."
                  className="w-full px-4 py-3 bg-brand-beige-50 border border-brand-green-150 rounded-xl text-sm focus:outline-none focus:border-brand-gold-500 text-brand-green-950"
                />
              </div>

              {submitError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
                  {submitError}
                </div>
              )}

              {/* Bold, prominent SUBMIT BUTTON */}
              <div className="pt-4 flex flex-col sm:flex-row gap-4 items-center justify-between">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-10 py-4 rounded-xl bg-brand-green-800 hover:bg-brand-green-900 text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50 shadow-lg flex items-center justify-center space-x-2 border border-brand-green-700"
                >
                  <Send className="h-4 w-4 text-brand-gold-400" />
                  <span className="text-white font-bold">{isSubmitting ? 'Submitting Inquiry...' : 'Submit Inquiry'}</span>
                </button>

                <button
                  type="button"
                  onClick={openSponsorZeffy}
                  className="w-full sm:w-auto px-6 py-4 rounded-xl bg-brand-gold-500 hover:bg-brand-gold-600 text-brand-green-950 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center space-x-1.5"
                >
                  <span>Pay Directly on Zeffy</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* 8. FAQ ACCORDION */}
      <section className="py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-brand-green-150">
        <div className="text-center mb-10 space-y-2">
          <span className="text-brand-gold-600 font-mono text-xs uppercase tracking-widest font-bold block">
            Frequently Asked Questions
          </span>
          <h2 className="font-serif text-3xl font-bold text-brand-green-900">
            Gala & Sponsorship FAQs
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = expandedFaq === idx;
            return (
              <div 
                key={idx}
                className="bg-white rounded-2xl border border-brand-green-150 overflow-hidden transition-all"
              >
                <button
                  type="button"
                  onClick={() => setExpandedFaq(isOpen ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between space-x-4 cursor-pointer hover:bg-brand-beige-50/50"
                >
                  <span className="font-serif font-bold text-base text-brand-green-950">
                    {faq.q}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="h-5 w-5 text-brand-gold-600 shrink-0" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-brand-green-500 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-brand-green-700 leading-relaxed font-light border-t border-brand-green-100/60">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 9. POST-FAQ CALL TO ACTION */}
      <section className="py-20 bg-brand-green-950 text-white relative overflow-hidden border-t border-brand-green-900">
        {/* Ambient lighting effect */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-full bg-[radial-gradient(ellipse_at_center,rgba(230,158,46,0.12),transparent_70%)] pointer-events-none" />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-6">
          <span className="text-brand-gold-400 font-mono text-xs uppercase tracking-[0.25em] font-semibold block">
            Join the Movement
          </span>

          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
            Be Part of The Light We Carry
          </h2>

          <p className="text-sm sm:text-base text-brand-green-100 max-w-2xl mx-auto font-light leading-relaxed">
            Our December 5, 2026 Inaugural Gala sparked lasting momentum. Your continued generosity sustains healthcare access, student scholarships, and food security for vulnerable families.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
            {/* Button 1: Sponsor */}
            <button
              type="button"
              onClick={openSponsorZeffy}
              className="w-full sm:flex-1 py-4 px-7 rounded-xl bg-gradient-to-r from-brand-gold-500 to-brand-gold-600 hover:from-brand-gold-400 hover:to-brand-gold-500 text-brand-green-950 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-xl shadow-brand-gold-500/20 hover:scale-[1.02] flex items-center justify-center space-x-2 whitespace-nowrap shrink-0"
            >
              <Heart className="h-4 w-4 fill-current text-current" />
              <span>Sponsor</span>
              <ExternalLink className="h-3.5 w-3.5 ml-1" />
            </button>

            {/* Button 2: Visit Awards Page */}
            <button
              type="button"
              onClick={() => setCurrentTab && setCurrentTab('awards')}
              className="w-full sm:flex-1 py-4 px-7 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/25 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer hover:border-brand-gold-400 flex items-center justify-center space-x-2 backdrop-blur-xs hover:scale-[1.02] whitespace-nowrap shrink-0"
            >
              <Award className="h-4 w-4 text-brand-gold-400" />
              <span>View Awards</span>
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}
