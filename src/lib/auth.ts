import { cookies } from 'next/headers'
import { SignJWT, jwtVerify } from 'jose'

const COOKIE_NAME = 'session'
const alg = 'HS256'

function getSecret() {
  const secret = process.env.AUTH_SECRET
   if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('AUTH_SECRET is required in production')
    }
    // Development fallback only
    return new TextEncoder().encode('dev-secret-change-me')
  }
  return new TextEncoder().encode(secret)
}

export type SessionPayload = {
  id: number
  role: 'STUDENT' | 'TEACHER' | 'ADMIN'
  name: string
  email: string
}

export async function createSession(payload: SessionPayload, maxAgeDays = 7) {
  const iat = Math.floor(Date.now() / 1000)
  const exp = iat + maxAgeDays * 24 * 60 * 60
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg })
    .setIssuedAt(iat)
    .setExpirationTime(exp)
    .sign(getSecret())

  const jar = await cookies()
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    path: '/',
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: maxAgeDays * 24 * 60 * 60,
  })
}

export async function clearSession() {
  const jar = await cookies()
  jar.delete(COOKIE_NAME)
}

export async function getSession(): Promise<SessionPayload | null> {
  const jar = await cookies()
  const token = jar.get(COOKIE_NAME)?.value
  if (!token) return null
  try {
    const { payload } = await jwtVerify(token, getSecret())
    const { id, role, name, email } = payload as any
    if (typeof id !== 'number' || typeof role !== 'string') return null
    return { id, role: role as any, name, email }
  } catch {
    return null
  }
}
