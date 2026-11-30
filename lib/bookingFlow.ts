import type {
  BookingOrder,
  BookingPaymentMethod,
  BookingTimelineEvent,
  ListingMode,
  PropertyCategory,
} from './types';

export function generateBookingCode(seed = Date.now()): string {
  const num = 1000 + (Math.abs(Math.floor(seed)) % 9000);
  return `BK-2026-${num}`;
}

export function generateSimulatedOtp(seed = Date.now()): string {
  const code = 100000 + (Math.abs(Math.floor(seed * 7 + 137)) % 900000);
  return String(code);
}

export function calculateTokenAmountUsd(
  propertyPriceUsd: number,
  mode: ListingMode
): number {
  if (mode === 'rent') {
    return Math.max(1000, Math.min(10000, Math.round(propertyPriceUsd * 0.5)));
  }
  const raw = Math.round(propertyPriceUsd * 0.0025);
  return Math.max(2500, Math.min(25000, raw));
}

export function validateOtpCode(input: string, expected: string): boolean {
  return input.trim() === expected.trim() && /^\d{6}$/.test(input.trim());
}

export function validateAuthCredentials(input: {
  mode: 'signin' | 'signup' | 'forgot';
  email: string;
  password?: string;
  name?: string;
}): { ok: boolean; error?: string } {
  const email = input.email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Enter a valid email address.' };
  }
  if (input.mode === 'forgot') {
    return { ok: true };
  }
  if (input.mode === 'signup' && (!input.name || input.name.trim().length < 2)) {
    return { ok: false, error: 'Please enter your full name.' };
  }
  if (!input.password || input.password.length < 6) {
    return { ok: false, error: 'Password must be at least 6 characters.' };
  }
  return { ok: true };
}

export function validateSimulatedPayment(input: {
  method: BookingPaymentMethod;
  cardNumber?: string;
  cardExpiry?: string;
  cardCvv?: string;
  upiId?: string;
  bankName?: string;
}): { ok: boolean; error?: string; summaryLabel?: string } {
  if (input.method === 'none') {
    return { ok: true, summaryLabel: 'No payment required (Complimentary Visit)' };
  }
  if (input.method === 'card') {
    const digits = (input.cardNumber ?? '').replace(/\D/g, '');
    if (digits.length < 12 || digits.length > 19) {
      return { ok: false, error: 'Enter a valid 16-digit card number.' };
    }
    if (!/^\d{2}\/\d{2}$/.test((input.cardExpiry ?? '').trim())) {
      return { ok: false, error: 'Enter expiry in MM/YY format.' };
    }
    if (!/^\d{3,4}$/.test((input.cardCvv ?? '').trim())) {
      return { ok: false, error: 'Enter a 3 or 4-digit CVV.' };
    }
    return {
      ok: true,
      summaryLabel: `Card ending ${digits.slice(-4)}`,
    };
  }
  if (input.method === 'upi') {
    const upi = (input.upiId ?? '').trim();
    if (!/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(upi)) {
      return { ok: false, error: 'Enter a valid UPI handle (e.g. name@okaxis).' };
    }
    return { ok: true, summaryLabel: `UPI · ${upi}` };
  }
  if (input.method === 'netbanking') {
    const bank = (input.bankName ?? '').trim();
    if (!bank) {
      return { ok: false, error: 'Select your net banking institution.' };
    }
    return { ok: true, summaryLabel: `Net Banking · ${bank}` };
  }
  return { ok: false, error: 'Unsupported payment method.' };
}

export interface ListPropertyStepData {
  title: string;
  mode: ListingMode;
  category: PropertyCategory;
  city: string;
  neighborhood: string;
  priceUsd: number;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  description: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  consentAccepted: boolean;
}

export function validateListPropertyStep(
  step: 1 | 2 | 3 | 4,
  data: ListPropertyStepData
): { ok: boolean; error?: string } {
  if (step === 1) {
    if (data.title.trim().length < 4) {
      return { ok: false, error: 'Provide a descriptive property title.' };
    }
    if (!data.city.trim() || !data.neighborhood.trim()) {
      return { ok: false, error: 'Enter both city and neighborhood.' };
    }
    return { ok: true };
  }
  if (step === 2) {
    if (!Number.isFinite(data.priceUsd) || data.priceUsd <= 0) {
      return { ok: false, error: 'Enter a valid positive asking price.' };
    }
    if (!Number.isFinite(data.sqft) || data.sqft < 200) {
      return { ok: false, error: 'Enter interior area of at least 200 sq ft.' };
    }
    return { ok: true };
  }
  if (step === 3) {
    if (data.description.trim().length < 15) {
      return {
        ok: false,
        error: 'Add a brief architectural summary (at least 15 characters).',
      };
    }
    return { ok: true };
  }
  if (!data.ownerName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.ownerEmail.trim())) {
    return { ok: false, error: 'Enter a valid owner name and email.' };
  }
  if (data.ownerPhone.trim().length < 6) {
    return { ok: false, error: 'Enter a valid contact phone number.' };
  }
  if (!data.consentAccepted) {
    return { ok: false, error: 'Please accept the listing verification terms.' };
  }
  return { ok: true };
}

