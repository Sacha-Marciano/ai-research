'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { RealtimeClient } from '@/lib/realtime-client';

function VoiceChatContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = searchParams.get('sessionId');
  
  const [isConnected, setIsConnected] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [sessionInfo, setSessionInfo] = useState<any>(null);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [returnUrl, setReturnUrl] = useState<string | null>(null);
  const [status, setStatus] = useState('Not connected');
  const [error, setError] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);
  const realtimeClientRef = useRef<RealtimeClient | null>(null);

  useEffect(() => {
    if (!sessionId) {
      router.push('/');
      return;
    }
    
    // Fetch session info from API
    const fetchSessionInfo = async () => {
      try {
        const response = await fetch(`/api/chat/session?sessionId=${sessionId}`);
        if (response.ok) {
          const data = await response.json();
          setSessionInfo({
            botId: data.botId,
            botName: data.botName,
            expiresAt: data.expiresAt,
          });
          setReturnUrl(data.returnUrl);
        } else {
          setError('Failed to load session information');
        }
      } catch (error) {
        console.error('Failed to fetch session info:', error);
        setError('Failed to load session information');
      }
    };
    
    fetchSessionInfo();
  }, [sessionId, router]);

  useEffect(() => {
    if (sessionInfo?.expiresAt) {
      const timer = setInterval(() => {
        const remaining = Math.max(0, Math.floor((new Date(sessionInfo.expiresAt).getTime() - Date.now()) / 1000));
        setTimeRemaining(remaining);
        
        if (remaining === 0) {
          clearInterval(timer);
          
          // Disconnect and redirect
          if (realtimeClientRef.current) {
            realtimeClientRef.current.disconnect();
          }
          
          if (returnUrl) {
            setTimeout(() => {
              window.location.href = returnUrl;
            }, 2000);
          }
        }
      }, 1000);
      
      return () => clearInterval(timer);
    }
  }, [sessionInfo, returnUrl]);


  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (realtimeClientRef.current) {
        realtimeClientRef.current.disconnect();
      }
    };
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleConnect = async () => {
    if (isConnected) {
      // Disconnect
      if (realtimeClientRef.current) {
        realtimeClientRef.current.disconnect();
        realtimeClientRef.current = null;
      }
      setIsConnected(false);
      setIsListening(false);
      setStatus('Disconnected');
      return;
    }

    if (!sessionInfo) {
      setError('Session information not loaded');
      return;
    }

    setStatus('Connecting...');
    setError(null);
    
    try {
      const client = new RealtimeClient({
        sessionId: sessionId!,
        botId: sessionInfo.botId,
        onConnected: () => {
          setIsConnected(true);
          setStatus('Connected');
          setError(null);
        },
        onDisconnected: () => {
          setIsConnected(false);
          setIsListening(false);
          setStatus('Disconnected');
        },
        onError: (errorMsg) => {
          setError(errorMsg);
          setStatus('Error');
        },
        onTranscript: (role, text) => {
          // Transcripts are saved to MongoDB but not displayed
          // This callback is kept for future use if needed
        },
        onAudioLevel: (level) => {
          setAudioLevel(level);
        },
      });

      const connected = await client.connect();
      
      if (connected) {
        realtimeClientRef.current = client;
      } else {
        setError('Failed to connect to voice service');
        setStatus('Connection failed');
      }
    } catch (err) {
      console.error('Connection error:', err);
      setError('Failed to connect. Please check microphone permissions.');
      setStatus('Connection failed');
    }
  };

  const handleToggleListening = () => {
    if (!realtimeClientRef.current || !isConnected) return;
    
    if (isListening) {
      // Stop listening
      realtimeClientRef.current.stopListening();
      setIsListening(false);
      setStatus('Connected');
      setAudioLevel(0);
    } else {
      // Start listening
      try {
        realtimeClientRef.current.startListening();
        setIsListening(true);
        setStatus('Listening...');
      } catch (err) {
        console.error('Failed to start listening:', err);
        setError('Failed to start recording. Please check microphone permissions.');
      }
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 px-6 py-4">
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-semibold text-gray-800 dark:text-white">
            {sessionInfo?.botName || 'Voice Chat'}
          </h1>
          {timeRemaining !== null && (
            <div className={`text-lg font-mono ${timeRemaining < 60 ? 'text-red-600' : 'text-gray-600 dark:text-gray-300'}`}>
              Time: {formatTime(timeRemaining)}
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-8 overflow-y-auto">
        {/* Error Message */}
        {error && (
          <div className="w-full max-w-2xl mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* Microphone Button */}
        <div className="mb-8">
          <button
            onClick={handleToggleListening}
            disabled={!isConnected || timeRemaining === 0}
            className={`w-32 h-32 rounded-full flex items-center justify-center transition-all transform ${
              isListening
                ? 'bg-red-600 hover:bg-red-700 scale-110 animate-pulse'
                : 'bg-blue-600 hover:bg-blue-700'
            } disabled:bg-gray-400 disabled:scale-100 text-white shadow-lg`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-16 h-16"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z"
              />
            </svg>
          </button>
        </div>

        {/* Audio Visualization */}
        {isListening && (
          <div className="flex space-x-2 mb-8">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="w-2 bg-blue-600 rounded transition-all"
                style={{
                  height: `${Math.max(20, audioLevel * 100 + Math.random() * 20)}px`,
                }}
              ></div>
            ))}
          </div>
        )}

        {/* Status */}
        <div className="text-center mb-4">
          <p className={`text-lg font-semibold ${
            isConnected ? 'text-green-600' : error ? 'text-red-600' : 'text-gray-600 dark:text-gray-400'
          }`}>
            Status: {status}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            {!isConnected
              ? 'Click "Connect" to start voice conversation'
              : !isListening
              ? 'Click the microphone to start speaking'
              : 'Speak now... Click again to stop'}
          </p>
        </div>

        {/* Connect/Disconnect Button */}
        <button
          onClick={handleConnect}
          disabled={timeRemaining === 0}
          className={`${
            isConnected
              ? 'bg-red-600 hover:bg-red-700'
              : 'bg-gray-600 hover:bg-gray-700'
          } disabled:bg-gray-400 text-white font-semibold px-6 py-2 rounded-lg transition-colors mb-8`}
        >
          {isConnected ? 'Disconnect' : 'Connect'}
        </button>

        {/* Transcripts are saved to MongoDB but not displayed to maintain focus on voice interaction */}
      </div>

      {/* Footer Info */}
      <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-6 py-4">
        <p className="text-sm text-center text-gray-600 dark:text-gray-400">
          {timeRemaining === 0
            ? returnUrl
              ? 'Session ended. Redirecting to survey...'
              : 'Session ended'
            : 'Voice conversations are recorded and transcribed for research purposes.'}
        </p>
      </div>
    </div>
  );
}

export default function VoiceChatPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <VoiceChatContent />
    </Suspense>
  );
}
