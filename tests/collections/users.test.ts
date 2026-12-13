import { describe, expect, it } from 'vitest'
import { Users } from '@/collections/Users'

describe('Users collection auth config', () => {
  it('disables local email/password strategy and registers a custom JWT strategy', () => {
    expect(typeof Users.auth).toBe('object')
    if (typeof Users.auth !== 'object' || Users.auth === null) {
      throw new Error('Expected Users.auth to be an object')
    }

    expect(Users.auth.disableLocalStrategy).toBe(true)
    expect(Array.isArray(Users.auth.strategies)).toBe(true)
    expect(Users.auth.strategies?.length).toBeGreaterThan(0)
  })
})
