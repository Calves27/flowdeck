import type {
  CoreFeatureItem,
  FaqItem,
  TestimonialPair,
} from '../types/flowdeck';

export {
  AI_SKILLS,
  COMPILER_FORMATS,
  MASTER_PROMPTS,
  SKILL_EXPORT_FORMATS,
  WORKFLOW_PIPELINES,
} from './flowdeckData';

export const ASSETS = {
  heroSkyMeadow: '/src/assets/images/hero_sky_meadow_1796962590295.jpg',
  heroAlpineSky: '/src/assets/images/hero_alpine_sky_1796965261501.jpg',
  heroCoastalHorizon: '/src/assets/images/hero_coastal_horizon_1796965271072.jpg',
  creatorBento: '/src/assets/images/creator_bento_workspace_1796962591906.jpg',
  founderPortrait: '/src/assets/images/testimonial_founder_portrait_1796962592577.jpg',
  designerPortrait: '/src/assets/images/testimonial_designer_portrait_1796962592168.jpg',
} as const;

export const CORE_FEATURES: CoreFeatureItem[] = [
  {
    id: 'variable-engine',
    title: '16+ Master Prompt & Format Compiler',
    description:
      'Ubah 16 Master Prompt standar GitHub ber-placeholder {{variabel}} menjadi sintaks nyata Markdown (Gemini), XML Tags (Claude), System/User (GPT API), hingga .cursorrules dalam satu klik.',
    highlightMetric: '16+ Prompt',
    highlightLabel: '4 Mode Kompilasi Nyata',
    highlightCaption: 'Markdown · XML · API · .cursorrules',
    chartPoints: 'M 4 46 C 24 44, 34 32, 52 34 C 70 36, 82 18, 102 22 C 118 25, 128 8, 148 10',
    rows: [
      {
        code: 'CMP-01',
        badge: 'Markdown',
        name: 'Gemini Structured Spec',
        detail: '# ROLE · ## CONTEXT · ## OUTPUT FORMAT',
        metric: 'Siap salin',
        accentColor: '#0EA5E9',
      },
      {
        code: 'CMP-02',
        badge: 'XML Tags',
        name: 'Claude Semantic XML',
        detail: '<role> · <instructions> · <anti_patterns>',
        metric: 'Presisi tinggi',
        accentColor: '#F59E0B',
      },
      {
        code: 'CMP-03',
        badge: 'Agent Rule',
        name: 'Cursor & GPT API',
        detail: 'YAML frontmatter + System/User split',
        metric: 'Ekspor .md',
        accentColor: '#10B981',
      },
    ],
  },
  {
    id: 'multi-model-sync',
    title: '14 Modul SKILL.md & Impor GitHub',
    description:
      'Rakit 14 modul aturan lintas Engineering, Desain, Riset, Penulisan, Strategi, dan Data ke SKILL.md, .cursorrules, atau CLAUDE.md—atau impor berkas langsung dari URL GitHub.',
    highlightMetric: '14 Modul',
    highlightLabel: 'Standar Agen GitHub',
    highlightCaption: 'Triggers · Directives · Anti-Patterns',
    chartPoints: 'M 4 48 C 28 40, 42 38, 60 28 C 82 18, 100 22, 122 12 C 134 8, 142 6, 148 5',
    rows: [
      {
        code: 'SKL-01',
        badge: 'CursorRules',
        name: 'clean-ts-architect',
        detail: 'Strict TypeScript, zero any, pure logic',
        metric: 'YAML valid',
        accentColor: '#0EA5E9',
      },
      {
        code: 'SKL-02',
        badge: 'SKILL.md',
        name: 'design-system-enforcer',
        detail: 'Disiplin token semantik & ritme 4px',
        metric: 'WCAG 2.2',
        accentColor: '#8B5CF6',
      },
      {
        code: 'SKL-03',
        badge: 'Anthropic',
        name: 'prompt-injection-shield',
        detail: 'Delimiter input & validasi guardrail',
        metric: 'Terverifikasi',
        accentColor: '#10B981',
      },
    ],
  },
  {
    id: 'team-vault',
    title: '2 Pipeline Workflow Berantai',
    description:
      'Jalankan alur kerja bertahap untuk Pipeline Produk Digital (Validasi → PRD → UI) maupun Pipeline Riset & Konten (Jurnal → Sintesis → Naskah) dengan konteks mengalir otomatis.',
    highlightMetric: '2 Pipeline',
    highlightLabel: 'Alur Konteks 3 Tahap',
    highlightCaption: 'Produk Digital · Riset & Konten',
    chartPoints: 'M 4 44 C 22 46, 36 30, 58 26 C 78 22, 96 14, 118 16 C 130 17, 138 9, 148 7',
    rows: [
      {
        code: 'CHN-01',
        badge: 'Produk',
        name: 'Validasi → PRD → UI',
        detail: 'Konteks produk mengalir antar 3 tahap',
        metric: 'Carry-forward',
        accentColor: '#0EA5E9',
      },
      {
        code: 'CHN-02',
        badge: 'Riset',
        name: 'Jurnal → Sintesis → Naskah',
        detail: 'Anti-halusinasi hingga draf presentasi',
        metric: 'Tersinkron',
        accentColor: '#8B5CF6',
      },
      {
        code: 'CHN-03',
        badge: 'GitHub',
        name: 'Impor & Katalog Lokal',
        detail: 'Tersimpan otomatis di browser Anda',
        metric: '100% Gratis',
        accentColor: '#10B981',
      },
    ],
  },
];

