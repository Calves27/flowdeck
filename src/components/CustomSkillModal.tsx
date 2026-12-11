import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus, ShieldAlert, Sparkles, X } from 'lucide-react';
import type { AISkill, AISkillCategory } from '../types/flowdeck';
import { buildCustomAISkill } from '../utils/promptCompiler';
import { EASE_EDITORIAL } from './MotionPrimitives';

interface CustomSkillModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateSkill: (skill: AISkill) => void;
}

const CATEGORIES: AISkillCategory[] = [
  'Engineering',
  'Desain',
  'Riset',
  'Penulisan',
  'Strategi',
  'Data',
];

export const CustomSkillModal: React.FC<CustomSkillModalProps> = ({
  isOpen,
  onClose,
  onCreateSkill,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<AISkillCategory>('Engineering');
  const [description, setDescription] = useState('');
  const [triggersText, setTriggersText] = useState('api, validasi, backend');
  const [directivesText, setDirectivesText] = useState(
    'Validasi seluruh payload menggunakan skema eksplisit sebelum diproses.\nPisahkan logika domain murni dari lapisan controller/UI.',
  );
  const [antiPatternsText, setAntiPatternsText] = useState(
    'DILARANG membiarkan error async tidak tertangani.\nDILARANG menggunakan tipe any atau pesan error ambigu.',
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const parsedTriggers = useMemo(
    () =>
      triggersText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    [triggersText],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const directives = directivesText
      .split('\n')
      .map((line) => line.replace(/^[-*•\d.)\s]+/, '').trim())
      .filter(Boolean);
    const antiPatterns = antiPatternsText
      .split('\n')
      .map((line) => line.replace(/^[-*•\d.)\s]+/, '').trim())
      .filter(Boolean);

    if (name.trim().length < 3) {
      setError('Nama skill minimal 3 karakter.');
      return;
    }
    if (parsedTriggers.length === 0) {
      setError('Tambahkan minimal 1 kata kunci trigger (pisahkan dengan koma).');
      return;
    }
    if (directives.length === 0) {
      setError('Masukkan minimal 1 aturan eksekusi (Directives).');
      return;
    }
    if (antiPatterns.length === 0) {
      setError('Masukkan minimal 1 larangan (DILARANG / Anti-Patterns).');
      return;
    }

    const created = buildCustomAISkill({
      name,
      category,
      description,
      triggers: parsedTriggers,
      directives,
      antiPatterns,
    });

    onCreateSkill(created);
    setName('');
    setDescription('');
    setTriggersText('api, validasi, backend');
    setDirectivesText(
      'Validasi seluruh payload menggunakan skema eksplisit sebelum diproses.\nPisahkan logika domain murni dari lapisan controller/UI.',
    );
    setAntiPatternsText(
      'DILARANG membiarkan error async tidak tertangani.\nDILARANG menggunakan tipe any atau pesan error ambigu.',
    );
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111315]/55 p-3 backdrop-blur-xs sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="custom-skill-modal-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
            data-lenis-prevent
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[28px] border border-black/10 bg-white p-5 shadow-2xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#64748B]">Spesifikasi SKILL.md Kustom</p>
                <h2
                  id="custom-skill-modal-title"
                  className="mt-1 text-2xl font-bold tracking-tight text-[#111315]"
                >
                  Buat{' '}
                  <span className="font-editorial text-[28px] font-normal">Skill AI Sendiri</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup dialog buat skill baru"
                className="cursor-pointer flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F6F7F9] text-[#111315] transition-colors hover:bg-slate-200/80"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="modal-skill-name" className="block text-xs font-semibold text-[#111315]">
                    Nama Skill
                  </label>
                  <input
                    id="modal-skill-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Analis SEO & Struktur Artikel"
                    className="mt-1.5 w-full rounded-2xl border border-black/10 bg-[#F6F7F9] px-4 py-2.5 text-sm text-[#111315] placeholder:text-[#94A3B8] focus:border-[#111315] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D4FF33]"
                  />
                </div>

                <div>
                  <label htmlFor="modal-skill-category" className="block text-xs font-semibold text-[#111315]">
                    Kategori
                  </label>
                  <select
                    id="modal-skill-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as AISkillCategory)}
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
                <label htmlFor="modal-skill-desc" className="block text-xs font-semibold text-[#111315]">
                  Ringkasan Peran (Opsional)
                </label>
                <input
                  id="modal-skill-desc"
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Contoh: Mengaudit intent pencarian, heading H2/H3, dan keterbacaan naskah."
                  className="mt-1.5 w-full rounded-2xl border border-black/10 bg-[#F6F7F9] px-4 py-2.5 text-sm text-[#111315] placeholder:text-[#94A3B8] focus:border-[#111315] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D4FF33]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="modal-skill-triggers" className="text-xs font-semibold text-[#111315]">
                    Triggers (Kata Kunci Pemicu)
                  </label>
                  <span className="font-mono text-[11px] text-[#64748B]">Pisahkan dengan koma</span>
                </div>
                <input
                  id="modal-skill-triggers"
                  type="text"
                  value={triggersText}
                  onChange={(e) => setTriggersText(e.target.value)}
                  placeholder="Contoh: seo, artikel, heading, meta"
                  className="mt-1.5 w-full rounded-2xl border border-black/10 bg-[#F6F7F9] px-4 py-2.5 font-mono text-xs text-[#111315] placeholder:text-[#94A3B8] focus:border-[#111315] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D4FF33]"
                />
                {parsedTriggers.length > 0 && (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <Sparkles className="h-3 w-3 text-[#0284C7]" aria-hidden="true" />
                    {parsedTriggers.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-[#D4FF33]/55 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#111315]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="modal-skill-directives" className="text-xs font-semibold text-[#111315]">
                    Directives (Aturan Eksekusi Wajib)
                  </label>
                  <span className="font-mono text-[11px] text-[#64748B]">1 aturan per baris</span>
                </div>
                <textarea
                  id="modal-skill-directives"
                  rows={3}
                  value={directivesText}
                  onChange={(e) => setDirectivesText(e.target.value)}
                  placeholder="Tulis aturan konkret yang wajib diikuti AI, satu per baris..."
                  className="mt-1.5 w-full rounded-2xl border border-black/10 bg-[#F6F7F9] p-3.5 text-xs leading-relaxed text-[#111315] placeholder:text-[#94A3B8] focus:border-[#111315] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D4FF33]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="modal-skill-antipatterns"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111315]"
                  >
                    <ShieldAlert className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
                    <span>DILARANG / Anti-Patterns</span>
                  </label>
                  <span className="font-mono text-[11px] text-[#64748B]">1 larangan per baris</span>
                </div>
                <textarea
                  id="modal-skill-antipatterns"
                  rows={3}
                  value={antiPatternsText}
                  onChange={(e) => setAntiPatternsText(e.target.value)}
                  placeholder="Contoh: DILARANG melakukan keyword stuffing atau mengarang data..."
                  className="mt-1.5 w-full rounded-2xl border border-black/10 bg-[#F6F7F9] p-3.5 text-xs leading-relaxed text-[#111315] placeholder:text-[#94A3B8] focus:border-[#111315] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D4FF33]"
                />
              </div>

              {error && (
                <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  {error}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-black/6 pt-4">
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
                  <span>Simpan & Pasang Skill</span>
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
