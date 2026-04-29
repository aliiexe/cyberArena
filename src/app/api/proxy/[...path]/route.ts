/**
 * Catch-all proxy to rCTF backend.
 *
 * Forwards every request to http://localhost:3001/api/v1/<path>?token=<jwt>
 *
 * Special behaviour:
 *  - goodLogin / goodRegister → sets httpOnly "token" cookie from response data.authToken
 *  - logout                   → clears the "token" cookie
 *  - In both cases the authToken field is stripped from the response body sent to the client
 */

import { NextRequest, NextResponse } from 'next/server';

const RCTF_BASE = process.env.RCTF_URL ?? 'http://localhost:3001';
const COOKIE_NAME = 'token';

// Kinds that carry an authToken we should set as a cookie
const SET_TOKEN_KINDS = new Set(['goodLogin', 'goodRegister', 'goodVerify']);
// Kinds that should clear the cookie
const CLEAR_TOKEN_KINDS = new Set(['goodLogout']);

interface RCTFRawResponse {
  kind: string;
  message: string;
  data: Record<string, unknown> | null;
}

async function handler(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path } = await params;
  const pathStr = path.join('/');

  // Read the auth token from the cookie and append as query param
  const token = req.cookies.get(COOKIE_NAME)?.value ?? '';

  // Build the upstream URL, forwarding any existing query params
  const upstreamUrl = new URL(`${RCTF_BASE}/api/v1/${pathStr}`);
  const incomingSearch = new URL(req.url).searchParams;
  incomingSearch.forEach((value, key) => {
    if (key !== COOKIE_NAME) upstreamUrl.searchParams.set(key, value);
  });

  // rCTF uses Authorization: Bearer, not a query param
  const upstreamHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) upstreamHeaders['Authorization'] = `Bearer ${token}`;

  // Forward the request
  const upstreamInit: RequestInit = {
    method: req.method,
    headers: upstreamHeaders,
    // Only forward body for methods that have one
    ...(req.method !== 'GET' && req.method !== 'HEAD'
      ? { body: await req.text() }
      : {}),
  };

  let upstreamRes: Response;
  try {
    upstreamRes = await fetch(upstreamUrl.toString(), upstreamInit);
  } catch {
    return NextResponse.json(
      { kind: 'proxyError', message: 'Could not reach rCTF backend', data: null },
      { status: 502 },
    );
  }

  // Parse the JSON body
  let body: RCTFRawResponse;
  try {
    body = (await upstreamRes.json()) as RCTFRawResponse;
  } catch {
    return NextResponse.json(
      { kind: 'proxyError', message: 'Invalid response from rCTF backend', data: null },
      { status: 502 },
    );
  }

  // Build the response we'll send to the client (strip authToken from body)
  const clientBody: RCTFRawResponse = { ...body };
  let authToken: string | null = null;

  if (SET_TOKEN_KINDS.has(body.kind) && body.data && typeof body.data.authToken === 'string') {
    authToken = body.data.authToken;
    // Strip it from the client-facing response
    const { authToken: _removed, ...rest } = body.data;
    void _removed;
    clientBody.data = rest;
  }

  const response = NextResponse.json(clientBody, { status: upstreamRes.status });

  // Set or clear the httpOnly cookie
  if (authToken) {
    response.cookies.set(COOKIE_NAME, authToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      // 30 days
      maxAge: 60 * 60 * 24 * 30,
    });
  } else if (CLEAR_TOKEN_KINDS.has(body.kind)) {
    response.cookies.set(COOKIE_NAME, '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 0,
    });
  }

  return response;
}

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;