export const TESTIMONIAL_PAIRS: TestimonialPair[] = [
  {
    id: 'set-1',
    left: {
      quote:
        'Dulu setiap desainer di tim kami punya gaya prompt sendiri dan hasilnya selalu berubah-ubah. Setelah memindahkan template audit UI dan modul wcag-ui-auditor ke FlowDeck, waktu review desain turun hampir separuh dengan struktur evaluasi yang jauh lebih tajam.',
      name: 'Nadia Kusuma',
      role: 'Lead Product Designer',
      company: 'Karsa Studio Jakarta',
    },
    center: {
      image: ASSETS.founderPortrait,
      alt: 'Potret Bagas Mahendra, Product Lead & Kreator Alur Kerja AI',
      name: 'Bagas Mahendra',
      role: 'Product Lead · RakitLabs',
    },
    right: {
      quote:
        'Compiler formatnya benar-benar mengubah cara kerja harian saya. Sekali isi variabel, saya bisa langsung pindah dari XML Tags untuk Claude ke .cursorrules atau System/User API—bahkan impor berkas langsung dari repo GitHub kami.',
      name: 'Dimas Pratama',
      role: 'Indie Developer',
      company: 'Pendiri RakitApps',
    },
  },
  {
    id: 'set-2',
    left: {
      quote:
        'Untuk riset tesis dan literatur review, Pipeline Riset & Konten serta modul academic-citation-strict membantu saya menjaga konsistensi ekstraksi jurnal. Lebih dari 40 paper berhasil saya petakan metodologi dan celah risetnya dalam satu pekan.',
      name: 'Rania Wijaya',
      role: 'Peneliti Pascasarjana',
      company: 'Lab Interaksi Manusia-Komputer',
    },
    center: {
      image: ASSETS.designerPortrait,
      alt: 'Potret Clara Santoso, Senior UX Strategist',
      name: 'Clara Santoso',
      role: 'Senior UX Strategist · Studio Loka',
    },
    right: {
      quote:
        'Kami menggunakan katalog prompt terbuka dan modul editorial-indo-writer untuk menyatukan standar copy lintas proyek. Anggota baru bisa langsung menghasilkan draf pertama yang konkret tanpa klise sejak hari pertama bergabung.',
      name: 'Fajar Nugroho',
      role: 'Creative Director',
      company: 'Agensi Ruang Cerita',
    },
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    number: '01',
    question: 'Apakah FlowDeck benar-benar gratis digunakan tanpa langganan?',
    answer:
      'Ya. FlowDeck adalah workspace terbuka dan gratis untuk merancang Master Prompt, merakit modul SKILL.md / .cursorrules / CLAUDE.md, serta menjalankan 2 Pipeline Workflow Berantai langsung di browser Anda tanpa kartu kredit, paywall, maupun kewajiban mendaftar akun.',
  },
  {
    number: '02',
    question: 'Apa perbedaan Format Compiler FlowDeck dengan sekadar menyimpan prompt di catatan biasa?',
    answer:
      'Catatan biasa menyimpan teks statis yang harus disunting ulang setiap kali pindah model. Di FlowDeck, satu Master Prompt terstruktur dikompilasi secara nyata ke 4 sintaks berbeda: Markdown hierarkis untuk Gemini, tag XML semantik untuk Claude, pemisahan SYSTEM/USER untuk GPT API, serta aturan agen YAML .cursorrules.',
  },
  {
    number: '03',
    question: 'Bagaimana cara kerja fitur Import dari GitHub?',
    answer:
      'Cukup tempelkan tautan berkas Markdown publik dari GitHub (URL blob standar maupun URL raw.githubusercontent.com). FlowDeck otomatis mengonversi tautan ke raw, mengurai YAML frontmatter (name, description, triggers), mendeteksi placeholder {{variabel}}, dan menampilkan pratinjau langsung sebelum Anda menyimpannya ke katalog lokal.',
  },
  {
    number: '04',
    question: 'Di mana prompt kustom, skill buatan sendiri, dan hasil impor saya disimpan?',
    answer:
      'Seluruh prompt kustom, modul skill tambahan, hasil impor GitHub, dan daftar favorit disimpan secara lokal di localStorage browser Anda sehingga tetap aman saat halaman dimuat ulang. Anda juga dapat membersihkannya kapan saja lewat tombol Reset Katalog Lokal.',
  },
  {
    number: '05',
    question: 'Apakah saya perlu memasukkan API key untuk menjalankan FlowDeck?',
    answer:
      'Tidak perlu. Seluruh fitur Format Compiler 4-mode, 16+ Master Prompt, 14 modul Skill AI, 2 Pipeline Workflow Berantai, hingga ekspor file .md/.cursorrules berjalan 100% di sisi klien tanpa API key maupun kredensial tambahan.',
  },
];
