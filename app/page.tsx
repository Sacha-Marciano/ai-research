'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getAllBots } from '@/lib/bot-config';

export default function HomePage() {
  const router = useRouter();
  const [participantId, setParticipantId] = useState('');
  const [selectedBot, setSelectedBot] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const bots = getAllBots();

  const handleStartSession = async () => {
    if (!selectedBot) {
      setError('Please select a bot');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/chat/session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          condition: selectedBot,
          participantId: participantId || undefined,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create session');
      }

      const data = await response.json();
      
      // Redirect to appropriate chat interface
      if (data.mode === 'text') {
        router.push(`/chat/text?sessionId=${data.sessionId}`);
      } else {
        router.push(`/chat/voice?sessionId=${data.sessionId}`);
      }
    } catch (err) {
      setError('Failed to start session. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-4xl font-bold text-center mb-4 text-gray-800 dark:text-white">
            Educational AI Research Platform
          </h1>
          <p className="text-center text-gray-600 dark:text-gray-300 mb-12">
            Welcome to our research study on educational AI interactions
          </p>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Participant ID (Optional)
              </label>
              <input
                type="text"
                value={participantId}
                onChange={(e) => setParticipantId(e.target.value)}
                placeholder="Enter your participant ID"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Select Bot Personality
              </label>
              <select
                value={selectedBot}
                onChange={(e) => setSelectedBot(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              >
                <option value="">Choose a bot...</option>
                {bots.map((bot) => (
                  <option key={bot.id} value={bot.id}>
                    {bot.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedBot && (
              <div className="mb-6 p-4 bg-blue-50 dark:bg-gray-700 rounded-lg">
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  {bots.find((b) => b.id === selectedBot)?.description}
                </p>
              </div>
            )}

            {error && (
              <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
              </div>
            )}

            <button
              onClick={handleStartSession}
              disabled={loading || !selectedBot}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              {loading ? 'Starting Session...' : 'Start Session'}
            </button>

            <p className="mt-6 text-xs text-center text-gray-500 dark:text-gray-400">
              Sessions last 15 minutes. All interactions are recorded for research purposes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

