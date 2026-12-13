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
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
        <Link
          href={`/${locale}`}
          className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[#EAECEF] transition-colors hover:text-[#38BDF8]"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#26292E] bg-[#181A1D] font-mono text-xs font-semibold text-[#38BDF8]">
            RA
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
