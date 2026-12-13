'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useEffect, useRef, useState } from 'react'
import type { Locale } from '@/lib/i18n/locales'

interface GreetingTickerProps {
  locale: Locale
}

function getGreetingText(hour: number, locale: Locale): string {
  if (locale === 'id') {
    if (hour < 11) return 'Selamat Pagi dari Padang'
    if (hour < 15) return 'Selamat Siang dari Padang'
    if (hour < 18) return 'Selamat Sore dari Padang'
    return 'Selamat Malam dari Padang'
  }
  if (hour < 12) return 'Good Morning from Padang'
  if (hour < 17) return 'Good Afternoon from Padang'
  return 'Good Evening from Padang'
}

export function GreetingTicker({ locale }: GreetingTickerProps) {
  const [fullText, setFullText] = useState(() => getGreetingText(19, locale))
  const [displayed, setDisplayed] = useState('')
  const [timeStr, setTimeStr] = useState('')
  const [replayKey, setReplayKey] = useState(0)
  const dotRef = useRef<HTMLSpanElement | null>(null)

  useEffect(() => {
    const now = new Date()
    const target = getGreetingText(now.getHours(), locale)
    const hh = String(now.getHours()).padStart(2, '0')
    const mm = String(now.getMinutes()).padStart(2, '0')
    setTimeStr(`${hh}:${mm}`)
    setFullText(target)

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayed(target)
      return
    }

    let i = 0
    setDisplayed('')
    const timer = window.setInterval(() => {
      i += 1
      setDisplayed(target.slice(0, i))
      if (i >= target.length) window.clearInterval(timer)
    }, 28)
    return () => window.clearInterval(timer)
  }, [locale, replayKey])

  useGSAP(() => {
    if (!dotRef.current) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.to(dotRef.current, {
        opacity: 0.35,
        duration: 0.9,
        repeat: -1,
        yoyo: true,
        ease: 'steps(2)',
      })
    })
  })

  return (
    <button
      type="button"
      onClick={() => setReplayKey((k) => k + 1)}
      aria-label={locale === 'id' ? 'Ulangi sapaan' : 'Replay greeting'}
      className="inline-flex items-center gap-2.5 rounded border border-[#26292E] bg-[#181A1D] px-3 py-1.5 font-mono text-xs text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
    >
      <span ref={dotRef} className="inline-block h-2 w-2 bg-[var(--accent)]" aria-hidden="true" />
      <span>{displayed || fullText}</span>
      {timeStr ? <span className="text-[#9499A3]">· {timeStr}</span> : null}
    </button>
  )
}
