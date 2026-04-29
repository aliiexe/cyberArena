/**
 * Score-over-time graph proxy → rCTF GET /leaderboard/graph
 *
 * Before the CTF starts (badNotStarted) or on any error, returns an empty
 * teams array so the chart section simply doesn't render.
 */
import { NextRequest, NextResponse } from 'next/server';

const RCTF_BASE = process.env.RCTF_URL ?? 'http://localhost:8080';
const COOKIE_NAME = 'token';

interface GraphTeamRaw { id: string; name: string; points: { time: number; score: number }[] }
interface RCTFRaw { kind: string; message: string; data: { graph?: GraphTeamRaw[]; teams?: GraphTeamRaw[] } | null }

async function handler(req: NextRequest): Promise<NextResponse> {
  const token = req.cookies.get(COOKIE_NAME)?.value ?? '';

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  try {
    // rCTF requires ?limit — without it the endpoint returns badBody
    const res = await fetch(`${RCTF_BASE}/api/v1/leaderboard/graph?limit=10`, { method: 'GET', headers });
    const body = await res.json() as RCTFRaw;

    if (body.kind === 'goodLeaderboard' && body.data) {
      // rCTF returns data.graph; normalise to data.teams for the frontend
      const teams = body.data.graph ?? body.data.teams ?? [];
      return NextResponse.json({ ...body, data: { teams } });
    }
  } catch {
    // fall through
  }

  // Pre-start or any error: empty graph
  return NextResponse.json({
    kind: 'goodLeaderboard',
    message: 'No graph data yet',
    data: { teams: [] },
  });
}

export const GET = handler;
