'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { format } from 'date-fns';

interface Session {
  sessionId: string;
  participantId?: string;
  botId: string;
  botName: string;
  mode: 'text' | 'voice';
  study: string;
  personality: string;
  condition?: string;
  createdAt: string;
  expiresAt: string;
  completedAt?: string;
  sessionDuration: number;
  messageCount: number;
  isActive: boolean;
  returnUrl?: string;
}

interface Message {
  _id: string;
  sessionId: string;
  role: 'USER' | 'BOT';
  content: string;
  timestamp: string;
  audioUrl?: string;
  audioDuration?: number;
  metadata: {
    source: 'text' | 'realtime-api';
    responseTime?: number;
  };
}

export default function SessionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;
  
  const [session, setSession] = useState<Session | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (sessionId) {
      fetchSessionData();
    }
  }, [sessionId]);

  const fetchSessionData = async () => {
    setLoading(true);
    try {
      // Fetch session info
      const sessionRes = await fetch(`/api/admin/sessions/${sessionId}`);
      if (!sessionRes.ok) {
        setError('Session not found');
        return;
      }
      const sessionData = await sessionRes.json();
      setSession(sessionData.session);

      // Fetch messages
      const messagesRes = await fetch(`/api/admin/messages?sessionId=${sessionId}`);
      if (messagesRes.ok) {
        const messagesData = await messagesRes.json();
        setMessages(messagesData.messages);
      }
    } catch (error) {
      setError('An error occurred');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="space-y-6">
        <button
          onClick={() => router.back()}
          className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
        >
          ← Back to Sessions
        </button>
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
          <p className="text-red-600 dark:text-red-400">{error || 'Session not found'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
        >
          ← Back to Sessions
        </button>
      </div>

      {/* Session Info Card */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
          Session Details
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Session ID</p>
            <div className="flex items-center space-x-2">
              <p className="text-sm font-mono text-gray-900 dark:text-white break-all">
                {session.sessionId}
              </p>
              <button
                onClick={() => copyToClipboard(session.sessionId)}
                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                title="Copy to clipboard"
              >
                {copied ? '✓' : '📋'}
              </button>
            </div>
          </div>

          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Participant ID</p>
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              {session.participantId || 'Anonymous'}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Bot</p>
            <div className="flex items-center space-x-2">
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {session.botName}
              </p>
              <span className={`px-2 py-1 text-xs font-medium rounded ${
                session.mode === 'text'
                  ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                  : 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400'
              }`}>
                {session.mode.toUpperCase()}
              </span>
            </div>
          </div>

          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Study Type</p>
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              {session.study.replace(/_/g, ' ')}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Personality</p>
            <p className="text-sm font-medium text-gray-900 dark:text-white capitalize">
              {session.personality}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Status</p>
            <span className={`inline-block px-2 py-1 text-xs font-medium rounded ${
              session.isActive
                ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
            }`}>
              {session.isActive ? 'Active' : 'Completed'}
            </span>
          </div>

          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Created At</p>
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              {format(new Date(session.createdAt), 'PPpp')}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Duration</p>
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              {formatDuration(session.sessionDuration)}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Message Count</p>
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              {session.messageCount} messages
            </p>
          </div>

          {session.condition && (
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Condition</p>
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {session.condition}
              </p>
            </div>
          )}

          {session.returnUrl && (
            <div className="md:col-span-2 lg:col-span-3">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Return URL (Qualtrics)</p>
              <p className="text-sm font-medium text-gray-900 dark:text-white break-all">
                {session.returnUrl}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Chat History */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Chat History
          </h2>
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {messages.length} messages
          </span>
        </div>

        {messages.length === 0 ? (
          <div className="text-center text-gray-500 dark:text-gray-400 py-8">
            No messages in this session
          </div>
        ) : (
          <div className="space-y-4 max-h-[600px] overflow-y-auto">
            {messages.map((message, index) => (
              <div
                key={message._id}
                className={`flex ${message.role === 'USER' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg p-4 ${
                    message.role === 'USER'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                  }`}
                >
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-xs font-semibold opacity-75">
                      {message.role === 'USER' ? '👤 User' : '🤖 Bot'}
                    </span>
                    <span className="text-xs opacity-75">
                      {format(new Date(message.timestamp), 'HH:mm:ss')}
                    </span>
                    {message.metadata.source === 'realtime-api' && (
                      <span className="text-xs opacity-75 bg-purple-500 px-2 py-0.5 rounded">
                        VOICE
                      </span>
                    )}
                  </div>
                  
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  
                  {message.audioUrl && (
                    <div className="mt-3 pt-3 border-t border-white/20">
                      <audio controls className="w-full" style={{ maxHeight: '40px' }}>
                        <source src={message.audioUrl} type="audio/mpeg" />
                      </audio>
                      {message.audioDuration && (
                        <p className="text-xs mt-1 opacity-75">
                          Duration: {message.audioDuration.toFixed(1)}s
                        </p>
                      )}
                    </div>
                  )}
                  
                  {message.metadata.responseTime && (
                    <p className="text-xs mt-2 opacity-75">
                      Response time: {message.metadata.responseTime}ms
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Message Statistics */}
      {messages.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
              User Messages
            </h3>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {messages.filter(m => m.role === 'USER').length}
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
              Bot Messages
            </h3>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {messages.filter(m => m.role === 'BOT').length}
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
              Avg Response Time
            </h3>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {(() => {
                const responseTimes = messages
                  .filter(m => m.role === 'BOT' && m.metadata.responseTime)
                  .map(m => m.metadata.responseTime!);
                const avg = responseTimes.length > 0
                  ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length
                  : 0;
                return `${Math.round(avg)}ms`;
              })()}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

