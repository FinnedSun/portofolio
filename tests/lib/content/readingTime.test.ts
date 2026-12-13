import { describe, expect, it } from 'vitest'
import { calculateReadingTimeMinutes } from '@/lib/content/readingTime'

describe('calculateReadingTimeMinutes', () => {
  it('returns minimum 1 minute for empty or short Lexical content', () => {
    expect(calculateReadingTimeMinutes(null)).toBe(1)
    expect(calculateReadingTimeMinutes({ root: { children: [{ text: 'Hello world' }] } })).toBe(1)
  })

  it('estimates ~200 words per minute across nested Lexical nodes', () => {
    const words = Array.from({ length: 450 }, (_, i) => `word${i}`).join(' ')
    const doc = { root: { children: [{ children: [{ text: words }] }] } }
    expect(calculateReadingTimeMinutes(doc)).toBe(3)
  })
})
