import config from '@payload-config'
import { getPayload, type Where } from 'payload'
import { detectFallback, type Locale } from '@/lib/i18n/locales'
import { SEED_SITE_SETTINGS } from '@/seed/portfolioData'

export type ProjectCategory = 'fullstack' | 'ai-data' | 'government' | 'frontend'
export type SkillCategory = 'languages-frameworks' | 'databases-tools' | 'core-competencies'

export interface SeoMeta {
  title: string | null
  description: string | null
  imageUrl: string | null
}

export interface SiteSettingsData {
  heroHeadline: string
  heroSubheadline: string
  roleTitle: string
  aboutBio: string
  availabilityBadge: string
  portraitImageUrl: string
  cvFileUrl: string | null
  email: string
  linkedinUrl: string
  githubUrl: string
}

export interface ProjectItem {
  id: string
  title: string
  slug: string
  summary: string
  caseStudyContent: unknown
  featured: boolean
  displayOrder: number
  category: ProjectCategory
  techStack: string[]
  liveUrl: string | null
  repoUrl: string | null
  isPrivateRepo: boolean
  coverImageUrl: string | null
  galleryUrls: string[]
  updatedAt: string | null
  meta: SeoMeta
  isFallback: boolean
}

export interface ExperienceItem {
  id: string
  role: string
  organization: string
  location: string | null
  startDate: string
  endDate: string | null
  isCurrent: boolean
  highlights: string[]
  displayOrder: number
}

export interface SkillItem {
  id: string
  name: string
  category: SkillCategory
  proficiency: string | null
  iconName: string | null
  displayOrder: number
}

export interface CertificateItem {
  id: string
  title: string
  issuer: string
  issuedDate: string | null
  expiryDate: string | null
  credentialUrl: string | null
  certificateImageUrl: string | null
  displayOrder: number
}

export interface TagItem {
  id: string
  name: string
  slug: string
}

export interface ArticleItem {
  id: string
  title: string
  slug: string
  excerpt: string | null
  content: unknown
  coverImageUrl: string | null
  tags: TagItem[]
  readingTime: number
  publishedAt: string | null
  updatedAt: string | null
  meta: SeoMeta
  isFallback: boolean
}

export interface HomePageData {
  siteSettings: SiteSettingsData
  featuredProjects: ProjectItem[]
  experiences: ExperienceItem[]
  skills: SkillItem[]
  certificates: CertificateItem[]
  latestArticles: ArticleItem[]
}

const DEFAULT_PORTRAIT_PATH = '/images/portrait-matte.png'

function getFallbackLocale(locale: Locale): Locale {
  return locale === 'en' ? 'id' : 'en'
}

export function isValidExternalUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  if (!trimmed) return false
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

function getMediaUrl(media: unknown): string | null {
  if (!media || typeof media !== 'object') return null
  const url = (media as { url?: unknown }).url
  return typeof url === 'string' && url.trim().length > 0 ? url.trim() : null
}

function getDefaultSiteSettings(locale: Locale): SiteSettingsData {
  const localized = SEED_SITE_SETTINGS.locales[locale]
  return {
    heroHeadline: localized.heroHeadline,
    heroSubheadline: localized.heroSubheadline,
    roleTitle: localized.roleTitle,
    aboutBio: localized.aboutBio,
    availabilityBadge: localized.availabilityBadge,
    portraitImageUrl: DEFAULT_PORTRAIT_PATH,
    cvFileUrl: null,
    email: SEED_SITE_SETTINGS.email,
    linkedinUrl: SEED_SITE_SETTINGS.linkedinUrl,
    githubUrl: SEED_SITE_SETTINGS.githubUrl,
  }
}

function isLocaleMap(value: unknown): value is Partial<Record<Locale, unknown>> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const keys = Object.keys(value)
  return keys.length > 0 && keys.every((k) => k === 'en' || k === 'id')
}

