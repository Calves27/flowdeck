import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { TESTIMONIAL_PAIRS } from '../data/prompts';
import { EASE_EDITORIAL, Reveal, SPRING_CARD } from './MotionPrimitives';
import { SplitWordsHeading } from './SplitWordsHeading';

export const TestimonialsSection: React.FC = () => {
  const [activeSlide, setActiveSlide] = useState(0);
  const current = TESTIMONIAL_PAIRS[activeSlide];

  const handlePrev = () => {
    setActiveSlide((prev) => (prev === 0 ? TESTIMONIAL_PAIRS.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveSlide((prev) => (prev === TESTIMONIAL_PAIRS.length - 1 ? 0 : prev + 1));
  };

  return (
    <section
      aria-labelledby="testimonials-heading"
      className="mx-auto max-w-[1180px] px-4 py-16 sm:px-6 lg:py-24"
    >
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium text-[#64748B]">Testimoni</p>
          <SplitWordsHeading
            as="h2"
            id="testimonials-heading"
            className="mt-2.5 text-balance text-[32px] leading-[1.12] font-bold tracking-[-0.03em] text-[#111315] sm:text-[42px]"
            segments={[
              { text: 'Kisah Nyata Dibagikan' },
              {
                text: 'oleh Kreator Kami',
                className: 'font-editorial text-[38px] font-normal sm:text-[50px]',
              },
            ]}
          />
        </div>

        <p className="max-w-sm text-sm leading-relaxed text-[#64748B]">
          Dengarkan langsung dari desainer produk, developer independen, dan peneliti yang memakai
          FlowDeck setiap hari.
        </p>
      </div>

      {/* 3-Column Balanced Showcase */}
      <Reveal delay={0.1} className="mt-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
            className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12"
          >
            {/* Left Quote Card */}
            <motion.article
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.48, delay: 0.04, ease: EASE_EDITORIAL }}
              whileHover={{ y: -7, scale: 1.015, transition: SPRING_CARD }}
              className="flex flex-col justify-between rounded-[28px] border border-black/5 bg-[#F6F7F9] p-7 transition-shadow duration-300 hover:border-black/10 hover:shadow-[0_22px_48px_-22px_rgba(15,23,42,0.16)] lg:col-span-4"
            >
              <div>
                <span
                  className="font-editorial text-5xl leading-none text-[#111315] select-none"
                  aria-hidden="true"
                >
                  “
                </span>
                <p className="mt-2 text-[15px] leading-[1.7] font-medium text-[#111315]">
                  {current.left.quote}
                </p>
              </div>

              <div className="mt-8 border-t border-black/6 pt-4">
                <p className="text-sm font-bold text-[#111315]">{current.left.name}</p>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  {current.left.role} · {current.left.company}
                </p>
              </div>
            </motion.article>

            {/* Center Portrait Photo Card */}
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.48, delay: 0.12, ease: EASE_EDITORIAL }}
              whileHover={{ y: -7, scale: 1.015, transition: SPRING_CARD }}
              className="group relative min-h-[340px] overflow-hidden rounded-[28px] bg-[#7DD3FC] transition-shadow duration-300 hover:shadow-[0_24px_52px_-20px_rgba(14,165,233,0.38)] lg:col-span-4"
            >
              <img
                src={current.center.image}
                alt={current.center.alt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111315]/75 via-[#111315]/15 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute right-5 bottom-5 left-5 text-white">
                <p className="text-base font-bold tracking-tight">{current.center.name}</p>
                <p className="mt-0.5 text-xs text-white/85">{current.center.role}</p>
              </div>
            </motion.div>

            {/* Right Quote Card */}
            <motion.article
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.48, delay: 0.2, ease: EASE_EDITORIAL }}
              whileHover={{ y: -7, scale: 1.015, transition: SPRING_CARD }}
              className="flex flex-col justify-between rounded-[28px] border border-black/5 bg-[#F6F7F9] p-7 transition-shadow duration-300 hover:border-black/10 hover:shadow-[0_22px_48px_-22px_rgba(15,23,42,0.16)] lg:col-span-4"
            >
              <div>
                <span
                  className="font-editorial text-5xl leading-none text-[#111315] select-none"
                  aria-hidden="true"
                >
                  “
                </span>
                <p className="mt-2 text-[15px] leading-[1.7] font-medium text-[#111315]">
                  {current.right.quote}
                </p>
              </div>

              <div className="mt-8 border-t border-black/6 pt-4">
                <p className="text-sm font-bold text-[#111315]">{current.right.name}</p>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  {current.right.role} · {current.right.company}
                </p>
              </div>
            </motion.article>
          </motion.div>
        </AnimatePresence>
      </Reveal>

      {/* Bottom Meta & Working Carousel Controls */}
      <div className="mt-7 flex items-center justify-between gap-4 border-t border-black/6 pt-5">
        <p className="text-xs font-medium text-[#64748B]">
          Dipercaya tim produk di{' '}
          <span className="text-[#111315] font-semibold">
            Karsa Studio · RakitLabs · Studio Loka · Ruang Cerita
          </span>
        </p>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Testimoni sebelumnya"
            className="cursor-pointer flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white text-[#111315] transition-colors hover:bg-[#111315] hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Testimoni berikutnya"
            className="cursor-pointer flex h-10 w-10 items-center justify-center rounded-full bg-[#111315] text-white transition-colors hover:bg-[#23272C]"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
