import type { GlobalConfig } from 'payload'
import { createGlobalRevalidationHooks } from '@/lib/revalidation'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'heroHeadline',
      type: 'text',
      required: true,
      localized: true,
    },
    {
      name: 'heroSubheadline',
      type: 'text',
      localized: true,
    },
    {
      name: 'roleTitle',
      type: 'text',
      localized: true,
    },
    {
      name: 'aboutBio',
      type: 'textarea',
      localized: true,
    },
    {
      name: 'availabilityBadge',
      type: 'text',
      localized: true,
    },
    {
      name: 'portraitImage',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'cvFile',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'email',
      type: 'email',
    },
    {
      name: 'linkedinUrl',
      type: 'text',
    },
    {
      name: 'githubUrl',
      type: 'text',
    },
  ],
  hooks: createGlobalRevalidationHooks(['site-settings']),
}
