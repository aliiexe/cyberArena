/**
 * Admin dashboard stats — combines DB counts + rCTF challenge data.
 */
import { NextResponse } from 'next/server';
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
  if (!(await verifyAdmin())) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const [users, solves, challenges] = await Promise.all([
    db.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM users'),
    db.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM solves'),
    db.query<{ id: string; name: string; category: string; solves: string }>(`
      SELECT
        c.id,
        c.data->>'name'     AS name,
        c.data->>'category' AS category,
        COUNT(s.id)::text   AS solves
      FROM challenges c
      LEFT JOIN solves s ON s.challengeid = c.id
      GROUP BY c.id
      ORDER BY COUNT(s.id) DESC
    `),
  ]);

  return NextResponse.json({
    totalUsers: parseInt(users.rows[0].count),
    totalSolves: parseInt(solves.rows[0].count),
    totalChallenges: challenges.rows.length,
    challengesSolveDistribution: challenges.rows,
  });
}
