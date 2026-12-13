import type { MetadataRoute } from 'next'
import config from '@payload-config'
import { getPayload } from 'payload'

export const dynamic = 'force-dynamic'

const LOCALES = ['en', 'id'] as const

function buildAlternates(baseUrl: string, path: string) {
  return {
    languages: {
      en: `${baseUrl}/en${path}`,
      id: `${baseUrl}/id${path}`,
      'x-default': `${baseUrl}/en${path}`,
    },
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || 'https://web-production-eb453186.up.railway.app'
  ).replace(/\/$/, '')
  const entries: MetadataRoute.Sitemap = []
  for (const path of ['', '/projects', '/articles']) {
    for (const locale of LOCALES) {
      entries.push({
        url: `${baseUrl}/${locale}${path}`,
        alternates: buildAlternates(baseUrl, path),
      })
    }
  }

  try {
    const payload = await getPayload({ config })
    const [projects, articles] = await Promise.all([
      payload.find({
        collection: 'projects',
        where: { _status: { equals: 'published' } },
        limit: 1000,
        depth: 0,
      }),
      payload.find({
        collection: 'articles',
        where: { _status: { equals: 'published' } },
        limit: 1000,
        depth: 0,
      }),
    ])

    for (const doc of projects.docs) {
      const slug = (doc as { slug?: string }).slug
      if (!slug) continue
      const path = `/projects/${slug}`
      const lastModified = doc.updatedAt ? new Date(doc.updatedAt) : undefined
      for (const locale of LOCALES) {
        entries.push({
          url: `${baseUrl}/${locale}${path}`,
          lastModified,
          alternates: buildAlternates(baseUrl, path),
        })
      }
    }

    for (const doc of articles.docs) {
      const slug = (doc as { slug?: string }).slug
      if (!slug) continue
      const path = `/articles/${slug}`
      const lastModified = doc.updatedAt ? new Date(doc.updatedAt) : undefined
      for (const locale of LOCALES) {
        entries.push({
          url: `${baseUrl}/${locale}${path}`,
          lastModified,
          alternates: buildAlternates(baseUrl, path),
        })
      }
    }
  } catch {
    // Allow static sitemap generation when database is unavailable
  }

  return entries
}
