# Admin Dashboard Implementation Plan

## Overview

Create a secure admin dashboard to monitor and analyze research data from the educational AI platform. The dashboard will provide comprehensive insights into participant interactions, bot usage, and detailed chat histories.

---

## 1. Security & Authentication

### 1.1 Environment Variables

Add to `.env` file:

```env
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your_secure_password_here
```

### 1.2 Authentication Strategy

- **Method**: HTTP Basic Authentication using Next.js middleware
- **Session Management**: Server-side session cookies with encryption
- **Route Protection**: All `/admin/*` routes will be protected
- **Implementation**:
  - Create `middleware.ts` at root level to protect `/admin/*` routes
  - Implement login page at `/admin/login`
  - Use encrypted cookies to maintain session (httpOnly, secure)
  - Auto-logout after 1 hour of inactivity

### 1.3 Security Features

- Password hashing for comparison
- CSRF protection
- Rate limiting on login attempts (max 5 attempts per 15 minutes)
- Secure session tokens
- Automatic session expiry

---

## 2. Dashboard Pages Structure

```
/admin
├── /login                    # Login page (unprotected)
├── /dashboard               # Main dashboard (statistics overview)
├── /sessions                # Sessions list with filtering
├── /sessions/[sessionId]    # Individual session detail view
└── /api/admin              # Admin API endpoints
    ├── /auth/login         # Login endpoint
    ├── /auth/logout        # Logout endpoint
    ├── /stats              # Statistics data
    ├── /sessions           # Sessions with filtering/pagination
    └── /messages/[id]      # Messages for specific session
```

---

## 3. Main Dashboard (`/admin/dashboard`)

### 3.1 Key Metrics Section

Display high-level statistics in card format:

#### Participant Metrics

- **Total Participants**: Unique count of participantId
- **Active Sessions**: Currently running sessions (isActive = true)
- **Completed Sessions**: Total completed sessions
- **Average Session Duration**: Mean duration of all sessions

#### Bot Usage Metrics

- **Most Used Bot**: Bot with highest session count
- **Bot Usage Distribution**: Breakdown by bot type
- **Mode Preference**: Text vs Voice usage split
- **Study Distribution**: Sessions per study type

#### Message Metrics

- **Total Messages**: All messages across all sessions
- **Average Messages per Session**: Mean message count
- **User vs Bot Messages**: Distribution breakdown
- **Peak Usage Times**: Hourly/daily activity heatmap

#### Time Metrics

- **Sessions This Week**: Count of sessions in last 7 days
- **Sessions This Month**: Count of sessions in last 30 days
- **Average Response Time**: Mean bot response time
- **Session Completion Rate**: % of sessions that reached 15 minutes

### 3.2 Visualizations

- **Line Chart**: Sessions over time (daily/weekly view)
- **Bar Chart**: Bot usage distribution
- **Pie Chart**: Text vs Voice mode distribution
- **Heatmap**: Peak usage times (day of week × hour of day)

### 3.3 Recent Activity

- Last 10 sessions created (with participant ID, bot, timestamp)
- Real-time updates (optional: use polling every 30 seconds)

---

## 4. Sessions List Page (`/admin/sessions`)

### 4.1 Filtering Capabilities

Multiple filter options with AND logic:

#### Date Filters

- **Date Range Picker**: Start date and end date
- **Quick Filters**: Today, This Week, This Month, All Time
- **Custom Range**: Manual date input

#### Bot Filters

- **Bot ID**: Dropdown with all 8 bots
- **Mode**: Text or Voice
- **Study Type**: 4 study types
- **Personality**: 4 personality types

#### Participant Filters

- **Participant ID**: Text search (exact or partial match)
- **Session Status**: Active, Completed, Expired
- **Has Return URL**: Yes/No (Qualtrics vs direct access)

#### Message Filters

- **Message Count Range**: Min and max
- **Has Voice Recordings**: Yes/No (for voice mode)

### 4.2 Sorting Options

- Created date (newest/oldest)
- Session duration (longest/shortest)
- Message count (most/least)
- Participant ID (alphabetical)

### 4.3 Display Columns

Table with the following columns:

1. **Session ID** (first 12 chars + "...")
2. **Participant ID** (or "Anonymous")
3. **Bot Name** (with mode badge: TEXT/VOICE)
4. **Created At** (formatted: "Jan 15, 2025 14:30")
5. **Duration** (formatted: "15m 00s")
6. **Messages** (count)
7. **Status** (badge: Active/Completed)
8. **Actions** (View Details button)

### 4.4 Pagination

