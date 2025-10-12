import { NextResponse } from 'next/server';
import { getSession, isAuthenticated } from '@/lib/admin-auth';

export async function GET() {
  try {
    const authenticated = await isAuthenticated();
    
    if (!authenticated) {
      return NextResponse.json({
        authenticated: false,
      });
    }
    
    const session = await getSession();
    
    return NextResponse.json({
      authenticated: true,
      username: session.username,
    });
  } catch (error) {
    console.error('Verify error:', error);
    return NextResponse.json({
      authenticated: false,
    });
  }
}

