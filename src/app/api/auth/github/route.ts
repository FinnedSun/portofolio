import { randomBytes } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { buildGitHubAuthorizeUrl } from '@/lib/auth/github'

export const OAUTH_STATE_COOKIE = 'gh_oauth_state'

export async function GET(req: NextRequest) {
  const clientId = process.env.GITHUB_CLIENT_ID
  if (!clientId) {
    return NextResponse.json({ error: 'GitHub OAuth is not configured' }, { status: 500 })
  }

  const state = randomBytes(32).toString('hex')
  const redirectUri = `${req.nextUrl.origin}/api/auth/github/callback`
  const authorizeUrl = buildGitHubAuthorizeUrl(clientId, redirectUri, state)

  const response = NextResponse.redirect(authorizeUrl)
  response.cookies.set(OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 600,
  })

  return response
}
