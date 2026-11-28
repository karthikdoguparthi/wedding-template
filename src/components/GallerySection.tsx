import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { GalleryPhoto } from '../types/wedding';
import { OrnamentalDivider } from './Ornaments';

export function GallerySection({ photos }: { photos: GalleryPhoto[] }) {
  const prefersReduced = useReducedMotion();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(photos.map((p) => p.category).filter(Boolean)));
    return ['All', ...unique];
  }, [photos]);

  const filteredPhotos = useMemo(() => {
    if (selectedCategory === 'All') return photos;
    return photos.filter((p) => p.category === selectedCategory);
  }, [photos, selectedCategory]);

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const showPrev = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + filteredPhotos.length) % filteredPhotos.length
    );
  }, [filteredPhotos.length]);

  const showNext = useCallback(() => {
    setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % filteredPhotos.length));
  }, [filteredPhotos.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, closeLightbox, showPrev, showNext]);

  return (
    <section id="gallery" className="py-14 sm:py-20 px-4 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs uppercase tracking-[0.25em] text-[#7A232E]">Captured Moments</p>
          <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold text-[#3B2621]">
            Photo Gallery
          </h2>
          <OrnamentalDivider />
        </div>

        {/* Category Filters */}
        {categories.length > 2 && (
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setLightboxIndex(null);
                }}
                className={`px-4 py-1.5 rounded-full text-xs sm:text-sm transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#7A232E] text-[#FBF7F0] font-medium'
                    : 'border border-[#C59B43]/40 bg-[#FBF7F0] text-[#6E544C] hover:bg-[#F4ECE0]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {filteredPhotos.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-[#C59B43]/30 bg-[#F4ECE0]/50 p-10 text-center text-sm text-[#6E544C]">
            Photos will be added soon.
          </div>
        ) : (
          <div className="mt-8 columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
            {filteredPhotos.map((photo, index) => (
              <motion.button
                key={photo.id}
                type="button"
                onClick={() => setLightboxIndex(index)}
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.45 }}
                className="group relative block w-full break-inside-avoid overflow-hidden rounded-2xl border border-[#C59B43]/35 bg-[#F4ECE0] text-left shadow-sm hover:shadow-md transition-all cursor-pointer"
              >
                <img
                  src={photo.image_url}
                  alt={photo.title || photo.caption || 'Wedding memory'}
                  loading="lazy"
                  className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                {(photo.title || photo.caption) && (
                  <div className="p-3.5 bg-[#FBF7F0]">
                    {photo.title && (
                      <p className="font-display text-lg font-semibold text-[#3B2621]">
                        {photo.title}
                      </p>
                    )}
                    {photo.caption && (
                      <p className="text-xs text-[#6E544C] mt-0.5">{photo.caption}</p>
                    )}
                  </div>
                )}
              </motion.button>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && filteredPhotos[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#231411]/92 backdrop-blur-sm p-4"
            onClick={closeLightbox}
          >
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Close photo viewer"
              className="absolute top-4 right-4 p-2.5 rounded-full bg-[#FBF7F0]/15 text-[#FBF7F0] hover:bg-[#FBF7F0]/25 transition-colors cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>

            {filteredPhotos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    showPrev();
                  }}
                  aria-label="Previous photo"
                  className="absolute left-3 sm:left-6 p-3 rounded-full bg-[#FBF7F0]/15 text-[#FBF7F0] hover:bg-[#FBF7F0]/25 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    showNext();
                  }}
                  aria-label="Next photo"
                  className="absolute right-3 sm:right-6 p-3 rounded-full bg-[#FBF7F0]/15 text-[#FBF7F0] hover:bg-[#FBF7F0]/25 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}

            <div
              className="max-w-4xl w-full flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={filteredPhotos[lightboxIndex].image_url}
                alt={filteredPhotos[lightboxIndex].title || 'Wedding photo'}
                className="max-h-[78vh] w-auto rounded-2xl object-contain shadow-2xl"
              />
              {(filteredPhotos[lightboxIndex].title || filteredPhotos[lightboxIndex].caption) && (
                <div className="mt-4 text-center text-[#FBF7F0]">
                  {filteredPhotos[lightboxIndex].title && (
                    <p className="font-display text-2xl">
                      {filteredPhotos[lightboxIndex].title}
                    </p>
                  )}
                  {filteredPhotos[lightboxIndex].caption && (
                    <p className="text-sm text-[#FBF7F0]/80 mt-1">
                      {filteredPhotos[lightboxIndex].caption}
                    </p>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

