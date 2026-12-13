export type ArticleJsonLdInput = {
  title: string
  description?: string
  url: string
  publishedAt?: string
  authorName?: string
  imageUrl?: string
}

export function buildPersonJsonLd(siteUrl: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Rayhan Agung Maulana',
    url: siteUrl,
    jobTitle: 'Software Engineer',
    sameAs: [
      'https://github.com/FinnedSun',
      'https://www.linkedin.com/in/rayhan-agung-134448188/',
    ],
  }
}

export function buildArticleJsonLd(input: ArticleJsonLdInput): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: input.title,
    ...(input.description ? { description: input.description } : {}),
    url: input.url,
    ...(input.publishedAt ? { datePublished: input.publishedAt } : {}),
    ...(input.imageUrl ? { image: input.imageUrl } : {}),
    author: {
      '@type': 'Person',
      name: input.authorName ?? 'Rayhan Agung Maulana',
    },
  }
}
