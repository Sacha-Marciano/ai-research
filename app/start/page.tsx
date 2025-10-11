'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

function StartSessionContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState('Initializing session...');
  const [error, setError] = useState('');

  useEffect(() => {
    const initializeSession = async () => {
      // Get parameters from URL
      const participantId = searchParams.get('participantId');
      const condition = searchParams.get('condition'); // Bot ID
      const returnUrl = searchParams.get('returnUrl');

      if (!condition) {
        setError('Missing bot condition in URL. Please check your Qualtrics link.');
        return;
      }

      try {
        setStatus('Creating your session...');
        
        const response = await fetch('/api/chat/session', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            condition,
            participantId,
            returnUrl,
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to create session');
        }

        const data = await response.json();
        
        setStatus('Redirecting to chat...');
        
        // Redirect to appropriate chat interface
        if (data.mode === 'text') {
          router.push(`/chat/text?sessionId=${data.sessionId}`);
        } else {
          router.push(`/chat/voice?sessionId=${data.sessionId}`);
        }
      } catch (err: any) {
        console.error('Session initialization error:', err);
        setError(err.message || 'Failed to initialize session');
      }
    };

    initializeSession();
  }, [searchParams, router]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
      <div className="max-w-md w-full mx-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 text-center">
          {error ? (
            <>
              <div className="text-red-600 dark:text-red-400 text-5xl mb-4">⚠️</div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
                Error
              </h2>
              <p className="text-gray-600 dark:text-gray-300 mb-6">{error}</p>
              <a
                href="/"
                className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
              >
                Go to Home
              </a>
            </>
          ) : (
            <>
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
                {status}
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Please wait while we prepare your learning session...
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function StartPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
      </div>
    }>
      <StartSessionContent />
    </Suspense>
  );
}

