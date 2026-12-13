export type SeedLocale = 'en' | 'id'

export interface LexicalTextNode {
  type: 'text'
  detail: number
  format: number
  mode: 'normal'
  style: string
  text: string
  version: 1
}

export interface LexicalHeadingNode {
  type: 'heading'
  tag: 'h2' | 'h3'
  children: LexicalTextNode[]
  direction: 'ltr'
  format: ''
  indent: 0
  version: 1
}

export interface LexicalParagraphNode {
  type: 'paragraph'
  children: LexicalTextNode[]
  direction: 'ltr'
  format: ''
  indent: 0
  textFormat: 0
  textStyle: ''
  version: 1
}

export interface LexicalEditorState {
  root: {
    type: 'root'
    children: Array<LexicalHeadingNode | LexicalParagraphNode>
    direction: 'ltr'
    format: ''
    indent: 0
    version: 1
  }
}

export interface CaseStudySection {
  heading: string
  body: string
}

function createTextNode(text: string): LexicalTextNode {
  return {
    type: 'text',
    detail: 0,
    format: 0,
    mode: 'normal',
    style: '',
    text,
    version: 1,
  }
}

export function buildCaseStudyLexical(sections: CaseStudySection[]): LexicalEditorState {
  return {
    root: {
      type: 'root',
      children: sections.flatMap((section) => [
        {
          type: 'heading' as const,
          tag: 'h2' as const,
          children: [createTextNode(section.heading)],
          direction: 'ltr' as const,
          format: '' as const,
          indent: 0 as const,
          version: 1 as const,
        },
        {
          type: 'paragraph' as const,
          children: [createTextNode(section.body)],
          direction: 'ltr' as const,
          format: '' as const,
          indent: 0 as const,
          textFormat: 0 as const,
          textStyle: '' as const,
          version: 1 as const,
        },
      ]),
      direction: 'ltr',
      format: '',
      indent: 0,
      version: 1,
    },
  }
}

export interface SeedProject {
  slug: string
  category: 'fullstack' | 'ai-data' | 'government' | 'frontend'
  featured: boolean
  displayOrder: number
  techStack: string[]
  liveUrl: string | null
  repoUrl: string | null
  isPrivateRepo: boolean
  locales: Record<
    SeedLocale,
    {
      title: string
      summary: string
      caseStudyContent: LexicalEditorState
    }
  >
}

export interface SeedExperience {
  startDate: string
  endDate: string
  isCurrent: boolean
  displayOrder: number
  locales: Record<
    SeedLocale,
    {
      role: string
      organization: string
      location: string
      highlights: string[]
    }
  >
}

export interface SeedCertificate {
  issuedDate: string
  expiryDate: string
  displayOrder: number
  locales: Record<
    SeedLocale,
    {
      title: string
      issuer: string
    }
  >
}

export interface SeedSkill {
  name: string
  category: 'languages-frameworks' | 'databases-tools' | 'core-competencies'
  displayOrder: number
}

export interface SeedSiteSettings {
  email: string
  linkedinUrl: string
  githubUrl: string
  locales: Record<
    SeedLocale,
    {
      heroHeadline: string
      heroSubheadline: string
      roleTitle: string
      aboutBio: string
      availabilityBadge: string
    }
  >
}

export const SEED_SITE_SETTINGS: SeedSiteSettings = {
  email: 'rayhanagungmaulana.04@gmail.com',
  linkedinUrl: 'https://www.linkedin.com/in/rayhan-agung-134448188/',
  githubUrl: 'https://github.com/FinnedSun',
  locales: {
    en: {
      heroHeadline: 'Rayhan Agung Maulana',
      heroSubheadline:
        'Full-Stack Developer building secure web platforms, data pipelines, and clear interfaces.',
      roleTitle: 'Full-Stack Developer',
      aboutBio:
        'Dedicated Full-Stack Developer with hands-on experience designing web-based systems for government institutions and modern product teams. Proficient in Next.js, TypeScript, Node.js, PostgreSQL, and the MERN stack.',
      availabilityBadge: 'Open to Software Engineering roles',
    },
    id: {
      heroHeadline: 'Rayhan Agung Maulana',
      heroSubheadline:
        'Pengembang Full-Stack yang membangun platform web aman, pipeline data, dan antarmuka yang ringkas.',
      roleTitle: 'Pengembang Full-Stack',
      aboutBio:
        'Pengembang Full-Stack berdedikasi dengan pengalaman langsung merancang sistem berbasis web untuk instansi pemerintah maupun tim produk modern. Terampil menggunakan Next.js, TypeScript, Node.js, PostgreSQL, dan stack MERN.',
      availabilityBadge: 'Terbuka untuk posisi Software Engineering',
    },
  },
}

