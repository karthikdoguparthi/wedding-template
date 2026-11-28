import { motion, useReducedMotion } from 'framer-motion';
import {
  Calendar,
  Clock,
  ExternalLink,
  Flame,
  Flower2,
  Heart,
  MapPin,
  Music,
  Shirt,
  Sparkles,
  Sun,
  Wine,
} from 'lucide-react';
import type { WeddingEvent } from '../types/wedding';
import { OrnamentalDivider } from './Ornaments';

function EventIcon({ name }: { name: string }) {
  const cls = 'w-5 h-5 text-[#7A232E]';
  switch (name) {
    case 'sun':
      return <Sun className={cls} />;
    case 'flower':
      return <Flower2 className={cls} />;
    case 'music':
      return <Music className={cls} />;
    case 'flame':
      return <Flame className={cls} />;
    case 'wine':
      return <Wine className={cls} />;
    case 'heart':
      return <Heart className={cls} />;
    default:
      return <Sparkles className={cls} />;
  }
}

function formatEventDate(dateStr: string): string {
  const date = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function EventsTimelineSection({ events }: { events: WeddingEvent[] }) {
  const prefersReduced = useReducedMotion();

  return (
    <section id="celebrations" className="py-14 sm:py-20 px-4 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs uppercase tracking-[0.25em] text-[#7A232E]">Wedding Itinerary</p>
          <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-[#3B2621]">
            Celebrations &amp; Functions
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#6E544C]">
            Three days of rituals, music, laughter, and heartfelt moments together.
          </p>
          <OrnamentalDivider />
        </div>

        {events.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-[#C59B43]/30 bg-[#F4ECE0]/50 p-10 text-center text-sm text-[#6E544C]">
            Celebration schedule will be announced soon.
          </div>
        ) : (
          <div className="mt-10 relative">
            {/* Vertical timeline spine on desktop */}
            <div
              className="hidden md:block absolute left-8 top-6 bottom-6 w-[1px] bg-gradient-to-b from-[#C59B43]/20 via-[#C59B43]/60 to-[#C59B43]/20"
              aria-hidden="true"
            />

            <div className="space-y-6 sm:space-y-8">
              {events.map((ev, index) => {
                const mapsHref =
                  ev.maps_url ||
                  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${ev.venue_name} ${ev.venue_address}`
                  )}`;

                return (
                  <motion.article
                    key={ev.id}
                    initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.5, delay: Math.min(index * 0.05, 0.2) }}
                    className="relative md:pl-20"
                  >
                    {/* Timeline Node */}
                    <div className="hidden md:flex absolute left-3 top-8 w-10 h-10 rounded-full border border-[#C59B43]/60 bg-[#FBF7F0] items-center justify-center shadow-sm">
                      <EventIcon name={ev.icon_name} />
                    </div>

                    <div className="rounded-3xl border border-[#C59B43]/35 bg-[#FBF7F0] shadow-sm hover:shadow-md transition-shadow overflow-hidden">
                      <div className="grid grid-cols-1 lg:grid-cols-12">
                        {ev.cover_image_url && (
                          <div className="lg:col-span-4 bg-[#F4ECE0]">
                            <img
                              src={ev.cover_image_url}
                              alt={ev.title}
                              loading="lazy"
                              className="w-full h-48 lg:h-full object-cover"
                            />
                          </div>
                        )}

                        <div
                          className={`p-6 sm:p-8 ${
                            ev.cover_image_url ? 'lg:col-span-8' : 'lg:col-span-12'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <span className="md:hidden inline-flex w-8 h-8 rounded-full border border-[#C59B43]/50 bg-[#F4ECE0] items-center justify-center">
                                <EventIcon name={ev.icon_name} />
                              </span>
                              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#3B2621]">
                                {ev.title}
                              </h3>
                            </div>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs sm:text-sm text-[#7A232E] font-medium">
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar className="w-4 h-4 text-[#C59B43]" />
                              {formatEventDate(ev.event_date)}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <Clock className="w-4 h-4 text-[#C59B43]" />
                              {ev.start_time}
                              {ev.end_time ? ` – ${ev.end_time}` : ''}
                            </span>
                          </div>

                          <p className="mt-3 font-serif-body text-sm sm:text-base leading-relaxed text-[#3B2621]/90">
                            {ev.description}
                          </p>

                          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                            <div className="rounded-2xl bg-[#F4ECE0]/70 px-3.5 py-2.5 border border-[#C59B43]/20">
                              <p className="text-[11px] uppercase tracking-wider text-[#6E544C] flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 text-[#7A232E]" /> Venue
                              </p>
                              <p className="mt-0.5 font-medium text-[#3B2621]">{ev.venue_name}</p>
                              <p className="text-xs text-[#6E544C]">{ev.venue_address}</p>
                            </div>

                            {ev.dress_code && (
                              <div className="rounded-2xl bg-[#F4ECE0]/70 px-3.5 py-2.5 border border-[#C59B43]/20">
                                <p className="text-[11px] uppercase tracking-wider text-[#6E544C] flex items-center gap-1">
                                  <Shirt className="w-3.5 h-3.5 text-[#7A232E]" /> Dress Code
                                </p>
                                <p className="mt-0.5 font-medium text-[#3B2621]">{ev.dress_code}</p>
                              </div>
                            )}
                          </div>

                          {ev.notes && (
                            <p className="mt-3 text-xs italic text-[#6E544C]">
                              Note: {ev.notes}
                            </p>
                          )}

                          <div className="mt-5">
                            <a
                              href={mapsHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full border border-[#C59B43]/60 px-4 py-2 text-xs font-medium text-[#7A232E] hover:bg-[#7A232E] hover:text-[#FBF7F0] transition-colors"
                            >
                              <MapPin className="w-3.5 h-3.5" />
                              <span>View Location</span>
                              <ExternalLink className="w-3 h-3 opacity-75" />
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

