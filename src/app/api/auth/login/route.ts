import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    // Mock validation
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Mock credentials check (in production, this proxies to rCTF)
    if (email === 'test@cyberarena.com' && password === 'password') {
      // Mock failed login for testing lockout
    }

    // Mock successful login
    const user = {
      id: 'user-1',
      name: 'CyberHacker',
      email: email,
      teamId: 't4',
      teamName: 'Stack Overflow',
      isAdmin: email.includes('admin'),
    };

    const response = NextResponse.json({ user, message: 'Login successful' });
    
    // Set auth cookie (mock JWT)
    response.cookies.set('auth-token', 'mock-jwt-token-' + Date.now(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 8 * 60 * 60, // 8 hours
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: 'Invalid credentials' },
      { status: 401 }
    );
  }
}
