import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Clock,
  Copy,
  Cpu,
  Download,
  GitBranch,
  Layers,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { COMPILER_FORMATS, WORKFLOW_PIPELINES } from '../data/flowdeckData';
import type {
  AISkill,
  CompilerFormatId,
  MasterPrompt,
  OutputModifiers,
  PromptCategory,
  PromptHistoryEntry,
  WorkflowPipeline,
} from '../types/flowdeck';
import { copyToClipboard } from '../utils/clipboard';
import {
  compileMasterPrompt,
  compileWorkflowStage,
  DEFAULT_OUTPUT_MODIFIERS,
  downloadTextFile,
  filterPrompts,
  getDefaultVariableValues,
  getTextMetrics,
} from '../utils/promptCompiler';
import { EASE_EDITORIAL, MotionCard, Reveal, SPRING_CARD } from './MotionPrimitives';
import { SplitWordsHeading } from './SplitWordsHeading';

interface PromptPlaygroundSectionProps {
  prompts: MasterPrompt[];
  activePromptId: string;
  injectedSkills: AISkill[];
  isSkillInjectionActive: boolean;
  injectionPulseTick: number;
  hasCustomPrompts: boolean;
  onToggleSkillInjection: () => void;
  onRemoveInjectedSkill: (skillId: string) => void;
  onClearInjectedSkills: () => void;
  onResetLocalPrompts: () => void;
  onManageSkills: () => void;
  onSelectPromptId: (promptId: string) => void;
  onOpenLibrary: () => void;
  onOpenCustomModal: () => void;
  onOpenGitHubImport: () => void;
  onNotify: (message: string) => void;
}

const DEFAULT_VISIBLE_PROMPTS = 6;

const FILTER_CATEGORIES: Array<PromptCategory | 'Semua' | 'Favorit'> = [
  'Semua',
  'Favorit',
  'Dev',
  'Desain',
  'Riset',
  'Penulisan',
  'Produk',
  'Data',
];

const FAVORITES_STORAGE_KEY = 'flowdeck_favorite_prompts_v2';
const HISTORY_STORAGE_KEY = 'flowdeck_prompt_history_v2';

function getInitialPipelineValues(pipeline: WorkflowPipeline): Record<string, string> {
  const values: Record<string, string> = {};
  for (const variable of pipeline.sharedVariables) {
    values[variable.key] = variable.defaultValue;
  }
  for (const stage of pipeline.stages) {
    if (stage.outputVariableKey && stage.defaultCarryForward) {
      values[stage.outputVariableKey] = stage.defaultCarryForward;
    }
  }
  return values;
}

function getAllInitialWorkflowValues(): Record<WorkflowPipeline['id'], Record<string, string>> {
  return WORKFLOW_PIPELINES.reduce<Record<WorkflowPipeline['id'], Record<string, string>>>(
    (acc, pipeline) => {
      acc[pipeline.id] = getInitialPipelineValues(pipeline);
      return acc;
    },
    {} as Record<WorkflowPipeline['id'], Record<string, string>>,
  );
}

/**
 * Renders compiled prompt output with clean, readable syntax accenting
 * for Markdown headings, XML tags, GPT API headers, and YAML frontmatter.
 */
function renderSyntaxHighlightedPrompt(text: string, formatId: CompilerFormatId): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, index) => {
    const isLast = index === lines.length - 1;
    let lineClass = 'text-slate-100';

    if (
      line.startsWith('===') ||
      line === 'SYSTEM MESSAGE' ||
      line === 'USER MESSAGE'
    ) {
      lineClass = 'font-bold text-[#D4FF33]';
    } else if (
      line.startsWith('# ') ||
      line.startsWith('## ') ||
      line.startsWith('### ')
    ) {
      lineClass = 'font-bold text-[#D4FF33]';
    } else if (
      formatId === 'xml-claude' &&
      /^\s*<\/?[a-z_]+(?:\s+[^>]*)?>\s*$/.test(line)
    ) {
      lineClass = 'font-semibold text-[#7DD3FC]';
    } else if (
      formatId === 'cursorrules' &&
      (line === '---' || /^(description|globs|alwaysApply):/.test(line))
    ) {
      lineClass = 'font-semibold text-[#7DD3FC]';
    } else if (/^\[[A-Z0-9\s/·-]+\]$/.test(line.trim())) {
      lineClass = 'font-bold text-[#7DD3FC]';
    } else if (/DILARANG|NEVER DO/i.test(line)) {
      lineClass = 'text-rose-300';
    }

    return (
      <span key={index} className={lineClass}>
        {line}
        {isLast ? '' : '\n'}
      </span>
    );
  });
}

