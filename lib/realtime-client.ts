// OpenAI Realtime API WebSocket client

import { AudioRecorder, AudioPlayer, base64ToArrayBuffer, arrayBufferToBase64 } from './audio-utils';

export interface RealtimeClientConfig {
  sessionId: string;
  botId: string;
  onConnected?: () => void;
  onDisconnected?: () => void;
  onError?: (error: string) => void;
  onTranscript?: (role: 'user' | 'assistant', text: string) => void;
  onAudioLevel?: (level: number) => void;
}

export class RealtimeClient {
  private ws: WebSocket | null = null;
  private audioRecorder: AudioRecorder | null = null;
  private audioPlayer: AudioPlayer | null = null;
  private config: RealtimeClientConfig;
  private isConnected = false;
  private conversationItems: Array<{
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: string;
  }> = [];
  private currentAssistantTranscript = '';

  constructor(config: RealtimeClientConfig) {
    this.config = config;
  }

  async connect() {
    try {
      // Get ephemeral token from our API
      const response = await fetch('/api/realtime/session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId: this.config.sessionId,
          botId: this.config.botId,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get Realtime API token');
      }

      const data = await response.json();
      const ephemeralKey = data.client_secret.value;

      // Connect to OpenAI Realtime API (Beta version)
      const model = 'gpt-4o-mini-realtime-preview-2024-12-17';
      this.ws = new WebSocket(
        `wss://api.openai.com/v1/realtime?model=${model}`,
        ['realtime', `openai-insecure-api-key.${ephemeralKey}`, `openai-beta.realtime-v1`]
      );

      this.ws.onopen = () => {
        console.log('WebSocket connected');
        this.isConnected = true;
        this.config.onConnected?.();
      };

      this.ws.onmessage = (event) => {
        this.handleWebSocketMessage(event);
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.config.onError?.('Connection error');
      };

      this.ws.onclose = () => {
        console.log('WebSocket disconnected');
        this.isConnected = false;
        this.config.onDisconnected?.();
      };

      // Initialize audio
      this.audioRecorder = new AudioRecorder();
      this.audioPlayer = new AudioPlayer();
      
      await this.audioRecorder.initialize();
      await this.audioPlayer.initialize();

      return true;
    } catch (error) {
      console.error('Failed to connect:', error);
      this.config.onError?.('Failed to connect to voice service');
      return false;
    }
  }

  private handleWebSocketMessage(event: MessageEvent) {
    try {
      const message = JSON.parse(event.data);
      
      switch (message.type) {
        case 'session.created':
          console.log('Session created:', message);
          break;

        case 'conversation.item.added':
        case 'conversation.item.created':
          if (message.item?.type === 'message') {
            // Store conversation item
            this.conversationItems.push({
              id: message.item.id,
              role: message.item.role,
              content: '',
              timestamp: new Date().toISOString(),
            });
          }
          break;

        case 'response.output_audio.delta':
        case 'response.audio.delta':
          // Play audio chunk (support both GA and beta event names)
          if (message.delta && this.audioPlayer) {
            const audioData = base64ToArrayBuffer(message.delta);
            const pcm16 = new Int16Array(audioData);
            this.audioPlayer.playAudio(pcm16);
          }
          break;

        case 'response.output_audio_transcript.delta':
        case 'response.audio_transcript.delta':
          // Accumulate bot transcript (support both GA and beta event names)
          if (message.delta) {
            this.currentAssistantTranscript += message.delta;
            this.config.onTranscript?.('assistant', message.delta);
          }
          break;
        
        case 'response.output_audio_transcript.done':
        case 'response.audio_transcript.done':
          // Bot transcript completed - save to conversation items
          if (this.currentAssistantTranscript) {
            this.conversationItems.push({
              id: `assistant_${Date.now()}`,
              role: 'assistant',
              content: this.currentAssistantTranscript,
              timestamp: new Date().toISOString(),
            });
            this.currentAssistantTranscript = '';
          }
          break;

        case 'conversation.item.input_audio_transcription.completed':
          // User speech transcribed
          if (message.transcript) {
            this.config.onTranscript?.('user', message.transcript);
            
            // Update conversation item
            const item = this.conversationItems.find(i => i.id === message.item_id);
            if (item) {
              item.content = message.transcript;
            }
          }
          break;

        case 'response.done':
          // Response completed, save conversation
          this.saveConversation();
          break;

        case 'error':
          console.error('Realtime API error:', message);
          this.config.onError?.(message.error?.message || 'Unknown error');
          break;

        default:
          // Log other message types for debugging
          console.log('Realtime API message:', message.type);
      }
    } catch (error) {
      console.error('Error handling WebSocket message:', error);
    }
  }

  startListening() {
    if (!this.audioRecorder || !this.isConnected) {
      throw new Error('Not connected or audio not initialized');
    }

    this.audioRecorder.startRecording((pcm16Data) => {
      // Send audio to OpenAI
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        // Convert Int16Array to proper ArrayBuffer
        const arrayBuffer = pcm16Data.buffer.slice(0);
        const base64Audio = arrayBufferToBase64(arrayBuffer);
        
        this.ws.send(JSON.stringify({
          type: 'input_audio_buffer.append',
          audio: base64Audio,
        }));

        // Calculate audio level for visualization
        const level = this.calculateAudioLevel(pcm16Data);
        this.config.onAudioLevel?.(level);
      }
    });
  }

  stopListening() {
    if (this.audioRecorder) {
      this.audioRecorder.stopRecording();
    }

    // Commit the audio buffer
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'input_audio_buffer.commit',
      }));

      // Request response
      this.ws.send(JSON.stringify({
        type: 'response.create',
      }));
    }
  }

  private calculateAudioLevel(pcm16Data: Int16Array): number {
    let sum = 0;
    for (let i = 0; i < pcm16Data.length; i++) {
      sum += Math.abs(pcm16Data[i]);
    }
    const average = sum / pcm16Data.length;
    return Math.min(1, average / 10000); // Normalize to 0-1
  }

  private async saveConversation() {
    if (this.conversationItems.length === 0) return;

    try {
      await fetch('/api/realtime/conversation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId: this.config.sessionId,
          items: this.conversationItems,
        }),
      });

      // Clear saved items
      this.conversationItems = [];
    } catch (error) {
      console.error('Failed to save conversation:', error);
    }
  }

  disconnect() {
    if (this.audioRecorder) {
      this.audioRecorder.cleanup();
      this.audioRecorder = null;
    }

    if (this.audioPlayer) {
      this.audioPlayer.cleanup();
      this.audioPlayer = null;
    }

    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }

    this.isConnected = false;
  }
}

