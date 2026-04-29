import { NextResponse } from 'next/server';
import { MOCK_CHALLENGES } from '@/lib/mockData';

export async function GET() {
  return NextResponse.json({
    challenges: MOCK_CHALLENGES.filter(c => c.visible),
  });
}
