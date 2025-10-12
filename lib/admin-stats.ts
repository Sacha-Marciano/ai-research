import { connectToDatabase } from './mongodb';
import ChatSession from '@/models/ChatSession';
import Message from '@/models/Message';

export interface DashboardStats {
  participants: {
    total: number;
    unique: number;
    withQualtrics: number;
  };
  sessions: {
    total: number;
    active: number;
    completed: number;
    avgDuration: number;
  };
  messages: {
    total: number;
    avgPerSession: number;
    userMessages: number;
    botMessages: number;
  };
  bots: {
    mostUsed: string;
    distribution: Record<string, number>;
  };
  modes: {
    text: number;
    voice: number;
  };
  timeRange: {
    firstSession: string | null;
    lastSession: string | null;
  };
}

export async function getDashboardStats(): Promise<DashboardStats> {
  await connectToDatabase();
  
  // Get all sessions
  const allSessions = await ChatSession.find({});
  const totalSessions = allSessions.length;
  
  // Participant stats
  const participantIds = allSessions
    .filter(s => s.participantId)
    .map(s => s.participantId);
  const uniqueParticipants = new Set(participantIds).size;
  const withQualtrics = allSessions.filter(s => s.returnUrl).length;
  
  // Session stats
  const activeSessions = allSessions.filter(s => s.isActive).length;
  const completedSessions = allSessions.filter(s => !s.isActive).length;
  const avgDuration = totalSessions > 0
    ? allSessions.reduce((sum, s) => sum + (s.sessionDuration || 0), 0) / totalSessions
    : 0;
  
  // Message stats
  const allMessages = await Message.find({});
  const totalMessages = allMessages.length;
  const avgPerSession = totalSessions > 0 ? totalMessages / totalSessions : 0;
  const userMessages = allMessages.filter(m => m.role === 'USER').length;
  const botMessages = allMessages.filter(m => m.role === 'BOT').length;
  
  // Bot distribution
  const botDistribution: Record<string, number> = {};
  allSessions.forEach(session => {
    botDistribution[session.botId] = (botDistribution[session.botId] || 0) + 1;
  });
  
  const mostUsed = Object.entries(botDistribution)
    .sort(([, a], [, b]) => b - a)[0]?.[0] || 'none';
  
  // Mode distribution
  const textSessions = allSessions.filter(s => s.mode === 'text').length;
  const voiceSessions = allSessions.filter(s => s.mode === 'voice').length;
  
  // Time range
  const sortedSessions = allSessions.sort((a, b) => 
    new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );
  const firstSession = sortedSessions[0]?.createdAt?.toISOString() || null;
  const lastSession = sortedSessions[sortedSessions.length - 1]?.createdAt?.toISOString() || null;
  
  return {
    participants: {
      total: participantIds.length,
      unique: uniqueParticipants,
      withQualtrics,
    },
    sessions: {
      total: totalSessions,
      active: activeSessions,
      completed: completedSessions,
      avgDuration: Math.round(avgDuration),
    },
    messages: {
      total: totalMessages,
      avgPerSession: Math.round(avgPerSession * 10) / 10,
      userMessages,
      botMessages,
    },
    bots: {
      mostUsed,
      distribution: botDistribution,
    },
    modes: {
      text: textSessions,
      voice: voiceSessions,
    },
    timeRange: {
      firstSession,
      lastSession,
    },
  };
}

export interface SessionFilters {
  startDate?: string;
  endDate?: string;
  botId?: string;
  mode?: 'text' | 'voice';
  participantId?: string;
  status?: 'active' | 'completed';
  search?: string;
}

export async function getFilteredSessions(
  filters: SessionFilters,
  page: number = 1,
  limit: number = 20,
  sortBy: string = 'createdAt',
  sortOrder: 'asc' | 'desc' = 'desc'
) {
  await connectToDatabase();
  
  const query: any = {};
  
  // Date filters
  if (filters.startDate || filters.endDate) {
    query.createdAt = {};
    if (filters.startDate) {
      query.createdAt.$gte = new Date(filters.startDate);
    }
    if (filters.endDate) {
      query.createdAt.$lte = new Date(filters.endDate);
    }
  }
  
  // Bot filter
  if (filters.botId) {
    query.botId = filters.botId;
  }
  
  // Mode filter
  if (filters.mode) {
    query.mode = filters.mode;
  }
  
  // Participant filter
  if (filters.participantId) {
    query.participantId = { $regex: filters.participantId, $options: 'i' };
  }
  
  // Status filter
  if (filters.status === 'active') {
    query.isActive = true;
  } else if (filters.status === 'completed') {
    query.isActive = false;
  }
  
  // Search filter (searches across multiple fields)
  if (filters.search) {
    query.$or = [
      { participantId: { $regex: filters.search, $options: 'i' } },
      { sessionId: { $regex: filters.search, $options: 'i' } },
      { botName: { $regex: filters.search, $options: 'i' } },
    ];
  }
  
  // Get total count for pagination
  const totalSessions = await ChatSession.countDocuments(query);
  const totalPages = Math.ceil(totalSessions / limit);
  
  // Get paginated results
  const skip = (page - 1) * limit;
  const sortOptions: any = {};
  sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;
  
  const sessions = await ChatSession.find(query)
    .sort(sortOptions)
    .skip(skip)
    .limit(limit)
    .lean();
  
  return {
    sessions,
    pagination: {
      currentPage: page,
      totalPages,
      totalSessions,
      limit,
    },
  };
}

