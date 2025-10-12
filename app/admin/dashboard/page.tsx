'use client';

import { useEffect, useState } from 'react';
import { format } from 'date-fns';

interface DashboardStats {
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

function StatCard({ title, value, subtitle, icon }: { title: string; value: string | number; subtitle?: string; icon: string }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</h3>
        <span className="text-2xl">{icon}</span>
      </div>
      <p className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{value}</p>
      {subtitle && (
        <p className="text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>
      )}
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/admin/stats/overview');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      } else {
        setError('Failed to load statistics');
      }
    } catch (error) {
      setError('An error occurred');
      console.error(error);
    } finally {
      setLoading(false);
    }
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

  if (error || !stats) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
        <p className="text-red-600 dark:text-red-400">{error || 'Failed to load dashboard'}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Research platform analytics and statistics
        </p>
      </div>

      {/* Participant Stats */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Participants</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard
            title="Total Participants"
            value={stats.participants.total}
            subtitle="With participant IDs"
            icon="👥"
          />
          <StatCard
            title="Unique Participants"
            value={stats.participants.unique}
            subtitle="Distinct users"
            icon="👤"
          />
          <StatCard
            title="From Qualtrics"
            value={stats.participants.withQualtrics}
            subtitle="With return URLs"
            icon="🔗"
          />
        </div>
      </div>

      {/* Session Stats */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Sessions</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatCard
            title="Total Sessions"
            value={stats.sessions.total}
            icon="💬"
          />
          <StatCard
            title="Active"
            value={stats.sessions.active}
            subtitle="Currently running"
            icon="🟢"
          />
          <StatCard
            title="Completed"
            value={stats.sessions.completed}
            subtitle="Finished sessions"
            icon="✅"
          />
          <StatCard
            title="Avg Duration"
            value={formatDuration(stats.sessions.avgDuration)}
            subtitle="Per session"
            icon="⏱️"
          />
        </div>
      </div>

      {/* Message Stats */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Messages</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatCard
            title="Total Messages"
            value={stats.messages.total}
            icon="💭"
          />
          <StatCard
            title="Avg Per Session"
            value={stats.messages.avgPerSession.toFixed(1)}
            icon="📊"
          />
          <StatCard
            title="User Messages"
            value={stats.messages.userMessages}
            icon="👤"
          />
          <StatCard
            title="Bot Messages"
            value={stats.messages.botMessages}
            icon="🤖"
          />
        </div>
      </div>

      {/* Bot & Mode Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bot Distribution */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Bot Distribution</h2>
          <div className="space-y-3">
            {Object.entries(stats.bots.distribution)
              .sort(([, a], [, b]) => b - a)
              .map(([botId, count]) => {
                const percentage = (count / stats.sessions.total) * 100;
                return (
                  <div key={botId}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-700 dark:text-gray-300">{botId}</span>
                      <span className="font-medium text-gray-900 dark:text-white">{count} sessions</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Most used: <span className="font-medium text-gray-900 dark:text-white">{stats.bots.mostUsed}</span>
            </p>
          </div>
        </div>

        {/* Mode Distribution */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Mode Distribution</h2>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-700 dark:text-gray-300">Text Mode</span>
                <span className="font-medium text-gray-900 dark:text-white">{stats.modes.text} sessions</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                <div
                  className="bg-green-600 h-3 rounded-full transition-all"
                  style={{ width: `${(stats.modes.text / stats.sessions.total) * 100}%` }}
                />
              </div>
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-700 dark:text-gray-300">Voice Mode</span>
                <span className="font-medium text-gray-900 dark:text-white">{stats.modes.voice} sessions</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                <div
                  className="bg-purple-600 h-3 rounded-full transition-all"
                  style={{ width: `${(stats.modes.voice / stats.sessions.total) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Time Range */}
      {stats.timeRange.firstSession && stats.timeRange.lastSession && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Data Range</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">First Session</p>
              <p className="text-lg font-medium text-gray-900 dark:text-white">
                {format(new Date(stats.timeRange.firstSession), 'PPpp')}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Latest Session</p>
              <p className="text-lg font-medium text-gray-900 dark:text-white">
                {format(new Date(stats.timeRange.lastSession), 'PPpp')}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

