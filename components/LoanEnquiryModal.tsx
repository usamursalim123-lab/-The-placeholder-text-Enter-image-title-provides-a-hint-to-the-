'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Building2, CheckCircle2, ShieldCheck, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CURRENCIES, formatUsdPrice } from '@/lib/currency';
import { usePortalStore } from './PortalStoreProvider';

const EMPLOYMENT_TYPES = [
  'Salaried',
  'Self-Employed',
  'Business Owner',
  'Expat / Non-Resident',
] as const;

export default function LoanEnquiryModal() {
  const {
    loanModalPrefill,
    closeLoanModal,
    currency,
    market,
    branding,
    addLoanEnquiry,
    signedInUser,
  } = usePortalStore();

  const [name, setName] = useState(signedInUser ?? '');
  const [phone, setPhone] = useState('');
  const [income, setIncome] = useState('');
  const [employmentType, setEmploymentType] =
    useState<(typeof EMPLOYMENT_TYPES)[number]>('Salaried');
  const [city, setCity] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  if (!loanModalPrefill) return null;

  const currSymbol = CURRENCIES[currency].symbol;

  const handleClose = () => {
    setSubmittedId(null);
    setError('');
    setConsent(false);
    closeLoanModal();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const cleanCity = city.trim();
    const numericIncome = Number(income.replace(/[^0-9.]/g, ''));

    if (cleanName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (cleanPhone.length < 7) {
      setError('Please enter a valid contact phone number.');
      return;
    }
    if (!Number.isFinite(numericIncome) || numericIncome <= 0) {
      setError('Please enter your monthly gross income.');
      return;
    }
    if (cleanCity.length < 2) {
      setError('Please enter your current city.');
      return;
    }
    if (!consent) {
      setError('Please confirm consent to share your pre-approval request with the selected lender.');
      return;
    }

    const created = addLoanEnquiry({
      bankName: loanModalPrefill.bankName,
      interestRate: loanModalPrefill.interestRate,
      propertyId: loanModalPrefill.propertyId,
      propertyTitle: loanModalPrefill.propertyTitle,
      loanAmountUsd: loanModalPrefill.loanAmountUsd,
      monthlyEmiUsd: loanModalPrefill.monthlyEmiUsd,
      currency,
      marketId: market.id,
      applicantName: cleanName,
      phone: cleanPhone,
      monthlyIncomeInCurrency: numericIncome,
      employmentType,
      city: cleanCity,
      consentAccepted: true,
    });
    setError('');
    setSubmittedId(created.id);
  };

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="loan-enquiry-modal-title"
        className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-[#0B2B2B]/70 backdrop-blur-sm"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 10 }}
          className="relative w-full max-w-lg rounded-2xl bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/12 dark:border-[#F3EBDD]/15 shadow-2xl overflow-hidden"
        >
          <div className="bg-brand-dark text-[#FFFDF8] px-6 py-5 flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#E8A34F] font-semibold">
                {branding.agencyName} · Private Mortgage Desk ({market.shortName})
              </p>
              <h3
                id="loan-enquiry-modal-title"
                className="font-display text-2xl font-medium mt-1"
              >
                {submittedId ? 'Pre-Approval Request Logged' : 'Get Mortgage Pre-Approved'}
              </h3>
              <p className="text-xs text-[#F3EBDD]/75 mt-1">
                {loanModalPrefill.bankName} · {loanModalPrefill.interestRate.toFixed(2)}% p.a.
                {loanModalPrefill.propertyTitle ? ` · ${loanModalPrefill.propertyTitle}` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close mortgage application dialog"
              className="w-8 h-8 rounded-lg bg-[#FFFDF8]/10 hover:bg-[#FFFDF8]/20 flex items-center justify-center text-[#FFFDF8] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {submittedId ? (
            <div className="p-6 space-y-5">
              <div className="flex items-start gap-3 p-4 rounded-xl bg-[#9DB4A0]/18 border border-[#9DB4A0]/35">
                <CheckCircle2 className="w-5 h-5 text-[#0B2B2B] dark:text-[#9DB4A0] shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                    Your mortgage pre-approval enquiry has been sent to {loanModalPrefill.bankName}.
                  </p>
                  <p className="text-xs text-[#6B6B6B] dark:text-[#F3EBDD]/75 mt-1">
                    Reference ID: <span className="font-mono font-semibold">{submittedId}</span>. Logged under Admin Dashboard → Leads → Mortgage Enquiries.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/50">
                  <span className="text-[#6B6B6B] dark:text-[#9DB4A0] block">Mortgage Loan</span>
                  <span className="font-semibold text-base text-[#0B2B2B] dark:text-[#FFFDF8] tabular-nums">
                    {formatUsdPrice(loanModalPrefill.loanAmountUsd, currency, {
                      compact: true,
                      locale: market.locale,
                    })}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/50">
                  <span className="text-[#6B6B6B] dark:text-[#9DB4A0] block">Est. Monthly Payment</span>
                  <span className="font-semibold text-base text-brand-accent dark:text-[#E8A34F] tabular-nums">
                    {formatUsdPrice(loanModalPrefill.monthlyEmiUsd, currency, {
                      locale: market.locale,
                    })}
                    /mo
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <Link
                  href="/admin"
                  onClick={handleClose}
                  className="h-10 px-4 rounded-xl border border-[#0B2B2B]/20 dark:border-[#F3EBDD]/20 text-xs font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] inline-flex items-center gap-1.5 hover:bg-[#0B2B2B]/5 dark:hover:bg-[#FFFDF8]/10"
                >
                  <ShieldCheck className="w-4 h-4 text-brand-accent dark:text-[#E8A34F]" />
                  <span>View in Admin Leads</span>
                </Link>
                <button
                  type="button"
                  onClick={handleClose}
                  className="h-10 px-5 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#F3EBDD]/70 dark:bg-[#0B2B2B]/55 text-xs">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-brand-accent dark:text-[#E8A34F]" />
                  <span className="text-[#6B6B6B] dark:text-[#F3EBDD]/80">
                    Loan:{' '}
                    <strong className="text-[#0B2B2B] dark:text-[#FFFDF8] tabular-nums">
                      {formatUsdPrice(loanModalPrefill.loanAmountUsd, currency, {
                        compact: true,
                        locale: market.locale,
                      })}
                    </strong>
                  </span>
                </div>
                <span className="font-semibold text-brand-accent dark:text-[#E8A34F] tabular-nums">
                  Est. {formatUsdPrice(loanModalPrefill.monthlyEmiUsd, currency, { locale: market.locale })}/mo
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="loan-lead-name"
                    className="block text-xs font-medium text-[#1B1B1B] dark:text-[#F3EBDD] mb-1"
                  >
                    Full Name
                  </label>
                  <input
                    id="loan-lead-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Eleanor Vance"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/50 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm text-[#1B1B1B] dark:text-[#FFFDF8] focus:outline-none focus:ring-2 focus:ring-[#C8643C]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="loan-lead-phone"
                    className="block text-xs font-medium text-[#1B1B1B] dark:text-[#F3EBDD] mb-1"
                  >
                    Phone Number
                  </label>
                  <input
                    id="loan-lead-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={market.phonePlaceholder}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/50 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm text-[#1B1B1B] dark:text-[#FFFDF8] focus:outline-none focus:ring-2 focus:ring-[#C8643C]"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="loan-lead-income"
                    className="block text-xs font-medium text-[#1B1B1B] dark:text-[#F3EBDD] mb-1"
                  >
                    Monthly Income ({currSymbol.trim()})
                  </label>
                  <input
                    id="loan-lead-income"
                    type="number"
                    min="0"
                    value={income}
                    onChange={(e) => setIncome(e.target.value)}
                    placeholder="25000"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/50 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm text-[#1B1B1B] dark:text-[#FFFDF8] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#C8643C]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="loan-lead-employment"
                    className="block text-xs font-medium text-[#1B1B1B] dark:text-[#F3EBDD] mb-1"
                  >
                    Employment Type
                  </label>
                  <select
                    id="loan-lead-employment"
                    value={employmentType}
                    onChange={(e) =>
                      setEmploymentType(
                        e.target.value as (typeof EMPLOYMENT_TYPES)[number]
                      )
                    }
                    className="w-full h-11 px-3 rounded-xl bg-[#F3EBDD]/50 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm text-[#1B1B1B] dark:text-[#FFFDF8] focus:outline-none focus:ring-2 focus:ring-[#C8643C]"
                  >
                    {EMPLOYMENT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="loan-lead-city"
                  className="block text-xs font-medium text-[#1B1B1B] dark:text-[#F3EBDD] mb-1"
                >
                  City of Residence
                </label>
                <input
                  id="loan-lead-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder={`e.g. ${market.featuredCities.slice(0, 3).join(', ')}`}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F3EBDD]/50 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm text-[#1B1B1B] dark:text-[#FFFDF8] focus:outline-none focus:ring-2 focus:ring-[#C8643C]"
                />
              </div>

              {/* Mandatory Compliance Consent Checkbox */}
              <label className="flex items-start gap-2.5 text-[11px] text-[#6B6B6B] dark:text-[#A9BBB4] cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#C8643C] shrink-0 cursor-pointer"
                />
                <span>
                  I agree to {branding.agencyName}&apos;s{' '}
                  <Link href="/legal/privacy" onClick={handleClose} className="underline text-[#0B2B2B] dark:text-[#E8A34F]">
                    Privacy Policy
                  </Link>{' '}
                  and consent to {loanModalPrefill.bankName} contacting me regarding mortgage pre-approval.
                </span>
              </label>

              {error && (
                <p
                  role="alert"
                  className="text-xs font-medium text-brand-accent dark:text-[#E8A34F]"
                >
                  {error}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleClose}
                  className="h-11 px-4 rounded-xl border border-[#0B2B2B]/18 dark:border-[#F3EBDD]/20 text-xs font-semibold text-[#1B1B1B] dark:text-[#FFFDF8] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-11 px-5 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold shadow-sm cursor-pointer"
                >
                  Submit Pre-Approval Request
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
