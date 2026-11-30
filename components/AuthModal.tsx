'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  ShieldCheck,
  Smartphone,
  User,
  X,
} from 'lucide-react';
import {
  generateSimulatedOtp,
  validateAuthCredentials,
  validateOtpCode,
} from '@/lib/bookingFlow';
import { usePortalStore } from './PortalStoreProvider';

type AuthMode = 'signin' | 'signup' | 'otp' | 'forgot';

export default function AuthModal() {
  const {
    branding,
    authModalOpen,
    closeAuthModal,
    signedInUser,
    userProfile,
    signIn,
    signOut,
    addToast,
  } = usePortalStore();

  const [mode, setMode] = useState<AuthMode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('claire@privateoffice.io');
  const [password, setPassword] = useState('Residence@2026');
  const [phone, setPhone] = useState('+1 (310) 555-0194');
  const [sentOtp, setSentOtp] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  if (!authModalOpen) return null;

  const handleEmailAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const check = validateAuthCredentials({
      mode: mode === 'signup' ? 'signup' : mode === 'forgot' ? 'forgot' : 'signin',
      email,
      password,
      name,
    });
    if (!check.ok) {
      setError(check.error || 'Please check your credentials.');
      return;
    }

    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      if (mode === 'forgot') {
        setForgotSent(true);
        addToast({
          title: 'Reset link sent',
          description: `Password reset instructions dispatched to ${email}.`,
          variant: 'info',
        });
        return;
      }
      const displayName =
        mode === 'signup'
          ? name.trim()
          : email
              .split('@')[0]
              .replace(/[._-]+/g, ' ')
              .replace(/\b\w/g, (c) => c.toUpperCase());
      signIn(displayName, { email, provider: 'email' });
      addToast({
        title: mode === 'signup' ? 'Account created' : 'Signed in successfully',
        description: `Welcome to ${branding.agencyName}, ${displayName}.`,
        variant: 'success',
      });
      closeAuthModal();
    }, 350);
  };

  const handleGoogleSimulation = () => {
    setError('');
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      signIn('Claire Thornton', {
        email: 'claire.thornton@gmail.com',
        provider: 'google',
      });
      addToast({
        title: 'Signed in with Google',
        description: 'Client profile synced with your saved residences.',
        variant: 'success',
      });
      closeAuthModal();
    }, 350);
  };

  const handleSendOtp = () => {
    setError('');
    if (phone.trim().length < 7) {
      setError('Enter a valid mobile number to receive your OTP.');
      return;
    }
    const code = generateSimulatedOtp(Date.now());
    setSentOtp(code);
    setOtpInput('');
    addToast({
      title: 'OTP Code Sent (Simulated)',
      description: `Your 6-digit verification code is ${code}.`,
      variant: 'info',
    });
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!sentOtp || !validateOtpCode(otpInput, sentOtp)) {
      setError('Invalid 6-digit OTP code. Please verify and try again.');
      return;
    }
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      signIn('Claire Thornton', { phone, provider: 'otp' });
      addToast({
        title: 'Mobile OTP verified',
        description: 'Welcome to your Private Client Portal.',
        variant: 'success',
      });
      closeAuthModal();
    }, 300);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Client authentication"
      className="fixed inset-0 z-[95] bg-[#0B2B2B]/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-[#FFFDF8] dark:bg-[#123C3A] border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 shadow-2xl overflow-hidden">
        <div className="px-6 py-5 bg-[#0B2B2B] text-[#FFFDF8] flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E8A34F]">
              {branding.agencyName} Private Access
            </p>
            <h2 className="font-display text-2xl font-medium mt-0.5">
              {signedInUser
                ? 'Active Client Account'
                : mode === 'signup'
                  ? 'Create Client Account'
                  : mode === 'otp'
                    ? 'Sign In via Mobile OTP'
                    : mode === 'forgot'
                      ? 'Reset Password'
                      : 'Sign In to Portal'}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close authentication modal"
            className="w-9 h-9 rounded-xl bg-[#FFFDF8]/12 hover:bg-[#FFFDF8]/22 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {signedInUser ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#F3EBDD]/65 dark:bg-[#0B2B2B]/65 flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-[#0B2B2B] dark:bg-[#C8643C] text-[#FFFDF8] font-display text-xl font-semibold flex items-center justify-center shrink-0">
                  {signedInUser.slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0 text-xs">
                  <p className="font-semibold text-sm text-[#0B2B2B] dark:text-[#FFFDF8] truncate">
                    {signedInUser}
                  </p>
                  <p className="text-[#6B6B6B] dark:text-[#9DB4A0] truncate">
                    {userProfile?.email ?? 'Verified Client Member'}
                  </p>
                  <p className="text-[11px] text-[#C8643C] dark:text-[#E8A34F] mt-0.5">
                    Provider: {(userProfile?.authProvider ?? 'email').toUpperCase()}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <Link
                  href="/dashboard"
                  onClick={closeAuthModal}
                  className="h-10 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] font-semibold flex items-center justify-center"
                >
                  Open Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    signOut();
                    addToast({
                      title: 'Signed out',
                      variant: 'info',
                    });
                    closeAuthModal();
                  }}
                  className="h-10 rounded-xl border border-[#0B2B2B]/16 dark:border-[#F3EBDD]/20 font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Auth Mode Tabs */}
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F3EBDD]/70 dark:bg-[#0B2B2B]/70 text-xs font-semibold">
                {(
                  [
                    ['signin', 'Email Sign In'],
                    ['signup', 'Sign Up'],
                    ['otp', 'Mobile OTP'],
                  ] as const
                ).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setMode(m);
                      setError('');
                      setForgotSent(false);
                    }}
                    className={`h-8 rounded-lg cursor-pointer transition-colors ${
                      mode === m
                        ? 'bg-[#0B2B2B] text-[#FFFDF8] dark:bg-[#C8643C]'
                        : 'text-[#6B6B6B] dark:text-[#9DB4A0]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Google Quick Button */}
              {mode !== 'forgot' && (
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleGoogleSimulation}
                  className="w-full h-10 rounded-xl border border-[#0B2B2B]/16 dark:border-[#F3EBDD]/20 bg-[#FFFDF8] dark:bg-[#0B2B2B]/60 hover:border-[#C8643C] text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-[#C8643C] dark:text-[#E8A34F]" />
                  <span>Continue with Google (Simulated)</span>
                </button>
              )}

              {/* OTP Flow */}
              {mode === 'otp' ? (
                <form onSubmit={handleVerifyOtp} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] mb-1">
                      Mobile Phone Number
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="flex-1 h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 dark:border-[#F3EBDD]/18 text-sm"
                      />
                      <button
                        type="button"
                        onClick={handleSendOtp}
                        className="h-10 px-3.5 rounded-xl bg-[#0B2B2B] dark:bg-[#C8643C] text-[#FFFDF8] font-semibold cursor-pointer whitespace-nowrap"
                      >
                        {sentOtp ? 'Resend OTP' : 'Send OTP'}
                      </button>
                    </div>
                  </div>

                  {sentOtp && (
                    <div className="p-3 rounded-xl bg-[#9DB4A0]/20 border border-[#9DB4A0]/40 text-xs flex items-center justify-between">
                      <span>Simulated SMS OTP Code:</span>
                      <span className="font-mono font-bold text-sm text-[#0B2B2B] dark:text-[#E8A34F]">
                        {sentOtp}
                      </span>
                    </div>
                  )}

                  {sentOtp && (
                    <div>
                      <label className="block font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] mb-1">
                        Enter 6-Digit OTP
                      </label>
                      <input
                        type="text"
                        maxLength={6}
                        value={otpInput}
                        onChange={(e) => setOtpInput(e.target.value)}
                        placeholder="000000"
                        className="w-full h-10 px-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 text-center font-mono text-base tracking-[0.25em]"
                      />
                    </div>
                  )}

                  {error && (
                    <p role="alert" className="text-[#C8643C] font-semibold">
                      {error}
                    </p>
                  )}

                  {sentOtp && (
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full h-10 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {loading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Smartphone className="w-4 h-4" />
                      )}
                      <span>Verify OTP &amp; Sign In</span>
                    </button>
                  )}
                </form>
              ) : (
                <form onSubmit={handleEmailAuth} className="space-y-3.5 text-xs">
                  {mode === 'signup' && (
                    <div>
                      <label className="block font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] mb-1">
                        Full Name
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-[#6B6B6B] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Claire Thornton"
                          className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 text-sm"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block font-semibold text-[#6B6B6B] dark:text-[#9DB4A0] mb-1">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#6B6B6B] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 text-sm"
                      />
                    </div>
                  </div>

                  {mode !== 'forgot' && (
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="font-semibold text-[#6B6B6B] dark:text-[#9DB4A0]">
                          Password
                        </label>
                        {mode === 'signin' && (
                          <button
                            type="button"
                            onClick={() => {
                              setMode('forgot');
                              setError('');
                            }}
                            className="text-[11px] font-semibold text-[#C8643C] dark:text-[#E8A34F] hover:underline cursor-pointer"
                          >
                            Forgot password?
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <KeyRound className="w-4 h-4 text-[#6B6B6B] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#F3EBDD]/55 dark:bg-[#0B2B2B]/65 border border-[#0B2B2B]/14 text-sm"
                        />
                      </div>
                    </div>
                  )}

                  {forgotSent && (
                    <div className="p-3 rounded-xl bg-[#9DB4A0]/20 text-[#0B2B2B] dark:text-[#FFFDF8] flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#C8643C]" />
                      <span>Reset link dispatched to {email}.</span>
                    </div>
                  )}

                  {error && (
                    <p role="alert" className="text-[#C8643C] font-semibold">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-10 rounded-xl bg-gradient-copper-amber text-[#FFFDF8] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>
                      {mode === 'signup'
                        ? 'Create Account'
                        : mode === 'forgot'
                          ? 'Send Reset Instructions'
                          : 'Sign In'}
                    </span>
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
