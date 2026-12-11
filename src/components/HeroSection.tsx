import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  FileSearch,
  Layers,
  Menu,
  Palette,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { ASSETS } from '../data/prompts';
import { copyToClipboard } from '../utils/clipboard';
import { BrandLogo } from './BrandLogo';
import { EASE_EDITORIAL } from './MotionPrimitives';
import { SplitWordsHeading } from './SplitWordsHeading';

interface HeroSectionProps {
  promptCount: number;
  skillCount: number;
  pipelineCount: number;
  onOpenLibrary: () => void;
  onTrySkills: () => void;
  onTryPlayground: (promptId?: string) => void;
  onNotify: (message: string) => void;
}

const NAV_LINKS = [
  { href: '#beranda', label: 'Beranda' },
  { href: '#fitur', label: 'Fitur' },
  { href: '#skill-ai', label: 'Skill AI' },
  { href: '#playground', label: 'Playground' },
  { href: '#faq', label: 'FAQ' },
];

const HERO_BACKDROPS = [
  {
    id: 'sky-meadow',
    src: ASSETS.heroSkyMeadow,
    alt: 'Latar langit biru cerah berawan dengan padang rumput hijau segar',
    label: 'Padang Rumput Cerah',
    objectPosition: 'object-bottom',
  },
  {
    id: 'alpine-sky',
    src: ASSETS.heroAlpineSky,
    alt: 'Latar langit biru cerah dengan perbukitan hijau pegunungan',
    label: 'Perbukitan Hijau',
    objectPosition: 'object-bottom',
  },
  {
    id: 'coastal-horizon',
    src: ASSETS.heroCoastalHorizon,
    alt: 'Latar langit pagi cerah di atas cakrawala laut biru dan tebing hijau',
    label: 'Cakrawala Pesisir',
    objectPosition: 'object-bottom',
  },
] as const;

const BACKDROP_INTERVAL_MS = 5500;

interface HeroVaultPreset {
  id: string;
  promptId: string;
  vaultTitle: string;
  vaultSub: string;
  progress: number;
  iconBg: string;
  barColor: string;
  icon: typeof Code2;
  phoneTitle: string;
  modelsLine: string;
  version: string;
  vars: [string, string, string];
  varValues: [string, string];
  snippetBefore: string;
  snippetMid: string;
  snippetAfter: string;
  tokens: string;
  consistency: string;
  copyText: string;
}

