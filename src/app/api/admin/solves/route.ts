/**
 * Admin solves/submissions API — direct DB access.
 * GET /api/admin/solves → list all solves joined with user + challenge names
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

  const result = await db.query<{
    id: string;
    userid: string;
    username: string;
    challengeid: string;
    challengename: string;
    category: string;
    createdat: string;
  }>(`
    SELECT
      s.id,
      s.userid,
      u.name              AS username,
      s.challengeid,
      c.data->>'name'     AS challengename,
      c.data->>'category' AS category,
      s.createdat
    FROM solves s
    JOIN users u ON u.id = s.userid
    JOIN challenges c ON c.id = s.challengeid
    ORDER BY s.createdat DESC
  `);

  return NextResponse.json({ solves: result.rows });
}
