import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import ChatSession from '@/models/ChatSession';
import Message from '@/models/Message';
import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    
    const { sessionId, items } = await req.json();
    
    if (!sessionId || !items || !Array.isArray(items)) {
      return NextResponse.json(
        { error: 'Session ID and items array are required' },
        { status: 400 }
      );
    }
    
    // Verify session exists
    const session = await ChatSession.findOne({ sessionId });
    
    if (!session) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      );
    }
    
    const savedMessages = [];
    const audioUrls = [];
    
    for (const item of items) {
      // Skip items without content (validation error fix)
      if (!item.content || item.content.trim() === '') {
        continue;
      }
      
      let audioUrl, audioPublicId, audioDuration;
      
      // Upload audio to Cloudinary if present
      if (item.audioData) {
        try {
          const cloudinaryResult = await cloudinary.uploader.upload(
            item.audioData,
            {
              resource_type: 'video', // Cloudinary uses 'video' for audio
              folder: `research-sessions/${sessionId}`,
              format: 'mp3',
              public_id: `${sessionId}_${item.role}_${Date.now()}`,
            }
          );
          
          audioUrl = cloudinaryResult.secure_url;
          audioPublicId = cloudinaryResult.public_id;
          audioDuration = cloudinaryResult.duration;
          audioUrls.push(audioUrl);
        } catch (uploadError) {
          console.error('Cloudinary upload error:', uploadError);
          // Continue without audio if upload fails
        }
      }
      
      // Save message to MongoDB
      const message = await Message.create({
        sessionId,
        role: item.role === 'user' ? 'USER' : 'BOT',
        content: item.content,
        timestamp: new Date(item.timestamp || Date.now()),
        audioUrl,
        audioPublicId,
        audioDuration,
        audioFormat: 'mp3',
        metadata: {
          source: 'realtime-api',
          realtimeItemId: item.id,
        },
      });
      
      savedMessages.push(message._id.toString());
    }
    
    // Update session message count
    session.messageCount += items.length;
    await session.save();
    
    return NextResponse.json({
      success: true,
      savedCount: savedMessages.length,
      messageIds: savedMessages,
      audioUrls,
    });
    
  } catch (error) {
    console.error('Error saving conversation:', error);
    return NextResponse.json(
      { error: 'Failed to save conversation' },
      { status: 500 }
    );
  }
}

