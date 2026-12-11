import React, { useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'motion/react';
import { ArrowUpRight, FolderGit2, RefreshCw, SlidersHorizontal } from 'lucide-react';
import { CORE_FEATURES } from '../data/prompts';
import { EASE_EDITORIAL, SPRING_CARD } from './MotionPrimitives';
import { SplitWordsHeading } from './SplitWordsHeading';

interface CoreFeaturesSectionProps {
  onExploreMore: () => void;
}

const FEATURE_ICONS = [SlidersHorizontal, RefreshCw, FolderGit2];

interface ChartMotionConfig {
  altPath: string;
  endY: number;
  altEndY: number;
  midNodes: Array<{ x: number; y: number }>;
}

const CHART_MOTION_BY_ID: Record<string, ChartMotionConfig> = {
  'variable-engine': {
    altPath: 'M 4 44 C 24 38, 34 36, 52 30 C 70 28, 82 23, 102 18 C 118 20, 128 13, 148 8',
    endY: 10,
    altEndY: 8,
    midNodes: [
      { x: 52, y: 34 },
      { x: 102, y: 22 },
    ],
  },
  'multi-model-sync': {
    altPath: 'M 4 45 C 28 43, 42 32, 60 25 C 82 22, 100 17, 122 15 C 134 11, 142 9, 148 7',
    endY: 5,
    altEndY: 7,
    midNodes: [
      { x: 60, y: 28 },
      { x: 122, y: 12 },
    ],
  },
  'team-vault': {
    altPath: 'M 4 42 C 22 40, 36 34, 58 22 C 78 26, 96 18, 118 12 C 130 14, 138 12, 148 9',
    endY: 7,
    altEndY: 9,
    midNodes: [
      { x: 58, y: 26 },
      { x: 118, y: 16 },
    ],
  },
};

export const CoreFeaturesSection: React.FC<CoreFeaturesSectionProps> = ({ onExploreMore }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [spotlightRow, setSpotlightRow] = useState(0);
  const [rowHovered, setRowHovered] = useState(false);
  const activeFeature = CORE_FEATURES[activeIndex];
  const chartMotion =
    CHART_MOTION_BY_ID[activeFeature.id] ?? CHART_MOTION_BY_ID['variable-engine'];

  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.2 });

  // Gently cycle spotlight highlight across the 3 stacked model cards when visible
  React.useEffect(() => {
    if (!isInView || rowHovered) return;
    const timer = window.setInterval(() => {
      setSpotlightRow((prev) => (prev + 1) % activeFeature.rows.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [isInView, rowHovered, activeFeature.id, activeFeature.rows.length]);

  const baseAreaPath = `${activeFeature.chartPoints} L 148 54 L 4 54 Z`;
  const altAreaPath = `${chartMotion.altPath} L 148 54 L 4 54 Z`;

  return (
    <section
      id="fitur"
      aria-labelledby="features-heading"
      className="mx-auto max-w-[1180px] px-4 py-16 sm:px-6 lg:py-24"
    >
      <div
        ref={containerRef}
        className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14"
      >
        {/* Left Column: Headline & One-by-One Staggered Interactive Feature List */}
        <div className="lg:col-span-6">
          <div>
            <p className="text-xs font-medium text-[#64748B]">Fitur Utama</p>
            <SplitWordsHeading
              as="h2"
              id="features-heading"
              className="mt-3 text-balance text-[34px] leading-[1.12] font-bold tracking-[-0.03em] text-[#111315] sm:text-[44px]"
              segments={[
                { text: 'Dirancang untuk Kreator' },
                {
                  text: 'dan',
                  className: 'font-editorial text-[40px] font-normal sm:text-[52px]',
                },
                { text: 'Tim' },
              ]}
            />
          </div>

          <div className="mt-8 divide-y divide-black/6 border-t border-b border-black/6">
            {CORE_FEATURES.map((feature, index) => {
              const Icon = FEATURE_ICONS[index];
              const isActive = index === activeIndex;

              return (
                <motion.button
                  key={feature.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    setActiveIndex(index);
                    setSpotlightRow(0);
                  }}
                  initial={{ opacity: 0, x: -20 }}
                  animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
                  transition={{
                    duration: 0.48,
                    delay: 0.12 + index * 0.13,
                    ease: EASE_EDITORIAL,
                  }}
                  className={`group relative flex w-full cursor-pointer items-start gap-4 py-5 pl-3 text-left transition-opacity duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111315] ${
                    isActive ? 'opacity-100' : 'opacity-65 hover:opacity-95'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="core-feature-active-bar"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute top-4 bottom-4 left-0 w-1 rounded-full bg-[#D4FF33]"
                      aria-hidden="true"
                    />
                  )}
                  <motion.span
                    animate={isActive ? { scale: 1 } : { scale: 0.96 }}
                    transition={{ duration: 0.2 }}
                    className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl transition-colors duration-200 ${
                      isActive
                        ? 'bg-[#D4FF33] text-[#111315] shadow-[0_6px_16px_-6px_rgba(212,255,51,0.9)]'
                        : 'bg-[#F6F7F9] text-[#475569] group-hover:bg-slate-200/70'
                    }`}
                    aria-hidden="true"
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </motion.span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[17px] font-bold tracking-tight text-[#111315]">
                        {feature.title}
                      </span>
                      <span className="text-xs font-medium text-[#64748B] tabular-nums">
                        0{index + 1}
                      </span>
                    </div>
                    <p
                      className={`mt-1.5 text-sm leading-relaxed text-[#64748B] transition-all duration-200 ${
                        isActive ? 'block' : 'line-clamp-2'
                      }`}
                    >
                      {feature.description}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
            transition={{ duration: 0.45, delay: 0.52, ease: EASE_EDITORIAL }}
            className="mt-8"
          >
            <button
              type="button"
              onClick={onExploreMore}
              className="group cursor-pointer inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#111315] px-6 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#23272C] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111315]"
            >
              <span>Pelajari Lebih Lanjut</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </motion.div>
        </div>

        {/* Right Column: Soft Sky-Blue Framed Showcase + Animated Living Chart Overlay */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.55, delay: 0.12, ease: EASE_EDITORIAL }}
          className="lg:col-span-6"
        >
          <div className="relative mx-auto max-w-[540px] pb-8 sm:pl-10 sm:pb-6">
            {/* Soft Sky-Blue Outer Frame with Subtle Drifting Ambient Sheen */}
            <div
              onMouseEnter={() => setRowHovered(true)}
              onMouseLeave={() => setRowHovered(false)}
              className="relative overflow-hidden rounded-[32px] border-[8px] border-[#BAE6FD]/85 bg-gradient-to-br from-[#E0F2FE] via-[#F0F9FF] to-[#BAE6FD]/70 p-4 shadow-[0_24px_56px_-24px_rgba(14,165,233,0.32)] sm:p-6"
            >
              {/* Soft Animated Light Sheen Across Sky Container */}
              <motion.div
                aria-hidden="true"
                animate={{ x: ['-120%', '220%'] }}
                transition={{
                  duration: 4.5,
                  repeat: Infinity,
                  repeatDelay: 3.5,
                  ease: 'easeInOut',
                }}
                className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/45 to-transparent"
              />

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeFeature.id}
                  initial="hidden"
                  animate={isInView ? 'visible' : 'hidden'}
                  exit="exit"
                  variants={{
                    hidden: {},
                    visible: {
                      transition: {
                        staggerChildren: 0.14,
                        delayChildren: 0.06,
                      },
                    },
                    exit: {
                      transition: {
                        staggerChildren: 0.05,
                        staggerDirection: -1,
                      },
                    },
                  }}
                  className="relative z-10 space-y-3.5"
                >
                  {activeFeature.rows.map((row, rowIdx) => {
                    const isSpotlight = rowIdx === spotlightRow;
                    return (
                      <motion.div
                        key={`${activeFeature.id}-${row.code}`}
                        onMouseEnter={() => setSpotlightRow(rowIdx)}
                        onClick={() => setSpotlightRow(rowIdx)}
                        variants={{
                          hidden: { opacity: 0, y: 22, scale: 0.96 },
                          visible: {
                            opacity: 1,
                            y: 0,
                            scale: 1,
                            transition: { duration: 0.44, ease: EASE_EDITORIAL },
                          },
                          exit: {
                            opacity: 0,
                            y: -12,
                            scale: 0.97,
                            transition: { duration: 0.18, ease: EASE_EDITORIAL },
                          },
                        }}
                        animate={
                          isInView
                            ? {
                                scale: isSpotlight ? 1.015 : 0.992,
                                y: isSpotlight ? -2 : 0,
                              }
                            : undefined
                        }
                        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                        className={`relative cursor-pointer overflow-hidden rounded-2xl border bg-white p-4 transition-shadow duration-200 ${
                          isSpotlight
                            ? 'border-[#111315]/15 shadow-[0_14px_30px_-14px_rgba(14,165,233,0.34)]'
                            : 'border-black/5 shadow-[0_6px_20px_-10px_rgba(15,23,42,0.1)]'
                        }`}
                      >
                        {/* Sliding Electric-Lime Left Spotlight Bar */}
                        {isSpotlight && (
                          <motion.span
                            layoutId="core-row-spotlight"
                            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                            className="absolute top-3 bottom-3 left-0 w-1 rounded-r-full bg-[#D4FF33]"
                            aria-hidden="true"
                          />
                        )}

                        <div className="flex items-center justify-between text-[11px] font-medium text-[#64748B]">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[#475569]">{row.code}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#0284C7] font-semibold">{row.badge}</span>
                          </div>
                          <span className="tabular-nums font-semibold text-[#111315]">
                            {row.metric}
                          </span>
                        </div>

                        <div className="mt-2.5 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <motion.span
                              animate={isSpotlight ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                              transition={{ duration: 0.45, ease: EASE_EDITORIAL }}
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white shadow-xs"
                              style={{ backgroundColor: row.accentColor }}
                              aria-hidden="true"
                            >
                              {row.name.slice(0, 2).toUpperCase()}
                            </motion.span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold text-[#111315]">{row.name}</p>
                              <p className="truncate text-xs text-[#64748B]">{row.detail}</p>
                            </div>
                          </div>
                        </div>

                        {/* Animated Bottom Progress Hairline When Spotlighted */}
                        {isSpotlight && (
                          <motion.span
                            key={`progress-${activeFeature.id}-${rowIdx}`}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ duration: 2.55, ease: 'linear' }}
                            style={{ transformOrigin: 'left' }}
                            className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2.5px] bg-gradient-to-r from-[#D4FF33] via-[#0EA5E9] to-[#D4FF33]"
                            aria-hidden="true"
                          />
                        )}
                      </motion.div>
                    );
                  })}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Electric Lime-Bordered Floating Metric Card with Animated Living Chart */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`metric-${activeFeature.id}`}
                initial={{ opacity: 0, scale: 0.92, y: 18 }}
                animate={
                  isInView
                    ? { opacity: 1, scale: 1, y: 0 }
                    : { opacity: 0, scale: 0.92, y: 18 }
                }
                exit={{ opacity: 0, scale: 0.94, y: -10 }}
                transition={{ duration: 0.45, delay: 0.34, ease: EASE_EDITORIAL }}
                whileHover={{ y: -5, scale: 1.02, transition: SPRING_CARD }}
                className="relative z-20 mt-4 sm:mt-0 sm:absolute sm:bottom-0 sm:left-0 w-full sm:w-[234px] rounded-[24px] border-[4px] border-[#D4FF33] bg-white p-4 shadow-[0_22px_48px_-14px_rgba(17,19,21,0.22)]"
              >
                <p className="text-[11px] font-medium text-[#64748B]">
                  {activeFeature.highlightLabel}
                </p>
                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
                  transition={{ duration: 0.35, delay: 0.42, ease: EASE_EDITORIAL }}
                  className="mt-1 text-[30px] leading-none font-bold tracking-tight text-[#111315] tabular-nums"
                >
                  {activeFeature.highlightMetric}
                </motion.p>

                {/* Live Animated SVG Line Chart */}
                <svg
                  viewBox="0 0 156 54"
                  fill="none"
                  className="mt-3 h-12 w-full overflow-visible"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id={`limeChartFill-${activeFeature.id}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#D4FF33" stopOpacity="0.52" />
                      <stop offset="100%" stopColor="#D4FF33" stopOpacity="0" />
                    </linearGradient>
                    <clipPath id={`chartRevealClip-${activeFeature.id}`}>
                      <motion.rect
                        x="0"
                        y="0"
                        height="58"
                        initial={{ width: 0 }}
                        animate={isInView ? { width: 156 } : { width: 0 }}
                        transition={{ duration: 1.0, delay: 0.42, ease: EASE_EDITORIAL }}
                      />
                    </clipPath>
                  </defs>

                  {/* Subtle horizontal chart guide lines */}
                  <line x1="4" y1="16" x2="150" y2="16" stroke="#E2E8F0" strokeDasharray="2 3" strokeWidth="1" />
                  <line x1="4" y1="34" x2="150" y2="34" stroke="#E2E8F0" strokeDasharray="2 3" strokeWidth="1" />

                  {/* Animated Area Fill (sweeps in, then gently breathes with curve) */}
                  <motion.path
                    clipPath={`url(#chartRevealClip-${activeFeature.id})`}
                    initial={{ d: baseAreaPath }}
                    animate={
                      isInView
                        ? { d: [baseAreaPath, altAreaPath, baseAreaPath] }
                        : { d: baseAreaPath }
                    }
                    transition={{
                      d: {
                        duration: 4.2,
                        delay: 1.35,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      },
                    }}
                    fill={`url(#limeChartFill-${activeFeature.id})`}
                  />

                  {/* Main Dark Trend Line (draws left-to-right, then gently waves) */}
                  <motion.path
                    initial={{ pathLength: 0, opacity: 0.3, d: activeFeature.chartPoints }}
                    animate={
                      isInView
                        ? {
                            pathLength: 1,
                            opacity: 1,
                            d: [
                              activeFeature.chartPoints,
                              chartMotion.altPath,
                              activeFeature.chartPoints,
                            ],
                          }
                        : { pathLength: 0, opacity: 0.3, d: activeFeature.chartPoints }
                    }
                    transition={{
                      pathLength: { duration: 1.0, delay: 0.42, ease: EASE_EDITORIAL },
                      opacity: { duration: 0.25, delay: 0.42 },
                      d: {
                        duration: 4.2,
                        delay: 1.35,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      },
                    }}
                    stroke="#111315"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Traveling Electric-Lime Signal Pulse Along Curve */}
                  <motion.path
                    initial={{ pathLength: 0.16, pathOffset: -0.2, opacity: 0, d: activeFeature.chartPoints }}
                    animate={
                      isInView
                        ? {
                            pathOffset: [-0.15, 1.05],
                            opacity: [0, 0.95, 0.95, 0],
                            d: [
                              activeFeature.chartPoints,
                              chartMotion.altPath,
                              activeFeature.chartPoints,
                            ],
                          }
                        : { opacity: 0 }
                    }
                    transition={{
                      pathOffset: {
                        duration: 2.2,
                        delay: 1.45,
                        repeat: Infinity,
                        repeatDelay: 0.7,
                        ease: 'easeInOut',
                      },
                      opacity: {
                        duration: 2.2,
                        delay: 1.45,
                        repeat: Infinity,
                        repeatDelay: 0.7,
                        ease: 'easeInOut',
                      },
                      d: {
                        duration: 4.2,
                        delay: 1.35,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      },
                    }}
                    stroke="#84CC16"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />

                  {/* Intermediate Data Nodes Appearing Sequentially */}
                  {chartMotion.midNodes.map((node, idx) => (
                    <motion.circle
                      key={`${activeFeature.id}-node-${idx}`}
                      cx={node.x}
                      cy={node.y}
                      r="2.5"
                      fill="#FFFFFF"
                      stroke="#111315"
                      strokeWidth="1.75"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={isInView ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
                      transition={{
                        duration: 0.28,
                        delay: 0.72 + idx * 0.22,
                        ease: EASE_EDITORIAL,
                      }}
                    />
                  ))}

                  {/* Pulsing Halo Around Live Endpoint */}
                  <motion.circle
                    cx="148"
                    initial={{ cy: chartMotion.endY, r: 4, opacity: 0 }}
                    animate={
                      isInView
                        ? {
                            cy: [chartMotion.endY, chartMotion.altEndY, chartMotion.endY],
                            r: [4, 10, 4],
                            opacity: [0.75, 0, 0.75],
                          }
                        : { opacity: 0 }
                    }
                    transition={{
                      cy: {
                        duration: 4.2,
                        delay: 1.35,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      },
                      r: {
                        duration: 2.0,
                        delay: 1.2,
                        repeat: Infinity,
                        ease: 'easeOut',
                      },
                      opacity: {
                        duration: 2.0,
                        delay: 1.2,
                        repeat: Infinity,
                        ease: 'easeOut',
                      },
                    }}
                    fill="#D4FF33"
                  />

                  {/* Solid Endpoint Dot Synced with Curve Wave */}
                  <motion.circle
                    cx="148"
                    r="4"
                    fill="#D4FF33"
                    stroke="#111315"
                    strokeWidth="2"
                    initial={{ cy: chartMotion.endY, scale: 0, opacity: 0 }}
                    animate={
                      isInView
                        ? {
                            cy: [chartMotion.endY, chartMotion.altEndY, chartMotion.endY],
                            scale: 1,
                            opacity: 1,
                          }
                        : { cy: chartMotion.endY, scale: 0, opacity: 0 }
                    }
                    transition={{
                      scale: { duration: 0.3, delay: 1.18, ease: EASE_EDITORIAL },
                      opacity: { duration: 0.25, delay: 1.18 },
                      cy: {
                        duration: 4.2,
                        delay: 1.35,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      },
                    }}
                  />
                </svg>

                <p className="mt-1.5 text-[11px] font-semibold text-[#111315]">
                  {activeFeature.highlightCaption}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
