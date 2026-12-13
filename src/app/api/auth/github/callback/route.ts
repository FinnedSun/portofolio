import { randomBytes, randomUUID } from 'node:crypto'
import config from '@payload-config'
import { NextRequest, NextResponse } from 'next/server'
import { getFieldsToSign, getPayload, jwtSign } from 'payload'
import { OAUTH_STATE_COOKIE } from '@/app/api/auth/github/route'
import {
  exchangeGitHubCode,
  fetchGitHubUser,
  isAllowedGitHubUser,
  verifyOAuthState,
} from '@/lib/auth/github'

export async function GET(req: NextRequest) {
  const cookieState = req.cookies.get(OAUTH_STATE_COOKIE)?.value
  const queryState = req.nextUrl.searchParams.get('state')

  if (!verifyOAuthState(cookieState, queryState)) {
    const res = NextResponse.json({ error: 'Invalid OAuth state' }, { status: 400 })
    res.cookies.delete(OAUTH_STATE_COOKIE)
    return res
  }

  const code = req.nextUrl.searchParams.get('code')
  if (!code) {
    const res = NextResponse.json({ error: 'Missing authorization code' }, { status: 400 })
    res.cookies.delete(OAUTH_STATE_COOKIE)
    return res
  }

  const clientId = process.env.GITHUB_CLIENT_ID
  const clientSecret = process.env.GITHUB_CLIENT_SECRET
  if (!clientId || !clientSecret) {
    return NextResponse.json({ error: 'GitHub OAuth is not configured' }, { status: 500 })
  }

  const redirectUri = `${req.nextUrl.origin}/api/auth/github/callback`
  const accessToken = await exchangeGitHubCode(code, clientId, clientSecret, redirectUri)
  const ghUser = await fetchGitHubUser(accessToken)

  if (!isAllowedGitHubUser(ghUser.login)) {
    const res = NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    res.cookies.delete(OAUTH_STATE_COOKIE)
    return res
  }

  const payload = await getPayload({ config })
  const collectionConfig = payload.collections.users.config
  const githubId = String(ghUser.id)
  const fallbackEmail = `${ghUser.login.toLowerCase()}@users.noreply.github.com`

  const existing = await payload.find({
    collection: 'users',
    where: { githubId: { equals: githubId } },
    limit: 1,
    overrideAccess: true,
  })

  let user = existing.docs[0]
  if (!user) {
    user = await payload.create({
      collection: 'users',
      data: {
        email: ghUser.email || fallbackEmail,
        password: randomBytes(32).toString('hex'),
        githubId,
        githubUsername: ghUser.login,
        name: ghUser.name || ghUser.login,
        avatarUrl: ghUser.avatar_url,
      },
      overrideAccess: true,
    })
  }

  let sid: string | undefined
  if (collectionConfig.auth.useSessions) {
    sid = randomUUID()
    const now = new Date()
    const expiresAt = new Date(now.getTime() + collectionConfig.auth.tokenExpiration * 1000)
    const activeSessions = (user.sessions || []).filter(
      (s: { expiresAt: string | Date }) => new Date(s.expiresAt) > now,
    )
    user = await payload.update({
      collection: 'users',
      id: user.id,
      data: {
        githubUsername: ghUser.login,
        name: ghUser.name || ghUser.login,
        avatarUrl: ghUser.avatar_url,
        sessions: [
          ...activeSessions,
          { id: sid, createdAt: now.toISOString(), expiresAt: expiresAt.toISOString() },
        ],
      },
      overrideAccess: true,
    })
  }

  const fieldsToSign = getFieldsToSign({
    collectionConfig,
    email: user.email,
    user: { ...user, collection: 'users' },
    ...(sid ? { sid } : {}),
  })

  const { token } = await jwtSign({
    fieldsToSign,
    secret: payload.secret,
    tokenExpiration: collectionConfig.auth.tokenExpiration,
  })

  const cookieName = `${payload.config.cookiePrefix || 'payload'}-token`
  const response = NextResponse.redirect(`${req.nextUrl.origin}/admin`)
  response.cookies.delete(OAUTH_STATE_COOKIE)
  response.cookies.set(cookieName, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: collectionConfig.auth.tokenExpiration,
  })

  return response
}
