import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import ChatSession from '@/models/ChatSession';
import Message from '@/models/Message';
import { getTextInstructions } from '@/lib/bot-config';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    
    const { sessionId, message } = await req.json();
    
    if (!sessionId || !message) {
      return NextResponse.json(
        { error: 'Session ID and message are required' },
        { status: 400 }
      );
    }
    
    // Get session
    const session = await ChatSession.findOne({ sessionId });
    
    if (!session) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      );
    }
    
    if (!session.isActive) {
      return NextResponse.json(
        { error: 'Session has expired' },
        { status: 403 }
      );
    }
    
    // Check if session has expired
    if (new Date() > session.expiresAt) {
      session.isActive = false;
      await session.save();
      return NextResponse.json(
        { error: 'Session has expired' },
        { status: 403 }
      );
    }
    
    const startTime = Date.now();
    
    // Save user message
    await Message.create({
      sessionId,
      role: 'USER',
      content: message,
      timestamp: new Date(),
      metadata: {
        source: 'text',
      },
    });
    
    // Get bot instructions
    const botInstructions = getTextInstructions(session.botId);
    
    if (!botInstructions) {
      return NextResponse.json(
        { error: 'Bot configuration not found' },
        { status: 500 }
      );
    }
    
    // Get conversation history
    const messages = await Message.find({ sessionId })
      .sort({ timestamp: 1 })
      .limit(20);
    
    const conversationHistory = messages.map(msg => ({
      role: msg.role === 'USER' ? ('user' as const) : ('assistant' as const),
      content: msg.content,
    }));
    
    // Generate response using OpenAI
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system' as const, content: botInstructions.instructions },
        ...conversationHistory,
      ],
      temperature: botInstructions.temperature,
      max_tokens: 500,
    });
    
    const botResponse = completion.choices[0].message.content || 'I apologize, but I couldn\'t generate a response.';
    const responseTime = Date.now() - startTime;
    
    // Save bot message
    const botMessage = await Message.create({
      sessionId,
      role: 'BOT',
      content: botResponse,
      timestamp: new Date(),
      metadata: {
        source: 'text',
        responseTime,
      },
    });
    
    // Update session message count
    session.messageCount += 2;
    await session.save();
    
    return NextResponse.json({
      response: botResponse,
      timestamp: botMessage.timestamp,
      messageId: botMessage._id,
    });
    
  } catch (error) {
    console.error('Error processing text message:', error);
    return NextResponse.json(
      { error: 'Failed to process message' },
      { status: 500 }
    );
  }
}

