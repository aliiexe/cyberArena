/**
 * Dedicated verify route — handles /api/proxy/auth/verify?token=<verify_token>
 *
 * The generic [action] proxy strips any `token` query param (COOKIE_NAME) and
 * replaces it with the session cookie. That breaks email verification because:
 *   1. The user is NOT logged in when they click the verify link.
 *   2. The verify token IS the `?token=` query param.
 *
 * rCTF's endpoint: POST /api/v1/auth/verify
 * Body: { verifyToken: string }
 *
 * Possible success kinds:
 *   - goodRegister  → registration verification (sets authToken cookie)
 *   - goodVerify    → account recovery verification (sets authToken cookie)
 */
import { NextRequest, NextResponse } from 'next/server';

const RCTF_BASE   = process.env.RCTF_URL ?? 'http://localhost:8080';
const COOKIE_NAME = 'token';

// Both of these kinds include an authToken in data that must become a cookie
const SET_TOKEN_KINDS = new Set(['goodRegister', 'goodVerify']);

interface RCTFRaw { kind: string; message: string; data: Record<string, unknown> | null }

export async function GET(req: NextRequest): Promise<NextResponse> {
  const verifyToken = new URL(req.url).searchParams.get('token');
  if (!verifyToken) {
    return NextResponse.json(
      { kind: 'badToken', message: 'No token provided', data: null },
      { status: 400 },
    );
  }

  let upstreamRes: Response;
  try {
    // rCTF verify: POST with body { verifyToken: "..." }
    upstreamRes = await fetch(`${RCTF_BASE}/api/v1/auth/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ verifyToken }),
    });
  } catch {
    return NextResponse.json(
      { kind: 'proxyError', message: 'Could not reach rCTF backend', data: null },
      { status: 502 },
    );
  }

  let body: RCTFRaw;
  try {
    body = await upstreamRes.json() as RCTFRaw;
  } catch {
    return NextResponse.json(
      { kind: 'proxyError', message: 'Invalid response from rCTF backend', data: null },
      { status: 502 },
    );
  }

  const clientBody: RCTFRaw = { ...body };
  let authToken: string | null = null;

  if (SET_TOKEN_KINDS.has(body.kind) && body.data && typeof body.data.authToken === 'string') {
    authToken = body.data.authToken;
    const { authToken: _removed, ...rest } = body.data;
    void _removed;
    clientBody.data = rest;
  }

  const response = NextResponse.json(clientBody, { status: upstreamRes.status });

  if (authToken) {
    response.cookies.set(COOKIE_NAME, authToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return response;
}
