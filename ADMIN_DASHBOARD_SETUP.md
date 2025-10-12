# Admin Dashboard Setup Guide

## Quick Start

The admin dashboard is now fully implemented and ready to use!

## 1. Environment Variables

Add these variables to your `.env` file:

```env
# Admin Dashboard Credentials
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your_secure_password_here
SESSION_SECRET=complex_password_at_least_32_characters_long_for_security
```

### Security Notes:

- Change `ADMIN_PASSWORD` to a strong, unique password
- The `SESSION_SECRET` must be at least 32 characters long
- Keep these credentials secure and never commit them to version control

## 2. Access the Dashboard

### Login

1. Start your development server: `npm run dev`
2. Navigate to: `http://localhost:3000/admin/login`
3. Enter your credentials (from `.env`)
4. You'll be redirected to the dashboard

### Production

For production, use your deployed URL: `https://your-domain.com/admin/login`

## 3. Dashboard Features

### 📊 Dashboard (`/admin/dashboard`)

- **Participant Statistics**: Total, unique, and Qualtrics participants
- **Session Metrics**: Total, active, completed sessions and average duration
- **Message Analytics**: Total messages, averages, user vs bot distribution
- **Bot Usage**: Distribution of all 8 bots with visual bars
- **Mode Distribution**: Text vs Voice usage
- **Data Range**: First and last session timestamps

### 💬 Sessions List (`/admin/sessions`)

- **View All Sessions**: Paginated list (20 per page)
- **Advanced Filtering**:
  - Search by participant ID or session ID
  - Filter by bot (all 8 bots)
  - Filter by mode (Text/Voice)
  - Filter by status (Active/Completed)
  - Date range filter (start and end date)
- **Sorting**: By date, duration, or message count
- **Quick Actions**: Click "View Details" to see full chat

### 💭 Session Detail (`/admin/sessions/[sessionId]`)

- **Complete Session Info**:
  - Session ID, participant ID, bot details
  - Study type, personality, condition
  - Timestamps, duration, message count
  - Status and Qualtrics return URL
- **Full Chat History**:
  - All messages with timestamps
  - User messages (right, blue) vs Bot messages (left, gray)
  - Voice mode: Audio player for each message
  - Response times for bot messages
  - Source indicator (text/voice)
- **Message Statistics**:
  - User vs bot message count
  - Average response time

## 4. Security Features

### Authentication

- ✅ Secure login with username/password
- ✅ Encrypted session cookies (httpOnly, secure)
- ✅ 1-hour session timeout
- ✅ Auto-logout on expiry
- ✅ Protected routes via middleware

### Route Protection

All `/admin/*` routes (except `/admin/login`) are protected:

- Unauthenticated users are redirected to login
- Session validation on every request
- Expired sessions auto-logout

## 5. Usage Examples

### View Recent Sessions

1. Go to `/admin/sessions`
2. Leave filters empty for all sessions
3. Sessions are sorted by newest first

### Find Specific Participant

1. Go to `/admin/sessions`
2. Enter participant ID in search box
3. Click "Apply Filters"

### Filter by Bot Type

1. Go to `/admin/sessions`
2. Select bot from "Bot" dropdown
3. Click "Apply Filters"

### View Chat History

1. Go to `/admin/sessions`
2. Find the session you want
3. Click "View Details"
4. Scroll through full chat history

### Check Voice Recordings

1. View a voice mode session detail
2. Look for audio player controls
3. Click play to listen to recordings

## 6. API Endpoints

All admin API endpoints require authentication:

### Authentication

- `POST /api/admin/auth/login` - Login
- `POST /api/admin/auth/logout` - Logout
- `GET /api/admin/auth/verify` - Check auth status

### Statistics

- `GET /api/admin/stats/overview` - Dashboard statistics

### Sessions

- `GET /api/admin/sessions` - List with filters & pagination
- `GET /api/admin/sessions/[sessionId]` - Single session details

### Messages

- `GET /api/admin/messages?sessionId=xxx` - Messages for session

