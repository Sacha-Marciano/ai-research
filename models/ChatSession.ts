import mongoose, { Schema, Document } from 'mongoose';

export interface IChatSession extends Document {
  sessionId: string;
  botId: string;
  botName: string;
  mode: 'text' | 'voice';
  study: string;
  personality: string;
  
  createdAt: Date;
  expiresAt: Date;
  
  participantId?: string;
  condition?: string;
  returnUrl?: string;
  
  isActive: boolean;
  completedAt?: Date;
  
  messageCount: number;
  sessionDuration: number;
}

const ChatSessionSchema = new Schema<IChatSession>({
  sessionId: { type: String, required: true, unique: true, index: true },
  botId: { type: String, required: true },
  botName: { type: String, required: true },
  mode: { type: String, enum: ['text', 'voice'], required: true },
  study: { type: String, required: true, index: true },
  personality: { type: String, required: true },
  
  createdAt: { type: Date, default: Date.now, index: true },
  expiresAt: { type: Date, required: true },
  
  participantId: { type: String, index: true },
  condition: { type: String },
  returnUrl: { type: String },
  
  isActive: { type: Boolean, default: true },
  completedAt: { type: Date },
  
  messageCount: { type: Number, default: 0 },
  sessionDuration: { type: Number, default: 0 },
});

export default mongoose.models.ChatSession || mongoose.model<IChatSession>('ChatSession', ChatSessionSchema);

