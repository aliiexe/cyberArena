import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { cookies } from 'next/headers';

const RCTF_URL = process.env.RCTF_URL ?? 'http://localhost:8080';

async function verifyAdmin(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return false;
  try {
    const res = await fetch(`${RCTF_URL}/api/v1/admin/challs`, { headers: { Authorization: `Bearer ${token}` } });
    const body = await res.json() as { kind: string };
    return body.kind === 'goodChallenges';
  } catch { return false; }
}

export async function GET() {
  if (!(await verifyAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const r = await db.query('SELECT key, value FROM cyber_settings');
  const settings: Record<string, string> = {};
  for (const row of r.rows as { key: string; value: string }[]) settings[row.key] = row.value;
  return NextResponse.json({ settings });
}

export async function POST(req: NextRequest) {
  if (!(await verifyAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { settings } = await req.json() as { settings: Record<string, string> };
  for (const [key, value] of Object.entries(settings)) {
    await db.query(
      `INSERT INTO cyber_settings (key, value, updated_at) VALUES ($1,$2,NOW())
       ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
      [key, value]
    );
  }
  return NextResponse.json({ ok: true });
}
