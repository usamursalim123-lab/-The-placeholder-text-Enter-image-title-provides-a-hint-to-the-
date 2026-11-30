'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { CheckCircle2, Heart, LogOut, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type {
  AgentProfile,
  JournalArticle,
  NewLaunch,
  Property,
} from '@/lib/types';
import { formatCompactPrice, formatCurrency } from '@/lib/mortgage';
import { validateEmail, validateInquiryForm } from '@/lib/propertyFilter';
import { usePortalStore } from './PortalStoreProvider';

export type ActiveModal =
  | { type: 'property'; property: Property }
  | { type: 'list-property' }
  | { type: 'auth' }
  | { type: 'article'; article: JournalArticle }
  | { type: 'agent'; agent: AgentProfile }
  | { type: 'financing'; monthlyEmi: number; propertyPrice: number }
  | { type: 'launch'; launch: NewLaunch }
  | null;

interface PortalModalsProps {
  modal: ActiveModal;
  onClose: () => void;
  properties: Property[];
  savedIds: Set<string>;
  onToggleSave: (id: string) => void;
  onSelectProperty: (property: Property) => void;
  signedInUser: string | null;
  onSignIn: (name: string) => void;
  onSignOut: () => void;
  onCompleteLaunchRequest: (launchId: string) => void;
}

function getModalKey(modal: Exclude<ActiveModal, null>): string {
  switch (modal.type) {
    case 'property':
      return `property-${modal.property.id}`;
    case 'article':
      return `article-${modal.article.id}`;
    case 'agent':
      return `agent-${modal.agent.id}`;
    case 'launch':
      return `launch-${modal.launch.id}`;
    case 'financing':
      return `financing-${modal.propertyPrice}-${modal.monthlyEmi}`;
    default:
      return modal.type;
  }
}

