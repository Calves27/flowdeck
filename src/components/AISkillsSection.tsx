import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  BarChart3,
  BookOpenCheck,
  Check,
  ChevronDown,
  Code2,
  Compass,
  Copy,
  Cpu,
  Download,
  FileCode2,
  GitBranch,
  PenTool,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
  Type,
} from 'lucide-react';
import { SKILL_EXPORT_FORMATS } from '../data/flowdeckData';
import type { AISkill, AISkillCategory, SkillExportFormatId } from '../types/flowdeck';
import { copyToClipboard } from '../utils/clipboard';
import {
  compileSkillPack,
  downloadTextFile,
  filterSkills,
  getTextMetrics,
} from '../utils/promptCompiler';
import { EASE_EDITORIAL, Reveal, SPRING_CARD } from './MotionPrimitives';
import { SplitWordsHeading } from './SplitWordsHeading';

interface AISkillsSectionProps {
  skills: AISkill[];
  equippedSkillIds: string[];
  injectedSkillIds: string[];
  isSkillInjectionActive: boolean;
  hasCustomSkills: boolean;
  onToggleSkill: (skillId: string) => void;
  onResetSkills: () => void;
  onResetLocalSkills: () => void;
  onOpenCustomSkillModal: () => void;
  onOpenGitHubImport: () => void;
  onInjectToPlayground: () => void;
  onNotify: (message: string) => void;
}

const MAX_EQUIPPED = 4;
const DEFAULT_VISIBLE_COUNT = 6;

const SKILL_CATEGORIES: Array<AISkillCategory | 'Semua'> = [
  'Semua',
  'Engineering',
  'Desain',
  'Riset',
  'Penulisan',
  'Strategi',
  'Data',
];

const CATEGORY_ICON: Record<AISkillCategory, typeof Code2> = {
  Engineering: Code2,
  Desain: PenTool,
  Riset: BookOpenCheck,
  Penulisan: Type,
  Strategi: Compass,
  Data: BarChart3,
};

