'use client';

import React from 'react';
import type { Property } from '@/lib/types';
import CompareFloatingBar from './CompareFloatingBar';
import LoanEnquiryModal from './LoanEnquiryModal';
import CookieConsentBanner from './CookieConsentBanner';
import AuthModal from './AuthModal';
import ListPropertyWizardModal from './ListPropertyWizardModal';
import AgentChatWidget from './AgentChatWidget';
import ToastContainer from './ToastContainer';

interface GlobalPortalChromeProps {
  properties: Property[];
}

export default function GlobalPortalChrome({
  properties,
}: GlobalPortalChromeProps) {
  return (
    <>
      <CompareFloatingBar properties={properties} />
      <LoanEnquiryModal />
      <CookieConsentBanner />
      <AuthModal />
      <ListPropertyWizardModal />
      <AgentChatWidget />
      <ToastContainer />
    </>
  );
}
