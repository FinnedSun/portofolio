import { Languages } from 'lucide-react'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { detectFallback, type Locale } from '@/lib/i18n/locales'

interface FallbackBadgeProps {
  locale: Locale
  isFallback?: boolean
  docLocale?: string
  doc?: { _localeFallback?: boolean }
  className?: string
}

export function FallbackBadge({
  locale,
  isFallback = false,
  docLocale,
  doc,
  className = '',
}: FallbackBadgeProps) {
  const shouldShow = isFallback || Boolean(doc?._localeFallback) || detectFallback(locale, docLocale, doc)
  if (!shouldShow) return null

  const dict = getDictionary(locale)

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border border-[#26292E] bg-[#181A1D] px-2.5 py-0.5 font-mono text-[11px] text-[#9499A3] ${className}`.trim()}
    >
      <Languages className="h-3 w-3 text-[#38BDF8]" aria-hidden="true" />
      <span>{dict.common.fallbackBadge}</span>
    </span>
  )
}