function isNonEmptyLocalizedValue(value: unknown): boolean {
  if (value === null || value === undefined) return false
  if (typeof value === 'string') return value.trim().length > 0
  if (typeof value === 'object' && 'root' in value) {
    const root = (value as { root?: { children?: unknown[] } }).root
    return Array.isArray(root?.children) && root.children.length > 0
  }
  return true
}

export function resolveLocalizedValue<T>(
  field: unknown,
  requestedLocale: Locale,
): { value: T | undefined; usedFallback: boolean } {
  if (!isLocaleMap(field)) {
    return { value: field as T, usedFallback: false }
  }

  const primary = field[requestedLocale]
  if (isNonEmptyLocalizedValue(primary)) {
    return { value: primary as T, usedFallback: false }
  }

  const fallbackLocale = getFallbackLocale(requestedLocale)
  const fallback = field[fallbackLocale]
  if (isNonEmptyLocalizedValue(fallback)) {
    return { value: fallback as T, usedFallback: true }
  }

  return { value: undefined, usedFallback: false }
}

function mapSeoMeta(meta: unknown, requestedLocale: Locale): SeoMeta {
  if (!meta || typeof meta !== 'object') {
    return { title: null, description: null, imageUrl: null }
  }
  const record = meta as { title?: unknown; description?: unknown; image?: unknown }
  const title = resolveLocalizedValue<string>(record.title, requestedLocale).value
  const description = resolveLocalizedValue<string>(record.description, requestedLocale).value
  const image = resolveLocalizedValue<unknown>(record.image, requestedLocale).value
  return {
    title: typeof title === 'string' && title.trim() ? title.trim() : null,
    description:
      typeof description === 'string' && description.trim() ? description.trim() : null,
    imageUrl: getMediaUrl(image),
  }
}

export function mapProjectDoc(
  doc: Record<string, unknown>,
  requestedLocale: Locale,
): ProjectItem {
  const rawStack = Array.isArray(doc.techStack) ? doc.techStack : []
  const rawGallery = Array.isArray(doc.gallery) ? doc.gallery : []

  const titleRes = resolveLocalizedValue<string>(doc.title, requestedLocale)
  const summaryRes = resolveLocalizedValue<string>(doc.summary, requestedLocale)
  const caseStudyRes = resolveLocalizedValue<unknown>(doc.caseStudyContent, requestedLocale)
  const docLocale = typeof doc.locale === 'string' ? doc.locale : undefined
  const isFallback =
    doc._localeFallback === true ||
    titleRes.usedFallback ||
    summaryRes.usedFallback ||
    caseStudyRes.usedFallback ||
    detectFallback(requestedLocale, docLocale, doc as { _localeFallback?: boolean })

  return {
    id: String(doc.id ?? ''),
    title: String(titleRes.value ?? ''),
    slug: String(doc.slug ?? ''),
    summary: String(summaryRes.value ?? ''),
    caseStudyContent: caseStudyRes.value ?? null,
    featured: Boolean(doc.featured),
    displayOrder: typeof doc.displayOrder === 'number' ? doc.displayOrder : 0,
    category: (doc.category as ProjectCategory) ?? 'fullstack',
    techStack: rawStack
      .map((item) => (item && typeof item === 'object' ? (item as { name?: unknown }).name : null))
      .filter((name): name is string => typeof name === 'string' && name.trim().length > 0),
    liveUrl: isValidExternalUrl(doc.liveUrl) ? doc.liveUrl.trim() : null,
    repoUrl: isValidExternalUrl(doc.repoUrl) ? doc.repoUrl.trim() : null,
    isPrivateRepo: Boolean(doc.isPrivateRepo),
    coverImageUrl: getMediaUrl(doc.coverImage),
    galleryUrls: rawGallery
      .map((item) =>
        item && typeof item === 'object' ? getMediaUrl((item as { image?: unknown }).image) : null,
      )
      .filter((url): url is string => url !== null),
    updatedAt: typeof doc.updatedAt === 'string' ? doc.updatedAt : null,
    meta: mapSeoMeta(doc.meta, requestedLocale),
    isFallback,
  }
}

