import type { CollectionConfig } from 'payload'
import { calculateReadingTimeMinutes } from '@/lib/content/readingTime'
import { createCollectionRevalidationHooks } from '@/lib/revalidation'

export const Articles: CollectionConfig = {
  slug: 'articles',
  admin: {
    useAsTitle: 'title',
  },
  versions: {
    drafts: true,
  },
  access: {
    read: ({ req }) => (req.user ? true : { _status: { equals: 'published' } }),
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'excerpt',
      type: 'textarea',
      localized: true,
    },
    {
      name: 'content',
      type: 'richText',
      required: true,
      localized: true,
    },
    {
      name: 'coverImage',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'tags',
      type: 'relationship',
      relationTo: 'tags',
      hasMany: true,
    },
    {
      name: 'readingTime',
      type: 'number',
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'publishedAt',
      type: 'date',
    },
  ],
  hooks: {
    beforeChange: [
      ({ data }) => {
        if (data?.content) {
          return {
            ...data,
            readingTime: calculateReadingTimeMinutes(data.content),
          }
        }
        return data
      },
    ],
    ...createCollectionRevalidationHooks(['articles']),
  },
}