export default function PortalModals(props: PortalModalsProps) {
  const { modal, onClose } = props;

  useEffect(() => {
    if (!modal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modal, onClose]);

  return (
    <AnimatePresence>
      {modal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[100] bg-[#0B2B2B]/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
        >
          <PortalModalContent
            key={getModalKey(modal)}
            {...props}
            modal={modal}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function PortalModalContent({
  modal,
  onClose,
  properties,
  savedIds,
  onToggleSave,
  onSelectProperty,
  signedInUser,
  onSignIn,
  onSignOut,
  onCompleteLaunchRequest,
}: Omit<PortalModalsProps, 'modal'> & { modal: Exclude<ActiveModal, null> }) {
  const { branding } = usePortalStore();
  const [name, setName] = useState(signedInUser ?? '');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [propertyCity, setPropertyCity] = useState('');
  const [propertyType, setPropertyType] = useState('Villa');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);

  const savedProperties = properties.filter((p) => savedIds.has(p.id));

  const handleInquirySubmit = (e: React.FormEvent, successText: string) => {
    e.preventDefault();
    const result = validateInquiryForm({
      name,
      email,
      message,
      requireMessage: false,
    });
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    if (modal.type === 'launch') {
      onCompleteLaunchRequest(modal.launch.id);
    }
    setSubmittedMsg(successText);
  };

  const handleListSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateInquiryForm({
      name,
      email,
      message: propertyCity,
      requireMessage: false,
    });
    const nextErrors = { ...result.errors };
    if (propertyCity.trim().length < 2) {
      nextErrors.city = 'Please enter the city or neighborhood of your property.';
    }
    if (!consentAccepted) {
      nextErrors.consent = 'Please accept the privacy consent checkbox to proceed.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    setSubmittedMsg(
      `Thank you, ${name.trim()}. Our managing partner for ${propertyCity.trim()} will prepare a confidential valuation brief within 24 hours.`
    );
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (name.trim().length < 2) {
      nextErrors.name = 'Please enter your name.';
    }
    if (!validateEmail(email)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    onSignIn(name.trim());
    setSubmittedMsg(`Welcome back, ${name.trim()}. Your client portal is now active.`);
  };

  return (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#FFFDF8] dark:bg-[#123C3A] text-[#1B1B1B] dark:text-[#FFFDF8] border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-xl bg-[#0B2B2B]/10 dark:bg-[#0B2B2B]/60 hover:bg-[#0B2B2B]/20 text-[#0B2B2B] dark:text-[#FFFDF8] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* 1. Property Quick View & Tour Scheduler */}
            {modal.type === 'property' && (
              <div>
                <div className="relative h-64 sm:h-72 w-full bg-[#0B2B2B]">
                  <Image
                    src={modal.property.image}
                    alt={modal.property.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 672px"
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B2B2B]/85 via-transparent to-transparent" />
                  <div className="absolute bottom-5 left-6 right-16 text-[#FFFDF8]">
                    <p className="text-[12px] font-medium text-[#E8A34F]">
                      {modal.property.neighborhood}, {modal.property.city} · {modal.property.category}
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-medium mt-0.5">
                      {modal.property.title}
                    </h2>
                  </div>
                </div>

                <div className="p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#0B2B2B]/10 dark:border-[#F3EBDD]/14">
                    <div>
                      <p className="font-display text-2xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] tabular-nums">
                        {formatCompactPrice(modal.property.price, modal.property.pricePeriod)}
                      </p>
                      <p className="text-[13px] text-[#6B6B6B] dark:text-[#A9BBB4] tabular-nums mt-0.5">
                        {modal.property.bedrooms > 0
                          ? `${modal.property.bedrooms} Beds · ${modal.property.bathrooms} Baths · `
                          : ''}
                        {modal.property.sqft.toLocaleString('en-US')} sq ft · Built {modal.property.yearBuilt}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleSave(modal.property.id)}
                      className={`inline-flex items-center gap-2 h-10 px-4 rounded-xl text-[13px] font-medium border transition-colors cursor-pointer ${
                        savedIds.has(modal.property.id)
                          ? 'bg-[#C8643C] text-[#FFFDF8] border-transparent'
                          : 'border-[#0B2B2B]/18 dark:border-[#F3EBDD]/20 text-[#0B2B2B] dark:text-[#FFFDF8]'
                      }`}
                    >
                      <Heart
                        className={`w-4 h-4 ${savedIds.has(modal.property.id) ? 'fill-current' : ''}`}
                      />
                      <span>{savedIds.has(modal.property.id) ? 'Saved' : 'Save Residence'}</span>
                    </button>
                  </div>

                  <p className="mt-5 text-[15px] text-[#1B1B1B]/85 dark:text-[#F3EBDD]/85 leading-relaxed">
                    {modal.property.description}
                  </p>

                  <div className="mt-5">
                    <h3 className="text-[13px] font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                      Architectural Highlights · {modal.property.architect}
                    </h3>
                    <ul className="mt-2.5 space-y-1.5 text-[14px] text-[#6B6B6B] dark:text-[#A9BBB4]">
                      {modal.property.highlights.map((h) => (
                        <li key={h}>• {h}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 pt-6 border-t border-[#0B2B2B]/10 dark:border-[#F3EBDD]/14">
                    <h3 className="font-display text-xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                      Schedule a Private Viewing
                    </h3>
                    {submittedMsg ? (
                      <div role="status" className="mt-4 p-4 rounded-xl bg-[#9DB4A0]/20 border border-[#9DB4A0]/40 flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-[#0B2B2B] dark:text-[#E8A34F] shrink-0 mt-0.5" />
                        <p className="text-[14px]">{submittedMsg}</p>
                      </div>
                    ) : (
                      <form
                        onSubmit={(e) =>
                          handleInquirySubmit(
                            e,
                            `Private viewing requested for ${modal.property.title}. Our advisory desk will confirm times at ${email.trim()}.`
                          )
                        }
                        noValidate
                        className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5"
                      >
                        <div>
                          <label htmlFor="tour-name" className="block text-[12px] font-medium mb-1">
                            Full Name
                          </label>
                          <input
                            id="tour-name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Your full name"
                            className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/70 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/15 dark:border-[#F3EBDD]/18 text-[14px]"
                          />
                          {errors.name && (
                            <p role="alert" className="text-[12px] text-[#C8643C] dark:text-[#E8A34F] mt-1">
                              {errors.name}
                            </p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="tour-email" className="block text-[12px] font-medium mb-1">
                            Email Address
                          </label>
                          <input
                            id="tour-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@domain.com"
                            className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/70 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/15 dark:border-[#F3EBDD]/18 text-[14px]"
                          />
                          {errors.email && (
                            <p role="alert" className="text-[12px] text-[#C8643C] dark:text-[#E8A34F] mt-1">
                              {errors.email}
                            </p>
                          )}
                        </div>
                        <div className="sm:col-span-2">
                          <button
                            type="submit"
                            className="w-full h-11 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-[14px] font-semibold cursor-pointer"
                          >
                            Request Private Viewing
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 2. List Your Property Modal */}
            {modal.type === 'list-property' && (
              <div className="p-6 sm:p-9">
                <p className="text-[12px] font-medium tracking-[0.12em] text-[#C8643C] dark:text-[#E8A34F]">
                  Private Representation
                </p>
                <h2 className="mt-1 font-display text-3xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                  List Your Property with {branding.agencyName}
                </h2>
                <p className="mt-2 text-[14px] text-[#6B6B6B] dark:text-[#A9BBB4]">
                  Receive a confidential architectural valuation and discreet buyer-matching strategy.
                </p>

                {submittedMsg ? (
                  <div role="status" className="mt-6 p-5 rounded-xl bg-[#9DB4A0]/20 border border-[#9DB4A0]/40 flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#0B2B2B] dark:text-[#E8A34F] shrink-0 mt-0.5" />
                    <p className="text-[14px]">{submittedMsg}</p>
                  </div>
                ) : (
                  <form onSubmit={handleListSubmit} noValidate className="mt-6 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="list-name" className="block text-[12px] font-medium mb-1">
                          Owner or Representative Name
                        </label>
                        <input
                          id="list-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Full name"
                          className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/70 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/15 dark:border-[#F3EBDD]/18 text-[14px]"
                        />
                        {errors.name && (
                          <p role="alert" className="text-[12px] text-[#C8643C] dark:text-[#E8A34F] mt-1">
                            {errors.name}
                          </p>
                        )}
                      </div>
                      <div>
                        <label htmlFor="list-email" className="block text-[12px] font-medium mb-1">
                          Email Address
                        </label>
                        <input
                          id="list-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@domain.com"
                          className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/70 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/15 dark:border-[#F3EBDD]/18 text-[14px]"
                        />
                        {errors.email && (
                          <p role="alert" className="text-[12px] text-[#C8643C] dark:text-[#E8A34F] mt-1">
                            {errors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="list-city" className="block text-[12px] font-medium mb-1">
                          City & Neighborhood
                        </label>
                        <input
                          id="list-city"
                          type="text"
                          value={propertyCity}
                          onChange={(e) => setPropertyCity(e.target.value)}
                          placeholder="e.g., Malibu, Point Dume"
                          className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/70 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/15 dark:border-[#F3EBDD]/18 text-[14px]"
                        />
                        {errors.city && (
                          <p role="alert" className="text-[12px] text-[#C8643C] dark:text-[#E8A34F] mt-1">
                            {errors.city}
                          </p>
                        )}
                      </div>
                      <div>
                        <label htmlFor="list-type" className="block text-[12px] font-medium mb-1">
                          Property Typology
                        </label>
                        <select
                          id="list-type"
                          value={propertyType}
                          onChange={(e) => setPropertyType(e.target.value)}
                          className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/70 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/15 dark:border-[#F3EBDD]/18 text-[14px]"
                        >
                          {['Villa', 'Apartment', 'House', 'Plot', 'Commercial'].map((t) => (
                            <option key={t} value={t} className="bg-[#FFFDF8] dark:bg-[#0B2B2B]">
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <label className="flex items-start gap-2 text-xs text-[#6B6B6B] dark:text-[#A9BBB4] cursor-pointer leading-relaxed">
                      <input
                        type="checkbox"
                        checked={consentAccepted}
                        onChange={(e) => {
                          setConsentAccepted(e.target.checked);
                          if (errors.consent) {
                            setErrors((prev) => ({ ...prev, consent: '' }));
                          }
                        }}
                        className="mt-0.5 w-4 h-4 accent-[#C8643C] shrink-0 cursor-pointer"
                      />
                      <span>
                        I consent to {branding.legalEntityName} reviewing my valuation request under the{' '}
                        <Link href="/legal/privacy" onClick={onClose} className="underline">
                          Privacy Policy
                        </Link>
                        .
                      </span>
                    </label>
                    {errors.consent && (
                      <p role="alert" className="text-[12px] text-[#C8643C] dark:text-[#E8A34F]">
                        {errors.consent}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="w-full h-12 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-[14px] font-semibold cursor-pointer"
                    >
                      Request Confidential Valuation
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* 3. Client Portal Sign In & Saved Homes */}
            {modal.type === 'auth' && (
              <div className="p-6 sm:p-9">
                <p className="text-[12px] font-medium tracking-[0.12em] text-[#C8643C] dark:text-[#E8A34F]">
                  Client Portal
                </p>
                <h2 className="mt-1 font-display text-3xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                  {signedInUser
                    ? `Welcome, ${signedInUser}`
                    : `Sign In to ${branding.agencyName}`}
                </h2>

                {!signedInUser ? (
                  <form onSubmit={handleAuthSubmit} noValidate className="mt-5 space-y-4">
                    <p className="text-[14px] text-[#6B6B6B] dark:text-[#A9BBB4]">
                      Access your saved residences, off-market alerts, and private advisor notes.
                    </p>
                    <div>
                      <label htmlFor="auth-name" className="block text-[12px] font-medium mb-1">
                        Your Name
                      </label>
                      <input
                        id="auth-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g., Claire Sterling"
                        className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/70 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/15 dark:border-[#F3EBDD]/18 text-[14px]"
                      />
                      {errors.name && (
                        <p role="alert" className="text-[12px] text-[#C8643C] dark:text-[#E8A34F] mt-1">
                          {errors.name}
                        </p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="auth-email" className="block text-[12px] font-medium mb-1">
                        Email Address
                      </label>
                      <input
                        id="auth-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="client@domain.com"
                        className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/70 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/15 dark:border-[#F3EBDD]/18 text-[14px]"
                      />
                      {errors.email && (
                        <p role="alert" className="text-[12px] text-[#C8643C] dark:text-[#E8A34F] mt-1">
                          {errors.email}
                        </p>
                      )}
                    </div>
                    <button
                      type="submit"
                      className="w-full h-12 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-[14px] font-semibold cursor-pointer"
                    >
                      Continue to Client Portal
                    </button>
                  </form>
                ) : (
                  <div className="mt-4 flex items-center justify-between gap-4 pb-5 border-b border-[#0B2B2B]/10 dark:border-[#F3EBDD]/14">
                    <p className="text-[14px] text-[#6B6B6B] dark:text-[#A9BBB4]">
                      Signed in · Off-market catalogue unlocked
                    </p>
                    <button
                      type="button"
                      onClick={onSignOut}
                      className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#C8643C] dark:text-[#E8A34F] hover:underline cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}

                {/* Saved Residences List */}
                <div className="mt-7 pt-6 border-t border-[#0B2B2B]/10 dark:border-[#F3EBDD]/14">
                  <h3 className="font-display text-xl font-medium">
                    Saved Residences ({savedProperties.length})
                  </h3>
                  {savedProperties.length === 0 ? (
                    <p className="mt-2 text-[14px] text-[#6B6B6B] dark:text-[#A9BBB4]">
                      Tap the heart icon on any residence card to curate your shortlist here.
                    </p>
                  ) : (
                    <ul className="mt-4 space-y-3">
                      {savedProperties.map((prop) => (
                        <li
                          key={prop.id}
                          className="flex items-center justify-between gap-4 p-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/55"
                        >
                          <div className="min-w-0">
                            <p className="font-display text-[16px] font-medium truncate">
                              {prop.title}
                            </p>
                            <p className="text-[12px] text-[#6B6B6B] dark:text-[#A9BBB4] tabular-nums">
                              {prop.city} · {formatCompactPrice(prop.price, prop.pricePeriod)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onSelectProperty(prop)}
                            className="text-[13px] font-semibold text-[#C8643C] dark:text-[#E8A34F] hover:underline whitespace-nowrap cursor-pointer"
                          >
                            Inspect
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {/* 4. Journal Article Reader */}
            {modal.type === 'article' && (
              <div>
                <div className="relative h-56 sm:h-64 w-full bg-[#0B2B2B]">
                  <Image
                    src={modal.article.image}
                    alt={modal.article.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 672px"
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                </div>
                <div className="p-6 sm:p-9">
                  <p className="text-[12px] font-medium text-[#C8643C] dark:text-[#E8A34F]">
                    {modal.article.category} · {modal.article.date} · {modal.article.readTime}
                  </p>
                  <h2 className="mt-2 font-display text-2xl sm:text-3xl font-medium leading-snug">
                    {modal.article.title}
                  </h2>
                  <p className="mt-1.5 text-[13px] text-[#6B6B6B] dark:text-[#A9BBB4]">
                    By {modal.article.author}
                  </p>
                  <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-[#1B1B1B]/88 dark:text-[#F3EBDD]/88">
                    {modal.article.body.map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 5. Agent Consultation / Financing / Launch Dossier Request */}
            {(modal.type === 'agent' ||
              modal.type === 'financing' ||
              modal.type === 'launch') && (
              <div className="p-6 sm:p-9">
                <p className="text-[12px] font-medium tracking-[0.12em] text-[#C8643C] dark:text-[#E8A34F]">
                  {modal.type === 'agent'
                    ? `Private Advisory · ${modal.agent.city}`
                    : modal.type === 'financing'
                      ? 'Private Bank Pre-Approval'
                      : `Pre-Release Dossier · ${modal.launch.city}`}
                </p>
                <h2 className="mt-1 font-display text-2xl sm:text-3xl font-medium">
                  {modal.type === 'agent'
                    ? `Consult with ${modal.agent.name}`
                    : modal.type === 'financing'
                      ? `Financing Brief · ${formatCurrency(modal.monthlyEmi)}/mo`
                      : modal.launch.name}
                </h2>
                <p className="mt-2 text-[14px] text-[#6B6B6B] dark:text-[#A9BBB4]">
                  {modal.type === 'agent'
                    ? modal.agent.specialization
                    : modal.type === 'financing'
                      ? `Modeled on a ${formatCurrency(modal.propertyPrice)} acquisition. Connect with our private banking desk for bespoke rate sheets.`
                      : `Receive full floor plans, architectural specifications, and priority allocation pricing (Est. ${modal.launch.completion}).`}
                </p>

                {submittedMsg ? (
                  <div role="status" className="mt-6 p-5 rounded-xl bg-[#9DB4A0]/20 border border-[#9DB4A0]/40 flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#0B2B2B] dark:text-[#E8A34F] shrink-0 mt-0.5" />
                    <p className="text-[14px]">{submittedMsg}</p>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) =>
                      handleInquirySubmit(
                        e,
                        modal.type === 'launch'
                          ? `The architectural dossier for ${modal.launch.name} has been dispatched to ${email.trim()}.`
                          : `Request confirmed. Our desk will reach out to ${email.trim()} within one business day.`
                      )
                    }
                    noValidate
                    className="mt-6 space-y-4"
                  >
                    <div>
                      <label htmlFor="desk-name" className="block text-[12px] font-medium mb-1">
                        Full Name
                      </label>
                      <input
                        id="desk-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/70 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/15 dark:border-[#F3EBDD]/18 text-[14px]"
                      />
                      {errors.name && (
                        <p role="alert" className="text-[12px] text-[#C8643C] dark:text-[#E8A34F] mt-1">
                          {errors.name}
                        </p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="desk-email" className="block text-[12px] font-medium mb-1">
                        Email Address
                      </label>
                      <input
                        id="desk-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@domain.com"
                        className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/70 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/15 dark:border-[#F3EBDD]/18 text-[14px]"
                      />
                      {errors.email && (
                        <p role="alert" className="text-[12px] text-[#C8643C] dark:text-[#E8A34F] mt-1">
                          {errors.email}
                        </p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="desk-note" className="block text-[12px] font-medium mb-1">
                        Optional Preferences
                      </label>
                      <textarea
                        id="desk-note"
                        rows={3}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Preferred timeline, floor-plan scale, or contact window..."
                        className="w-full p-3.5 rounded-xl bg-[#F3EBDD]/70 dark:bg-[#0B2B2B]/70 border border-[#0B2B2B]/15 dark:border-[#F3EBDD]/18 text-[14px]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full h-12 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-[14px] font-semibold cursor-pointer"
                    >
                      {modal.type === 'launch'
                        ? 'Download Private Dossier'
                        : 'Confirm Consultation Request'}
                    </button>
                  </form>
                )}
              </div>
            )}
          </motion.div>
  );
}
