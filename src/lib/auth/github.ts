import { timingSafeEqual } from 'node:crypto'
import type { NextRequest } from 'next/server'

export const OAUTH_STATE_COOKIE = 'gh_oauth_state'

export function getRequestOrigin(req: NextRequest): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, '')
  if (configured) return configured
  const proto = req.headers.get('x-forwarded-proto')?.split(',')[0]?.trim() || 'https'
  const host = req.headers.get('x-forwarded-host')?.split(',')[0]?.trim() || req.headers.get('host')
  if (host) return `${proto}://${host}`
  return req.nextUrl.origin
}

export interface GitHubUser {
  id: number
  login: string
  name: string | null
  avatar_url: string
  email: string | null
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a)
  const bufB = Buffer.from(b)
  if (bufA.length !== bufB.length) return false
  return timingSafeEqual(bufA, bufB)
}

export function isAllowedGitHubUser(
  login: string,
  allowedUsername = process.env.GITHUB_ALLOWED_USERNAME || 'FinnedSun',
): boolean {
  const normalizedLogin = login.trim().toLowerCase()
  const normalizedAllowed = allowedUsername.trim().toLowerCase()
  if (!normalizedLogin || !normalizedAllowed) return false
  return safeEqual(normalizedLogin, normalizedAllowed)
}

export function verifyOAuthState(
  cookieState: string | undefined,
  queryState: string | null,
): boolean {
  if (!cookieState || !queryState) return false
  return safeEqual(cookieState, queryState)
}

export function buildGitHubAuthorizeUrl(
  clientId: string,
  redirectUri: string,
  state: string,
): string {
  const url = new URL('https://github.com/login/oauth/authorize')
  url.searchParams.set('client_id', clientId)
  url.searchParams.set('redirect_uri', redirectUri)
  url.searchParams.set('state', state)
  url.searchParams.set('scope', 'read:user')
  return url.toString()
}

export async function exchangeGitHubCode(
  code: string,
  clientId: string,
  clientSecret: string,
  redirectUri: string,
): Promise<string> {
  const res = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      redirect_uri: redirectUri,
    }),
  })

  if (!res.ok) {
    throw new Error(`GitHub token exchange failed with status ${res.status}`)
  }

  const data = (await res.json()) as { access_token?: string; error?: string; error_description?: string }
  if (!data.access_token) {
    throw new Error(data.error_description || data.error || 'Missing GitHub access token')
  }

  return data.access_token
}

export async function fetchGitHubUser(accessToken: string): Promise<GitHubUser> {
  const res = await fetch('https://api.github.com/user', {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'portofolio-admin',
    },
  })

  if (!res.ok) {
    throw new Error(`GitHub user fetch failed with status ${res.status}`)
  }

  const data = (await res.json()) as GitHubUser
  if (!data.id || !data.login) {
    throw new Error('Invalid GitHub user payload')
  }

  return data
}
