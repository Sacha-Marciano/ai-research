# Qualtrics Integration Guide

## Overview

This platform is designed to work seamlessly with Qualtrics for research studies. Participants will:

1. Complete a pre-survey in Qualtrics
2. Be redirected to the chat platform with a specific bot assignment
3. Complete their 15-minute chat session
4. Be automatically redirected back to Qualtrics for post-survey

## URL Structure

The platform uses the `/start` page as the entry point for Qualtrics participants.

### URL Format

```
https://your-domain.com/start?participantId=P123&condition=BOTID&returnUrl=QUALTRICS_URL
```

### Required Parameters

| Parameter       | Description                       | Example               |
| --------------- | --------------------------------- | --------------------- |
| `participantId` | Unique identifier for participant | `P123`                |
| `condition`     | Bot ID to assign                  | `teacher_text`        |
| `returnUrl`     | Qualtrics survey URL to return to | Encoded Qualtrics URL |

### Available Bot IDs (Conditions)

| Bot ID                     | Study                         | Mode  | Description                         |
| -------------------------- | ----------------------------- | ----- | ----------------------------------- |
| `teacher_text`             | knowledge_based_learning      | Text  | Educational Teacher - Text Chat     |
| `teacher_voice`            | knowledge_based_learning      | Voice | Educational Teacher - Voice Chat    |
| `peer_collaborative_text`  | collaborative_problem_solving | Text  | Collaborative Peer - Text Chat      |
| `peer_collaborative_voice` | collaborative_problem_solving | Voice | Collaborative Peer - Voice Chat     |
| `dialogic_text`            | dialogic_learning             | Text  | Dialogic Partner - Text Chat        |
| `dialogic_voice`           | dialogic_learning             | Voice | Dialogic Partner - Voice Chat       |
| `non_dialogic_text`        | non_dialogic_learning         | Text  | Non-Dialogic Assistant - Text Chat  |
| `non_dialogic_voice`       | non_dialogic_learning         | Voice | Non-Dialogic Assistant - Voice Chat |

## Setting Up Qualtrics

### Step 1: Create Survey Flow

1. In your Qualtrics survey, create a unique identifier question (or use Qualtrics participant ID)
2. Add your pre-survey questions
3. Create a redirect after the pre-survey section

### Step 2: Set Up Randomization (Optional)

To randomly assign participants to different bots:

1. In Survey Flow, add a "Randomizer" element
2. Create 8 branches (one for each bot)
3. Set to "Evenly Present Elements"
4. In each branch, add an "Embedded Data" element:
   - Field: `bot_condition`
   - Value: One of the bot IDs (e.g., `teacher_text`)

### Step 3: Configure the Redirect URL

Add an "End of Survey" element with redirect:

```
https://your-domain.com/start?participantId=${e://Field/ResponseID}&condition=${e://Field/bot_condition}&returnUrl=${e://Field/Q_URL}
```

**Explanation:**

- `${e://Field/ResponseID}` - Qualtrics participant ID
- `${e://Field/bot_condition}` - The bot condition you set in randomizer
- `${e://Field/Q_URL}` - Qualtrics will auto-encode the return URL

### Step 4: Post-Survey Questions

After participants return from the chat platform:

1. Add your post-survey questions
2. Participants will automatically continue the survey

## Example: Simple Setup (Manual Assignment)

If you want to manually assign bots (no randomization):

1. **Pre-Survey Section**: Your questions
2. **End of Survey**: Redirect to:
   ```
   https://your-domain.com/start?participantId=${e://Field/ResponseID}&condition=teacher_text&returnUrl=${e://Field/Q_URL}
   ```
3. **Post-Survey Section**: Your questions

## Example: Randomized Assignment

Survey Flow structure:

```
Survey Flow:
├── Pre-Survey Questions
├── Randomizer (Evenly Present Elements)
│   ├── Branch 1: Set bot_condition = teacher_text
│   ├── Branch 2: Set bot_condition = teacher_voice
│   ├── Branch 3: Set bot_condition = peer_collaborative_text
│   ├── Branch 4: Set bot_condition = peer_collaborative_voice
│   ├── Branch 5: Set bot_condition = dialogic_text
│   ├── Branch 6: Set bot_condition = dialogic_voice
│   ├── Branch 7: Set bot_condition = non_dialogic_text
│   └── Branch 8: Set bot_condition = non_dialogic_voice
├── End of Survey (Redirect)
└── Post-Survey Questions
```

## Testing the Integration

### Test URL

Before deploying, test with a sample URL:

```
http://localhost:3000/start?participantId=TEST001&condition=teacher_text&returnUrl=https://www.google.com
```

This will:

1. Create a session for participant TEST001
2. Assign the Educational Teacher (Text) bot
3. After 15 minutes, redirect to Google (as test return URL)

### What to Verify

✅ Session creates successfully  
✅ Correct bot is assigned  
✅ Timer shows 15:00  
✅ Chat works as expected  
✅ After timer expires, redirects to return URL

## Session Duration

- **Duration**: 15 minutes (configurable in `.env` as `SESSION_TIMEOUT_MINUTES`)
- **Timer Display**: Shows remaining time in format MM:SS
- **Auto-Redirect**: After time expires, waits 2 seconds then redirects

## Data Collection

All sessions automatically collect:

- Participant ID
- Bot condition
- Session start/end time
- All message content and timestamps
- Response times
- Audio recordings (for voice mode)

Access data through MongoDB or export endpoints.

## Troubleshooting

### Participant Not Redirected

**Issue**: Timer expires but no redirect happens  
**Solution**: Ensure `returnUrl` parameter is properly encoded in Qualtrics

### Wrong Bot Assigned

**Issue**: Participant gets different bot than expected  
**Solution**: Check the `condition` parameter matches exactly one of the bot IDs

### Session Not Created

**Issue**: Error message appears  
**Solution**:

- Verify bot ID is valid
- Check server logs
- Ensure MongoDB connection is working

## Sample Qualtrics URLs

### Development (localhost):

```
http://localhost:3000/start?participantId=P001&condition=teacher_text&returnUrl=https://qualtrics.com/survey/return
```

### Production:

```
https://your-domain.com/start?participantId=${e://Field/ResponseID}&condition=${e://Field/bot_condition}&returnUrl=${e://Field/Q_URL}
```

## Contact

For technical support with integration, check:

- `README.md` - General platform documentation
- `SETUP.md` - Installation guide
- MongoDB logs - Session creation issues
- Browser console - Frontend errors
