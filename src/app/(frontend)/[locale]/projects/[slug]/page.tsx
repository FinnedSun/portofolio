import { ArrowLeft, ArrowUpRight, Lock } from 'lucide-react'
import { GitHubIcon } from '@/components/icons/BrandIcons'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { FallbackBadge } from '@/components/content/FallbackBadge'
import { RichText } from '@/components/content/RichText'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { isSupportedLocale } from '@/lib/i18n/locales'
import { getProjectBySlug } from '@/lib/queries/portfolio'
import { buildAlternates } from '@/lib/seo/metadata'

export const revalidate = 60

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isSupportedLocale(locale)) return {}

  const project = await getProjectBySlug(slug, locale)
  if (!project) return {}

  const title = project.meta.title ?? project.title
  const description = project.meta.description ?? project.summary
  const image = project.meta.imageUrl ?? project.coverImageUrl

  return {
    title,
    description,
    alternates: buildAlternates(locale, `/projects/${slug}`),
    openGraph: {
      title,
      description,
      url: `/${locale}/projects/${slug}`,
      type: 'website',
      ...(image ? { images: [{ url: image }] } : {}),
    },
  }
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  if (!isSupportedLocale(locale)) {
    notFound()
  }

  const project = await getProjectBySlug(slug, locale)
  if (!project) {
    notFound()
  }

  const dict = getDictionary(locale)
  const categoryLabel =
    dict.home.selectedWork.categories[project.category] ?? project.category

  return (
    <article className="mx-auto max-w-4xl px-6 py-16 md:py-20">
      <Link
        href={`/${locale}/projects`}
        className="mb-8 inline-flex items-center gap-1.5 text-sm text-[#9499A3] transition-colors hover:text-[#38BDF8]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>{dict.projects.backToProjects}</span>
      </Link>

      <header className="space-y-6 border-b border-[#26292E] pb-10">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded border border-[#26292E] bg-[#181A1D] px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wider text-[#38BDF8]">
            {categoryLabel}
          </span>
          <FallbackBadge locale={locale} isFallback={project.isFallback} />
          {project.isPrivateRepo ? (
            <span className="inline-flex items-center gap-1 rounded border border-[#26292E] bg-[#181A1D] px-2.5 py-0.5 text-[11px] text-[#9499A3]">
              <Lock className="h-3 w-3" aria-hidden="true" />
              <span>{dict.projects.privateRepo}</span>
            </span>
          ) : null}
        </div>

        <h1 className="text-3xl font-semibold tracking-tight text-[#EAECEF] sm:text-4xl">
          {project.title}
        </h1>

        <p className="text-base leading-relaxed text-[#9499A3]">{project.summary}</p>

        {(project.liveUrl || (!project.isPrivateRepo && project.repoUrl)) && (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md bg-[#EAECEF] px-4 py-2 text-sm font-medium text-[#111214] transition-colors hover:bg-[#38BDF8]"
              >
                <span>{dict.projects.liveDemo}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : null}

            {!project.isPrivateRepo && project.repoUrl ? (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-[#26292E] bg-[#181A1D] px-4 py-2 text-sm font-medium text-[#EAECEF] transition-colors hover:border-[#38BDF8]/60 hover:text-[#38BDF8]"
              >
                <GitHubIcon className="h-4 w-4 text-[#9499A3]" aria-hidden="true" />
                <span>{dict.projects.sourceCode}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#9499A3]" aria-hidden="true" />
              </a>
            ) : null}
          </div>
        )}

        {project.techStack.length > 0 ? (
          <div className="space-y-2 pt-2">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#9499A3]">
              {dict.projects.techStack}
            </p>
            <ul className="flex flex-wrap gap-1.5">
              {project.techStack.map((tech) => (
                <li
                  key={tech}
                  className="rounded border border-[#26292E] bg-[#181A1D] px-2.5 py-1 text-xs text-[#EAECEF]"
                >
                  {tech}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </header>

      {project.coverImageUrl ? (
        <div className="my-10 overflow-hidden rounded-xl border border-[#26292E] bg-[#181A1D]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={project.coverImageUrl}
            alt={project.title}
            className="w-full object-cover"
          />
        </div>
      ) : null}

      <div className="py-8">
        {project.caseStudyContent ? (
          <RichText content={project.caseStudyContent} />
        ) : (
          <p className="text-sm text-[#9499A3]">{dict.projects.caseStudyEmpty}</p>
        )}
      </div>

      {project.galleryUrls.length > 0 ? (
        <section className="space-y-4 border-t border-[#26292E] pt-10">
          <h2 className="font-mono text-xs uppercase tracking-widest text-[#38BDF8]">
            {dict.projects.gallery}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {project.galleryUrls.map((url, idx) => (
              <div
                key={`${url}-${idx}`}
                className="overflow-hidden rounded-xl border border-[#26292E] bg-[#181A1D]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={`${project.title} screenshot ${idx + 1}`}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </article>
  )
}