- 20 sessions per page (configurable)
- Page numbers + Previous/Next buttons
- Jump to page input
- Total count display

### 4.5 Export Functionality

- **Export Filtered Data**: CSV export of current filter results
- **Export All Data**: Complete database export
- **Include Messages**: Option to include chat transcripts in export

### 4.6 Search

- Real-time search across:
  - Participant ID
  - Session ID
  - Bot name
- Debounced search (300ms delay)

---

## 5. Session Detail Page (`/admin/sessions/[sessionId]`)

### 5.1 Session Information Card

Display all session metadata:

- **Session ID**: Full ID with copy button
- **Participant ID**: With copy button
- **Bot Assignment**: Name, ID, personality, mode
- **Study Type**: Study name
- **Created At**: Full timestamp
- **Expires At**: Full timestamp
- **Completed At**: Full timestamp (if completed)
- **Session Duration**: Calculated duration
- **Status**: Active/Completed badge
- **Return URL**: If present (truncated with tooltip)
- **Message Count**: Total messages
- **Condition**: Bot condition from Qualtrics

### 5.2 Chat History Display

Full conversation transcript in chat bubble format:

#### Message Display

- **User messages**: Right-aligned, blue background
- **Bot messages**: Left-aligned, gray background
- **Timestamps**: Below each message (formatted: "14:30:45")
- **Message metadata**:
  - Response time (for bot messages)
  - Audio duration (for voice mode)
  - Source indicator (text/realtime-api)

#### Voice Mode Features

- **Audio Player**: For each message with audio recording
- **Transcript**: Text content alongside audio
- **Audio Metadata**: Duration, format, quality metrics

#### Chat Navigation

- **Scroll to top/bottom**: Quick navigation buttons
- **Message counter**: "Message X of Y"
- **Timestamps**: Collapsible timestamps option

### 5.3 Analytics for This Session

- **Timeline Visualization**: Messages over session duration
- **Response Time Chart**: Bot response times throughout session
- **Message Length Stats**: Average characters per message
- **Interaction Pattern**: User vs bot message ratio

### 5.4 Export Options

- **Export Chat**: Download conversation as TXT or JSON
- **Export with Audio**: ZIP file with transcript + audio files (voice mode)
- **Print View**: Print-friendly format

### 5.5 Action Buttons

- **Back to Sessions**: Return to list view
- **Previous/Next Session**: Navigate between sessions
- **Delete Session**: With confirmation modal (admin only)

---

## 6. API Endpoints

### 6.1 Authentication Endpoints

#### POST `/api/admin/auth/login`

**Request:**

```json
{
  "username": "admin",
  "password": "password"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Logged in successfully"
}
```

#### POST `/api/admin/auth/logout`

**Response:**

```json
{
  "success": true
}
```

#### GET `/api/admin/auth/verify`

**Response:**

```json
{
  "authenticated": true,
  "username": "admin"
}
```

### 6.2 Statistics Endpoints

#### GET `/api/admin/stats/overview`

**Response:**

```json
{
  "participants": {
    "total": 120,
    "unique": 115,
    "withQualtrics": 100
  },
  "sessions": {
    "total": 120,
    "active": 3,
    "completed": 117,
    "avgDuration": 900
  },
  "messages": {
    "total": 2400,
    "avgPerSession": 20,
    "userMessages": 1200,
    "botMessages": 1200
  },
  "bots": {
    "mostUsed": "teacher_text",
    "distribution": {
      "teacher_text": 30,
      "teacher_voice": 28,
      "peer_collaborative_text": 31
      // ... etc
    }
  },
  "timeRange": {
    "firstSession": "2025-01-01T00:00:00Z",
    "lastSession": "2025-01-15T14:30:00Z"
  }
}
```

#### GET `/api/admin/stats/timeline?interval=day&period=30`

**Query Params:**

- `interval`: "hour" | "day" | "week" | "month"
- `period`: Number of intervals to retrieve

**Response:**

```json
{
  "labels": ["Jan 1", "Jan 2", "Jan 3", ...],
  "data": [5, 8, 12, ...]
}
```

#### GET `/api/admin/stats/bots`

**Response:**

```json
{
  "byBot": [
    {
      "botId": "teacher_text",
      "botName": "Educational Teacher (Text)",
      "sessionCount": 30,
      "messageCount": 600,
      "avgDuration": 895,
      "completionRate": 0.97
    }
    // ... etc
  ],
  "byMode": {
    "text": 65,
    "voice": 55
  },
  "byStudy": {
    "knowledge_based_learning": 58,
    "collaborative_problem_solving": 59
    // ... etc
  }
}
```

