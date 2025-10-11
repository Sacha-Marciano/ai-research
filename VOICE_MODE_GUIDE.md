# Voice Mode Implementation Guide

## ✅ Voice Mode is Now Fully Functional!

The voice chat feature is complete and ready to use for your research with all 4 voice bot personalities.

## 🎤 How Voice Mode Works

### Architecture

```
User Browser
    ↓ (Microphone Input)
WebRTC Audio Capture (PCM16, 24kHz)
    ↓
WebSocket Connection
    ↓
OpenAI Realtime API
    ↓ (Audio + Transcription)
WebRTC Audio Playback
    ↓
User Hears Bot Response
```

### Components

1. **Audio Capture** (`lib/audio-utils.ts` - `AudioRecorder`)

   - Captures microphone input using WebRTC
   - Converts audio to PCM16 format (24kHz sample rate)
   - Streams audio data in chunks

2. **Audio Playback** (`lib/audio-utils.ts` - `AudioPlayer`)

   - Receives PCM16 audio from OpenAI
   - Converts to playable format
   - Plays bot responses in real-time

3. **Realtime Client** (`lib/realtime-client.ts` - `RealtimeClient`)

   - Manages WebSocket connection to OpenAI Realtime API
   - Handles audio streaming (bidirectional)
   - Processes transcriptions
   - Manages conversation state

4. **Voice UI** (`app/chat/voice/page.tsx`)
   - Connect/Disconnect button
   - Push-to-talk microphone button
   - Audio level visualization
   - Live transcript display
   - Session timer and Qualtrics integration

## 🚀 Testing Voice Mode

### 1. Test URL (Development)

```
http://localhost:3000/start?participantId=VOICE001&condition=teacher_voice
```

### 2. User Flow

1. **Connect**: Click "Connect" button

   - Requests microphone permission
   - Connects to OpenAI Realtime API
   - Shows "Connected" status

2. **Speak**: Click microphone button

   - Button turns red and pulses
   - Audio visualization shows sound levels
   - User speaks their message

3. **Stop Speaking**: Click microphone button again

   - Audio is sent to OpenAI
   - Bot processes and responds
   - User hears bot voice
   - Transcript appears in real-time

4. **Continue**: Repeat steps 2-3 for conversation

5. **End**: Either disconnect or wait for 15-minute timer

### 3. What to Verify

✅ **Connection**

- Click "Connect" → Status changes to "Connected"
- Microphone permission requested (allow it)
- No error messages appear

✅ **Audio Capture**

- Click microphone → Button turns red
- Audio level bars animate when speaking
- Status shows "Listening..."

✅ **Bot Response**

- After speaking → Bot voice plays
- Transcript appears showing both user and bot
- Response is in Hebrew (matching bot instructions)

✅ **Conversation Flow**

- Can have multiple exchanges
- Transcripts accumulate in history
- Live transcript shows current exchange

✅ **Session Management**

- Timer counts down from 15:00
- After timer expires → Auto-disconnects
- Redirects to returnUrl if provided

## 🎯 All 4 Voice Bots

### Test Each Bot

**Teacher (Socratic Method)**

```
http://localhost:3000/start?participantId=V001&condition=teacher_voice
```

**Collaborative Peer**

```
http://localhost:3000/start?participantId=V002&condition=peer_collaborative_voice
```

**Dialogic Partner**

```
http://localhost:3000/start?participantId=V003&condition=dialogic_voice
```

**Non-Dialogic**

```
http://localhost:3000/start?participantId=V004&condition=non_dialogic_voice
```

## 🔧 Technical Details

### Audio Format

- **Input**: PCM16, 24kHz, mono
- **Output**: PCM16, 24kHz, mono
- **Encoding**: Base64 over WebSocket

### API Configuration

From `app/api/realtime/session/route.ts`:

```typescript
{
  session: {
    type: "realtime",
    model: "gpt-4o-mini-realtime-preview",
    instructions: botConfig.instructions,
    audio: {
      input: { format: "pcm16" },
      output: {
        format: "pcm16",
        voice: botConfig.voice  // "alloy", "echo", "fable", "onyx"
      }
    },
    input_audio_transcription: {
      model: "whisper-1"
    },
    turn_detection: {
      type: "server_vad",
      threshold: 0.5,
      prefix_padding_ms: 300,
      silence_duration_ms: 500
    }
  }
}
```