function mapTagDoc(doc: unknown, requestedLocale: Locale): TagItem | null {
  if (!doc || typeof doc !== 'object') return null
  const record = doc as { id?: unknown; name?: unknown; slug?: unknown }
  const resolvedName = resolveLocalizedValue<string>(record.name, requestedLocale).value
  if (typeof resolvedName !== 'string' || typeof record.slug !== 'string') return null
  return {
    id: String(record.id ?? ''),
    name: resolvedName,
    slug: record.slug,
  }
}

export function mapArticleDoc(
  doc: Record<string, unknown>,
  requestedLocale: Locale,
): ArticleItem {
  const rawTags = Array.isArray(doc.tags) ? doc.tags : []

  const titleRes = resolveLocalizedValue<string>(doc.title, requestedLocale)
  const excerptRes = resolveLocalizedValue<string>(doc.excerpt, requestedLocale)
  const contentRes = resolveLocalizedValue<unknown>(doc.content, requestedLocale)
  const docLocale = typeof doc.locale === 'string' ? doc.locale : undefined
  const isFallback =
    doc._localeFallback === true ||
    titleRes.usedFallback ||
    excerptRes.usedFallback ||
    contentRes.usedFallback ||
    detectFallback(requestedLocale, docLocale, doc as { _localeFallback?: boolean })

  return {
    id: String(doc.id ?? ''),
    title: String(titleRes.value ?? ''),
    slug: String(doc.slug ?? ''),
    excerpt:
      typeof excerptRes.value === 'string' && excerptRes.value.trim()
        ? excerptRes.value
        : null,
    content: contentRes.value ?? null,
    coverImageUrl: getMediaUrl(doc.coverImage),
    tags: rawTags
      .map((tag) => mapTagDoc(tag, requestedLocale))
      .filter((tag): tag is TagItem => tag !== null),
    readingTime: typeof doc.readingTime === 'number' && doc.readingTime > 0 ? doc.readingTime : 1,
    publishedAt: typeof doc.publishedAt === 'string' ? doc.publishedAt : null,
    updatedAt: typeof doc.updatedAt === 'string' ? doc.updatedAt : null,
    meta: mapSeoMeta(doc.meta, requestedLocale),
    isFallback,
  }
}

export async function getPublishedProjects(
  locale: Locale,
  options?: { category?: string; featuredOnly?: boolean; limit?: number },
): Promise<ProjectItem[]> {
  try {
    const payload = await getPayload({ config })
    const conditions: Where[] = [{ _status: { equals: 'published' } }]

    if (options?.featuredOnly) {
      conditions.push({ featured: { equals: true } })
    }
    if (options?.category && options.category !== 'all') {
      conditions.push({ category: { equals: options.category } })
    }

    const result = await payload.find({
      collection: 'projects',
      locale: 'all',
      where: conditions.length === 1 ? conditions[0] : { and: conditions },
      sort: 'displayOrder',
      limit: options?.limit ?? 50,
      depth: 1,
    })

    return result.docs.map((doc) =>
      mapProjectDoc(doc as unknown as Record<string, unknown>, locale),
    )
  } catch {
    return []
  }
}

export async function getProjectBySlug(slug: string, locale: Locale): Promise<ProjectItem | null> {
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'projects',
      locale: 'all',
      where: {
        and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }],
      },
      limit: 1,
      depth: 1,
    })

    const doc = result.docs[0]
    if (!doc) return null
    return mapProjectDoc(doc as unknown as Record<string, unknown>, locale)
  } catch {
    return null
  }
}

