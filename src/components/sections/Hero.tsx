import { ArrowRight, Download, Mail } from 'lucide-react'
import Link from 'next/link'
import { ParallaxPortrait } from '@/components/motion/ParallaxPortrait'
import type { Dictionary } from '@/lib/i18n/dictionaries'
import type { Locale } from '@/lib/i18n/locales'
import type { SiteSettingsData } from '@/lib/queries/portfolio'

interface HeroProps {
  settings: SiteSettingsData
  locale: Locale
  dict: Dictionary
}

export function Hero({ settings, locale, dict }: HeroProps) {
  return (
    <section className="border-b border-[#26292E] bg-[#111214]">
      <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-12 px-6 py-16 md:grid-cols-[1fr_auto] md:py-24">
        <div className="space-y-6">
          {settings.availabilityBadge ? (
            <div className="inline-flex items-center gap-2 rounded-full border border-[#26292E] bg-[#181A1D] px-3 py-1 text-xs font-medium text-[#9499A3]">
              <span className="h-2 w-2 rounded-full bg-[#38BDF8]" aria-hidden="true" />
              <span>{settings.availabilityBadge}</span>
            </div>
          ) : null}

          <div className="space-y-3">
            <p className="font-mono text-xs uppercase tracking-widest text-[#38BDF8]">
              {settings.roleTitle}
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-[#EAECEF] sm:text-5xl">
              {settings.heroHeadline}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#9499A3] sm:text-lg">
              {settings.heroSubheadline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href={`/${locale}/projects`}
              className="inline-flex items-center gap-2 rounded-md bg-[#EAECEF] px-4 py-2.5 text-sm font-medium text-[#111214] transition-colors hover:bg-[#38BDF8]"
            >
              <span>{dict.home.hero.viewProjects}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <a
              href={`mailto:${settings.email}`}
              className="inline-flex items-center gap-2 rounded-md border border-[#26292E] bg-[#181A1D] px-4 py-2.5 text-sm font-medium text-[#EAECEF] transition-colors hover:border-[#38BDF8]/60 hover:text-[#38BDF8]"
            >
              <Mail className="h-4 w-4 text-[#9499A3]" aria-hidden="true" />
              <span>{dict.home.hero.contactMe}</span>
            </a>

            {settings.cvFileUrl ? (
              <a
                href={settings.cvFileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-[#26292E] bg-transparent px-4 py-2.5 text-sm font-medium text-[#9499A3] transition-colors hover:border-[#38BDF8]/60 hover:text-[#EAECEF]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{dict.home.hero.downloadCv}</span>
              </a>
            ) : null}
          </div>
        </div>

        <div className="flex justify-start md:justify-end">
          <ParallaxPortrait
            src={settings.portraitImageUrl}
            alt={settings.heroHeadline}
            className="w-64 sm:w-72 md:w-80"
          />
        </div>
      </div>
    </section>
  )
}
