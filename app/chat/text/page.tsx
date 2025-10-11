'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

function TextChatContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = searchParams.get('sessionId');
  
  const [messages, setMessages] = useState<Array<{
    role: 'USER' | 'BOT';
    content: string;
    timestamp: Date;
  }>>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionInfo, setSessionInfo] = useState<any>(null);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [returnUrl, setReturnUrl] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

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
            botName: data.botName,
            expiresAt: data.expiresAt,
          });
          setReturnUrl(data.returnUrl);
        } else {
          // Use mock data if API fails
          setSessionInfo({
            botName: 'Educational Teacher (Text)',
            expiresAt: new Date(Date.now() + 15 * 60 * 1000),
          });
        }
      } catch (error) {
        console.error('Failed to fetch session info:', error);
        setSessionInfo({
          botName: 'Educational Teacher (Text)',
          expiresAt: new Date(Date.now() + 15 * 60 * 1000),
        });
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
          
          // Redirect to Qualtrics after session ends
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

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setLoading(true);

    // Add user message immediately
    setMessages((prev) => [
      ...prev,
      { role: 'USER', content: userMessage, timestamp: new Date() },
    ]);

    try {
      const response = await fetch('/api/chat/text', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId,
          message: userMessage,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      const data = await response.json();
      
      // Add bot response
      setMessages((prev) => [
        ...prev,
        { role: 'BOT', content: data.response, timestamp: new Date(data.timestamp) },
      ]);
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages((prev) => [
        ...prev,
        { role: 'BOT', content: 'Sorry, I encountered an error. Please try again.', timestamp: new Date() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!sessionId) {
    return null;
  }

  return (
    <div className="flex flex-col h-screen bg-gray-100 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 px-6 py-4">
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-semibold text-gray-800 dark:text-white">
            {sessionInfo?.botName || 'Chat'}
          </h1>
          {timeRemaining !== null && (
            <div className={`text-lg font-mono ${timeRemaining < 60 ? 'text-red-600' : 'text-gray-600 dark:text-gray-300'}`}>
              Time: {formatTime(timeRemaining)}
            </div>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-500 dark:text-gray-400 mt-8">
            <p>Start a conversation by typing a message below.</p>
          </div>
        )}
        
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.role === 'USER' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[70%] rounded-lg px-4 py-2 ${
                message.role === 'USER'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-white shadow'
              }`}
            >
              <p className="whitespace-pre-wrap">{message.content}</p>
            </div>
          </div>
        ))}
        
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white dark:bg-gray-800 rounded-lg px-4 py-2 shadow">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-6 py-4">
        <div className="flex space-x-4">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            disabled={timeRemaining === 0}
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-900"
            rows={2}
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim() || timeRemaining === 0}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold px-6 py-2 rounded-lg transition-colors"
          >
            Send
          </button>
        </div>
        {timeRemaining === 0 && (
          <p className="mt-2 text-sm text-red-600 dark:text-red-400">
            {returnUrl ? 'Session has ended. Redirecting to survey...' : 'Session has ended'}
          </p>
        )}
      </div>
    </div>
  );
}

export default function TextChatPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <TextChatContent />
    </Suspense>
  );
}