export function applyBookingReschedule(
  booking: BookingOrder,
  newDate: string,
  newSlot: string
): BookingOrder {
  const event: BookingTimelineEvent = {
    id: `tl-resched-${Date.now()}`,
    timestamp: new Date().toISOString(),
    title: 'Visit Rescheduled',
    description: `Updated window to ${newDate} · ${newSlot}. Advisor notified automatically.`,
    status: 'current',
  };
  return {
    ...booking,
    visitDate: newDate,
    visitTimeSlot: newSlot,
    status: 'Rescheduled',
    timeline: [
      ...booking.timeline.map((t) =>
        t.status === 'current' ? { ...t, status: 'completed' as const } : t
      ),
      event,
    ],
  };
}

export function applyBookingCancellation(
  booking: BookingOrder,
  reason: string
): BookingOrder {
  const refundNote =
    booking.tokenAmountUsd > 0
      ? ` Refundable token hold queued back to ${booking.paymentSummaryLabel}.`
      : '';
  const event: BookingTimelineEvent = {
    id: `tl-cancel-${Date.now()}`,
    timestamp: new Date().toISOString(),
    title: 'Booking Cancelled',
    description: `${reason.trim() || 'Cancelled by client.'}${refundNote}`,
    status: 'cancelled',
  };
  return {
    ...booking,
    status: 'Cancelled',
    timeline: [
      ...booking.timeline.map((t) =>
        t.status === 'current' ? { ...t, status: 'completed' as const } : t
      ),
      event,
    ],
  };
}

export function buildBookingCommsMockup(
  booking: BookingOrder,
  agencyName: string
): { emailSubject: string; emailBody: string; smsText: string } {
  const kindLabel =
    booking.intent === 'token'
      ? 'Priority Token Reservation'
      : 'Private Residence Visit';
  return {
    emailSubject: `[${booking.bookingCode}] ${kindLabel} Confirmed — ${booking.propertyTitle}`,
    emailBody: `Dear ${booking.guestName},\n\nYour ${kindLabel.toLowerCase()} for ${booking.propertyTitle} (${booking.propertyCity}) is confirmed.\n\nBooking Reference: ${booking.bookingCode}\nScheduled Window: ${booking.visitDate} at ${booking.visitTimeSlot} (${booking.visitMode === 'video' ? 'Live Video Tour' : 'In-Person'})\nAssigned Advisor: ${booking.advisorName}\nPayment Status: ${booking.paymentSummaryLabel}\n\nYou can reschedule or download your dossier anytime from your ${agencyName} Client Dashboard.`,
    smsText: `${agencyName}: Booking ${booking.bookingCode} confirmed for ${booking.propertyTitle} on ${booking.visitDate} (${booking.visitTimeSlot}). Advisor: ${booking.advisorName}. Reply R to reschedule.`,
  };
}

export function buildAdvisorAutoReply(
  userMessage: string,
  agentName: string,
  propertyTitle?: string
): string {
  const lower = userMessage.toLowerCase();
  const ref = propertyTitle ? ` regarding ${propertyTitle}` : '';
  if (lower.includes('token') || lower.includes('deposit') || lower.includes('reserve')) {
    return `Great question${ref}. The priority token hold locks the residence for 72 hours while we complete inspections and is 100% refundable through our escrow desk. You can initiate it directly from the Reserve / Book checkout.`;
  }
  if (lower.includes('mortgage') || lower.includes('loan') || lower.includes('finance')) {
    return `I can connect you with our Private Client Mortgage desk${ref}. Our partners offer pre-approval letters within 24 hours across US, UK, Canada, Australia, and EU portfolios.`;
  }
  if (lower.includes('floor') || lower.includes('plan') || lower.includes('disclosure')) {
    return `I have queued the full architectural floor plan packet and regional disclosures${ref} in your Client Dashboard Documents tab. Would you like to schedule a private walkthrough this week?`;
  }
  return `Thank you for reaching out${ref}. This is ${agentName} — I have logged your note and can arrange either an in-person or live 4K video tour at your convenience.`;
}
