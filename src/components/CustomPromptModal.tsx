import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus, Sparkles, X } from 'lucide-react';
import type { MasterPrompt, PromptCategory } from '../types/flowdeck';
import { buildCustomMasterPrompt, extractVariables } from '../utils/promptCompiler';
import { EASE_EDITORIAL } from './MotionPrimitives';

interface CustomPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreatePrompt: (prompt: MasterPrompt) => void;
}

const CATEGORIES: PromptCategory[] = [
  'Dev',
  'Desain',
  'Riset',
  'Penulisan',
  'Produk',
  'Data',
];

export const CustomPromptModal: React.FC<CustomPromptModalProps> = ({
  isOpen,
  onClose,
  onCreatePrompt,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<PromptCategory>('Dev');
  const [description, setDescription] = useState('');
  const [template, setTemplate] = useState(
    'Bertindaklah sebagai ahli di bidang {{bidang}}. Susun rencana kerja untuk {{tujuan}} dengan gaya {{gaya_bahasa}}.',
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const detectedVars = useMemo(() => extractVariables(template), [template]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      setError('Judul template minimal 3 karakter.');
      return;
    }
    if (template.trim().length < 15) {
      setError('Isi template minimal 15 karakter agar instruksi cukup jelas.');
      return;
    }

    const newPrompt = buildCustomMasterPrompt({
      title,
      category,
      description,
      template,
    });
    onCreatePrompt(newPrompt);
    setTitle('');
    setDescription('');
    setError(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111315]/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="custom-prompt-modal-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
            className="w-full max-w-xl overflow-hidden rounded-[28px] border border-black/10 bg-white p-6 shadow-2xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#64748B]">Template Pribadi</p>
                <h2
                  id="custom-prompt-modal-title"
                  className="mt-1 text-2xl font-bold tracking-tight text-[#111315]"
                >
                  Buat{' '}
                  <span className="font-editorial text-[28px] font-normal">Master Prompt Baru</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup dialog buat prompt baru"
                className="cursor-pointer flex h-9 w-9 items-center justify-center rounded-full bg-[#F6F7F9] text-[#111315] hover:bg-slate-200/80"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="custom-title" className="block text-xs font-semibold text-[#111315]">
                    Judul Template
                  </label>
                  <input
                    id="custom-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Contoh: Brief Konten LinkedIn"
                    className="mt-1.5 w-full rounded-2xl border border-black/10 bg-[#F6F7F9] px-4 py-2.5 text-sm text-[#111315] placeholder:text-[#94A3B8] focus:border-[#111315] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D4FF33]"
                  />
                </div>

                <div>
                  <label htmlFor="custom-category" className="block text-xs font-semibold text-[#111315]">
                    Kategori
                  </label>
                  <select
                    id="custom-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as PromptCategory)}
                    className="mt-1.5 w-full rounded-2xl border border-black/10 bg-[#F6F7F9] px-4 py-2.5 text-sm font-medium text-[#111315] focus:border-[#111315] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D4FF33]"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="custom-desc" className="block text-xs font-semibold text-[#111315]">
                  Deskripsi Singkat (Opsional)
                </label>
                <input
                  id="custom-desc"
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Contoh: Membantu menyusun kerangka tulisan profesional mingguan"
                  className="mt-1.5 w-full rounded-2xl border border-black/10 bg-[#F6F7F9] px-4 py-2.5 text-sm text-[#111315] placeholder:text-[#94A3B8] focus:border-[#111315] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D4FF33]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="custom-template" className="text-xs font-semibold text-[#111315]">
                    Isi Template Prompt
                  </label>
                  <span className="font-mono text-[11px] text-[#64748B]">
                    Gunakan {'{{variabel}}'} untuk input dinamis
                  </span>
                </div>
                <textarea
                  id="custom-template"
                  rows={4}
                  value={template}
                  onChange={(e) => setTemplate(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-black/10 bg-[#F6F7F9] p-3.5 text-sm leading-relaxed text-[#111315] placeholder:text-[#94A3B8] focus:border-[#111315] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D4FF33]"
                />

                {/* Live Auto-Detected Variables */}
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#64748B]">
                    <Sparkles className="h-3 w-3 text-[#0284C7]" aria-hidden="true" />
                    Variabel terdeteksi:
                  </span>
                  {detectedVars.length > 0 ? (
                    detectedVars.map((v) => (
                      <span
                        key={v}
                        className="rounded-md bg-[#D4FF33]/55 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#111315]"
                      >
                        {`{{${v}}}`}
                      </span>
                    ))
                  ) : (
                    <span className="text-[11px] text-[#94A3B8]">
                      Belum ada (tulis misal {'{{topik}}'})
                    </span>
                  )}
                </div>
              </div>

              {error && (
                <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer rounded-full border border-black/10 bg-white px-5 py-2.5 text-xs font-semibold text-[#111315] hover:bg-[#F6F7F9]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="cursor-pointer inline-flex items-center gap-1.5 rounded-full bg-[#D4FF33] px-5 py-2.5 text-xs font-bold text-[#111315] transition-colors hover:bg-[#C2EE22]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Simpan & Gunakan</span>
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
