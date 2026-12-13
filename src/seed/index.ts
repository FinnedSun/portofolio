import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getPayload, type Payload, type Where } from 'payload'
import {
  SEED_CERTIFICATES,
  SEED_EXPERIENCES,
  SEED_PROJECTS,
  SEED_SITE_SETTINGS,
  SEED_SKILLS,
} from './portfolioData'

type LocalizedRecordResult = {
  id: number | string
  highlights?: Array<{ id?: string | null }> | null
}

async function upsertByWhere(
  payload: Payload,
  collection: 'projects' | 'experiences' | 'certificates' | 'skills',
  where: Where,
  enData: Record<string, unknown>,
  idData?: Record<string, unknown> | ((createdOrUpdated: LocalizedRecordResult) => Record<string, unknown>),
): Promise<void> {
  const existing = await payload.find({
    collection,
    locale: 'en',
    where,
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })

  const doc = (
    existing.docs.length > 0
      ? await payload.update({
          collection,
          id: existing.docs[0].id,
          locale: 'en',
          data: enData,
          overrideAccess: true,
        })
      : await payload.create({
          collection,
          locale: 'en',
          data: enData as never,
          overrideAccess: true,
        })
  ) as LocalizedRecordResult

  if (!idData) return

  const resolvedIdData = typeof idData === 'function' ? idData(doc) : idData
  await payload.update({
    collection,
    id: doc.id,
    locale: 'id',
    data: resolvedIdData,
    overrideAccess: true,
  })
}

export async function seedPortfolio(payload: Payload): Promise<void> {
  for (const project of SEED_PROJECTS) {
    await upsertByWhere(
      payload,
      'projects',
      { slug: { equals: project.slug } },
      {
        slug: project.slug,
        category: project.category,
        featured: project.featured,
        displayOrder: project.displayOrder,
        techStack: project.techStack.map((name) => ({ name })),
        liveUrl: project.liveUrl,
        repoUrl: project.repoUrl,
        isPrivateRepo: project.isPrivateRepo,
        _status: 'published',
        ...project.locales.en,
      },
      {
        _status: 'published',
        ...project.locales.id,
      },
    )
  }

  for (const experience of SEED_EXPERIENCES) {
    await upsertByWhere(
      payload,
      'experiences',
      {
        and: [
          { organization: { equals: experience.locales.en.organization } },
          { role: { equals: experience.locales.en.role } },
        ],
      },
      {
        startDate: experience.startDate,
        endDate: experience.endDate,
        isCurrent: experience.isCurrent,
        displayOrder: experience.displayOrder,
        role: experience.locales.en.role,
        organization: experience.locales.en.organization,
        location: experience.locales.en.location,
        highlights: experience.locales.en.highlights.map((point) => ({ point })),
      },
      (doc) => {
        const rowIds = (doc.highlights ?? []).map((row) => row.id).filter(Boolean)
        return {
          role: experience.locales.id.role,
          organization: experience.locales.id.organization,
          location: experience.locales.id.location,
          highlights: experience.locales.id.highlights.map((point, index) => ({
            ...(rowIds[index] ? { id: rowIds[index] } : {}),
            point,
          })),
        }
      },
    )
  }

  for (const certificate of SEED_CERTIFICATES) {
    await upsertByWhere(
      payload,
      'certificates',
      { title: { equals: certificate.locales.en.title } },
      {
        issuedDate: certificate.issuedDate,
        expiryDate: certificate.expiryDate,
        displayOrder: certificate.displayOrder,
        ...certificate.locales.en,
      },
      certificate.locales.id,
    )
  }

  for (const skill of SEED_SKILLS) {
    await upsertByWhere(payload, 'skills', { name: { equals: skill.name } }, { ...skill })
  }

  await payload.updateGlobal({
    slug: 'site-settings',
    locale: 'en',
    data: {
      email: SEED_SITE_SETTINGS.email,
      linkedinUrl: SEED_SITE_SETTINGS.linkedinUrl,
      githubUrl: SEED_SITE_SETTINGS.githubUrl,
      ...SEED_SITE_SETTINGS.locales.en,
    },
    overrideAccess: true,
  })

  await payload.updateGlobal({
    slug: 'site-settings',
    locale: 'id',
    data: SEED_SITE_SETTINGS.locales.id,
    overrideAccess: true,
  })
}

function loadEnvFiles(): void {
  const loader = (process as NodeJS.Process & { loadEnvFile?: (path?: string) => void }).loadEnvFile
  if (typeof loader !== 'function') return

  for (const file of ['.env.local', '.env']) {
    try {
      loader(path.resolve(process.cwd(), file))
    } catch {
      // Ignore missing optional env files
    }
  }
}

async function runCli(): Promise<void> {
  loadEnvFiles()
  const { default: config } = await import('@payload-config')
  const payload = await getPayload({ config })
  await seedPortfolio(payload)
  console.log('Portfolio seed completed.')
}

const isMainModule =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  typeof process.argv[1] === 'string' &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isMainModule) {
  runCli()
    .then(() => process.exit(0))
    .catch((error: unknown) => {
      console.error('Portfolio seed failed:', error)
      process.exit(1)
    })
}
