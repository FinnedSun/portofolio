'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useEffect, useRef, useState } from 'react'
import type { Locale } from '@/lib/i18n/locales'

interface SkyBannerProps {
  locale: Locale
}

export function SkyBanner({ locale }: SkyBannerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const bannerRef = useRef<HTMLDivElement | null>(null)
  const cordRef = useRef<HTMLButtonElement | null>(null)
  const lineRef = useRef<HTMLSpanElement | null>(null)
  const [closed, setClosed] = useState(false)
  const [timeLabel, setTimeLabel] = useState('Padang')

  useEffect(() => {
    const now = new Date()
    const hh = String(now.getHours()).padStart(2, '0')
    const mm = String(now.getMinutes()).padStart(2, '0')
    setTimeLabel(`${hh}:${mm} · Padang`)

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let frame = 0
    let raf = 0
    const w = 180
    const h = 24
    canvas.width = w
    canvas.height = h

    const hour = now.getHours()
    const isNight = hour < 6 || hour >= 18
    const isDusk = hour >= 16 && hour < 18

    const stars = Array.from({ length: 18 }, (_, i) => ({
      x: (i * 29 + 7) % w,
      y: (i * 11 + 3) % (h - 6),
      phase: i * 0.7,
    }))

    const clouds = [
      { x: 35, y: 12, len: 14, speed: 0.06 },
      { x: 112, y: 9, len: 18, speed: 0.04 },
    ]

    const draw = () => {
      const grad = ctx.createLinearGradient(0, 0, 0, h)
      if (isDusk) {
        grad.addColorStop(0, '#121826')
        grad.addColorStop(1, '#261C24')
      } else if (isNight) {
        grad.addColorStop(0, '#0B111C')
        grad.addColorStop(1, '#151E2E')
      } else {
        grad.addColorStop(0, '#101B29')
        grad.addColorStop(1, '#182638')
      }
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, w, h)

      // Stars
      for (const s of stars) {
        const alpha = isNight ? 0.35 + 0.45 * Math.sin(frame * 0.04 + s.phase) : 0.2
        ctx.fillStyle = `rgba(234, 236, 239, ${Math.max(0.1, alpha)})`
        ctx.fillRect(s.x, s.y, 1, 1)
      }

      // Pixel moon or sun
      ctx.fillStyle = isDusk ? '#F59E0B' : '#38BDF8'
      ctx.fillRect(28, 5, 5, 5)
      if (isNight) {
        ctx.fillStyle = '#0D1421'
        ctx.fillRect(30, 5, 3, 3)
      }

      // Drifting pixel clouds
      ctx.fillStyle = 'rgba(148, 153, 163, 0.22)'
      for (const c of clouds) {
        const cx = Math.floor((c.x + frame * c.speed) % (w + 20)) - 15
        ctx.fillRect(cx, c.y, c.len, 2)
        ctx.fillRect(cx + 3, c.y - 2, c.len - 6, 2)
      }

      frame += 1
      raf = requestAnimationFrame(draw)
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      draw()
      cancelAnimationFrame(raf)
    } else {
      raf = requestAnimationFrame(draw)
    }

    return () => cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-sky', closed ? 'closed' : 'open')
  }, [closed])

  useGSAP(
    () => {
      if (!bannerRef.current) return
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.to(bannerRef.current, {
          height: closed ? 16 : 116,
          duration: 0.45,
          ease: 'power3.inOut',
        })
      })
      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(bannerRef.current, { height: closed ? 16 : 116 })
      })
    },
    { dependencies: [closed] },
  )

  const handleCordPull = () => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      if (lineRef.current && cordRef.current) {
        gsap
          .timeline()
          .to(lineRef.current, { height: 74, duration: 0.14, ease: 'power2.out' })
          .to(lineRef.current, { height: 52, duration: 0.35, ease: 'elastic.out(1, 0.45)' })
      }
    })
    setClosed((prev) => !prev)
  }

  return (
    <div className="relative z-50 border-b border-[#26292E] bg-[#111214]">
      <div ref={bannerRef} className="relative h-[116px] w-full overflow-hidden">
        <canvas
          ref={canvasRef}
          aria-label="Live pixel sky"
          className="h-full w-full object-cover"
          style={{ imageRendering: 'pixelated' }}
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-2 mx-auto flex max-w-4xl items-center justify-between px-6 font-mono text-[11px] text-[#9499A3]">
          <span>{closed ? '' : timeLabel}</span>
          <span className="hidden sm:inline">
            {closed
              ? locale === 'id'
                ? 'Mode senja aktif · tarik tali untuk buka langit'
                : 'Blinds closed · pull cord to open sky'
              : locale === 'id'
                ? 'Tarik tali di kanan untuk ganti aksen'
                : 'Pull cord to toggle sky & accent'}
          </span>
        </div>
      </div>

      <button
        ref={cordRef}
        type="button"
        onClick={handleCordPull}
        aria-pressed={closed}
        aria-label={locale === 'id' ? 'Tarik tali langit pixel' : 'Pull pixel sky cord'}
        title={closed ? 'Open sky (#38BDF8)' : 'Close sky (#F59E0B)'}
        className="group absolute right-5 top-0 z-50 flex cursor-grab flex-col items-center px-3 pb-3 active:cursor-grabbing sm:right-10"
      >
        <span
          ref={lineRef}
          className="block h-[56px] w-[2px] border-l-2 border-dashed border-[var(--accent)] transition-colors"
        />
        <span className="flex h-6 w-5 items-center justify-center rounded-sm border border-[var(--accent)] bg-[#181A1D] shadow-sm transition-transform group-hover:translate-y-0.5">
          <span className="h-2 w-2 bg-[var(--accent)]" />
        </span>
      </button>
    </div>
  )
}