const SKILL_GROUPS: Array<{
  category: SeedSkill['category']
  items: string[]
}> = [
  {
    category: 'languages-frameworks',
    items: [
      'JavaScript',
      'TypeScript',
      'Python',
      'React.js',
      'Next.js',
      'Node.js',
      'React Native',
      'HTML',
    ],
  },
  {
    category: 'databases-tools',
    items: ['PostgreSQL', 'MongoDB', 'Express.js', 'SQL', 'Microsoft Office'],
  },
  {
    category: 'core-competencies',
    items: [
      'Full-Stack Web Development',
      'Modern API Integration',
      'Cybersecurity Systems',
    ],
  },
]

export const SEED_SKILLS: SeedSkill[] = SKILL_GROUPS.flatMap((group) =>
  group.items.map((name) => ({ name, category: group.category })),
).map((skill, index) => ({
  ...skill,
  displayOrder: index + 1,
}))

export const SEED_EXPERIENCES: SeedExperience[] = [
  {
    startDate: '2025-05-01T00:00:00.000Z',
    endDate: '2025-06-30T00:00:00.000Z',
    isCurrent: false,
    displayOrder: 1,
    locales: {
      en: {
        role: 'Full-Stack Developer',
        organization:
          'Department of Communication, Informatics and Statistics (Diskominfotik) West Sumatra',
        location: 'Padang, West Sumatra, Indonesia',
        highlights: [
          'Built the CSIRT West Sumatra website with a 2-developer team, handling both front-end and back-end.',
          'Developed public incident-reporting and cybersecurity education pages, enabling citizens to report issues to authorities.',
          'Created an events page for Diskominfotik programs, improving public access to agency activities.',
        ],
      },
      id: {
        role: 'Pengembang Full-Stack',
        organization:
          'Dinas Komunikasi, Informatika dan Statistik (Diskominfotik) Sumatera Barat',
        location: 'Padang, Sumatera Barat, Indonesia',
        highlights: [
          'Membangun situs web CSIRT Sumatera Barat bersama tim 2 pengembang, menangani front-end maupun back-end.',
          'Mengembangkan halaman pelaporan insiden publik dan edukasi keamanan siber agar masyarakat dapat melapor kepada pihak berwenang.',
          'Membuat halaman agenda kegiatan untuk program Diskominfotik guna meningkatkan akses publik terhadap aktivitas dinas.',
        ],
      },
    },
  },
  {
    startDate: '2022-07-01T00:00:00.000Z',
    endDate: '2026-08-31T00:00:00.000Z',
    isCurrent: false,
    displayOrder: 2,
    locales: {
      en: {
        role: "Bachelor's Degree in Information Systems",
        organization: 'Universitas Putra Indonesia YPTK Padang',
        location: 'Padang, West Sumatra, Indonesia',
        highlights: [
          'Relevant coursework: Web Programming, Advanced Web Programming, Web Design, Database Design, Software Engineering, Object-Oriented Programming, Algorithms & Programming I-II, Data Structures, Mobile Programming I-II, Cloud Computing, Software Testing & Implementation.',
          'Complementary coursework: Human-Computer Interaction, Introduction to Artificial Intelligence, Data Mining, Business Intelligence, Internet of Things.',
        ],
      },
      id: {
        role: 'Sarjana Sistem Informasi (S1)',
        organization: 'Universitas Putra Indonesia YPTK Padang',
        location: 'Padang, Sumatera Barat, Indonesia',
        highlights: [
          'Mata kuliah inti: Pemrograman Web, Pemrograman Web Lanjut, Desain Web, Desain Basis Data, Rekayasa Perangkat Lunak, Pemrograman Berorientasi Objek, Algoritma & Pemrograman I-II, Struktur Data, Pemrograman Mobile I-II, Komputasi Awan, Pengujian & Implementasi Perangkat Lunak.',
          'Mata kuliah pendukung: Interaksi Manusia dan Komputer, Pengantar Kecerdasan Buatan, Data Mining, Business Intelligence, Internet of Things.',
        ],
      },
    },
  },
]

