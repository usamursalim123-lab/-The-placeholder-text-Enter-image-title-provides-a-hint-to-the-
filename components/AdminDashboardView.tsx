'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowUpRight,
  Building2,
  Calendar,
  CheckCircle2,
  Database,
  Download,
  Palette,
  Plug,
  RotateCcw,
  Search,
  ShieldCheck,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { MARKETS } from '@/config/markets';
import {
  BRAND_PALETTE_PRESETS,
  FONT_PRESETS,
} from '@/lib/branding';
import {
  createDataAdapter,
  type AdapterConnectionTestResult,
} from '@/lib/dataAdapter';
import { getPortalData } from '@/lib/portalData';
import type {
  DataAdapterType,
  FontPresetId,
  LoanLeadStatus,
} from '@/lib/types';
import { formatAmountInCurrency, formatUsdPrice } from '@/lib/currency';
import { usePortalStore } from './PortalStoreProvider';
import Navbar from './Navbar';
import Footer from './Footer';

type AdminTab = 'leads' | 'viewings' | 'branding' | 'integrations';

const STATUS_OPTIONS: LoanLeadStatus[] = [
  'New',
  'Under Review',
  'Contacted',
  'Pre-Approved',
];

const ADAPTER_OPTIONS: Array<{
  id: DataAdapterType;
  label: string;
  desc: string;
}> = [
  {
    id: 'mock-json',
    label: 'Local Curated JSON',
    desc: 'Built-in multi-market portfolio for zero-config previews and staging.',
  },
  {
    id: 'reso-mls',
    label: 'MLS / IDX (RESO Web API)',
    desc: 'OData v2.0 feed ready for Bridge Interactive, Spark API, or CREA DDF.',
  },
  {
    id: 'supabase-postgres',
    label: 'Supabase / PostgreSQL',
    desc: 'PostgREST schema-mapped adapter for hosted relational property tables.',
  },
  {
    id: 'rest-api',
    label: 'Custom REST API',
    desc: 'Connect any headless brokerage CMS or proprietary property endpoint.',
  },
];