const HERO_PRESETS: HeroVaultPreset[] = [
  {
    id: 'dev',
    promptId: 'prd-architect',
    vaultTitle: '16+ Master Prompt',
    vaultSub: '6 kategori siap kompilasi',
    progress: 86,
    iconBg: 'bg-[#D4FF33]/75 text-[#111315]',
    barColor: 'bg-[#111315]',
    icon: Code2,
    phoneTitle: 'Arsitek PRD Produk',
    modelsLine: 'Markdown · XML · GPT API · .cursorrules',
    version: 'v2.4 · Siap pakai',
    vars: ['produk', 'audiens', 'target_mvp'],
    varValues: ['NusaKasir', 'Pemilik Kedai Kopi & UMKM'],
    snippetBefore: 'Bertindaklah sebagai Principal Product Manager. Susun dokumen PRD untuk ',
    snippetMid: ' yang ditujukan bagi ',
    snippetAfter: ' lengkap dengan kriteria penerimaan MVP.',
    tokens: '148 token',
    consistency: '98%',
    copyText:
      'Bertindaklah sebagai Principal Product Manager. Susun dokumen PRD ringkas untuk NusaKasir yang ditujukan bagi Pemilik Kedai Kopi & UMKM lengkap dengan 3 User Story, cakupan MVP, dan metrik keberhasilan.',
  },
  {
    id: 'research',
    promptId: 'wisdom-research-extractor',
    vaultTitle: '14 Modul Skill AI',
    vaultSub: 'SKILL.md · .cursorrules · CLAUDE.md',
    progress: 78,
    iconBg: 'bg-[#E0F2FE] text-[#0284C7]',
    barColor: 'bg-[#0EA5E9]',
    icon: FileSearch,
    phoneTitle: 'Ekstraktor Wisdom',
    modelsLine: 'XML Tags (Claude) · Anti-Halusinasi',
    version: 'v3.1 · Terverifikasi',
    vars: ['topik_jurnal', 'tujuan_riset', 'sumber_bahan'],
    varValues: ['AI Generatif di Kampus', 'Tinjauan Pustaka Bab 2'],
    snippetBefore: 'Analisis metodologi dan temuan kunci paper mengenai ',
    snippetMid: ' untuk mendukung ',
    snippetAfter: ' beserta 3 celah riset lanjutan.',
    tokens: '176 token',
    consistency: '97%',
    copyText:
      'Bertindaklah sebagai Asisten Peneliti Senior (extract_wisdom). Analisis metodologi, klaim utama, keterbatasan, dan 3 celah riset dari paper mengenai AI Generatif di Kampus untuk kebutuhan Tinjauan Pustaka Bab 2.',
  },
  {
    id: 'design',
    promptId: 'design-token-spec',
    vaultTitle: '2 Pipeline Workflow',
    vaultSub: 'Produk Digital & Riset Konten',
    progress: 72,
    iconBg: 'bg-amber-100 text-amber-800',
    barColor: 'bg-amber-500',
    icon: Palette,
    phoneTitle: 'Design Token UI',
    modelsLine: 'System / User API · WCAG 2.2 AA',
    version: 'v1.9 · Token Spec',
    vars: ['nama_komponen', 'arah_visual', 'target_platform'],
    varValues: ['Panel Komposer Skill', 'Bright Editorial #D4FF33'],
    snippetBefore: 'Susun spesifikasi token warna, skala tipografi, dan matriks state untuk ',
    snippetMid: ' dengan arah visual ',
    snippetAfter: ' lengkap dengan kontrak WCAG AA.',
    tokens: '162 token',
    consistency: '99%',
    copyText:
      'Bertindaklah sebagai Design Systems Lead. Susun spesifikasi Design Token dan 6 state komponen untuk Panel Komposer Skill bergaya Bright Editorial #D4FF33 lengkap dengan kontrak WCAG 2.2 AA.',
  },
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  promptCount,
  skillCount,
  pipelineCount,
  onOpenLibrary,
  onTrySkills,
  onTryPlayground,
  onNotify,
}) => {
  const heroRef = useRef<HTMLElement>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroCopied, setHeroCopied] = useState(false);
  const [activePresetIndex, setActivePresetIndex] = useState(0);
  const [selectedHeroVarIdx, setSelectedHeroVarIdx] = useState<0 | 1>(0);
  const [userPickedVar, setUserPickedVar] = useState(false);
  const [activeBackdropIndex, setActiveBackdropIndex] = useState(0);
  const [failedBackdrops, setFailedBackdrops] = useState<Record<string, boolean>>({});
  const [hoveredNavHref, setHoveredNavHref] = useState<string | null>(null);

  const activePreset = HERO_PRESETS[activePresetIndex];

  // Smooth automatic rotation across 3 daylight editorial backdrops (resets cleanly on manual click)
  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveBackdropIndex((prev) => (prev + 1) % HERO_BACKDROPS.length);
    }, BACKDROP_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [activeBackdropIndex]);

  // Gentle automatic highlight cycling between active hero variable pills until user manually clicks
  useEffect(() => {
    if (userPickedVar) return;
    const varTimer = window.setInterval(() => {
      setSelectedHeroVarIdx((prev) => (prev === 0 ? 1 : 0));
    }, 3600);
    return () => window.clearInterval(varTimer);
  }, [userPickedVar, activePresetIndex]);

  // Multi-layer scroll parallax for genuine visual depth
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.03, 1.1]);
  const leftCardY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const rightCardY = useTransform(scrollYProgress, [0, 1], [0, -38]);
  const phoneY = useTransform(scrollYProgress, [0, 1], [0, -14]);

  const handleCopyHeroPrompt = async () => {
    const ok = await copyToClipboard(activePreset.copyText);
    if (ok) {
      setHeroCopied(true);
      onNotify(`Contoh prompt "${activePreset.phoneTitle}" berhasil disalin`);
      window.setTimeout(() => setHeroCopied(false), 1800);
    }
  };

  return (
    <section
      ref={heroRef}
      id="beranda"
      className="px-3 pt-3 sm:px-5 sm:pt-5 lg:px-7 lg:pt-6"
    >
      <div className="relative mx-auto max-w-[1380px] overflow-hidden rounded-[28px] sm:rounded-[38px] bg-gradient-to-b from-[#0284C7] via-[#0EA5E9] to-[#38BDF8] shadow-[0_32px_80px_-24px_rgba(14,165,233,0.42)] ring-1 ring-inset ring-white/35">
        {/* Rotating 3-Scene Parallax Sky & Nature Background with Preloaded Smooth Crossfade & Ken Burns Motion */}
        <motion.div
          style={{ y: bgY, scale: bgScale }}
          className="pointer-events-none absolute inset-0 select-none will-change-transform"
        >
          {HERO_BACKDROPS.map((backdrop, idx) => {
            if (failedBackdrops[backdrop.id]) return null;
            const isActiveBackdrop = idx === activeBackdropIndex;
            return (
              <motion.img
                key={backdrop.id}
                src={backdrop.src}
                alt={backdrop.alt}
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedBackdrops((prev) => ({ ...prev, [backdrop.id]: true }))
                }
                initial={false}
                animate={{
                  opacity: isActiveBackdrop ? 1 : 0,
                  scale: isActiveBackdrop ? 1.0 : 1.07,
                }}
                transition={{
                  opacity: { duration: 1.2, ease: 'easeInOut' },
                  scale: { duration: 5.8, ease: 'easeOut' },
                }}
                className={`absolute inset-0 h-full w-full object-cover ${backdrop.objectPosition}`}
                style={{ zIndex: isActiveBackdrop ? 2 : 1 }}
              />
            );
          })}
        </motion.div>

        {/* Atmospheric Radial Sunlight + Measured Scrim */}
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_48%_at_50%_18%,rgba(255,255,255,0.22),transparent_68%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0284C7]/62 via-[#0284C7]/34 to-[#0F172A]/34"
          aria-hidden="true"
        />

        {/* Subtle 3-Scene Backdrop Switcher Dots (Bottom-Right Corner) */}
        <div
          role="group"
          aria-label="Pilih latar suasana beranda"
          className="absolute right-5 bottom-3 z-20 hidden items-center gap-1.5 rounded-full border border-white/40 bg-black/25 px-2.5 py-1.5 backdrop-blur-md lg:flex"
        >
          {HERO_BACKDROPS.map((backdrop, idx) => {
            const isCurrent = idx === activeBackdropIndex;
            return (
              <button
                key={backdrop.id}
                type="button"
                aria-label={`Latar beranda: ${backdrop.label}`}
                aria-pressed={isCurrent}
                onClick={() => setActiveBackdropIndex(idx)}
                className={`cursor-pointer h-1.5 rounded-full transition-all duration-300 ${
                  isCurrent
                    ? 'w-6 bg-[#D4FF33]'
                    : 'w-1.5 bg-white/60 hover:bg-white'
                }`}
              />
            );
          })}
        </div>

        {/* Inner Content Wrapper */}
        <div className="relative z-10 flex flex-col px-4 pt-4 pb-0 sm:px-8 sm:pt-6 lg:px-12">
          {/* 1. Floating Glass Pill Navbar */}
          <motion.header
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_EDITORIAL }}
            className="mx-auto w-full max-w-[1160px]"
          >
            <div className="flex items-center justify-between gap-4 rounded-full border border-white/65 bg-white/82 px-3.5 py-2 shadow-[0_14px_36px_-12px_rgba(15,23,42,0.2)] backdrop-blur-lg sm:px-5">
              {/* Zone 1: Brand Wordmark */}
              <a
                href="#beranda"
                className="flex items-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111315] rounded-full"
              >
                <BrandLogo size="md" className="text-[17px]" />
              </a>

              {/* Zone 2: Primary Navigation Links with Sliding Hover Pill */}
              <nav
                aria-label="Navigasi utama"
                onMouseLeave={() => setHoveredNavHref(null)}
                className="hidden md:flex items-center gap-1 text-sm font-medium text-[#334155]"
              >
                {NAV_LINKS.map((link) => {
                  const isHovered = hoveredNavHref === link.href;
                  return (
                    <a
                      key={link.href}
                      href={link.href}
                      onMouseEnter={() => setHoveredNavHref(link.href)}
                      onFocus={() => setHoveredNavHref(link.href)}
                      onBlur={() => setHoveredNavHref(null)}
                      className="relative whitespace-nowrap shrink-0 rounded-full px-3.5 py-1.5 transition-colors duration-150 hover:text-[#111315] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111315]"
                    >
                      {isHovered && (
                        <motion.span
                          layoutId="navbar-hover-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                          className="absolute inset-0 rounded-full bg-[#D4FF33]/45"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{link.label}</span>
                    </a>
                  );
                })}
              </nav>

              {/* Zone 3: Direct Workspace Actions (Open & Free) */}
              <div className="hidden md:flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onTrySkills}
                  className="cursor-pointer whitespace-nowrap shrink-0 rounded-full px-4 py-2 text-sm font-semibold text-[#111315] transition-colors duration-150 hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111315]"
                >
                  Komposer Skill
                </button>
                <button
                  type="button"
                  onClick={() => onTryPlayground()}
                  className="cursor-pointer whitespace-nowrap shrink-0 rounded-full bg-[#111315] px-5 py-2.5 text-sm font-semibold text-white transition-all duration-150 hover:bg-[#23272C] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111315]"
                >
                  Buka Playground
                </button>
              </div>

              {/* Mobile Menu Toggle */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#111315] transition-colors hover:bg-black/5 md:hidden"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>

            {/* Mobile Dropdown Panel */}
            <AnimatePresence>
              {mobileMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.18, ease: EASE_EDITORIAL }}
                  className="mt-2.5 rounded-3xl border border-white/70 bg-white/95 p-4 shadow-xl backdrop-blur-md md:hidden"
                >
                  <nav aria-label="Navigasi seluler" className="flex flex-col gap-1">
                    {NAV_LINKS.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="rounded-xl px-3 py-2.5 text-sm font-semibold text-[#111315] transition-colors hover:bg-[#F6F7F9]"
                      >
                        {link.label}
                      </a>
                    ))}
                  </nav>
                  <div className="mt-3 flex items-center gap-2 border-t border-black/5 pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onTrySkills();
                      }}
                      className="flex-1 rounded-full border border-black/10 bg-white py-2.5 text-sm font-semibold text-[#111315]"
                    >
                      Komposer Skill
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onTryPlayground();
                      }}
                      className="flex-1 rounded-full bg-[#111315] py-2.5 text-sm font-semibold text-white"
                    >
                      Buka Playground
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.header>

          {/* 2. Hero Editorial Copy & Dual CTAs */}
          <div className="mx-auto mt-8 flex max-w-4xl flex-col items-center text-center sm:mt-10 lg:mt-11">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.05, ease: EASE_EDITORIAL }}
              className="inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/90 px-4 py-1.5 text-xs font-semibold text-[#111315] shadow-[0_8px_24px_-8px_rgba(15,23,42,0.2)] backdrop-blur-md"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
              <span>
                {promptCount}+ Master Prompt · {skillCount} Modul Skill · {pipelineCount} Pipeline · Gratis
              </span>
            </motion.div>

            <SplitWordsHeading
              as="h1"
              triggerOnMount
              delay={0.08}
              stagger={0.06}
              duration={0.76}
              className="mt-5 text-balance text-[34px] leading-[1.08] font-bold tracking-[-0.03em] text-white drop-shadow-[0_4px_24px_rgba(2,132,199,0.34)] sm:text-[48px] lg:text-[56px]"
              segments={[
                { text: 'Kelola Prompt Lebih' },
                {
                  text: 'Cerdas,',
                  className:
                    'font-editorial text-[40px] font-normal tracking-normal sm:text-[56px] lg:text-[66px]',
                },
                { type: 'break' },
                { text: 'Ditenagai Alur Kerja Nyata' },
              ]}
            />

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16, ease: EASE_EDITORIAL }}
              className="mt-4 max-w-xl text-pretty text-[15px] leading-relaxed font-medium text-white/95 drop-shadow-[0_2px_12px_rgba(2,132,199,0.32)] sm:text-[16px]"
            >
              Susun, parametrisasi dengan variabel dinamis, dan jalankan master prompt AI secara
              konsisten lintas Gemini, Claude, dan ChatGPT dari satu workspace rapi.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.22, ease: EASE_EDITORIAL }}
              className="mt-7 flex flex-wrap items-center justify-center gap-3"
            >
              <motion.button
                type="button"
                whileHover={{ y: -2, scale: 1.015 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onTryPlayground()}
                className="group cursor-pointer inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#D4FF33] px-6 py-3 text-sm font-bold text-[#111315] shadow-[0_14px_32px_-8px_rgba(17,19,21,0.4)] transition-colors duration-150 hover:bg-[#C2EE22] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>Coba Playground</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ y: -2, scale: 1.015 }}
                whileTap={{ scale: 0.98 }}
                onClick={onOpenLibrary}
                className="group cursor-pointer inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-white/65 bg-white/95 px-6 py-3 text-sm font-bold text-[#111315] shadow-[0_14px_32px_-10px_rgba(15,23,42,0.32)] backdrop-blur-md transition-colors duration-150 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>Jelajahi Pustaka</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </motion.button>
            </motion.div>
          </div>

          {/* 3. Layered 3D Floating UI Showcase Anchored Over Meadow Edge */}
          <div className="mx-auto mt-9 grid w-full max-w-[1140px] grid-cols-1 items-end gap-4 pb-6 sm:mt-11 lg:grid-cols-12 lg:gap-6 lg:pb-0">
            {/* Left Floating Card: Interactive Brankas Prompt Saya (Staggered Items + Animated Bars + Slow Float) */}
            <motion.div
              initial={{ opacity: 0, x: -26, y: 26 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ duration: 0.62, delay: 0.28, ease: EASE_EDITORIAL }}
              style={{ y: leftCardY }}
              whileHover={{ rotate: 0, y: -6, transition: { duration: 0.22 } }}
              className="order-2 lg:order-1 lg:col-span-3 lg:mb-8 lg:-rotate-[2.2deg] will-change-transform"
            >
              <div className="animate-hero-float rounded-3xl border border-white/75 bg-white/88 p-4 shadow-[0_28px_64px_-18px_rgba(15,23,42,0.34),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-[#111315]">Brankas Prompt Saya</p>
                <span className="text-[11px] font-medium text-[#64748B]">Klik pratinjau</span>
              </div>

              <div className="mt-3.5 space-y-2.5" role="group" aria-label="Pilih koleksi pratinjau hero">
                {HERO_PRESETS.map((preset, idx) => {
                  const Icon = preset.icon;
                  const isActive = idx === activePresetIndex;
                  return (
                    <motion.button
                      key={preset.id}
                      type="button"
                      aria-pressed={isActive}
                      initial={{ opacity: 0, x: -14 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.44,
                        delay: 0.38 + idx * 0.11,
                        ease: EASE_EDITORIAL,
                      }}
                      whileTap={{ scale: 0.985 }}
                      onClick={() => {
                        setActivePresetIndex(idx);
                        setSelectedHeroVarIdx(0);
                        setUserPickedVar(false);
                        setHeroCopied(false);
                      }}
                      className={`w-full cursor-pointer rounded-2xl border p-3 text-left transition-all duration-150 ${
                        isActive
                          ? 'border-[#111315]/20 bg-white shadow-[0_10px_24px_-12px_rgba(15,23,42,0.22)] ring-2 ring-[#D4FF33]'
                          : 'border-black/5 bg-white/85 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${preset.iconBg}`}
                          >
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-[#111315]">
                              {preset.vaultTitle}
                            </p>
                            <p className="text-[11px] text-[#64748B] tabular-nums">
                              {preset.vaultSub}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-[#111315] tabular-nums">
                          {preset.progress}%
                        </span>
                      </div>
                      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <motion.div
                          initial={{ width: '0%' }}
                          animate={{ width: `${preset.progress}%` }}
                          transition={{
                            duration: 0.9,
                            delay: 0.5 + idx * 0.12,
                            ease: EASE_EDITORIAL,
                          }}
                          className={`h-full rounded-full ${preset.barColor}`}
                        />
                      </div>
                    </motion.button>
                  );
                })}
              </div>
              </div>
            </motion.div>

            {/* Center Elevated Device Frame + Animated Orbiting Consistency Chip */}
            <motion.div
              initial={{ opacity: 0, y: 34, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.24, ease: EASE_EDITORIAL }}
              style={{ y: phoneY }}
              className="relative order-1 lg:order-2 lg:col-span-6 will-change-transform"
            >
              {/* Floating Orbit Chip with Gentle Float, Subtle Tilt & Pulsing Icon Glow */}
              <motion.div
                initial={{ opacity: 0, scale: 0.86, y: 12 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  y: [0, -7, 0],
                  rotate: [-0.8, 0.8, -0.8],
                }}
                transition={{
                  opacity: { duration: 0.45, delay: 0.48 },
                  scale: { duration: 0.45, delay: 0.48, ease: EASE_EDITORIAL },
                  y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
                  rotate: { duration: 5.4, repeat: Infinity, ease: 'easeInOut' },
                }}
                className="pointer-events-none absolute -top-4 right-2 z-20 hidden items-center gap-2 rounded-2xl border border-white/85 bg-white/95 px-3.5 py-2 shadow-[0_18px_36px_-10px_rgba(15,23,42,0.28)] backdrop-blur-md sm:flex"
                aria-hidden="true"
              >
                <span className="relative flex h-7 w-7 items-center justify-center rounded-xl bg-[#D4FF33] text-[#111315]">
                  <motion.span
                    animate={{ scale: [1, 1.38, 1], opacity: [0.55, 0, 0.55] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut' }}
                    className="absolute inset-0 rounded-xl bg-[#D4FF33]"
                  />
                  <TrendingUp className="relative z-10 h-3.5 w-3.5" />
                </span>
                <div className="text-left leading-tight">
                  <p className="text-xs font-extrabold text-[#111315] tabular-nums">+35% Konsisten</p>
                  <p className="text-[10px] font-medium text-[#64748B]">Output lintas model</p>
                </div>
              </motion.div>

              {/* Soft ambient shadow cushion underneath device */}
              <div
                className="pointer-events-none absolute -inset-x-6 top-6 bottom-0 rounded-full bg-[#0F172A]/25 blur-2xl"
                aria-hidden="true"
              />

              <div className="relative mx-auto max-w-[450px] rounded-t-[38px] rounded-b-[28px] lg:rounded-b-none border-[6px] border-[#111315] lg:border-b-0 bg-gradient-to-b from-[#23272E] to-[#111315] p-1.5 shadow-[0_38px_88px_-16px_rgba(15,23,42,0.58)] ring-1 ring-white/25">
                {/* Notch bar */}
                <div className="flex justify-center pt-1.5 pb-2">
                  <div className="h-4 w-24 rounded-full bg-black shadow-inner" aria-hidden="true" />
                </div>

                {/* Inner Screen */}
                <div className="overflow-hidden rounded-[28px] lg:rounded-b-none bg-gradient-to-b from-[#0284C7] via-[#38BDF8] to-[#F6F7F9]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activePreset.id}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      variants={{
                        hidden: { opacity: 0 },
                        visible: {
                          opacity: 1,
                          transition: { staggerChildren: 0.08, delayChildren: 0.04 },
                        },
                        exit: {
                          opacity: 0,
                          y: -8,
                          transition: { duration: 0.18, ease: EASE_EDITORIAL },
                        },
                      }}
                    >
                      {/* Screen Header with Animated Glass Light Sweep */}
                      <motion.div
                        variants={{
                          hidden: { opacity: 0, y: 10 },
                          visible: {
                            opacity: 1,
                            y: 0,
                            transition: { duration: 0.36, ease: EASE_EDITORIAL },
                          },
                        }}
                        className="relative overflow-hidden px-5 pt-4 pb-5 text-white"
                      >
                        {/* Static specular glass sheen */}
                        <div
                          className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,rgba(255,255,255,0.22)_0%,transparent_48%)]"
                          aria-hidden="true"
                        />
                        {/* Animated Gliding Light Sweep */}
                        <motion.div
                          aria-hidden="true"
                          animate={{ x: ['-120%', '220%'] }}
                          transition={{
                            duration: 3.4,
                            repeat: Infinity,
                            repeatDelay: 3.8,
                            ease: 'easeInOut',
                          }}
                          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                        />

                        <div className="relative flex items-center justify-between text-xs text-white/90">
                          <span className="inline-flex items-center gap-1.5 font-semibold">
                            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                            Master Prompt Aktif
                          </span>
                          <span className="tabular-nums font-medium">{activePreset.version}</span>
                        </div>

                        <div className="relative mt-3 flex items-end justify-between gap-3">
                          <div>
                            <p className="text-xl font-bold tracking-tight">
                              {activePreset.phoneTitle}
                            </p>
                            <p className="mt-0.5 text-xs text-white/85">
                              {activePreset.modelsLine}
                            </p>
                          </div>
                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.04 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleCopyHeroPrompt}
                            aria-label={`Salin contoh Master Prompt ${activePreset.phoneTitle}`}
                            className="cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#D4FF33] px-3.5 py-2 text-xs font-bold text-[#111315] shadow-sm transition-colors duration-150 hover:bg-[#C2EE22]"
                          >
                            {heroCopied ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                <span>Tersalin!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>Salin Cepat</span>
                              </>
                            )}
                          </motion.button>
                        </div>
                      </motion.div>

                      {/* Screen Body White Sheet */}
                      <div className="rounded-t-[24px] bg-white px-5 pt-5 pb-6 text-left text-[#111315]">
                        <motion.div
                          variants={{
                            hidden: { opacity: 0, y: 8 },
                            visible: {
                              opacity: 1,
                              y: 0,
                              transition: { duration: 0.34, ease: EASE_EDITORIAL },
                            },
                          }}
                          className="flex items-center justify-between"
                        >
                          <p className="text-xs font-bold text-[#64748B]">Variabel Dinamis Aktif</p>
                          <button
                            type="button"
                            onClick={() => onTryPlayground(activePreset.promptId)}
                            className="cursor-pointer text-xs font-semibold text-[#0284C7] hover:underline"
                          >
                            Buka di Playground
                          </button>
                        </motion.div>

                        {/* Staggered Variable Pills with Sliding Electric-Lime Pill Highlight */}
                        <motion.div
                          variants={{
                            hidden: { opacity: 0, y: 10 },
                            visible: {
                              opacity: 1,
                              y: 0,
                              transition: { duration: 0.36, ease: EASE_EDITORIAL },
                            },
                          }}
                          className="mt-3 flex flex-wrap gap-2"
                        >
                          {([0, 1] as const).map((varIdx) => {
                            const isSelectedVar = selectedHeroVarIdx === varIdx;
                            return (
                              <motion.button
                                key={activePreset.vars[varIdx]}
                                type="button"
                                whileHover={{ y: -1 }}
                                whileTap={{ scale: 0.96 }}
                                onClick={() => {
                                  setSelectedHeroVarIdx(varIdx);
                                  setUserPickedVar(true);
                                }}
                                className={`relative cursor-pointer rounded-full px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                                  isSelectedVar
                                    ? 'text-[#111315]'
                                    : 'bg-[#F6F7F9] text-[#334155] hover:bg-slate-200/70'
                                }`}
                              >
                                {isSelectedVar && (
                                  <motion.span
                                    layoutId="hero-active-var-pill"
                                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                                    className="absolute inset-0 rounded-full bg-[#D4FF33] shadow-[0_6px_14px_-6px_rgba(132,204,22,0.85)]"
                                    aria-hidden="true"
                                  />
                                )}
                                <span className="relative z-10">{`{{${activePreset.vars[varIdx]}}}`}</span>
                              </motion.button>
                            );
                          })}
                          <motion.span
                            initial={{ opacity: 0, scale: 0.92 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.32, delay: 0.24, ease: EASE_EDITORIAL }}
                            className="rounded-full bg-[#F6F7F9] px-3 py-1.5 font-mono text-xs text-[#64748B]"
                          >
                            {`{{${activePreset.vars[2]}}}`}
                          </motion.span>
                        </motion.div>

                        {/* Compiled Prompt Snippet Card with Animated Variable Focus Pop */}
                        <motion.div
                          variants={{
                            hidden: { opacity: 0, y: 12, scale: 0.985 },
                            visible: {
                              opacity: 1,
                              y: 0,
                              scale: 1,
                              transition: { duration: 0.4, ease: EASE_EDITORIAL },
                            },
                          }}
                          className="mt-4 rounded-2xl border border-black/5 bg-[#F6F7F9] p-3.5 text-xs leading-relaxed text-[#334155]"
                        >
                          {activePreset.snippetBefore}
                          <motion.span
                            animate={
                              selectedHeroVarIdx === 0
                                ? { scale: [1, 1.05, 1] }
                                : { scale: 1 }
                            }
                            transition={{ duration: 0.32, ease: EASE_EDITORIAL }}
                            className={`inline-block rounded px-1 py-0.5 font-semibold text-[#111315] transition-colors duration-200 ${
                              selectedHeroVarIdx === 0
                                ? 'bg-[#D4FF33] shadow-[0_2px_10px_-2px_rgba(132,204,22,0.65)]'
                                : 'bg-[#D4FF33]/40'
                            }`}
                          >
                            {activePreset.varValues[0]}
                          </motion.span>
                          {activePreset.snippetMid}
                          <motion.span
                            animate={
                              selectedHeroVarIdx === 1
                                ? { scale: [1, 1.05, 1] }
                                : { scale: 1 }
                            }
                            transition={{ duration: 0.32, ease: EASE_EDITORIAL }}
                            className={`inline-block rounded px-1 py-0.5 font-semibold text-[#111315] transition-colors duration-200 ${
                              selectedHeroVarIdx === 1
                                ? 'bg-[#D4FF33] shadow-[0_2px_10px_-2px_rgba(132,204,22,0.65)]'
                                : 'bg-[#D4FF33]/40'
                            }`}
                          >
                            {activePreset.varValues[1]}
                          </motion.span>
                          {activePreset.snippetAfter}
                          <motion.span
                            aria-hidden="true"
                            animate={{ opacity: [1, 0, 1] }}
                            transition={{ duration: 1.05, repeat: Infinity, ease: 'linear' }}
                            className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-0.5 rounded-full bg-[#0284C7]"
                          />
                        </motion.div>

                        {/* Bottom Token & Consistency Bar with Smooth Reveal */}
                        <motion.div
                          variants={{
                            hidden: { opacity: 0, y: 10 },
                            visible: {
                              opacity: 1,
                              y: 0,
                              transition: { duration: 0.38, ease: EASE_EDITORIAL },
                            },
                          }}
                          className="mt-4 flex items-center justify-between border-t border-black/5 pt-3 text-[11px] text-[#64748B]"
                        >
                          <span>
                            Estimasi token:{' '}
                            <strong className="text-[#111315] tabular-nums">
                              {activePreset.tokens}
                            </strong>
                          </span>
                          <span>
                            Konsistensi:{' '}
                            <strong className="text-[#111315] tabular-nums">
                              {activePreset.consistency}
                            </strong>
                          </span>
                        </motion.div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>

            {/* Right Floating Card: Eksekusi Terbaru (Staggered Entrance + Slow Float) */}
            <motion.div
              initial={{ opacity: 0, x: 26, y: 26 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ duration: 0.62, delay: 0.32, ease: EASE_EDITORIAL }}
              style={{ y: rightCardY }}
              whileHover={{ rotate: 0, y: -6, transition: { duration: 0.22 } }}
              className="order-3 lg:col-span-3 lg:mb-8 lg:rotate-[2.2deg] will-change-transform"
            >
              <div className="animate-hero-float-delayed rounded-3xl border border-white/75 bg-white/88 p-4 shadow-[0_28px_64px_-18px_rgba(15,23,42,0.34),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-[#111315]">Eksekusi Terbaru</p>
                <span className="text-xs font-medium text-[#64748B]">Hari ini</span>
              </div>

              <div className="mt-3.5 space-y-2.5">
                {[
                  {
                    promptId: 'prd-architect',
                    title: 'Arsitek PRD',
                    model: 'Markdown (Gemini)',
                    time: '2 mnt lalu',
                    tokens: '420 tkn',
                    badgeBg: 'bg-[#E0F2FE] text-[#0284C7]',
                    initial: 'M',
                  },
                  {
                    promptId: 'ts-react-auditor',
                    title: 'Auditor React/TS',
                    model: '.cursorrules',
                    time: '18 mnt lalu',
                    tokens: '365 tkn',
                    badgeBg: 'bg-amber-100 text-amber-800',
                    initial: 'R',
                  },
                  {
                    promptId: 'wisdom-research-extractor',
                    title: 'Ekstraktor Wisdom',
                    model: 'XML Tags (Claude)',
                    time: '1 jam lalu',
                    tokens: '510 tkn',
                    badgeBg: 'bg-emerald-100 text-emerald-800',
                    initial: 'X',
                  },
                ].map((run, idx) => (
                  <motion.button
                    key={run.title}
                    type="button"
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.44,
                      delay: 0.42 + idx * 0.11,
                      ease: EASE_EDITORIAL,
                    }}
                    whileHover={{ x: 3, transition: { duration: 0.16 } }}
                    whileTap={{ scale: 0.985 }}
                    onClick={() => onTryPlayground(run.promptId)}
                    className="flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-2xl border border-black/5 bg-white/95 px-3 py-2.5 text-left transition-colors duration-150 hover:border-[#111315]/15 hover:shadow-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${run.badgeBg}`}
                        aria-hidden="true"
                      >
                        {run.initial}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#111315]">{run.title}</p>
                        <p className="truncate text-[11px] text-[#64748B]">{run.model}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-bold text-[#111315] tabular-nums">{run.tokens}</p>
                      <p className="text-[10px] text-[#64748B]">{run.time}</p>
                    </div>
                  </motion.button>
                ))}
              </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
