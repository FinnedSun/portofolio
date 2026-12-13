import { describe, expect, it } from 'vitest'
import { buildArticleJsonLd, buildPersonJsonLd } from '@/lib/seo/jsonLd'

describe('SEO JSON-LD builders', () => {
  it('builds Person JSON-LD without phone number and with GitHub/LinkedIn', () => {
    const json = buildPersonJsonLd('https://rayhan.dev')
    expect(json['@context']).toBe('https://schema.org')
    expect(json['@type']).toBe('Person')
    expect(json.url).toBe('https://rayhan.dev')
    expect(JSON.stringify(json)).not.toContain('895')
    expect(json).not.toHaveProperty('telephone')
    expect(json.sameAs).toContain('https://github.com/FinnedSun')
    expect(json.sameAs).toContain('https://www.linkedin.com/in/rayhan-agung-134448188/')
  })

  it('builds Article JSON-LD with expected schema fields', () => {
    const json = buildArticleJsonLd({
      title: 'Designing Deterministic Pipelines',
      description: 'Notes on architecture',
      url: 'https://rayhan.dev/en/articles/designing-deterministic-pipelines',
      publishedAt: '2026-12-13T00:00:00.000Z',
      authorName: 'Rayhan Agung Maulana',
      imageUrl: 'https://rayhan.dev/media/cover.png',
    })

    expect(json['@context']).toBe('https://schema.org')
    expect(json['@type']).toBe('Article')
    expect(json.headline).toBe('Designing Deterministic Pipelines')
    expect(json.description).toBe('Notes on architecture')
    expect(json.url).toBe('https://rayhan.dev/en/articles/designing-deterministic-pipelines')
    expect(json.datePublished).toBe('2026-12-13T00:00:00.000Z')
    expect(json.image).toBe('https://rayhan.dev/media/cover.png')
    expect(json.author).toEqual({
      '@type': 'Person',
      name: 'Rayhan Agung Maulana',
    })
  })
})
