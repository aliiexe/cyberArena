/**
 * Next.js 16 proxy (replaces deprecated middleware.ts) — auth + admin route protection.
 * Runs in Node.js runtime (not Edge), so localhost fetches to rCTF work reliably.
 *
 * Protected routes:
 *   /challenges, /scoreboard, /profile  → requires "token" cookie to be present
 *   /admin/*                             → requires token + admin verification via
 *                                          GET /admin/challs returning goodChallenges
 *
 * On failure → redirect to /login (preserving the original URL as ?redirect=)
 */

import { NextRequest, NextResponse } from 'next/server';

const COOKIE_NAME = 'token';
const RCTF_URL = process.env.RCTF_URL ?? 'http://localhost:8080';

const AUTH_ROUTES  = ['/challenges', '/scoreboard', '/profile'];
const ADMIN_ROUTES = ['/admin'];

function redirectToLogin(req: NextRequest, dest = '/login'): NextResponse {
  const url = req.nextUrl.clone();
  url.pathname = dest;
  url.searchParams.set('redirect', req.nextUrl.pathname);
  return NextResponse.redirect(url);
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const needsAuth  = AUTH_ROUTES.some(r  => pathname === r  || pathname.startsWith(r  + '/'));
  const needsAdmin = ADMIN_ROUTES.some(r => pathname === r || pathname.startsWith(r + '/'));

  if (!needsAuth && !needsAdmin) return NextResponse.next();

  const token = req.cookies.get(COOKIE_NAME)?.value;
  if (!token) return redirectToLogin(req);

  // For admin routes, verify perms via rCTF's admin/challs endpoint.
  //   goodChallenges  → valid admin token            → allow
  //   badPerms        → authenticated but not admin  → home
  //   badToken/error  → invalid token or network err → /login
  if (needsAdmin) {
    try {
      const adminRes = await fetch(
        `${RCTF_URL}/api/v1/admin/challs`,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          // Hard timeout so one slow rCTF boot doesn't hang a page load
          signal: AbortSignal.timeout(5000),
        },
      );
      const adminBody = await adminRes.json() as { kind: string };

      if (adminBody.kind === 'goodChallenges') {
        return NextResponse.next();   // ✓ admin — let through
      }
      if (adminBody.kind === 'badToken') {
        return redirectToLogin(req);  // stale/invalid token → re-login
      }
      // badPerms or anything else → authenticated but not admin
      return redirectToLogin(req, '/');
    } catch {
      // Network error / timeout — fail open to home rather than login
      // so a momentary rCTF blip doesn't log the admin out
      return redirectToLogin(req, '/');
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/challenges/:path*',
    '/scoreboard/:path*',
    '/profile/:path*',
    '/admin/:path*',
  ],
};