### 6.3 Session Endpoints

#### GET `/api/admin/sessions`

**Query Params:**

```
page=1
limit=20
sortBy=createdAt
sortOrder=desc
startDate=2025-01-01
endDate=2025-01-31
botId=teacher_text
mode=text
participantId=P123
status=completed
minMessages=5
maxMessages=50
search=P123
```

**Response:**

```json
{
  "sessions": [
    {
      "sessionId": "session_...",
      "participantId": "P123",
      "botId": "teacher_text",
      "botName": "Educational Teacher (Text)",
      "mode": "text",
      "study": "knowledge_based_learning",
      "createdAt": "2025-01-15T14:30:00Z",
      "completedAt": "2025-01-15T14:45:00Z",
      "sessionDuration": 900,
      "messageCount": 24,
      "isActive": false
    }
    // ... more sessions
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 6,
    "totalSessions": 120,
    "limit": 20
  },
  "filters": {
    // Echo back applied filters
  }
}
```

#### GET `/api/admin/sessions/[sessionId]`

**Response:**

```json
{
  "session": {
    // Full session object
  }
}
```

#### DELETE `/api/admin/sessions/[sessionId]`

**Response:**

```json
{
  "success": true,
  "message": "Session and associated messages deleted"
}
```

### 6.4 Message Endpoints

#### GET `/api/admin/messages?sessionId=xxx`

**Response:**

```json
{
  "messages": [
    {
      "_id": "msg_id",
      "sessionId": "session_...",
      "role": "USER",
      "content": "Hello, can you help me?",
      "timestamp": "2025-01-15T14:31:00Z",
      "audioUrl": null,
      "audioDuration": null,
      "metadata": {
        "source": "text",
        "responseTime": null
      }
    },
    {
      "_id": "msg_id2",
      "sessionId": "session_...",
      "role": "BOT",
      "content": "Of course! What would you like help with?",
      "timestamp": "2025-01-15T14:31:05Z",
      "audioUrl": null,
      "audioDuration": null,
      "metadata": {
        "source": "text",
        "responseTime": 1234
      }
    }
    // ... more messages
  ],
  "count": 24
}
```

### 6.5 Export Endpoints

#### POST `/api/admin/export/sessions`

**Request:**

```json
{
  "filters": {
    // Same filters as GET /sessions
  },
  "format": "csv",
  "includeMessages": true
}
```

**Response:** CSV file download

#### GET `/api/admin/export/session/[sessionId]?format=json`

**Response:** JSON or TXT file download

---

## 7. UI/UX Design

### 7.1 Design System

