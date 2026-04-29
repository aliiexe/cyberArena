/**
 * Admin users API — direct DB access.
 * GET  /api/admin/users          → list all users with solve count + score
 * PATCH /api/admin/users         → update a user's perms { id, perms }
 * DELETE /api/admin/users?id=... → delete a user by id
 */
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { cookies } from 'next/headers';

const RCTF_URL = process.env.RCTF_URL ?? 'http://localhost:8080';
const COOKIE_NAME = 'token';

async function verifyAdmin(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return false;
  try {
    const res = await fetch(`${RCTF_URL}/api/v1/admin/challs`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const body = await res.json() as { kind: string };
    return body.kind === 'goodChallenges';
  } catch {
    return false;
  }
}

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!(await verifyAdmin())) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // Fetch user base data + solve counts from DB
  const result = await db.query<{
    id: string; name: string; email: string | null;
    division: string; perms: number; created_at: string;
    solve_count: string;
  }>(`
    SELECT
      u.id, u.name, u.email, u.division, u.perms, u.created_at,
      COUNT(s.id)::text AS solve_count
    FROM users u
    LEFT JOIN solves s ON s.userid = u.id
    GROUP BY u.id
    ORDER BY u.created_at ASC
  `);

  // Fetch real scores from rCTF leaderboard (handles dynamic scoring correctly)
  const scoreMap = new Map<string, number>();
  try {
    const lbRes = await fetch(
      `${RCTF_URL}/api/v1/leaderboard/now?limit=10000&offset=0`,
      { headers: { Authorization: `Bearer ${token ?? ''}` } },
    );
    const lbBody = await lbRes.json() as {
      kind: string;
      data: { leaderboard: { id: string; score: number }[] } | null;
    };
    if (lbBody.kind === 'goodLeaderboard' && lbBody.data) {
      for (const entry of lbBody.data.leaderboard) {
        scoreMap.set(entry.id, entry.score);
      }
    }
  } catch {
    // fall through — scores will show as 0
  }

  const users = result.rows.map(u => ({
    ...u,
    score: String(scoreMap.get(u.id) ?? 0),
  }));

  return NextResponse.json({ users });
}

export async function PATCH(req: NextRequest) {
  if (!(await verifyAdmin())) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const { id, perms } = await req.json() as { id: string; perms: number };
  await db.query('UPDATE users SET perms = $1 WHERE id = $2', [perms, id]);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  if (!(await verifyAdmin())) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const id = new URL(req.url).searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  await db.query('DELETE FROM users WHERE id = $1', [id]);
  return NextResponse.json({ ok: true });
}
