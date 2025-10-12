import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getIronSession } from 'iron-session';
import { SessionData } from './lib/admin-auth';

const sessionOptions = {
  password: process.env.SESSION_SECRET || 'complex_password_at_least_32_characters_long_for_security',
  cookieName: 'admin_session',
  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60,
    path: '/',
  },
};

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Allow login page and auth API endpoints
  if (
    pathname === '/admin/login' ||
    pathname.startsWith('/api/admin/auth')
  ) {
    return NextResponse.next();
  }
  
  // Check if user is authenticated for all other admin routes and API endpoints
  if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) {
    try {
      const response = NextResponse.next();
      const session = await getIronSession<SessionData>(request, response, sessionOptions);
      
      if (!session.isAuthenticated) {
        // For API routes, return 401
        if (pathname.startsWith('/api/admin')) {
          return NextResponse.json(
            { error: 'Unauthorized' },
            { status: 401 }
          );
        }
        // For pages, redirect to login
        return NextResponse.redirect(new URL('/admin/login', request.url));
      }
      
      // Check session expiry
      const now = Date.now();
      const sessionAge = now - (session.loginTime || 0);
      const oneHour = 60 * 60 * 1000;
      
      if (sessionAge > oneHour) {
        session.destroy();
        // For API routes, return 401
        if (pathname.startsWith('/api/admin')) {
          return NextResponse.json(
            { error: 'Session expired' },
            { status: 401 }
          );
        }
        // For pages, redirect to login
        return NextResponse.redirect(new URL('/admin/login', request.url));
      }
      
      return response;
    } catch (error) {
      console.error('Middleware error:', error);
      // For API routes, return 401
      if (pathname.startsWith('/api/admin')) {
        return NextResponse.json(
          { error: 'Authentication error' },
          { status: 401 }
        );
      }
      // For pages, redirect to login
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};

