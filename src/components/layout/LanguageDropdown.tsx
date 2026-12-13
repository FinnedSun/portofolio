'use client'

import { Globe } from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { SUPPORTED_LOCALES, isSupportedLocale, type Locale } from '@/lib/i18n/locales'

interface LanguageDropdownProps {
  locale: Locale
  label: string
}

const LOCALE_LABELS: Record<Locale, string> = {
  en: 'EN',
  id: 'ID',
}

export function LanguageDropdown({ locale, label }: LanguageDropdownProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  function switchLocale(target: Locale) {
    setOpen(false)
    if (target === locale) return

    const segments = pathname.split('/')
    if (segments[1] && isSupportedLocale(segments[1])) {
      segments[1] = target
    } else {
      segments.splice(1, 0, target)
    }

    const nextPath = segments.join('/') || `/${target}`
    const search = typeof window !== 'undefined' ? window.location.search : ''
    router.push(`${nextPath}${search}`)
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={label}
        className="inline-flex items-center gap-1.5 rounded-md border border-[#26292E] bg-[#181A1D] px-2.5 py-1.5 text-xs font-medium text-[#EAECEF] transition-colors hover:border-[#38BDF8]/60 hover:text-[#38BDF8]"
      >
        <Globe className="h-3.5 w-3.5 text-[#9499A3]" aria-hidden="true" />
        <span>{LOCALE_LABELS[locale]}</span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-1.5 w-24 overflow-hidden rounded-md border border-[#26292E] bg-[#181A1D] py-1 shadow-lg"
        >
          {SUPPORTED_LOCALES.map((item) => {
            const active = item === locale
            return (
              <button
                key={item}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => switchLocale(item)}
                className={`flex w-full items-center justify-between px-3 py-1.5 text-left text-xs transition-colors ${
                  active
                    ? 'bg-[#26292E]/60 font-semibold text-[#38BDF8]'
                    : 'text-[#EAECEF] hover:bg-[#26292E]/40'
                }`}
              >
                <span>{LOCALE_LABELS[item]}</span>
                {active && <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