export async function getPublishedArticles(
  locale: Locale,
  options?: { tagSlug?: string; limit?: number },
): Promise<ArticleItem[]> {
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'articles',
      locale: 'all',
      where: { _status: { equals: 'published' } },
      sort: '-publishedAt',
      limit: options?.tagSlug ? 100 : (options?.limit ?? 50),
      depth: 1,
    })

    const mapped = result.docs.map((doc) =>
      mapArticleDoc(doc as unknown as Record<string, unknown>, locale),
    )

    if (options?.tagSlug) {
      const filtered = mapped.filter((article) =>
        article.tags.some((tag) => tag.slug === options.tagSlug),
      )
      return options.limit ? filtered.slice(0, options.limit) : filtered
    }

    return mapped
  } catch {
    return []
  }
}

export async function getArticleBySlug(slug: string, locale: Locale): Promise<ArticleItem | null> {
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'articles',
      locale: 'all',
      where: {
        and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }],
      },
      limit: 1,
      depth: 1,
    })

    const doc = result.docs[0]
    if (!doc) return null
    return mapArticleDoc(doc as unknown as Record<string, unknown>, locale)
  } catch {
    return null
  }
}

export async function getAllTags(locale: Locale): Promise<TagItem[]> {
  try {
    const payload = await getPayload({ config })
    const result = await payload.find({
      collection: 'tags',
      locale,
      fallbackLocale: getFallbackLocale(locale),
      sort: 'name',
      limit: 100,
      depth: 0,
    })

    return result.docs
      .map((doc) => mapTagDoc(doc, locale))
      .filter((tag): tag is TagItem => tag !== null)
  } catch {
    return []
  }
}

