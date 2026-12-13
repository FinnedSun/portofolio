'use client'

import { useEffect, useState } from 'react'
import type { Locale } from '@/lib/i18n/locales'

interface SectionRailProps {
  locale: Locale
}

const SECTIONS = [
  { id: 'top', en: 'NOW', idLabel: 'SEKARANG' },
  { id: 'work', en: 'WORK', idLabel: 'KARYA' },
  { id: 'about', en: 'EXPERIENCE', idLabel: 'PENGALAMAN' },
  { id: 'articles', en: 'ARTICLES', idLabel: 'ARTIKEL' },
  { id: 'contact', en: 'CONTACT', idLabel: 'KONTAK' },
] as const

export function SectionRail({ locale }: SectionRailProps) {
  const [active, setActive] = useState<string>('top')

  useEffect(() => {
    const observers: IntersectionObserver[] = []
    for (const sec of SECTIONS) {
      const el = document.getElementById(sec.id)
      if (!el) continue
      const obs = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) setActive(sec.id)
          }
        },
        { rootMargin: '-30% 0px -55% 0px' },
      )
      obs.observe(el)
      observers.push(obs)
    }
    return () => observers.forEach((o) => o.disconnect())
  }, [])

  return (
    <nav
      aria-label="Sections"
      className="fixed left-6 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-3 xl:flex"
    >
      {SECTIONS.map((sec) => {
        const isActive = active === sec.id
        return (
          <a
            key={sec.id}
            href={`#${sec.id}`}
            className={`group flex items-center gap-2 font-mono text-[11px] tracking-wider transition-colors ${
              isActive ? 'text-[var(--accent)]' : 'text-[#9499A3] hover:text-[#EAECEF]'
            }`}
          >
            <span
              className={`block h-[2px] transition-all ${
                isActive ? 'w-4 bg-[var(--accent)]' : 'w-1.5 bg-[#26292E] group-hover:w-3'
              }`}
              aria-hidden="true"
            />
            <span>{locale === 'id' ? sec.idLabel : sec.en}</span>
          </a>
        )
      })}
    </nav>
  )
}
