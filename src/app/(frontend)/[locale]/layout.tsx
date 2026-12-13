import config from '@payload-config'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import type { ReactNode } from 'react'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { PixelCursorTrail } from '@/components/motion/PixelCursorTrail'
import { SkyBanner } from '@/components/motion/SkyBanner'
import { getDictionary } from '@/lib/i18n/dictionaries'
import { SUPPORTED_LOCALES, isSupportedLocale, type Locale } from '@/lib/i18n/locales'
import { isValidExternalUrl } from '@/lib/queries/portfolio'
import { getSiteUrl } from '@/lib/seo/metadata'
import '../globals.css'

const DEFAULT_CONTACT = {
  email: 'rayhanagungmaulana.04@gmail.com',
  linkedinUrl: 'https://www.linkedin.com/in/rayhan-agung-134448188/',
  githubUrl: 'https://github.com/FinnedSun',
}

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: 'Rayhan Agung Maulana — Full-Stack Developer',
    template: '%s · Rayhan Agung Maulana',
  },
  description:
    'Full-Stack Developer portfolio: backend data pipelines, Next.js applications, government cybersecurity systems, and technical articles.',
  openGraph: {
    type: 'website',
    siteName: 'Rayhan Agung Maulana',
    images: [{ url: '/images/portrait-matte.png', width: 1024, height: 1024, alt: 'Rayhan Agung Maulana' }],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/images/portrait-matte.png'],
  },
}

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }))
}

async function getSiteContact(locale: Locale) {
  try {
    const payload = await getPayload({ config })
    const settings = await payload.findGlobal({
      slug: 'site-settings',
      locale,
      depth: 0,
    })
    return {
      email: settings?.email || DEFAULT_CONTACT.email,
      linkedinUrl: isValidExternalUrl(settings?.linkedinUrl)
        ? settings.linkedinUrl.trim()
        : DEFAULT_CONTACT.linkedinUrl,
      githubUrl: isValidExternalUrl(settings?.githubUrl)
        ? settings.githubUrl.trim()
        : DEFAULT_CONTACT.githubUrl,
    }
  } catch {
    return DEFAULT_CONTACT
  }
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params

  if (!isSupportedLocale(locale)) {
    notFound()
  }

  const dict = getDictionary(locale)
  const contact = await getSiteContact(locale)

  return (
    <html lang={locale}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500;600&family=Hanken+Grotesk:wght@400;500;600;700&family=Instrument+Serif:ital@1&display=swap"
        />
      </head>
      <body className="flex min-h-screen flex-col bg-[#111214] text-[#EAECEF] antialiased">
        <PixelCursorTrail />
        <SkyBanner locale={locale} />
        <Header locale={locale} dict={dict} />
        <main className="relative z-10 flex-1">{children}</main>
        <Footer
          dict={dict}
          email={contact.email}
          linkedinUrl={contact.linkedinUrl}
          githubUrl={contact.githubUrl}
        />
      </body>
    </html>
  )
}
