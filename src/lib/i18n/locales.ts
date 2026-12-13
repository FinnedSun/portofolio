export const SUPPORTED_LOCALES = ['en', 'id'] as const

export type Locale = (typeof SUPPORTED_LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'en'

export const LOCALE_COOKIE_NAME = 'NEXT_LOCALE'
export const LOCALE_AUTO_COOKIE_NAME = 'NEXT_LOCALE_AUTO'

const GEO_COUNTRY_HEADERS = [
  'cf-ipcountry',
  'x-vercel-ip-country',
  'x-country-code',
  'x-geo-country',
  'cloudfront-viewer-country',
  'fastly-country-code',
  'fly-client-country',
] as const

const INDONESIA_TIMEZONES = new Set([
  'Asia/Jakarta',
  'Asia/Pontianak',
  'Asia/Makassar',
  'Asia/Ujung_Pandang',
  'Asia/Jayapura',
])

export function isSupportedLocale(value: string): value is Locale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value)
}

export function isIndonesianTimezone(timeZone?: string | null): boolean {
  if (!timeZone) return false
  return INDONESIA_TIMEZONES.has(timeZone.trim())
}

export function detectCountryFromHeaders(headers: Pick<Headers, 'get'>): string | null {
  for (const headerName of GEO_COUNTRY_HEADERS) {
    const raw = headers.get(headerName)?.trim().toUpperCase()
    if (raw && /^[A-Z]{2}$/.test(raw) && raw !== 'XX' && raw !== 'T1') {
      return raw
    }
  }
  return null
}

export function negotiateRequestLocale(options: {
  cookieLocale?: string | null
  countryCode?: string | null
  acceptLanguage?: string | null
}): Locale {
  const cookieLocale = options.cookieLocale?.trim().toLowerCase()
  if (cookieLocale && isSupportedLocale(cookieLocale)) {
    return cookieLocale
  }

  const country = options.countryCode?.trim().toUpperCase()
  if (country === 'ID') {
    return 'id'
  }
  if (country && /^[A-Z]{2}$/.test(country) && country !== 'XX' && country !== 'T1') {
    return 'en'
  }

  return negotiateLocale(options.acceptLanguage)
}

export function negotiateLocale(acceptLanguage?: string | null): Locale {
  if (!acceptLanguage) return DEFAULT_LOCALE

  const preferences = acceptLanguage
    .split(',')
    .map((part) => {
      const [tag, ...params] = part.trim().split(';')
      const qParam = params.find((p) => p.trim().startsWith('q='))
      const q = qParam ? Number.parseFloat(qParam.trim().slice(2)) : 1
      return {
        lang: tag.trim().toLowerCase().split('-')[0],
        q: Number.isNaN(q) ? 0 : q,
      }
    })
    .filter((entry) => entry.lang.length > 0 && entry.q > 0)
    .sort((a, b) => b.q - a.q)

  for (const { lang } of preferences) {
    if (isSupportedLocale(lang)) {
      return lang
    }
  }

  return DEFAULT_LOCALE
}

export function resolveLocale(pathname: string, acceptLanguage?: string | null): Locale {
  const firstSegment = pathname.split('/')[1] ?? ''
  if (isSupportedLocale(firstSegment)) {
    return firstSegment
  }
  return negotiateLocale(acceptLanguage)
}

export function detectFallback<T extends { _localeFallback?: boolean }>(
  requestedLocale: Locale,
  docLocale?: string,
  _doc?: T,
): boolean {
  return Boolean(docLocale && docLocale !== requestedLocale)
}
