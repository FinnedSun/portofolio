import type { CollectionConfig } from 'payload'
import { createCollectionRevalidationHooks } from '@/lib/revalidation'

export const Certificates: CollectionConfig = {
  slug: 'certificates',
  admin: {
    useAsTitle: 'title',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true,
    },
    {
      name: 'issuer',
      type: 'text',
      required: true,
      localized: true,
    },
    {
      name: 'issuedDate',
      type: 'date',
    },
    {
      name: 'expiryDate',
      type: 'date',
    },
    {
      name: 'credentialUrl',
      type: 'text',
    },
    {
      name: 'certificateImage',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'displayOrder',
      type: 'number',
      defaultValue: 0,
    },
  ],
  hooks: createCollectionRevalidationHooks(['certificates']),
}
