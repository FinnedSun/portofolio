'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Image from 'next/image'
import { useRef } from 'react'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, useGSAP)
}

interface ParallaxPortraitProps {
  src: string
  alt: string
  className?: string
}

export function ParallaxPortrait({ src, alt, className = '' }: ParallaxPortraitProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const imageWrapRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const container = containerRef.current
      const imageWrap = imageWrapRef.current
      if (!container || !imageWrap) return

      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          imageWrap,
          { yPercent: -4 },
          {
            yPercent: 4,
            ease: 'none',
            scrollTrigger: {
              trigger: container,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        )
      })

      return () => mm.revert()
    },
    { scope: containerRef },
  )

  const isExternal = src.startsWith('http://') || src.startsWith('https://')

  return (
    <div
      ref={containerRef}
      className={`relative aspect-[4/5] w-full max-w-[320px] overflow-hidden rounded-xl border border-[#26292E] bg-[#181A1D] ${className}`}
    >
      <div ref={imageWrapRef} className="relative h-full w-full scale-105 will-change-transform">
        <Image
          src={src}
          alt={alt}
          fill
          priority
          unoptimized={isExternal}
          sizes="(max-width: 768px) 280px, 320px"
          className="object-cover object-top"
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111214]/45 via-transparent to-transparent"
      />
    </div>
  )
}
