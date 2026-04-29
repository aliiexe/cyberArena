/**
 * POST /api/auth/logout
 *
 * Unconditionally deletes the session cookie, then tells rCTF to
 * invalidate the token on its side (best-effort — we don't depend on it).
 */

import { NextRequest, NextResponse } from 'next/server';

const RCTF_BASE  = process.env.RCTF_URL ?? 'http://localhost:3001';
const COOKIE_NAME = 'token';

export async function POST(req: NextRequest) {
  const token = req.cookies.get(COOKIE_NAME)?.value;

  // Tell rCTF to invalidate the session — fire-and-forget.
  if (token) {
    fetch(`${RCTF_BASE}/api/v1/auth/logout`, {
      method: 'POST',
      headers: {
        'Content-Type':  'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({}),
    }).catch(() => { /* ignore */ });
  }

  // Always nuke the cookie regardless of rCTF's response.
  const response = NextResponse.json({ kind: 'goodLogout', message: 'Logged out' });
  response.cookies.set(COOKIE_NAME, '', {
    httpOnly: true,
    secure:   process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path:     '/',
    maxAge:   0,
  });

  return response;
}
