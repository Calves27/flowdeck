import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  ExternalLink,
  FileCode2,
  GitBranch,
  Loader2,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  AISkill,
  AISkillCategory,
  MasterPrompt,
  PromptCategory,
} from '../types/flowdeck';
import {
  fetchGitHubResource,
  type GitHubImportPreview,
} from '../utils/githubImporter';
import { SKILL_CATEGORY_COLOR } from '../utils/promptCompiler';
import { EASE_EDITORIAL } from './MotionPrimitives';

interface GitHubImportModalProps {
  isOpen: boolean;
  mode: 'prompt' | 'skill';
  onClose: () => void;
  onImportPrompt?: (prompt: MasterPrompt) => void;
  onImportSkill?: (skill: AISkill) => void;
}

const PROMPT_CATEGORIES: PromptCategory[] = [
  'Dev',
  'Desain',
  'Riset',
  'Penulisan',
  'Produk',
  'Data',
];

const SKILL_CATEGORIES: AISkillCategory[] = [
  'Engineering',
  'Desain',
  'Riset',
  'Penulisan',
  'Strategi',
  'Data',
];

const EXAMPLE_URLS = {
  prompt:
    'https://github.com/danielmiessler/fabric/blob/main/data/patterns/extract_wisdom/system.md',
  skill:
    'https://github.com/PatrickJS/awesome-cursorrules/blob/main/rules/typescript-nextjs-tailwind-cursorrules-prompt-file/.cursorrules',
} as const;

