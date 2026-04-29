/**
 * rCTF client helpers.
 *
 * Auth is conveyed via:  Authorization: Bearer <token>
 * The token is stored in an httpOnly cookie named "token".
 */

import { cookies } from 'next/headers';
import type { RCTFResponse } from '@/types/rctf';

const RCTF_URL = process.env.RCTF_URL ?? 'http://localhost:3001';
export const COOKIE_NAME = 'token';

/**
 * Build a fully-qualified rCTF API URL, appending the auth token as a query
 * param if one is available in the current request's cookies.
 */
export function buildRCTFUrl(path: string, extraParams?: Record<string, string>): string {
  // path should NOT start with /api/v1 — we add that here
  const base = `${RCTF_URL}/api/v1/${path.replace(/^\//, '')}`;
  const url = new URL(base);

  // Append extra query params first
  if (extraParams) {
    for (const [k, v] of Object.entries(extraParams)) {
      url.searchParams.set(k, v);
    }
  }

  return url.toString();
}

/**
 * Low-level fetch to rCTF. Reads the token cookie from the current request
 * and appends it as ?token=<jwt>.
 *
 * ONLY use this from server-side code (API routes, server components).
 */
export async function rctfFetch<T = null>(
  path: string,
  init?: RequestInit,
  extraParams?: Record<string, string>,
): Promise<RCTFResponse<T>> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value ?? '';

  const url = buildRCTFUrl(path, extraParams);

  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });

  return res.json() as Promise<RCTFResponse<T>>;
}

/**
 * Convenience GET helper.
 */
export async function rctfGet<T = null>(
  path: string,
  params?: Record<string, string>,
): Promise<RCTFResponse<T>> {
  return rctfFetch<T>(path, { method: 'GET' }, params);
}

/**
 * Convenience POST helper.
 */
export async function rctfPost<T = null>(
  path: string,
  body: unknown,
): Promise<RCTFResponse<T>> {
  return rctfFetch<T>(path, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export { RCTF_URL };