export const PromptPlaygroundSection: React.FC<PromptPlaygroundSectionProps> = ({
  prompts,
  activePromptId,
  injectedSkills,
  isSkillInjectionActive,
  injectionPulseTick,
  hasCustomPrompts,
  onToggleSkillInjection,
  onRemoveInjectedSkill,
  onClearInjectedSkills,
  onResetLocalPrompts,
  onManageSkills,
  onSelectPromptId,
  onOpenLibrary,
  onOpenCustomModal,
  onOpenGitHubImport,
  onNotify,
}) => {
  const [playgroundMode, setPlaygroundMode] = useState<'single' | 'chain'>('single');
  const [selectedFormatId, setSelectedFormatId] =
    useState<CompilerFormatId>('markdown-gemini');

  const [pickerCategory, setPickerCategory] = useState<PromptCategory | 'Semua' | 'Favorit'>(
    'Semua',
  );
  const [pickerSearch, setPickerSearch] = useState('');
  const [showAllPrompts, setShowAllPrompts] = useState(false);

  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return ['prd-architect', 'wisdom-research-extractor'];
    try {
      const saved = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : ['prd-architect', 'wisdom-research-extractor'];
    } catch {
      return ['prd-architect', 'wisdom-research-extractor'];
    }
  });

  const [history, setHistory] = useState<PromptHistoryEntry[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = window.localStorage.getItem(HISTORY_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as PromptHistoryEntry[]) : [];
    } catch {
      return [];
    }
  });

  const [showHistory, setShowHistory] = useState(false);
  const [modifiers, setModifiers] = useState<OutputModifiers>(DEFAULT_OUTPUT_MODIFIERS);
  const [historyCopiedId, setHistoryCopiedId] = useState<string | null>(null);
  const [copiedSingle, setCopiedSingle] = useState(false);
  const [downloadedSingle, setDownloadedSingle] = useState(false);

  // 2-Pipeline Workflow Chain state
  const [selectedPipelineId, setSelectedPipelineId] =
    useState<WorkflowPipeline['id']>('product-digital');
  const [workflowValuesByPipeline, setWorkflowValuesByPipeline] = useState<
    Record<WorkflowPipeline['id'], Record<string, string>>
  >(getAllInitialWorkflowValues);
  const [copiedStageId, setCopiedStageId] = useState<string | null>(null);
  const [activeChainStage, setActiveChainStage] = useState<1 | 2 | 3>(1);

  const activePipeline = useMemo(
    () =>
      WORKFLOW_PIPELINES.find((p) => p.id === selectedPipelineId) ?? WORKFLOW_PIPELINES[0],
    [selectedPipelineId],
  );

  const currentWorkflowValues =
    workflowValuesByPipeline[activePipeline.id] ?? getInitialPipelineValues(activePipeline);

  // Subtle visual pulse when skills are freshly injected from Agent Skill Composer
  const [highlightSkillBanner, setHighlightSkillBanner] = useState(false);
  useEffect(() => {
    if (injectionPulseTick === 0) return;
    setHighlightSkillBanner(true);
    const timer = window.setTimeout(() => setHighlightSkillBanner(false), 1600);
    return () => window.clearTimeout(timer);
  }, [injectionPulseTick]);

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [favoriteIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  const activePrompt: MasterPrompt = useMemo(
    () => prompts.find((p) => p.id === activePromptId) ?? prompts[0],
    [prompts, activePromptId],
  );

  const visiblePrompts = useMemo(
    () => filterPrompts(prompts, pickerCategory, pickerSearch, favoriteIds),
    [prompts, pickerCategory, pickerSearch, favoriteIds],
  );

  // Auto-expand catalog whenever user searches or picks a specific category
  const isCatalogFiltered = pickerCategory !== 'Semua' || pickerSearch.trim().length > 0;
  const displayedPrompts = useMemo(() => {
    if (isCatalogFiltered || showAllPrompts) return visiblePrompts;
    return visiblePrompts.slice(0, DEFAULT_VISIBLE_PROMPTS);
  }, [isCatalogFiltered, showAllPrompts, visiblePrompts]);

  const [valuesByPrompt, setValuesByPrompt] = useState<Record<string, Record<string, string>>>(() =>
    prompts.reduce<Record<string, Record<string, string>>>((acc, prompt) => {
      acc[prompt.id] = getDefaultVariableValues(prompt);
      return acc;
    }, {}),
  );

  const currentValues =
    valuesByPrompt[activePrompt.id] ?? getDefaultVariableValues(activePrompt);

  const activeFormat =
    COMPILER_FORMATS.find((f) => f.id === selectedFormatId) ?? COMPILER_FORMATS[0];

  const effectiveSkills = useMemo(
    () => (isSkillInjectionActive ? injectedSkills : []),
    [isSkillInjectionActive, injectedSkills],
  );

  const compiledSinglePrompt = useMemo(
    () =>
      compileMasterPrompt(
        activePrompt,
        currentValues,
        selectedFormatId,
        modifiers,
        effectiveSkills,
      ),
    [activePrompt, currentValues, selectedFormatId, modifiers, effectiveSkills],
  );

  const singleMetrics = useMemo(
    () => getTextMetrics(compiledSinglePrompt),
    [compiledSinglePrompt],
  );

  const compiledWorkflowStages = useMemo(() => {
    const fallbackLabels = activePipeline.sharedVariables.reduce<Record<string, string>>(
      (acc, item) => {
        acc[item.key] = item.label;
        return acc;
      },
      {},
    );

    return activePipeline.stages.map((stage) => {
      const compiled = compileWorkflowStage(
        stage,
        currentWorkflowValues,
        selectedFormatId,
        modifiers,
        effectiveSkills,
        fallbackLabels,
      );
      return {
        stage,
        compiled,
        metrics: getTextMetrics(compiled),
      };
    });
  }, [activePipeline, currentWorkflowValues, selectedFormatId, modifiers, effectiveSkills]);

  const handleSelectPrompt = (prompt: MasterPrompt) => {
    onSelectPromptId(prompt.id);
    setSelectedFormatId(prompt.recommendedFormat);
    setCopiedSingle(false);
  };

  const handleToggleFavorite = (promptId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(promptId) ? prev.filter((id) => id !== promptId) : [...prev, promptId],
    );
  };

  const handleVariableChange = (key: string, value: string) => {
    setValuesByPrompt((prev) => ({
      ...prev,
      [activePrompt.id]: {
        ...(prev[activePrompt.id] ?? getDefaultVariableValues(activePrompt)),
        [key]: value,
      },
    }));
  };

  const handleWorkflowValueChange = (key: string, value: string) => {
    setWorkflowValuesByPipeline((prev) => ({
      ...prev,
      [activePipeline.id]: {
        ...(prev[activePipeline.id] ?? getInitialPipelineValues(activePipeline)),
        [key]: value,
      },
    }));
  };

  const handleResetDefaults = () => {
    setValuesByPrompt((prev) => ({
      ...prev,
      [activePrompt.id]: getDefaultVariableValues(activePrompt),
    }));
    setModifiers(DEFAULT_OUTPUT_MODIFIERS);
    onNotify('Variabel dan preferensi output dikembalikan ke nilai awal');
  };

  const recordHistoryEntry = (title: string, compiledText: string) => {
    const nowLabel = new Intl.DateTimeFormat('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());

    const entry: PromptHistoryEntry = {
      id: `hist-${Date.now()}`,
      promptId: activePrompt.id,
      promptTitle: title,
      formatLabel: activeFormat.label,
      compiledText,
      timestamp: nowLabel,
    };

    setHistory((prev) =>
      [entry, ...prev.filter((item) => item.compiledText !== compiledText)].slice(0, 6),
    );
  };

  const handleCopySingle = async () => {
    const ok = await copyToClipboard(compiledSinglePrompt);
    if (ok) {
      setCopiedSingle(true);
      recordHistoryEntry(activePrompt.title, compiledSinglePrompt);
      onNotify(`Prompt (${activeFormat.label}) berhasil disalin`);
      window.setTimeout(() => setCopiedSingle(false), 1800);
    }
  };

  const handleDownloadSingle = () => {
    const slug = activePrompt.id.replace(/[^a-z0-9-]/gi, '-').toLowerCase();
    const filename =
      activeFormat.fileExtension === '.cursorrules'
        ? `flowdeck-${slug}.cursorrules`
        : `flowdeck-${slug}.md`;
    const ok = downloadTextFile(filename, compiledSinglePrompt);
    if (ok) {
      setDownloadedSingle(true);
      recordHistoryEntry(activePrompt.title, compiledSinglePrompt);
      onNotify(`Berkas ${filename} berhasil diunduh`);
      window.setTimeout(() => setDownloadedSingle(false), 1800);
    }
  };

  const handleCopyHistoryItem = async (item: PromptHistoryEntry) => {
    const ok = await copyToClipboard(item.compiledText);
    if (ok) {
      setHistoryCopiedId(item.id);
      onNotify(`Riwayat "${item.promptTitle}" disalin ulang`);
      window.setTimeout(
        () => setHistoryCopiedId((cur) => (cur === item.id ? null : cur)),
        1600,
      );
    }
  };

  const handleCopyStage = async (stageId: string, stageTitle: string, compiledText: string) => {
    const ok = await copyToClipboard(compiledText);
    if (ok) {
      setCopiedStageId(stageId);
      recordHistoryEntry(`${activePipeline.name} — ${stageTitle}`, compiledText);
      onNotify(`${stageTitle} (${activeFormat.label}) berhasil disalin`);
      window.setTimeout(
        () => setCopiedStageId((cur) => (cur === stageId ? null : cur)),
        1800,
      );
    }
  };

  const handleDownloadFullChain = () => {
    const combined = compiledWorkflowStages
      .map(
        ({ stage, compiled }) =>
          `<!-- ================================================== -->\n<!-- ${activePipeline.name.toUpperCase()} · ${stage.title.toUpperCase()} -->\n<!-- ================================================== -->\n\n${compiled}`,
      )
      .join('\n\n---\n\n');
    const filename = `flowdeck-${activePipeline.id}.md`;
    const ok = downloadTextFile(filename, combined);
    if (ok) {
      onNotify(`${activePipeline.name} (${filename}) berhasil diunduh`);
    }
  };

  return (
    <section
      id="playground"
      aria-labelledby="playground-heading"
      className="px-3 py-10 sm:px-5 lg:px-7"
    >
      <div className="relative mx-auto max-w-[1340px] overflow-hidden rounded-[32px] border border-black/5 bg-[#F6F7F9] bg-dot-grid px-4 py-14 sm:px-8 sm:py-20 lg:px-14 lg:py-24">
        {/* Soft Sky Ambient Glow */}
        <div
          className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[680px] max-w-[95vw] -translate-x-1/2 rounded-full bg-[#BAE6FD]/35 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto max-w-[1140px]">
          {/* Section Header */}
          <div className="relative flex flex-col items-center text-center">
            <Reveal y={12}>
              <p className="text-xs font-semibold text-[#0284C7]">
                Format Compiler · {prompts.length} Master Prompt · {WORKFLOW_PIPELINES.length} Pipeline Workflow
              </p>
            </Reveal>
            <SplitWordsHeading
              as="h2"
              id="playground-heading"
              className="mt-3 max-w-2xl text-balance text-[32px] leading-[1.12] font-bold tracking-[-0.03em] text-[#111315] sm:text-[46px]"
              segments={[
                { text: 'Rancang Output Lebih Baik' },
                {
                  text: 'Dengan Percaya Diri',
                  className: 'font-editorial text-[38px] font-normal sm:text-[54px]',
                },
              ]}
            />
            <Reveal delay={0.08} y={14}>
              <p className="mt-4 max-w-2xl text-pretty text-sm leading-relaxed text-[#64748B] sm:text-base">
                Kompilasi <strong className="text-[#111315]">{prompts.length} Master Prompt</strong>{' '}
                lintas 6 kategori ke sintaks nyata Markdown, XML Claude, GPT API, maupun{' '}
                <span className="font-mono text-xs text-[#111315]">.cursorrules</span>—atau jalankan 2
                pipeline workflow berantai.
              </p>
            </Reveal>

            {/* Primary Playground Mode Switcher */}
            <div
              role="tablist"
              aria-label="Mode kerja Playground FlowDeck"
              className="mt-7 inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-full border border-black/8 bg-white p-1.5 shadow-[0_12px_30px_-14px_rgba(15,23,42,0.14)]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={playgroundMode === 'single'}
                onClick={() => setPlaygroundMode('single')}
                className={`relative cursor-pointer inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-colors sm:px-5 ${
                  playgroundMode === 'single'
                    ? 'text-[#111315]'
                    : 'text-[#475569] hover:text-[#111315]'
                }`}
              >
                {playgroundMode === 'single' && (
                  <motion.span
                    layoutId="playground-main-mode-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#D4FF33]"
                    aria-hidden="true"
                  />
                )}
                <Layers className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                <span className="relative z-10">Master Prompt ({prompts.length})</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={playgroundMode === 'chain'}
                onClick={() => setPlaygroundMode('chain')}
                className={`relative cursor-pointer inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-colors sm:px-5 ${
                  playgroundMode === 'chain'
                    ? 'text-[#111315]'
                    : 'text-[#475569] hover:text-[#111315]'
                }`}
              >
                {playgroundMode === 'chain' && (
                  <motion.span
                    layoutId="playground-main-mode-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#D4FF33]"
                    aria-hidden="true"
                  />
                )}
                <GitBranch className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                <span className="relative z-10">
                  Mode Workflow Berantai ({WORKFLOW_PIPELINES.length})
                </span>
              </button>
            </div>
          </div>

          {/* Shared Global Format Compiler & Injected Skills Bar */}
          <div className="mt-8 space-y-5">
            {/* 4-Mode Real Format Compiler Bar */}
            <MotionCard
              delay={0.04}
              hoverY={-2}
              hoverScale={1.003}
              className="rounded-[24px] border border-black/6 bg-white p-4 shadow-[0_12px_32px_-18px_rgba(15,23,42,0.1)] sm:p-5"
            >
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#111315]">
                    Format Compiler Aktif · Transformasi Sintaks Real-Time
                  </p>
                  <p className="mt-0.5 text-xs text-[#64748B]">{activeFormat.syntaxNote}</p>
                </div>

                <div
                  role="group"
                  aria-label="Pilih mode kompilasi sintaks prompt"
                  className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[#F6F7F9] p-1 sm:flex sm:flex-wrap sm:items-center"
                >
                  {COMPILER_FORMATS.map((fmt) => {
                    const isSelected = fmt.id === selectedFormatId;
                    return (
                      <button
                        key={fmt.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => {
                          setSelectedFormatId(fmt.id);
                          setCopiedSingle(false);
                        }}
                        className={`relative cursor-pointer rounded-xl px-3 py-2 text-center text-[11.5px] font-bold transition-colors sm:whitespace-nowrap ${
                          isSelected ? 'text-white' : 'text-[#475569] hover:text-[#111315]'
                        }`}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId="playground-compiler-format-pill"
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
              </div>

              {/* Active Injected Skills Status & Toggle Strip */}
              <div
                className={`mt-3.5 flex flex-col gap-2.5 rounded-2xl border px-3.5 py-2.5 transition-all duration-300 sm:flex-row sm:items-center sm:justify-between ${
                  highlightSkillBanner
                    ? 'border-[#111315] bg-[#FAFFEB] ring-2 ring-[#D4FF33]'
                    : injectedSkills.length > 0 && isSkillInjectionActive
                      ? 'border-[#111315]/15 bg-[#FAFFEB]/70'
                      : 'border-black/6 bg-[#F6F7F9]'
                }`}
              >
                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                  <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#111315]">
                    <Cpu className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                    <span>
                      {injectedSkills.length === 0
                        ? 'Skill Tersuntik:'
                        : isSkillInjectionActive
                          ? `Skill Tersuntik Aktif (${injectedSkills.length}):`
                          : `Skill Dijeda (${injectedSkills.length}):`}
                    </span>
                  </span>

                  {injectedSkills.length === 0 ? (
                    <span className="text-[11.5px] text-[#64748B]">
                      Belum ada modul disuntikkan dari Komposer Skill
                    </span>
                  ) : (
                    injectedSkills.map((skill) => (
                      <span
                        key={skill.id}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold transition-opacity ${
                          isSkillInjectionActive
                            ? 'bg-[#D4FF33] text-[#111315]'
                            : 'bg-slate-200 text-[#475569] line-through'
                        }`}
                      >
                        <span>{skill.id}</span>
                        <button
                          type="button"
                          onClick={() => onRemoveInjectedSkill(skill.id)}
                          aria-label={`Lepas skill ${skill.id}`}
                          className="cursor-pointer rounded-full p-0.5 hover:bg-black/10"
                        >
                          <X className="h-2.5 w-2.5" aria-hidden="true" />
                        </button>
                      </span>
                    ))
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {injectedSkills.length > 0 && (
                    <>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isSkillInjectionActive}
                        onClick={onToggleSkillInjection}
                        className={`cursor-pointer inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                          isSkillInjectionActive
                            ? 'bg-[#111315] text-[#D4FF33]'
                            : 'border border-black/10 bg-white text-[#475569] hover:text-[#111315]'
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            isSkillInjectionActive ? 'bg-[#D4FF33]' : 'bg-slate-400'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{isSkillInjectionActive ? 'Aktif' : 'Nonaktif'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={onClearInjectedSkills}
                        className="cursor-pointer rounded-full border border-black/10 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#475569] transition-colors hover:border-rose-200 hover:text-rose-700"
                      >
                        Bersihkan
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={onManageSkills}
                    className="cursor-pointer whitespace-nowrap text-[11px] font-semibold text-[#0284C7] hover:underline"
                  >
                    Atur di Komposer ↑
                  </button>
                </div>
              </div>
            </MotionCard>

            {playgroundMode === 'single' ? (
              <>
                {/* Visual Master Prompt Picker */}
                <Reveal
                  delay={0.08}
                  className="rounded-[28px] border border-black/6 bg-white p-5 shadow-[0_14px_36px_-18px_rgba(15,23,42,0.1)] sm:p-6"
                >
                  {/* Search + Actions */}
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="relative flex-1 lg:max-w-md">
                      <Search
                        className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                        aria-hidden="true"
                      />
                      <label htmlFor="playground-prompt-search" className="sr-only">
                        Cari template Master Prompt
                      </label>
                      <input
                        id="playground-prompt-search"
                        type="search"
                        value={pickerSearch}
                        onChange={(e) => setPickerSearch(e.target.value)}
                        placeholder="Cari 16+ Master Prompt (mis. PRD, DB, debugger, GTM, data)..."
                        className="w-full rounded-full border border-black/10 bg-[#F6F7F9] py-2.5 pr-4 pl-10 text-xs font-medium text-[#111315] placeholder:text-[#94A3B8] transition-all focus:border-[#111315] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D4FF33]"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={onOpenGitHubImport}
                        className="cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-black/10 bg-white px-3.5 py-2 text-xs font-semibold text-[#111315] transition-colors hover:border-black/20 hover:bg-[#F6F7F9]"
                      >
                        <GitBranch className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                        <span>Import dari GitHub</span>
                      </button>

                      <button
                        type="button"
                        onClick={onOpenCustomModal}
                        className="cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#D4FF33] px-4 py-2 text-xs font-bold text-[#111315] transition-colors hover:bg-[#C2EE22]"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Buat Prompt Baru</span>
                      </button>
                    </div>
                  </div>

                  {/* Category Filter Pills + Subtle Reset Local Catalog */}
                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
                    <div
                      role="group"
                      aria-label="Filter kategori template playground"
                      className="flex flex-wrap items-center gap-1"
                    >
                      {FILTER_CATEGORIES.map((category) => {
                        const isSelected = pickerCategory === category;
                        return (
                          <button
                            key={category}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => setPickerCategory(category)}
                            className={`cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                              isSelected
                                ? 'bg-[#111315] text-white'
                                : 'bg-[#F6F7F9] text-[#475569] hover:bg-slate-200/70 hover:text-[#111315]'
                            }`}
                          >
                            {category === 'Favorit'
                              ? `Favorit (${favoriteIds.length})`
                              : category}
                          </button>
                        );
                      })}
                    </div>

                    {hasCustomPrompts && (
                      <button
                        type="button"
                        onClick={onResetLocalPrompts}
                        className="cursor-pointer inline-flex items-center gap-1 text-[11px] font-semibold text-[#64748B] transition-colors hover:text-rose-700"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        <span>Reset Katalog Lokal</span>
                      </button>
                    )}
                  </div>

                  {displayedPrompts.length === 0 ? (
                    <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed border-black/12 bg-[#F6F7F9] px-4 py-8 text-center">
                      <p className="text-sm font-bold text-[#111315]">
                        Belum ada Master Prompt yang cocok dengan filter ini
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setPickerCategory('Semua');
                          setPickerSearch('');
                        }}
                        className="cursor-pointer mt-3 rounded-full bg-[#111315] px-4 py-2 text-xs font-semibold text-white hover:bg-[#23272C]"
                      >
                        Tampilkan Semua Template
                      </button>
                    </div>
                  ) : (
                    <>
                      <div
                        role="listbox"
                        aria-label="Daftar katalog Master Prompt standar GitHub"
                        className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3"
                      >
                        {displayedPrompts.map((prompt, idx) => {
                          const isActive = prompt.id === activePrompt.id;
                          const isFav = favoriteIds.includes(prompt.id);

                          return (
                            <motion.div
                              key={prompt.id}
                              initial={{ opacity: 0, y: 20, scale: 0.97 }}
                              whileInView={{ opacity: 1, y: 0, scale: 1 }}
                              viewport={{ once: true, amount: 0.1 }}
                              transition={{
                                duration: 0.44,
                                delay: Math.min((idx % 6) * 0.045, 0.24),
                                ease: EASE_EDITORIAL,
                              }}
                              whileHover={{ y: -5, scale: 1.014, transition: SPRING_CARD }}
                              whileTap={{ scale: 0.99 }}
                              className={`group relative flex items-start justify-between gap-2 rounded-2xl border p-3.5 transition-colors duration-150 ${
                                isActive
                                  ? 'border-[#111315] bg-[#FAFFEB] shadow-[0_12px_26px_-14px_rgba(17,19,21,0.22)] ring-2 ring-[#D4FF33]'
                                  : 'border-black/6 bg-[#F6F7F9]/85 hover:border-black/15 hover:bg-white hover:shadow-[0_16px_30px_-16px_rgba(15,23,42,0.16)]'
                              }`}
                            >
                              <button
                                type="button"
                                role="option"
                                aria-selected={isActive}
                                onClick={() => handleSelectPrompt(prompt)}
                                className="min-w-0 flex-1 cursor-pointer rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111315]"
                              >
                                <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                                  <span className="font-bold text-[#0284C7]">
                                    {prompt.category}
                                  </span>
                                  <span className="rounded-md border border-black/8 bg-white px-1.5 py-0.5 font-mono font-semibold text-[#334155]">
                                    {prompt.sourcePattern}
                                  </span>
                                </div>
                                <p className="mt-1.5 truncate text-sm font-bold text-[#111315]">
                                  {prompt.title}
                                </p>
                                <p className="mt-0.5 line-clamp-2 text-xs text-[#64748B]">
                                  {prompt.description}
                                </p>
                              </button>

                              <button
                                type="button"
                                aria-label={
                                  isFav
                                    ? `Hapus ${prompt.title} dari favorit`
                                    : `Tandai ${prompt.title} sebagai favorit`
                                }
                                aria-pressed={isFav}
                                onClick={() => handleToggleFavorite(prompt.id)}
                                className={`cursor-pointer flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
                                  isFav
                                    ? 'bg-[#D4FF33] text-[#111315]'
                                    : 'text-[#94A3B8] hover:bg-black/5 hover:text-[#111315]'
                                }`}
                              >
                                <Star
                                  className="h-3.5 w-3.5"
                                  fill={isFav ? 'currentColor' : 'none'}
                                  aria-hidden="true"
                                />
                              </button>
                            </motion.div>
                          );
                        })}
                      </div>

                      {/* Compact Catalog Pagination Toggle */}
                      {!isCatalogFiltered && visiblePrompts.length > DEFAULT_VISIBLE_PROMPTS && (
                        <div className="mt-4 flex justify-center">
                          <button
                            type="button"
                            onClick={() => setShowAllPrompts((prev) => !prev)}
                            className="cursor-pointer inline-flex items-center gap-2 rounded-full border border-black/10 bg-[#F6F7F9] px-5 py-2 text-xs font-bold text-[#111315] transition-colors hover:bg-[#111315] hover:text-white"
                          >
                            <span>
                              {showAllPrompts
                                ? 'Tampilkan Ringkas'
                                : `Lihat Semua (${visiblePrompts.length})`}
                            </span>
                            <ChevronDown
                              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                                showAllPrompts ? 'rotate-180' : ''
                              }`}
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </Reveal>

                {/* Single Prompt 2-Card Interactive Workspace */}
                <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
                  {/* Left Card: Variables + Quick Output Modifiers */}
                  <MotionCard
                    delay={0.06}
                    hoverY={-4}
                    hoverScale={1.005}
                    className="flex min-w-0 flex-col rounded-[28px] border border-black/6 bg-white p-5 shadow-[0_16px_42px_-20px_rgba(15,23,42,0.12)] transition-shadow duration-300 hover:shadow-[0_24px_52px_-22px_rgba(15,23,42,0.16)] sm:p-7 lg:col-span-5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                          <span className="font-semibold text-[#0284C7]">
                            {activePrompt.category}
                          </span>
                          <span className="rounded-md bg-[#F6F7F9] px-2 py-0.5 font-mono font-semibold text-[#334155]">
                            {activePrompt.sourcePattern}
                          </span>
                        </div>
                        <h3 className="mt-1 text-base font-bold text-[#111315]">
                          {activePrompt.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={handleResetDefaults}
                        aria-label="Reset variabel dan preferensi output ke nilai awal"
                        className="cursor-pointer inline-flex shrink-0 items-center gap-1.5 rounded-full border border-black/8 bg-[#F6F7F9] px-3 py-1.5 text-xs font-semibold text-[#334155] transition-colors hover:bg-slate-200/70"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Reset</span>
                      </button>
                    </div>

                    {/* Dynamic Variable Inputs */}
                    <div className="mt-5 space-y-4">
                      {activePrompt.variables.length === 0 ? (
                        <p className="rounded-2xl bg-[#F6F7F9] p-4 text-xs text-[#64748B]">
                          Template ini tidak memiliki variabel khusus. Anda dapat langsung memilih
                          format kompilasi atau menambahkan preferensi output di bawah.
                        </p>
                      ) : (
                        activePrompt.variables.map((variable) => {
                          const inputId = `playground-var-${activePrompt.id}-${variable.key}`;
                          const currentVal = currentValues[variable.key] ?? '';

                          return (
                            <div key={variable.key}>
                              <div className="flex items-center justify-between gap-2">
                                <label
                                  htmlFor={inputId}
                                  className="text-xs font-semibold text-[#111315]"
                                >
                                  {variable.label}
                                </label>
                                <span className="font-mono text-[11px] text-[#64748B]">
                                  {`{{${variable.key}}}`}
                                </span>
                              </div>

                              <input
                                id={inputId}
                                type="text"
                                value={currentVal}
                                onChange={(e) =>
                                  handleVariableChange(variable.key, e.target.value)
                                }
                                placeholder={variable.placeholder}
                                className="mt-1.5 w-full rounded-2xl border border-black/10 bg-[#F6F7F9] px-4 py-2.5 text-sm font-medium text-[#111315] placeholder:text-[#94A3B8] transition-all duration-150 focus:border-[#111315] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D4FF33]"
                              />

                              {variable.suggestions && variable.suggestions.length > 0 && (
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                  {variable.suggestions.map((suggestion) => {
                                    const isPicked = currentVal === suggestion;
                                    return (
                                      <button
                                        key={suggestion}
                                        type="button"
                                        onClick={() =>
                                          handleVariableChange(variable.key, suggestion)
                                        }
                                        className={`cursor-pointer max-w-full truncate rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
                                          isPicked
                                            ? 'bg-[#D4FF33]/75 text-[#111315]'
                                            : 'bg-[#F6F7F9] text-[#64748B] hover:bg-slate-200/70 hover:text-[#111315]'
                                        }`}
                                      >
                                        {suggestion}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* Quick Output Modifiers */}
                    <div className="mt-6 border-t border-black/6 pt-5">
                      <p className="text-xs font-bold text-[#111315]">Pengatur Output Cepat</p>

                      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <p className="text-[11px] font-medium text-[#64748B]">Bahasa Hasil</p>
                          <div
                            role="group"
                            aria-label="Bahasa hasil output"
                            className="mt-1.5 flex rounded-xl bg-[#F6F7F9] p-1"
                          >
                            {(
                              [
                                { id: 'id', label: 'Indonesia' },
                                { id: 'en', label: 'Inggris' },
                              ] as const
                            ).map((lang) => (
                              <button
                                key={lang.id}
                                type="button"
                                aria-pressed={modifiers.language === lang.id}
                                onClick={() =>
                                  setModifiers((prev) => ({ ...prev, language: lang.id }))
                                }
                                className={`flex-1 cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                                  modifiers.language === lang.id
                                    ? 'bg-[#111315] text-white'
                                    : 'text-[#475569] hover:text-[#111315]'
                                }`}
                              >
                                {lang.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <p className="text-[11px] font-medium text-[#64748B]">Kedalaman</p>
                          <div
                            role="group"
                            aria-label="Kedalaman analisis output"
                            className="mt-1.5 flex rounded-xl bg-[#F6F7F9] p-1"
                          >
                            {(
                              [
                                { id: 'ringkas', label: 'Ringkas' },
                                { id: 'seimbang', label: 'Normal' },
                                { id: 'mendalam', label: 'Detail' },
                              ] as const
                            ).map((depth) => (
                              <button
                                key={depth.id}
                                type="button"
                                aria-pressed={modifiers.depth === depth.id}
                                onClick={() =>
                                  setModifiers((prev) => ({ ...prev, depth: depth.id }))
                                }
                                className={`flex-1 cursor-pointer rounded-lg py-1.5 text-[11px] font-semibold transition-colors ${
                                  modifiers.depth === depth.id
                                    ? 'bg-[#111315] text-white'
                                    : 'text-[#475569] hover:text-[#111315]'
                                }`}
                              >
                                {depth.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          aria-pressed={modifiers.includeChecklist}
                          onClick={() =>
                            setModifiers((prev) => ({
                              ...prev,
                              includeChecklist: !prev.includeChecklist,
                            }))
                          }
                          className={`cursor-pointer inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                            modifiers.includeChecklist
                              ? 'border-[#111315] bg-[#D4FF33]/65 text-[#111315]'
                              : 'border-black/8 bg-[#F6F7F9] text-[#475569] hover:text-[#111315]'
                          }`}
                        >
                          <Check
                            className={`h-3.5 w-3.5 ${
                              modifiers.includeChecklist ? 'opacity-100' : 'opacity-30'
                            }`}
                            aria-hidden="true"
                          />
                          <span>Checklist Aksi</span>
                        </button>

                        <button
                          type="button"
                          aria-pressed={modifiers.includeTable}
                          onClick={() =>
                            setModifiers((prev) => ({
                              ...prev,
                              includeTable: !prev.includeTable,
                            }))
                          }
                          className={`cursor-pointer inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                            modifiers.includeTable
                              ? 'border-[#111315] bg-[#D4FF33]/65 text-[#111315]'
                              : 'border-black/8 bg-[#F6F7F9] text-[#475569] hover:text-[#111315]'
                          }`}
                        >
                          <Check
                            className={`h-3.5 w-3.5 ${
                              modifiers.includeTable ? 'opacity-100' : 'opacity-30'
                            }`}
                            aria-hidden="true"
                          />
                          <span>Tabel Ringkas</span>
                        </button>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-black/5 pt-4">
                      <button
                        type="button"
                        onClick={onOpenLibrary}
                        className="cursor-pointer inline-flex items-center gap-2 text-xs font-semibold text-[#111315] transition-colors hover:text-[#0284C7]"
                      >
                        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Buka Pustaka Lengkap ({prompts.length})</span>
                      </button>
                    </div>
                  </MotionCard>

                  {/* Right Card: Real-Time Compiled Prompt Output */}
                  <MotionCard
                    delay={0.12}
                    hoverY={-4}
                    hoverScale={1.005}
                    className="flex min-w-0 flex-col rounded-[28px] border border-black/6 bg-white p-5 shadow-[0_16px_42px_-20px_rgba(15,23,42,0.12)] transition-shadow duration-300 hover:shadow-[0_24px_52px_-22px_rgba(15,23,42,0.16)] sm:p-7 lg:col-span-7"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold text-[#111315]">
                            Hasil Kompilasi Langsung
                          </h3>
                          <span className="rounded-full bg-[#F0F9FF] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#0284C7]">
                            {activeFormat.engineBadge}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#64748B]">
                          Berubah otomatis saat Anda mengganti format, variabel, atau menyuntikkan
                          modul skill.
                        </p>
                      </div>

                      <div className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] px-3 py-1 font-mono text-[11px] font-bold text-[#D4FF33] tabular-nums">
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        <span>~{singleMetrics.tokens} token</span>
                      </div>
                    </div>

                    {/* Compiled Code Surface */}
                    <pre
                      data-testid="compiled-prompt-preview"
                      data-lenis-prevent
                      className="mt-4 max-h-[460px] flex-1 overflow-x-auto overflow-y-auto rounded-2xl border border-black/10 bg-[#111315] p-4 font-mono text-[12px] leading-[1.7] text-slate-100 whitespace-pre-wrap break-words sm:p-5"
                    >
                      {renderSyntaxHighlightedPrompt(compiledSinglePrompt, selectedFormatId)}
                    </pre>

                    {/* Bottom Bar: Live Token Estimator + History + Unduh .md + Salin Prompt */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-black/5 pt-4">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] tabular-nums">
                        <span>
                          <strong className="text-[#111315]">~{singleMetrics.tokens}</strong> token
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          <strong className="text-[#111315]">{singleMetrics.words}</strong> kata
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          <strong className="text-[#111315]">{singleMetrics.chars}</strong> karakter
                        </span>
                        <button
                          type="button"
                          aria-expanded={showHistory}
                          onClick={() => setShowHistory((prev) => !prev)}
                          className={`cursor-pointer inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                            showHistory
                              ? 'bg-[#111315] text-white'
                              : 'bg-[#F6F7F9] text-[#334155] hover:bg-slate-200/70'
                          }`}
                        >
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          <span>Riwayat ({history.length})</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={handleDownloadSingle}
                          aria-label={`Unduh prompt dalam format ${activeFormat.fileExtension}`}
                          className="cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-black/10 bg-[#F6F7F9] px-4 py-2.5 text-xs font-bold text-[#111315] transition-colors hover:bg-slate-200/70"
                        >
                          {downloadedSingle ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                              <span>Terunduh</span>
                            </>
                          ) : (
                            <>
                              <Download className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Unduh {activeFormat.fileExtension}</span>
                            </>
                          )}
                        </button>

                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={handleCopySingle}
                          className={`cursor-pointer inline-flex items-center gap-2 whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111315] ${
                            copiedSingle
                              ? 'bg-[#111315] text-[#D4FF33]'
                              : 'bg-[#D4FF33] text-[#111315] hover:bg-[#C2EE22]'
                          }`}
                        >
                          {copiedSingle ? (
                            <>
                              <Check className="h-4 w-4" aria-hidden="true" />
                              <span>Tersalin!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-4 w-4" aria-hidden="true" />
                              <span>Salin Prompt</span>
                            </>
                          )}
                        </motion.button>
                      </div>
                    </div>

                    {/* Collapsible Copy History Panel */}
                    <AnimatePresence>
                      {showHistory && (
                        <motion.div
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
                          className="mt-4 rounded-2xl border border-black/6 bg-[#F6F7F9] p-4"
                        >
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-bold text-[#111315]">
                              Riwayat Kompilasi Terbaru
                            </p>
                            {history.length > 0 && (
                              <button
                                type="button"
                                onClick={() => setHistory([])}
                                className="cursor-pointer inline-flex items-center gap-1 text-[11px] font-semibold text-[#64748B] hover:text-red-600"
                              >
                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                                <span>Bersihkan</span>
                              </button>
                            )}
                          </div>

                          {history.length === 0 ? (
                            <p className="mt-2 text-xs text-[#64748B]">
                              Belum ada riwayat. Klik <strong>Salin Prompt</strong> atau{' '}
                              <strong>Unduh .md</strong> untuk menyimpan hasil terakhir di sini.
                            </p>
                          ) : (
                            <div className="mt-3 space-y-2">
                              {history.map((item) => (
                                <div
                                  key={item.id}
                                  className="flex items-center justify-between gap-3 rounded-xl border border-black/5 bg-white px-3.5 py-2.5"
                                >
                                  <div className="min-w-0">
                                    <p className="truncate text-xs font-bold text-[#111315]">
                                      {item.promptTitle}
                                    </p>
                                    <p className="truncate text-[11px] text-[#64748B]">
                                      {item.formatLabel} · {item.timestamp}
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleCopyHistoryItem(item)}
                                    className="cursor-pointer shrink-0 rounded-full bg-[#F6F7F9] px-3 py-1 text-[11px] font-semibold text-[#111315] hover:bg-[#D4FF33]"
                                  >
                                    {historyCopiedId === item.id ? 'Tersalin!' : 'Salin Ulang'}
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </MotionCard>
                </div>
              </>
            ) : (
              /* MODE WORKFLOW BERANTAI — 2 SWITCHABLE MULTI-STEP PIPELINES */
              <div className="space-y-6">
                {/* Pipeline Selector Cards */}
                <div
                  role="group"
                  aria-label="Pilih Pipeline Workflow Berantai"
                  className="grid grid-cols-1 gap-3 md:grid-cols-2"
                >
                  {WORKFLOW_PIPELINES.map((pipeline, idx) => {
                    const isSelected = pipeline.id === activePipeline.id;
                    return (
                      <motion.button
                        key={pipeline.id}
                        type="button"
                        aria-pressed={isSelected}
                        initial={{ opacity: 0, y: 22, scale: 0.97 }}
                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                        viewport={{ once: true, amount: 0.12 }}
                        transition={{
                          duration: 0.46,
                          delay: idx * 0.08,
                          ease: EASE_EDITORIAL,
                        }}
                        whileHover={{ y: -5, scale: 1.012, transition: SPRING_CARD }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => {
                          setSelectedPipelineId(pipeline.id);
                          setActiveChainStage(1);
                        }}
                        className={`cursor-pointer rounded-[24px] border p-5 text-left transition-colors ${
                          isSelected
                            ? 'border-[#111315] bg-[#FAFFEB] shadow-[0_14px_30px_-16px_rgba(17,19,21,0.2)] ring-2 ring-[#D4FF33]'
                            : 'border-black/6 bg-white hover:border-black/15 hover:shadow-[0_16px_32px_-18px_rgba(15,23,42,0.14)]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-full bg-[#111315] px-2.5 py-0.5 font-mono text-[10.5px] font-bold text-[#D4FF33]">
                            {pipeline.badge}
                          </span>
                          {isSelected && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#111315]">
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              Aktif
                            </span>
                          )}
                        </div>
                        <h3 className="mt-2.5 text-base font-bold text-[#111315]">
                          {pipeline.name}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                          {pipeline.description}
                        </p>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Shared Pipeline Context Variables Card */}
                <MotionCard
                  delay={0.06}
                  hoverY={-3}
                  hoverScale={1.004}
                  className="rounded-[28px] border border-black/6 bg-white p-5 shadow-[0_14px_36px_-18px_rgba(15,23,42,0.1)] sm:p-7"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold text-[#0284C7]">
                        {activePipeline.name} · 3 Tahap Berantai
                      </p>
                      <h3 className="mt-0.5 text-lg font-bold tracking-tight text-[#111315]">
                        Isi Variabel Sekali, Konteks Mengalir Otomatis ke Seluruh Tahap
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setWorkflowValuesByPipeline((prev) => ({
                            ...prev,
                            [activePipeline.id]: getInitialPipelineValues(activePipeline),
                          }));
                          onNotify(`Variabel ${activePipeline.name} dikembalikan ke contoh awal`);
                        }}
                        className="cursor-pointer inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-[#F6F7F9] px-3.5 py-2 text-xs font-semibold text-[#334155] hover:bg-slate-200/70"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Reset</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleDownloadFullChain}
                        className="cursor-pointer inline-flex items-center gap-1.5 rounded-full bg-[#111315] px-4 py-2 text-xs font-bold text-[#D4FF33] transition-colors hover:bg-[#23272C]"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Unduh Semua 3 Tahap (.md)</span>
                      </button>
                    </div>
                  </div>

                  {/* 4 Shared Context Inputs */}
                  <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                    {activePipeline.sharedVariables.map((variable) => {
                      const val = currentWorkflowValues[variable.key] ?? '';
                      const inputId = `chain-${activePipeline.id}-var-${variable.key}`;
                      return (
                        <div key={variable.key}>
                          <div className="flex items-center justify-between gap-2">
                            <label
                              htmlFor={inputId}
                              className="text-xs font-semibold text-[#111315]"
                            >
                              {variable.label}
                            </label>
                            <span className="font-mono text-[11px] text-[#64748B]">
                              {`{{${variable.key}}}`}
                            </span>
                          </div>
                          <input
                            id={inputId}
                            type="text"
                            value={val}
                            onChange={(e) =>
                              handleWorkflowValueChange(variable.key, e.target.value)
                            }
                            placeholder={variable.placeholder}
                            className="mt-1.5 w-full rounded-2xl border border-black/10 bg-[#F6F7F9] px-4 py-2.5 text-sm font-medium text-[#111315] placeholder:text-[#94A3B8] focus:border-[#111315] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D4FF33]"
                          />
                        </div>
                      );
                    })}
                  </div>

                  {/* Visual 3-Stage Stepper Flow */}
                  <div className="mt-6 grid grid-cols-1 gap-2.5 border-t border-black/6 pt-5 md:grid-cols-3">
                    {activePipeline.stages.map((stage, idx) => {
                      const isFocused = activeChainStage === stage.stageNumber;
                      return (
                        <button
                          key={stage.id}
                          type="button"
                          onClick={() => setActiveChainStage(stage.stageNumber)}
                          className={`group cursor-pointer flex items-center justify-between gap-2 rounded-2xl border p-3.5 text-left transition-all ${
                            isFocused
                              ? 'border-[#111315] bg-[#FAFFEB] ring-2 ring-[#D4FF33]'
                              : 'border-black/6 bg-[#F6F7F9] hover:border-black/15 hover:bg-white'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold ${
                                isFocused
                                  ? 'bg-[#111315] text-[#D4FF33]'
                                  : 'border border-black/8 bg-white text-[#111315]'
                              }`}
                            >
                              0{stage.stageNumber}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-[#111315]">
                                {stage.shortTitle}
                              </p>
                              <p className="truncate text-[11px] text-[#64748B]">{stage.badge}</p>
                            </div>
                          </div>
                          {idx < activePipeline.stages.length - 1 && (
                            <ArrowRight
                              className="hidden h-4 w-4 shrink-0 text-[#94A3B8] md:block"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </MotionCard>

                {/* 3 Interactive Stage Cards with Live Carry-Forward & Independent Copy Buttons */}
                <div className="space-y-5">
                  {compiledWorkflowStages.map(({ stage, compiled, metrics }, idx) => {
                    const isCopied = copiedStageId === stage.id;
                    const isFocused = activeChainStage === stage.stageNumber;

                    return (
                      <motion.article
                        key={stage.id}
                        initial={{ opacity: 0, y: 26, scale: 0.975 }}
                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                        viewport={{ once: true, amount: 0.1 }}
                        transition={{
                          duration: 0.5,
                          delay: idx * 0.08,
                          ease: EASE_EDITORIAL,
                        }}
                        whileHover={{ y: -4, scale: 1.005, transition: SPRING_CARD }}
                        onClick={() => setActiveChainStage(stage.stageNumber)}
                        className={`rounded-[28px] border bg-white p-5 transition-colors sm:p-7 ${
                          isFocused
                            ? 'border-[#111315] shadow-[0_18px_44px_-22px_rgba(17,19,21,0.22)] ring-2 ring-[#D4FF33]/80'
                            : 'border-black/6 shadow-[0_12px_30px_-20px_rgba(15,23,42,0.1)] hover:shadow-[0_20px_42px_-22px_rgba(15,23,42,0.16)]'
                        }`}
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-full bg-[#111315] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#D4FF33]">
                                Tahap 0{stage.stageNumber}
                              </span>
                              <span className="rounded-full bg-[#F0F9FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#0284C7]">
                                {stage.badge}
                              </span>
                              {stage.inputCarryForwardKey && (
                                <span className="rounded-full bg-[#D4FF33]/55 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#111315]">
                                  ← Carry-forward: {`{{${stage.inputCarryForwardKey}}}`}
                                </span>
                              )}
                            </div>
                            <h4 className="mt-2 text-lg font-bold tracking-tight text-[#111315]">
                              {stage.title}
                            </h4>
                            <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                              {stage.summary}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <span className="rounded-full bg-[#F6F7F9] px-3 py-1.5 font-mono text-[11px] font-semibold text-[#475569] tabular-nums">
                              ~{metrics.tokens} token
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                void handleCopyStage(stage.id, stage.title, compiled);
                              }}
                              className={`cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold transition-colors ${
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
                                  <span>Salin Tahap {stage.stageNumber}</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Compiled Stage Prompt Preview */}
                        <pre
                          data-lenis-prevent
                          className="mt-4 max-h-[260px] overflow-x-auto overflow-y-auto rounded-2xl border border-black/10 bg-[#111315] p-4 font-mono text-[11.5px] leading-relaxed text-slate-100 whitespace-pre-wrap break-words"
                        >
                          {renderSyntaxHighlightedPrompt(compiled, selectedFormatId)}
                        </pre>

                        {/* Editable Carry-Forward Bridge Box for Stage 1 & Stage 2 */}
                        {stage.outputVariableKey && stage.outputVariableLabel && (
                          <div
                            className="mt-4 rounded-2xl border border-[#0284C7]/20 bg-[#F0F9FF]/75 p-4"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <label
                                htmlFor={`carry-${activePipeline.id}-${stage.outputVariableKey}`}
                                className="text-xs font-bold text-[#0369A1]"
                              >
                                {stage.outputVariableLabel}
                              </label>
                              <span className="font-mono text-[11px] font-semibold text-[#0284C7]">
                                {`{{${stage.outputVariableKey}}}`}
                              </span>
                            </div>
                            <textarea
                              id={`carry-${activePipeline.id}-${stage.outputVariableKey}`}
                              rows={2}
                              value={currentWorkflowValues[stage.outputVariableKey] ?? ''}
                              onChange={(e) =>
                                handleWorkflowValueChange(stage.outputVariableKey!, e.target.value)
                              }
                              className="mt-2 w-full rounded-xl border border-[#0284C7]/20 bg-white p-3 text-xs leading-relaxed text-[#111315] focus:border-[#111315] focus:outline-none focus:ring-2 focus:ring-[#D4FF33]"
                            />
                          </div>
                        )}
                      </motion.article>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
