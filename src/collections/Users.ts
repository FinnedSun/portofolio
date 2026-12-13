import { jwtVerify } from 'jose'
import {
  extractJWT,
  JWT_AUTH_VERSION,
  type AuthStrategy,
  type CollectionConfig,
} from 'payload'

const githubJwtStrategy: AuthStrategy = {
  name: 'github-jwt',
  authenticate: async ({
    headers,
    isGraphQL = false,
    payload,
    req,
    strategyName = 'github-jwt',
  }) => {
    try {
      const token = extractJWT({ headers, payload, req })
      if (!token) {
        return { user: null }
      }

      const secretKey = new TextEncoder().encode(payload.secret)
      const { payload: decodedPayload, protectedHeader } = await jwtVerify(token, secretKey)

      if (protectedHeader.authVersion !== JWT_AUTH_VERSION) {
        return { user: null }
      }

      const { id, collection: collectionSlug, sid } = decodedPayload
      if (
        collectionSlug !== 'users' ||
        (typeof id !== 'string' && typeof id !== 'number') ||
        (typeof sid !== 'undefined' && typeof sid !== 'string')
      ) {
        return { user: null }
      }

      const collection = payload.collections.users
      if (!collection?.config.auth) {
        return { user: null }
      }

      const user = await payload.findByID({
        id,
        collection: 'users',
        depth: isGraphQL ? 0 : collection.config.auth.depth,
        fallbackLocale: req?.fallbackLocale,
        locale: req?.locale,
        overrideAccess: true,
        req,
      })

      if (!user) {
        return { user: null }
      }

      if (collection.config.auth.useSessions) {
        const rawSessions = (user as unknown as { sessions?: Array<{ id?: string }> }).sessions
        const sessions = Array.isArray(rawSessions) ? rawSessions : []
        if (!sid || !sessions.some((session) => session.id === sid)) {
          return { user: null }
        }
        ;(user as unknown as { _sid?: string })._sid = sid
      }

      const authenticatedUser = user as unknown as NonNullable<
        Awaited<ReturnType<AuthStrategy['authenticate']>>['user']
      >
      authenticatedUser.collection = 'users'
      authenticatedUser._strategy = strategyName

      return { user: authenticatedUser }
    } catch {
      return { user: null }
    }
  },
}

export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    disableLocalStrategy: true,
    useSessions: false,
    strategies: [githubJwtStrategy],
  },
  admin: {
    useAsTitle: 'email',
  },
  fields: [
    {
      name: 'email',
      type: 'email',
      required: true,
      unique: true,
    },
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
