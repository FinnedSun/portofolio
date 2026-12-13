import { NextResponse, type NextRequest } from 'next/server'
import { isSupportedLocale, negotiateLocale } from '@/lib/i18n/locales'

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

  const locale = negotiateLocale(request.headers.get('accept-language'))
  const targetPath = pathname === '/' ? `/${locale}` : `/${locale}${pathname}`
  const url = request.nextUrl.clone()
  url.pathname = targetPath
  url.search = search

  return NextResponse.redirect(url)
}

export const config = {
  matcher: ['/((?!admin|api|_next|images|sitemap\\.xml|robots\\.txt|llms\\.txt|.*\\..*).*)'],
}
