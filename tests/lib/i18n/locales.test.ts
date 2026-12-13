import { describe, expect, it } from 'vitest'
import {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  detectCountryFromHeaders,
  detectFallback,
  isIndonesianTimezone,
  isSupportedLocale,
  negotiateLocale,
  negotiateRequestLocale,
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

  it('detects country from proxy geo headers', () => {
    expect(detectCountryFromHeaders(new Headers({ 'cf-ipcountry': 'id' }))).toBe('ID')
    expect(detectCountryFromHeaders(new Headers({ 'x-vercel-ip-country': 'US' }))).toBe('US')
    expect(detectCountryFromHeaders(new Headers({ 'cf-ipcountry': 'XX' }))).toBeNull()
    expect(detectCountryFromHeaders(new Headers())).toBeNull()
  })

  it('detects Indonesian timezones', () => {
    expect(isIndonesianTimezone('Asia/Jakarta')).toBe(true)
    expect(isIndonesianTimezone('Asia/Makassar')).toBe(true)
    expect(isIndonesianTimezone('Asia/Jayapura')).toBe(true)
    expect(isIndonesianTimezone('America/New_York')).toBe(false)
    expect(isIndonesianTimezone(null)).toBe(false)
  })

  it('prioritizes cookie, then Indonesia geo country, then Accept-Language', () => {
    expect(
      negotiateRequestLocale({ cookieLocale: 'en', countryCode: 'ID', acceptLanguage: 'id-ID' }),
    ).toBe('en')
    expect(
      negotiateRequestLocale({ countryCode: 'ID', acceptLanguage: 'en-US,en;q=0.9' }),
    ).toBe('id')
    expect(
      negotiateRequestLocale({ countryCode: 'SG', acceptLanguage: 'id-ID,id;q=0.9' }),
    ).toBe('en')
    expect(
      negotiateRequestLocale({ countryCode: null, acceptLanguage: 'id-ID,id;q=0.9' }),
    ).toBe('id')
    expect(
      negotiateRequestLocale({ countryCode: null, acceptLanguage: 'en-US,en;q=0.9' }),
    ).toBe('en')
  })
})
