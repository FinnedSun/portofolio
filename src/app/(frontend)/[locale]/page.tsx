import { ArrowUpRight, Mail } from 'lucide-react'
import type { Metadata } from 'next'
import { GitHubIcon, LinkedInIcon } from '@/components/icons/BrandIcons'
import { notFound } from 'next/navigation'
import { GsapProvider } from '@/components/motion/GsapProvider'
import { RevealSection } from '@/components/motion/RevealSection'
import { SectionRail } from '@/components/motion/SectionRail'
import { ExperienceTimeline } from '@/components/sections/ExperienceTimeline'
import { Hero } from '@/components/sections/Hero'
import { LatestArticles } from '@/components/sections/LatestArticles'
import { SelectedWork } from '@/components/sections/SelectedWork'
import { SkillsCertificates } from '@/components/sections/SkillsCertificates'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { isSupportedLocale } from '@/lib/i18n/locales'
import { getHomePageData } from '@/lib/queries/portfolio'
import { buildPersonJsonLd } from '@/lib/seo/jsonLd'
import { buildAlternates } from '@/lib/seo/metadata'

export const revalidate = 60

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!isSupportedLocale(locale)) return {}
  const isId = locale === 'id'
  const title = isId
    ? 'Rayhan Agung Maulana — Full-Stack Developer'
    : 'Rayhan Agung Maulana — Full-Stack Developer'
  const description = isId
    ? 'Portofolio Full-Stack Developer: pipeline data backend, aplikasi Next.js, sistem keamanan siber, studi kasus proyek, dan artikel teknis.'
    : 'Full-Stack Developer portfolio: backend data pipelines, Next.js applications, cybersecurity systems, project case studies, and technical articles.'

  return {
    title: { absolute: title },
    description,
    alternates: buildAlternates(locale),
    openGraph: {
      title,
      description,
      url: `/${locale}`,
      locale: isId ? 'id_ID' : 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  }
}

export default async function LocaleHomePage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params

  if (!isSupportedLocale(locale)) {
    notFound()
  }

  const dict = getDictionary(locale)
  const data = await getHomePageData(locale)
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://rayhanagung.dev'
  const personJsonLd = buildPersonJsonLd(siteUrl)

  return (
    <GsapProvider>
      <SectionRail locale={locale} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personJsonLd).replace(/</g, '\\u003c'),
        }}
      />

      <Hero settings={data.siteSettings} locale={locale} dict={dict} />

      <RevealSection id="work">
        <SelectedWork projects={data.featuredProjects} locale={locale} dict={dict} />
      </RevealSection>

      <RevealSection id="about">
        <ExperienceTimeline
          experiences={data.experiences}
          aboutBio={data.siteSettings.aboutBio}
          locale={locale}
          dict={dict}
        />
      </RevealSection>

      <RevealSection>
        <SkillsCertificates
          skills={data.skills}
          certificates={data.certificates}
          locale={locale}
          dict={dict}
        />
      </RevealSection>

      <RevealSection>
        <LatestArticles articles={data.latestArticles} locale={locale} dict={dict} />
      </RevealSection>

      <RevealSection id="contact" className="border-t border-[#26292E] bg-[#111214]">
        <div className="mx-auto max-w-4xl px-6 py-16 md:py-20">
          <div className="flex flex-col justify-between gap-8 rounded-xl border border-[#26292E] bg-[#181A1D] p-8 md:flex-row md:items-center">
            <div className="space-y-2">
              <p className="font-mono text-xs uppercase tracking-widest text-[#38BDF8]">
                {dict.home.contact.eyebrow}
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-[#EAECEF]">
                {dict.home.contact.title}
              </h2>
              <p className="max-w-lg text-sm leading-relaxed text-[#9499A3]">
                {dict.home.contact.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${data.siteSettings.email}`}
                className="inline-flex items-center gap-2 rounded-md bg-[#EAECEF] px-4 py-2.5 text-sm font-medium text-[#111214] transition-colors hover:bg-[#38BDF8]"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>{dict.home.contact.emailCta}</span>
              </a>

              <a
                href={data.siteSettings.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-[#26292E] bg-[#111214] px-3.5 py-2.5 text-sm font-medium text-[#EAECEF] transition-colors hover:border-[#38BDF8]/60 hover:text-[#38BDF8]"
              >
                <LinkedInIcon className="h-4 w-4 text-[#9499A3]" aria-hidden="true" />
                <span>{dict.home.contact.linkedinCta}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#9499A3]" aria-hidden="true" />
              </a>

              <a
                href={data.siteSettings.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-[#26292E] bg-[#111214] px-3.5 py-2.5 text-sm font-medium text-[#EAECEF] transition-colors hover:border-[#38BDF8]/60 hover:text-[#38BDF8]"
              >
                <GitHubIcon className="h-4 w-4 text-[#9499A3]" aria-hidden="true" />
                <span>{dict.home.contact.githubCta}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#9499A3]" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </RevealSection>
    </GsapProvider>
  )
}
