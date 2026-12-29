'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Delete,
  Eye,
  EyeOff,
  Lock,
  MessageCircle,
  Plus,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { usePOS } from '@/lib/pos-store';
import { BARISTA_PROFILES, STORE_INFO } from '@/lib/seed-data';
import type { BaristaProfile } from '@/lib/types';
import { cn } from '@/lib/utils';

const HERO_SLIDES = [
  {
    section: 'SECTION 1',
    kicker: 'Section 1 —',
    kickerBold: 'RUBY MOCHA',
    line1: 'LET IT',
    line2: 'POUR',
    copy: 'Single-origin espresso meets slow-melted ruby coulis inside our quiet velvet sanctuary.',
    image: '/images/cafe_ruby_mocha.jpg',
    alt: 'Iced Ruby Velvet Mocha in a gold-rimmed coupe glass on dark velvet backdrop',
  },
  {
    section: 'SECTION 2',
    kicker: 'Section 2 —',
    kickerBold: 'CREAM LATTE',
    line1: 'SILKY',
    line2: 'CREMA',
    copy: 'Micro-foamed dairy and roasted Highland beans crafted warm for every morning service.',
    image: '/images/cafe_velvet_latte.jpg',
    alt: 'Velvet Café Latte with rosetta latte art in a matte cream ceramic cup',
  },
  {
    section: 'SECTION 3',
    kicker: 'Section 3 —',
    kickerBold: 'SLOW MELT',
    line1: 'PURE',
    line2: 'CRAFT',
    copy: 'Dark ganache berry torte and flaky butter pastries paired seamlessly with your bar ticket.',
    image: '/images/cafe_chocolate_torte.jpg',
    alt: 'Dark chocolate ganache torte with ruby berry coulis pour on a cream plate',
  },
];

type AuthMode = 'pin' | 'email';