## 7. Troubleshooting

### Cannot Login

- **Check credentials**: Verify `ADMIN_USERNAME` and `ADMIN_PASSWORD` in `.env`
- **Restart server**: After changing `.env`, restart with `npm run dev`
- **Clear cookies**: Clear browser cookies and try again

### Session Expires Quickly

- Default timeout is 1 hour
- To change: Modify `maxAge` in `lib/admin-auth.ts` (line ~13)

### Middleware Not Working

- Ensure `middleware.ts` is at project root (not in subdirectory)
- Check Next.js version is 15.0+ (supports App Router middleware)

### No Data Showing

- **Check MongoDB**: Ensure database has sessions and messages
- **Create test data**: Use the main app to create sessions
- **Check console**: Look for API errors in browser console

### Styling Issues

- **Clear cache**: Hard refresh with Ctrl+Shift+R (or Cmd+Shift+R)
- **Check Tailwind**: Ensure `npm run dev` is building CSS

## 8. Deployment Checklist

Before deploying to production:

- [ ] Change `ADMIN_PASSWORD` to strong password
- [ ] Set `SESSION_SECRET` to random 32+ character string
- [ ] Set `NODE_ENV=production`
- [ ] Enable HTTPS (secure cookies require it)
- [ ] Test login in production
- [ ] Verify middleware protects routes
- [ ] Test all dashboard features
- [ ] Check mobile responsiveness

## 9. Mobile Access

The dashboard is fully responsive:

- **Desktop**: Full sidebar + content
- **Tablet**: Collapsible sidebar
- **Mobile**: Hamburger menu, optimized tables

Access from any device with a browser!

## 10. Performance Notes

### Optimizations Included

- ✅ Pagination (20 sessions per page)
- ✅ Efficient MongoDB queries with filters
- ✅ Debounced search inputs
- ✅ Lazy loading of messages
- ✅ Optimized rendering with React

### Recommended Indexes

For better performance with large datasets, add these MongoDB indexes:

```javascript
// In MongoDB shell or Compass
db.chatsessions.createIndex({ createdAt: -1 });
db.chatsessions.createIndex({ participantId: 1 });
db.chatsessions.createIndex({ botId: 1 });
db.messages.createIndex({ sessionId: 1, timestamp: 1 });
```

## 11. Features NOT Included (As per requirements)

The following were intentionally excluded for core MVP:

- ❌ Export functionality (CSV/JSON downloads)
- ❌ Delete session capability
- ❌ Real-time updates (uses refresh)
- ❌ Advanced charts (heatmaps, line charts)
- ❌ Multi-admin support
- ❌ Audit logs
- ❌ Email reports

These can be added later if needed!

## 12. Support

### Need Help?

1. Check this guide first
2. Review `ADMIN_DASHBOARD_PLAN.md` for technical details
3. Check browser console for errors
4. Verify environment variables are set

### Common Questions

**Q: Can I have multiple admin users?**  
A: Currently supports one admin account. For multiple admins, modify the auth system to use a database table.

**Q: How do I change session timeout?**  
A: Edit `maxAge` in `lib/admin-auth.ts` and `middleware.ts` (default: 3600 seconds = 1 hour)

**Q: Can I customize the dashboard colors?**  
A: Yes! Edit the Tailwind classes in the page components. The theme uses: blue (primary), green (text mode), purple (voice mode).

**Q: Where is the data stored?**  
A: All research data is in MongoDB. Admin sessions are in encrypted cookies (not in database).

**Q: Is it secure for production?**  
A: Yes, with proper setup:

- Use strong passwords
- Enable HTTPS
- Keep dependencies updated
- Regular security audits

---

## 🎉 You're All Set!

The admin dashboard is ready to help you monitor and analyze your research data. Access it at `/admin/login` and start exploring your sessions!

**Default credentials location**: `.env` file  
**Access URL**: `http://localhost:3000/admin/login`  
**Documentation**: See `ADMIN_DASHBOARD_PLAN.md` for complete technical details

Happy researching! 🔬📊
