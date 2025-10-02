import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { jwtVerify } from 'jose'

const COOKIE_NAME = 'session'
const ADMIN_PREFIX = '/admin'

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

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl
  const token = req.cookies.get(COOKIE_NAME)?.value
  const hasToken = Boolean(token)

  // Public paths that don't require authentication
  const PUBLIC_PATHS = ['/', '/home', '/login', '/register']

  // If user tries to access /login or /register while authenticated, send to home
  if ((pathname === '/login' || pathname === '/register') && hasToken) {
    try {
      await jwtVerify(token!, getSecret())
      const url = req.nextUrl.clone()
      url.pathname = '/'
      return NextResponse.redirect(url)
    } catch {
      // invalid token -> allow to proceed to login/register
      return NextResponse.next()
    }
  }

  // For non-public pages, require authentication
  if (!PUBLIC_PATHS.includes(pathname)) {
    if (!hasToken) {
      const url = req.nextUrl.clone()
      url.pathname = '/login'
      url.searchParams.set('next', pathname)
      return NextResponse.redirect(url)
    }
    try {
      const { payload } = await jwtVerify(token!, getSecret())
      const role = (payload as any).role
      // admin-only area
      if (pathname.startsWith(ADMIN_PREFIX) && role !== 'ADMIN') {
        const url = req.nextUrl.clone()
        url.pathname = '/'
        return NextResponse.redirect(url)
      }
    } catch {
      const url = req.nextUrl.clone()
      url.pathname = '/login'
      url.searchParams.set('next', pathname)
      return NextResponse.redirect(url)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    // Apply to almost all routes, excluding Next.js internals and static assets
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)).*)',
  ],
}
