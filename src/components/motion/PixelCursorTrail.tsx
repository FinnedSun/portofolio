'use client'

import gsap from 'gsap'
import { useEffect, useRef } from 'react'

const TRAIL_COUNT = 12

export function PixelCursorTrail() {
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarse = window.matchMedia('(pointer: coarse)').matches
    if (reduced || coarse || !containerRef.current) return

    const dots = Array.from(containerRef.current.children) as HTMLElement[]
    let index = 0
    let lastTime = 0

    const onMove = (e: MouseEvent) => {
      const now = performance.now()
      if (now - lastTime < 28) return
      lastTime = now

      const dot = dots[index % dots.length]
      index += 1
      gsap.killTweensOf(dot)
      gsap.set(dot, {
        x: e.clientX - 5,
        y: e.clientY - 5,
        opacity: 0.75,
        scale: 1,
      })
      gsap.to(dot, {
        opacity: 0,
        scale: 0.4,
        duration: 0.55,
        ease: 'power2.out',
      })
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    return () => {
      window.removeEventListener('mousemove', onMove)
      dots.forEach((d) => gsap.killTweensOf(d))
    }
  }, [])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {Array.from({ length: TRAIL_COUNT }).map((_, i) => (
        <span
          key={i}
          className="absolute left-0 top-0 h-2.5 w-2.5 bg-[var(--accent)] opacity-0"
        />
      ))}
    </div>
  )
}
