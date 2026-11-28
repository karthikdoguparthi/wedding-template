import { motion, useReducedMotion } from 'framer-motion';
import { Calendar, MapPin } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { PublicGuestInvite, WeddingSettings } from '../types/wedding';
import { CornerPaisley, OrnamentalDivider } from './Ornaments';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  passed: boolean;
}

function calculateTimeLeft(targetIso: string): TimeLeft {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, passed: true };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    passed: false,
  };
}

export function InvitationCardSection({
  settings,
  guestInvite,
}: {
  settings: WeddingSettings;
  guestInvite?: PublicGuestInvite | null;
}) {
  const prefersReduced = useReducedMotion();
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() =>
    calculateTimeLeft(settings.wedding_date)
  );

  useEffect(() => {
    setTimeLeft(calculateTimeLeft(settings.wedding_date));
    const timer = window.setInterval(() => {
      setTimeLeft(calculateTimeLeft(settings.wedding_date));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [settings.wedding_date]);

  const formattedDate = new Date(settings.wedding_date).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const scrollToRsvp = () => {
    document.getElementById('rsvp')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="home" className="relative py-12 sm:py-20 px-4 sm:px-6 overflow-hidden">
      <div className="mx-auto max-w-5xl">
        {/* Hero Portrait & Printed Invitation Card */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.65 }}
          className="relative rounded-[32px] border border-[#C59B43]/45 bg-[#FBF7F0] shadow-xl shadow-[#3B2621]/8 overflow-hidden"
        >
          {/* Inner Stationery Border */}
          <div className="pointer-events-none absolute inset-3 sm:inset-5 rounded-[24px] border border-[#C59B43]/30 z-10" />
          <CornerPaisley className="pointer-events-none absolute top-4 left-4 sm:top-6 sm:left-6 w-8 h-8 text-[#C59B43]/60 z-10" />
          <CornerPaisley
            flipX
            className="pointer-events-none absolute top-4 right-4 sm:top-6 sm:right-6 w-8 h-8 text-[#C59B43]/60 z-10"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Arch Portrait */}
            <div className="lg:col-span-5 bg-[#F4ECE0]/70 p-6 sm:p-8 flex items-center justify-center">
              <div className="relative w-full max-w-xs aspect-[3/4] rounded-t-full rounded-b-2xl overflow-hidden border-2 border-[#C59B43]/50 shadow-md">
                <img
                  src="/images/couple-hero.jpg"
                  alt={`${settings.groom_name} and ${settings.bride_name}`}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Right Invitation Card Copy */}
            <div className="lg:col-span-7 p-7 sm:p-12 flex flex-col justify-center text-center lg:text-left">
              {settings.welcome_blessing && (
                <p className="text-xs sm:text-sm tracking-[0.2em] text-[#7A232E] font-medium mb-2">
                  {settings.welcome_blessing}
                </p>
              )}

              {guestInvite && (
                <div className="mb-4 rounded-xl bg-[#F4ECE0] border border-[#C59B43]/35 px-4 py-3 text-sm text-[#3B2621]">
                  <p className="font-serif-body italic text-[#7A232E]">
                    Dear {guestInvite.full_name},
                  </p>
                  {guestInvite.personal_message ? (
                    <p className="mt-1 text-xs sm:text-sm text-[#6E544C]">
                      {guestInvite.personal_message}
                    </p>
                  ) : (
                    <p className="mt-1 text-xs sm:text-sm text-[#6E544C]">
                      We would be honored to celebrate this joyful milestone with you.
                    </p>
                  )}
                </div>
              )}

              <p className="text-xs uppercase tracking-[0.24em] text-[#6E544C]">
                The Wedding Celebration Of
              </p>

              <h2 className="mt-2 font-display text-4xl sm:text-6xl font-semibold text-[#3B2621] leading-none">
                {settings.groom_name}
                <span className="font-script text-3xl sm:text-5xl text-[#C59B43] mx-3 font-normal">
                  &amp;
                </span>
                {settings.bride_name}
              </h2>

              <OrnamentalDivider className="lg:justify-start my-5" />

              <p className="font-serif-body text-base sm:text-lg leading-relaxed text-[#3B2621]/90">
                {settings.invitation_message}
              </p>

              {settings.family_message && (
                <p className="mt-4 text-sm leading-relaxed text-[#6E544C]">
                  {settings.family_message}
                </p>
              )}

              <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                <div className="flex items-start gap-3 rounded-2xl bg-[#F4ECE0]/70 px-4 py-3 border border-[#C59B43]/25">
                  <Calendar className="w-4 h-4 text-[#7A232E] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[#6E544C]">
                      Wedding Date
                    </p>
                    <p className="text-sm font-medium text-[#3B2621]">{formattedDate}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-2xl bg-[#F4ECE0]/70 px-4 py-3 border border-[#C59B43]/25">
                  <MapPin className="w-4 h-4 text-[#7A232E] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[#6E544C]">Venue</p>
                    <p className="text-sm font-medium text-[#3B2621]">{settings.venue_name}</p>
                  </div>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                <button
                  type="button"
                  onClick={scrollToRsvp}
                  className="rounded-full bg-[#7A232E] px-7 py-3 text-sm font-medium text-[#FBF7F0] shadow-md shadow-[#7A232E]/20 hover:bg-[#591620] transition-colors cursor-pointer"
                >
                  Kindly RSVP
                </button>
                <a
                  href="#celebrations"
                  className="rounded-full border border-[#C59B43]/60 px-6 py-3 text-sm font-medium text-[#7A232E] hover:bg-[#F4ECE0] transition-colors"
                >
                  View Celebrations
                </a>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Wedding Countdown Timer */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, delay: 0.1 }}
          className="mt-8 rounded-3xl border border-[#C59B43]/35 bg-[#F4ECE0]/75 px-6 py-7 text-center"
        >
          {timeLeft.passed ? (
            <div>
              <p className="font-display text-2xl sm:text-3xl font-semibold text-[#7A232E]">
                The celebrations have begun
              </p>
              <p className="mt-1 text-sm text-[#6E544C]">
                Thank you for being part of our joyous moments in {settings.wedding_city}.
              </p>
            </div>
          ) : (
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-[#6E544C] mb-4">
                Counting Down To Forever
              </p>
              <div className="grid grid-cols-4 gap-2 sm:gap-5 max-w-lg mx-auto">
                {[
                  { label: 'Days', value: timeLeft.days },
                  { label: 'Hours', value: timeLeft.hours },
                  { label: 'Minutes', value: timeLeft.minutes },
                  { label: 'Seconds', value: timeLeft.seconds },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="rounded-2xl bg-[#FBF7F0] border border-[#C59B43]/30 py-3 px-2 shadow-sm"
                  >
                    <div className="font-display text-3xl sm:text-4xl font-semibold text-[#7A232E] tabular-nums">
                      {String(unit.value).padStart(2, '0')}
                    </div>
                    <div className="mt-0.5 text-[11px] uppercase tracking-wider text-[#6E544C]">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}

