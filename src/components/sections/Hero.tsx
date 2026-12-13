import { ArrowRight, Download, Mail } from 'lucide-react'
import Link from 'next/link'
import { GreetingTicker } from '@/components/motion/GreetingTicker'
import { ParallaxPortrait } from '@/components/motion/ParallaxPortrait'
import type { Dictionary } from '@/lib/i18n/dictionaries'
import type { Locale } from '@/lib/i18n/locales'
import type { SiteSettingsData } from '@/lib/queries/portfolio'

interface HeroProps {
  settings: SiteSettingsData
  locale: Locale
  dict: Dictionary
}

const TRAIT_CHIPS_EN = [
  { label: 'Next.js & TypeScript', tilt: '-rotate-1' },
  { label: 'Neon Postgres', tilt: 'rotate-1' },
  { label: 'Data Pipelines', tilt: '-rotate-1' },
  { label: 'Cybersecurity', tilt: 'rotate-1' },
  { label: 'AI & MCP', tilt: '-rotate-1' },
]

const TRAIT_CHIPS_ID = [
  { label: 'Next.js & TypeScript', tilt: '-rotate-1' },
  { label: 'Neon Postgres', tilt: 'rotate-1' },
  { label: 'Pipeline Data', tilt: '-rotate-1' },
  { label: 'Keamanan Siber', tilt: 'rotate-1' },
  { label: 'AI & MCP', tilt: '-rotate-1' },
]

export function Hero({ settings, locale, dict }: HeroProps) {
  const chips = locale === 'id' ? TRAIT_CHIPS_ID : TRAIT_CHIPS_EN

  return (
    <section id="top" className="border-b border-[#26292E]/80">
      <div className="mx-auto max-w-4xl px-6 py-14 md:py-20">
        <div className="mb-8 flex flex-wrap items-center gap-3">
          <GreetingTicker locale={locale} />
          {settings.availabilityBadge ? (
            <span className="inline-flex items-center gap-2 rounded border border-[#26292E] bg-[#181A1D] px-3 py-1.5 font-mono text-xs text-[#9499A3]">
              <span>{settings.availabilityBadge}</span>
            </span>
          ) : null}
        </div>

        <div className="grid grid-cols-1 items-start gap-10 md:grid-cols-[1fr_220px]">
          <div className="space-y-5">
            <h1 className="text-3xl font-bold leading-[1.12] tracking-tight text-[#EAECEF] sm:text-5xl">
              {locale === 'id' ? (
                <>
                  Saya Rayhan. Full-Stack Developer{' '}
                  <span className="font-editorial-italic font-normal text-[var(--accent)]">
                    yang membangun pipeline data tangguh, sistem keamanan siber, dan aplikasi web siap AI.
                  </span>
                </>
              ) : (
                <>
                  I&apos;m Rayhan. A Full-Stack Developer{' '}
                  <span className="font-editorial-italic font-normal text-[var(--accent)]">
                    who builds resilient data pipelines, cybersecurity systems, and ships AI-ready web apps.
                  </span>
                </>
              )}
            </h1>

            <p className="font-mono text-xs tracking-wide text-[#9499A3]">
              |—— Diskominfotik Sumbar (2025) · S1 Information Systems (2022–2026) ——|
            </p>

            <p className="max-w-xl text-sm leading-relaxed text-[#9499A3] sm:text-base">
              {settings.heroSubheadline}
            </p>

            <ul className="flex flex-wrap gap-2.5 pt-1" aria-label="Core traits">
              {chips.map((chip) => (
                <li
                  key={chip.label}
                  className={`${chip.tilt} rounded border border-[#26292E] bg-[#181A1D] px-2.5 py-1 font-mono text-[11px] text-[#EAECEF] transition-all duration-200 hover:rotate-0 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[var(--accent)]`}
                >
                  {chip.label}
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-3 pt-3 font-mono text-xs">
              <Link
                href={`/${locale}/projects`}
                className="inline-flex items-center gap-2 rounded bg-[var(--accent)] px-4 py-2.5 font-semibold text-[#111214] transition-opacity hover:opacity-90"
              >
                <span>{dict.home.hero.viewProjects}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>

              <a
                href={`mailto:${settings.email}`}
                className="inline-flex items-center gap-2 rounded border border-[#26292E] bg-[#181A1D] px-4 py-2.5 font-medium text-[#EAECEF] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <Mail className="h-3.5 w-3.5 text-[#9499A3]" aria-hidden="true" />
                <span>{dict.home.hero.contactMe}</span>
              </a>

              {settings.cvFileUrl ? (
                <a
                  href={settings.cvFileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded border border-[#26292E] bg-transparent px-4 py-2.5 font-medium text-[#9499A3] transition-colors hover:border-[var(--accent)] hover:text-[#EAECEF]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{dict.home.hero.downloadCv}</span>
                </a>
              ) : null}
            </div>
          </div>

          <div className="relative mx-auto w-52 md:mx-0 md:w-[220px]">
            <div
              aria-hidden="true"
              className="absolute inset-0 translate-x-1.5 translate-y-1.5 rounded bg-[var(--accent)]/80"
            />
            <div className="relative rounded border border-[#26292E] bg-[#181A1D]">
              <span
                className="pixel-tape !left-1/2 !-translate-x-1/2"
                aria-hidden="true"
              />
              <ParallaxPortrait
                src={settings.portraitImageUrl}
                alt={settings.heroHeadline}
                className="w-full"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
