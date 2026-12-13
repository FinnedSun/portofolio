import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: {
    useAsTitle: 'email',
  },
  fields: [
    {
      name: 'githubId',
      type: 'text',
      unique: true,
      index: true,
    },
    {
      name: 'githubUsername',
      type: 'text',
    },
    {
      name: 'name',
      type: 'text',
    },
    {
      name: 'avatarUrl',
      type: 'text',
    },
  ],
}
