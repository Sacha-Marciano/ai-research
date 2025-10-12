import { NextRequest, NextResponse } from 'next/server';
import { createSession, verifyPassword, verifyUsername } from '@/lib/admin-auth';

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json();
    
    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username and password are required' },
        { status: 400 }
      );
    }
    
    const isValidUsername = await verifyUsername(username);
    const isValidPassword = await verifyPassword(password);
    
    if (!isValidUsername || !isValidPassword) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }
    
    await createSession(username);
    
    return NextResponse.json({
      success: true,
      message: 'Logged in successfully',
    });
    
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Failed to login' },
      { status: 500 }
    );
  }
}