export async function getHomePageData(locale: Locale): Promise<HomePageData> {
  const defaults = getDefaultSiteSettings(locale)
  const fallbackLocale = getFallbackLocale(locale)

  try {
    const payload = await getPayload({ config })

    const [settingsDoc, projectsRes, experiencesRes, skillsRes, certificatesRes, articlesRes] =
      await Promise.all([
        payload
          .findGlobal({
            slug: 'site-settings',
            locale,
            fallbackLocale,
            depth: 1,
          })
          .catch(() => null),
        payload
          .find({
            collection: 'projects',
            locale,
            fallbackLocale,
            where: {
              and: [{ _status: { equals: 'published' } }, { featured: { equals: true } }],
            },
            sort: 'displayOrder',
            limit: 6,
            depth: 1,
          })
          .catch(() => ({ docs: [] })),
        payload
          .find({
            collection: 'experiences',
            locale,
            fallbackLocale,
            sort: 'displayOrder',
            limit: 20,
            depth: 0,
          })
          .catch(() => ({ docs: [] })),
        payload
          .find({
            collection: 'skills',
            locale,
            fallbackLocale,
            sort: 'displayOrder',
            limit: 50,
            depth: 0,
          })
          .catch(() => ({ docs: [] })),
        payload
          .find({
            collection: 'certificates',
            locale,
            fallbackLocale,
            sort: 'displayOrder',
            limit: 20,
            depth: 1,
          })
          .catch(() => ({ docs: [] })),
        payload
          .find({
            collection: 'articles',
            locale,
            fallbackLocale,
            where: { _status: { equals: 'published' } },
            sort: '-publishedAt',
            limit: 3,
            depth: 1,
          })
          .catch(() => ({ docs: [] })),
      ])

    const settingsRecord = settingsDoc as unknown as Record<string, unknown> | null

    const siteSettings: SiteSettingsData = settingsRecord
      ? {
          heroHeadline:
            typeof settingsRecord.heroHeadline === 'string' && settingsRecord.heroHeadline.trim()
              ? settingsRecord.heroHeadline
              : defaults.heroHeadline,
          heroSubheadline:
            typeof settingsRecord.heroSubheadline === 'string' &&
            settingsRecord.heroSubheadline.trim()
              ? settingsRecord.heroSubheadline
              : defaults.heroSubheadline,
          roleTitle:
            typeof settingsRecord.roleTitle === 'string' && settingsRecord.roleTitle.trim()
              ? settingsRecord.roleTitle
              : defaults.roleTitle,
          aboutBio:
            typeof settingsRecord.aboutBio === 'string' && settingsRecord.aboutBio.trim()
              ? settingsRecord.aboutBio
              : defaults.aboutBio,
          availabilityBadge:
            typeof settingsRecord.availabilityBadge === 'string' &&
            settingsRecord.availabilityBadge.trim()
              ? settingsRecord.availabilityBadge
              : defaults.availabilityBadge,
          portraitImageUrl:
            getMediaUrl(settingsRecord.portraitImage) ?? defaults.portraitImageUrl,
          cvFileUrl: getMediaUrl(settingsRecord.cvFile),
          email:
            typeof settingsRecord.email === 'string' && settingsRecord.email.trim()
              ? settingsRecord.email
              : defaults.email,
          linkedinUrl: isValidExternalUrl(settingsRecord.linkedinUrl)
            ? settingsRecord.linkedinUrl.trim()
            : defaults.linkedinUrl,
          githubUrl: isValidExternalUrl(settingsRecord.githubUrl)
            ? settingsRecord.githubUrl.trim()
            : defaults.githubUrl,
        }
      : defaults

    const experiences: ExperienceItem[] = experiencesRes.docs.map((doc) => {
      const record = doc as unknown as Record<string, unknown>
      const rawHighlights = Array.isArray(record.highlights) ? record.highlights : []
      return {
        id: String(record.id ?? ''),
        role: String(record.role ?? ''),
        organization: String(record.organization ?? ''),
        location:
          typeof record.location === 'string' && record.location.trim() ? record.location : null,
        startDate: String(record.startDate ?? ''),
        endDate: typeof record.endDate === 'string' && record.endDate ? record.endDate : null,
        isCurrent: Boolean(record.isCurrent),
        highlights: rawHighlights
          .map((item) =>
            item && typeof item === 'object' ? (item as { point?: unknown }).point : null,
          )
          .filter((point): point is string => typeof point === 'string' && point.trim().length > 0),
        displayOrder: typeof record.displayOrder === 'number' ? record.displayOrder : 0,
      }
    })

    const skills: SkillItem[] = skillsRes.docs.map((doc) => {
      const record = doc as unknown as Record<string, unknown>
      return {
        id: String(record.id ?? ''),
        name: String(record.name ?? ''),
        category: (record.category as SkillCategory) ?? 'languages-frameworks',
        proficiency:
          typeof record.proficiency === 'string' && record.proficiency.trim()
            ? record.proficiency
            : null,
        iconName:
          typeof record.iconName === 'string' && record.iconName.trim() ? record.iconName : null,
        displayOrder: typeof record.displayOrder === 'number' ? record.displayOrder : 0,
      }
    })

    const certificates: CertificateItem[] = certificatesRes.docs.map((doc) => {
      const record = doc as unknown as Record<string, unknown>
      return {
        id: String(record.id ?? ''),
        title: String(record.title ?? ''),
        issuer: String(record.issuer ?? ''),
        issuedDate:
          typeof record.issuedDate === 'string' && record.issuedDate ? record.issuedDate : null,
        expiryDate:
          typeof record.expiryDate === 'string' && record.expiryDate ? record.expiryDate : null,
        credentialUrl: isValidExternalUrl(record.credentialUrl)
          ? record.credentialUrl.trim()
          : null,
        certificateImageUrl: getMediaUrl(record.certificateImage),
        displayOrder: typeof record.displayOrder === 'number' ? record.displayOrder : 0,
      }
    })

    return {
      siteSettings,
      featuredProjects: projectsRes.docs.map((doc) =>
        mapProjectDoc(doc as unknown as Record<string, unknown>, locale),
      ),
      experiences,
      skills,
      certificates,
      latestArticles: articlesRes.docs.map((doc) =>
        mapArticleDoc(doc as unknown as Record<string, unknown>, locale),
      ),
    }
  } catch {
    return {
      siteSettings: defaults,
      featuredProjects: [],
      experiences: [],
      skills: [],
      certificates: [],
      latestArticles: [],
    }
  }
}
