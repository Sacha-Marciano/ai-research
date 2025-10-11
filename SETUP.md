# Quick Setup Guide

## Prerequisites

- Node.js 18+ installed
- MongoDB Atlas account (free tier works)
- OpenAI API account with access to GPT-4o-mini

## Step-by-Step Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up MongoDB Atlas

1. Go to https://www.mongodb.com/cloud/atlas/register
2. Create a free account
3. Create a new cluster (M0 free tier)
4. Click "Connect" → "Connect your application"
5. Copy the connection string
6. Replace `<password>` with your database password

### 3. Set Up OpenAI API

1. Go to https://platform.openai.com/api-keys
2. Create a new API key
3. Copy the key (starts with `sk-proj-...`)

### 4. Create .env File

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env` and add your credentials:

```env
OPENAI_API_KEY=sk-proj-YOUR-KEY-HERE
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ai-research?retryWrites=true&w=majority
```

**Note**: You can skip Cloudinary for now if you're only testing text mode.

### 5. Start Development Server

```bash
npm run dev
```

### 6. Test the Application

**Option A: Direct Access (For Testing)**

1. Open http://localhost:3000
2. Select a bot personality
3. Enter participant ID (optional)
4. Click "Start Session"
5. Start chatting!

**Option B: Qualtrics Flow (For Research)**

1. Open http://localhost:3000/start?participantId=TEST001&condition=teacher_text
2. You'll be automatically redirected to the chat interface
3. Chat for up to 15 minutes
4. See `QUALTRICS_INTEGRATION.md` for full setup guide

## Testing Text Chat

The text chat is fully functional. Try asking:

- "Can you explain photosynthesis?"
- "What is the water cycle?"
- "Help me understand fractions"

## Common Issues

### MongoDB Connection Failed

- Check your IP is whitelisted in MongoDB Atlas (Network Access)
- Verify password in connection string is correct
- Ensure connection string format is correct

### OpenAI API Error

- Verify API key is correct and active
- Check you have API credits
- Ensure model access (gpt-4o-mini should be available by default)

### Port 3000 Already in Use

```bash
# Use a different port
npm run dev -- -p 3001
```

## What Works Now

✅ **Text Chat**: Fully functional

- All 4 text bot personalities (Hebrew instructions included)
- Real-time responses with OpenAI GPT-4o-mini
- 15-minute session timer
- Session management
- Data persistence to MongoDB
- Qualtrics integration with auto-redirect

⚠️ **Voice Chat**: UI only (needs WebSocket implementation)

- UI is ready
- Backend API endpoints exist
- Connection to OpenAI Realtime API needs WebSocket implementation
- See README.md for implementation details

## Bot Instructions

The bot instructions are now in **Hebrew** based on the research requirements:

- **Teacher Bot** (מורה פרסונלי): Uses Socratic method, asks guiding questions
- **Collaborative Peer** (עמית למידה): Works alongside student as equal partner
- **Dialogic Partner** (דיאלוג דיאלוגי): Promotes critical thinking, challenges assumptions
- **Non-Dialogic** (לא דיאלוגי): Direct, passive, minimal questions

You can edit these in `configs/text-bot-instructions.json` and `configs/voice-bot-instructions.json`

## Next Steps

1. Test all 4 text bot personalities
2. Verify data is being saved to MongoDB
3. Customize bot instructions in `configs/text-bot-instructions.json`
4. Implement voice mode if needed (see README.md)

## Getting Help

- Check the main README.md for detailed documentation
- Review PLATFORM_IMPLEMENTATION_GUIDE.md for technical specs
- Check MongoDB Atlas logs for database issues
- Review OpenAI API dashboard for usage and errors
