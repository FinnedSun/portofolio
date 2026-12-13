import { ArrowRight, ArrowUpRight, Lock } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { FallbackBadge } from '@/components/content/FallbackBadge'
import { PixelHoverCard } from '@/components/motion/PixelHoverCard'
import type { Dictionary } from '@/lib/i18n/dictionaries'
import type { Locale } from '@/lib/i18n/locales'
import type { ProjectItem } from '@/lib/queries/portfolio'

interface SelectedWorkProps {
  projects: ProjectItem[]
  locale: Locale
  dict: Dictionary
}

export function SelectedWork({ projects, locale, dict }: SelectedWorkProps) {
  const primary = projects.slice(0, 3)
  const archive = projects.slice(3, 6)

  return (
    <div className="mx-auto max-w-4xl px-6 py-16 md:py-20">
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
            <span className="inline-block h-2.5 w-2.5 bg-[var(--accent)]" aria-hidden="true" />
            <span>{dict.home.selectedWork.eyebrow}</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-[#EAECEF] sm:text-3xl">
            {dict.home.selectedWork.title}
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-[#9499A3]">
            {dict.home.selectedWork.subtitle}
          </p>
        </div>

        <Link
          href={`/${locale}/projects`}
          className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#EAECEF] transition-colors hover:text-[var(--accent)]"
        >
          <span>{dict.home.selectedWork.viewAll}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="rounded border border-[#26292E] bg-[#181A1D] p-8 text-sm text-[#9499A3]">
          {dict.home.selectedWork.empty}
        </div>
      ) : (
        <div className="space-y-6">
          {primary.map((project, index) => {
            const categoryLabel =
              dict.home.selectedWork.categories[project.category] ?? project.category

            return (
              <PixelHoverCard key={project.id} className="group overflow-hidden p-5 sm:p-6">
                <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[260px_1fr]">
                  <Link
                    href={`/${locale}/projects/${project.slug}`}
                    className="relative aspect-[16/10] w-full overflow-hidden rounded border border-[#26292E] bg-[#111214]"
                  >
                    {project.coverImageUrl ? (
                      <Image
                        src={project.coverImageUrl}
                        alt={project.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 260px"
                        unoptimized
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-1 font-mono text-[11px] text-[#9499A3]">
                        <span className="text-[var(--accent)]">0{index + 1}</span>
                        <span>{categoryLabel}</span>
                      </div>
                    )}
                  </Link>

                  <div className="flex flex-col justify-between space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
                          0{index + 1} · {categoryLabel}
                        </span>
                        <FallbackBadge locale={locale} isFallback={project.isFallback} />
                      </div>

                      {project.isPrivateRepo ? (
                        <span className="inline-flex items-center gap-1 rounded border border-[#26292E] bg-[#111214] px-2 py-0.5 font-mono text-[11px] text-[#9499A3]">
                          <Lock className="h-3 w-3" aria-hidden="true" />
                          <span>{dict.home.selectedWork.privateRepo}</span>
                        </span>
                      ) : null}
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-xl font-bold tracking-tight text-[#EAECEF] transition-colors group-hover:text-[var(--accent)]">
                        <Link href={`/${locale}/projects/${project.slug}`}>{project.title}</Link>
                      </h3>
                      <p className="font-editorial-italic text-base leading-snug text-[#9499A3]">
                        {project.summary}
                      </p>
                    </div>

                    {project.techStack.length > 0 ? (
                      <ul className="flex flex-wrap gap-1.5" aria-label="Technologies">
                        {project.techStack.slice(0, 5).map((tech) => (
                          <li
                            key={tech}
                            className="rounded border border-[#26292E] bg-[#111214] px-2 py-0.5 font-mono text-[11px] text-[#9499A3]"
                          >
                            {tech}
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    <div className="flex flex-wrap items-center gap-4 pt-1 font-mono text-xs font-medium">
                      <Link
                        href={`/${locale}/projects/${project.slug}`}
                        className="inline-flex items-center gap-1 text-[#EAECEF] transition-colors group-hover:text-[var(--accent)]"
                      >
                        <span>{dict.home.selectedWork.caseStudy}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>

                      {project.liveUrl ? (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#9499A3] transition-colors hover:text-[var(--accent)]"
                        >
                          <span>{dict.home.selectedWork.liveDemo}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ) : null}
                    </div>
                  </div>
                </div>
              </PixelHoverCard>
            )
          })}

          {archive.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-3">
              {archive.map((project, idx) => {
                const categoryLabel =
                  dict.home.selectedWork.categories[project.category] ?? project.category
                return (
                  <PixelHoverCard key={project.id} showTape={false} className="group flex h-full flex-col justify-between p-5">
                    <div className="space-y-2">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)]">
                        0{idx + 4} · {categoryLabel}
                      </span>
                      <h3 className="text-base font-bold text-[#EAECEF] transition-colors group-hover:text-[var(--accent)]">
                        <Link href={`/${locale}/projects/${project.slug}`}>{project.title}</Link>
                      </h3>
                      <p className="line-clamp-2 text-xs leading-relaxed text-[#9499A3]">
                        {project.summary}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center gap-3 font-mono text-[11px]">
                      <Link
                        href={`/${locale}/projects/${project.slug}`}
                        className="inline-flex items-center gap-1 text-[#EAECEF] transition-colors group-hover:text-[var(--accent)]"
                      >
                        <span>{dict.home.selectedWork.caseStudy}</span>
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                      {project.liveUrl ? (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#9499A3] hover:text-[var(--accent)]"
                        >
                          <span>Live</span>
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </a>
                      ) : null}
                    </div>
                  </PixelHoverCard>
                )
              })}
            </div>
          ) : null}
        </div>
      )}
    </div>
  )
}
