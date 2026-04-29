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
  const r = await db.query('SELECT * FROM cyber_announcements ORDER BY pinned DESC, created_at DESC');
  return NextResponse.json({ announcements: r.rows });
}

export async function POST(req: NextRequest) {
  if (!(await verifyAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { title, body, type } = await req.json() as { title: string; body: string; type: string };
  const id = crypto.randomUUID();
  const r = await db.query(
    'INSERT INTO cyber_announcements (id, title, body, type) VALUES ($1,$2,$3,$4) RETURNING *',
    [id, title, body, type]
  );
  return NextResponse.json({ announcement: r.rows[0] });
}

export async function PATCH(req: NextRequest) {
  if (!(await verifyAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { id, title, body, type, pinned } = await req.json() as { id: string; title?: string; body?: string; type?: string; pinned?: boolean };
  await db.query(
    `UPDATE cyber_announcements SET
      title = COALESCE($2, title),
      body  = COALESCE($3, body),
      type  = COALESCE($4, type),
      pinned = COALESCE($5, pinned)
    WHERE id = $1`,
    [id, title ?? null, body ?? null, type ?? null, pinned ?? null]
  );
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  if (!(await verifyAdmin())) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const id = new URL(req.url).searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  await db.query('DELETE FROM cyber_announcements WHERE id = $1', [id]);
  return NextResponse.json({ ok: true });
}
