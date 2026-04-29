/**
 * CSRF Token Protection
 *
 * Implements double-submit cookie pattern:
 *   1. Server sets a random token in a non-HttpOnly cookie (readable by JS)
 *   2. Client sends the token back in a custom header (X-CSRF-Token)
 *   3. Server verifies the header matches the cookie
 *
 * This works because:
 *   - A cross-origin attacker can trigger requests with cookies attached
 *   - But they cannot read the cookie value to set the custom header
 */

import { randomBytes } from 'crypto';

const CSRF_COOKIE_NAME = 'cyber_arena_csrf';
const CSRF_HEADER_NAME = 'x-csrf-token';
const TOKEN_LENGTH = 32;

/**
 * Generate a new CSRF token
 */
export function generateCSRFToken(): string {
  return randomBytes(TOKEN_LENGTH).toString('hex');
}

/**
 * Create a Set-Cookie header for the CSRF token (non-HttpOnly so JS can read it)
 */
export function createCSRFCookie(token: string): string {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${CSRF_COOKIE_NAME}=${token}; SameSite=Strict; Path=/${secure}`;
}

/**
 * Validate a CSRF token from request headers against the cookie
 */
export function validateCSRF(request: Request): boolean {
  const cookieHeader = request.headers.get('cookie');
  const headerToken = request.headers.get(CSRF_HEADER_NAME);

  if (!cookieHeader || !headerToken) {
    return false;
  }

  const match = cookieHeader.match(
    new RegExp(`(?:^|;\\s*)${CSRF_COOKIE_NAME}=([^;]+)`)
  );
  const cookieToken = match ? match[1] : null;

  if (!cookieToken) return false;

  // Constant-time comparison to prevent timing attacks
  if (cookieToken.length !== headerToken.length) return false;

  let result = 0;
  for (let i = 0; i < cookieToken.length; i++) {
    result |= cookieToken.charCodeAt(i) ^ headerToken.charCodeAt(i);
  }
  return result === 0;
}
