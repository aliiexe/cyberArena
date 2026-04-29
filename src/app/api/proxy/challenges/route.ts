/**
 * Deprecated specific route — delegates to the catch-all proxy logic.
 * Exists only because Next.js specific segments shadow catch-all segments.
 */
import { NextRequest, NextResponse } from 'next/server';

const RCTF_BASE = process.env.RCTF_URL ?? 'http://localhost:3001';
const COOKIE_NAME = 'token';
const SET_TOKEN_KINDS = new Set(['goodLogin', 'goodRegister', 'goodVerify']);
const CLEAR_TOKEN_KINDS = new Set(['goodLogout']);

interface RCTFRaw { kind: string; message: string; data: Record<string, unknown> | null }

async function proxy(req: NextRequest, rctfPath: string): Promise<NextResponse> {
  const token = req.cookies.get(COOKIE_NAME)?.value ?? '';
  const upstreamUrl = new URL(`${RCTF_BASE}/api/v1/${rctfPath}`);
  new URL(req.url).searchParams.forEach((v, k) => { if (k !== COOKIE_NAME) upstreamUrl.searchParams.set(k, v); });

  const upstreamHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) upstreamHeaders['Authorization'] = `Bearer ${token}`;

  let upstreamRes: Response;
  try { upstreamRes = await fetch(upstreamUrl.toString(), { method: req.method, headers: upstreamHeaders, ...(req.method !== 'GET' && req.method !== 'HEAD' ? { body: await req.text() } : {}) }); }
  catch { return NextResponse.json({ kind: 'proxyError', message: 'Could not reach rCTF backend', data: null }, { status: 502 }); }

  let body: RCTFRaw;
  try { body = await upstreamRes.json() as RCTFRaw; }
  catch { return NextResponse.json({ kind: 'proxyError', message: 'Invalid response from rCTF backend', data: null }, { status: 502 }); }

  const clientBody: RCTFRaw = { ...body };
  let authToken: string | null = null;
  if (SET_TOKEN_KINDS.has(body.kind) && body.data && typeof body.data.authToken === 'string') {
    authToken = body.data.authToken;
    const { authToken: _r, ...rest } = body.data; void _r;
    clientBody.data = rest;
  }
  const response = NextResponse.json(clientBody, { status: upstreamRes.status });
  if (authToken) response.cookies.set(COOKIE_NAME, authToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: 60 * 60 * 24 * 30 });
  else if (CLEAR_TOKEN_KINDS.has(body.kind)) response.cookies.set(COOKIE_NAME, '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: 0 });
  return response;
}

export const GET    = (req: NextRequest) => proxy(req, 'challs');
export const POST   = (req: NextRequest) => proxy(req, 'challs');
export const PUT    = (req: NextRequest) => proxy(req, 'challs');
export const PATCH  = (req: NextRequest) => proxy(req, 'challs');
export const DELETE = (req: NextRequest) => proxy(req, 'challs');
