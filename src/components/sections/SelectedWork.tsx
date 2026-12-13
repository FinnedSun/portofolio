import { ArrowRight, ArrowUpRight, Lock } from 'lucide-react'
import Link from 'next/link'
import { FallbackBadge } from '@/components/content/FallbackBadge'
import type { Dictionary } from '@/lib/i18n/dictionaries'
import type { Locale } from '@/lib/i18n/locales'
import type { ProjectItem } from '@/lib/queries/portfolio'

interface SelectedWorkProps {
  projects: ProjectItem[]
  locale: Locale
  dict: Dictionary
}

export function SelectedWork({ projects, locale, dict }: SelectedWorkProps) {
  return (
    <div className="mx-auto max-w-5xl px-6 py-16 md:py-20">
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-widest text-[#38BDF8]">
            {dict.home.selectedWork.eyebrow}
          </p>
          <h2 className="text-2xl font-semibold tracking-tight text-[#EAECEF] sm:text-3xl">
            {dict.home.selectedWork.title}
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-[#9499A3]">
            {dict.home.selectedWork.subtitle}
          </p>
        </div>

        <Link
          href={`/${locale}/projects`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#EAECEF] transition-colors hover:text-[#38BDF8]"
        >
          <span>{dict.home.selectedWork.viewAll}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-xl border border-[#26292E] bg-[#181A1D] p-8 text-sm text-[#9499A3]">
          {dict.home.selectedWork.empty}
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
                        <span>{dict.home.selectedWork.privateRepo}</span>
                      </span>
                    ) : null}
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold tracking-tight text-[#EAECEF] transition-colors group-hover:text-[#38BDF8]">
                      <Link href={`/${locale}/projects/${project.slug}`}>{project.title}</Link>
                    </h3>
                    <p className="text-sm leading-relaxed text-[#9499A3]">{project.summary}</p>
                  </div>

                  {project.techStack.length > 0 ? (
                    <ul className="flex flex-wrap gap-1.5" aria-label="Technologies">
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
                    <span>{dict.home.selectedWork.caseStudy}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>

                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#9499A3] transition-colors hover:text-[#38BDF8]"
                    >
                      <span>{dict.home.selectedWork.liveDemo}</span>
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
