import type {
  AISkill,
  AISkillCategory,
  MasterPrompt,
  PromptCategory,
} from '../types/flowdeck';
import {
  buildCustomAISkill,
  extractVariables,
  formatVariableLabel,
} from './promptCompiler';

export interface ParsedFrontmatter {
  name?: string;
  title?: string;
  description?: string;
  globs?: string;
  category?: string;
  triggers: string[];
}

export interface GitHubImportPreview {
  sourceUrl: string;
  rawUrl: string;
  filename: string;
  hasFrontmatter: boolean;
  detectedVariables: string[];
  detectedTriggers: string[];
  extractedDirectives: string[];
  extractedAntiPatterns: string[];
  extractedChecklist: string[];
  rawSnippet: string;
  promptDraft: MasterPrompt;
  skillDraft: AISkill;
}

export type GitHubUrlResolution =
  | { ok: true; rawUrl: string; filename: string; ownerRepo: string }
  | { ok: false; error: string };

/**
 * Converts standard GitHub blob URLs to raw.githubusercontent.com URLs
 * and validates direct raw GitHub URLs.
 */
export function convertGitHubUrlToRaw(input: string): GitHubUrlResolution {
  const trimmed = input.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: 'Masukkan tautan berkas GitHub terlebih dahulu.',
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      ok: false,
      error:
        'Format tautan tidak valid. Gunakan URL lengkap seperti https://github.com/owner/repo/blob/main/SKILL.md.',
    };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return {
      ok: false,
      error: 'Tautan harus menggunakan protokol https://.',
    };
  }

  const host = parsed.hostname.toLowerCase();

  if (host === 'raw.githubusercontent.com') {
    const parts = parsed.pathname.split('/').filter(Boolean);
    if (parts.length < 4) {
      return {
        ok: false,
        error:
          'URL raw.githubusercontent.com tidak lengkap. Pastikan menyertakan owner, repo, branch, dan path berkas.',
      };
    }
    const filename = decodeURIComponent(parts[parts.length - 1] ?? 'imported.md');
    return {
      ok: true,
      rawUrl: parsed.toString(),
      filename,
      ownerRepo: `${parts[0]}/${parts[1]}`,
    };
  }

  if (host === 'github.com' || host === 'www.github.com') {
    const parts = parsed.pathname.split('/').filter(Boolean);
    if (parts.length >= 3 && parts[2] === 'tree') {
      return {
        ok: false,
        error:
          'Tautan ini mengarah ke folder repositori (/tree/), bukan file spesifik. Buka file .md atau .cursorrules lalu salin URL-nya.',
      };
    }

    if (parts.length < 5 || (parts[2] !== 'blob' && parts[2] !== 'raw')) {
      return {
        ok: false,
        error:
          'Gunakan tautan berkas GitHub berformat https://github.com/{owner}/{repo}/blob/{branch}/{path}.',
      };
    }

    const [owner, repo, _kind, branch, ...restPath] = parts;
    const filePath = restPath.join('/');
    const filename = decodeURIComponent(restPath[restPath.length - 1] ?? 'imported.md');
    const rawUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${filePath}`;

    return {
      ok: true,
      rawUrl,
      filename,
      ownerRepo: `${owner}/${repo}`,
    };
  }

  return {
    ok: false,
    error:
      'Hanya tautan dari github.com atau raw.githubusercontent.com yang didukung untuk impor.',
  };
}

function stripQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

/**
 * Parses optional YAML frontmatter (`--- ... ---`) for name, description, globs, and triggers.
 */
export function parseYamlFrontmatter(content: string): {
  frontmatter: ParsedFrontmatter;
  body: string;
  hasFrontmatter: boolean;
} {
  const normalized = content.replace(/\r\n/g, '\n');
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    return {
      frontmatter: { triggers: [] },
      body: normalized.trim(),
      hasFrontmatter: false,
    };
  }

  const yamlBlock = match[1];
  const body = match[2].trim();
  const frontmatter: ParsedFrontmatter = { triggers: [] };

  const lines = yamlBlock.split('\n');
  let activeListKey: 'triggers' | null = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    if (activeListKey === 'triggers' && /^[-*]\s+/.test(line)) {
      const item = stripQuotes(line.replace(/^[-*]\s+/, ''));
      if (item) frontmatter.triggers.push(item);
      continue;
    }

    const kvMatch = line.match(/^([a-zA-Z0-9_-]+)\s*:\s*(.*)$/);
    if (!kvMatch) {
      activeListKey = null;
      continue;
    }

    const key = kvMatch[1].toLowerCase();
    const rawValue = kvMatch[2].trim();
    activeListKey = null;

    if (key === 'name') {
      frontmatter.name = stripQuotes(rawValue);
    } else if (key === 'title') {
      frontmatter.title = stripQuotes(rawValue);
    } else if (key === 'description') {
      frontmatter.description = stripQuotes(rawValue);
    } else if (key === 'globs') {
      frontmatter.globs = stripQuotes(rawValue);
    } else if (key === 'category') {
      frontmatter.category = stripQuotes(rawValue);
    } else if (key === 'triggers' || key === 'tags' || key === 'keywords') {
      if (!rawValue) {
        activeListKey = 'triggers';
      } else if (rawValue.startsWith('[') && rawValue.endsWith(']')) {
        const items = rawValue
          .slice(1, -1)
          .split(',')
          .map((item) => stripQuotes(item))
          .filter(Boolean);
        frontmatter.triggers.push(...items);
      } else {
        const items = rawValue
          .split(',')
          .map((item) => stripQuotes(item))
          .filter(Boolean);
        frontmatter.triggers.push(...items);
      }
    }
  }

  frontmatter.triggers = Array.from(new Set(frontmatter.triggers));
  return { frontmatter, body, hasFrontmatter: true };
}

function cleanBullet(line: string): string {
  return line
    .replace(/^[-*•]\s*(\[[ xX]\]\s*)?/, '')
    .replace(/^\d+[.)]\s+/, '')
    .trim();
}

function inferPromptCategory(text: string): PromptCategory {
  const lower = text.toLowerCase();
  if (/(sql|api|react|typescript|code|debug|readme|cursor|schema|dev)/.test(lower)) return 'Dev';
  if (/(ui|ux|wcag|design|figma|microcopy|tailwind|token)/.test(lower)) return 'Desain';
  if (/(riset|research|jurnal|paper|sitasi|wisdom|literature|hipotesis)/.test(lower)) return 'Riset';
  if (/(data|metric|analytics|funnel|cohort|kpi)/.test(lower)) return 'Data';
  if (/(prd|mvp|gtm|roadmap|positioning|product|produk)/.test(lower)) return 'Produk';
  return 'Penulisan';
}

function inferSkillCategory(text: string): AISkillCategory {
  const lower = text.toLowerCase();
  if (/(react|typescript|api|sql|security|code|inject|perf|engineer|cursor)/.test(lower)) {
    return 'Engineering';
  }
  if (/(ui|ux|wcag|design|tailwind|microcopy|token|motion)/.test(lower)) return 'Desain';
  if (/(riset|research|citation|jurnal|paper|hallucination|sitasi)/.test(lower)) return 'Riset';
  if (/(data|metric|analytics|storytelling|kpi|cohort)/.test(lower)) return 'Data';
  if (/(mvp|prd|scope|strategy|strategi|roadmap|gtm)/.test(lower)) return 'Strategi';
  return 'Penulisan';
}

function humanizeFilename(filename: string): string {
  const base = filename.replace(/\.(md|mdx|txt|cursorrules)$/i, '') || 'Dokumen GitHub';
  return base
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .trim();
}

/**
 * Parses raw Markdown/text fetched from GitHub into structured FlowDeck prompt & skill drafts.
 */
export function parseGitHubMarkdown(
  rawText: string,
  meta: { sourceUrl: string; rawUrl: string; filename: string; ownerRepo: string },
): GitHubImportPreview {
  const { frontmatter, body, hasFrontmatter } = parseYamlFrontmatter(rawText);
  const lines = body.split('\n');

  let firstHeading = '';
  let currentSection = 'general';
  const roleLines: string[] = [];
  const contextLines: string[] = [];
  const outputLines: string[] = [];
  const directives: string[] = [];
  const antiPatterns: string[] = [];
  const checklist: string[] = [];
  const steps: string[] = [];

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    const headingMatch = trimmed.match(/^#{1,4}\s+(.+)$/);
    if (headingMatch) {
      const headingText = headingMatch[1].replace(/[`*_]/g, '').trim();
      if (!firstHeading && trimmed.startsWith('# ')) {
        firstHeading = headingText;
      }
      const lowerHeading = headingText.toLowerCase();
      if (/(role|identity|persona|peran)/.test(lowerHeading)) {
        currentSection = 'role';
      } else if (/(anti.?pattern|dilarang|never|avoid|larangan|don't|dont)/.test(lowerHeading)) {
        currentSection = 'anti';
      } else if (/(checklist|verifikasi|verification|qa)/.test(lowerHeading)) {
        currentSection = 'checklist';
      } else if (/(step|execution|tahap|langkah|protocol)/.test(lowerHeading)) {
        currentSection = 'steps';
      } else if (/(output|format|schema|deliverable)/.test(lowerHeading)) {
        currentSection = 'output';
      } else if (/(context|konteks|background|goal|purpose)/.test(lowerHeading)) {
        currentSection = 'context';
      } else if (/(constraint|rule|directive|aturan|guideline|standard)/.test(lowerHeading)) {
        currentSection = 'directives';
      } else {
        currentSection = 'general';
      }
      continue;
    }

    const isCheckbox = /^[-*]\s+\[[ xX]\]\s+/.test(trimmed);
    const isBullet = /^[-*•]\s+/.test(trimmed);
    const isNumbered = /^\d+[.)]\s+/.test(trimmed);

    if (isCheckbox) {
      checklist.push(cleanBullet(trimmed));
      continue;
    }

    if (isBullet || isNumbered) {
      const cleaned = cleanBullet(trimmed);
      if (!cleaned) continue;

      if (
        currentSection === 'anti' ||
        /^(dilarang|never|do not|don't|avoid|jangan|hindari)\b/i.test(cleaned)
      ) {
        antiPatterns.push(cleaned);
      } else if (currentSection === 'checklist') {
        checklist.push(cleaned);
      } else if (currentSection === 'steps') {
        steps.push(cleaned);
      } else {
        directives.push(cleaned);
      }
      continue;
    }

    if (currentSection === 'role') {
      roleLines.push(trimmed);
    } else if (currentSection === 'output') {
      outputLines.push(trimmed);
    } else if (currentSection === 'context' || currentSection === 'general') {
      contextLines.push(trimmed);
    }
  }

  const detectedVariables = extractVariables(body);
  const resolvedTitle =
    frontmatter.title ||
    frontmatter.name ||
    (firstHeading && !/^(role|identity|steps|instructions)$/i.test(firstHeading)
      ? firstHeading
      : humanizeFilename(meta.filename));

  const resolvedDescription =
    frontmatter.description ||
    contextLines[0]?.slice(0, 160) ||
    `Diimpor dari repositori GitHub ${meta.ownerRepo} (${meta.filename}).`;

  const inferredTriggers =
    frontmatter.triggers.length > 0
      ? frontmatter.triggers
      : Array.from(
          new Set(
            resolvedTitle
              .toLowerCase()
              .split(/[^a-z0-9]+/)
              .filter((w) => w.length >= 3)
              .slice(0, 4),
          ),
        );

  const finalDirectives =
    directives.length > 0
      ? directives.slice(0, 6)
      : steps.length > 0
        ? steps.slice(0, 5)
        : [
            `Ikuti seluruh spesifikasi dan aturan yang tercantum dalam berkas ${meta.filename}.`,
            'Pastikan output terstruktur, presisi, dan langsung dapat ditindaklanjuti.',
          ];

  const finalAntiPatterns =
    antiPatterns.length > 0
      ? antiPatterns.slice(0, 5).map((item) =>
          /^(dilarang|never)/i.test(item) ? item : `DILARANG: ${item}`,
        )
      : [
          'DILARANG mengabaikan instruksi inti atau aturan yang tercantum dalam berkas impor.',
          'DILARANG mengarang data atau sitasi yang tidak tersedia pada konteks.',
        ];

  const finalSteps =
    steps.length > 0
      ? steps.slice(0, 6)
      : finalDirectives.slice(0, 4);

  const promptVariables = detectedVariables.map((key) => {
    const label = formatVariableLabel(key);
    return {
      key,
      label,
      placeholder: `Masukkan ${label.toLowerCase()}...`,
      defaultValue: label,
    };
  });

  const combinedTextForCategory = `${resolvedTitle} ${resolvedDescription} ${inferredTriggers.join(' ')} ${meta.filename}`;
  const promptCategory = inferPromptCategory(combinedTextForCategory);
  const skillCategory = inferSkillCategory(combinedTextForCategory);

  const shortTitle =
    resolvedTitle.length > 22 ? `${resolvedTitle.slice(0, 21).trim()}…` : resolvedTitle;

  const promptDraft: MasterPrompt = {
    id: `gh-prompt-${Date.now()}`,
    title: resolvedTitle,
    shortTitle,
    category: promptCategory,
    description: resolvedDescription,
    sourcePattern: 'Impor: GitHub',
    featuredInPlayground: true,
    recommendedFormat: meta.filename.endsWith('.cursorrules') ? 'cursorrules' : 'markdown-gemini',
    usageCount: 'Impor GitHub',
    globs: frontmatter.globs || 'src/**/*.{ts,tsx,md}',
    variables: promptVariables,
    role:
      roleLines.join(' ').trim() ||
      `Anda adalah spesialis berpengalaman yang mengeksekusi panduan "${resolvedTitle}" secara teliti dan terstruktur.`,
    context:
      contextLines.slice(0, 4).join('\n').trim() ||
      body.slice(0, 700).trim(),
    constraints: finalDirectives,
    steps: finalSteps,
    antiPatterns: finalAntiPatterns,
    outputFormat:
      outputLines.join('\n').trim() ||
      'Sajikan jawaban dalam struktur Markdown yang jernih, langsung ke inti, dan siap diterapkan.',
    customTemplate: body,
    isCustom: true,
    isImported: true,
    sourceUrl: meta.sourceUrl,
  };

  const skillDraft = buildCustomAISkill({
    name: resolvedTitle,
    category: skillCategory,
    description: resolvedDescription,
    triggers: inferredTriggers,
    directives: finalDirectives,
    antiPatterns: finalAntiPatterns,
    checklist: checklist.length > 0 ? checklist.slice(0, 5) : undefined,
    sourcePattern: 'Impor: GitHub',
    isImported: true,
    sourceUrl: meta.sourceUrl,
  });

  if (frontmatter.globs) {
    skillDraft.globs = frontmatter.globs;
  }

  return {
    sourceUrl: meta.sourceUrl,
    rawUrl: meta.rawUrl,
    filename: meta.filename,
    hasFrontmatter,
    detectedVariables,
    detectedTriggers: inferredTriggers,
    extractedDirectives: finalDirectives,
    extractedAntiPatterns: finalAntiPatterns,
    extractedChecklist: skillDraft.checklist,
    rawSnippet: rawText.slice(0, 1200),
    promptDraft,
    skillDraft,
  };
}

