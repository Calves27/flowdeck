import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Check, Copy, Search, X } from 'lucide-react';
import { COMPILER_FORMATS } from '../data/flowdeckData';
import type { MasterPrompt, PromptCategory } from '../types/flowdeck';
import { copyToClipboard } from '../utils/clipboard';
import {
  compileMasterPrompt,
  filterPrompts,
  getDefaultVariableValues,
} from '../utils/promptCompiler';
import { EASE_EDITORIAL, SPRING_CARD } from './MotionPrimitives';

interface PromptLibraryModalProps {
  prompts: MasterPrompt[];
  isOpen: boolean;
  onClose: () => void;
  onUseInPlayground: (promptId: string) => void;
  onNotify: (message: string) => void;
}

const CATEGORIES: Array<PromptCategory | 'Semua'> = [
  'Semua',
  'Dev',
  'Desain',
  'Riset',
  'Penulisan',
  'Produk',
  'Data',
];

export const PromptLibraryModal: React.FC<PromptLibraryModalProps> = ({
  prompts,
  isOpen,
  onClose,
  onUseInPlayground,
  onNotify,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<PromptCategory | 'Semua'>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const filteredPrompts = useMemo(
    () => filterPrompts(prompts, selectedCategory, searchQuery),
    [prompts, selectedCategory, searchQuery],
  );

  const handleCopyPrompt = async (prompt: MasterPrompt) => {
    const compiled = compileMasterPrompt(
      prompt,
      getDefaultVariableValues(prompt),
      prompt.recommendedFormat,
    );
    const ok = await copyToClipboard(compiled);
    if (ok) {
      setCopiedId(prompt.id);
      onNotify(`Prompt "${prompt.shortTitle}" berhasil disalin`);
      window.setTimeout(() => {
        setCopiedId((current) => (current === prompt.id ? null : current));
      }, 1800);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111315]/55 p-3 backdrop-blur-xs sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="library-modal-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
            className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-[28px] border border-black/10 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-black/6 px-6 py-5 sm:px-7">
              <div>
                <p className="text-xs font-medium text-[#64748B]">Pustaka Terkurasi FlowDeck</p>
                <h2
                  id="library-modal-title"
                  className="mt-1 text-2xl font-bold tracking-tight text-[#111315]"
                >
                  Pustaka{' '}
                  <span className="font-editorial text-[28px] font-normal">Master Prompt</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup pustaka master prompt"
                className="cursor-pointer flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F6F7F9] text-[#111315] transition-colors hover:bg-slate-200/80"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Search & Category Filter Bar */}
            <div className="flex flex-col gap-3 border-b border-black/6 bg-[#F6F7F9]/70 px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                  aria-hidden="true"
                />
                <label htmlFor="library-search-input" className="sr-only">
                  Cari master prompt
                </label>
                <input
                  id="library-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari prompt, pola GitHub, atau variabel..."
                  className="w-full rounded-full border border-black/10 bg-white py-2.5 pr-4 pl-10 text-sm text-[#111315] placeholder:text-[#94A3B8] focus:border-[#111315] focus:outline-none focus:ring-2 focus:ring-[#D4FF33]"
                />
              </div>

              <div
                role="group"
                aria-label="Filter kategori master prompt"
                className="flex flex-wrap items-center gap-1.5"
              >
                {CATEGORIES.map((category) => {
                  const isSelected = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedCategory(category)}
                      className={`cursor-pointer whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold transition-all duration-200 ${
                        isSelected
                          ? 'bg-[#111315] text-white'
                          : 'border border-black/8 bg-white text-[#475569] hover:text-[#111315]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Prompt Cards List */}
            <div data-lenis-prevent className="flex-1 overflow-y-auto px-6 py-5 sm:px-7">
              {filteredPrompts.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-black/15 bg-[#F6F7F9] px-6 py-14 text-center">
                  <p className="text-base font-bold text-[#111315]">
                    Tidak ada master prompt yang cocok
                  </p>
                  <p className="mt-1 text-sm text-[#64748B]">
                    Coba gunakan kata kunci lain atau tampilkan semua kategori.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('Semua');
                      setSearchQuery('');
                    }}
                    className="cursor-pointer mt-4 rounded-full bg-[#111315] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#23272C]"
                  >
                    Reset Filter
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {filteredPrompts.map((prompt, idx) => {
                    const isCopied = copiedId === prompt.id;
                    const fmtObj = COMPILER_FORMATS.find(
                      (f) => f.id === prompt.recommendedFormat,
                    );

                    return (
                      <motion.article
                        key={prompt.id}
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.32, delay: idx * 0.04, ease: EASE_EDITORIAL }}
                        whileHover={{ y: -4, scale: 1.01, transition: SPRING_CARD }}
                        className="flex flex-col justify-between rounded-3xl border border-black/8 bg-[#F6F7F9] p-5 transition-colors duration-200 hover:border-black/15 hover:bg-white hover:shadow-md"
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-[#0284C7]">{prompt.category}</span>
                              <span className="rounded-md border border-black/8 bg-white px-1.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#334155]">
                                {prompt.sourcePattern}
                              </span>
                            </div>
                            <span className="font-mono text-[11px] tabular-nums">
                              {fmtObj?.label}
                            </span>
                          </div>

                          <h3 className="mt-2 text-base font-bold text-[#111315]">
                            {prompt.title}
                          </h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
                            {prompt.description}
                          </p>

                          <div className="mt-3 flex flex-wrap gap-1.5 font-mono text-[11px] text-[#475569]">
                            {prompt.variables.map((v) => (
                              <span
                                key={v.key}
                                className="rounded-md border border-black/6 bg-white px-2 py-0.5"
                              >
                                {`{{${v.key}}}`}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-black/6 pt-4">
                          <button
                            type="button"
                            onClick={() => handleCopyPrompt(prompt)}
                            aria-label={`Salin prompt ${prompt.title}`}
                            className={`cursor-pointer inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2.5 text-xs font-bold transition-colors ${
                              isCopied
                                ? 'bg-[#111315] text-[#D4FF33]'
                                : 'bg-[#D4FF33] text-[#111315] hover:bg-[#C2EE22]'
                            }`}
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Tersalin!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Salin Prompt</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => onUseInPlayground(prompt.id)}
                            aria-label={`Muat ${prompt.title} ke Playground`}
                            className="cursor-pointer inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-full border border-black/10 bg-white px-4 py-2.5 text-xs font-semibold text-[#111315] transition-colors hover:bg-[#111315] hover:text-white"
                          >
                            <span>Buka di Playground</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
