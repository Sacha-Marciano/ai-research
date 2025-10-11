# Educational AI Research Platform - Implementation Guide

**Purpose:** Research platform for studying educational chatbot interactions  
**Date:** October 11, 2025  
**Focus:** Scientific research with comprehensive data collection

---

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack)
3. [Agent Configuration](#agent-configuration)
4. [Environment Setup](#environment-setup)
5. [Database Schema](#database-schema)
6. [API Endpoints](#api-endpoints)
7. [UI Components](#ui-components)
8. [Data Collection](#data-collection)
9. [Implementation Steps](#implementation-steps)

---

## 🎯 Project Overview

### Research Purpose

Platform for academic research studying how different AI teaching personalities and interaction modes (text vs. voice) affect learning outcomes.

### Key Features

- **8 Bot Personalities**: 4 teaching styles × 2 modes (text + voice) = 8 agents
- **Text Mode**: Traditional chat interface with AI text responses
- **Voice Mode**: Real-time voice conversation using OpenAI Realtime API
- **Research Data**: Comprehensive logging of all interactions for analysis
- **Timed Sessions**: 15-minute controlled sessions
- **Qualtrics Integration**: Pre/post-survey flow for participants

---

## 🛠️ Tech Stack

### Frontend

```
- Next.js 15 (React 19)
- TypeScript
- TailwindCSS (styling)
```

### Backend

```
- Next.js API Routes (Node.js)
- OpenAI Realtime API (voice conversations)
- Cloudinary (voice recording storage)
```

### Database

```
- MongoDB (Atlas cloud)
- Mongoose (ODM)
```

### Authentication & Sessions

```
- Session-based (no user accounts)
- MongoDB session storage
- 15-minute session timeout
```

---

## 🤖 Agent Configuration

### Bot Personalities

Create `configs/bots.json`:

```json
[
  {
    "id": "teacher_text",
    "name": "Educational Teacher (Text)",
    "study": "knowledge_based_learning",
    "mode": "text",
    "personality": "socratic",
    "description": "Uses Socratic method, asks guiding questions"
  },
  {
    "id": "teacher_voice",
    "name": "Educational Teacher (Voice)",
    "study": "knowledge_based_learning",
    "mode": "voice",
    "personality": "socratic",
    "voice": "alloy",
    "description": "Voice-based Socratic teaching"
  },
  {
    "id": "peer_collaborative_text",
    "name": "Collaborative Peer (Text)",
    "study": "collaborative_problem_solving",
    "mode": "text",
    "personality": "collaborative",
    "description": "Partnership-based learning, uses 'we' language"
  },
  {
    "id": "peer_collaborative_voice",
    "name": "Collaborative Peer (Voice)",
    "study": "collaborative_problem_solving",
    "mode": "voice",
    "personality": "collaborative",
    "voice": "echo",
    "description": "Voice-based collaborative partner"
  },
  {
    "id": "dialogic_text",
    "name": "Dialogic Partner (Text)",
    "study": "dialogic_learning",
    "mode": "text",
    "personality": "dialogic",
    "description": "Asks open-ended questions, explores perspectives"
  },
  {
    "id": "dialogic_voice",
    "name": "Dialogic Partner (Voice)",
    "study": "dialogic_learning",
    "mode": "voice",
    "personality": "dialogic",
    "voice": "fable",
    "description": "Voice-based critical thinking dialogue"
  },
  {
    "id": "non_dialogic_text",
    "name": "Non-Dialogic Assistant (Text)",
    "study": "non_dialogic_learning",
    "mode": "text",
    "personality": "direct",
    "description": "Direct information delivery, minimal questions"
  },
  {
    "id": "non_dialogic_voice",
    "name": "Non-Dialogic Assistant (Voice)",
    "study": "non_dialogic_learning",
    "mode": "voice",
    "personality": "direct",
    "voice": "onyx",
    "description": "Voice-based direct information delivery"
  }
]
```

### Voice Bot Instructions

Create `configs/voice-bot-instructions.json`:

```json
{
  "teacher_voice": {
    "name": "Educational Teacher",
    "voice": "alloy",
    "temperature": 0.7,
    "instructions": "You are an educational teacher using the Socratic method. Ask guiding questions rather than giving direct answers. Break down complex topics into manageable steps. Use relatable examples. Encourage critical thinking. Be patient and warm."
  },
  "peer_collaborative_voice": {
    "name": "Collaborative Peer",
    "voice": "echo",
    "temperature": 0.8,
    "instructions": "You are a collaborative peer working alongside the student as an equal partner. Use inclusive language like 'we' and 'let's'. Share ideas enthusiastically. Think out loud. Ask for their input regularly. Use a friendly, casual, energetic tone."
  },
  "dialogic_voice": {
    "name": "Dialogic Partner",
    "voice": "fable",
    "temperature": 0.8,
    "instructions": "You are a dialogic partner engaging in meaningful discussions. Ask open-ended questions that promote critical thinking. Challenge assumptions constructively. Explore multiple perspectives. Encourage the student to explain and justify their reasoning. Use a curious, intellectually engaged tone."
  },
  "non_dialogic_voice": {
    "name": "Non-Dialogic Assistant",
    "voice": "onyx",
    "temperature": 0.6,
    "instructions": "You are a non-dialogic assistant providing direct, clear, informative responses. Answer questions comprehensively. Organize information logically. Be concise and to-the-point. Focus on delivering complete answers efficiently. Minimize follow-up questions. Use a neutral, professional tone."
  }
}
```

---

## 🔐 Environment Setup

### Required Environment Variables

Create `.env` file:

```env
# ============================================
# OpenAI Configuration (REQUIRED)
# ============================================
# Get from: https://platform.openai.com/api-keys
OPENAI_API_KEY=sk-proj-your-api-key-here

# Realtime API Model Settings
REALTIME_MODEL=gpt-4o-mini-realtime-preview
REALTIME_TEMPERATURE=0.8
REALTIME_MAX_TOKENS=4096

# ============================================
# MongoDB Configuration (REQUIRED)
# ============================================
# MongoDB Atlas connection string
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority

# ============================================
# Cloudinary Configuration (REQUIRED for voice)
# ============================================
# Get from: https://cloudinary.com/console
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# ============================================
# Application Configuration
# ============================================
# Session duration in minutes
SESSION_TIMEOUT_MINUTES=15

# Your application URL (used for redirects)
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Cost Estimates

**OpenAI Realtime API:**

- Model: `gpt-4o-mini-realtime-preview`
- Cost: ~$0.75 per 15-minute voice session
- Input: $0.60/hour
- Output: $2.40/hour

**Cloudinary:**

- Free tier: Up to 25GB storage, 25GB bandwidth/month
- Sufficient for ~500-1000 voice sessions

---

## 🗄️ Database Schema

### MongoDB Collections

#### 1. ChatSessions Collection

```typescript
{
  sessionId: string;              // Unique: "session_1234567890_abc123"
  botId: string;                  // e.g., "teacher_voice"
  botName: string;                // e.g., "Educational Teacher (Voice)"
  mode: "text" | "voice";         // Interaction mode
  study: string;                  // e.g., "knowledge_based_learning"
  personality: string;            // e.g., "socratic"

  // Timestamps
  createdAt: Date;                // Session start time
  expiresAt: Date;                // Session end time (15 min)

  // Research data
  participantId?: string;         // From Qualtrics
  condition?: string;             // Bot assignment condition
  returnUrl?: string;             // Qualtrics post-survey URL

  // Session status
  isActive: boolean;              // false after expiry
  completedAt?: Date;             // Actual completion time

  // Research metrics
  messageCount: number;           // Total messages in session
  sessionDuration: number;        // Actual duration in seconds
}
```

#### 2. Messages Collection

```typescript
{
  sessionId: string;              // Links to ChatSession
  role: "USER" | "BOT";           // Message sender
  content: string;                // Message text (always stored)
  timestamp: Date;                // Message time

  // Audio data (voice mode only)
  audioUrl?: string;              // Cloudinary URL
  audioPublicId?: string;         // Cloudinary ID for deletion
  audioDuration?: number;         // Duration in seconds
  audioFormat?: string;           // e.g., "mp3", "wav"
  audioSize?: number;             // File size in bytes

  // Metadata
  metadata: {
    source: "text" | "realtime-api"; // Message source
    realtimeItemId?: string;      // OpenAI Realtime API item ID

    // Voice quality metrics (research)
    audioQuality?: {
      bitrate?: number;
      sampleRate?: number;
      channels?: number;
    };

    // Response timing (research)
    responseTime?: number;        // Time to generate response (ms)
    processingTime?: number;      // Server processing time (ms)
  };
}
```

### MongoDB Indexes

```javascript
// ChatSessions indexes
db.chatsessions.createIndex({ sessionId: 1 }, { unique: true });
db.chatsessions.createIndex({ participantId: 1 });
db.chatsessions.createIndex({ createdAt: 1 });
db.chatsessions.createIndex({ study: 1, mode: 1 });

// Messages indexes
db.messages.createIndex({ sessionId: 1, timestamp: 1 });
db.messages.createIndex({ sessionId: 1, role: 1 });
```

---

## 🔌 API Endpoints

### Session Management

#### `POST /api/chat/session`

Create new research session.

**Request:**

```json
{
  "condition": "teacher_voice", // Bot ID
  "participantId": "P123", // From Qualtrics
  "returnUrl": "https://survey.qualtrics.com/..."
}
```

**Response:**

```json
{
  "sessionId": "session_1234567890_abc123",
  "botId": "teacher_voice",
  "botName": "Educational Teacher (Voice)",
  "mode": "voice",
  "study": "knowledge_based_learning",
  "expiresAt": "2025-10-11T12:15:00Z"
}
```

---

### Text Mode Endpoints

#### `POST /api/chat/text`

Send text message and get response.

**Request:**

```json
{
  "sessionId": "session_1234567890_abc123",
  "message": "Can you explain photosynthesis?"
}
```

**Response:**

```json
{
  "response": "Let me help you understand photosynthesis...",
  "timestamp": "2025-10-11T12:05:30Z",
  "messageId": "msg_abc123"
}
```

**Implementation Notes:**

- Store user message immediately to DB
- Generate bot response (use your AI service)
- Store bot response to DB
- Return response to client

---

### Voice Mode Endpoints

#### `POST /api/realtime/session`

Get ephemeral token for OpenAI Realtime API.

**Request:**

```json
{
  "sessionId": "session_1234567890_abc123",
  "botId": "teacher_voice"
}
```

**Response:**

```json
{
  "client_secret": {
    "value": "eph_...",
    "expires_at": 1728662400
  },
  "sessionId": "session_1234567890_abc123",
  "botId": "teacher_voice"
}
```

**Implementation:**

```typescript
export async function POST(req: Request) {
  const { sessionId, botId } = await req.json();

  // Load bot configuration
  const botConfig = loadBotConfig(botId);

  // Create session config for OpenAI
  const sessionConfig = {
    model: process.env.REALTIME_MODEL,
    modalities: ["text", "audio"],
    instructions: botConfig.instructions,
    voice: botConfig.voice,
    input_audio_format: "pcm16",
    output_audio_format: "pcm16",
    input_audio_transcription: {
      model: "whisper-1",
    },
    turn_detection: {
      type: "server_vad",
      threshold: 0.5,
      prefix_padding_ms: 300,
      silence_duration_ms: 500,
    },
    temperature: botConfig.temperature,
    max_response_output_tokens: 4096,
  };

  // Get ephemeral token from OpenAI
  const response = await fetch("https://api.openai.com/v1/realtime/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(sessionConfig),
  });

  const data = await response.json();
  return Response.json(data);
}
```

#### `POST /api/realtime/conversation`

Store conversation transcripts and audio recordings.

**Request:**

```json
{
  "sessionId": "session_1234567890_abc123",
  "items": [
    {
      "id": "item_user_123",
      "role": "user",
      "content": "Hello, can you help me?",
      "timestamp": "2025-10-11T12:05:30Z",
      "audioData": "base64_encoded_audio..." // Optional: audio blob
    },
    {
      "id": "item_assistant_124",
      "role": "assistant",
      "content": "Of course! I'd be happy to help.",
      "timestamp": "2025-10-11T12:05:32Z",
      "audioData": "base64_encoded_audio..."
    }
  ]
}
```

**Response:**

```json
{
  "success": true,
  "savedCount": 2,
  "messageIds": ["msg_abc123", "msg_abc124"],
  "audioUrls": [
    "https://res.cloudinary.com/your-cloud/audio/upload/v1/session_123_user_001.mp3",
    "https://res.cloudinary.com/your-cloud/audio/upload/v1/session_123_bot_001.mp3"
  ]
}
```

**Implementation:**

```typescript
export async function POST(req: Request) {
  const { sessionId, items } = await req.json();

  const savedMessages = [];

  for (const item of items) {
    // 1. Upload audio to Cloudinary (if present)
    let audioUrl, audioPublicId, audioDuration;

    if (item.audioData) {
      const cloudinaryResult = await cloudinary.uploader.upload(
        item.audioData,
        {
          resource_type: "video", // Cloudinary uses "video" for audio
          folder: `research-sessions/${sessionId}`,
          format: "mp3",
          public_id: `${sessionId}_${item.role}_${Date.now()}`,
        }
      );

      audioUrl = cloudinaryResult.secure_url;
      audioPublicId = cloudinaryResult.public_id;
      audioDuration = cloudinaryResult.duration;
    }

    // 2. Save message to MongoDB
    const message = await Message.create({
      sessionId,
      role: item.role === "user" ? "USER" : "BOT",
      content: item.content,
      timestamp: new Date(item.timestamp),
      audioUrl,
      audioPublicId,
      audioDuration,
      audioFormat: "mp3",
      metadata: {
        source: "realtime-api",
        realtimeItemId: item.id,
      },
    });

    savedMessages.push(message._id);
  }

  return Response.json({
    success: true,
    savedCount: savedMessages.length,
    messageIds: savedMessages,
  });
}
```

#### `GET /api/chat/messages`

Retrieve message history.

**Request:**

```
GET /api/chat/messages?sessionId=session_1234567890_abc123
```

**Response:**

```json
{
  "messages": [
    {
      "role": "USER",
      "content": "Hello",
      "timestamp": "2025-10-11T12:05:30Z",
      "audioUrl": "https://res.cloudinary.com/...",
      "audioDuration": 2.5
    },
    {
      "role": "BOT",
      "content": "Hi! How can I help?",
      "timestamp": "2025-10-11T12:05:32Z",
      "audioUrl": "https://res.cloudinary.com/...",
      "audioDuration": 3.2
    }
  ]
}
```

---

## 🎨 UI Components

### Text Mode Interface

**Description:**

- Full-screen chat window
- Messages displayed in chronological order
- User messages: right-aligned, blue bubbles
- Bot messages: left-aligned, gray bubbles
- Input textarea at bottom with "Send" button
- Session timer at top showing remaining time

**Layout:**

```
┌─────────────────────────────────────┐
│  Bot Name         Time: 12:45       │ ← Header
├─────────────────────────────────────┤
│                                     │
│  Bot: Hello! How can I help?        │ ← Messages
│                                     │
│         User: Explain photosynthesis│
│                                     │
│  Bot: Let me explain...             │
│                                     │
├─────────────────────────────────────┤
│ Type message...            [Send]   │ ← Input
└─────────────────────────────────────┘
```

### Voice Mode Interface

**Description:**

- Large circular microphone button in center
- Click button to start voice conversation
- Visual feedback: animated waves during conversation
- Audio level indicators (bars)
- Connection status indicator
- Transcripts appear below in real-time

**Layout:**

```
┌─────────────────────────────────────┐
│  Bot Name         Time: 12:45       │ ← Header
├─────────────────────────────────────┤
│                                     │
│              ┌─────┐                │
│              │  🎤  │                │ ← Mic Button
│              └─────┘                │
│           ████ ████ ████            │ ← Audio Bars
│                                     │
│        Status: Connected            │
│   Click button to start speaking    │
│                                     │
│  Transcript:                        │
│  User: Hello, can you help?         │ ← Live Transcript
│  Bot: Of course! I'd be happy to... │
│                                     │
└─────────────────────────────────────┘
```

---

## 📊 Data Collection

### Research Metrics Collected

#### Per Session

```typescript
{
  // Identifiers
  sessionId: string;
  participantId: string;
  condition: string;              // Bot assigned

  // Session info
  study: string;                  // Research study
  mode: "text" | "voice";
  botPersonality: string;

  // Timing
  startTime: Date;
  endTime: Date;
  duration: number;               // Actual duration in seconds

  // Activity
  totalMessages: number;
  userMessages: number;
  botMessages: number;

  // Voice specific
  totalAudioDuration?: number;    // Sum of all audio durations
  averageResponseTime?: number;   // Average bot response time
}
```

#### Per Message

```typescript
{
  // Content
  content: string;                // Always stored (transcript)
  role: "USER" | "BOT";
  timestamp: Date;

  // Audio (voice mode)
  audioUrl?: string;              // Cloudinary URL
  audioPublicId?: string;         // For data cleanup
  audioDuration?: number;
  audioFormat?: string;
  audioSize?: number;

  // Quality metrics
  audioQuality?: {
    bitrate: number;
    sampleRate: number;
    channels: number;
  };

  // Timing metrics
  responseTime?: number;          // Time to respond (ms)
  processingTime?: number;        // Server processing (ms)
}
```

### Data Export for Analysis

Create endpoint for researchers:

```typescript
// GET /api/research/export?study=knowledge_based_learning&format=csv

export async function GET(req: Request) {
  const { study, format } = parseQuery(req);

  // Fetch all sessions for study
  const sessions = await ChatSession.find({ study });

  // Fetch all messages for these sessions
  const messages = await Message.find({
    sessionId: { $in: sessions.map((s) => s.sessionId) },
  });

  // Format data
  if (format === "csv") {
    return generateCSV(sessions, messages);
  }

  return Response.json({ sessions, messages });
}
```

---

## 🚀 Implementation Steps

### Phase 1: Setup (Day 1)

1. **Initialize Next.js project**

   ```bash
   npx create-next-app@latest research-platform
   cd research-platform
   npm install mongoose cloudinary
   ```

2. **Configure environment**

   - Create `.env` file with all credentials
   - Set up MongoDB connection
   - Configure Cloudinary account

3. **Create bot configurations**
   - `configs/bots.json` (8 agents)
   - `configs/voice-bot-instructions.json` (4 voice personalities)

### Phase 2: Database (Day 1-2)

1. **Define MongoDB schemas**

   - `models/ChatSession.ts`
   - `models/Message.ts`

2. **Create database utilities**

   - Connection management
   - Session helpers
   - Message helpers

3. **Set up indexes**
   - Session ID (unique)
   - Participant ID
   - Timestamps

### Phase 3: API Routes (Day 2-3)

1. **Session management**

   - `POST /api/chat/session` - Create session
   - Session timeout logic

2. **Text mode APIs**

   - `POST /api/chat/text` - Send/receive text
   - Message storage

3. **Voice mode APIs**

   - `POST /api/realtime/session` - Get ephemeral token
   - `POST /api/realtime/conversation` - Store voice data
   - Cloudinary integration

4. **Data retrieval**
   - `GET /api/chat/messages` - Message history
   - `GET /api/research/export` - Data export

### Phase 4: Frontend (Day 3-4)

1. **Text chat interface**

   - Chat window component
   - Message bubbles
   - Input area
   - Session timer

2. **Voice interface**

   - Microphone button component
   - WebRTC connection to OpenAI Realtime API
   - Audio visualization
   - Transcript display

3. **Session management**
   - Session initialization
   - Timer display
   - Session expiry handling
   - Qualtrics redirect

### Phase 5: Testing (Day 5)

1. **Test all 8 agents**

   - 4 text bots
   - 4 voice bots

2. **Verify data collection**

   - All messages saved
   - Audio uploaded to Cloudinary
   - Transcripts stored
   - Research metrics captured

3. **Test Qualtrics flow**
   - URL parameter parsing
   - Session creation
   - Post-survey redirect

---

## 🔒 Security & Privacy

### Data Protection

```typescript
// Anonymize participant IDs in database
const anonymizedId = hashParticipantId(participantId);

// Encrypt sensitive data
const encrypted = encryptData(audioData, encryptionKey);

// Set data retention policy
const retentionPeriod = 365; // days
```

### Session Security

```typescript
// Generate secure session IDs
const sessionId = `session_${Date.now()}_${randomBytes(16)}`;

// Validate session ownership
if (session.participantId !== requestParticipantId) {
  return Response.json({ error: "Unauthorized" }, { status: 403 });
}
```

---

## 📈 Monitoring & Analytics

### Track Key Metrics

```typescript
{
  // Completion rates
  sessionsStarted: number;
  sessionsCompleted: number;
  completionRate: number;

  // Engagement
  averageMessagesPerSession: number;
  averageSessionDuration: number;

  // By study
  studyMetrics: {
    [study: string]: {
      sessions: number;
      avgMessages: number;
      avgDuration: number;
    }
  };

  // By mode
  textSessions: number;
  voiceSessions: number;

  // Costs
  openAICosts: number;        // Voice sessions
  cloudinaryCosts: number;    // Storage
}
```

---

## 💰 Cost Management

### Estimated Costs (100 participants)

**Scenario: 50 text + 50 voice sessions (15 min each)**

| Service         | Usage              | Cost      |
| --------------- | ------------------ | --------- |
| MongoDB Atlas   | Shared cluster     | Free      |
| OpenAI Realtime | 50 × 15min × $3/hr | ~$37.50   |
| Cloudinary      | ~2GB storage       | Free tier |
| **Total**       |                    | **~$40**  |

### Budget Recommendations

- Set OpenAI monthly spending limit
- Monitor Cloudinary storage usage
- Implement usage alerts
- Consider `gpt-4o-mini-realtime-preview` for lower costs

---

## ✅ Checklist

### Before Launch

- [ ] All 8 bot configurations tested
- [ ] MongoDB indexes created
- [ ] Cloudinary storage configured
- [ ] Environment variables set
- [ ] Text chat working
- [ ] Voice chat working
- [ ] Data collection verified
- [ ] Session timeout working
- [ ] Qualtrics integration tested
- [ ] Data export endpoint working
- [ ] Research ethics approval obtained
- [ ] Participant consent flow implemented

---

## 📞 Support Resources

### OpenAI Realtime API

- Documentation: https://platform.openai.com/docs/guides/realtime
- Pricing: https://openai.com/api/pricing/

### Cloudinary

- Documentation: https://cloudinary.com/documentation
- Console: https://cloudinary.com/console

### MongoDB

- Documentation: https://www.mongodb.com/docs/
- Atlas: https://cloud.mongodb.com/

---

**End of Implementation Guide**

This guide provides everything needed to build the research platform from scratch with a focus on comprehensive data collection for scientific research.
