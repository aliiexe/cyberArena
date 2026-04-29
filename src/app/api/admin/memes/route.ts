/**
 * Admin meme manager API route.
 *
 * POST /api/admin/memes
 *   multipart/form-data: { trigger, label, image: File, sound: File }
 *   - Converts image to WebP via sharp
 *   - Converts audio to MP3 via fluent-ffmpeg
 *   - Saves to /public/memes/<id>/
 *   - Updates /public/memes/manifest.json
 *
 * DELETE /api/admin/memes?id=<pair-id>
 *   - Removes the pair from manifest
 *   - Deletes the files
 */

import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs/promises';
import { randomUUID } from 'crypto';
import { cookies } from 'next/headers';
import type { MemeManifest, MemePair } from '@/types/rctf';

const RCTF_URL = process.env.RCTF_URL ?? 'http://localhost:8080';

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

const MEMES_DIR    = path.join(process.cwd(), 'public', 'memes');
const MANIFEST_PATH = path.join(MEMES_DIR, 'manifest.json');

async function readManifest(): Promise<MemeManifest> {
  try {
    const raw = await fs.readFile(MANIFEST_PATH, 'utf8');
    return JSON.parse(raw) as MemeManifest;
  } catch {
    return { version: 1, pairs: [] };
  }
}

async function writeManifest(manifest: MemeManifest): Promise<void> {
  await fs.writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2), 'utf8');
}

// ── POST ─────────────────────────────────────────────────────────────────────
export async function POST(req: NextRequest): Promise<NextResponse> {
  if (!(await verifyAdmin())) {
    return NextResponse.json({ ok: false, message: 'Forbidden' }, { status: 403 });
  }
  const formData = await req.formData();
  const trigger  = formData.get('trigger') as MemePair['trigger'] | null;
  const label    = (formData.get('label') as string | null) || undefined;
  const imageFile = formData.get('image') as File | null;
  const soundFile = formData.get('sound') as File | null;

  if (!trigger || !imageFile || !soundFile) {
    return NextResponse.json({ ok: false, message: 'Missing required fields: trigger, image, sound' }, { status: 400 });
  }

  const validTriggers: MemePair['trigger'][] = ['correct', 'firstblood', 'wrong'];
  if (!validTriggers.includes(trigger)) {
    return NextResponse.json({ ok: false, message: 'Invalid trigger value' }, { status: 400 });
  }

  const id = randomUUID();
  const pairDir = path.join(MEMES_DIR, id);
  await fs.mkdir(pairDir, { recursive: true });

  // ── Convert image → WebP ──────────────────────────────────────────────────
  let imagePath: string;
  try {
    const sharp = (await import('sharp')).default;
    const imageBuffer = Buffer.from(await imageFile.arrayBuffer());
    const webpPath = path.join(pairDir, 'image.webp');
    await sharp(imageBuffer).webp({ quality: 85 }).toFile(webpPath);
    imagePath = `/memes/${id}/image.webp`;
  } catch (err) {
    await fs.rm(pairDir, { recursive: true, force: true });
    return NextResponse.json({ ok: false, message: `Image conversion failed: ${String(err)}` }, { status: 500 });
  }

  // ── Convert audio → MP3 ──────────────────────────────────────────────────
  let soundPath: string;
  try {
    const tmpInput  = path.join(pairDir, `input_${Date.now()}${path.extname(soundFile.name) || '.tmp'}`);
    const mp3Output = path.join(pairDir, 'sound.mp3');

    // Write input audio to temp file
    const soundBuffer = Buffer.from(await soundFile.arrayBuffer());
    await fs.writeFile(tmpInput, soundBuffer);

    // Run ffmpeg conversion
    await new Promise<void>((resolve, reject) => {
      import('fluent-ffmpeg').then(({ default: ffmpeg }) => {
        ffmpeg(tmpInput)
          .audioCodec('libmp3lame')
          .audioBitrate(128)
          .output(mp3Output)
          .on('end', () => resolve())
          .on('error', (err: Error) => reject(err))
          .run();
      }).catch(reject);
    });

    // Remove temp input file
    await fs.unlink(tmpInput).catch(() => null);
    soundPath = `/memes/${id}/sound.mp3`;
  } catch (err) {
    await fs.rm(pairDir, { recursive: true, force: true });
    return NextResponse.json({ ok: false, message: `Audio conversion failed: ${String(err)}` }, { status: 500 });
  }

  // ── Update manifest ────────────────────────────────────────────────────────
  const pair: MemePair = { id, trigger, image: imagePath, sound: soundPath, label };
  const manifest = await readManifest();
  manifest.pairs.push(pair);
  await writeManifest(manifest);

  return NextResponse.json({ ok: true, message: 'Meme pair uploaded successfully.', pair });
}

// ── DELETE ────────────────────────────────────────────────────────────────────
export async function DELETE(req: NextRequest): Promise<NextResponse> {
  if (!(await verifyAdmin())) {
    return NextResponse.json({ ok: false, message: 'Forbidden' }, { status: 403 });
  }
  const id = new URL(req.url).searchParams.get('id');
  if (!id) {
    return NextResponse.json({ ok: false, message: 'Missing id parameter' }, { status: 400 });
  }

  const manifest = await readManifest();
  const idx = manifest.pairs.findIndex(p => p.id === id);
  if (idx === -1) {
    return NextResponse.json({ ok: false, message: 'Pair not found' }, { status: 404 });
  }

  manifest.pairs.splice(idx, 1);
  await writeManifest(manifest);

  // Delete files (best-effort)
  const pairDir = path.join(MEMES_DIR, id);
  await fs.rm(pairDir, { recursive: true, force: true }).catch(() => null);

  return NextResponse.json({ ok: true, message: 'Meme pair deleted.' });
}