**Note**: Uses OpenAI Realtime API GA (Generally Available) version:

- Model: `gpt-4o-mini-realtime-preview`
- Endpoint: `/v1/realtime/client_secrets` (not the beta `/v1/realtime/sessions`)
- WebSocket: `wss://api.openai.com/v1/realtime?model=gpt-4o-mini-realtime-preview`

### Transcription

- **User Speech**: Transcribed by OpenAI Whisper automatically
- **Bot Response**: Text provided by Realtime API
- **Display**: Shows in real-time as "Live" transcript
- **Storage**: Saved to MongoDB after each exchange

### Data Collection

All voice conversations save:

- Session metadata (participant ID, bot, timing)
- Full transcripts (user + bot)
- Optional: Audio recordings (via Cloudinary)
- Timestamps for each message

## ⚠️ Troubleshooting

### "Microphone Permission Denied"

**Problem**: Browser can't access microphone  
**Solution**:

1. Check browser permissions
2. Reload page and allow microphone
3. Try different browser (Chrome recommended)

### "Failed to connect to voice service"

**Problem**: Can't connect to OpenAI Realtime API  
**Solution**:

1. Verify `OPENAI_API_KEY` in `.env`
2. Check API has Realtime API access
3. Check browser console for errors
4. Ensure MongoDB connection works

### No Audio Playback

**Problem**: Can see transcripts but can't hear bot  
**Solution**:

1. Check system volume
2. Check browser audio permissions
3. Try different browser
4. Check browser console for errors

### Connection Drops

**Problem**: WebSocket disconnects randomly  
**Solution**:

1. Check internet connection stability
2. OpenAI may have rate limits
3. Check API quota/billing

## 💰 Voice Mode Costs

**For 30 participants × 15 minutes each:**

| Item                  | Cost                      |
| --------------------- | ------------------------- |
| OpenAI Realtime API   | ~$0.75 per 15-min session |
| Total for 30 sessions | ~$22.50                   |

**For all 120 voice participants (4 bots × 30 each):**

- Total: ~$90

## 🎓 For Your Research

### Study 1: Knowledge-Based Learning

- `teacher_voice` - Socratic teaching, guiding questions

### Study 2: Collaborative Problem-Solving

- `peer_collaborative_voice` - Equal partner, collaborative

### Study 3: Dialogic Learning

- `dialogic_voice` - Multiple perspectives, critical thinking
- `non_dialogic_voice` - Direct, passive, minimal engagement

All bot instructions are in Hebrew and match your research requirements.

## 📊 Data Analysis

After collecting voice data:

1. **Access MongoDB** to export:

   - Session metadata
   - Full conversation transcripts
   - Timestamps and durations

2. **Analyze**:

   - Message counts per session
   - Response patterns
   - Engagement metrics
   - Compare across bot personalities

3. **Optional**: Audio recordings via Cloudinary
   - Can be enabled for deeper analysis
   - Increases storage costs

## ✅ Production Checklist

Before deploying for research:

- [ ] Test all 4 voice bots thoroughly
- [ ] Verify microphone works in target browsers
- [ ] Test on different devices (laptop, desktop)
- [ ] Confirm transcripts are accurate
- [ ] Test Qualtrics redirect flow
- [ ] Verify data saves to MongoDB
- [ ] Set appropriate session timeout
- [ ] Test with actual research participants (pilot)

## 🎉 You're Ready!

Voice mode is fully functional and ready for your research. The implementation includes:

✅ Real-time audio streaming  
✅ Live transcription  
✅ All 4 voice personalities  
✅ Hebrew instructions  
✅ Session management  
✅ Qualtrics integration  
✅ Data persistence

**Start testing now:**

```bash
npm run dev
# Visit: http://localhost:3000/start?participantId=TEST&condition=teacher_voice
```

Good luck with your research! 🎤
