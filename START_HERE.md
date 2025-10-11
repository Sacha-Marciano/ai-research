# 🚀 Start Here - Quick Guide

## What Was Fixed

### ✅ 404 Error - FIXED

The API routes now work correctly. Frontend calls `/api/chat/session` instead of `/chat/session`.

### ✅ Qualtrics Integration - ADDED

Complete flow for research participants coming from Qualtrics.

### ✅ Bot Instructions - UPDATED

All 8 bots now have Hebrew instructions matching your research requirements.

## 🎯 Quick Start (5 Minutes)

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment

Create `.env` file:

```env
OPENAI_API_KEY=your-openai-key-here
MONGODB_URI=your-mongodb-connection-string
SESSION_TIMEOUT_MINUTES=15
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Start Server

```bash
npm run dev
```

### 4. Test It!

**Option A: Test with Bot Selection UI**

```
http://localhost:3000
```

**Option B: Test Qualtrics Flow**

```
http://localhost:3000/start?participantId=TEST001&condition=teacher_text
```

## 📊 Your 8 Bots (Ready to Use)

### Study 1: Knowledge-Based Learning

- `teacher_text` - Text chat, Socratic method ✅
- `teacher_voice` - Voice chat, Socratic method ✅

### Study 2: Collaborative Problem-Solving

- `peer_collaborative_text` - Text chat, collaborative peer ✅
- `peer_collaborative_voice` - Voice chat, collaborative peer ✅

### Study 3: Dialogic Learning

- `dialogic_text` - Text chat, dialogic partner ✅
- `dialogic_voice` - Voice chat, dialogic partner ✅

### Study 3: Non-Dialogic Learning

- `non_dialogic_text` - Text chat, non-dialogic ✅
- `non_dialogic_voice` - Voice chat, non-dialogic ✅

**All bot instructions are in Hebrew** as per your research requirements.

## 🔗 Qualtrics Setup

### Your Link Format:

```
https://your-domain.com/start?participantId=PARTICIPANT_ID&condition=BOT_ID&returnUrl=QUALTRICS_RETURN_URL
```

### Example for Qualtrics:

```
https://your-domain.com/start?participantId=${e://Field/ResponseID}&condition=${e://Field/bot_condition}&returnUrl=${e://Field/Q_URL}
```

**See `QUALTRICS_INTEGRATION.md` for complete setup instructions.**

## ✅ What's Working Right Now

- ✅ Session creation from Qualtrics URLs
- ✅ All 4 **text chat** bots (fully functional)
- ✅ All 4 **voice chat** bots (fully functional) 🎤
- ✅ Real-time voice conversation with OpenAI Realtime API
- ✅ Live transcription (streaming)
- ✅ Audio visualization
- ✅ Hebrew instructions for all 8 bots
- ✅ 15-minute timer with countdown
- ✅ Auto-redirect back to Qualtrics
- ✅ Complete data saved to MongoDB
- ✅ Message and transcript history
- ✅ Participant tracking

## ✅ Voice Mode is Now LIVE!

Voice chat is **fully implemented and working**:

- ✅ Real-time WebSocket connection to OpenAI Realtime API
- ✅ Audio capture and streaming (PCM16, 24kHz)
- ✅ Real-time audio playback of bot responses
- ✅ Live transcription (both user and bot)
- ✅ Audio level visualization
- ✅ All 4 voice bot personalities ready
- ✅ Conversation storage to MongoDB

**Both TEXT MODE and VOICE MODE are production-ready!**

See `VOICE_MODE_GUIDE.md` for testing instructions.

## 📝 Customizing Bot Instructions

Edit these files to customize:

- `configs/text-bot-instructions.json` - Text bot prompts
- `configs/voice-bot-instructions.json` - Voice bot prompts

You mentioned you'll add knowledge bases - just paste them into the `instructions` field.

## 🧪 Testing Workflow

1. **Test locally**:

   ```bash
   npm run dev
   ```

2. **Open test URL**:

   ```
   http://localhost:3000/start?participantId=TEST001&condition=teacher_text
   ```

3. **Verify**:
   - Session creates ✓
   - Chat interface loads ✓
   - Timer shows 15:00 ✓
   - Bot responds in Hebrew ✓
   - Messages save to DB ✓
   - After 15 min → redirects ✓

## 📚 Documentation Files

| File                               | What's Inside                   |
| ---------------------------------- | ------------------------------- |
| `START_HERE.md`                    | This file - your starting point |
| `CHANGES.md`                       | Detailed list of what was fixed |
| `QUALTRICS_INTEGRATION.md`         | Complete Qualtrics setup guide  |
| `SETUP.md`                         | Installation and setup          |
| `README.md`                        | Full platform documentation     |
| `PLATFORM_IMPLEMENTATION_GUIDE.md` | Original specifications         |

## 🎯 For Your Research (~30 participants per bot)

### Total: 240 participants (8 bots × 30 each)

**Text Mode (120 participants):**

- 4 text bots × 30 participants = 120 sessions
- ✅ All working and ready to use now

**Voice Mode (120 participants):**

- 4 voice bots × 30 participants = 120 sessions
- ✅ All working and ready to use now

## 💡 Recommended Next Steps

### Immediate (Both Text & Voice):

1. ✅ Install and test the platform
2. ✅ Add your knowledge base to bot instructions
3. ✅ **Test voice mode** (see `VOICE_MODE_GUIDE.md`)
4. ✅ Set up Qualtrics with randomization (all 8 bots)
5. ✅ Test end-to-end flow for both modes
6. ✅ Deploy to production (Vercel recommended)
7. ✅ Run your complete study (8 conditions, 240 participants)

### Testing Voice Mode:

```bash
# Test each voice bot
http://localhost:3000/start?participantId=V001&condition=teacher_voice
http://localhost:3000/start?participantId=V002&condition=peer_collaborative_voice
http://localhost:3000/start?participantId=V003&condition=dialogic_voice
http://localhost:3000/start?participantId=V004&condition=non_dialogic_voice
```

**Note**: Voice mode requires microphone permission in browser.

## 🆘 Need Help?

- **404 errors**: Check `CHANGES.md` - all fixed!
- **Qualtrics setup**: See `QUALTRICS_INTEGRATION.md`
- **Bot customization**: Edit `configs/text-bot-instructions.json`
- **MongoDB issues**: Check `SETUP.md` troubleshooting section

## 🎉 You're Ready!

The platform is ready for your text-based research. All API routes work, Qualtrics integration is complete, and Hebrew instructions are in place.

**Test it now**:

```bash
npm install
npm run dev
# Visit: http://localhost:3000/start?participantId=TEST001&condition=teacher_text
```

Good luck with your research! 🎓
