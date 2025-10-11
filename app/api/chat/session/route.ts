import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import ChatSession from '@/models/ChatSession';
import { getBotById } from '@/lib/bot-config';
import crypto from 'crypto';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    
    const searchParams = req.nextUrl.searchParams;
    const sessionId = searchParams.get('sessionId');
    
    if (!sessionId) {
      return NextResponse.json(
        { error: 'Session ID is required' },
        { status: 400 }
      );
    }
    
    const session = await ChatSession.findOne({ sessionId });
    
    if (!session) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      sessionId: session.sessionId,
      botId: session.botId,
      botName: session.botName,
      mode: session.mode,
      study: session.study,
      expiresAt: session.expiresAt,
      returnUrl: session.returnUrl,
      isActive: session.isActive,
    });
    
  } catch (error) {
    console.error('Error fetching session:', error);
    return NextResponse.json(
      { error: 'Failed to fetch session' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    
    const { condition, participantId, returnUrl } = await req.json();
    
    if (!condition) {
      return NextResponse.json(
        { error: 'Bot condition is required' },
        { status: 400 }
      );
    }
    
    const bot = getBotById(condition);
    
    if (!bot) {
      return NextResponse.json(
        { error: 'Invalid bot condition' },
        { status: 400 }
      );
    }
    
    // Generate unique session ID
    const sessionId = `session_${Date.now()}_${crypto.randomBytes(8).toString('hex')}`;
    
    // Calculate expiry time (15 minutes from now)
    const timeoutMinutes = parseInt(process.env.SESSION_TIMEOUT_MINUTES || '15');
    const expiresAt = new Date(Date.now() + timeoutMinutes * 60 * 1000);
    
    // Create session
    const session = await ChatSession.create({
      sessionId,
      botId: bot.id,
      botName: bot.name,
      mode: bot.mode,
      study: bot.study,
      personality: bot.personality,
      expiresAt,
      participantId,
      condition,
      returnUrl,
      isActive: true,
      messageCount: 0,
      sessionDuration: 0,
    });
    
    return NextResponse.json({
      sessionId: session.sessionId,
      botId: session.botId,
      botName: session.botName,
      mode: session.mode,
      study: session.study,
      expiresAt: session.expiresAt,
    });
    
  } catch (error) {
    console.error('Error creating session:', error);
    return NextResponse.json(
      { error: 'Failed to create session' },
      { status: 500 }
    );
  }
}

