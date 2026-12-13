import Link from 'next/link'
import type { Dictionary } from '@/lib/i18n/dictionaries'
import type { Locale } from '@/lib/i18n/locales'
import { LanguageDropdown } from './LanguageDropdown'

interface HeaderProps {
  locale: Locale
  dict: Dictionary
}

export function Header({ locale, dict }: HeaderProps) {
  const navItems = [
    { href: `/${locale}/projects`, label: dict.nav.projects },
    { href: `/${locale}/articles`, label: dict.nav.articles },
    { href: `/${locale}#about`, label: dict.nav.about },
    { href: `/${locale}#contact`, label: dict.nav.contact },
  ]

  return (
    <header className="sticky top-0 z-40 border-b border-[#26292E] bg-[#111214]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-6">
        <Link
          href={`/${locale}`}
          className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[#EAECEF] transition-colors hover:text-[var(--accent)]"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#26292E] bg-[#181A1D] p-1.5 text-[var(--accent)] transition-colors">
            <svg viewBox="0 0 256 256" fill="currentColor" className="h-full w-full" aria-hidden="true">
              <path d="M 32 152 A 96 96 0 0 1 224 152 Z" />
              <rect x="32" y="180" width="192" height="32" rx="4" />
            </svg>
          </span>
          <span className="hidden sm:inline">Rayhan Agung</span>
        </Link>

        <div className="flex items-center gap-6">
          <nav aria-label="Main navigation" className="flex items-center gap-5 text-sm">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-[#9499A3] transition-colors hover:text-[#EAECEF]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <LanguageDropdown locale={locale} label={dict.language.label} />
        </div>
      </div>
    </header>
  )
}
