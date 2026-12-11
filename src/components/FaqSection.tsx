import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../data/prompts';
import { EASE_EDITORIAL, SPRING_CARD } from './MotionPrimitives';
import { SplitWordsHeading } from './SplitWordsHeading';

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const handleToggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="mx-auto max-w-[1180px] border-t border-black/6 px-4 py-16 sm:px-6 lg:py-24"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left Sticky Column */}
        <div className="lg:col-span-5 lg:sticky lg:top-10 lg:self-start">
          <p className="text-xs font-medium text-[#64748B]">Bantuan & Informasi</p>
          <SplitWordsHeading
            as="h2"
            id="faq-heading"
            className="mt-2.5 text-balance text-[34px] leading-[1.12] font-bold tracking-[-0.03em] text-[#111315] sm:text-[44px]"
            segments={[
              { text: 'Pertanyaan yang Sering' },
              {
                text: 'Diajukan',
                className: 'font-editorial text-[40px] font-normal sm:text-[52px]',
              },
            ]}
          />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#64748B]">
            Temukan jawaban cepat seputar workspace terbuka FlowDeck, Format Compiler 4-mode, modul
            SKILL.md, serta fitur Impor dari GitHub.
          </p>
        </div>

        {/* Right Numbered Accordion with Motion Card Entrance & Hover */}
        <div className="space-y-3 lg:col-span-7">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openIndex === index;
            const panelId = `faq-panel-${item.number}`;

            return (
              <motion.div
                key={item.number}
                initial={{ opacity: 0, y: 20, scale: 0.985 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: index * 0.06, ease: EASE_EDITORIAL }}
                whileHover={{ y: -2, transition: SPRING_CARD }}
                className={`overflow-hidden rounded-3xl border transition-colors duration-200 ${
                  isOpen
                    ? 'border-black/12 bg-[#F6F7F9] shadow-[0_12px_28px_-18px_rgba(15,23,42,0.14)]'
                    : 'border-black/6 bg-white hover:border-black/14 hover:shadow-[0_12px_26px_-18px_rgba(15,23,42,0.12)]'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => handleToggle(index)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-5 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#111315]"
                >
                  <div className="flex items-start gap-4">
                    <span className="mt-0.5 font-mono text-xs font-semibold text-[#64748B] tabular-nums">
                      {item.number}
                    </span>
                    <span className="text-[15px] font-bold leading-snug text-[#111315] sm:text-base">
                      {item.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#64748B] transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#111315]' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-6 pl-[54px]">
                        <p className="text-sm leading-relaxed text-[#475569]">{item.answer}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
