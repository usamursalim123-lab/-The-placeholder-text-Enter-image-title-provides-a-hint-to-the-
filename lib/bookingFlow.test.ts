import test, { describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  applyBookingCancellation,
  applyBookingReschedule,
  buildAdvisorAutoReply,
  buildBookingCommsMockup,
  calculateTokenAmountUsd,
  generateBookingCode,
  generateSimulatedOtp,
  validateAuthCredentials,
  validateListPropertyStep,
  validateOtpCode,
  validateSimulatedPayment,
} from './bookingFlow';
import type { BookingOrder } from './types';

describe('Phase 5 Booking Flow, Auth/OTP & Multi-Step Listing Domain Logic', () => {
  test('generates structured booking codes, 6-digit OTPs, and capped token amounts', () => {
    const code = generateBookingCode(1732150000123);
    assert.match(code, /^BK-2026-\d{4}$/);

    const otp = generateSimulatedOtp(99123);
    assert.match(otp, /^\d{6}$/);
    assert.equal(validateOtpCode(otp, otp), true);
    assert.equal(validateOtpCode('000000', otp), false);

    assert.equal(calculateTokenAmountUsd(10_000_000, 'buy'), 25000);
    assert.equal(calculateTokenAmountUsd(2_000_000, 'buy'), 5000);
    assert.equal(calculateTokenAmountUsd(8000, 'rent'), 4000);
  });

  test('validates email/password auth and forgot-password requests', () => {
    assert.equal(
      validateAuthCredentials({ mode: 'signin', email: 'bad', password: '123456' }).ok,
      false
    );
    assert.equal(
      validateAuthCredentials({ mode: 'signup', email: 'a@b.com', password: 'secret', name: '' }).ok,
      false
    );
    assert.equal(
      validateAuthCredentials({ mode: 'signup', email: 'a@b.com', password: 'secret', name: 'Claire' }).ok,
      true
    );
    assert.equal(
      validateAuthCredentials({ mode: 'forgot', email: 'claire@estate.com' }).ok,
      true
    );
  });

  test('validates simulated Card, UPI, and Net Banking payment inputs', () => {
    assert.equal(
      validateSimulatedPayment({ method: 'card', cardNumber: '1234', cardExpiry: '12/28', cardCvv: '123' }).ok,
      false
    );
    const cardOk = validateSimulatedPayment({
      method: 'card',
      cardNumber: '4242 4242 4242 4242',
      cardExpiry: '11/29',
      cardCvv: '842',
    });
    assert.equal(cardOk.ok, true);
    assert.equal(cardOk.summaryLabel, 'Card ending 4242');

    assert.equal(validateSimulatedPayment({ method: 'upi', upiId: 'invalid' }).ok, false);
    assert.equal(validateSimulatedPayment({ method: 'upi', upiId: 'claire@okhdfc' }).ok, true);
    assert.equal(validateSimulatedPayment({ method: 'netbanking', bankName: 'Chase Private' }).ok, true);
  });

  test('validates all 4 steps of the List Your Property wizard', () => {
    const base = {
      title: 'Belgravia Terrace Villa',
      mode: 'buy' as const,
      category: 'Villa' as const,
      city: 'London',
      neighborhood: 'Belgravia',
      priceUsd: 6500000,
      bedrooms: 4,
      bathrooms: 4,
      sqft: 3900,
      description: 'Restored limestone facade with private garden courtyard.',
      ownerName: 'Claire Thornton',
      ownerEmail: 'claire@estate.com',
      ownerPhone: '+44 20 7946 0192',
      consentAccepted: true,
    };

    assert.equal(validateListPropertyStep(1, base).ok, true);
    assert.equal(validateListPropertyStep(2, { ...base, priceUsd: 0 }).ok, false);
    assert.equal(validateListPropertyStep(3, { ...base, description: 'short' }).ok, false);
    assert.equal(validateListPropertyStep(4, { ...base, consentAccepted: false }).ok, false);
    assert.equal(validateListPropertyStep(4, base).ok, true);
  });

  test('builds contextual advisor replies for token, mortgage, and floorplan queries', () => {
    const tokenReply = buildAdvisorAutoReply('Tell me about the token deposit', 'Eleanor', 'Solis Bluff');
    assert.match(tokenReply, /72 hours/i);

    const mortgageReply = buildAdvisorAutoReply('Need mortgage pre-approval', 'Eleanor');
    assert.match(mortgageReply, /pre-approval/i);
  });

  test('manages booking timeline transitions for reschedule and cancellation and generates email/SMS mockups', () => {
    const sample: BookingOrder = {
      id: 'bk-1',
      bookingCode: 'BK-2026-4182',
      createdAt: '2026-11-22T10:00:00.000Z',
      propertyId: 'prop-cliffside-malibu',
      propertyTitle: 'The Solis Bluff Pavilion',
      propertyCity: 'Malibu',
      propertyImage: '/images/prop-villa.jpg',
      propertyPriceUsd: 12450000,
      marketId: 'US',
      intent: 'token',
      visitMode: 'in-person',
      visitDate: '2026-12-08',
      visitTimeSlot: '4:30 PM',
      tokenAmountUsd: 25000,
      paymentMethod: 'card',
      paymentReference: 'PAY-4182',
      paymentSummaryLabel: 'Visa ending 4242',
      guestName: 'Claire Vance',
      guestEmail: 'claire@example.com',
      guestPhone: '+1 310 555 0194',
      advisorName: 'Eleanor Vance-Sterling',
      status: 'Token Paid',
      timeline: [
        {
          id: 't1',
          timestamp: '2026-11-22T10:00:00.000Z',
          title: 'Token Confirmed',
          description: 'Authorized',
          status: 'current',
        },
      ],
    };

    const resched = applyBookingReschedule(sample, '2026-12-12', '11:30 AM');
    assert.equal(resched.status, 'Rescheduled');
    assert.equal(resched.visitDate, '2026-12-12');
    assert.equal(resched.timeline.length, 2);

    const cancelled = applyBookingCancellation(resched, 'Travel plans changed');
    assert.equal(cancelled.status, 'Cancelled');
    assert.equal(cancelled.timeline.length, 3);

    const comms = buildBookingCommsMockup(sample, 'Aurelia Estates');
    assert.match(comms.emailSubject, /BK-2026-4182/);
    assert.match(comms.smsText, /Aurelia Estates/);
  });
});
