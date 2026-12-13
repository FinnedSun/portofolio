'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useRef, type ReactNode } from 'react'

interface PixelHoverCardProps {
  children: ReactNode
  className?: string
  showTape?: boolean
}

export function PixelHoverCard({ children, className = '', showTape = true }: PixelHoverCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null)
  const shadowRef = useRef<HTMLDivElement | null>(null)

  const { contextSafe } = useGSAP({ scope: cardRef })

  const onEnter = contextSafe(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (cardRef.current) {
      gsap.to(cardRef.current, {
        x: -3,
        y: -3,
        borderColor: 'var(--accent)',
        duration: 0.22,
        ease: 'power2.out',
      })
    }
    if (shadowRef.current) {
      gsap.to(shadowRef.current, {
        opacity: 1,
        x: 4,
        y: 4,
        duration: 0.22,
        ease: 'power2.out',
      })
    }
  })

  const onLeave = contextSafe(() => {
    if (cardRef.current) {
      gsap.to(cardRef.current, {
        x: 0,
        y: 0,
        borderColor: '#26292E',
        duration: 0.25,
        ease: 'power2.out',
      })
    }
    if (shadowRef.current) {
      gsap.to(shadowRef.current, {
        opacity: 0,
        x: 0,
        y: 0,
        duration: 0.25,
        ease: 'power2.out',
      })
    }
  })

  return (
    <div className="relative" onMouseEnter={onEnter} onMouseLeave={onLeave}>
      <div
        ref={shadowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded border border-[var(--accent)] bg-[var(--accent)] opacity-0"
      />
      <div
        ref={cardRef}
        className={`relative rounded border border-[#26292E] bg-[#181A1D] ${className}`}
      >
        {showTape ? <span className="pixel-tape" aria-hidden="true" /> : null}
        {children}
      </div>
    </div>
  )
}
