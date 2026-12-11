export type PromptCategory =
  | 'Dev'
  | 'Desain'
  | 'Riset'
  | 'Penulisan'
  | 'Produk'
  | 'Data';

export type CompilerFormatId = 'markdown-gemini' | 'xml-claude' | 'gpt-api' | 'cursorrules';

export interface CompilerFormatConfig {
  id: CompilerFormatId;
  label: string;
  shortLabel: string;
  engineBadge: string;
  fileExtension: '.md' | '.cursorrules';
  syntaxNote: string;
}

export type SkillExportFormatId = 'skill-md' | 'cursorrules' | 'claude-md';

export interface SkillExportFormatConfig {
  id: SkillExportFormatId;
  label: string;
  filename: 'SKILL.md' | '.cursorrules' | 'CLAUDE.md';
  description: string;
}

export interface PromptVariable {
  key: string;
  label: string;
  placeholder: string;
  defaultValue: string;
  suggestions?: string[];
}

export interface MasterPrompt {
  id: string;
  title: string;
  shortTitle: string;
  category: PromptCategory;
  description: string;
  sourcePattern: string;
  featuredInPlayground: boolean;
  recommendedFormat: CompilerFormatId;
  usageCount: string;
  globs: string;
  variables: PromptVariable[];
  role: string;
  context: string;
  constraints: string[];
  steps: string[];
  antiPatterns: string[];
  outputFormat: string;
  /** Optional raw template fallback for user-authored or imported prompts */
  customTemplate?: string;
  isCustom?: boolean;
  isImported?: boolean;
  sourceUrl?: string;
}

export interface WorkflowStage {
  id: string;
  stageNumber: 1 | 2 | 3;
  title: string;
  shortTitle: string;
  badge: string;
  summary: string;
  inputCarryForwardKey?: string;
  outputVariableKey?: string;
  outputVariableLabel?: string;
  defaultCarryForward?: string;
  role: string;
  context: string;
  constraints: string[];
  steps: string[];
  antiPatterns: string[];
  outputFormat: string;
  globs: string;
}

export interface WorkflowPipeline {
  id: 'product-digital' | 'research-content';
  name: string;
  badge: string;
  description: string;
  sharedVariables: PromptVariable[];
  stages: WorkflowStage[];
}

export interface OutputModifiers {
  language: 'id' | 'en';
  depth: 'ringkas' | 'seimbang' | 'mendalam';
  includeChecklist: boolean;
  includeTable: boolean;
}

export interface PromptHistoryEntry {
  id: string;
  promptId: string;
  promptTitle: string;
  formatLabel: string;
  compiledText: string;
  timestamp: string;
}

export interface CoreFeatureItem {
  id: string;
  title: string;
  description: string;
  highlightMetric: string;
  highlightLabel: string;
  highlightCaption: string;
  chartPoints: string;
  rows: Array<{
    code: string;
    badge: string;
    name: string;
    detail: string;
    metric: string;
    accentColor: string;
  }>;
}

export interface TestimonialPair {
  id: string;
  left: {
    quote: string;
    name: string;
    role: string;
    company: string;
  };
  center: {
    image: string;
    alt: string;
    name: string;
    role: string;
  };
  right: {
    quote: string;
    name: string;
    role: string;
    company: string;
  };
}

export interface FaqItem {
  number: string;
  question: string;
  answer: string;
}

export type AISkillCategory =
  | 'Engineering'
  | 'Desain'
  | 'Riset'
  | 'Penulisan'
  | 'Strategi'
  | 'Data';

export interface AISkill {
  id: string;
  name: string;
  category: AISkillCategory;
  sourcePattern: string;
  description: string;
  triggers: string[];
  directives: string[];
  antiPatterns: string[];
  checklist: string[];
  accentColor: string;
  globs?: string;
  isCustom?: boolean;
  isImported?: boolean;
  sourceUrl?: string;
}