export default function AdminDashboardView() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get('tab') as AdminTab | null) ?? 'leads';
  const [activeTab, setActiveTab] = useState<AdminTab>(
    ['leads', 'viewings', 'branding', 'integrations'].includes(initialTab)
      ? initialTab
      : 'leads'
  );

  const {
    currency,
    market,
    branding,
    updateBranding,
    resetBranding,
    integrations,
    updateIntegrations,
    loanEnquiries,
    updateLoanEnquiryStatus,
    viewingBookings,
  } = usePortalStore();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<LoanLeadStatus | 'All'>('All');
  const [brandingSavedNotice, setBrandingSavedNotice] = useState(false);
  const [adapterTestResult, setAdapterTestResult] =
    useState<AdapterConnectionTestResult | null>(null);
  const [testingAdapter, setTestingAdapter] = useState(false);

  const filteredLeads = useMemo(() => {
    const q = query.trim().toLowerCase();
    return loanEnquiries.filter((lead) => {
      if (statusFilter !== 'All' && lead.status !== statusFilter) return false;
      if (!q) return true;
      const hay =
        `${lead.applicantName} ${lead.phone} ${lead.city} ${lead.bankName} ${lead.propertyTitle ?? ''} ${lead.employmentType}`.toLowerCase();
      return hay.includes(q);
    });
  }, [loanEnquiries, query, statusFilter]);

  const totalPipelineUsd = useMemo(
    () => loanEnquiries.reduce((sum, l) => sum + l.loanAmountUsd, 0),
    [loanEnquiries]
  );
  const preApprovedCount = useMemo(
    () => loanEnquiries.filter((l) => l.status === 'Pre-Approved').length,
    [loanEnquiries]
  );

  const handleExportCsv = () => {
    const headers = [
      'Lead ID',
      'Market',
      'Applicant Name',
      'Phone',
      'City',
      'Employment Type',
      'Lender',
      'Interest Rate (%)',
      'Property',
      'Loan Amount (USD)',
      'Est Monthly Payment (USD)',
      'Consent Accepted',
      'Status',
      'Submitted At',
    ];
    const rows = filteredLeads.map((l) => [
      l.id,
      l.marketId ?? 'US',
      `"${l.applicantName}"`,
      `"${l.phone}"`,
      `"${l.city}"`,
      `"${l.employmentType}"`,
      `"${l.bankName}"`,
      l.interestRate,
      `"${l.propertyTitle ?? 'Standalone Mortgage'}"`,
      Math.round(l.loanAmountUsd),
      Math.round(l.monthlyEmiUsd),
      l.consentAccepted ? 'Yes' : 'Legacy',
      l.status,
      l.createdAt,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const slug = branding.agencyName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'agency';
    a.href = url;
    a.download = `${slug}-mortgage-enquiries.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateBranding({ logoDataUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleTestAdapter = async () => {
    setTestingAdapter(true);
    try {
      const adapter = createDataAdapter(integrations, getPortalData().properties);
      const res = await adapter.testConnection();
      setAdapterTestResult(res);
      if (integrations.activeDataAdapter === 'reso-mls' && res.ok) {
        updateIntegrations({
          mlsIdx: {
            ...integrations.mlsIdx,
            lastTestedAt: new Date().toISOString(),
          },
        });
      }
    } finally {
      setTestingAdapter(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 pt-28 pb-24">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 space-y-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#0B2B2B]/10 dark:border-[#F3EBDD]/12">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C8643C] dark:text-[#E8A34F] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>{branding.agencyName} · White-Label Admin Console</span>
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8] mt-2">
                {activeTab === 'leads' && 'Leads → Mortgage Enquiries'}
                {activeTab === 'viewings' && 'Viewings & Open House RSVPs'}
                {activeTab === 'branding' && 'Settings → White-Label Branding'}
                {activeTab === 'integrations' && 'Integrations & Data Adapters'}
              </h1>
              <p className="mt-2 text-sm text-[#6B6B6B] dark:text-[#A9BBB4]">
                Manage brokerage mortgage leads, viewing requests, live white-label identity, and MLS/CRM integrations.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/mortgage-calculator"
                className="h-10 px-4 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <span>Open Mortgage Desk</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Primary Admin Tabs */}
          <div
            role="tablist"
            aria-label="Admin Console Sections"
            className="flex items-center gap-2 overflow-x-auto pb-1"
          >
            {(
              [
                {
                  id: 'leads',
                  label: `Leads · Mortgage (${loanEnquiries.length})`,
                  icon: Users,
                },
                {
                  id: 'viewings',
                  label: `Viewings & Open Houses (${viewingBookings.length})`,
                  icon: Calendar,
                },
                {
                  id: 'branding',
                  label: 'Settings → Branding',
                  icon: Palette,
                },
                {
                  id: 'integrations',
                  label: 'Integrations & MLS/IDX',
                  icon: Plug,
                },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(id)}
                  className={`h-11 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 border whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0B2B2B] text-[#FFFDF8] border-[#0B2B2B] dark:bg-[#C8643C] dark:border-[#C8643C]'
                      : 'bg-[#FFFDF8] dark:bg-[#123C3A] text-[#0B2B2B] dark:text-[#F3EBDD] border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 hover:border-[#C8643C]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* ================= TAB 1: MORTGAGE ENQUIRIES ================= */}
          {activeTab === 'leads' && (
            <div className="space-y-6">
              {/* KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="card-surface rounded-2xl p-5">
                  <span className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                    Total Mortgage Enquiries
                  </span>
                  <p className="font-display text-3xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] mt-1.5 tabular-nums">
                    {loanEnquiries.length}
                  </p>
                </div>
                <div className="card-surface rounded-2xl p-5">
                  <span className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                    Total Financing Pipeline
                  </span>
                  <p className="font-display text-3xl font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] mt-1.5 tabular-nums">
                    {formatUsdPrice(totalPipelineUsd, currency, {
                      compact: true,
                      locale: market.locale,
                    })}
                  </p>
                </div>
                <div className="card-surface rounded-2xl p-5">
                  <span className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                    Viewing Requests
                  </span>
                  <p className="font-display text-3xl font-semibold text-[#C8643C] dark:text-[#E8A34F] mt-1.5 tabular-nums">
                    {viewingBookings.length}
                  </p>
                </div>
                <div className="card-surface rounded-2xl p-5">
                  <span className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                    Pre-Approved Clients
                  </span>
                  <p className="font-display text-3xl font-semibold text-[#0B2B2B] dark:text-[#9DB4A0] mt-1.5 tabular-nums">
                    {preApprovedCount}
                  </p>
                </div>
              </div>

              {/* Filter & CSV Export Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-[#6B6B6B] dark:text-[#9DB4A0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search applicant, city, lender, or residence..."
                    className="w-full h-10 pl-10 pr-3 rounded-xl bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm text-[#1B1B1B] dark:text-[#FFFDF8]"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(['All', ...STATUS_OPTIONS] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`h-9 px-3 rounded-xl text-xs font-semibold border whitespace-nowrap cursor-pointer ${
                        statusFilter === st
                          ? 'bg-[#0B2B2B] text-[#FFFDF8] border-[#0B2B2B] dark:bg-[#C8643C] dark:border-[#C8643C]'
                          : 'bg-[#FFFDF8] dark:bg-[#123C3A] text-[#1B1B1B] dark:text-[#F3EBDD] border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="h-9 px-3.5 rounded-xl border border-[#0B2B2B]/18 dark:border-[#F3EBDD]/20 bg-[#FFFDF8] dark:bg-[#123C3A] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:border-[#C8643C]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              {/* Leads Table */}
              <div className="card-surface rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm min-w-[940px]">
                    <thead className="bg-[#F3EBDD]/75 dark:bg-[#0B2B2B]/80 text-xs uppercase tracking-wider text-[#6B6B6B] dark:text-[#9DB4A0]">
                      <tr>
                        <th className="px-4 py-3.5">Applicant</th>
                        <th className="px-4 py-3.5">Profile &amp; Income</th>
                        <th className="px-4 py-3.5">Selected Lender</th>
                        <th className="px-4 py-3.5">Residence</th>
                        <th className="px-4 py-3.5">Loan &amp; Est. Monthly Payment</th>
                        <th className="px-4 py-3.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#0B2B2B]/10 dark:divide-[#F3EBDD]/10">
                      {filteredLeads.map((lead) => {
                        const leadMarket = lead.marketId
                          ? MARKETS[lead.marketId]
                          : null;
                        return (
                          <tr
                            key={lead.id}
                            className="hover:bg-[#F3EBDD]/35 dark:hover:bg-[#0B2B2B]/40"
                          >
                            <td className="px-4 py-4">
                              <p className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                                {leadMarket ? `${leadMarket.flag} ` : ''}
                                {lead.applicantName}
                              </p>
                              <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0] tabular-nums">
                                {lead.phone} · {lead.city}
                              </p>
                            </td>
                            <td className="px-4 py-4 text-xs">
                              <p className="font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                                {lead.employmentType}
                              </p>
                              <p className="text-[#6B6B6B] dark:text-[#9DB4A0] tabular-nums">
                                Income:{' '}
                                {formatAmountInCurrency(
                                  lead.monthlyIncomeInCurrency,
                                  lead.currency,
                                  { compact: true }
                                )}
                                /mo
                              </p>
                            </td>
                            <td className="px-4 py-4 text-xs">
                              <p className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8] inline-flex items-center gap-1.5">
                                <Building2 className="w-3.5 h-3.5 text-[#C8643C] dark:text-[#E8A34F]" />
                                {lead.bankName}
                              </p>
                              <p className="text-[#C8643C] dark:text-[#E8A34F] font-semibold tabular-nums">
                                {lead.interestRate.toFixed(2)}% p.a.
                              </p>
                            </td>
                            <td className="px-4 py-4 text-xs">
                              {lead.propertyId ? (
                                <Link
                                  href={`/properties/${lead.propertyId}`}
                                  className="font-medium text-[#0B2B2B] dark:text-[#FFFDF8] hover:text-[#C8643C] dark:hover:text-[#E8A34F] hover:underline"
                                >
                                  {lead.propertyTitle || lead.propertyId}
                                </Link>
                              ) : (
                                <span className="text-[#6B6B6B] dark:text-[#9DB4A0]">
                                  Standalone Mortgage Plan
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-4 text-xs tabular-nums">
                              <p className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                                {formatUsdPrice(lead.loanAmountUsd, currency, {
                                  compact: true,
                                  locale: market.locale,
                                })}
                              </p>
                              <p className="text-[#6B6B6B] dark:text-[#9DB4A0]">
                                Payment{' '}
                                {formatUsdPrice(lead.monthlyEmiUsd, currency, {
                                  compact: true,
                                  locale: market.locale,
                                })}
                                /mo
                              </p>
                            </td>
                            <td className="px-4 py-4">
                              <select
                                aria-label={`Update status for ${lead.applicantName}`}
                                value={lead.status}
                                onChange={(e) =>
                                  updateLoanEnquiryStatus(
                                    lead.id,
                                    e.target.value as LoanLeadStatus
                                  )
                                }
                                className="h-8 px-2.5 rounded-lg text-xs font-semibold border border-[#0B2B2B]/16 dark:border-[#F3EBDD]/20 bg-[#F3EBDD]/60 dark:bg-[#0B2B2B]/70 text-[#0B2B2B] dark:text-[#FFFDF8] cursor-pointer"
                              >
                                {STATUS_OPTIONS.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        );
                      })}
                      {filteredLeads.length === 0 && (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-4 py-10 text-center text-sm text-[#6B6B6B] dark:text-[#9DB4A0]"
                          >
                            No mortgage enquiries match your filter.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 2: VIEWINGS & OPEN HOUSES ================= */}
          {activeTab === 'viewings' && (
            <div className="card-surface rounded-2xl overflow-hidden">
              {viewingBookings.length === 0 ? (
                <div className="p-12 text-center space-y-3">
                  <Calendar className="w-8 h-8 mx-auto text-[#C8643C] dark:text-[#E8A34F]" />
                  <h2 className="font-display text-2xl text-[#0B2B2B] dark:text-[#FFFDF8]">
                    No viewing bookings yet
                  </h2>
                  <p className="text-sm text-[#6B6B6B] dark:text-[#A9BBB4] max-w-md mx-auto">
                    When prospective buyers RSVP to an Open House / Open Home or request a Private Viewing on any property page, records appear here automatically.
                  </p>
                  <Link
                    href="/buy"
                    className="inline-flex items-center gap-1.5 h-10 px-5 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold"
                  >
                    <span>Browse Listings</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm min-w-[780px]">
                    <thead className="bg-[#F3EBDD]/75 dark:bg-[#0B2B2B]/80 text-xs uppercase tracking-wider text-[#6B6B6B] dark:text-[#9DB4A0]">
                      <tr>
                        <th className="px-4 py-3.5">Client</th>
                        <th className="px-4 py-3.5">Property</th>
                        <th className="px-4 py-3.5">Type &amp; Schedule</th>
                        <th className="px-4 py-3.5">Consent</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#0B2B2B]/10 dark:divide-[#F3EBDD]/10 text-xs">
                      {viewingBookings.map((vb) => (
                        <tr key={vb.id}>
                          <td className="px-4 py-4">
                            <p className="font-semibold text-sm text-[#0B2B2B] dark:text-[#FFFDF8]">
                              {vb.name}
                            </p>
                            <p className="text-[#6B6B6B] dark:text-[#9DB4A0]">
                              {vb.email} · {vb.phone}
                            </p>
                          </td>
                          <td className="px-4 py-4">
                            <Link
                              href={`/properties/${vb.propertyId}`}
                              className="font-semibold text-[#C8643C] dark:text-[#E8A34F] hover:underline"
                            >
                              {vb.propertyTitle}
                            </Link>
                          </td>
                          <td className="px-4 py-4">
                            <p className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                              {vb.bookingType === 'open-house'
                                ? 'Open House / Open Home RSVP'
                                : 'Private Viewing'}
                            </p>
                            <p className="text-[#6B6B6B] dark:text-[#9DB4A0]">
                              {vb.slotLabel}
                            </p>
                          </td>
                          <td className="px-4 py-4">
                            <span className="inline-flex items-center gap-1 font-semibold text-[#0B2B2B] dark:text-[#9DB4A0]">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#C8643C]" />
                              Logged
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 3: WHITE-LABEL BRANDING STUDIO ================= */}
          {activeTab === 'branding' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-8 space-y-6">
                {/* Identity & Logo */}
                <section className="card-surface rounded-2xl p-6 space-y-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="font-display text-2xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                        Agency Identity &amp; Logo
                      </h2>
                      <p className="text-xs text-[#6B6B6B] dark:text-[#9DB4A0]">
                        Changes apply instantly across the Navbar, Hero, Footer, Legal Pages, and Forms.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        resetBranding();
                        setBrandingSavedNotice(true);
                        window.setTimeout(() => setBrandingSavedNotice(false), 2400);
                      }}
                      className="h-9 px-3.5 rounded-xl border border-[#0B2B2B]/16 dark:border-[#F3EBDD]/20 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:border-[#C8643C]"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Defaults</span>
                    </button>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="brand-agency-name"
                        className="block text-xs font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] mb-1"
                      >
                        Agency / Brand Name
                      </label>
                      <input
                        id="brand-agency-name"
                        type="text"
                        value={branding.agencyName}
                        onChange={(e) =>
                          updateBranding({ agencyName: e.target.value })
                        }
                        className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="brand-legal-entity"
                        className="block text-xs font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] mb-1"
                      >
                        Legal Entity Name (Used in Legal Templates)
                      </label>
                      <input
                        id="brand-legal-entity"
                        type="text"
                        value={branding.legalEntityName}
                        onChange={(e) =>
                          updateBranding({ legalEntityName: e.target.value })
                        }
                        className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm"
                      />
                    </div>
                  </div>

                  {/* Logo Upload */}
                  <div className="p-4 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/55 border border-[#0B2B2B]/10 dark:border-[#F3EBDD]/14 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      {branding.logoDataUrl ? (
                        <img
                          src={branding.logoDataUrl}
                          alt="Uploaded agency logo"
                          className="h-10 max-w-[140px] object-contain rounded-lg bg-[#FFFDF8] p-1"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-xl bg-[#0B2B2B] text-[#E8A34F] font-display text-xl font-semibold flex items-center justify-center">
                          {branding.agencyName.slice(0, 1).toUpperCase()}
                        </div>
                      )}
                      <div className="text-xs">
                        <p className="font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                          Custom Agency Logo
                        </p>
                        <p className="text-[#6B6B6B] dark:text-[#9DB4A0]">
                          PNG, SVG, or WebP stored locally in your browser workspace.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="h-9 px-3.5 rounded-xl bg-[#0B2B2B] dark:bg-[#C8643C] text-[#FFFDF8] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Logo</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          className="sr-only"
                        />
                      </label>
                      {branding.logoDataUrl && (
                        <button
                          type="button"
                          onClick={() => updateBranding({ logoDataUrl: null })}
                          aria-label="Remove uploaded logo"
                          className="h-9 w-9 rounded-xl border border-[#0B2B2B]/16 dark:border-[#F3EBDD]/20 flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Hero Copy & Media */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="brand-hero-headline"
                        className="block text-xs font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] mb-1"
                      >
                        Hero Headline
                      </label>
                      <input
                        id="brand-hero-headline"
                        type="text"
                        value={branding.heroHeadline}
                        onChange={(e) =>
                          updateBranding({ heroHeadline: e.target.value })
                        }
                        className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="brand-hero-media-type"
                        className="block text-xs font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] mb-1"
                      >
                        Hero Media Mode
                      </label>
                      <select
                        id="brand-hero-media-type"
                        value={branding.heroMediaType}
                        onChange={(e) =>
                          updateBranding({
                            heroMediaType: e.target.value as 'image' | 'video',
                          })
                        }
                        className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm"
                      >
                        <option value="image">High-Resolution Image</option>
                        <option value="video">Looping Background Video (MP4/WebM)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="brand-hero-sub"
                      className="block text-xs font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] mb-1"
                    >
                      Hero Subheadline
                    </label>
                    <textarea
                      id="brand-hero-sub"
                      rows={2}
                      value={branding.heroSubheadline}
                      onChange={(e) =>
                        updateBranding({ heroSubheadline: e.target.value })
                      }
                      className="w-full p-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="brand-hero-url"
                      className="block text-xs font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] mb-1"
                    >
                      Hero {branding.heroMediaType === 'video' ? 'Video' : 'Image'} URL
                    </label>
                    <input
                      id="brand-hero-url"
                      type="text"
                      value={branding.heroMediaUrl}
                      onChange={(e) =>
                        updateBranding({ heroMediaUrl: e.target.value })
                      }
                      className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-xs font-mono"
                    />
                  </div>
                </section>

                {/* Color Palette & Typography */}
                <section className="card-surface rounded-2xl p-6 space-y-5">
                  <h2 className="font-display text-2xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                    Color System &amp; Typography
                  </h2>

                  <div>
                    <p className="text-xs font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] mb-2">
                      Curated Agency Palette Presets
                    </p>
                    <div className="grid sm:grid-cols-2 gap-2.5">
                      {BRAND_PALETTE_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() =>
                            updateBranding({
                              primaryDark: preset.primaryDark,
                              surfaceDark: preset.surfaceDark,
                              canvasLight: preset.canvasLight,
                              accentColor: preset.accentColor,
                              highlightColor: preset.highlightColor,
                            })
                          }
                          className="p-3 rounded-xl border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 hover:border-[#C8643C] flex items-center justify-between gap-2 text-left cursor-pointer"
                        >
                          <span className="text-xs font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                            {preset.name}
                          </span>
                          <span className="flex items-center gap-1 shrink-0">
                            {[
                              preset.primaryDark,
                              preset.canvasLight,
                              preset.accentColor,
                              preset.highlightColor,
                            ].map((hex) => (
                              <span
                                key={hex}
                                className="w-4 h-4 rounded-full border border-black/15"
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Custom Hex Pickers */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {(
                      [
                        { key: 'primaryDark', label: 'Primary Dark' },
                        { key: 'surfaceDark', label: 'Surface Dark' },
                        { key: 'canvasLight', label: 'Light Canvas' },
                        { key: 'accentColor', label: 'Main Accent' },
                        { key: 'highlightColor', label: 'Highlight' },
                      ] as const
                    ).map((item) => (
                      <label
                        key={item.key}
                        className="p-2.5 rounded-xl border border-[#0B2B2B]/12 dark:border-[#F3EBDD]/14 text-xs block cursor-pointer"
                      >
                        <span className="text-[11px] text-[#6B6B6B] dark:text-[#9DB4A0] block mb-1.5">
                          {item.label}
                        </span>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={branding[item.key]}
                            onChange={(e) =>
                              updateBranding({ [item.key]: e.target.value })
                            }
                            className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
                          />
                          <span className="font-mono text-[11px]">
                            {branding[item.key]}
                          </span>
                        </div>
                      </label>
                    ))}
                  </div>

                  {/* Font Preset */}
                  <div>
                    <label
                      htmlFor="brand-font-preset"
                      className="block text-xs font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] mb-1.5"
                    >
                      Typography Pairing
                    </label>
                    <select
                      id="brand-font-preset"
                      value={branding.fontPreset}
                      onChange={(e) =>
                        updateBranding({
                          fontPreset: e.target.value as FontPresetId,
                        })
                      }
                      className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm"
                    >
                      {(Object.keys(FONT_PRESETS) as FontPresetId[]).map((key) => (
                        <option key={key} value={key}>
                          {FONT_PRESETS[key].label}
                        </option>
                      ))}
                    </select>
                  </div>
                </section>

                {/* Contact, Brokerage License & Socials */}
                <section className="card-surface rounded-2xl p-6 space-y-4">
                  <h2 className="font-display text-2xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8]">
                    Contact, Brokerage License &amp; Disclosures
                  </h2>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] mb-1">
                        Contact Phone
                      </label>
                      <input
                        type="text"
                        value={branding.contactPhone}
                        onChange={(e) =>
                          updateBranding({ contactPhone: e.target.value })
                        }
                        className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] mb-1">
                        Contact Email
                      </label>
                      <input
                        type="email"
                        value={branding.contactEmail}
                        onChange={(e) =>
                          updateBranding({ contactEmail: e.target.value })
                        }
                        className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] mb-1">
                        License / Registration Number
                      </label>
                      <input
                        type="text"
                        value={branding.licenseNumber}
                        onChange={(e) =>
                          updateBranding({ licenseNumber: e.target.value })
                        }
                        className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] mb-1">
                        Privacy Officer Email
                      </label>
                      <input
                        type="email"
                        value={branding.privacyEmail}
                        onChange={(e) =>
                          updateBranding({ privacyEmail: e.target.value })
                        }
                        className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] mb-1">
                      Headquarters Address
                    </label>
                    <input
                      type="text"
                      value={branding.headquartersAddress}
                      onChange={(e) =>
                        updateBranding({ headquartersAddress: e.target.value })
                      }
                      className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] mb-1">
                      Footer Brokerage Disclosure
                    </label>
                    <textarea
                      rows={2}
                      value={branding.brokerageDisclosure}
                      onChange={(e) =>
                        updateBranding({ brokerageDisclosure: e.target.value })
                      }
                      className="w-full p-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-xs"
                    />
                  </div>
                </section>
              </div>

              {/* Live Brand Preview Card */}
              <aside className="lg:col-span-4 lg:sticky lg:top-24 card-surface rounded-2xl p-6 space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C8643C] dark:text-[#E8A34F]">
                  Live White-Label Preview
                </p>
                <div
                  className="rounded-xl p-5 text-[#FFFDF8] space-y-3"
                  style={{ backgroundColor: branding.primaryDark }}
                >
                  <div className="flex items-center gap-2.5">
                    {branding.logoDataUrl ? (
                      <img
                        src={branding.logoDataUrl}
                        alt={branding.agencyName}
                        className="h-7 object-contain"
                      />
                    ) : (
                      <span className="font-display text-xl font-semibold">
                        {branding.agencyName}
                      </span>
                    )}
                  </div>
                  <p className="font-display text-lg leading-snug">
                    {branding.heroHeadline}
                  </p>
                  <span
                    className="inline-block px-3 py-1.5 rounded-lg text-xs font-semibold text-[#FFFDF8]"
                    style={{ backgroundColor: branding.accentColor }}
                  >
                    Explore Properties
                  </span>
                </div>
                <div className="text-xs text-[#6B6B6B] dark:text-[#A9BBB4] space-y-1">
                  <p>
                    <strong>Entity:</strong> {branding.legalEntityName}
                  </p>
                  <p>
                    <strong>License:</strong> {branding.licenseNumber}
                  </p>
                  <p>
                    <strong>Phone:</strong> {branding.contactPhone}
                  </p>
                </div>
                {brandingSavedNotice && (
                  <p className="text-xs font-semibold text-[#C8643C] dark:text-[#E8A34F]">
                    Defaults restored cleanly.
                  </p>
                )}
              </aside>
            </div>
          )}

          {/* ================= TAB 4: INTEGRATIONS & DATA ADAPTERS ================= */}
          {activeTab === 'integrations' && (
            <div className="space-y-6">
              {/* Pluggable PropertyDataAdapter Switcher */}
              <section className="card-surface rounded-2xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C8643C] dark:text-[#E8A34F] flex items-center gap-1.5">
                      <Database className="w-3.5 h-3.5" />
                      <span>Pluggable Data Adapter Architecture</span>
                    </p>
                    <h2 className="font-display text-2xl font-medium text-[#0B2B2B] dark:text-[#FFFDF8] mt-1">
                      Active Property Feed Adapter
                    </h2>
                  </div>

                  <button
                    type="button"
                    disabled={testingAdapter}
                    onClick={handleTestAdapter}
                    className="h-10 px-5 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {testingAdapter ? 'Testing Adapter...' : 'Test Connection'}
                    </span>
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {ADAPTER_OPTIONS.map((opt) => {
                    const active = integrations.activeDataAdapter === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          updateIntegrations({ activeDataAdapter: opt.id });
                          setAdapterTestResult(null);
                        }}
                        className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0B2B2B] text-[#FFFDF8] border-[#E8A34F]'
                            : 'bg-[#F3EBDD]/45 dark:bg-[#0B2B2B]/55 border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 hover:border-[#C8643C]'
                        }`}
                      >
                        <p className="text-xs font-semibold">{opt.label}</p>
                        <p
                          className={`text-[11px] mt-1 leading-relaxed ${
                            active
                              ? 'text-[#9DB4A0]'
                              : 'text-[#6B6B6B] dark:text-[#9DB4A0]'
                          }`}
                        >
                          {opt.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {adapterTestResult && (
                  <div
                    role="status"
                    className={`p-4 rounded-xl border text-xs flex items-start gap-2.5 ${
                      adapterTestResult.ok
                        ? 'bg-[#9DB4A0]/18 border-[#9DB4A0]/40 text-[#0B2B2B] dark:text-[#FFFDF8]'
                        : 'bg-[#C8643C]/12 border-[#C8643C]/40 text-[#C8643C] dark:text-[#E8A34F]'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#C8643C] dark:text-[#E8A34F]" />
                    <div>
                      <p className="font-semibold">
                        {adapterTestResult.ok ? 'Adapter Verified' : 'Configuration Required'} ·{' '}
                        {adapterTestResult.latencyMs}ms ·{' '}
                        {adapterTestResult.sampleRecordCount} records
                      </p>
                      <p className="mt-0.5 opacity-85">{adapterTestResult.message}</p>
                    </div>
                  </div>
                )}
              </section>

              {/* Integration Configuration Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* 1. MLS / IDX Feed */}
                <div className="card-surface rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                      MLS / IDX Feed (RESO Web API)
                    </h3>
                    <input
                      type="checkbox"
                      aria-label="Enable MLS/IDX Feed"
                      checked={integrations.mlsIdx.enabled}
                      onChange={(e) =>
                        updateIntegrations({
                          mlsIdx: {
                            ...integrations.mlsIdx,
                            enabled: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 accent-[#C8643C] cursor-pointer"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="text-[#6B6B6B] dark:text-[#9DB4A0] block mb-1">
                        Provider
                      </label>
                      <select
                        value={integrations.mlsIdx.provider}
                        onChange={(e) =>
                          updateIntegrations({
                            mlsIdx: {
                              ...integrations.mlsIdx,
                              provider: e.target.value as
                                | 'RESO Web API'
                                | 'Bridge Interactive'
                                | 'Spark API'
                                | 'CREA DDF',
                            },
                          })
                        }
                        className="w-full h-9 px-2.5 rounded-lg bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16"
                      >
                        <option value="RESO Web API">RESO Web API</option>
                        <option value="Bridge Interactive">Bridge Interactive</option>
                        <option value="Spark API">Spark API</option>
                        <option value="CREA DDF">CREA DDF (Canada)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[#6B6B6B] dark:text-[#9DB4A0] block mb-1">
                        Sync Interval (min)
                      </label>
                      <input
                        type="number"
                        min={5}
                        max={120}
                        value={integrations.mlsIdx.syncIntervalMinutes}
                        onChange={(e) =>
                          updateIntegrations({
                            mlsIdx: {
                              ...integrations.mlsIdx,
                              syncIntervalMinutes: Number(e.target.value) || 15,
                            },
                          })
                        }
                        className="w-full h-9 px-2.5 rounded-lg bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16"
                      />
                    </div>
                  </div>
                  <div className="text-xs">
                    <label className="text-[#6B6B6B] dark:text-[#9DB4A0] block mb-1">
                      OData Endpoint URL
                    </label>
                    <input
                      type="text"
                      value={integrations.mlsIdx.endpointUrl}
                      onChange={(e) =>
                        updateIntegrations({
                          mlsIdx: {
                            ...integrations.mlsIdx,
                            endpointUrl: e.target.value,
                          },
                        })
                      }
                      className="w-full h-9 px-2.5 rounded-lg bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 font-mono text-[11px]"
                    />
                  </div>
                </div>

                {/* 2. Google Maps Platform */}
                <div className="card-surface rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                      Google Maps Platform
                    </h3>
                    <input
                      type="checkbox"
                      aria-label="Enable Google Maps"
                      checked={integrations.googleMaps.enabled}
                      onChange={(e) =>
                        updateIntegrations({
                          googleMaps: {
                            ...integrations.googleMaps,
                            enabled: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 accent-[#C8643C] cursor-pointer"
                    />
                  </div>
                  <div className="text-xs space-y-2">
                    <div>
                      <label className="text-[#6B6B6B] dark:text-[#9DB4A0] block mb-1">
                        Cloud Map ID
                      </label>
                      <input
                        type="text"
                        value={integrations.googleMaps.mapId}
                        onChange={(e) =>
                          updateIntegrations({
                            googleMaps: {
                              ...integrations.googleMaps,
                              mapId: e.target.value,
                            },
                          })
                        }
                        className="w-full h-9 px-2.5 rounded-lg bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 font-mono text-[11px]"
                      />
                    </div>
                    <div className="flex items-center gap-4 pt-1">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={integrations.googleMaps.placesEnabled}
                          onChange={(e) =>
                            updateIntegrations({
                              googleMaps: {
                                ...integrations.googleMaps,
                                placesEnabled: e.target.checked,
                              },
                            })
                          }
                          className="accent-[#C8643C]"
                        />
                        <span>Places Nearby</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={integrations.googleMaps.streetViewEnabled}
                          onChange={(e) =>
                            updateIntegrations({
                              googleMaps: {
                                ...integrations.googleMaps,
                                streetViewEnabled: e.target.checked,
                              },
                            })
                          }
                          className="accent-[#C8643C]"
                        />
                        <span>Street View</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* 3. Google Analytics (GA4) */}
                <div className="card-surface rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                      Google Analytics (GA4)
                    </h3>
                    <input
                      type="checkbox"
                      aria-label="Enable Google Analytics"
                      checked={integrations.googleAnalytics.enabled}
                      onChange={(e) =>
                        updateIntegrations({
                          googleAnalytics: {
                            ...integrations.googleAnalytics,
                            enabled: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 accent-[#C8643C] cursor-pointer"
                    />
                  </div>
                  <div className="text-xs">
                    <label className="text-[#6B6B6B] dark:text-[#9DB4A0] block mb-1">
                      GA4 Measurement ID (Consent-Gated)
                    </label>
                    <input
                      type="text"
                      value={integrations.googleAnalytics.measurementId}
                      onChange={(e) =>
                        updateIntegrations({
                          googleAnalytics: {
                            ...integrations.googleAnalytics,
                            measurementId: e.target.value,
                          },
                        })
                      }
                      className="w-full h-9 px-2.5 rounded-lg bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 font-mono text-[11px]"
                    />
                  </div>
                </div>

                {/* 4. CRM Webhook */}
                <div className="card-surface rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                      CRM Lead Webhook
                    </h3>
                    <input
                      type="checkbox"
                      aria-label="Enable CRM Webhook"
                      checked={integrations.crmWebhook.enabled}
                      onChange={(e) =>
                        updateIntegrations({
                          crmWebhook: {
                            ...integrations.crmWebhook,
                            enabled: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 accent-[#C8643C] cursor-pointer"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="text-[#6B6B6B] dark:text-[#9DB4A0] block mb-1">
                        CRM Platform
                      </label>
                      <select
                        value={integrations.crmWebhook.provider}
                        onChange={(e) =>
                          updateIntegrations({
                            crmWebhook: {
                              ...integrations.crmWebhook,
                              provider: e.target.value as
                                | 'HubSpot'
                                | 'Salesforce'
                                | 'Follow Up Boss'
                                | 'Custom Webhook',
                            },
                          })
                        }
                        className="w-full h-9 px-2.5 rounded-lg bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16"
                      >
                        <option value="HubSpot">HubSpot</option>
                        <option value="Salesforce">Salesforce</option>
                        <option value="Follow Up Boss">Follow Up Boss</option>
                        <option value="Custom Webhook">Custom Webhook</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[#6B6B6B] dark:text-[#9DB4A0] block mb-1">
                        Webhook URL
                      </label>
                      <input
                        type="text"
                        value={integrations.crmWebhook.webhookUrl}
                        onChange={(e) =>
                          updateIntegrations({
                            crmWebhook: {
                              ...integrations.crmWebhook,
                              webhookUrl: e.target.value,
                            },
                          })
                        }
                        className="w-full h-9 px-2.5 rounded-lg bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 font-mono text-[11px]"
                      />
                    </div>
                  </div>
                </div>

                {/* 5. Transactional Email Provider */}
                <div className="card-surface rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                      Email Delivery Provider
                    </h3>
                    <input
                      type="checkbox"
                      aria-label="Enable Email Provider"
                      checked={integrations.emailProvider.enabled}
                      onChange={(e) =>
                        updateIntegrations({
                          emailProvider: {
                            ...integrations.emailProvider,
                            enabled: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 accent-[#C8643C] cursor-pointer"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="text-[#6B6B6B] dark:text-[#9DB4A0] block mb-1">
                        Provider
                      </label>
                      <select
                        value={integrations.emailProvider.provider}
                        onChange={(e) =>
                          updateIntegrations({
                            emailProvider: {
                              ...integrations.emailProvider,
                              provider: e.target.value as
                                | 'Resend'
                                | 'SendGrid'
                                | 'Postmark'
                                | 'Amazon SES',
                            },
                          })
                        }
                        className="w-full h-9 px-2.5 rounded-lg bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16"
                      >
                        <option value="Resend">Resend</option>
                        <option value="SendGrid">SendGrid</option>
                        <option value="Postmark">Postmark</option>
                        <option value="Amazon SES">Amazon SES</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[#6B6B6B] dark:text-[#9DB4A0] block mb-1">
                        From Address
                      </label>
                      <input
                        type="email"
                        value={integrations.emailProvider.fromAddress}
                        onChange={(e) =>
                          updateIntegrations({
                            emailProvider: {
                              ...integrations.emailProvider,
                              fromAddress: e.target.value,
                            },
                          })
                        }
                        className="w-full h-9 px-2.5 rounded-lg bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16"
                      />
                    </div>
                  </div>
                </div>

                {/* 6. Stripe Payments */}
                <div className="card-surface rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-semibold text-[#0B2B2B] dark:text-[#FFFDF8]">
                      Stripe Billing &amp; Featured Listings
                    </h3>
                    <input
                      type="checkbox"
                      aria-label="Enable Stripe"
                      checked={integrations.stripe.enabled}
                      onChange={(e) =>
                        updateIntegrations({
                          stripe: {
                            ...integrations.stripe,
                            enabled: e.target.checked,
                          },
                        })
                      }
                      className="w-4 h-4 accent-[#C8643C] cursor-pointer"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="text-[#6B6B6B] dark:text-[#9DB4A0] block mb-1">
                        Mode
                      </label>
                      <select
                        value={integrations.stripe.mode}
                        onChange={(e) =>
                          updateIntegrations({
                            stripe: {
                              ...integrations.stripe,
                              mode: e.target.value as 'test' | 'live',
                            },
                          })
                        }
                        className="w-full h-9 px-2.5 rounded-lg bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16"
                      >
                        <option value="test">Test Mode</option>
                        <option value="live">Live Production</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[#6B6B6B] dark:text-[#9DB4A0] block mb-1">
                        Publishable Key
                      </label>
                      <input
                        type="text"
                        value={integrations.stripe.publishableKeyMasked}
                        onChange={(e) =>
                          updateIntegrations({
                            stripe: {
                              ...integrations.stripe,
                              publishableKeyMasked: e.target.value,
                            },
                          })
                        }
                        className="w-full h-9 px-2.5 rounded-lg bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/16 font-mono text-[11px]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
