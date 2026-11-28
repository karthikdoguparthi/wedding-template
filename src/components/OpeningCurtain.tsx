import { motion, useReducedMotion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import type { PublicGuestInvite, WeddingSettings } from '../types/wedding';
import { BrassDiyaIcon, CornerPaisley, MandalaWatermark, OrnamentalDivider } from './Ornaments';

interface OpeningCurtainProps {
  settings: WeddingSettings;
  guestInvite?: PublicGuestInvite | null;
  onOpen: () => void;
}

export function OpeningCurtain({ settings, guestInvite, onOpen }: OpeningCurtainProps) {
  const prefersReduced = useReducedMotion();

  const formattedDate = new Date(settings.wedding_date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={
        prefersReduced
          ? { opacity: 0 }
          : { opacity: 0, y: -24, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } }
      }
      className="fixed inset-0 z-50 flex items-center justify-center paper-texture p-4 sm:p-6 overflow-y-auto"
    >
      {/* Subtle rotating mandala watermark */}
      <motion.div
        animate={prefersReduced ? undefined : { rotate: 360 }}
        transition={{ duration: 120, repeat: Infinity, ease: 'linear' }}
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
      >
        <MandalaWatermark className="w-[460px] h-[460px] sm:w-[620px] sm:h-[620px] text-[#C59B43]/15" />
      </motion.div>

      <motion.div
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-xl rounded-[28px] border border-[#C59B43]/50 bg-[#FBF7F0]/95 px-6 py-10 sm:px-12 sm:py-14 text-center shadow-2xl shadow-[#3B2621]/10"
      >
        {/* Inner hairline border */}
        <div className="pointer-events-none absolute inset-3 rounded-[20px] border border-[#C59B43]/30" />

        {/* Corner ornaments */}
        <CornerPaisley className="pointer-events-none absolute top-4 left-4 w-9 h-9 text-[#C59B43]/60" />
        <CornerPaisley
          flipX
          className="pointer-events-none absolute top-4 right-4 w-9 h-9 text-[#C59B43]/60"
        />
        <CornerPaisley
          flipY
          className="pointer-events-none absolute bottom-4 left-4 w-9 h-9 text-[#C59B43]/60"
        />
        <CornerPaisley
          flipX
          flipY
          className="pointer-events-none absolute bottom-4 right-4 w-9 h-9 text-[#C59B43]/60"
        />

        <div className="relative z-10 flex flex-col items-center">
          <BrassDiyaIcon className="w-10 h-10 mb-3" />

          {settings.welcome_blessing && (
            <p className="text-xs sm:text-sm tracking-[0.2em] text-[#7A232E]/85 font-medium mb-2">
              {settings.welcome_blessing}
            </p>
          )}

          {guestInvite ? (
            <p className="font-serif-body italic text-sm sm:text-base text-[#7A232E] max-w-md mb-4">
              Dear {guestInvite.full_name}, we would be delighted to have you join us for our
              celebrations.
            </p>
          ) : (
            <p className="text-xs uppercase tracking-[0.25em] text-[#6E544C] mb-4">
              You Are Warmly Invited
            </p>
          )}

          <h1 className="font-display text-4xl sm:text-6xl font-semibold text-[#3B2621] tracking-tight leading-tight">
            {settings.groom_name}
            <span className="font-script text-3xl sm:text-5xl text-[#C59B43] mx-3 font-normal">
              &amp;
            </span>
            {settings.bride_name}
          </h1>

          <OrnamentalDivider className="my-5" />

          <p className="font-serif-body text-sm sm:text-base text-[#6E544C] tracking-wide">
            {formattedDate} &bull; {settings.wedding_city}
          </p>

          <button
            type="button"
            onClick={onOpen}
            className="mt-8 inline-flex items-center gap-2.5 rounded-full bg-[#7A232E] px-8 py-3.5 text-sm sm:text-base font-medium text-[#FBF7F0] shadow-lg shadow-[#7A232E]/25 hover:bg-[#591620] active:scale-[0.98] transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#E2C98A]" />
            <span>Open Invitation</span>
          </button>

          <p className="mt-4 text-[11px] text-[#6E544C]/80">
            Includes soft instrumental ambience &bull; Tap to enter
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