/**
 * Fetches a raw Markdown/text file from GitHub and parses it into FlowDeck preview drafts.
 */
export async function fetchGitHubResource(
  inputUrl: string,
): Promise<{ ok: true; data: GitHubImportPreview } | { ok: false; error: string }> {
  const resolved = convertGitHubUrlToRaw(inputUrl);
  if (!resolved.ok) {
    return resolved;
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(resolved.rawUrl, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        Accept: 'text/plain, text/markdown, */*',
      },
    });
    window.clearTimeout(timeoutId);

    if (!response.ok) {
      if (response.status === 404) {
        return {
          ok: false,
          error:
            'Berkas tidak ditemukan (404) atau repositori bersifat privat. Pastikan repositori publik serta branch dan path berkas sudah tepat.',
        };
      }
      if (response.status === 403 || response.status === 429) {
        return {
          ok: false,
          error:
            'Akses ke GitHub ditolak atau batas permintaan tercapai sementara. Coba lagi dalam beberapa menit.',
        };
      }
      return {
        ok: false,
        error: `Gagal mengambil berkas dari GitHub (HTTP ${response.status}). Periksa kembali tautan Anda.`,
      };
    }

    const text = await response.text();
    const trimmed = text.trim();
    if (!trimmed) {
      return {
        ok: false,
        error: 'Berkas GitHub kosong dan tidak memiliki isi teks untuk diimpor.',
      };
    }

    if (/^\s*<!doctype html/i.test(trimmed) || /^\s*<html[\s>]/i.test(trimmed)) {
      return {
        ok: false,
        error:
          'Tautan mengembalikan halaman HTML, bukan berkas teks/Markdown mentah. Pastikan URL menunjuk langsung ke file.',
      };
    }

    const preview = parseGitHubMarkdown(trimmed, {
      sourceUrl: inputUrl.trim(),
      rawUrl: resolved.rawUrl,
      filename: resolved.filename,
      ownerRepo: resolved.ownerRepo,
    });

    return { ok: true, data: preview };
  } catch (err) {
    window.clearTimeout(timeoutId);
    if (err instanceof DOMException && err.name === 'AbortError') {
      return {
        ok: false,
        error: 'Permintaan ke GitHub melebihi batas waktu (12 detik). Periksa koneksi internet Anda lalu coba lagi.',
      };
    }
    return {
      ok: false,
      error:
        'Gagal terhubung ke GitHub. Pastikan perangkat Anda terhubung ke internet dan repositori dapat diakses publik.',
    };
  }
}
