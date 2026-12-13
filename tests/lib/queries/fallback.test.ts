import { describe, expect, it } from 'vitest'
import { mapArticleDoc, mapProjectDoc, resolveLocalizedValue } from '@/lib/queries/portfolio'

describe('resolveLocalizedValue & locale fallback detection', () => {
  it('resolves requested locale without fallback when translation exists', () => {
    const result = resolveLocalizedValue<string>(
      { en: 'English Title', id: 'Judul Indonesia' },
      'id',
    )
    expect(result).toEqual({ value: 'Judul Indonesia', usedFallback: false })
  })

  it('falls back to alternate locale and flags usedFallback when requested locale is missing/empty', () => {
    const missing = resolveLocalizedValue<string>({ en: 'English Only' }, 'id')
    expect(missing).toEqual({ value: 'English Only', usedFallback: true })

    const empty = resolveLocalizedValue<string>({ en: 'English Only', id: '   ' }, 'id')
    expect(empty).toEqual({ value: 'English Only', usedFallback: true })
  })

  it('marks untranslated locale:all project doc as isFallback=true in id and isFallback=false in en', () => {
    const rawProject = {
      id: 'proj-1',
      slug: 'my-project',
      title: { en: 'Zero Trust Portal' },
      summary: { en: 'Cybersecurity platform.' },
      caseStudyContent: {
        en: { root: { type: 'root', children: [{ type: 'paragraph', children: [{ type: 'text', text: 'Case study' }] }] } },
      },
      category: 'government',
      featured: true,
      displayOrder: 1,
      meta: {
        title: { en: 'SEO Title' },
        description: { en: 'SEO Desc' },
        image: { en: { url: 'https://cdn.example.com/og-en.png' }, id: null },
      },
    }

    const enMapped = mapProjectDoc(rawProject, 'en')
    expect(enMapped.isFallback).toBe(false)
    expect(enMapped.title).toBe('Zero Trust Portal')
    expect(enMapped.meta.title).toBe('SEO Title')
    expect(enMapped.meta.imageUrl).toBe('https://cdn.example.com/og-en.png')

    const idMapped = mapProjectDoc(rawProject, 'id')
    expect(idMapped.isFallback).toBe(true)
    expect(idMapped.title).toBe('Zero Trust Portal')
    expect(idMapped.summary).toBe('Cybersecurity platform.')
    expect(idMapped.meta.title).toBe('SEO Title')
    expect(idMapped.meta.imageUrl).toBe('https://cdn.example.com/og-en.png')
  })

  it('marks translated locale:all article doc as isFallback=false and untranslated as isFallback=true', () => {
    const translatedArticle = {
      id: 'art-1',
      slug: 'translated-article',
      title: { en: 'EN Title', id: 'ID Title' },
      excerpt: { en: 'EN Excerpt', id: 'ID Excerpt' },
      content: {
        en: { root: { type: 'root', children: [{ type: 'paragraph' }] } },
        id: { root: { type: 'root', children: [{ type: 'paragraph' }] } },
      },
      tags: [{ id: 't1', slug: 'ai', name: { en: 'AI', id: 'Kecerdasan Buatan' } }],
      readingTime: 4,
    }

    const mappedTranslated = mapArticleDoc(translatedArticle, 'id')
    expect(mappedTranslated.isFallback).toBe(false)
    expect(mappedTranslated.title).toBe('ID Title')
    expect(mappedTranslated.tags[0]?.name).toBe('Kecerdasan Buatan')

    const untranslatedArticle = {
      id: 'art-2',
      slug: 'en-only-article',
      title: { en: 'Only EN' },
      excerpt: { en: 'Only EN Excerpt' },
      content: {
        en: { root: { type: 'root', children: [{ type: 'paragraph' }] } },
      },
      tags: [{ id: 't1', slug: 'ai', name: { en: 'AI' } }],
      readingTime: 3,
    }

    const mappedFallback = mapArticleDoc(untranslatedArticle, 'id')
    expect(mappedFallback.isFallback).toBe(true)
    expect(mappedFallback.title).toBe('Only EN')
    expect(mappedFallback.tags[0]?.name).toBe('AI')
  })

  it('preserves single-locale Media object with id field in meta.image without mistaking it for an id locale map', () => {
    const singleLocaleProject = {
      id: 'proj-2',
      slug: 'single-locale-media',
      title: 'Single Locale Project',
      summary: 'Summary',
      category: 'fullstack',
      meta: {
        title: 'Single Locale SEO',
        image: { id: 'media-1', url: 'https://cdn.example.com/og.png' },
      },
    }

    const mapped = mapProjectDoc(singleLocaleProject, 'id')
    expect(mapped.meta.imageUrl).toBe('https://cdn.example.com/og.png')
    expect(mapped.isFallback).toBe(false)
  })
})
