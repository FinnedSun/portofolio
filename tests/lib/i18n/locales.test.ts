import { describe, expect, it } from 'vitest'
import {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  detectFallback,
  isSupportedLocale,
  negotiateLocale,
  resolveLocale,
} from '@/lib/i18n/locales'

describe('locale negotiation', () => {
  it('exposes supported locales and default locale', () => {
    expect(SUPPORTED_LOCALES).toEqual(['en', 'id'])
    expect(DEFAULT_LOCALE).toBe('en')
  })

  it('defaults to en when Accept-Language is missing or unsupported', () => {
    expect(negotiateLocale(null)).toBe('en')
    expect(negotiateLocale(undefined)).toBe('en')
    expect(negotiateLocale('fr-FR,fr;q=0.9')).toBe('en')
  })

  it('selects id when Indonesian is preferred', () => {
    expect(negotiateLocale('id-ID,id;q=0.9,en;q=0.8')).toBe('id')
  })

  it('respects q-values in Accept-Language', () => {
    expect(negotiateLocale('en-US;q=0.9,id-ID;q=0.8')).toBe('en')
    expect(negotiateLocale('en-US;q=0.5,id;q=0.9')).toBe('id')
  })

  it('validates supported locales', () => {
    expect(isSupportedLocale('en')).toBe(true)
    expect(isSupportedLocale('id')).toBe(true)
    expect(isSupportedLocale('jp')).toBe(false)
    expect(isSupportedLocale('')).toBe(false)
  })

  it('resolves locale from pathname before Accept-Language', () => {
    expect(resolveLocale('/id/projects', 'en-US,en;q=0.9')).toBe('id')
    expect(resolveLocale('/en', 'id-ID,id;q=0.9')).toBe('en')
    expect(resolveLocale('/projects', 'id-ID,id;q=0.9')).toBe('id')
    expect(resolveLocale('/', null)).toBe('en')
  })

  it('detects fallback when docLocale differs from requestedLocale', () => {
    expect(detectFallback('id', 'en')).toBe(true)
    expect(detectFallback('id', 'id')).toBe(false)
    expect(detectFallback('en', undefined)).toBe(false)
  })
})
