import { ArrowRight, Clock } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { FallbackBadge } from '@/components/content/FallbackBadge'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { isSupportedLocale, type Locale } from '@/lib/i18n/locales'
import { getAllTags, getPublishedArticles } from '@/lib/queries/portfolio'
import { buildAlternates } from '@/lib/seo/metadata'

export const revalidate = 60

function formatPublishedDate(dateValue: string | null, locale: Locale): string {
  if (!dateValue) return ''
  const date = new Date(dateValue)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!isSupportedLocale(locale)) return {}
  const dict = getDictionary(locale)

  return {
    title: dict.articles.title,
    description: dict.articles.subtitle,
    alternates: buildAlternates(locale, '/articles'),
    openGraph: {
      title: dict.articles.title,
      description: dict.articles.subtitle,
      url: `/${locale}/articles`,
    },
  }
}

export default async function ArticlesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ tag?: string }>
}) {
  const { locale } = await params
  if (!isSupportedLocale(locale)) {
    notFound()
  }

  const { tag: activeTag } = await searchParams
  const dict = getDictionary(locale)

  const [articles, tags] = await Promise.all([
    getPublishedArticles(locale, { tagSlug: activeTag || undefined }),
    getAllTags(locale),
  ])

  return (
    <div className="mx-auto max-w-5xl px-6 py-16 md:py-20">
      <div className="mb-10 space-y-3">
        <p className="font-mono text-xs uppercase tracking-widest text-[#38BDF8]">
          {dict.articles.eyebrow}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-[#EAECEF] sm:text-4xl">
          {dict.articles.title}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[#9499A3]">
          {dict.articles.subtitle}
        </p>
      </div>

      {tags.length > 0 ? (
        <div className="mb-8 flex flex-wrap gap-2" role="navigation" aria-label="Article tags">
          <Link
            href={`/${locale}/articles`}
            className={`rounded-md border px-3 py-1.5 font-mono text-xs transition-colors ${
              !activeTag
                ? 'border-[#38BDF8] bg-[#38BDF8]/10 text-[#38BDF8]'
                : 'border-[#26292E] bg-[#181A1D] text-[#9499A3] hover:border-[#38BDF8]/40 hover:text-[#EAECEF]'
            }`}
          >
            {dict.articles.allTags}
          </Link>

          {tags.map((tag) => {
            const isActive = activeTag === tag.slug
            return (
              <Link
                key={tag.id}
                href={`/${locale}/articles?tag=${encodeURIComponent(tag.slug)}`}
                className={`rounded-md border px-3 py-1.5 font-mono text-xs transition-colors ${
                  isActive
                    ? 'border-[#38BDF8] bg-[#38BDF8]/10 text-[#38BDF8]'
                    : 'border-[#26292E] bg-[#181A1D] text-[#9499A3] hover:border-[#38BDF8]/40 hover:text-[#EAECEF]'
                }`}
              >
                #{tag.name}
              </Link>
            )
          })}
        </div>
      ) : null}

      {articles.length === 0 ? (
        <div className="rounded-xl border border-[#26292E] bg-[#181A1D] p-8 text-sm text-[#9499A3]">
          {dict.articles.empty}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => {
            const published = formatPublishedDate(article.publishedAt, locale)

            return (
              <article
                key={article.id}
                className="group flex flex-col justify-between rounded-xl border border-[#26292E] bg-[#181A1D] p-6 transition-colors hover:border-[#38BDF8]/40"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[#9499A3]">
                    <span>{published}</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      <span>
                        {article.readingTime} {dict.articles.minRead}
                      </span>
                    </span>
                  </div>

                  <FallbackBadge locale={locale} isFallback={article.isFallback} />

                  <h2 className="text-base font-semibold leading-snug text-[#EAECEF] transition-colors group-hover:text-[#38BDF8]">
                    <Link href={`/${locale}/articles/${article.slug}`}>{article.title}</Link>
                  </h2>

                  {article.excerpt ? (
                    <p className="line-clamp-3 text-sm leading-relaxed text-[#9499A3]">
                      {article.excerpt}
                    </p>
                  ) : null}
                </div>

                <div className="mt-5 space-y-3 border-t border-[#26292E] pt-4">
                  {article.tags.length > 0 ? (
                    <ul className="flex flex-wrap gap-1.5">
                      {article.tags.slice(0, 3).map((tag) => (
                        <li key={tag.id}>
                          <Link
                            href={`/${locale}/articles?tag=${encodeURIComponent(tag.slug)}`}
                            className="inline-block rounded border border-[#26292E] bg-[#111214] px-2 py-0.5 text-[11px] text-[#9499A3] transition-colors hover:border-[#38BDF8]/40 hover:text-[#EAECEF]"
                          >
                            #{tag.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  <Link
                    href={`/${locale}/articles/${article.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#EAECEF] transition-colors hover:text-[#38BDF8]"
                  >
                    <span>{dict.articles.readMore}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