export function LoginView() {
  const router = useRouter();
  const { loginByPin, loginByCredentials, loginAsBarista, isAuthenticated } =
    usePOS();

  const [slideIdx, setSlideIdx] = useState(0);
  const [authMode, setAuthMode] = useState<AuthMode>('pin');
  const [selectedBaristaId, setSelectedBaristaId] = useState<string>(
    BARISTA_PROFILES[0].id
  );
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [shakePin, setShakePin] = useState(false);

  const [email, setEmail] = useState(BARISTA_PROFILES[0].email);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState('');

  const [helpOpen, setHelpOpen] = useState(false);

  const activeSlide = HERO_SLIDES[slideIdx];
  const selectedBarista =
    BARISTA_PROFILES.find((b) => b.id === selectedBaristaId) ??
    BARISTA_PROFILES[0];

  useEffect(() => {
    const id = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 7500);
    return () => window.clearInterval(id);
  }, []);

  const triggerPinError = (message: string) => {
    setPinError(message);
    setShakePin(true);
    window.setTimeout(() => {
      setShakePin(false);
      setPin('');
    }, 360);
  };

  const handleDigit = (digit: string) => {
    if (pin.length >= 4) return;
    setPinError('');
    const nextPin = pin + digit;
    setPin(nextPin);

    if (nextPin.length === 4) {
      const matched = loginByPin(nextPin, selectedBaristaId);
      if (matched) {
        router.push('/');
      } else {
        const anyMatch = loginByPin(nextPin);
        if (anyMatch) {
          router.push('/');
        } else {
          triggerPinError(`Invalid PIN for ${selectedBarista.name}`);
        }
      }
    }
  };

  const handleBackspace = () => {
    setPinError('');
    setPin((prev) => prev.slice(0, -1));
  };

  const handlePinSubmit = () => {
    if (pin.length < 4) {
      triggerPinError('Enter a 4-digit barista PIN');
      return;
    }
    const matched = loginByPin(pin, selectedBaristaId) ?? loginByPin(pin);
    if (matched) {
      router.push('/');
    } else {
      triggerPinError(`Try demo PIN ${selectedBarista.pin}`);
    }
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError('');
    if (!email.trim() || password.trim().length < 4) {
      setEmailError('Enter your barista email and a password (min 4 chars).');
      return;
    }
    const matched = loginByCredentials(email, password);
    if (matched) {
      router.push('/');
    } else {
      setEmailError('Could not verify those shift credentials.');
    }
  };

  const handleQuickEnter = (barista: BaristaProfile) => {
    setHelpOpen(false);
    loginAsBarista(barista);
    router.push('/');
  };

  const prevSlide = () =>
    setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  const nextSlide = () =>
    setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);

  return (
    <div className="relative min-h-screen w-full rubelle-login-stage text-text-light overflow-hidden flex flex-col">
      {/* Subtle Background Studio Photo (Edge-to-edge blended) */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide.image}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <Image
              src={activeSlide.image}
              alt={activeSlide.alt}
              fill
              priority
              sizes="100vw"
              referrerPolicy="no-referrer"
              className="object-cover object-[28%_50%] lg:object-[24%_50%] opacity-65 rubelle-hero-drift"
            />
          </motion.div>
        </AnimatePresence>
        {/* Measured Rubelle Velvet Vignette Scrim */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_62%_78%_at_31%_52%,rgba(76,14,15,0.12)_0%,rgba(47,10,11,0.58)_52%,rgba(30,7,8,0.94)_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#1e0708]/55 via-[#1e0708]/35 to-[#1e0708]/92"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#1e0708]/92 via-transparent to-[#1e0708]/68"
        />
      </div>

      {/* Fixed Editorial Top Chrome (Matches Rubelle .nav) */}
      <header className="relative z-20 px-5 sm:px-8 lg:pl-[84px] lg:pr-[44px] h-[72px] sm:h-[82px] flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-baseline whitespace-nowrap min-w-0">
          <span className="font-editorial text-[24px] sm:text-[31px] tracking-[0.015em] leading-none text-text-light font-medium">
            {STORE_INFO.name}
          </span>
          <span className="hidden sm:inline font-body text-[15px] lg:text-[18px] text-text-light/85 ml-3.5 tracking-[-0.005em] truncate">
            {STORE_INFO.tagline}
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() =>
              isAuthenticated
                ? router.push('/')
                : handleQuickEnter(selectedBarista)
            }
            className="h-[40px] sm:h-[44px] px-5 sm:px-7 rounded-full border-2 border-text-light text-text-light text-[12px] sm:text-[13px] font-semibold tracking-[0.08em] uppercase hover:bg-text-light hover:text-night transition-colors whitespace-nowrap shrink-0"
          >
            {isAuthenticated ? 'ENTER BAR' : 'DEMO SHIFT'}
          </button>
        </div>
      </header>

      {/* Left Vertical Editorial Rail (Matches Rubelle .rail + .plus) */}
      <aside
        aria-hidden="true"
        className="hidden lg:flex flex-col items-center justify-between fixed z-20 left-[29px] top-0 bottom-0 w-[18px] py-10 pointer-events-none"
      >
        <span />
        <div className="flex flex-col items-center gap-6">
          <span
            className="text-[11px] font-medium tracking-[0.22em] text-text-light/90 whitespace-nowrap"
            style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
          >
            {activeSlide.section}
          </span>
          <div className="w-[2px] h-[116px] bg-accent/65 relative overflow-hidden">
            <div
              className="absolute left-0 top-0 w-full bg-text-light transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                height: `${((slideIdx + 1) / HERO_SLIDES.length) * 100}%`,
              }}
            />
          </div>
        </div>
        <Plus className="w-5 h-5 text-text-light/85" strokeWidth={1.6} />
      </aside>

      {/* Main Split Editorial Hero + Cream Contrast Sign-In Card */}
      <main className="relative z-10 flex-1 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:pl-[92px] lg:pr-[64px] pb-16 lg:pb-14 pt-2 lg:pt-0 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left: Monumental Rubelle Editorial Copy */}
        <section className="lg:col-span-6 xl:col-span-7 flex flex-col justify-between lg:min-h-[560px] py-2 lg:py-8">
          <div className="hidden lg:flex items-center gap-4">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous featured pour"
              className="w-10 h-10 rounded-full flex items-center justify-center text-text-light/90 hover:text-accent transition-colors"
            >
              <ArrowLeft className="w-5 h-5" strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next featured pour"
              className="w-10 h-10 rounded-full flex items-center justify-center text-text-light/90 hover:text-accent transition-colors"
            >
              <ArrowRight className="w-5 h-5" strokeWidth={1.6} />
            </button>
          </div>

          <div className="max-w-[540px] my-auto pt-4 lg:pt-12">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide.section}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="text-[14px] sm:text-[18px] text-text-light/90 tracking-[-0.005em] mb-2 sm:mb-3">
                  {activeSlide.kicker}{' '}
                  <strong className="font-semibold text-cream">
                    {activeSlide.kickerBold}
                  </strong>
                </div>

                <h1 className="font-editorial text-[56px] sm:text-[82px] xl:text-[112px] leading-[0.9] tracking-[-0.02em] text-text-light font-medium text-balance">
                  <span className="block">{activeSlide.line1}</span>
                  <span className="block">{activeSlide.line2}</span>
                </h1>

                <p className="mt-4 sm:mt-6 text-[14.5px] sm:text-[17px] leading-[1.55] text-text-light/85 max-w-[38ch]">
                  {activeSlide.copy}
                </p>

                <div className="mt-6 flex items-center gap-3 text-[12px] text-text-muted tracking-[0.04em]">
                  <span>{STORE_INFO.branch}</span>
                  <span aria-hidden="true">·</span>
                  <span>{STORE_INFO.displayDate}</span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom Pagination Dots / Dashes (Matches Rubelle .dots) */}
          <div className="hidden lg:flex items-center gap-4 pt-6">
            {HERO_SLIDES.map((slide, idx) => {
              const active = idx === slideIdx;
              return (
                <button
                  key={slide.section}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`View ${slide.kickerBold}`}
                  className={cn(
                    'rounded-full transition-all duration-300',
                    active
                      ? 'w-6 h-[3.5px] bg-text-light'
                      : 'w-2.5 h-2.5 bg-[#86716f] hover:bg-accent'
                  )}
                />
              );
            })}
          </div>
        </section>

        {/* Right: Silky Cream Rubelle Contrast Sign-In Panel (Echoes Section 2 — CREAM) */}
        <section className="lg:col-span-6 xl:col-span-5 flex justify-center lg:justify-end">
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[440px] rubelle-cream-card rounded-[28px] p-6 sm:p-8"
          >
            {/* Card Header */}
            <div className="mb-5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-fruit mb-1.5">
                {selectedBarista.register} · Shift Access
              </div>
              <h2 className="font-editorial text-[36px] sm:text-[42px] leading-[0.98] tracking-[-0.025em] text-cream-head font-medium">
                Sign In
              </h2>
            </div>

            {/* Interactive Mode Switch: PIN Pad | Email Login */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-cream-head/10 mb-5">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('pin');
                  setPinError('');
                }}
                className={cn(
                  'h-9 rounded-full text-[12.5px] font-semibold tracking-[0.02em] transition-all whitespace-nowrap',
                  authMode === 'pin'
                    ? 'bg-cream-head text-text-light shadow-sm'
                    : 'text-cream-head/75 hover:text-cream-head'
                )}
              >
                Barista PIN
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('email');
                  setEmailError('');
                }}
                className={cn(
                  'h-9 rounded-full text-[12.5px] font-semibold tracking-[0.02em] transition-all whitespace-nowrap',
                  authMode === 'email'
                    ? 'bg-cream-head text-text-light shadow-sm'
                    : 'text-cream-head/75 hover:text-cream-head'
                )}
              >
                Email Login
              </button>
            </div>

            <AnimatePresence mode="wait">
              {authMode === 'pin' ? (
                <motion.div
                  key="pin-mode"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-4"
                >
                  {/* Staff Selector */}
                  <div className="grid grid-cols-3 gap-2">
                    {BARISTA_PROFILES.map((barista) => {
                      const active = barista.id === selectedBaristaId;
                      return (
                        <button
                          key={barista.id}
                          type="button"
                          onClick={() => {
                            setSelectedBaristaId(barista.id);
                            setEmail(barista.email);
                            setPin('');
                            setPinError('');
                          }}
                          className={cn(
                            'rounded-xl py-2.5 px-2 text-center transition-all border',
                            active
                              ? 'bg-cream-head text-text-light border-cream-head'
                              : 'bg-white/45 text-text-dark border-cream-head/15 hover:border-cream-head/45'
                          )}
                        >
                          <div className="text-[12px] font-bold tracking-[0.08em]">
                            {barista.initials}
                          </div>
                          <div
                            className={cn(
                              'text-[11px] font-medium truncate mt-0.5',
                              active ? 'text-cream/90' : 'text-cream-head/80'
                            )}
                          >
                            {barista.name.split(' ')[0]}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* 4-Dot PIN Indicator */}
                  <div className="pt-1">
                    <div
                      className={cn(
                        'flex items-center justify-center gap-4 h-11',
                        shakePin && 'rubelle-shake'
                      )}
                      aria-live="polite"
                    >
                      {[0, 1, 2, 3].map((slot) => {
                        const filled = slot < pin.length;
                        return (
                          <span
                            key={slot}
                            className={cn(
                              'w-3.5 h-3.5 rounded-full transition-all duration-150',
                              filled
                                ? 'bg-cream-head scale-110'
                                : 'border-2 border-cream-head/40 bg-transparent'
                            )}
                          />
                        );
                      })}
                    </div>
                    <div className="text-center text-[11.5px] min-h-[18px]">
                      {pinError ? (
                        <span className="text-fruit font-semibold">
                          {pinError}
                        </span>
                      ) : (
                        <span className="text-cream-head/70 tabular-nums">
                          {selectedBarista.name} · Demo PIN{' '}
                          <strong className="font-mono text-cream-head">
                            {selectedBarista.pin}
                          </strong>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 3x4 Tactile Keypad */}
                  <div className="grid grid-cols-3 gap-2">
                    {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(
                      (digit) => (
                        <button
                          key={digit}
                          type="button"
                          onClick={() => handleDigit(digit)}
                          className="h-12 rounded-xl rubelle-key-btn font-mono text-[18px] font-medium tabular-nums"
                        >
                          {digit}
                        </button>
                      )
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setPin('');
                        setPinError('');
                      }}
                      className="h-12 rounded-xl rubelle-key-btn text-[12px] font-semibold tracking-[0.04em]"
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDigit('0')}
                      className="h-12 rounded-xl rubelle-key-btn font-mono text-[18px] font-medium tabular-nums"
                    >
                      0
                    </button>
                    <button
                      type="button"
                      onClick={handleBackspace}
                      aria-label="Backspace digit"
                      className="h-12 rounded-xl rubelle-key-btn flex items-center justify-center"
                    >
                      <Delete className="w-5 h-5" strokeWidth={1.75} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handlePinSubmit}
                    className="w-full h-12 rounded-full rubelle-login-submit text-[13px] font-semibold tracking-[0.08em] uppercase flex items-center justify-center gap-2 mt-1"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    Unlock Espresso Bar
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="email-mode"
                  onSubmit={handleEmailSubmit}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-4"
                >
                  <label className="block space-y-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cream-head/80 block">
                      Barista Email
                    </span>
                    <input
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="kasun@velvetroast.lk"
                      className="w-full h-12 rounded-full rubelle-login-field px-4 text-[14px]"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cream-head/80 block">
                      Password or PIN
                    </span>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password or 4-digit PIN"
                        className="w-full h-12 rounded-full rubelle-login-field pl-4 pr-12 text-[14px]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={
                          showPassword ? 'Hide password' : 'Show password'
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-cream-head/65 hover:text-cream-head"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </label>

                  {emailError && (
                    <p className="text-[12px] font-semibold text-fruit">
                      {emailError}
                    </p>
                  )}

                  <div className="flex items-center justify-between text-[12px] text-cream-head/75 pt-0.5">
                    <span>Demo access available</span>
                    <button
                      type="button"
                      onClick={() => {
                        setEmail(selectedBarista.email);
                        setPassword(selectedBarista.pin);
                        setEmailError('');
                      }}
                      className="font-semibold text-fruit hover:text-cream-head underline underline-offset-4 transition-colors"
                    >
                      Fill demo details
                    </button>
                  </div>

                  <button
                    type="submit"
                    className="w-full h-12 rounded-full rubelle-login-submit text-[13px] font-semibold tracking-[0.08em] uppercase flex items-center justify-center gap-2 mt-2"
                  >
                    Sign In to Bar
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <p className="text-center text-[11.5px] text-cream-head/65 pt-2">
                    {STORE_INFO.address}
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </section>
      </main>

      {/* Mobile Dots */}
      <div className="lg:hidden relative z-10 flex items-center justify-center gap-3 pb-7">
        {HERO_SLIDES.map((slide, idx) => {
          const active = idx === slideIdx;
          return (
            <button
              key={slide.section}
              type="button"
              onClick={() => setSlideIdx(idx)}
              aria-label={`View ${slide.kickerBold}`}
              className={cn(
                'rounded-full transition-all duration-300',
                active ? 'w-6 h-[3px] bg-text-light' : 'w-2 h-2 bg-[#86716f]'
              )}
            />
          );
        })}
      </div>

      {/* Rubelle Iconic Rose-Copper Circular Help Button (.chat) */}
      <div className="fixed z-30 right-5 bottom-5 sm:right-8 sm:bottom-6">
        <AnimatePresence>
          {helpOpen && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className="absolute right-0 bottom-[68px] sm:bottom-[76px] w-[280px] rubelle-cream-card rounded-2xl p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-editorial text-[20px] text-cream-head leading-none">
                  Demo Shift PINs
                </h3>
                <button
                  type="button"
                  onClick={() => setHelpOpen(false)}
                  aria-label="Close help"
                  className="w-7 h-7 rounded-full flex items-center justify-center text-cream-head/70 hover:text-cream-head"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-1.5">
                {BARISTA_PROFILES.map((barista) => (
                  <button
                    key={barista.id}
                    type="button"
                    onClick={() => handleQuickEnter(barista)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-white/55 hover:bg-cream-head hover:text-text-light border border-cream-head/15 text-left transition-colors group"
                  >
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-semibold truncate">
                        {barista.name}
                      </div>
                      <div className="text-[10.5px] text-cream-head/70 group-hover:text-cream/80 truncate">
                        {barista.role}
                      </div>
                    </div>
                    <span className="font-mono text-[12px] font-semibold tabular-nums shrink-0 ml-2">
                      {barista.pin}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={() => setHelpOpen((o) => !o)}
          aria-label="Barista shift help and demo PINs"
          className="w-[54px] h-[54px] sm:w-[64px] sm:h-[64px] rounded-full bg-accent text-white flex items-center justify-center shadow-[0_8px_28px_rgba(0,0,0,0.34)] hover:bg-accent-soft hover:text-night transition-colors"
        >
          {helpOpen ? (
            <X className="w-5 h-5" strokeWidth={2.2} />
          ) : (
            <MessageCircle className="w-6 h-6" strokeWidth={2.2} />
          )}
        </button>
      </div>
    </div>
  );
}