- **Framework**: TailwindCSS (already in project)
- **Component Library**: Headless UI for modals, dropdowns
- **Icons**: Heroicons or Lucide React
- **Color Scheme**:
  - Primary: Blue (#3B82F6)
  - Success: Green (#10B981)
  - Warning: Yellow (#F59E0B)
  - Danger: Red (#EF4444)
  - Dark mode support (existing project has it)

### 7.2 Layout Structure

```
┌─────────────────────────────────────────────┐
│  Admin Dashboard - [Page Title]             │
│  [Username]  [Logout]                       │
├─────────────────────────────────────────────┤
│ Sidebar │ Main Content Area                 │
│         │                                    │
│ 📊      │                                    │
│ Dash    │                                    │
│         │                                    │
│ 💬      │                                    │
│ Sessions│                                    │
│         │                                    │
│ 📈      │                                    │
│ Stats   │                                    │
│         │                                    │
│ ⚙️      │                                    │
│ Settings│                                    │
└─────────────────────────────────────────────┘
```

### 7.3 Responsive Design

- **Desktop**: Full sidebar + content
- **Tablet**: Collapsible sidebar
- **Mobile**: Hamburger menu

### 7.4 Loading States

- Skeleton loaders for data fetching
- Spinner for actions (delete, export)
- Progress bar for exports

### 7.5 Error Handling

- Toast notifications for errors
- Error boundaries for component crashes
- Retry mechanisms for failed API calls

---

## 8. Implementation Steps

### Phase 1: Authentication & Setup (Day 1)

1. Add environment variables to `.env`
2. Create admin layout component
3. Implement login page (`/admin/login`)
4. Create authentication middleware
5. Set up protected route wrapper
6. Test login/logout flow

### Phase 2: API Endpoints (Day 2)

1. Create `/api/admin/auth/*` endpoints
2. Create `/api/admin/stats/*` endpoints
3. Create `/api/admin/sessions` endpoint with filtering
4. Create `/api/admin/messages` endpoint
5. Add proper error handling and validation
6. Test all endpoints with Postman/Thunder Client

### Phase 3: Main Dashboard (Day 3)

1. Create dashboard layout
2. Implement statistics cards
3. Add charts/visualizations
4. Fetch and display real-time data
5. Add loading states
6. Test responsiveness

### Phase 4: Sessions List (Day 4)

1. Create sessions table component
2. Implement filtering UI
3. Add sorting functionality
4. Implement pagination
5. Add search functionality
6. Connect to API endpoints
7. Add export functionality

### Phase 5: Session Detail View (Day 5)

1. Create session detail layout
2. Display session metadata card
3. Implement chat history display
4. Add message filtering/search within chat
5. Implement audio player (for voice mode)
6. Add export single session functionality
7. Add navigation between sessions

### Phase 6: Polish & Testing (Day 6)

1. Add error boundaries
2. Implement loading skeletons
3. Add toast notifications
4. Test all filtering combinations
5. Test with large datasets
6. Optimize performance (pagination, lazy loading)
7. Add keyboard shortcuts (optional)
8. Cross-browser testing

### Phase 7: Documentation (Day 7)

1. Create admin user guide
2. Document API endpoints
3. Add code comments
4. Create troubleshooting guide

---

## 9. Technical Specifications

### 9.1 Dependencies to Add

```json
{
  "dependencies": {
    "@headlessui/react": "^1.7.17",
    "date-fns": "^3.0.0",
    "recharts": "^2.10.0",
    "react-hot-toast": "^2.4.1",
    "bcryptjs": "^2.4.3",
    "iron-session": "^8.0.1"
  }
}
```

### 9.2 File Structure

```
app/
├── admin/
│   ├── layout.tsx                 # Admin layout with sidebar
│   ├── login/
│   │   └── page.tsx              # Login page
│   ├── dashboard/
│   │   └── page.tsx              # Main dashboard
│   ├── sessions/
│   │   ├── page.tsx              # Sessions list
│   │   └── [sessionId]/
│   │       └── page.tsx          # Session detail
│   └── api/
│       └── admin/
│           ├── auth/
│           │   ├── login/route.ts
│           │   ├── logout/route.ts
│           │   └── verify/route.ts
│           ├── stats/
│           │   ├── overview/route.ts
│           │   ├── timeline/route.ts
│           │   └── bots/route.ts
│           ├── sessions/
│           │   ├── route.ts
│           │   └── [sessionId]/
│           │       └── route.ts
│           ├── messages/
│           │   └── route.ts
│           └── export/
│               ├── sessions/route.ts
│               └── session/
│                   └── [sessionId]/route.ts

components/
├── admin/
│   ├── AdminLayout.tsx
│   ├── Sidebar.tsx
│   ├── StatsCard.tsx
│   ├── SessionsTable.tsx
│   ├── SessionFilters.tsx
│   ├── ChatHistory.tsx
│   ├── SessionInfo.tsx
│   ├── Pagination.tsx
│   ├── ExportButton.tsx
│   └── Charts/
│       ├── LineChart.tsx
│       ├── BarChart.tsx
│       └── PieChart.tsx

lib/
├── admin-auth.ts              # Authentication utilities
├── admin-stats.ts             # Statistics calculation functions
└── export-utils.ts            # Export/CSV generation utilities

middleware.ts                   # Route protection middleware
```

### 9.3 Database Queries Optimization

- Add indexes for frequently queried fields:
  - `ChatSession.createdAt`
  - `ChatSession.participantId`
  - `ChatSession.botId`
  - `Message.sessionId + timestamp` (compound index)
- Use aggregation pipelines for statistics
- Implement caching for dashboard stats (Redis optional)

### 9.4 Performance Considerations

- Pagination for large datasets
- Lazy loading for session details
- Debounced search inputs
- Memoization for charts
- Virtual scrolling for long chat histories (optional)

---

## 10. Security Considerations

### 10.1 Authentication

- Store passwords securely (bcrypt with salt rounds >= 10)
- Use httpOnly, secure cookies
- Implement CSRF protection
- Rate limiting on login endpoint

### 10.2 Authorization

- Verify session on every admin API request
- Separate admin routes from public routes
- No sensitive data in client-side JavaScript

### 10.3 Data Access

- Admin can view all sessions
- No modification of session data (read-only except delete)
- Audit log for admin actions (optional enhancement)

### 10.4 Production Checklist

- Change default admin credentials
- Use strong passwords
- Enable HTTPS only
- Set secure cookie flags
- Regular security audits

---

## 11. Future Enhancements (Optional)

### 11.1 Advanced Analytics

- Sentiment analysis of conversations
- Topic modeling
- Bot performance comparisons
- A/B testing results

### 11.2 Real-time Features

- WebSocket for live session monitoring
- Real-time dashboard updates
- Notifications for new sessions

### 11.3 Advanced Filtering

- Natural language queries
- Saved filter presets
- Bulk operations

### 11.4 Multi-Admin Support

- Role-based access control
- Multiple admin accounts
- Activity audit logs

### 11.5 Data Visualization

- Advanced charts (heatmaps, scatter plots)
- Custom report builder
- Scheduled email reports

---

## 12. Testing Strategy

### 12.1 Unit Tests

- Authentication functions
- Statistics calculations
- Filter logic
- Export utilities

### 12.2 Integration Tests

- API endpoints
- Database queries
- Authentication flow

### 12.3 E2E Tests (Optional)

- Login flow
- Session browsing
- Filtering and search
- Export functionality

### 12.4 Manual Testing Checklist

- [ ] Login with correct credentials
- [ ] Login with wrong credentials (should fail)
- [ ] Logout and verify session cleared
- [ ] Dashboard loads with correct stats
- [ ] Filter sessions by each parameter
- [ ] Combine multiple filters
- [ ] Sort sessions
- [ ] Paginate through sessions
- [ ] Search sessions
- [ ] View session detail
- [ ] Export single session
- [ ] Export filtered sessions
- [ ] Test with empty database
- [ ] Test with 1000+ sessions
- [ ] Test on mobile devices
- [ ] Test in different browsers

---

## 13. Deployment Notes

### 13.1 Environment Variables

Production `.env` must include:

```env
ADMIN_USERNAME=your_admin_username
ADMIN_PASSWORD=your_secure_password

# Existing variables
MONGODB_URI=...
OPENAI_API_KEY=...
# ... etc
```

### 13.2 Build Configuration

- Ensure `/admin/*` routes are included in build
- Verify middleware is properly deployed
- Test authentication in production

### 13.3 Monitoring

- Monitor admin endpoint performance
- Log failed login attempts
- Track API response times

---

## 14. Estimated Timeline

| Phase     | Description                 | Duration     |
| --------- | --------------------------- | ------------ |
| Phase 1   | Authentication & Setup      | 1 day        |
| Phase 2   | API Endpoints               | 1 day        |
| Phase 3   | Main Dashboard              | 1 day        |
| Phase 4   | Sessions List               | 1 day        |
| Phase 5   | Session Detail View         | 1 day        |
| Phase 6   | Polish & Testing            | 1 day        |
| Phase 7   | Documentation               | 0.5 days     |
| **Total** | **Complete Implementation** | **6.5 days** |

---

## 15. Success Criteria

The dashboard is complete when:

- ✅ Admin can securely login/logout
- ✅ Dashboard displays accurate real-time statistics
- ✅ All filtering options work correctly
- ✅ Session list loads quickly (even with 1000+ sessions)
- ✅ Individual sessions display full chat history
- ✅ Voice mode audio plays correctly
- ✅ Export functionality works for all formats
- ✅ Mobile responsive design works properly
- ✅ No performance issues with large datasets
- ✅ All error states are handled gracefully
- ✅ Documentation is complete

---

## 16. Key Features Summary

### Must Have (MVP)

- ✅ Secure authentication
- ✅ Statistics overview dashboard
- ✅ Session list with filtering
- ✅ Session detail with full chat
- ✅ Export functionality
- ✅ Responsive design

### Nice to Have

- 📊 Advanced visualizations
- 🔔 Real-time updates
- 📝 Saved filter presets
- 🎨 Custom themes
- 📱 Mobile app

### Future Considerations

- 🤖 AI-powered insights
- 📧 Email reports
- 👥 Multi-admin support
- 🔍 Advanced search with NLP
- 📊 Custom report builder

---

## Questions to Confirm Before Implementation

1. **Admin Access**: Will there be multiple admin users or just one?
2. **Data Retention**: Should there be ability to delete old sessions?
3. **Export Format**: Preferences for CSV vs JSON vs Excel?
4. **Real-time**: Do you need real-time updates or is periodic refresh okay?
5. **Analytics Depth**: How detailed should the analytics be?
6. **Mobile Priority**: How important is mobile access for admins?
7. **Audit Logs**: Do you need to track admin actions?
8. **Data Privacy**: Any specific data anonymization requirements?

---

**End of Plan**

This comprehensive plan provides a complete roadmap for implementing a professional, secure, and feature-rich admin dashboard for the educational AI research platform. The implementation is modular and can be adjusted based on specific requirements and priorities.
