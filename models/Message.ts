import mongoose, { Schema, Document } from 'mongoose';

export interface IMessage extends Document {
  sessionId: string;
  role: 'USER' | 'BOT';
  content: string;
  timestamp: Date;
  
  audioUrl?: string;
  audioPublicId?: string;
  audioDuration?: number;
  audioFormat?: string;
  audioSize?: number;
  
  metadata: {
    source: 'text' | 'realtime-api';
    realtimeItemId?: string;
    audioQuality?: {
      bitrate?: number;
      sampleRate?: number;
      channels?: number;
    };
    responseTime?: number;
    processingTime?: number;
  };
}

const MessageSchema = new Schema<IMessage>({
  sessionId: { type: String, required: true, index: true },
  role: { type: String, enum: ['USER', 'BOT'], required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now, index: true },
  
  audioUrl: { type: String },
  audioPublicId: { type: String },
  audioDuration: { type: Number },
  audioFormat: { type: String },
  audioSize: { type: Number },
  
  metadata: {
    source: { type: String, enum: ['text', 'realtime-api'], required: true },
    realtimeItemId: { type: String },
    audioQuality: {
      bitrate: { type: Number },
      sampleRate: { type: Number },
      channels: { type: Number },
    },
    responseTime: { type: Number },
    processingTime: { type: Number },
  },
});

MessageSchema.index({ sessionId: 1, timestamp: 1 });
MessageSchema.index({ sessionId: 1, role: 1 });

export default mongoose.models.Message || mongoose.model<IMessage>('Message', MessageSchema);

