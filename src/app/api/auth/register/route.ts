import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { name, email, password, teamName, teamToken } = await request.json();

    // Validation
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    if (password.length < 12) {
      return NextResponse.json(
        { error: 'Password must be at least 12 characters' },
        { status: 400 }
      );
    }

    // Mock user creation
    const user = {
      id: 'user-' + Date.now(),
      name,
      email,
      teamId: teamName ? 'team-new' : (teamToken ? 'team-joined' : null),
      teamName: teamName || (teamToken ? 'Joined Team' : null),
      isAdmin: false,
    };

    const response = NextResponse.json({ user, message: 'Registration successful' });
    
    response.cookies.set('auth-token', 'mock-jwt-token-' + Date.now(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 8 * 60 * 60,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: 'Registration failed' },
      { status: 500 }
    );
  }
}
