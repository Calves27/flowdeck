import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onOpenLibrary: () => void;
  onTryPlayground: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenLibrary, onTryPlayground }) => {
  return (
    <footer className="border-t border-black/6 bg-white">
      <div className="mx-auto max-w-[1180px] px-4 py-12 sm:px-6 lg:py-16">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <a href="#beranda" className="inline-flex items-center">
              <BrandLogo size="md" className="text-lg" />
            </a>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#64748B]">
              Workspace terbuka &amp; gratis untuk 16+ Master Prompt, 14 Modul Skill AI, 2 Pipeline
              Workflow Berantai, dan Impor langsung dari GitHub.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-7 gap-y-3 text-sm font-medium text-[#475569]">
            <a href="#beranda" className="transition-colors hover:text-[#111315]">
              Beranda
            </a>
            <a href="#fitur" className="transition-colors hover:text-[#111315]">
              Fitur
            </a>
            <a href="#skill-ai" className="transition-colors hover:text-[#111315]">
              Skill AI
            </a>
            <a href="#playground" className="transition-colors hover:text-[#111315]">
              Playground
            </a>
            <a href="#faq" className="transition-colors hover:text-[#111315]">
              FAQ
            </a>
            <button
              type="button"
              onClick={onOpenLibrary}
              className="cursor-pointer transition-colors hover:text-[#111315]"
            >
              Pustaka Prompt
            </button>
          </div>

          <button
            type="button"
            onClick={onTryPlayground}
            className="group cursor-pointer inline-flex items-center gap-1.5 self-start whitespace-nowrap rounded-full bg-[#D4FF33] px-5 py-2.5 text-sm font-bold text-[#111315] transition-colors hover:bg-[#C2EE22] md:self-auto"
          >
            <span>Buka Playground</span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-black/6 pt-6 text-xs text-[#64748B] sm:flex-row sm:items-center">
          <p>© 2026 FlowDeck. Workspace Prompt &amp; Agent Skill Terbuka.</p>
          <p>Kompatibel dengan Gemini, Claude, ChatGPT API, dan Cursor.</p>
        </div>
      </div>
    </footer>
  );
};