export const AISkillsSection: React.FC<AISkillsSectionProps> = ({
  skills,
  equippedSkillIds,
  injectedSkillIds,
  isSkillInjectionActive,
  hasCustomSkills,
  onToggleSkill,
  onResetSkills,
  onResetLocalSkills,
  onOpenCustomSkillModal,
  onOpenGitHubImport,
  onInjectToPlayground,
  onNotify,
}) => {
  const [activeCategory, setActiveCategory] = useState<AISkillCategory | 'Semua'>('Semua');
  const [skillSearch, setSkillSearch] = useState('');
  const [showAllSkills, setShowAllSkills] = useState(false);
  const [exportFormat, setExportFormat] = useState<SkillExportFormatId>('skill-md');
  const [expandedSkillId, setExpandedSkillId] = useState<string | null>(null);
  const [copiedPack, setCopiedPack] = useState(false);
  const [downloadedPack, setDownloadedPack] = useState(false);

  const equippedSkills = useMemo(
    () => skills.filter((skill) => equippedSkillIds.includes(skill.id)),
    [skills, equippedSkillIds],
  );

  const visibleSkills = useMemo(
    () => filterSkills(skills, activeCategory, skillSearch),
    [skills, activeCategory, skillSearch],
  );

  // Auto-expand when searching or filtering a specific category
  const isFiltered = activeCategory !== 'Semua' || skillSearch.trim().length > 0;
  const displayedSkills = useMemo(() => {
    if (isFiltered || showAllSkills) return visibleSkills;
    return visibleSkills.slice(0, DEFAULT_VISIBLE_COUNT);
  }, [isFiltered, showAllSkills, visibleSkills]);

  const activeFormatConfig =
    SKILL_EXPORT_FORMATS.find((f) => f.id === exportFormat) ?? SKILL_EXPORT_FORMATS[0];

  const compiledSkillSpec = useMemo(
    () => compileSkillPack(equippedSkills, exportFormat),
    [equippedSkills, exportFormat],
  );

  const specMetrics = useMemo(
    () => getTextMetrics(compiledSkillSpec),
    [compiledSkillSpec],
  );

  const totalDirectives = useMemo(
    () => equippedSkills.reduce((sum, s) => sum + s.directives.length, 0),
    [equippedSkills],
  );

  const totalAntiPatterns = useMemo(
    () => equippedSkills.reduce((sum, s) => sum + s.antiPatterns.length, 0),
    [equippedSkills],
  );

  const isSyncedWithPlayground = useMemo(() => {
    if (!isSkillInjectionActive || equippedSkillIds.length === 0) return false;
    if (equippedSkillIds.length !== injectedSkillIds.length) return false;
    return equippedSkillIds.every((id) => injectedSkillIds.includes(id));
  }, [equippedSkillIds, injectedSkillIds, isSkillInjectionActive]);

  const handleCopyPack = async () => {
    const ok = await copyToClipboard(compiledSkillSpec);
    if (ok) {
      setCopiedPack(true);
      onNotify(`${activeFormatConfig.filename} berhasil disalin ke clipboard`);
      window.setTimeout(() => setCopiedPack(false), 1800);
    }
  };

  const handleDownloadPack = () => {
    const ok = downloadTextFile(activeFormatConfig.filename, compiledSkillSpec);
    if (ok) {
      setDownloadedPack(true);
      onNotify(`Berkas ${activeFormatConfig.filename} berhasil diunduh`);
      window.setTimeout(() => setDownloadedPack(false), 1800);
    }
  };

  return (
    <section
      id="skill-ai"
      aria-labelledby="skill-ai-heading"
      className="mx-auto max-w-[1180px] px-4 py-16 sm:px-6 lg:py-24"
    >
      {/* Top Editorial Header */}
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-xl">
          <Reveal y={14}>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7]">
              <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Agent Skill Composer · {skills.length} Modul Standar GitHub</span>
            </p>
          </Reveal>
          <SplitWordsHeading
            as="h2"
            id="skill-ai-heading"
            className="mt-2.5 text-balance text-[32px] leading-[1.12] font-bold tracking-[-0.03em] text-[#111315] sm:text-[44px]"
            segments={[
              { text: 'Pasang Modul' },
              {
                text: 'Skill AI',
                className: 'font-editorial text-[38px] font-normal sm:text-[52px]',
              },
              { text: 'Sekali Klik' },
            ]}
          />
        </div>
        <Reveal delay={0.1} y={16} className="max-w-md">
          <p className="text-pretty text-sm leading-relaxed text-[#64748B]">
            Pilih dari <strong className="text-[#111315]">{skills.length} modul skill</strong>{' '}
            (Engineering, Desain, Riset, Penulisan, Strategi, Data) atau impor langsung dari GitHub—kompilasi ke{' '}
            <span className="font-mono text-xs font-semibold text-[#111315]">SKILL.md</span>,{' '}
            <span className="font-mono text-xs font-semibold text-[#111315]">.cursorrules</span>, atau{' '}
            <span className="font-mono text-xs font-semibold text-[#111315]">CLAUDE.md</span>.
          </p>
        </Reveal>
      </div>

      {/* Main 2-Column Interactive Workspace */}
      <div className="mt-10 grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
        {/* Left Column (7 cols): Search, Category Filter, Actions & Modular Skill Deck */}
        <div className="min-w-0 lg:col-span-7">
          {/* Search + Action Buttons Row */}
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              <label htmlFor="skill-catalog-search" className="sr-only">
                Cari modul skill berdasarkan nama, ID, atau trigger
              </label>
              <input
                id="skill-catalog-search"
                type="search"
                value={skillSearch}
                onChange={(e) => setSkillSearch(e.target.value)}
                placeholder="Cari modul skill (mis. react, wcag, sitasi, data)..."
                className="w-full rounded-full border border-black/10 bg-[#F6F7F9] py-2 pr-4 pl-9 text-xs font-medium text-[#111315] placeholder:text-[#94A3B8] transition-all focus:border-[#111315] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D4FF33]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenGitHubImport}
                className="cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-black/10 bg-white px-3.5 py-2 text-xs font-semibold text-[#111315] transition-colors hover:border-black/20 hover:bg-[#F6F7F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111315]"
              >
                <GitBranch className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                <span>Import dari GitHub</span>
              </button>

              <button
                type="button"
                onClick={onOpenCustomSkillModal}
                className="cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#D4FF33] px-4 py-2 text-xs font-bold text-[#111315] transition-colors hover:bg-[#C2EE22] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111315]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Buat Skill Sendiri</span>
              </button>
            </div>
          </div>

          {/* Category Filter Strip + Optional Subtle Reset Katalog Lokal */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div
              role="group"
              aria-label="Filter kategori Skill AI"
              className="flex flex-wrap items-center gap-1 rounded-2xl bg-[#F6F7F9] p-1 sm:rounded-full"
            >
              {SKILL_CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveCategory(category)}
                    className={`relative cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                      isActive ? 'text-white' : 'text-[#475569] hover:text-[#111315]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="skill-category-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#111315]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{category}</span>
                  </button>
                );
              })}
            </div>

            {hasCustomSkills && (
              <button
                type="button"
                onClick={onResetLocalSkills}
                className="cursor-pointer inline-flex items-center gap-1 text-[11px] font-semibold text-[#64748B] transition-colors hover:text-rose-700"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
                <span>Reset Katalog Lokal</span>
              </button>
            )}
          </div>

          {/* Modular GitHub-Standard Skill Cards Grid */}
          {displayedSkills.length === 0 ? (
            <div className="mt-4 flex flex-col items-center justify-center rounded-3xl border border-dashed border-black/12 bg-[#F6F7F9] px-5 py-10 text-center">
              <p className="text-sm font-bold text-[#111315]">
                Tidak ada modul skill yang cocok dengan pencarian Anda
              </p>
              <p className="mt-1 text-xs text-[#64748B]">
                Coba kata kunci lain, tampilkan semua kategori, atau impor berkas SKILL.md dari GitHub.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('Semua');
                  setSkillSearch('');
                }}
                className="cursor-pointer mt-3.5 rounded-full bg-[#111315] px-4 py-2 text-xs font-semibold text-white hover:bg-[#23272C]"
              >
                Tampilkan Semua Skill
              </button>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {displayedSkills.map((skill, idx) => {
                const Icon = CATEGORY_ICON[skill.category];
                const isEquipped = equippedSkillIds.includes(skill.id);
                const isLimitReached = !isEquipped && equippedSkillIds.length >= MAX_EQUIPPED;
                const isExpanded = expandedSkillId === skill.id;

                return (
                  <motion.article
                    key={skill.id}
                    initial={{ opacity: 0, y: 24, scale: 0.965 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{
                      duration: 0.48,
                      delay: Math.min((idx % 6) * 0.055, 0.28),
                      ease: EASE_EDITORIAL,
                    }}
                    whileHover={
                      isLimitReached
                        ? undefined
                        : { y: -6, scale: 1.016, transition: SPRING_CARD }
                    }
                    className={`flex h-full flex-col justify-between rounded-[24px] border p-5 transition-colors duration-200 ${
                      isEquipped
                        ? 'border-[#111315] bg-[#FAFFEB] shadow-[0_14px_30px_-16px_rgba(17,19,21,0.2)] ring-2 ring-[#D4FF33]'
                        : isLimitReached
                          ? 'border-black/5 bg-[#F6F7F9]/60 opacity-60'
                          : 'border-black/6 bg-[#F6F7F9] hover:border-black/15 hover:bg-white hover:shadow-[0_18px_36px_-18px_rgba(15,23,42,0.16)]'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl text-white shadow-xs"
                            style={{ backgroundColor: skill.accentColor }}
                            aria-hidden="true"
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-mono text-[11px] font-semibold text-[#0284C7]">
                              {skill.id}
                            </p>
                            <div className="flex flex-wrap items-center gap-1 text-[10.5px] font-medium text-[#64748B]">
                              <span>{skill.category}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono text-[#334155]">
                                {skill.sourcePattern}
                              </span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          aria-pressed={isEquipped}
                          disabled={isLimitReached}
                          onClick={() => onToggleSkill(skill.id)}
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111315] ${
                            isEquipped
                              ? 'cursor-pointer bg-[#D4FF33] text-[#111315] hover:bg-[#C2EE22]'
                              : isLimitReached
                                ? 'cursor-not-allowed border border-black/6 bg-white/70 text-[#94A3B8]'
                                : 'cursor-pointer border border-black/10 bg-white text-[#111315] hover:bg-[#111315] hover:text-white'
                          }`}
                        >
                          {isEquipped ? (
                            <>
                              <Check className="h-3 w-3" aria-hidden="true" />
                              <span>Terpasang</span>
                            </>
                          ) : (
                            <span>+ Pasang</span>
                          )}
                        </button>
                      </div>

                      <h3 className="mt-3.5 text-[15px] font-bold tracking-tight text-[#111315]">
                        {skill.name}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#64748B]">
                        {skill.description}
                      </p>

                      {/* Trigger Keywords */}
                      <div className="mt-3 flex flex-wrap gap-1">
                        {skill.triggers.slice(0, 4).map((trigger) => (
                          <span
                            key={trigger}
                            className="rounded-md border border-black/6 bg-white/90 px-2 py-0.5 font-mono text-[10.5px] font-medium text-[#334155]"
                          >
                            #{trigger}
                          </span>
                        ))}
                      </div>

                      {/* Expandable Rule Spec Preview */}
                      {isExpanded && (
                        <div className="mt-3.5 space-y-2.5 rounded-2xl border border-black/6 bg-white p-3.5 text-[11.5px]">
                          <div>
                            <p className="font-mono text-[10.5px] font-bold uppercase tracking-wide text-[#0284C7]">
                              Directives ({skill.directives.length})
                            </p>
                            <ul className="mt-1 space-y-1 text-[#334155]">
                              {skill.directives.map((dir) => (
                                <li key={dir} className="leading-snug">
                                  • {dir}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div className="border-t border-black/5 pt-2">
                            <p className="inline-flex items-center gap-1 font-mono text-[10.5px] font-bold uppercase tracking-wide text-rose-700">
                              <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                              <span>DILARANG ({skill.antiPatterns.length})</span>
                            </p>
                            <ul className="mt-1 space-y-1 text-[#475569]">
                              {skill.antiPatterns.map((ban) => (
                                <li key={ban} className="leading-snug">
                                  × {ban}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-black/5 pt-3 text-[11px]">
                      <span className="font-mono text-[#475569] tabular-nums">
                        {skill.directives.length} aturan · {skill.antiPatterns.length} larangan
                      </span>
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() =>
                          setExpandedSkillId((prev) => (prev === skill.id ? null : skill.id))
                        }
                        className="cursor-pointer inline-flex items-center gap-1 font-semibold text-[#111315] hover:text-[#0284C7]"
                      >
                        <span>{isExpanded ? 'Sembunyikan' : 'Lihat aturan'}</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform duration-200 ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}

          {/* Compact Catalog Pagination Toggle */}
          {!isFiltered && visibleSkills.length > DEFAULT_VISIBLE_COUNT && (
            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAllSkills((prev) => !prev)}
                className="cursor-pointer inline-flex items-center gap-2 rounded-full border border-black/10 bg-white px-5 py-2.5 text-xs font-bold text-[#111315] shadow-xs transition-colors hover:bg-[#111315] hover:text-white"
              >
                <span>
                  {showAllSkills
                    ? 'Tampilkan Ringkas'
                    : `Lihat Semua (${visibleSkills.length})`}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    showAllSkills ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
            </div>
          )}
        </div>

        {/* Right Column (5 cols): Real Live Skill Compiler & Playground Injector */}
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.56, delay: 0.12, ease: EASE_EDITORIAL }}
          whileHover={{ y: -4, transition: SPRING_CARD }}
          className="min-w-0 rounded-[32px] border-[6px] border-[#BAE6FD]/80 bg-gradient-to-b from-[#F0F9FF] via-white to-white p-5 shadow-[0_24px_56px_-24px_rgba(14,165,233,0.28)] sm:p-6 lg:sticky lg:top-6 lg:col-span-5"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-[#0284C7]">Live Skill Compiler</p>
              <h3 className="mt-0.5 text-lg font-bold tracking-tight text-[#111315]">
                Spesifikasi {activeFormatConfig.filename}
              </h3>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="rounded-full bg-[#111315] px-3 py-1 text-xs font-bold text-[#D4FF33] tabular-nums">
                {equippedSkills.length} / {MAX_EQUIPPED}
              </span>
              {equippedSkills.length > 0 && (
                <button
                  type="button"
                  onClick={onResetSkills}
                  aria-label="Kosongkan semua Skill AI terpasang"
                  className="cursor-pointer flex h-7 w-7 items-center justify-center rounded-full border border-black/8 bg-white text-[#475569] transition-colors hover:text-[#111315]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* 3-Format Export Switcher: SKILL.md | .cursorrules | CLAUDE.md */}
          <div
            role="group"
            aria-label="Pilih format kompilasi berkas skill"
            className="mt-4 grid grid-cols-3 gap-1 rounded-2xl bg-[#F6F7F9] p-1"
          >
            {SKILL_EXPORT_FORMATS.map((fmt) => {
              const isSelected = exportFormat === fmt.id;
              return (
                <button
                  key={fmt.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setExportFormat(fmt.id)}
                  className={`relative cursor-pointer rounded-xl px-2 py-2 font-mono text-[11.5px] font-semibold transition-colors ${
                    isSelected ? 'text-white' : 'text-[#475569] hover:text-[#111315]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="skill-export-format-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-[#111315]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{fmt.label}</span>
                </button>
              );
            })}
          </div>

          <p className="mt-2.5 text-[11.5px] leading-relaxed text-[#64748B]">
            {activeFormatConfig.description}
          </p>

          {/* Factual Compiled Spec Metadata Strip */}
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-black/6 bg-[#F6F7F9] px-3.5 py-2.5 text-[11px] tabular-nums">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#111315]">
              <FileCode2 className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
              <span>{totalDirectives} directives</span>
              <span aria-hidden="true" className="text-[#94A3B8]">·</span>
              <span>{totalAntiPatterns} anti-patterns</span>
            </span>
            <span className="font-mono font-semibold text-[#475569]">
              ~{specMetrics.tokens} token
            </span>
          </div>

          {/* Live Compiled Output Preview */}
          <div className="mt-4">
            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#64748B]">
              <span className="inline-flex items-center gap-1 font-mono text-[#111315]">
                <Sparkles className="h-3 w-3 text-[#0284C7]" aria-hidden="true" />
                {activeFormatConfig.filename}
              </span>
              {isSyncedWithPlayground && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#D4FF33]/75 px-2 py-0.5 text-[10.5px] font-bold text-[#111315]">
                  <Check className="h-2.5 w-2.5" aria-hidden="true" />
                  Aktif di Playground
                </span>
              )}
            </div>

            <pre
              data-testid="skill-pack-preview"
              data-lenis-prevent
              className="mt-2 max-h-[260px] overflow-x-auto overflow-y-auto rounded-2xl border border-black/8 bg-[#111315] p-4 font-mono text-[11px] leading-relaxed text-slate-100 whitespace-pre-wrap break-words"
            >
              {compiledSkillSpec}
            </pre>
          </div>

          {/* Action Buttons */}
          <div className="mt-5 flex flex-col gap-2.5">
            <motion.button
              type="button"
              disabled={equippedSkills.length === 0}
              whileHover={equippedSkills.length > 0 ? { y: -1.5 } : undefined}
              whileTap={equippedSkills.length > 0 ? { scale: 0.98 } : undefined}
              onClick={onInjectToPlayground}
              className={`group inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111315] ${
                equippedSkills.length === 0
                  ? 'cursor-not-allowed bg-slate-200 text-slate-500'
                  : 'cursor-pointer bg-[#D4FF33] text-[#111315] hover:bg-[#C2EE22]'
              }`}
            >
              <span>
                {equippedSkills.length === 0
                  ? 'Pilih minimal 1 Skill untuk Disuntikkan'
                  : `Suntikkan ke Playground (${equippedSkills.length} Skill)`}
              </span>
              {equippedSkills.length > 0 && (
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              )}
            </motion.button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={equippedSkills.length === 0}
                onClick={handleDownloadPack}
                className={`inline-flex items-center justify-center gap-1.5 rounded-full border border-black/10 bg-white px-3.5 py-2.5 text-xs font-bold transition-colors ${
                  equippedSkills.length === 0
                    ? 'cursor-not-allowed text-slate-400'
                    : 'cursor-pointer text-[#111315] hover:bg-[#F6F7F9]'
                }`}
              >
                {downloadedPack ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                    <span>Terunduh</span>
                  </>
                ) : (
                  <>
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Unduh File</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={equippedSkills.length === 0}
                onClick={handleCopyPack}
                className={`inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-2.5 text-xs font-bold transition-colors ${
                  equippedSkills.length === 0
                    ? 'cursor-not-allowed border border-black/10 bg-white text-slate-400'
                    : copiedPack
                      ? 'cursor-pointer bg-[#111315] text-[#D4FF33]'
                      : 'cursor-pointer border border-black/10 bg-white text-[#111315] hover:bg-[#F6F7F9]'
                }`}
              >
                {copiedPack ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Salin Spec</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
