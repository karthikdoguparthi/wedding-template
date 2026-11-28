import { motion, useReducedMotion } from 'framer-motion';
import { Car, ExternalLink, Hotel, MapPin, Navigation, Plane } from 'lucide-react';
import type { WeddingSettings } from '../types/wedding';
import { OrnamentalDivider } from './Ornaments';

export function VenueTravelSection({ settings }: { settings: WeddingSettings }) {
  const prefersReduced = useReducedMotion();

  const mapsHref =
    settings.venue_maps_url ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${settings.venue_name}, ${settings.venue_address}`
    )}`;

  const embedSrc = `https://maps.google.com/maps?q=${encodeURIComponent(
    `${settings.venue_name}, ${settings.venue_address}`
  )}&t=&z=14&ie=UTF8&iwloc=&output=embed`;

  return (
    <section id="venue" className="py-14 sm:py-20 px-4 sm:px-6 bg-[#F4ECE0]/55">
      <div className="mx-auto max-w-5xl">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs uppercase tracking-[0.25em] text-[#7A232E]">Hospitality &amp; Stay</p>
          <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-[#3B2621]">
            Venue &amp; Travel
          </h2>
          <OrnamentalDivider />
        </div>

        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.6 }}
          className="mt-8 rounded-3xl border border-[#C59B43]/35 bg-[#FBF7F0] overflow-hidden shadow-md"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Venue Photo */}
            <div className="lg:col-span-5 bg-[#F4ECE0]">
              <img
                src={settings.venue_image_url || '/images/venue-palace.jpg'}
                alt={settings.venue_name}
                loading="lazy"
                className="w-full h-64 lg:h-full object-cover"
              />
            </div>

            {/* Venue Details */}
            <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#C59B43] font-medium">
                  {settings.wedding_city}
                </p>
                <h3 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#3B2621]">
                  {settings.venue_name}
                </h3>
                <p className="mt-2 flex items-start gap-2 text-sm text-[#6E544C]">
                  <MapPin className="w-4 h-4 text-[#7A232E] mt-0.5 shrink-0" />
                  <span>{settings.venue_address}</span>
                </p>

                <div className="mt-5">
                  <a
                    href={mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#7A232E] px-6 py-2.5 text-sm font-medium text-[#FBF7F0] hover:bg-[#591620] transition-colors shadow-sm"
                  >
                    <Navigation className="w-4 h-4" />
                    <span>Get Directions</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                  </a>
                </div>
              </div>

              {/* Embedded Map */}
              <div className="mt-6 rounded-2xl overflow-hidden border border-[#C59B43]/30 h-48 bg-[#F4ECE0]">
                <iframe
                  title={`Map to ${settings.venue_name}`}
                  src={embedSrc}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-full border-0"
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Travel, Parking, Nearby Hotels */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
          {settings.travel_info && (
            <div className="rounded-2xl border border-[#C59B43]/30 bg-[#FBF7F0] p-6">
              <div className="w-10 h-10 rounded-full bg-[#F4ECE0] flex items-center justify-center text-[#7A232E] mb-4">
                <Plane className="w-5 h-5" />
              </div>
              <h4 className="font-display text-xl font-semibold text-[#3B2621]">
                Arriving from Out of Town
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-[#6E544C]">{settings.travel_info}</p>
            </div>
          )}

          {settings.parking_info && (
            <div className="rounded-2xl border border-[#C59B43]/30 bg-[#FBF7F0] p-6">
              <div className="w-10 h-10 rounded-full bg-[#F4ECE0] flex items-center justify-center text-[#7A232E] mb-4">
                <Car className="w-5 h-5" />
              </div>
              <h4 className="font-display text-xl font-semibold text-[#3B2621]">
                Parking &amp; Valet
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-[#6E544C]">{settings.parking_info}</p>
            </div>
          )}

          {settings.nearby_hotels && settings.nearby_hotels.length > 0 && (
            <div className="rounded-2xl border border-[#C59B43]/30 bg-[#FBF7F0] p-6">
              <div className="w-10 h-10 rounded-full bg-[#F4ECE0] flex items-center justify-center text-[#7A232E] mb-4">
                <Hotel className="w-5 h-5" />
              </div>
              <h4 className="font-display text-xl font-semibold text-[#3B2621]">
                Nearby Accommodations
              </h4>
              <ul className="mt-3 space-y-3">
                {settings.nearby_hotels.map((hotel, i) => (
                  <li key={i} className="text-sm border-b border-[#C59B43]/15 pb-2.5 last:border-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[#3B2621]">{hotel.name}</span>
                      {hotel.maps_url && (
                        <a
                          href={hotel.maps_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-[#7A232E] hover:underline shrink-0"
                        >
                          Map
                        </a>
                      )}
                    </div>
                    <p className="text-xs text-[#7A232E]/85">{hotel.distance}</p>
                    {hotel.note && <p className="text-xs text-[#6E544C] mt-0.5">{hotel.note}</p>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

