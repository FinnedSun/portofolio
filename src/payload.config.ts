import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { mcpPlugin } from '@payloadcms/plugin-mcp'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { buildConfig, type Plugin } from 'payload'
import sharp from 'sharp'
import { Articles } from './collections/Articles'
import { Certificates } from './collections/Certificates'
import { Experiences } from './collections/Experiences'
import { Media } from './collections/Media'
import { Projects } from './collections/Projects'
import { Skills } from './collections/Skills'
import { Tags } from './collections/Tags'
import { Users } from './collections/Users'
import { SiteSettings } from './globals/SiteSettings'
import { buildMcpPluginConfig } from './lib/mcp/config'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const plugins: Plugin[] = [
  mcpPlugin(buildMcpPluginConfig()),
  seoPlugin({
    collections: ['projects', 'articles'],
    uploadsCollection: 'media',
  }),
  s3Storage({
    enabled: Boolean(process.env.NEON_STORAGE_BUCKET),
    alwaysInsertFields: true,
    collections: {
      media: true,
    },
    bucket: process.env.NEON_STORAGE_BUCKET || '',
    clientUploads: true,
    config: {
      endpoint: process.env.NEON_STORAGE_ENDPOINT || '',
      region: process.env.NEON_STORAGE_REGION || 'us-east-2',
      forcePathStyle: true,
      credentials: {
        accessKeyId: process.env.NEON_STORAGE_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.NEON_STORAGE_SECRET_ACCESS_KEY || '',
      },
    },
  }),
]

export default buildConfig({
  admin: {
    user: Users.slug,
    components: {
      afterLogin: ['@/components/admin/GitHubLoginButton#GitHubLoginButton'],
    },
  },
  collections: [Users, Media, Tags, Skills, Certificates, Experiences, Projects, Articles],
  globals: [SiteSettings],
  plugins,
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
  }),
  localization: {
    locales: ['en', 'id'],
    defaultLocale: 'en',
    fallback: true,
  },
  sharp,
})
