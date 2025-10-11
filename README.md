# Educational AI Research Platform

A research platform for studying educational chatbot interactions with different AI teaching personalities and interaction modes (text vs. voice).

## 🎯 Features

- **8 Bot Personalities**: 4 teaching styles × 2 modes (text + voice)

  - Educational Teacher (Socratic method)
  - Collaborative Peer (partnership learning)
  - Dialogic Partner (critical thinking)
  - Non-Dialogic Assistant (direct information)

- **Text Mode**: Traditional chat interface
- **Voice Mode**: Real-time voice conversation using OpenAI Realtime API
- **Research Data**: Comprehensive logging of all interactions
- **Timed Sessions**: 15-minute controlled sessions
- **Qualtrics Integration**: Support for pre/post-survey flow

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, TailwindCSS
- **Backend**: Next.js API Routes (Node.js)
- **Database**: MongoDB with Mongoose
- **AI**: OpenAI API (GPT-4o-mini for text, Realtime API for voice)
- **Storage**: Cloudinary (voice recording storage)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd ai-research-platform
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```env
# OpenAI Configuration
OPENAI_API_KEY=sk-proj-your-api-key-here
REALTIME_MODEL=gpt-4o-mini-realtime-preview
REALTIME_TEMPERATURE=0.8
REALTIME_MAX_TOKENS=4096

# MongoDB Configuration
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority

# Cloudinary Configuration (for voice mode)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Application Configuration
SESSION_TIMEOUT_MINUTES=15
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 4. Set Up MongoDB

1. Create a free MongoDB Atlas account at https://www.mongodb.com/cloud/atlas
2. Create a new cluster
3. Get your connection string and add it to `.env`
4. The application will automatically create collections and indexes

### 5. Set Up OpenAI

1. Get API key from https://platform.openai.com/api-keys
2. Add to `.env` file
3. Ensure you have access to:
   - GPT-4o-mini (for text chat)
   - GPT-4o-mini-realtime-preview (for voice chat)

### 6. Set Up Cloudinary (Optional - for voice mode)

1. Create free account at https://cloudinary.com
2. Get credentials from dashboard
3. Add to `.env` file

### 7. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🔗 Example URLs

### Development Testing (localhost)

**Home Page (Manual Bot Selection)**

```
http://localhost:3000
```

**Qualtrics Entry Point (Text Bots)**

```
http://localhost:3000/start?participantId=TEST001&condition=teacher_text
http://localhost:3000/start?participantId=TEST002&condition=peer_collaborative_text
http://localhost:3000/start?participantId=TEST003&condition=dialogic_text
http://localhost:3000/start?participantId=TEST004&condition=non_dialogic_text
```

**Qualtrics Entry Point (Voice Bots)**

```
http://localhost:3000/start?participantId=TEST001&condition=teacher_voice
http://localhost:3000/start?participantId=TEST002&condition=peer_collaborative_voice
http://localhost:3000/start?participantId=TEST003&condition=dialogic_voice
http://localhost:3000/start?participantId=TEST004&condition=non_dialogic_voice
```

**With Return URL (simulating full Qualtrics flow)**

```
http://localhost:3000/start?participantId=TEST001&condition=teacher_text&returnUrl=https://www.google.com
```

### Production URLs (Qualtrics Integration)

**For Manual Assignment (Text Bot)**

```
https://your-domain.com/start?participantId=${e://Field/ResponseID}&condition=teacher_text&returnUrl=${e://Field/Q_URL}
```

**For Random Assignment (all 8 bots)**

```
https://your-domain.com/start?participantId=${e://Field/ResponseID}&condition=${e://Field/bot_condition}&returnUrl=${e://Field/Q_URL}
```

Where `bot_condition` is set by Qualtrics randomizer to one of:

- `teacher_text` or `teacher_voice`
- `peer_collaborative_text` or `peer_collaborative_voice`
- `dialogic_text` or `dialogic_voice`
- `non_dialogic_text` or `non_dialogic_voice`

See `QUALTRICS_INTEGRATION.md` for detailed setup instructions.

## 📁 Project Structure

```
ai-research-platform/
├── app/
│   ├── api/
│   │   ├── chat/
│   │   │   ├── session/route.ts    # Create new session
│   │   │   ├── text/route.ts       # Text chat endpoint
│   │   │   └── messages/route.ts   # Get message history
│   │   └── realtime/
│   │       ├── session/route.ts    # Get realtime token
│   │       └── conversation/route.ts # Save voice data
│   ├── chat/
│   │   ├── text/page.tsx           # Text chat interface
│   │   └── voice/page.tsx          # Voice chat interface
│   ├── layout.tsx
│   ├── page.tsx                    # Home page
│   └── globals.css
├── configs/
│   ├── bots.json                   # Bot configurations
│   ├── text-bot-instructions.json  # Text bot prompts
│   └── voice-bot-instructions.json # Voice bot prompts
├── lib/
│   ├── mongodb.ts                  # Database connection
│   └── bot-config.ts               # Bot config utilities
├── models/
│   ├── ChatSession.ts              # Session model
│   └── Message.ts                  # Message model
└── package.json
```

## 🤖 Bot Personalities

### 1. Educational Teacher (Socratic)

- **Mode**: Text & Voice
- **Style**: Asks guiding questions, breaks down concepts
- **Use Case**: Knowledge-based learning research

### 2. Collaborative Peer

- **Mode**: Text & Voice
- **Style**: Uses "we" language, thinks out loud
- **Use Case**: Collaborative problem-solving research

### 3. Dialogic Partner

- **Mode**: Text & Voice
- **Style**: Open-ended questions, multiple perspectives
- **Use Case**: Dialogic learning research

### 4. Non-Dialogic Assistant

- **Mode**: Text & Voice
- **Style**: Direct, comprehensive answers
- **Use Case**: Non-dialogic learning research

## 📊 Research Data Collection

### Session Data

- Session ID, participant ID, bot assignment
- Start time, end time, duration
- Total message count
- Study/condition information

### Message Data

- Message content (always stored as text)
- Timestamps
- Audio recordings (voice mode)
- Response times
- Audio quality metrics

### Exporting Data

Data can be exported for analysis through MongoDB queries or by adding a data export endpoint.

## 🔌 API Endpoints

### Session Management

- `POST /api/chat/session` - Create new research session

### Text Chat

- `POST /api/chat/text` - Send message and get response
- `GET /api/chat/messages?sessionId=xxx` - Get message history

### Voice Chat

- `POST /api/realtime/session` - Get OpenAI Realtime API token
- `POST /api/realtime/conversation` - Save voice conversation data

## 🎨 UI Components

### Home Page

- Bot selection interface
- Participant ID input
- Session initialization

### Text Chat Interface

- Chat message bubbles
- Input textarea
- Session timer
- Real-time message display

### Voice Chat Interface

- Connect/Disconnect button
- Large microphone button (push to talk)
- Real-time audio visualization
- Connection status indicator
- Live transcript display (streaming)
- Transcript history

## 💡 Implementation Notes

### Current Status

✅ **Fully Implemented and Production-Ready:**

**Text Mode:**

- Real-time text chat with OpenAI GPT-4o-mini
- All 4 text bot personalities with Hebrew instructions
- Session management with 15-minute timer
- Message persistence to MongoDB
- Auto-redirect to Qualtrics after session ends

**Voice Mode:**

- Real-time voice conversation using OpenAI Realtime API
- WebSocket connection with audio streaming
- Microphone input capture (PCM16 format)
- Real-time audio playback of bot responses
- Live transcription (both user and bot)
- Audio level visualization
- All 4 voice bot personalities with Hebrew instructions
- Conversation storage to MongoDB

**Infrastructure:**

- Qualtrics integration (URL parameters, auto-redirect)
- MongoDB session and message storage
- Cloudinary ready for audio storage (optional)
- Complete API routes for both modes
- Error handling and recovery

### Features

**Text Chat includes:**

- Real-time messaging
- OpenAI GPT-4o-mini integration
- Session management
- Message persistence
- Timer display
- Hebrew bot instructions

**Voice Chat includes:**

- WebSocket connection to OpenAI Realtime API
- Real-time audio capture and playback
- Live transcription (streaming)
- Audio level visualization
- Push-to-talk microphone control
- Automatic conversation saving
- Hebrew bot instructions

## 💰 Cost Estimates

### For 100 Participants (50 text + 50 voice sessions)

| Service       | Usage               | Cost        |
| ------------- | ------------------- | ----------- |
| MongoDB Atlas | Shared cluster      | Free        |
| OpenAI Text   | 50 × 15min sessions | ~$2-5       |
| OpenAI Voice  | 50 × 15min sessions | ~$37.50     |
| Cloudinary    | ~2GB storage        | Free tier   |
| **Total**     |                     | **~$40-45** |

## 🔒 Security & Privacy

- No user authentication (session-based)
- Participant IDs can be anonymized
- All data stored in MongoDB
- Session expiry after 15 minutes
- HTTPS recommended for production

## 🐛 Troubleshooting

### MongoDB Connection Issues

- Verify connection string format
- Check IP whitelist in MongoDB Atlas
- Ensure network access is configured

### OpenAI API Errors

- Verify API key is correct
- Check API quota and billing
- Ensure model access (gpt-4o-mini)

### Development Server Issues

- Clear `.next` folder and rebuild
- Check Node.js version (use v18 or higher)
- Verify all environment variables are set

## 📝 Next Steps

To make this production-ready:

1. **Implement Full Voice Mode**:

   - WebSocket connection to OpenAI Realtime API
   - Audio streaming and recording
   - Cloudinary integration

2. **Add Data Export**:

   - Create admin dashboard
   - CSV export for researchers
   - Data visualization

3. **Enhance UI/UX**:

   - Better error handling
   - Loading states
   - Session recovery

4. **Testing**:

   - Unit tests for API endpoints
   - Integration tests
   - User acceptance testing

5. **Deployment**:
   - Deploy to Vercel/Netlify
   - Configure production environment
   - Set up monitoring

## 📚 Resources

- [OpenAI API Documentation](https://platform.openai.com/docs)
- [OpenAI Realtime API](https://platform.openai.com/docs/guides/realtime)
- [MongoDB Documentation](https://www.mongodb.com/docs/)
- [Next.js Documentation](https://nextjs.org/docs)
- [Cloudinary Documentation](https://cloudinary.com/documentation)

## 📄 License

This is a research platform. Please ensure compliance with your institution's research ethics guidelines.

## 🤝 Support

For issues or questions about implementation, refer to the `PLATFORM_IMPLEMENTATION_GUIDE.md` for detailed specifications.
