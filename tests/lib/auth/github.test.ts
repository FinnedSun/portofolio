import { describe, expect, it } from 'vitest'
import { buildGitHubAuthorizeUrl, isAllowedGitHubUser, verifyOAuthState } from '@/lib/auth/github'

describe('github auth helpers', () => {
  it('allows only FinnedSun (case-insensitive) by default', () => {
    expect(isAllowedGitHubUser('FinnedSun', 'FinnedSun')).toBe(true)
    expect(isAllowedGitHubUser('finnedsun', 'FinnedSun')).toBe(true)
    expect(isAllowedGitHubUser('FinnedSun')).toBe(true)
    expect(isAllowedGitHubUser('other-user', 'FinnedSun')).toBe(false)
    expect(isAllowedGitHubUser('', 'FinnedSun')).toBe(false)
  })

  it('rejects missing or mismatched OAuth state', () => {
    expect(verifyOAuthState('abc123', 'abc123')).toBe(true)
    expect(verifyOAuthState('abc123', 'wrong')).toBe(false)
    expect(verifyOAuthState(undefined, 'abc123')).toBe(false)
    expect(verifyOAuthState('abc123', null)).toBe(false)
    expect(verifyOAuthState('', '')).toBe(false)
  })

  it('builds GitHub OAuth authorize URL with read:user scope', () => {
    const url = new URL(buildGitHubAuthorizeUrl('cid', 'https://example.com/cb', 'st1'))
    expect(url.origin + url.pathname).toBe('https://github.com/login/oauth/authorize')
    expect(url.searchParams.get('client_id')).toBe('cid')
    expect(url.searchParams.get('redirect_uri')).toBe('https://example.com/cb')
    expect(url.searchParams.get('state')).toBe('st1')
    expect(url.searchParams.get('scope')).toBe('read:user')
  })
})
