import { NextResponse, type NextRequest } from 'next/server'
import {
  LOCALE_AUTO_COOKIE_NAME,
  LOCALE_COOKIE_NAME,
  detectCountryFromHeaders,
  isSupportedLocale,
  negotiateRequestLocale,
} from '@/lib/i18n/locales'

const EXCLUDED_PREFIXES = ['/admin', '/api', '/_next', '/images']
const EXCLUDED_EXACT = new Set(['/sitemap.xml', '/robots.txt', '/llms.txt'])

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl

  if (
    EXCLUDED_EXACT.has(pathname) ||
    EXCLUDED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)) ||
    /\.[^/]+$/.test(pathname)
  ) {
    return NextResponse.next()
  }

  const firstSegment = pathname.split('/')[1] ?? ''
  if (isSupportedLocale(firstSegment)) {
    return NextResponse.next()
  }

  const cookieLocale = request.cookies.get(LOCALE_COOKIE_NAME)?.value
  const countryCode = detectCountryFromHeaders(request.headers)
  const locale = negotiateRequestLocale({
    cookieLocale,
    countryCode,
    acceptLanguage: request.headers.get('accept-language'),
  })

  const targetPath = pathname === '/' ? `/${locale}` : `/${locale}${pathname}`
  const url = request.nextUrl.clone()
  url.pathname = targetPath
  url.search = search

  const response = NextResponse.redirect(url)
  if (!cookieLocale && !countryCode) {
    response.cookies.set(LOCALE_AUTO_COOKIE_NAME, '1', {
      path: '/',
      maxAge: 60,
      sameSite: 'lax',
    })
  }
  return response
}

export const config = {
  matcher: ['/((?!admin|api|_next|images|sitemap\\.xml|robots\\.txt|llms\\.txt|.*\\..*).*)'],
}
