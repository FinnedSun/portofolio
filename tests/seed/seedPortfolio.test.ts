import type { Payload } from 'payload'
import { describe, expect, it, vi } from 'vitest'
import { seedPortfolio } from '@/seed'
import {
  SEED_CERTIFICATES,
  SEED_EXPERIENCES,
  SEED_PROJECTS,
  SEED_SITE_SETTINGS,
  SEED_SKILLS,
} from '@/seed/portfolioData'

function createMockPayload() {
  type StoredDoc = {
    id: number
    base: Record<string, unknown>
    locales: Record<string, Record<string, unknown>>
  }

  const store: Record<'projects' | 'experiences' | 'certificates' | 'skills', StoredDoc[]> = {
    projects: [],
    experiences: [],
    certificates: [],
    skills: [],
  }

  let nextId = 1

  const getField = (doc: StoredDoc, field: string, locale = 'en') =>
    doc.locales[locale]?.[field] ?? doc.base[field]

  const find = vi.fn(
    async ({
      collection,
      locale = 'en',
      where,
    }: {
      collection: keyof typeof store
      locale?: string
      where?: Record<string, unknown>
    }) => {
      const docs = store[collection]
        .filter((doc) => {
          if (!where) return true
          if ('slug' in where && where.slug && typeof where.slug === 'object') {
            return getField(doc, 'slug', locale) === (where.slug as { equals: unknown }).equals
          }
          if ('name' in where && where.name && typeof where.name === 'object') {
            return getField(doc, 'name', locale) === (where.name as { equals: unknown }).equals
          }
          if ('title' in where && where.title && typeof where.title === 'object') {
            return getField(doc, 'title', locale) === (where.title as { equals: unknown }).equals
          }
          if ('and' in where && Array.isArray(where.and)) {
            return where.and.every((clause) => {
              const [field, cond] = Object.entries(clause as Record<string, { equals: unknown }>)[0]
              return getField(doc, field, locale) === cond.equals
            })
          }
          return false
        })
        .map((doc) => ({ id: doc.id, ...doc.base, ...doc.locales[locale] }))
      return { docs }
    },
  )

  const create = vi.fn(
    async ({
      collection,
      locale = 'en',
      data,
    }: {
      collection: keyof typeof store
      locale?: string
      data: Record<string, unknown>
    }) => {
      const id = nextId++
      const highlights = Array.isArray(data.highlights)
        ? data.highlights.map((row, idx) => ({ ...(row as object), id: `row-${id}-${idx}` }))
        : data.highlights
      const normalized = { ...data, ...(highlights ? { highlights } : {}) }
      const entry: StoredDoc = {
        id,
        base: { ...normalized },
        locales: { [locale]: { ...normalized } },
      }
      store[collection].push(entry)
      return { id, ...normalized }
    },
  )

  const update = vi.fn(
    async ({
      collection,
      id,
      locale = 'en',
      data,
    }: {
      collection: keyof typeof store
      id: number | string
      locale?: string
      data: Record<string, unknown>
    }) => {
      const entry = store[collection].find((doc) => doc.id === id)
      if (!entry) throw new Error(`Missing doc ${id} in ${collection}`)
      entry.locales[locale] = { ...entry.locales[locale], ...data }
      return { id: entry.id, ...entry.base, ...entry.locales[locale] }
    },
  )

  const updateGlobal = vi.fn(async ({ data }: { data: Record<string, unknown> }) => data)

  return {
    payload: { find, create, update, updateGlobal } as unknown as Payload,
    store,
    spies: { find, create, update, updateGlobal },
  }
}

describe('seedPortfolio', () => {
  it('seeds all CV data, 6 projects, and site-settings without phone numbers', async () => {
    const { payload, store, spies } = createMockPayload()

    await seedPortfolio(payload)

    expect(store.projects).toHaveLength(6)
    expect(store.experiences).toHaveLength(2)
    expect(store.certificates).toHaveLength(1)
    expect(store.skills).toHaveLength(16)

    const projectBySlug = Object.fromEntries(
      store.projects.map((p) => [p.base.slug as string, p]),
    )
    expect(projectBySlug['formasi-cpns'].base.isPrivateRepo).toBe(true)
    expect(projectBySlug['formasi-cpns'].base.liveUrl).toBeNull()
    expect(projectBySlug['web-tryout'].base.isPrivateRepo).toBe(true)
    expect(projectBySlug['web-tryout'].base.liveUrl).toBeNull()
    expect(projectBySlug['csirt-sumbar'].base.isPrivateRepo).toBe(false)
    expect(projectBySlug['csirt-sumbar'].base.liveUrl).toBeNull()
    expect(projectBySlug['ai-chess'].base.liveUrl).toBe('https://ai-chess-five.vercel.app')
    expect(projectBySlug['my-tube'].base.liveUrl).toBe('https://my-tube-rho.vercel.app')
    expect(projectBySlug['sort-color'].base.liveUrl).toBe('https://sort-color.vercel.app')
    expect(projectBySlug['csirt-sumbar'].locales.en.title).toBe('CSIRT Sumbar')
    expect(projectBySlug['csirt-sumbar'].locales.id.title).toBe('CSIRT Sumbar')
    expect(store.experiences[0].locales.en.highlights).toHaveLength(3)
    expect(store.experiences[0].locales.id.highlights).toHaveLength(3)

    // Verify site-settings updated for both en and id
    expect(spies.updateGlobal).toHaveBeenCalledTimes(2)
    expect(SEED_SITE_SETTINGS.email).toBe('rayhanagungmaulana.04@gmail.com')
    expect(SEED_SITE_SETTINGS.linkedinUrl).toBe(
      'https://www.linkedin.com/in/rayhan-agung-134448188/',
    )
    expect(SEED_SITE_SETTINGS.githubUrl).toBe('https://github.com/FinnedSun')

    // Ensure personal phone number is never included
    const serialized = JSON.stringify({
      SEED_SITE_SETTINGS,
      SEED_PROJECTS,
      SEED_EXPERIENCES,
      SEED_CERTIFICATES,
      SEED_SKILLS,
    })
    expect(serialized).not.toContain('895')
    expect(serialized).not.toContain('+62')
  })

  it('is idempotent across repeated executions', async () => {
    const { payload, store, spies } = createMockPayload()

    await seedPortfolio(payload)
    const createsAfterFirstRun = spies.create.mock.calls.length

    await seedPortfolio(payload)

    expect(spies.create).toHaveBeenCalledTimes(createsAfterFirstRun)
    expect(store.projects).toHaveLength(6)
    expect(store.experiences).toHaveLength(2)
    expect(store.certificates).toHaveLength(1)
    expect(store.skills).toHaveLength(16)
  })
})
