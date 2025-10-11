import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import ChatSession from '@/models/ChatSession';
import { getVoiceInstructions } from '@/lib/bot-config';

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    
    const { sessionId, botId } = await req.json();
    
    if (!sessionId || !botId) {
      return NextResponse.json(
        { error: 'Session ID and bot ID are required' },
        { status: 400 }
      );
    }
    
    // Verify session exists and is active
    const session = await ChatSession.findOne({ sessionId });
    
    if (!session || !session.isActive) {
      return NextResponse.json(
        { error: 'Session not found or expired' },
        { status: 404 }
      );
    }
    
    // Get bot configuration
    const botConfig = getVoiceInstructions(botId);
    
    if (!botConfig) {
      return NextResponse.json(
        { error: 'Bot configuration not found' },
        { status: 400 }
      );
    }
    
    // Create session config for OpenAI Realtime API (Beta format - matches working implementation)
    const sessionConfig = {
      model: 'gpt-4o-mini-realtime-preview',
      modalities: ['text', 'audio'],
      instructions: botConfig.instructions,
      voice: botConfig.voice,
      input_audio_format: 'pcm16',
      output_audio_format: 'pcm16',
      input_audio_transcription: {
        model: 'whisper-1',
      },
      turn_detection: {
        type: 'server_vad',
        threshold: 0.5,
        prefix_padding_ms: 300,
        silence_duration_ms: 500,
      },
      temperature: botConfig.temperature,
      max_response_output_tokens: 4096,
    };
    
    // Get ephemeral token from OpenAI (using beta endpoint that works)
    const response = await fetch('https://api.openai.com/v1/realtime/sessions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
        'OpenAI-Beta': 'realtime=v1',
      },
      body: JSON.stringify(sessionConfig),
    });
    
    if (!response.ok) {
      const errorData = await response.text();
      console.error('OpenAI API error:', errorData);
      return NextResponse.json(
        { error: 'Failed to create realtime session' },
        { status: 500 }
      );
    }
    
    const data = await response.json();
    
    return NextResponse.json({
      ...data,
      sessionId,
      botId,
    });
    
  } catch (error) {
    console.error('Error creating realtime session:', error);
    return NextResponse.json(
      { error: 'Failed to create realtime session' },
      { status: 500 }
    );
  }
}

