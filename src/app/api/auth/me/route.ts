import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const token = request.cookies.get('auth-token');

  if (!token) {
    return NextResponse.json(
      { error: 'Not authenticated' },
      { status: 401 }
    );
  }

  // Mock user data
  const user = {
    id: 'user-1',
    name: 'CyberHacker',
    email: 'hacker@cyberarena.com',
    teamId: 't4',
    teamName: 'Stack Overflow',
    isAdmin: false,
  };

  return NextResponse.json({ user });
}
