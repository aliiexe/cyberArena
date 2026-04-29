/**
 * Scoreboard proxy → rCTF GET /leaderboard/now
 *
 * When the CTF hasn't started yet (rCTF returns badNotStarted), we fall back to
 * a pre-start leaderboard: all registered users ordered by join date, score = 0.
 * The response includes `preStart: true` so the UI can render accordingly.
 */
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

const RCTF_BASE = process.env.RCTF_URL ?? 'http://localhost:8080';
const COOKIE_NAME = 'token';

interface RCTFRaw { kind: string; message: string; data: Record<string, unknown> | null }

async function handler(req: NextRequest): Promise<NextResponse> {
  const token = req.cookies.get(COOKIE_NAME)?.value ?? '';
  const incoming = new URL(req.url);

  // Forward limit/offset query params, but require them to exist for rCTF
  const limit  = incoming.searchParams.get('limit')  ?? '50';
  const offset = incoming.searchParams.get('offset') ?? '0';

  const upstreamUrl = new URL(`${RCTF_BASE}/api/v1/leaderboard/now`);
  upstreamUrl.searchParams.set('limit', limit);
  upstreamUrl.searchParams.set('offset', offset);

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  let body: RCTFRaw | null = null;
  try {
    const res = await fetch(upstreamUrl.toString(), { method: 'GET', headers });
    body = await res.json() as RCTFRaw;
  } catch {
    // network error — fall through to pre-start fallback
  }

  // Happy path — rCTF served the leaderboard
  if (body?.kind === 'goodLeaderboard') {
    return NextResponse.json(body);
  }

  // Pre-start fallback: fetch all users from DB in join order
  try {
    const result = await db.query<{ id: string; name: string; division: string }>(
      'SELECT id, name, division FROM users ORDER BY created_at ASC'
    );

    const leaderboard = result.rows.map(u => ({
      id:       u.id,
      name:     u.name,
      score:    0,
      solves:   0,
      division: u.division,
    }));

    return NextResponse.json({
      kind: 'goodLeaderboard',
      message: 'Pre-start leaderboard',
      data: {
        total:      leaderboard.length,
        leaderboard,
        preStart:   true,
      },
    });
  } catch {
    return NextResponse.json(
      { kind: 'proxyError', message: 'Could not load leaderboard', data: null },
      { status: 502 }
    );
  }
}

export const GET = handler;