export const GitHubImportModal: React.FC<GitHubImportModalProps> = ({
  isOpen,
  mode,
  onClose,
  onImportPrompt,
  onImportSkill,
}) => {
  const [urlInput, setUrlInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<GitHubImportPreview | null>(null);

  // Editable overrides before saving to local catalog
  const [customTitle, setCustomTitle] = useState('');
  const [promptCategory, setPromptCategory] = useState<PromptCategory>('Dev');
  const [skillCategory, setSkillCategory] = useState<AISkillCategory>('Engineering');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      setError(null);
      setLoading(false);
      setPreview(null);
      setUrlInput('');
      setCustomTitle('');
    }
  }, [isOpen, mode]);

  const handleFetchPreview = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    setPreview(null);

    const result = await fetchGitHubResource(urlInput);
    setLoading(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setPreview(result.data);
    setCustomTitle(
      mode === 'prompt' ? result.data.promptDraft.title : result.data.skillDraft.name,
    );
    setPromptCategory(result.data.promptDraft.category);
    setSkillCategory(result.data.skillDraft.category);
  };

  const handleSave = () => {
    if (!preview) return;
    const finalName = customTitle.trim() || preview.promptDraft.title;

    if (mode === 'prompt' && onImportPrompt) {
      const shortTitle =
        finalName.length > 22 ? `${finalName.slice(0, 21).trim()}…` : finalName;
      onImportPrompt({
        ...preview.promptDraft,
        title: finalName,
        shortTitle,
        category: promptCategory,
      });
    } else if (mode === 'skill' && onImportSkill) {
      onImportSkill({
        ...preview.skillDraft,
        name: finalName,
        category: skillCategory,
        accentColor: SKILL_CATEGORY_COLOR[skillCategory],
      });
    }

    onClose();
  };

  const isPromptMode = mode === 'prompt';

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
          aria-labelledby="github-import-modal-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
            data-lenis-prevent
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[28px] border border-black/10 bg-white p-5 shadow-2xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7]">
                  <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Impor Langsung dari Repositori Publik</span>
                </p>
                <h2
                  id="github-import-modal-title"
                  className="mt-1 text-2xl font-bold tracking-tight text-[#111315]"
                >
                  Import{' '}
                  <span className="font-editorial text-[28px] font-normal">
                    {isPromptMode ? 'Prompt dari GitHub' : 'Skill dari GitHub'}
                  </span>
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup dialog impor dari GitHub"
                className="cursor-pointer flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F6F7F9] text-[#111315] transition-colors hover:bg-slate-200/80"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* URL Fetch Form */}
            <form onSubmit={handleFetchPreview} noValidate className="mt-5 space-y-3">
              <div>
                <label
                  htmlFor="github-import-url"
                  className="block text-xs font-semibold text-[#111315]"
                >
                  Tautan Berkas GitHub (URL Blob atau Raw)
                </label>
                <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                  <input
                    id="github-import-url"
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://github.com/owner/repo/blob/main/SKILL.md"
                    className="min-w-0 flex-1 rounded-2xl border border-black/10 bg-[#F6F7F9] px-4 py-2.5 font-mono text-xs text-[#111315] placeholder:text-[#94A3B8] focus:border-[#111315] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D4FF33]"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="cursor-pointer inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl bg-[#111315] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#23272C] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        <span>Mengambil...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3.5 w-3.5 text-[#D4FF33]" aria-hidden="true" />
                        <span>Ambil &amp; Pratinjau</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B]">
                  <span>
                    Otomatis dikonversi ke{' '}
                    <span className="font-mono text-[#111315]">raw.githubusercontent.com</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setUrlInput(EXAMPLE_URLS[mode]);
                      setError(null);
                    }}
                    className="cursor-pointer font-semibold text-[#0284C7] hover:underline"
                  >
                    Isi contoh URL {isPromptMode ? 'Fabric' : 'CursorRules'}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs leading-relaxed font-medium text-red-700"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}
            </form>

            {/* Live Parsed Preview */}
            {preview && (
              <div className="mt-5 space-y-4 rounded-[24px] border border-[#111315]/15 bg-[#FAFFEB]/70 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#D4FF33] px-2.5 py-1 text-[11px] font-bold text-[#111315]">
                      <Check className="h-3 w-3" aria-hidden="true" />
                      <span>Berhasil Diurai</span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-[#334155] border border-black/8">
                      <FileCode2 className="h-3 w-3 text-[#0284C7]" aria-hidden="true" />
                      {preview.filename}
                    </span>
                    {preview.hasFrontmatter && (
                      <span className="rounded-full bg-[#F0F9FF] px-2.5 py-1 font-mono text-[10.5px] font-semibold text-[#0284C7]">
                        YAML Frontmatter
                      </span>
                    )}
                  </div>

                  <a
                    href={preview.rawUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0284C7] hover:underline"
                  >
                    <span>Lihat Raw</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>

                {/* Editable Name & Category */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="import-custom-title"
                      className="block text-[11px] font-semibold text-[#111315]"
                    >
                      {isPromptMode ? 'Judul Master Prompt' : 'Nama Modul Skill'}
                    </label>
                    <input
                      id="import-custom-title"
                      type="text"
                      value={customTitle}
                      onChange={(e) => setCustomTitle(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3.5 py-2 text-xs font-semibold text-[#111315] focus:border-[#111315] focus:outline-none focus:ring-2 focus:ring-[#D4FF33]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="import-category"
                      className="block text-[11px] font-semibold text-[#111315]"
                    >
                      Kategori Katalog
                    </label>
                    {isPromptMode ? (
                      <select
                        id="import-category"
                        value={promptCategory}
                        onChange={(e) => setPromptCategory(e.target.value as PromptCategory)}
                        className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-xs font-semibold text-[#111315] focus:border-[#111315] focus:outline-none focus:ring-2 focus:ring-[#D4FF33]"
                      >
                        {PROMPT_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <select
                        id="import-category"
                        value={skillCategory}
                        onChange={(e) => setSkillCategory(e.target.value as AISkillCategory)}
                        className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-xs font-semibold text-[#111315] focus:border-[#111315] focus:outline-none focus:ring-2 focus:ring-[#D4FF33]"
                      >
                        {SKILL_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>

                {/* Auto-detected Variables or Triggers */}
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="font-semibold text-[#475569]">
                    {isPromptMode ? 'Variabel terdeteksi:' : 'Triggers terdeteksi:'}
                  </span>
                  {isPromptMode ? (
                    preview.detectedVariables.length > 0 ? (
                      preview.detectedVariables.map((v) => (
                        <span
                          key={v}
                          className="rounded-md bg-[#D4FF33]/75 px-2 py-0.5 font-mono font-semibold text-[#111315]"
                        >
                          {`{{${v}}}`}
                        </span>
                      ))
                    ) : (
                      <span className="text-[#64748B]">
                        Tidak ada placeholder {'{{variabel}}'} (tetap siap dikompilasi)
                      </span>
                    )
                  ) : (
                    preview.detectedTriggers.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-white px-2 py-0.5 font-mono font-semibold text-[#111315] border border-black/8"
                      >
                        #{tag}
                      </span>
                    ))
                  )}
                </div>

                {/* Extracted Directives & Anti-Patterns Summary */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-black/6 bg-white p-3.5 text-[11.5px]">
                    <p className="font-mono text-[10.5px] font-bold uppercase text-[#0284C7]">
                      Directives ({preview.extractedDirectives.length})
                    </p>
                    <ul className="mt-1.5 space-y-1 text-[#334155]">
                      {preview.extractedDirectives.slice(0, 3).map((d, i) => (
                        <li key={i} className="line-clamp-2 leading-snug">
                          • {d}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-black/6 bg-white p-3.5 text-[11.5px]">
                    <p className="inline-flex items-center gap-1 font-mono text-[10.5px] font-bold uppercase text-rose-700">
                      <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                      <span>DILARANG ({preview.extractedAntiPatterns.length})</span>
                    </p>
                    <ul className="mt-1.5 space-y-1 text-[#475569]">
                      {preview.extractedAntiPatterns.slice(0, 3).map((a, i) => (
                        <li key={i} className="line-clamp-2 leading-snug">
                          × {a}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Raw Preview Snippet */}
                <pre
                  data-lenis-prevent
                  className="max-h-[150px] overflow-x-auto overflow-y-auto rounded-2xl border border-black/8 bg-[#111315] p-3.5 font-mono text-[11px] leading-relaxed text-slate-200 whitespace-pre-wrap break-words"
                >
                  {preview.rawSnippet}
                  {preview.rawSnippet.length >= 1200 ? '\n...' : ''}
                </pre>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    className="cursor-pointer rounded-full border border-black/10 bg-white px-5 py-2.5 text-xs font-semibold text-[#111315] hover:bg-[#F6F7F9]"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    className="cursor-pointer inline-flex items-center gap-1.5 rounded-full bg-[#D4FF33] px-5 py-2.5 text-xs font-bold text-[#111315] transition-colors hover:bg-[#C2EE22]"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Simpan ke Katalog</span>
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
