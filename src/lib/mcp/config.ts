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
      articles: { enabled: NO_DELETE, description: 'Portfolio articles and blog posts' },
      projects: { enabled: NO_DELETE, description: 'Portfolio projects and case studies' },
      tags: { enabled: NO_DELETE, description: 'Article and project tags' },
      skills: { enabled: NO_DELETE, description: 'Technical skills' },
      certificates: { enabled: NO_DELETE, description: 'Certifications and credentials' },
      experiences: { enabled: NO_DELETE, description: 'Work experiences' },
      media: { enabled: NO_DELETE, description: 'Uploaded media assets' },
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
