/**
 * POST /api/admin/challenges/upload
 * multipart/form-data: { file: File, name?: string }
 * Saves the file to /public/uploads/challenges/<uuid>-<originalname>
 * Returns { ok: true, url: string, name: string }
 *
 * DELETE /api/admin/challenges/upload?file=<filename>
 * Removes the file from disk.
 */
import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs/promises';
import { randomUUID } from 'crypto';
import { cookies } from 'next/headers';

const RCTF_URL   = process.env.RCTF_URL ?? 'http://localhost:8080';
const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads', 'challenges');

async function verifyAdmin(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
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

// ── POST ──────────────────────────────────────────────────────────────────────
export async function POST(req: NextRequest): Promise<NextResponse> {
  if (!(await verifyAdmin())) {
    return NextResponse.json({ ok: false, message: 'Forbidden' }, { status: 403 });
  }

  const formData = await req.formData();
  const file = formData.get('file') as File | null;
  if (!file) {
    return NextResponse.json({ ok: false, message: 'No file provided' }, { status: 400 });
  }

  // Sanitise filename: strip path separators, collapse whitespace
  const originalName = file.name.replace(/[/\\]/g, '').replace(/\s+/g, '_') || 'upload';
  const filename = `${randomUUID()}-${originalName}`;
  const filePath = path.join(UPLOADS_DIR, filename);

  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(filePath, buffer);

  const url = `/uploads/challenges/${filename}`;
  return NextResponse.json({ ok: true, url, name: originalName });
}

// ── DELETE ────────────────────────────────────────────────────────────────────
export async function DELETE(req: NextRequest): Promise<NextResponse> {
  if (!(await verifyAdmin())) {
    return NextResponse.json({ ok: false, message: 'Forbidden' }, { status: 403 });
  }

  const filename = new URL(req.url).searchParams.get('file');
  if (!filename || filename.includes('/') || filename.includes('\\')) {
    return NextResponse.json({ ok: false, message: 'Invalid filename' }, { status: 400 });
  }

  const filePath = path.join(UPLOADS_DIR, filename);
  await fs.unlink(filePath).catch(() => null); // best-effort
  return NextResponse.json({ ok: true });
}
