import { ArrowRight, Clock } from 'lucide-react'
import Link from 'next/link'
import { FallbackBadge } from '@/components/content/FallbackBadge'
import { PixelHoverCard } from '@/components/motion/PixelHoverCard'
import type { Dictionary } from '@/lib/i18n/dictionaries'
import type { Locale } from '@/lib/i18n/locales'
import type { ArticleItem } from '@/lib/queries/portfolio'

interface LatestArticlesProps {
  articles: ArticleItem[]
  locale: Locale
  dict: Dictionary
}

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

export function LatestArticles({ articles, locale, dict }: LatestArticlesProps) {
  return (
    <div id="articles" className="border-t border-[#26292E] bg-[#111214]/90">
      <div className="mx-auto max-w-4xl px-6 py-16 md:py-20">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent)]">
              {dict.home.articles.eyebrow}
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-[#EAECEF] sm:text-3xl">
              {dict.home.articles.title}
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-[#9499A3]">
              {dict.home.articles.subtitle}
            </p>
          </div>

          <Link
            href={`/${locale}/articles`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#EAECEF] transition-colors hover:text-[#38BDF8]"
          >
            <span>{dict.home.articles.viewAll}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {articles.length === 0 ? (
          <div className="rounded-xl border border-[#26292E] bg-[#181A1D] p-8 text-sm text-[#9499A3]">
            {dict.home.articles.empty}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {articles.map((article) => {
              const published = formatPublishedDate(article.publishedAt, locale)

              return (
                <PixelHoverCard
                  key={article.id}
                  className="group flex h-full flex-col justify-between p-6"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[#9499A3]">
                      <span>{published}</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        <span>
                          {article.readingTime} {dict.home.articles.minRead}
                        </span>
                      </span>
                    </div>

                    <FallbackBadge locale={locale} isFallback={article.isFallback} />

                    <h3 className="text-base font-semibold leading-snug text-[#EAECEF] transition-colors group-hover:text-[#38BDF8]">
                      <Link href={`/${locale}/articles/${article.slug}`}>{article.title}</Link>
                    </h3>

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
                          <li
                            key={tag.id}
                            className="rounded border border-[#26292E] bg-[#111214] px-2 py-0.5 text-[11px] text-[#9499A3]"
                          >
                            #{tag.name}
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    <Link
                      href={`/${locale}/articles/${article.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#EAECEF] transition-colors hover:text-[var(--accent)]"
                    >
                      <span>{dict.home.articles.readMore}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </PixelHoverCard>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
