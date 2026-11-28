import { motion, useReducedMotion } from 'framer-motion';
import type { WeddingSettings } from '../types/wedding';
import { OrnamentalDivider } from './Ornaments';

export function StorySection({ settings }: { settings: WeddingSettings }) {
  const prefersReduced = useReducedMotion();

  if (!settings.show_story || !settings.story_items || settings.story_items.length === 0) {
    return null;
  }

  return (
    <section id="story" className="py-14 sm:py-20 px-4 sm:px-6 bg-[#F4ECE0]/55">
      <div className="mx-auto max-w-5xl">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs uppercase tracking-[0.25em] text-[#7A232E]">Our Journey</p>
          <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-[#3B2621]">
            {settings.story_title || 'A Little Story of Us'}
          </h2>
          <OrnamentalDivider />
        </div>

        <div className="mt-10 space-y-12 sm:space-y-16">
          {settings.story_items.map((item, idx) => {
            const isEven = idx % 2 === 0;
            return (
              <motion.article
                key={item.id || idx}
                initial={prefersReduced ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6 }}
                className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-10 items-center"
              >
                {item.image_url && (
                  <div
                    className={`md:col-span-5 ${
                      isEven ? 'md:order-1' : 'md:order-2'
                    }`}
                  >
                    <div className="relative overflow-hidden rounded-t-[140px] rounded-b-2xl border border-[#C59B43]/40 bg-[#FBF7F0] p-2 shadow-md">
                      <img
                        src={item.image_url}
                        alt={item.title}
                        loading="lazy"
                        className="w-full aspect-[4/3] object-cover rounded-t-[132px] rounded-b-xl"
                      />
                    </div>
                  </div>
                )}

                <div
                  className={`${
                    item.image_url ? 'md:col-span-7' : 'md:col-span-12 max-w-2xl mx-auto text-center'
                  } ${isEven ? 'md:order-2' : 'md:order-1'}`}
                >
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#C59B43]/45 bg-[#FBF7F0] px-3.5 py-1 text-xs font-medium text-[#7A232E]">
                    <span>{item.year}</span>
                    {item.subtitle && (
                      <>
                        <span className="text-[#C59B43]">&bull;</span>
                        <span className="text-[#6E544C]">{item.subtitle}</span>
                      </>
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-2xl sm:text-3xl font-semibold text-[#3B2621]">
                    {item.title}
                  </h3>
                  <p className="mt-3 font-serif-body text-sm sm:text-base leading-relaxed text-[#6E544C]">
                    {item.description}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

