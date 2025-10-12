import { getIronSession, IronSession } from 'iron-session';
import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';

export interface SessionData {
  username: string;
  isAuthenticated: boolean;
  loginTime: number;
}

const sessionOptions = {
  password: process.env.SESSION_SECRET || 'complex_password_at_least_32_characters_long_for_security',
  cookieName: 'admin_session',
  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60, // 1 hour
    path: '/',
  },
};

export async function getSession(): Promise<IronSession<SessionData>> {
  return getIronSession<SessionData>(await cookies(), sessionOptions);
}

export async function verifyPassword(password: string): Promise<boolean> {
  const adminPassword = process.env.ADMIN_PASSWORD;
  
  if (!adminPassword) {
    console.error('ADMIN_PASSWORD not set in environment variables');
    return false;
  }
  
  // For simple comparison - in production you'd want hashed passwords
  // But since we're using env variables, direct comparison is acceptable
  return password === adminPassword;
}

export async function verifyUsername(username: string): Promise<boolean> {
  const adminUsername = process.env.ADMIN_USERNAME || 'admin';
  return username === adminUsername;
}

export async function isAuthenticated(): Promise<boolean> {
  try {
    const session = await getSession();
    
    if (!session.isAuthenticated) {
      return false;
    }
    
    // Check if session is expired (1 hour)
    const now = Date.now();
    const sessionAge = now - (session.loginTime || 0);
    const oneHour = 60 * 60 * 1000;
    
    if (sessionAge > oneHour) {
      await session.destroy();
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Auth check error:', error);
    return false;
  }
}

export async function createSession(username: string): Promise<void> {
  const session = await getSession();
  session.username = username;
  session.isAuthenticated = true;
  session.loginTime = Date.now();
  await session.save();
}

export async function destroySession(): Promise<void> {
  const session = await getSession();
  await session.destroy();
}