export const SEED_CERTIFICATES: SeedCertificate[] = [
  {
    issuedDate: '2024-02-01T00:00:00.000Z',
    expiryDate: '2026-02-28T00:00:00.000Z',
    displayOrder: 1,
    locales: {
      en: {
        title: 'Alibaba Cloud Certification',
        issuer: 'Alibaba Cloud',
      },
      id: {
        title: 'Sertifikasi Alibaba Cloud',
        issuer: 'Alibaba Cloud',
      },
    },
  },
]

export const SEED_PROJECTS: SeedProject[] = [
  {
    slug: 'formasi-cpns',
    category: 'ai-data',
    featured: true,
    displayOrder: 1,
    techStack: ['Bun', 'TypeScript', 'Drizzle ORM', 'Neon Postgres', 'Neon Object Storage'],
    liveUrl: null,
    repoUrl: null,
    isPrivateRepo: true,
    locales: {
      en: {
        title: 'Formasi CPNS',
        summary:
          'Data pipeline and AI CV analyzer matching civil-service vacancy formations with candidate qualifications using Bun, TypeScript, Drizzle, and Neon.',
        caseStudyContent: buildCaseStudyLexical([
          {
            heading: 'Problem',
            body: 'Prospective CPNS applicants struggle to filter thousands of agency formations across education requirements, locations, and quota rules.',
          },
          {
            heading: 'Architecture',
            body: 'Built an ingestion pipeline in Bun and TypeScript storing structured formation records in Neon Postgres via Drizzle ORM, paired with object storage for CV parsing and semantic eligibility matching.',
          },
          {
            heading: 'Role & Outcome',
            body: 'Designed the database schema, ETL normalization jobs, and CV analysis workflow in a private codebase to turn raw vacancy documents into fast, filterable candidate matches.',
          },
        ]),
      },
      id: {
        title: 'Formasi CPNS',
        summary:
          'Pipeline data dan penganalisis CV berbasis AI untuk mencocokkan formasi CPNS dengan kualifikasi pelamar menggunakan Bun, TypeScript, Drizzle, dan Neon.',
        caseStudyContent: buildCaseStudyLexical([
          {
            heading: 'Permasalahan',
            body: 'Pelamar CPNS kesulitan menyaring ribuan formasi instansi berdasarkan kualifikasi pendidikan, penempatan, dan aturan kuota yang tersebar.',
          },
          {
            heading: 'Arsitektur',
            body: 'Membangun pipeline ingesti dengan Bun dan TypeScript yang menyimpan data formasi terstruktur di Neon Postgres melalui Drizzle ORM, dilengkapi penyimpanan objek untuk parsing CV dan pencocokan kelayakan.',
          },
          {
            heading: 'Peran & Hasil',
            body: 'Merancang skema basis data, proses normalisasi ETL, serta alur analisis CV pada repositori privat agar dokumen formasi dapat ditelusuri secara cepat dan akurat.',
          },
        ]),
      },
    },
  },
  {
    slug: 'csirt-sumbar',
    category: 'government',
    featured: true,
    displayOrder: 2,
    techStack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Node.js'],
    liveUrl: null,
    repoUrl: null,
    isPrivateRepo: false,
    locales: {
      en: {
        title: 'CSIRT Sumbar',
        summary:
          'Government cybersecurity portal, public incident-reporting workflow, and Diskominfotik events platform built for West Sumatra.',
        caseStudyContent: buildCaseStudyLexical([
          {
            heading: 'Problem',
            body: 'Diskominfotik West Sumatra needed a centralized public portal for citizens and regional institutions to report cybersecurity incidents and access official security advisories.',
          },
          {
            heading: 'Architecture',
            body: 'Implemented full-stack front-end and back-end modules covering public incident intake forms, cybersecurity education pages, and an events listing for agency programs.',
          },
          {
            heading: 'Role & Outcome',
            body: 'Delivered the portal alongside a 2-developer team during May–June 2025, improving public access to Diskominfotik programs and streamlining incident reporting.',
          },
        ]),
      },
      id: {
        title: 'CSIRT Sumbar',
        summary:
          'Portal keamanan siber pemerintah, alur pelaporan insiden publik, dan halaman agenda kegiatan Diskominfotik Sumatera Barat.',
        caseStudyContent: buildCaseStudyLexical([
          {
            heading: 'Permasalahan',
            body: 'Diskominfotik Sumatera Barat membutuhkan portal terpusat bagi masyarakat dan instansi daerah untuk melaporkan insiden keamanan siber serta mengakses edukasi resmi.',
          },
          {
            heading: 'Arsitektur',
            body: 'Mengembangkan modul front-end dan back-end yang mencakup formulir pelaporan insiden publik, halaman edukasi keamanan siber, dan halaman agenda kegiatan dinas.',
          },
          {
            heading: 'Peran & Hasil',
            body: 'Menyelesaikan pembangunan portal bersama tim 2 pengembang pada Mei–Juni 2025, mempermudah akses publik terhadap program Diskominfotik dan pelaporan insiden.',
          },
        ]),
      },
    },
  },
  {
    slug: 'web-tryout',
    category: 'fullstack',
    featured: true,
    displayOrder: 3,
    techStack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Tailwind CSS'],
    liveUrl: null,
    repoUrl: null,
    isPrivateRepo: true,
    locales: {
      en: {
        title: 'Web Tryout',
        summary:
          'Full-stack online exam and tryout platform with timed test sessions, question bank management, and automated scoring.',
        caseStudyContent: buildCaseStudyLexical([
          {
            heading: 'Problem',
            body: 'Exam candidates needed a responsive tryout environment that mirrors real timed test conditions and provides immediate score breakdowns.',
          },
          {
            heading: 'Architecture',
            body: 'Built a full-stack Next.js and PostgreSQL application managing user sessions, question banks, countdown timers, and server-verified answer grading.',
          },
          {
            heading: 'Role & Outcome',
            body: 'Architected the exam runner, scoring logic, and result analytics in a private production repository.',
          },
        ]),
      },
      id: {
        title: 'Web Tryout',
        summary:
          'Platform tryout dan ujian daring full-stack dengan sesi ujian berbatas waktu, manajemen bank soal, dan penilaian otomatis.',
        caseStudyContent: buildCaseStudyLexical([
          {
            heading: 'Permasalahan',
            body: 'Peserta ujian membutuhkan simulasi tryout yang responsif, menyerupai kondisi ujian berbatas waktu, serta langsung menampilkan rincian skor.',
          },
          {
            heading: 'Arsitektur',
            body: 'Membangun aplikasi full-stack Next.js dan PostgreSQL untuk mengelola sesi peserta, bank soal, penghitung waktu mundur, dan penilaian jawaban di sisi server.',
          },
          {
            heading: 'Peran & Hasil',
            body: 'Merancang sistem pengerjaan ujian, logika penilaian, serta ringkasan hasil evaluasi pada repositori privat.',
          },
        ]),
      },
    },
  },
  {
    slug: 'ai-chess',
    category: 'ai-data',
    featured: true,
    displayOrder: 4,
    techStack: ['Next.js', 'TypeScript', 'React.js'],
    liveUrl: 'https://ai-chess-five.vercel.app',
    repoUrl: null,
    isPrivateRepo: false,
    locales: {
      en: {
        title: 'AI Chess',
        summary:
          'Interactive browser chess application featuring legal move validation, board state evaluation, and an AI opponent.',
        caseStudyContent: buildCaseStudyLexical([
          {
            heading: 'Overview',
            body: 'A web-based chess experience allowing players to compete against an AI opponent directly in the browser with clear turn feedback and responsive board interactions.',
          },
          {
            heading: 'Implementation',
            body: 'Implemented deterministic move validation, board evaluation heuristics, and a clean matte interface deployed on Vercel.',
          },
        ]),
      },
      id: {
        title: 'AI Chess',
        summary:
          'Aplikasi catur interaktif berbasis web dengan validasi langkah legal, evaluasi posisi papan, dan lawan AI.',
        caseStudyContent: buildCaseStudyLexical([
          {
            heading: 'Ringkasan',
            body: 'Aplikasi catur berbasis browser yang memungkinkan pengguna bermain melawan lawan AI dengan umpan balik giliran yang jelas dan papan yang responsif.',
          },
          {
            heading: 'Implementasi',
            body: 'Mengimplementasikan validasi langkah deterministik, heuristik evaluasi papan, serta antarmuka bersih yang dideploy di Vercel.',
          },
        ]),
      },
    },
  },
  {
    slug: 'my-tube',
    category: 'frontend',
    featured: true,
    displayOrder: 5,
    techStack: ['React.js', 'JavaScript', 'Modern API Integration'],
    liveUrl: 'https://my-tube-rho.vercel.app',
    repoUrl: null,
    isPrivateRepo: false,
    locales: {
      en: {
        title: 'My-Tube',
        summary:
          'Clean video browsing and streaming web interface integrating external media APIs with category filtering and search.',
        caseStudyContent: buildCaseStudyLexical([
          {
            heading: 'Overview',
            body: 'Built a lightweight video discovery client focused on fast search, structured channel feeds, and distraction-free playback.',
          },
          {
            heading: 'Implementation',
            body: 'Structured reusable React components backed by REST API integration for category feeds, video details, and responsive playback layouts.',
          },
        ]),
      },
      id: {
        title: 'My-Tube',
        summary:
          'Antarmuka web pencarian dan pemutaran video yang terintegrasi dengan API media eksternal, filter kategori, dan pencarian cepat.',
        caseStudyContent: buildCaseStudyLexical([
          {
            heading: 'Ringkasan',
            body: 'Membangun klien penelusuran video ringan yang berfokus pada pencarian cepat, daftar video terstruktur, dan pemutaran yang nyaman.',
          },
          {
            heading: 'Implementasi',
            body: 'Menyusun komponen React modular yang terhubung dengan integrasi REST API untuk feed kategori, detail video, dan tata letak pemutar responsif.',
          },
        ]),
      },
    },
  },
  {
    slug: 'sort-color',
    category: 'frontend',
    featured: true,
    displayOrder: 6,
    techStack: ['JavaScript', 'React.js', 'HTML'],
    liveUrl: 'https://sort-color.vercel.app',
    repoUrl: null,
    isPrivateRepo: false,
    locales: {
      en: {
        title: 'Sort Color',
        summary:
          'Interactive color-sorting puzzle and visual logic web application with smooth state transitions and responsive controls.',
        caseStudyContent: buildCaseStudyLexical([
          {
            heading: 'Overview',
            body: 'An interactive color-sorting puzzle built for instant play in desktop and mobile browsers with crisp visual state feedback.',
          },
          {
            heading: 'Implementation',
            body: 'Modeled container stack rules, move validation, and win-state detection in React with zero-latency client interactions.',
          },
        ]),
      },
      id: {
        title: 'Sort Color',
        summary:
          'Aplikasi web teka-teki pengurutan warna interaktif dengan transisi status yang halus dan kontrol responsif.',
        caseStudyContent: buildCaseStudyLexical([
          {
            heading: 'Ringkasan',
            body: 'Permainan teka-teki pengurutan warna interaktif yang dapat dimainkan langsung di browser desktop maupun seluler.',
          },
          {
            heading: 'Implementasi',
            body: 'Memodelkan aturan tumpukan wadah, validasi perpindahan warna, dan deteksi kemenangan di React dengan interaksi klien yang responsif.',
          },
        ]),
      },
    },
  },
]
