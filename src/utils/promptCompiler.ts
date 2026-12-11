import type {
  AISkill,
  AISkillCategory,
  CompilerFormatId,
  MasterPrompt,
  OutputModifiers,
  PromptCategory,
  SkillExportFormatId,
  WorkflowStage,
} from '../types/flowdeck';

const VARIABLE_REGEX = /\{\{([a-zA-Z0-9_]+)\}\}/g;

export const DEFAULT_OUTPUT_MODIFIERS: OutputModifiers = {
  language: 'id',
  depth: 'seimbang',
  includeChecklist: false,
  includeTable: false,
};

/**
 * Extracts unique variable keys in order of appearance from a prompt template.
 */
export function extractVariables(template: string): string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];
  for (const match of template.matchAll(VARIABLE_REGEX)) {
    const key = match[1];
    if (!seen.has(key)) {
      seen.add(key);
      ordered.push(key);
    }
  }
  return ordered;
}

/**
 * Formats a snake_case or raw variable key into a readable Indonesian label.
 */
export function formatVariableLabel(key: string): string {
  return key
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

/**
 * Replaces `{{variable}}` placeholders using provided values or readable fallbacks.
 */
export function interpolateText(
  text: string,
  values: Record<string, string>,
  fallbackLabels: Record<string, string> = {},
): string {
  return text.replace(VARIABLE_REGEX, (_full, key: string) => {
    const val = values[key]?.trim();
    if (val) return val;
    const label = fallbackLabels[key] ?? formatVariableLabel(key);
    return `[Isi ${label}]`;
  });
}

/**
 * Builds the default variable map for a given MasterPrompt.
 */
export function getDefaultVariableValues(prompt: MasterPrompt): Record<string, string> {
  return prompt.variables.reduce<Record<string, string>>((acc, item) => {
    acc[item.key] = item.defaultValue;
    return acc;
  }, {});
}

/**
 * Creates a valid structured MasterPrompt from user-authored custom template input.
 */
export function buildCustomMasterPrompt(input: {
  title: string;
  category: PromptCategory;
  description: string;
  template: string;
}): MasterPrompt {
  const keys = extractVariables(input.template);
  const variables = keys.map((key) => {
    const label = formatVariableLabel(key);
    return {
      key,
      label,
      placeholder: `Masukkan ${label.toLowerCase()}...`,
      defaultValue: label,
    };
  });

  const cleanTitle = input.title.trim();
  const shortTitle =
    cleanTitle.length > 22 ? `${cleanTitle.slice(0, 21).trim()}…` : cleanTitle;
  const trimmedTemplate = input.template.trim();

  return {
    id: `custom-${Date.now()}`,
    title: cleanTitle,
    shortTitle,
    category: input.category,
    description:
      input.description.trim() ||
      'Template master prompt kustom yang dirakit langsung di workspace FlowDeck.',
    sourcePattern: 'Pola: System Prompt',
    featuredInPlayground: true,
    recommendedFormat: 'markdown-gemini',
    usageCount: 'Katalog Lokal',
    globs: 'src/**/*.{ts,tsx,md}',
    variables,
    role: `Anda adalah spesialis senior di bidang ${input.category} yang mengeksekusi instruksi secara presisi, terstruktur, dan langsung dapat ditindaklanjuti.`,
    context: trimmedTemplate,
    constraints: [
      'Gunakan bahasa Indonesia yang jernih, lugas, dan bebas jargon klise.',
      'Pastikan seluruh variabel konteks telah diterapkan secara konsisten pada hasil akhir.',
    ],
    steps: [
      'Pahami sasaran dan variabel konteks yang diberikan pada bagian CONTEXT.',
      'Susun solusi terstruktur langkah demi langkah dengan contoh konkret.',
      'Tinjau ulang hasil akhir agar langsung siap dieksekusi tanpa revisi besar.',
    ],
    antiPatterns: [
      'DILARANG memberikan jawaban generik atau mengabaikan konteks variabel spesifik.',
      'DILARANG mengarang data atau klaim yang tidak didukung konteks masukan.',
    ],
    outputFormat:
      'Sajikan jawaban secara terstruktur dengan heading jelas, poin eksekusi ringkas, dan langkah berikutnya yang konkret.',
    customTemplate: trimmedTemplate,
    isCustom: true,
  };
}

/**
 * Builds modifier lines from quick output controls.
 */
export function buildModifierLines(modifiers?: OutputModifiers): string[] {
  if (!modifiers) return [];

  const lines: string[] = [];
  if (modifiers.language === 'en') {
    lines.push('Tulis seluruh hasil akhir dalam bahasa Inggris profesional yang jernih.');
  }
  if (modifiers.depth === 'ringkas') {
    lines.push('Batasi jawaban agar sangat padat dan langsung ke poin inti (maksimal 250 kata).');
  } else if (modifiers.depth === 'mendalam') {
    lines.push(
      'Berikan analisis mendalam lengkap dengan contoh konkret, rasional keputusan, dan edge-case.',
    );
  }
  if (modifiers.includeChecklist) {
    lines.push('Akhiri respons dengan daftar periksa aksi (actionable checklist) siap eksekusi.');
  }
  if (modifiers.includeTable) {
    lines.push('Rangkum perbandingan atau prioritas utama ke dalam format tabel Markdown ringkas.');
  }

  return lines;
}

interface CompilableSpec {
  title: string;
  description: string;
  globs: string;
  role: string;
  context: string;
  constraints: string[];
  steps: string[];
  antiPatterns: string[];
  outputFormat: string;
  fallbackLabels: Record<string, string>;
}

function escapeXmlAttr(value: string): string {
  return value.replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeYamlString(value: string): string {
  return value.replace(/"/g, '\\"').replace(/\r?\n/g, ' ');
}

function compileStructuredSpec(
  spec: CompilableSpec,
  values: Record<string, string>,
  formatId: CompilerFormatId,
  modifiers?: OutputModifiers,
  activeSkills: AISkill[] = [],
): string {
  const resolve = (text: string) => interpolateText(text, values, spec.fallbackLabels);

  const role = resolve(spec.role);
  const context = resolve(spec.context);
  const constraints = spec.constraints.map(resolve);
  const steps = spec.steps.map(resolve);
  const antiPatterns = spec.antiPatterns.map(resolve);
  const outputFormat = resolve(spec.outputFormat);
  const modifierLines = buildModifierLines(modifiers);

  if (formatId === 'markdown-gemini') {
    const sections: string[] = [
      `# ROLE\n${role}`,
      `## CONTEXT\n${context}`,
      `## CONSTRAINTS\n${constraints.map((c) => `- ${c}`).join('\n')}${
        antiPatterns.length > 0
          ? `\n\n### Anti-Patterns (DILARANG)\n${antiPatterns.map((a) => `- ${a}`).join('\n')}`
          : ''
      }`,
      `## STEP-BY-STEP EXECUTION\n${steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}`,
    ];

    if (activeSkills.length > 0) {
      const skillsMarkdown = activeSkills
        .map((skill) => {
          const rules = skill.directives.map((d) => `  - ${d}`).join('\n');
          const bans = skill.antiPatterns.map((a) => `  - ${a}`).join('\n');
          return `### \`${skill.id}\` — ${skill.name}\n- **Triggers:** ${skill.triggers.join(', ')}\n- **Directives:**\n${rules}\n- **DILARANG:**\n${bans}`;
        })
        .join('\n\n');
      sections.push(`## ACTIVE SKILLS (${activeSkills.length} Modul)\n${skillsMarkdown}`);
    }

    const outputBlock =
      modifierLines.length > 0
        ? `${outputFormat}\n\n### Preferensi Output Tambahan\n${modifierLines.map((m) => `- ${m}`).join('\n')}`
        : outputFormat;
    sections.push(`## OUTPUT FORMAT\n${outputBlock}`);

    return sections.join('\n\n');
  }

  if (formatId === 'xml-claude') {
    const constraintXml = constraints.map((c) => `    <rule>${c}</rule>`).join('\n');
    const stepXml = steps
      .map((s, idx) => `    <step order="${idx + 1}">${s}</step>`)
      .join('\n');
    const antiPatternXml = antiPatterns.map((a) => `  <never_do>${a}</never_do>`).join('\n');

    const blocks: string[] = [
      `<role>\n${role}\n</role>`,
      `<context>\n${context}\n</context>`,
      `<instructions>\n  <constraints>\n${constraintXml}\n  </constraints>\n  <execution_steps>\n${stepXml}\n  </execution_steps>\n</instructions>`,
      `<anti_patterns>\n${antiPatternXml}\n</anti_patterns>`,
    ];

    if (activeSkills.length > 0) {
      const skillBlocks = activeSkills
        .map((skill) => {
          const dirs = skill.directives.map((d) => `      <directive>${d}</directive>`).join('\n');
          const bans = skill.antiPatterns
            .map((a) => `      <never_do>${a}</never_do>`)
            .join('\n');
          return `  <skill id="${escapeXmlAttr(skill.id)}" name="${escapeXmlAttr(skill.name)}">\n    <triggers>${skill.triggers.join(', ')}</triggers>\n    <directives>\n${dirs}\n    </directives>\n    <anti_patterns>\n${bans}\n    </anti_patterns>\n  </skill>`;
        })
        .join('\n');
      blocks.push(`<skills count="${activeSkills.length}">\n${skillBlocks}\n</skills>`);
    }

    const prefXml =
      modifierLines.length > 0
        ? `\n  <preferences>\n${modifierLines.map((m) => `    <item>${m}</item>`).join('\n')}\n  </preferences>`
        : '';

    blocks.push(`<output_schema>\n${outputFormat}${prefXml}\n</output_schema>`);
    return blocks.join('\n\n');
  }

  if (formatId === 'gpt-api') {
    const systemParts: string[] = [
      `[ROLE]\n${role}`,
      `[CONSTRAINTS]\n${constraints.map((c) => `- ${c}`).join('\n')}`,
      `[ANTI-PATTERNS]\n${antiPatterns.map((a) => `- ${a}`).join('\n')}`,
    ];

    if (activeSkills.length > 0) {
      const skillLines = activeSkills
        .map(
          (skill) =>
            `• ${skill.id} (${skill.name})\n  Aturan:\n${skill.directives.map((d) => `    - ${d}`).join('\n')}\n  Larangan:\n${skill.antiPatterns.map((a) => `    - ${a}`).join('\n')}`,
        )
        .join('\n\n');
      systemParts.push(`[ACTIVE SKILLS · ${activeSkills.length} MODUL]\n${skillLines}`);
    }

    const userParts: string[] = [
      `[CONTEXT]\n${context}`,
      `[STEP-BY-STEP EXECUTION]\n${steps.map((s, idx) => `${idx + 1}. ${s}`).join('\n')}`,
      `[OUTPUT FORMAT]\n${outputFormat}`,
    ];

    if (modifierLines.length > 0) {
      userParts.push(`[OUTPUT PREFERENCES]\n${modifierLines.map((m) => `- ${m}`).join('\n')}`);
    }

    return [
      '==================================================',
      'SYSTEM MESSAGE',
      '==================================================',
      systemParts.join('\n\n'),
      '',
      '==================================================',
      'USER MESSAGE',
      '==================================================',
      userParts.join('\n\n'),
    ].join('\n');
  }

  // formatId === 'cursorrules'
  const mergedGlobs = Array.from(
    new Set([
      ...spec.globs.split(',').map((g) => g.trim()),
      ...activeSkills.flatMap((s) => (s.globs ? s.globs.split(',').map((g) => g.trim()) : [])),
    ]),
  )
    .filter(Boolean)
    .join(', ');

  const frontmatter = [
    '---',
    `description: "${escapeYamlString(spec.title)} — ${escapeYamlString(spec.description)}"`,
    `globs: "${escapeYamlString(mergedGlobs || 'src/**/*.{ts,tsx}')}"`,
    'alwaysApply: false',
    '---',
  ].join('\n');

  const ruleSections: string[] = [
    frontmatter,
    `# ${spec.title}\n\n## AGENT ROLE\n- ${role}\n\n## TARGET CONTEXT\n- ${context.replace(/\n+/g, '\n- ')}`,
    `## MANDATORY DIRECTIVES\n${constraints.map((c) => `- ${c}`).join('\n')}`,
    `## EXECUTION PROTOCOL\n${steps.map((s, idx) => `${idx + 1}. ${s}`).join('\n')}`,
    `## DILARANG / NEVER DO\n${antiPatterns.map((a) => `- ${a}`).join('\n')}`,
  ];

  if (activeSkills.length > 0) {
    const skillBullets = activeSkills
      .map(
        (skill) =>
          `### [${skill.id}] ${skill.name}\n- Triggers: \`${skill.triggers.join('`, `')}\`\n${skill.directives.map((d) => `- WAJIB: ${d}`).join('\n')}\n${skill.antiPatterns.map((a) => `- ${a}`).join('\n')}`,
      )
      .join('\n\n');
    ruleSections.push(`## ACTIVE SKILLS (${activeSkills.length})\n${skillBullets}`);
  }

  const outputContract =
    modifierLines.length > 0
      ? `${outputFormat}\n\n### Output Preferences\n${modifierLines.map((m) => `- ${m}`).join('\n')}`
      : outputFormat;
  ruleSections.push(`## OUTPUT CONTRACT\n${outputContract}`);

  return ruleSections.join('\n\n');
}

/**
 * Compiles a MasterPrompt into one of the 4 real structural syntax formats.
 */
export function compileMasterPrompt(
  prompt: MasterPrompt,
  values: Record<string, string>,
  formatId: CompilerFormatId,
  modifiers?: OutputModifiers,
  activeSkills: AISkill[] = [],
): string {
  const fallbackLabels = prompt.variables.reduce<Record<string, string>>((acc, item) => {
    acc[item.key] = item.label;
    return acc;
  }, {});

  return compileStructuredSpec(
    {
      title: prompt.title,
      description: prompt.description,
      globs: prompt.globs,
      role: prompt.role,
      context: prompt.context,
      constraints: prompt.constraints,
      steps: prompt.steps,
      antiPatterns: prompt.antiPatterns,
      outputFormat: prompt.outputFormat,
      fallbackLabels,
    },
    values,
    formatId,
    modifiers,
    activeSkills,
  );
}

/**
 * Compiles one stage of any multi-stage Workflow Pipeline with carry-forward variables, format mode, and injected skills.
 */
export function compileWorkflowStage(
  stage: WorkflowStage,
  values: Record<string, string>,
  formatId: CompilerFormatId,
  modifiers?: OutputModifiers,
  activeSkills: AISkill[] = [],
  fallbackLabels: Record<string, string> = {},
): string {
  return compileStructuredSpec(
    {
      title: stage.title,
      description: stage.summary,
      globs: stage.globs,
      role: stage.role,
      context: stage.context,
      constraints: stage.constraints,
      steps: stage.steps,
      antiPatterns: stage.antiPatterns,
      outputFormat: stage.outputFormat,
      fallbackLabels: {
        nama_produk: 'Nama Produk',
        masalah_utama: 'Masalah Utama',
        target_pengguna: 'Target Pengguna',
        stack_ui: 'Stack UI',
        ringkasan_validasi: 'Ringkasan Validasi Tahap 1',
        ringkasan_prd: 'Ringkasan PRD Tahap 2',
        topik_kajian: 'Topik Kajian',
        sumber_utama: 'Sumber Primer',
        audiens_akhir: 'Audiens Akhir',
        format_akhir: 'Format Luaran',
        intisari_jurnal: 'Intisari Jurnal Tahap 1',
        peta_argumen: 'Peta Argumen Tahap 2',
        ...fallbackLabels,
      },
    },
    values,
    formatId,
    modifiers,
    activeSkills,
  );
}

/**
 * Compiles equipped modular AI skills into SKILL.md, .cursorrules, or CLAUDE.md format.
 */
export function compileSkillPack(
  skills: AISkill[],
  formatId: SkillExportFormatId,
): string {
  if (skills.length === 0) {
    if (formatId === 'cursorrules') {
      return `---\ndescription: "FlowDeck Agent Rules — Belum ada modul skill terpilih"\nglobs: "src/**/*.{ts,tsx}"\nalwaysApply: false\n---\n\n# Belum Ada Modul Skill Terpasang\nPilih minimal 1 modul di sebelah kiri untuk mengompilasi berkas .cursorrules.`;
    }
    if (formatId === 'claude-md') {
      return `# CLAUDE.md\n\n<!-- Pilih minimal 1 modul Skill di panel kiri untuk merakit aturan proyek CLAUDE.md -->`;
    }
    return `---\nname: flowdeck-skill-pack\ndescription: "Pilih minimal 1 modul Skill di sebelah kiri untuk mengompilasi berkas SKILL.md."\ntriggers: []\n---\n\n# FlowDeck SKILL.md\n\nBelum ada modul skill aktif.`;
  }

  const allTriggers = Array.from(new Set(skills.flatMap((s) => s.triggers)));
  const allGlobs = Array.from(
    new Set(
      skills.flatMap((s) =>
        s.globs ? s.globs.split(',').map((g) => g.trim()) : ['src/**/*.{ts,tsx}'],
      ),
    ),
  ).join(', ');
  const combinedDesc = skills.map((s) => s.name).join(' + ');

  if (formatId === 'skill-md') {
    const frontmatter = [
      '---',
      `name: ${skills.length === 1 ? skills[0].id : 'flowdeck-agent-skill-pack'}`,
      `description: "${escapeYamlString(`Paket modul aktif: ${combinedDesc}`)}"`,
      `triggers: [${allTriggers.map((t) => `"${escapeYamlString(t)}"`).join(', ')}]`,
      `modules: [${skills.map((s) => s.id).join(', ')}]`,
      'version: "1.0.0"',
      '---',
    ].join('\n');

    const body = skills
      .map((skill, idx) => {
        const directives = skill.directives.map((d, i) => `${i + 1}. ${d}`).join('\n');
        const bans = skill.antiPatterns.map((a) => `- ${a}`).join('\n');
        const checks = skill.checklist.map((c) => `- [ ] ${c}`).join('\n');

        return [
          `## ${idx + 1}. \`${skill.id}\` — ${skill.name}`,
          `> **Kategori:** ${skill.category} · **${skill.sourcePattern}** · **Triggers:** ${skill.triggers.join(', ')}`,
          '',
          skill.description,
          '',
          '### Directives',
          directives,
          '',
          '### DILARANG / NEVER DO',
          bans,
          '',
          '### Checklist Verifikasi',
          checks,
        ].join('\n');
      })
      .join('\n\n---\n\n');

    return `${frontmatter}\n\n# FlowDeck Agent Skill Specification\n\n${body}`;
  }

  if (formatId === 'cursorrules') {
    const frontmatter = [
      '---',
      `description: "${escapeYamlString(`FlowDeck Rules: ${combinedDesc}`)}"`,
      `globs: "${escapeYamlString(allGlobs)}"`,
      'alwaysApply: true',
      '---',
    ].join('\n');

    const directiveBlocks = skills
      .map(
        (skill) =>
          `## [${skill.id}] ${skill.name}\n${skill.directives.map((d) => `- ${d}`).join('\n')}`,
      )
      .join('\n\n');

    const banLines = skills
      .flatMap((skill) => skill.antiPatterns.map((a) => `- (${skill.id}) ${a}`))
      .join('\n');

    const checkLines = skills
      .flatMap((skill) => skill.checklist.map((c) => `- [ ] ${c}`))
      .join('\n');

    return [
      frontmatter,
      '# PROJECT AGENT RULES',
      directiveBlocks,
      `## DILARANG / NEVER DO\n${banLines}`,
      `## PRE-FLIGHT CHECKLIST\n${checkLines}`,
    ].join('\n\n');
  }

  // formatId === 'claude-md'
  const xmlSkills = skills
    .map((skill) => {
      const dirs = skill.directives.map((d) => `    <rule>${d}</rule>`).join('\n');
      const bans = skill.antiPatterns.map((a) => `    <never_do>${a}</never_do>`).join('\n');
      const checks = skill.checklist.map((c) => `    <check>${c}</check>`).join('\n');
      return `<skill id="${escapeXmlAttr(skill.id)}" category="${escapeXmlAttr(skill.category)}">\n  <summary>${skill.description}</summary>\n  <triggers>${skill.triggers.join(', ')}</triggers>\n  <directives>\n${dirs}\n  </directives>\n  <anti_patterns>\n${bans}\n  </anti_patterns>\n  <checklist>\n${checks}\n  </checklist>\n</skill>`;
    })
    .join('\n\n');

  return [
    '# CLAUDE.md — Standar Eksekusi Proyek',
    '',
    `Paket aturan aktif (${skills.length} modul): ${combinedDesc}.`,
    'Ikuti seluruh blok `<skill>` di bawah ini secara konsisten sebelum menghasilkan kode, spesifikasi, atau naskah.',
    '',
    '<skills>',
    xmlSkills,
    '</skills>',
  ].join('\n');
}

export const SKILL_CATEGORY_COLOR: Record<AISkillCategory, string> = {
  Engineering: '#0EA5E9',
  Desain: '#8B5CF6',
  Riset: '#10B981',
  Penulisan: '#F59E0B',
  Strategi: '#0284C7',
  Data: '#0D9488',
};

/**
 * Builds a user-created GitHub-standard custom AISkill object.
 */
export function buildCustomAISkill(input: {
  name: string;
  category: AISkillCategory;
  description: string;
  triggers: string[];
  directives: string[];
  antiPatterns: string[];
  checklist?: string[];
  sourcePattern?: string;
  isImported?: boolean;
  sourceUrl?: string;
}): AISkill {
  const cleanName = input.name.trim();
  const slug =
    cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `custom-skill-${Date.now()}`;

  const cleanTriggers = input.triggers.map((t) => t.trim()).filter(Boolean);
  const cleanDirectives = input.directives.map((d) => d.trim()).filter(Boolean);
  const cleanAntiPatterns = input.antiPatterns
    .map((a) => a.trim())
    .filter(Boolean)
    .map((a) => (/^dilarang/i.test(a) || /^never/i.test(a) ? a : `DILARANG: ${a}`));
  const cleanChecklist = (input.checklist ?? []).map((c) => c.trim()).filter(Boolean);

  return {
    id: `${slug}-${String(Date.now()).slice(-4)}`,
    name: cleanName,
    category: input.category,
    sourcePattern: input.sourcePattern ?? 'Pola: SKILL.md',
    description:
      input.description.trim() ||
      `Modul skill kustom untuk kategori ${input.category} yang dirakit di workspace FlowDeck.`,
    triggers: cleanTriggers.length > 0 ? cleanTriggers : [slug],
    directives: cleanDirectives,
    antiPatterns:
      cleanAntiPatterns.length > 0
        ? cleanAntiPatterns
        : ['DILARANG mengabaikan aturan eksekusi yang telah ditetapkan pada modul ini.'],
    checklist:
      cleanChecklist.length > 0
        ? cleanChecklist
        : [
            `Seluruh ${cleanDirectives.length} aturan utama telah diterapkan`,
            'Tidak ada pelanggaran terhadap daftar DILARANG / Anti-Patterns',
          ],
    accentColor: SKILL_CATEGORY_COLOR[input.category],
    globs: 'src/**/*.{ts,tsx,md}',
    isCustom: true,
    isImported: input.isImported,
    sourceUrl: input.sourceUrl,
  };
}

/**
 * Estimates approximate LLM token count from both character and word counts.
 */
export function estimateTokens(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  const charBased = trimmed.length / 4;
  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
  const wordBased = wordCount * 1.35;
  return Math.max(1, Math.round((charBased + wordBased) / 2));
}

export function getTextMetrics(text: string): {
  chars: number;
  words: number;
  tokens: number;
} {
  const trimmed = text.trim();
  if (!trimmed) return { chars: 0, words: 0, tokens: 0 };
  const words = trimmed.split(/\s+/).filter(Boolean).length;
  return {
    chars: trimmed.length,
    words,
    tokens: estimateTokens(trimmed),
  };
}

/**
 * Triggers a client-side file download cleanly with error protection.
 */
export function downloadTextFile(filename: string, content: string): boolean {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return false;
  try {
    const blob = new Blob([`${content}\n`], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Filters master prompts by category (including 'Favorit') and search query.
 */
export function filterPrompts(
  prompts: MasterPrompt[],
  category: PromptCategory | 'Semua' | 'Favorit',
  query: string,
  favoriteIds: string[] = [],
): MasterPrompt[] {
  const normalizedQuery = query.trim().toLowerCase();
  const favSet = new Set(favoriteIds);

  return prompts.filter((prompt) => {
    const matchesCategory =
      category === 'Semua' ||
      (category === 'Favorit' ? favSet.has(prompt.id) : prompt.category === category);
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const haystack = [
      prompt.title,
      prompt.shortTitle,
      prompt.description,
      prompt.category,
      prompt.sourcePattern,
      ...prompt.variables.map((v) => `${v.label} ${v.key}`),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

/**
 * Filters AI skills by category and search query.
 */
export function filterSkills(
  skills: AISkill[],
  category: AISkillCategory | 'Semua',
  query: string,
): AISkill[] {
  const normalizedQuery = query.trim().toLowerCase();

  return skills.filter((skill) => {
    const matchesCategory = category === 'Semua' || skill.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const haystack = [
      skill.id,
      skill.name,
      skill.description,
      skill.category,
      skill.sourcePattern,
      ...skill.triggers,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}
