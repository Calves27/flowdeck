import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ASSETS } from '../data/prompts';
import { BrandLogo } from './BrandLogo';
import { Reveal, StaggerGroup, StaggerItem } from './MotionPrimitives';
import { SplitWordsHeading } from './SplitWordsHeading';

interface AboutBentoSectionProps {
  promptCount: number;
  skillCount: number;
  pipelineCount: number;
  onTryPlayground: () => void;
  onTrySkills: () => void;
  onOpenLibrary: () => void;
}

export const AboutBentoSection: React.FC<AboutBentoSectionProps> = ({
  promptCount,
  skillCount,
  pipelineCount,
  onTryPlayground,
  onTrySkills,
  onOpenLibrary,
}) => {
  const [bentoImgError, setBentoImgError] = useState(false);

  return (
    <section aria-labelledby="about-heading" className="mx-auto max-w-[1180px] px-4 py-20 sm:px-6 lg:py-28">
      {/* Top Metadata Row */}
      <Reveal className="flex flex-wrap items-center justify-between gap-4 border-b border-black/5 pb-5 text-xs font-medium text-[#64748B]">
        <span>Tentang FlowDeck · Workspace Terbuka</span>
        <div className="flex items-center gap-6">
          <span className="tabular-nums font-semibold text-[#111315]">2026</span>
          <span className="hidden max-w-[280px] text-right leading-snug sm:inline">
            Workspace gratis tanpa langganan untuk merakit Master Prompt, SKILL.md, dan alur kerja AI.
          </span>
        </div>
      </Reveal>

      {/* Editorial Statement Paragraph */}
      <SplitWordsHeading
        as="h2"
        id="about-heading"
        stagger={0.022}
        duration={0.56}
        className="mt-10 max-w-[1040px] text-[26px] leading-[1.38] font-semibold tracking-[-0.025em] text-[#111315] sm:text-[34px] lg:text-[40px]"
        segments={[
          { text: 'FlowDeck' },
          {
            type: 'node',
            node: <BrandLogo size="inline" showText={false} className="mx-1" />,
          },
          {
            text: 'adalah workspace terbuka untuk menyusun, memparametrisasi, dan mengompilasi master prompt serta modul skill AI secara langsung.',
          },
          {
            text: 'Dari riset harian hingga standar produksi tim lintas Gemini, Claude, GPT, dan Cursor—bebas paywall dan langsung berjalan di browser Anda.',
            className: 'text-[#94A3B8]',
          },
        ]}
      />

      {/* 3-Column Bento Grid */}
      <StaggerGroup className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-3">
        {/* Card 1: 16+ Master Prompts */}
        <StaggerItem
          hoverLift
          className="group relative flex min-h-[360px] flex-col justify-end overflow-hidden rounded-[28px] bg-gradient-to-br from-[#38BDF8] to-[#0284C7] p-4 shadow-xs transition-shadow duration-300 hover:shadow-[0_24px_52px_-20px_rgba(14,165,233,0.38)]"
        >
          {!bentoImgError && (
            <img
              src={ASSETS.creatorBento}
              alt="Kreator digital bekerja tenang dengan laptop dan ponsel di ruang terbuka cerah"
              referrerPolicy="no-referrer"
              onError={() => setBentoImgError(true)}
              className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
            />
          )}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent"
            aria-hidden="true"
          />

          <div className="relative z-10 rounded-[22px] border border-white/70 bg-white/95 p-5 shadow-[0_16px_40px_-14px_rgba(15,23,42,0.2)] backdrop-blur-md">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-[40px] leading-none font-bold tracking-tight text-[#111315] tabular-nums">
                {promptCount}+
              </p>
              <span className="rounded-full bg-[#D4FF33] px-2.5 py-1 text-[11px] font-bold text-[#111315]">
                6 Kategori
              </span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[#64748B]">
              Master Prompt standar GitHub (Fabric, CursorRules, Anthropic, System Prompt) dengan 4
              mode kompilasi sintaks nyata.
            </p>
          </div>
        </StaggerItem>

        {/* Card 2: 14 Modular Agent Skills */}
        <StaggerItem
          hoverLift
          className="flex min-h-[360px] flex-col justify-between rounded-[28px] border border-black/5 bg-[#F6F7F9] p-6 transition-shadow duration-300 hover:border-black/10 hover:shadow-[0_22px_48px_-22px_rgba(15,23,42,0.16)] sm:p-7"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#64748B]">Modul Agent Skill Terkurasi</p>
              <button
                type="button"
                onClick={onTrySkills}
                aria-label="Buka Komposer Skill AI"
                className="cursor-pointer flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-white text-[#111315] transition-all duration-200 hover:bg-[#111315] hover:text-white"
              >
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-2 flex items-baseline gap-2.5">
              <p className="text-[48px] leading-none font-bold tracking-[-0.03em] text-[#111315] tabular-nums">
                {skillCount}
              </p>
              <span className="font-mono text-xs font-semibold text-[#0284C7]">
                SKILL.md · .cursorrules · CLAUDE.md
              </span>
            </div>

            {/* Overlapping Creator Avatars */}
            <div className="mt-5 flex items-center">
              <div className="flex -space-x-2.5">
                <img
                  src={ASSETS.founderPortrait}
                  alt="Avatar kreator Bagas"
                  referrerPolicy="no-referrer"
                  className="h-10 w-10 rounded-full border-2 border-white object-cover"
                />
                <img
                  src={ASSETS.designerPortrait}
                  alt="Avatar desainer Nadia"
                  referrerPolicy="no-referrer"
                  className="h-10 w-10 rounded-full border-2 border-white object-cover"
                />
                <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-[#111315] text-xs font-bold text-white">
                  DP
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-[#D4FF33] text-xs font-bold text-[#111315]">
                  RW
                </span>
              </div>
              <span className="ml-3 text-xs font-medium text-[#64748B]">
                Siap suntik ke Playground
              </span>
            </div>
          </div>

          <blockquote className="mt-8 text-[19px] leading-snug font-medium text-[#111315]">
            “Menyatukan prompt dan{' '}
            <span className="font-editorial text-[24px] font-normal text-[#0284C7]">
              SKILL.md
            </span>{' '}
            di satu tempat membuat output AI terasa{' '}
            <span className="font-editorial text-[24px] font-normal">rapi</span> dan konsisten.”
          </blockquote>
        </StaggerItem>

        {/* Card 3: 2 Workflow Pipelines + GitHub Import + Open Workspace CTA */}
        <StaggerItem
          hoverLift
          className="flex min-h-[360px] flex-col justify-between rounded-[28px] border border-black/5 bg-[#F6F7F9] p-6 transition-shadow duration-300 hover:border-black/10 hover:shadow-[0_22px_48px_-22px_rgba(15,23,42,0.16)] sm:p-7"
        >
          <div className="flex items-center justify-between">
            <BrandLogo size="sm" className="text-base" />
            <button
              type="button"
              onClick={onOpenLibrary}
              aria-label="Buka pustaka master prompt"
              className="cursor-pointer flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-white text-[#111315] transition-all duration-200 hover:bg-[#111315] hover:text-white"
            >
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>

          <div className="relative my-6">
            <p className="text-xs font-medium text-[#64748B]">Alur Workflow Berantai</p>
            <div className="mt-1.5 flex items-baseline justify-between gap-3">
              <p className="text-[40px] leading-none font-bold tracking-[-0.03em] text-[#111315] tabular-nums">
                {pipelineCount} Pipeline
              </p>
              <span className="rounded-full bg-[#111315] px-2.5 py-1 text-[11px] font-semibold text-[#D4FF33]">
                Impor GitHub
              </span>
            </div>

            {/* Subtle editorial lime curve */}
            <svg
              viewBox="0 0 240 44"
              fill="none"
              className="mt-3 h-11 w-full"
              aria-hidden="true"
            >
              <path
                d="M 4 38 C 44 36, 72 28, 108 24 C 148 20, 184 18, 236 6"
                stroke="#D4FF33"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <path
                d="M 4 38 C 44 36, 72 28, 108 24 C 148 20, 184 18, 236 6"
                stroke="#111315"
                strokeWidth="1.5"
                strokeDasharray="3 5"
                strokeLinecap="round"
                opacity="0.35"
              />
            </svg>
          </div>

          {/* Dark Bottom Bar: Open & Free Workspace CTA */}
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#111315] px-4 py-3 text-white">
            <div className="min-w-0">
              <p className="text-base leading-tight font-bold">100% Gratis</p>
              <p className="truncate text-[11px] text-white/70">Terbuka &amp; tersimpan lokal</p>
            </div>
            <button
              type="button"
              onClick={onTryPlayground}
              className="group cursor-pointer inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[#D4FF33] px-3.5 py-2 text-xs font-bold text-[#111315] transition-colors duration-200 hover:bg-[#C2EE22]"
            >
              <span>Buka Playground</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </StaggerItem>
      </StaggerGroup>
    </section>
  );
};
