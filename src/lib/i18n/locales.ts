export const SUPPORTED_LOCALES = ['en', 'id'] as const

export type Locale = (typeof SUPPORTED_LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'en'

export function isSupportedLocale(value: string): value is Locale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value)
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
