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
  },
} as const satisfies Record<Locale, unknown>

export type Dictionary = (typeof dictionaries)[Locale]

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale]
}
