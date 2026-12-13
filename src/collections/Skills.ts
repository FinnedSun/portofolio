import type { CollectionConfig } from 'payload'
import { createCollectionRevalidationHooks } from '@/lib/revalidation'

export const Skills: CollectionConfig = {
  slug: 'skills',
  admin: {
    useAsTitle: 'name',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: [
        { label: 'Languages & Frameworks', value: 'languages-frameworks' },
        { label: 'Databases & Tools', value: 'databases-tools' },
        { label: 'Core Competencies', value: 'core-competencies' },
      ],
    },
    {
      name: 'proficiency',
      type: 'text',
    },
    {
      name: 'iconName',
      type: 'text',
    },
    {
      name: 'displayOrder',
      type: 'number',
      defaultValue: 0,
    },
  ],
  hooks: createCollectionRevalidationHooks(['skills']),
}
