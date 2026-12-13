import type { MCPPluginConfig } from '@payloadcms/plugin-mcp'
import { uploadMediaTool } from './uploadMediaTool'

const NO_DELETE = {
  find: true,
  create: true,
  update: true,
  delete: false,
} as const

export function buildMcpPluginConfig(): MCPPluginConfig {
  return {
    collections: {
      articles: {
        enabled: NO_DELETE,
        description:
          'Portfolio articles and blog posts. MANDATORY BILINGUAL (id + en) on the SAME document id: call createArticles with locale "id" (or "en") first, then immediately call updateArticles with the returned id and the second locale. Set _status: "published", publishedAt (ISO 8601), excerpt, tags, and localized meta. Cover image: 1200x630 px (or 1600x900 px). Inline doc screenshots: 1280x800 px (16:10, PNG/WebP, <500 KB) embedded via Lexical node {"type":"upload","version":3,"relationTo":"media","value":<mediaId>}.',
      },
      projects: {
        enabled: NO_DELETE,
        description:
          'Portfolio projects and case studies (bilingual: pass locale "id" or "en"). Cover image (rendered 16:10): 1280x800 px or 1600x1000 px (PNG/WebP).',
      },
      tags: { enabled: NO_DELETE, description: 'Article and project tags' },
      skills: { enabled: NO_DELETE, description: 'Technical skills' },
      certificates: { enabled: NO_DELETE, description: 'Certifications and credentials' },
      experiences: { enabled: NO_DELETE, description: 'Work experiences' },
      media: {
        enabled: NO_DELETE,
        description:
          'Uploaded media metadata. Use uploadMedia tool for binary uploads (recommended: 1280x800 px 16:10 for screenshots/projects, 1200x630 px for article covers, PNG/WebP <500 KB).',
      },
    },
    globals: {
      'site-settings': {
        enabled: { find: true, update: true },
        description: 'Global portfolio site settings',
      },
    },
    mcp: {
      tools: [uploadMediaTool],
    },
  }
}
