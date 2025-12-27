import EventEmitter from 'events';

// Deepgram real-time transcription integration
// Optimized for webm/opus audio from MediaRecorder

function isDeepgramConfigured() {
  return !!process.env.DEEPGRAM_API_KEY;
}

export function createTranscriptionSession({ socket }) {
  const emitter = new EventEmitter();
  let closed = false;
  let deepgram = null;
  let dgConnection = null;
  let connectionAttempted = false;

  const connectDeepgram = async () => {
    if (connectionAttempted || closed) return;
    connectionAttempted = true;

    try {
      // Use the newer Deepgram SDK API
      const { createClient } = await import('@deepgram/sdk');
      deepgram = createClient(process.env.DEEPGRAM_API_KEY);

      // Configure for webm/opus from MediaRecorder
      dgConnection = deepgram.listen.live({
        model: 'nova-2',
        language: 'en-US',
        smart_format: true,
        punctuate: true,
        interim_results: true,
        encoding: 'webm',
        sample_rate: 48000,
        channels: 1,
      });

      dgConnection.on('open', () => {
        console.log('[Deepgram] Connection opened');
        socket?.emit('transcription-ready', { provider: 'deepgram' });
      });

      dgConnection.on('error', (error) => {
        console.error('[Deepgram] Connection error:', error);
        emitter.emit('error', { type: 'deepgram', message: error?.message || 'Deepgram connection error' });
        socket?.emit('error', { type: 'transcription', message: 'Transcription service error' });
      });

      dgConnection.on('warning', (warning) => {
        console.warn('[Deepgram] Warning:', warning);
      });

      dgConnection.on('metadata', () => {
        // Connection metadata received
      });

      dgConnection.on('transcript', (data) => {
        try {
          // CRITICAL FIX: Deepgram SDK emits transcript as already-parsed object, not JSON string
          const transcript = data;
          const channel = transcript?.channel;
          const alternatives = channel?.alternatives?.[0];
          
          if (!alternatives) return;

          const text = alternatives.transcript?.trim() || '';
          if (!text) return;

          const isFinal = transcript.is_final === true;
          const confidence = typeof alternatives.confidence === 'number' ? alternatives.confidence : undefined;

          emitter.emit('transcript', {
            text,
            isFinal,
            confidence,
            ts: Date.now(),
          });
        } catch (err) {
          console.error('[Deepgram] Failed to process transcript:', err);
        }
      });

      dgConnection.on('close', () => {
        console.log('[Deepgram] Connection closed');
        dgConnection = null;
        connectionAttempted = false;
      });

    } catch (err) {
      console.error('[Deepgram] Failed to initialize:', err);
      emitter.emit('error', { type: 'deepgram', message: err?.message || 'Failed to initialize Deepgram' });
      socket?.emit('error', { type: 'transcription', message: 'Transcription service unavailable' });
      connectionAttempted = false;
    }
  };

  const ensureConnected = async () => {
    if (!dgConnection && !connectionAttempted && !closed) {
      await connectDeepgram();
    }
  };

  if (isDeepgramConfigured()) {
    // Start connection immediately
    connectDeepgram();

    return {
      on: (event, handler) => emitter.on(event, handler),
      pushAudio: async (payload) => {
        if (closed) return;
        await ensureConnected();
        if (!dgConnection) return;

        try {
          const buffer = normalizeAudioPayload(payload);
          if (buffer && buffer.length > 0) {
            dgConnection.send(buffer);
          }
        } catch (err) {
          console.error('[Deepgram] Error sending audio:', err);
          emitter.emit('error', { type: 'audio', message: err?.message || 'Failed to send audio' });
        }
      },
      close: async () => {
        closed = true;
        if (dgConnection) {
          try {
            dgConnection.finish();
          } catch (err) {
            console.error('[Deepgram] Error closing connection:', err);
          }
          dgConnection = null;
        }
        connectionAttempted = false;
      },
    };
  }

  // Fallback: Mock mode (only if Deepgram not configured)
  console.warn('[Transcription] Deepgram not configured, using mock mode. Set DEEPGRAM_API_KEY for real transcription.');
  let mockSeq = 0;
  const interval = setInterval(() => {
    if (closed) return;
    mockSeq += 1;
    emitter.emit('transcript', {
      text: `[Mock] Listening... segment ${mockSeq}. Configure DEEPGRAM_API_KEY for real transcription.`,
      isFinal: true,
      confidence: 0.92,
      ts: Date.now(),
    });
  }, 3000);

  return {
    on: (event, handler) => emitter.on(event, handler),
    pushAudio: async () => {
      // Mock mode ignores audio
    },
    close: async () => {
      closed = true;
      clearInterval(interval);
    },
  };
}

function normalizeAudioPayload(payload) {
  if (!payload) return null;
  
  // Already a Buffer
  if (payload instanceof Buffer) return payload;
  
  // Base64 string
  if (typeof payload === 'string') {
    try {
      return Buffer.from(payload, 'base64');
    } catch (_) {
      return null;
    }
  }
  
  // ArrayBuffer
  if (payload instanceof ArrayBuffer) {
    return Buffer.from(payload);
  }
  
  // TypedArray (Uint8Array, etc.)
  if (payload?.buffer && typeof payload.byteLength === 'number') {
    const offset = payload.byteOffset || 0;
    const length = payload.byteLength;
    return Buffer.from(payload.buffer, offset, length);
  }
  
  return null;
}
