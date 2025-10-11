# Changes and Fixes

## Issues Fixed

### 1. ✅ 404 Error on POST /api/chat/session

**Problem**: Frontend was calling `/chat/session` instead of `/api/chat/session`

**Fixed**:

- Updated `app/page.tsx` to call `/api/chat/session`
- Updated `app/chat/text/page.tsx` to call `/api/chat/text`
- All API routes are now properly accessible at `/api/*`

### 2. ✅ Qualtrics Integration

**Added**: Complete Qualtrics integration flow

**New Features**:

- `/start` page that accepts URL parameters from Qualtrics:
  - `participantId`: Participant identifier
  - `condition`: Bot ID to assign
  - `returnUrl`: URL to redirect back to Qualtrics
- Auto-creates session and redirects to appropriate chat interface
- After 15 minutes, automatically redirects back to Qualtrics
- Session info API endpoint (GET `/api/chat/session?sessionId=xxx`)

**Files Created**:

- `app/start/page.tsx` - Entry point for Qualtrics participants
- `QUALTRICS_INTEGRATION.md` - Complete integration guide

### 3. ✅ Bot Instructions Updated

**Updated**: All bot instructions to match research requirements (in Hebrew)

**Changes**:

- `configs/text-bot-instructions.json` - Hebrew instructions for all 4 text bots
- `configs/voice-bot-instructions.json` - Hebrew instructions for all 4 voice bots

**Bot Types**:

1. **Teacher Bot** - Socratic method, step-by-step teaching
2. **Collaborative Peer** - Equal partner, collaborative thinking
3. **Dialogic Partner** - Dialogic learning with multiple perspectives
4. **Non-Dialogic** - Passive, direct, minimal engagement

## How to Use

### For Development Testing

**Option 1: Manual Bot Selection**

```
http://localhost:3000
```

- Select bot from dropdown
- Enter participant ID
- Click "Start Session"

**Option 2: Direct URL (Simulating Qualtrics)**

```
http://localhost:3000/start?participantId=TEST001&condition=teacher_text
```

- Auto-creates session
- Redirects to chat
- After 15 min, redirects to returnUrl (if provided)

### For Production (Qualtrics)

**Qualtrics Redirect URL**:

```
https://your-domain.com/start?participantId=${e://Field/ResponseID}&condition=${e://Field/bot_condition}&returnUrl=${e://Field/Q_URL}
```

See `QUALTRICS_INTEGRATION.md` for complete setup instructions.

## Session Flow

```
Qualtrics Pre-Survey
       ↓
   /start page (with URL params)
       ↓
 Auto-create session
       ↓
   Chat Interface (15 minutes)
       ↓
 Session expires → Auto-redirect
       ↓
Qualtrics Post-Survey
```

## API Endpoints

| Method | Endpoint                           | Purpose                      |
| ------ | ---------------------------------- | ---------------------------- |
| GET    | `/api/chat/session?sessionId=xxx`  | Fetch session info           |
| POST   | `/api/chat/session`                | Create new session           |
| POST   | `/api/chat/text`                   | Send/receive text messages   |
| GET    | `/api/chat/messages?sessionId=xxx` | Get message history          |
| POST   | `/api/realtime/session`            | Get voice token (voice mode) |
| POST   | `/api/realtime/conversation`       | Save voice data (voice mode) |

## What's Working

✅ Session creation with Qualtrics parameters  
✅ All 4 text chat bots with Hebrew instructions  
✅ 15-minute timer with countdown  
✅ Auto-redirect to Qualtrics after session ends  
✅ Message persistence to MongoDB  
✅ Session data collection  
✅ OpenAI GPT-4o-mini integration

## What Still Needs Implementation

⚠️ Voice mode requires:

- WebSocket connection to OpenAI Realtime API
- Audio capture and streaming
- Real-time audio playback
- Cloudinary integration for audio storage

## Testing Checklist

- [ ] Test direct access at http://localhost:3000
- [ ] Test Qualtrics URL: http://localhost:3000/start?participantId=TEST&condition=teacher_text
- [ ] Verify session creates in MongoDB
- [ ] Test all 4 text bot personalities
- [ ] Verify messages save to MongoDB
- [ ] Test 15-minute timer (or set shorter time in .env)
- [ ] Verify auto-redirect after time expires
- [ ] Test Hebrew bot instructions work correctly

## Environment Variables

Make sure your `.env` has:

```env
OPENAI_API_KEY=sk-proj-...
MONGODB_URI=mongodb+srv://...
SESSION_TIMEOUT_MINUTES=15
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Next Steps

1. **Test the platform**:

   ```bash
   npm install
   npm run dev
   ```

2. **Test Qualtrics flow**:

   - Visit: http://localhost:3000/start?participantId=TEST001&condition=teacher_text
   - Chat with the bot
   - Watch timer countdown

3. **Update bot instructions** (optional):

   - Edit `configs/text-bot-instructions.json`
   - Add your knowledge base content
   - Customize prompts for your research

4. **Set up Qualtrics**:

   - Follow `QUALTRICS_INTEGRATION.md`
   - Configure randomization
   - Test end-to-end flow

5. **Deploy** (when ready):
   - Deploy to Vercel or similar
   - Update `NEXT_PUBLIC_APP_URL` in production
   - Update Qualtrics URLs with production domain

## Documentation

- `README.md` - Complete platform documentation
- `SETUP.md` - Quick setup guide
- `QUALTRICS_INTEGRATION.md` - Detailed Qualtrics setup
- `PLATFORM_IMPLEMENTATION_GUIDE.md` - Original specifications
- `CHANGES.md` - This file
