import { useRef, useCallback, useEffect } from 'react';
import { tokenUtil } from '../utils/token';

/**
 * Custom hook for Server-Sent Events (SSE) streaming.
 * Supports reconnection with Last-Event-ID, heartbeat detection, and timeout.
 *
 * @param {Object} options
 * @param {string} options.url - SSE endpoint URL
 * @param {Object} options.params - Query parameters
 * @param {Function} options.onMessage - Callback for each text chunk
 * @param {Function} options.onComplete - Callback when stream completes
 * @param {Function} options.onError - Callback on error
 * @param {boolean} options.autoConnect - Whether to auto-connect (default: false)
 * @returns {{ start: Function, stop: Function, isConnected: boolean }}
 */
export function useSSE({
  url,
  params = {},
  onMessage,
  onComplete,
  onError,
  autoConnect = false,
}) {
  const eventSourceRef = useRef(null);
  const lastEventIdRef = useRef('');
  const reconnectTimerRef = useRef(null);
  const heartbeatTimerRef = useRef(null);
  const messageBufferRef = useRef([]);
  const connectedRef = useRef(false);

  const cleanup = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    if (heartbeatTimerRef.current) {
      clearInterval(heartbeatTimerRef.current);
      heartbeatTimerRef.current = null;
    }
    connectedRef.current = false;
    messageBufferRef.current = [];
  }, []);

  const buildUrl = useCallback(() => {
    const token = tokenUtil.getToken();
    const query = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        query.append(key, value);
      }
    });

    const baseUrl = url.startsWith('http') ? url : `/api/v1${url}`;
    const queryString = query.toString();
    return `${baseUrl}${queryString ? `?${queryString}` : ''}`;
  }, [url, params]);

  const start = useCallback(() => {
    cleanup();

    let fullText = '';
    const sseUrl = buildUrl();

    // Use fetch for streaming to have better control (custom headers, Last-Event-ID)
    const controller = new AbortController();
    let buffer = '';

    const fetchStream = async () => {
      try {
        const token = tokenUtil.getToken();
        const headers = {
          Accept: 'text/event-stream',
          'Cache-Control': 'no-cache',
        };
        if (token) {
          headers.Authorization = `Bearer ${token}`;
        }
        if (lastEventIdRef.current) {
          headers['Last-Event-ID'] = lastEventIdRef.current;
        }

        const response = await fetch(sseUrl, {
          headers,
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`SSE connection failed: ${response.status}`);
        }

        connectedRef.current = true;
        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        // Heartbeat check: if no data for 15s, show warning
        let lastDataTime = Date.now();
        const heartbeatCheck = setInterval(() => {
          if (Date.now() - lastDataTime > 5000) {
            console.warn('SSE: No data received for 5s, network may be slow');
          }
        }, 3000);

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          lastDataTime = Date.now();
          buffer += decoder.decode(value, { stream: true });

          // Parse SSE events
          const lines = buffer.split('\n');
          buffer = lines.pop() || ''; // Keep incomplete line in buffer

          let currentEvent = '';
          let currentData = '';
          let currentId = '';

          for (const line of lines) {
            if (line.startsWith('event: ')) {
              currentEvent = line.slice(7).trim();
            } else if (line.startsWith('id: ')) {
              currentId = line.slice(4).trim();
            } else if (line.startsWith('data: ')) {
              currentData = line.slice(6).trim();
            } else if (line === '') {
              // Empty line = event delimiter
              if (currentData) {
                if (currentEvent === 'message') {
                  try {
                    const parsed = JSON.parse(currentData);
                    if (parsed.type === 'text' && parsed.content) {
                      fullText += parsed.content;
                      onMessage?.(parsed.content, fullText);
                    }
                  } catch {
                    onMessage?.(currentData, fullText);
                  }
                  if (currentId) {
                    lastEventIdRef.current = currentId;
                  }
                } else if (currentEvent === 'done') {
                  try {
                    const result = JSON.parse(currentData);
                    onComplete?.(result.fullText || fullText, result);
                  } catch {
                    onComplete?.(fullText);
                  }
                } else if (currentEvent === 'error') {
                  onError?.(new Error(currentData));
                }
              }
              currentEvent = '';
              currentData = '';
              currentId = '';
            }
          }
        }

        clearInterval(heartbeatCheck);
        connectedRef.current = false;
      } catch (err) {
        if (err.name === 'AbortError') return;
        connectedRef.current = false;
        onError?.(err);

        // Auto-reconnect after 3s
        reconnectTimerRef.current = setTimeout(() => {
          fetchStream();
        }, 3000);
      }
    };

    fetchStream();

    return () => {
      controller.abort();
      cleanup();
    };
  }, [buildUrl, cleanup, onMessage, onComplete, onError]);

  const stop = useCallback(() => {
    cleanup();
  }, [cleanup]);

  useEffect(() => {
    if (autoConnect) {
      const cleanupFn = start();
      return cleanupFn;
    }
  }, [autoConnect, start]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  return {
    start,
    stop,
    isConnected: connectedRef.current,
  };
}
