import { ArrowLeft, Calendar, Clock } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { FallbackBadge } from '@/components/content/FallbackBadge'
import { RichText } from '@/components/content/RichText'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { isSupportedLocale, type Locale } from '@/lib/i18n/locales'
import { getArticleBySlug } from '@/lib/queries/portfolio'
import { buildArticleJsonLd } from '@/lib/seo/jsonLd'
import { buildAlternates } from '@/lib/seo/metadata'

export const revalidate = 60

function formatPublishedDate(dateValue: string | null, locale: Locale): string {
  if (!dateValue) return ''
  const date = new Date(dateValue)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isSupportedLocale(locale)) return {}

  const article = await getArticleBySlug(slug, locale)
  if (!article) return {}

  const title = article.meta.title ?? article.title
  const description = article.meta.description ?? article.excerpt ?? undefined
  const image = article.meta.imageUrl ?? article.coverImageUrl

  return {
    title,
    description,
    alternates: buildAlternates(locale, `/articles/${slug}`),
    openGraph: {
      title,
      ...(description ? { description } : {}),
      url: `/${locale}/articles/${slug}`,
      type: 'article',
      ...(article.publishedAt ? { publishedTime: article.publishedAt } : {}),
      ...(image ? { images: [{ url: image }] } : {}),
    },
  }
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  if (!isSupportedLocale(locale)) {
    notFound()
  }

  const article = await getArticleBySlug(slug, locale)
  if (!article) {
    notFound()
  }

  const dict = getDictionary(locale)
  const published = formatPublishedDate(article.publishedAt, locale)
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://rayhanagung.dev').replace(/\/$/, '')
  const articleJsonLd = buildArticleJsonLd({
    title: article.title,
    description: article.excerpt ?? undefined,
    url: `${siteUrl}/${locale}/articles/${article.slug}`,
    publishedAt: article.publishedAt ?? undefined,
    imageUrl: article.coverImageUrl ?? undefined,
  })

  return (
    <article className="mx-auto max-w-3xl px-6 py-16 md:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleJsonLd).replace(/</g, '\\u003c'),
        }}
      />

      <Link
        href={`/${locale}/articles`}
        className="mb-8 inline-flex items-center gap-1.5 text-sm text-[#9499A3] transition-colors hover:text-[#38BDF8]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>{dict.articles.backToArticles}</span>
      </Link>

      <header className="space-y-5 border-b border-[#26292E] pb-8">
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-[#9499A3]">
          {published ? (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
              <time dateTime={article.publishedAt ?? undefined}>{published}</time>
            </span>
          ) : null}

          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
            <span>
              {article.readingTime} {dict.articles.minRead}
            </span>
          </span>

          <FallbackBadge locale={locale} isFallback={article.isFallback} />
        </div>

        <h1 className="text-3xl font-semibold tracking-tight text-[#EAECEF] sm:text-4xl">
          {article.title}
        </h1>

        {article.excerpt ? (
          <p className="text-base leading-relaxed text-[#9499A3]">{article.excerpt}</p>
        ) : null}

        {article.tags.length > 0 ? (
          <ul className="flex flex-wrap gap-1.5 pt-1">
            {article.tags.map((tag) => (
              <li key={tag.id}>
                <Link
                  href={`/${locale}/articles?tag=${encodeURIComponent(tag.slug)}`}
                  className="inline-block rounded border border-[#26292E] bg-[#181A1D] px-2.5 py-0.5 font-mono text-xs text-[#9499A3] transition-colors hover:border-[#38BDF8]/40 hover:text-[#EAECEF]"
                >
                  #{tag.name}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </header>

      {article.coverImageUrl ? (
        <div className="my-8 overflow-hidden rounded-xl border border-[#26292E] bg-[#181A1D]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={article.coverImageUrl}
            alt={article.title}
            className="w-full object-cover"
          />
        </div>
      ) : null}

      <div className="py-6">
        <RichText content={article.content} />
      </div>
    </article>
  )
}
