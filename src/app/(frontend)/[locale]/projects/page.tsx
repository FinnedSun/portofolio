import { ArrowRight, ArrowUpRight, Lock } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { FallbackBadge } from '@/components/content/FallbackBadge'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { isSupportedLocale } from '@/lib/i18n/locales'
import { getPublishedProjects, type ProjectCategory } from '@/lib/queries/portfolio'
import { buildAlternates } from '@/lib/seo/metadata'

export const revalidate = 60

const CATEGORY_FILTERS: ReadonlyArray<'all' | ProjectCategory> = [
  'all',
  'fullstack',
  'ai-data',
  'government',
  'frontend',
]

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!isSupportedLocale(locale)) return {}
  const dict = getDictionary(locale)

  return {
    title: dict.projects.title,
    description: dict.projects.subtitle,
    alternates: buildAlternates(locale, '/projects'),
    openGraph: {
      title: dict.projects.title,
      description: dict.projects.subtitle,
      url: `/${locale}/projects`,
    },
  }
}

export default async function ProjectsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ category?: string }>
}) {
  const { locale } = await params
  if (!isSupportedLocale(locale)) {
    notFound()
  }

  const { category } = await searchParams
  const activeCategory =
    category && CATEGORY_FILTERS.includes(category as 'all' | ProjectCategory) ? category : 'all'

  const dict = getDictionary(locale)
  const projects = await getPublishedProjects(locale, {
    category: activeCategory === 'all' ? undefined : activeCategory,
  })

  return (
    <div className="mx-auto max-w-5xl px-6 py-16 md:py-20">
      <div className="mb-10 space-y-3">
        <p className="font-mono text-xs uppercase tracking-widest text-[#38BDF8]">
          {dict.projects.eyebrow}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-[#EAECEF] sm:text-4xl">
          {dict.projects.title}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[#9499A3]">
          {dict.projects.subtitle}
        </p>
      </div>

      <div className="mb-8 flex flex-wrap gap-2" role="navigation" aria-label="Project categories">
        {CATEGORY_FILTERS.map((cat) => {
          const isActive = activeCategory === cat
          const label =
            cat === 'all'
              ? dict.projects.allCategories
              : (dict.home.selectedWork.categories[cat] ?? cat)
          const href = cat === 'all' ? `/${locale}/projects` : `/${locale}/projects?category=${cat}`

          return (
            <Link
              key={cat}
              href={href}
              className={`rounded-md border px-3 py-1.5 font-mono text-xs transition-colors ${
                isActive
                  ? 'border-[#38BDF8] bg-[#38BDF8]/10 text-[#38BDF8]'
                  : 'border-[#26292E] bg-[#181A1D] text-[#9499A3] hover:border-[#38BDF8]/40 hover:text-[#EAECEF]'
              }`}
            >
              {label}
            </Link>
          )
        })}
      </div>

      {projects.length === 0 ? (
        <div className="rounded-xl border border-[#26292E] bg-[#181A1D] p-8 text-sm text-[#9499A3]">
          {dict.projects.empty}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {projects.map((project) => {
            const categoryLabel =
              dict.home.selectedWork.categories[project.category] ?? project.category

            return (
              <article
                key={project.id}
                className="group flex flex-col justify-between rounded-xl border border-[#26292E] bg-[#181A1D] p-6 transition-colors hover:border-[#38BDF8]/40"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded border border-[#26292E] bg-[#111214] px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wider text-[#9499A3]">
                        {categoryLabel}
                      </span>
                      <FallbackBadge locale={locale} isFallback={project.isFallback} />
                    </div>

                    {project.isPrivateRepo ? (
                      <span className="inline-flex items-center gap-1 rounded border border-[#26292E] bg-[#111214] px-2 py-0.5 text-[11px] text-[#9499A3]">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        <span>{dict.projects.privateRepo}</span>
                      </span>
                    ) : null}
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-lg font-semibold tracking-tight text-[#EAECEF] transition-colors group-hover:text-[#38BDF8]">
                      <Link href={`/${locale}/projects/${project.slug}`}>{project.title}</Link>
                    </h2>
                    <p className="text-sm leading-relaxed text-[#9499A3]">{project.summary}</p>
                  </div>

                  {project.techStack.length > 0 ? (
                    <ul className="flex flex-wrap gap-1.5" aria-label={dict.projects.techStack}>
                      {project.techStack.slice(0, 6).map((tech) => (
                        <li
                          key={tech}
                          className="rounded border border-[#26292E] bg-[#111214] px-2 py-0.5 text-xs text-[#9499A3]"
                        >
                          {tech}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-[#26292E] pt-4 text-xs font-medium">
                  <Link
                    href={`/${locale}/projects/${project.slug}`}
                    className="inline-flex items-center gap-1 text-[#EAECEF] transition-colors hover:text-[#38BDF8]"
                  >
                    <span>{dict.projects.caseStudy}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>

                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#9499A3] transition-colors hover:text-[#38BDF8]"
                    >
                      <span>{dict.projects.liveDemo}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
