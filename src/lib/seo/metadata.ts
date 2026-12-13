import type { Locale } from '@/lib/i18n/locales'

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'https://web-production-eb453186.up.railway.app').replace(
    /\/+$/,
    '',
  )
}

export function buildAlternates(locale: Locale, path = '') {
  return {
    canonical: `/${locale}${path}`,
    languages: {
      en: `/en${path}`,
      id: `/id${path}`,
      'x-default': `/en${path}`,
    },
  }
}
