'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { ReactNode } from 'react'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, useGSAP)
}

interface GsapProviderProps {
  children: ReactNode
}

export function GsapProvider({ children }: GsapProviderProps) {
  useGSAP(() => {
    ScrollTrigger.refresh()
  })

  return <>{children}</>
}
