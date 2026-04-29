import { NextResponse } from 'next/server';
import { MOCK_LEADERBOARD } from '@/lib/mockData';

export async function GET() {
  return NextResponse.json({
    leaderboard: MOCK_LEADERBOARD,
    frozen: false,
    lastUpdated: new Date().toISOString(),
  });
}
