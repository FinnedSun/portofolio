import type { Locale } from './locales'

const dictionaries = {
  en: {
    nav: {
      projects: 'Projects',
      articles: 'Articles',
      about: 'About',
      contact: 'Contact',
    },
    language: {
      label: 'Language',
      en: 'EN',
      id: 'ID',
    },
    footer: {
      tagline: 'Backend & AI Engineer',
      copyEmail: 'Copy email',
      copied: 'Copied',
      rights: 'All rights reserved.',
    },
    common: {
      fallbackBadge: 'Available in ID',
    },
    projects: {
      eyebrow: 'Portfolio',
      title: 'Projects & Case Studies',
      subtitle:
        'Production web platforms, cybersecurity portals, AI/ML pipelines, and government systems.',
      backToProjects: 'Back to projects',
      allCategories: 'All',
      empty: 'No published projects match this filter yet.',
      caseStudy: 'Case Study',
      liveDemo: 'Live Demo',
      sourceCode: 'Source Code',
      privateRepo: 'Private Repo',
      techStack: 'Tech Stack',
      gallery: 'Gallery',
      caseStudyEmpty: 'Case study details are being prepared.',
    },
    articles: {
      eyebrow: 'Writing',
      title: 'Technical Articles',
      subtitle: 'Notes on backend architecture, AI systems, and modern web engineering.',
      backToArticles: 'Back to articles',
      allTags: 'All topics',
      empty: 'No published articles match this topic yet.',
      minRead: 'min read',
      publishedOn: 'Published',
      readMore: 'Read article',
    },
    home: {
      hero: {
        viewProjects: 'View projects',
        contactMe: 'Get in touch',
        downloadCv: 'Download CV',
      },
      selectedWork: {
        eyebrow: 'Selected Work',
        title: 'Featured Projects',
        subtitle:
          'Production web platforms, cybersecurity portals, and data-driven applications.',
        viewAll: 'All projects',
        caseStudy: 'Case Study',
        liveDemo: 'Live Demo',
        privateRepo: 'Private Repo',
        empty: 'Published projects will appear here soon.',
        categories: {
          fullstack: 'Fullstack',
          'ai-data': 'AI & Data',
          government: 'Government',
          frontend: 'Frontend',
        },
      },
      about: {
        eyebrow: 'About & Experience',
        title: 'Background & Timeline',
      },
      experience: {
        present: 'Present',
      },
      skills: {
        eyebrow: 'Capabilities',
        title: 'Skills & Certifications',
        categories: {
          'languages-frameworks': 'Languages & Frameworks',
          'databases-tools': 'Databases & Tools',
          'core-competencies': 'Core Competencies',
        },
        certificatesTitle: 'Certifications',
        issued: 'Issued',
        expires: 'Valid until',
        verifyCredential: 'Credential',
      },
      articles: {
        eyebrow: 'Writing',
        title: 'Latest Articles',
        subtitle: 'Notes on backend architecture, AI systems, and web engineering.',
        viewAll: 'All articles',
        readMore: 'Read article',
        minRead: 'min read',
        empty: 'Technical articles are coming soon.',
      },
      contact: {
        eyebrow: 'Contact',
        title: 'Let’s build something reliable.',
        subtitle:
          'Open to software engineering roles, backend & AI collaborations, and technical consulting.',
        emailCta: 'Send an email',
        linkedinCta: 'LinkedIn',
        githubCta: 'GitHub',
      },
    },
  },
  id: {
    nav: {
      projects: 'Proyek',
      articles: 'Artikel',
      about: 'Tentang',
      contact: 'Kontak',
    },
    language: {
      label: 'Bahasa',
      en: 'EN',
      id: 'ID',
    },
    footer: {
      tagline: 'Backend & AI Engineer',
      copyEmail: 'Salin email',
      copied: 'Tersalin',
      rights: 'Hak cipta dilindungi.',
    },
    common: {
      fallbackBadge: 'Tersedia dalam EN',
    },
    projects: {
      eyebrow: 'Portofolio',
      title: 'Proyek & Studi Kasus',
      subtitle:
        'Platform web produksi, portal keamanan siber, pipeline AI/ML, dan sistem pemerintahan.',
      backToProjects: 'Kembali ke proyek',
      allCategories: 'Semua',
      empty: 'Belum ada proyek terpublikasi untuk filter ini.',
      caseStudy: 'Studi Kasus',
      liveDemo: 'Demo Langsung',
      sourceCode: 'Kode Sumber',
      privateRepo: 'Repo Privat',
      techStack: 'Teknologi',
      gallery: 'Galeri',
      caseStudyEmpty: 'Detail studi kasus sedang disiapkan.',
    },
    articles: {
      eyebrow: 'Tulisan',
      title: 'Artikel Teknis',
      subtitle: 'Catatan seputar arsitektur backend, sistem AI, dan rekayasa web modern.',
      backToArticles: 'Kembali ke artikel',
      allTags: 'Semua topik',
      empty: 'Belum ada artikel terpublikasi untuk topik ini.',
      minRead: 'mnt baca',
      publishedOn: 'Diterbitkan',
      readMore: 'Baca artikel',
    },
    home: {
      hero: {
        viewProjects: 'Lihat proyek',
        contactMe: 'Hubungi saya',
        downloadCv: 'Unduh CV',
      },
      selectedWork: {
        eyebrow: 'Karya Pilihan',
        title: 'Proyek Unggulan',
        subtitle:
          'Platform web produksi, portal keamanan siber, dan aplikasi berbasis data.',
        viewAll: 'Semua proyek',
        caseStudy: 'Studi Kasus',
        liveDemo: 'Demo Langsung',
        privateRepo: 'Repo Privat',
        empty: 'Proyek yang dipublikasikan akan tampil di sini.',
        categories: {
          fullstack: 'Fullstack',
          'ai-data': 'AI & Data',
          government: 'Pemerintahan',
          frontend: 'Frontend',
        },
      },
      about: {
        eyebrow: 'Tentang & Pengalaman',
        title: 'Latar Belakang & Linimasa',
      },
      experience: {
        present: 'Sekarang',
      },
      skills: {
        eyebrow: 'Kapabilitas',
        title: 'Keahlian & Sertifikasi',
        categories: {
          'languages-frameworks': 'Bahasa & Framework',
          'databases-tools': 'Basis Data & Perkakas',
          'core-competencies': 'Kompetensi Inti',
        },
        certificatesTitle: 'Sertifikasi',
        issued: 'Diterbitkan',
        expires: 'Berlaku hingga',
        verifyCredential: 'Kredensial',
      },
      articles: {
        eyebrow: 'Tulisan',
        title: 'Artikel Terbaru',
        subtitle: 'Catatan seputar arsitektur backend, sistem AI, dan rekayasa web.',
        viewAll: 'Semua artikel',
        readMore: 'Baca artikel',
        minRead: 'mnt baca',
        empty: 'Artikel teknis akan segera hadir.',
      },
      contact: {
        eyebrow: 'Kontak',
        title: 'Mari bangun sistem yang andal.',
        subtitle:
          'Terbuka untuk posisi software engineering, kolaborasi backend & AI, dan konsultasi teknis.',
        emailCta: 'Kirim email',
        linkedinCta: 'LinkedIn',
        githubCta: 'GitHub',
      },
    },
  },
} as const satisfies Record<Locale, unknown>

export type Dictionary = (typeof dictionaries)[Locale]

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale]
}
