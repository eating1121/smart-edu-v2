import { useState, useEffect, useRef, useCallback } from 'react';
import taskApi from '../api/taskApi';

/**
 * Polls a task until completion, with SSE-first then fallback to polling.
 * Implements If-Modified-Since for conditional polling.
 *
 * @param {string} taskId - The task ID to poll
 * @param {Object} options
 * @param {number} options.interval - Polling interval in ms (default: 2000)
 * @param {Function} options.onProgress - Callback with progress info
 * @param {Function} options.onComplete - Callback with result
 * @param {Function} options.onError - Callback on error
 * @param {boolean} options.autoStart - Whether to start immediately (default: true)
 */
export function useTaskPolling(taskId, {
  interval = 2000,
  onProgress,
  onComplete,
  onError,
  autoStart = true,
} = {}) {
  const [status, setStatus] = useState('idle');
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('');
  const [result, setResult] = useState(null);
  const pollingRef = useRef(null);
  const lastModifiedRef = useRef(null);
  const mountedRef = useRef(true);

  const stopPolling = useCallback(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
  }, []);

  const poll = useCallback(async () => {
    if (!taskId) return;

    try {
      const response = await taskApi.getTaskStatus(taskId, lastModifiedRef.current);
      const taskData = response?.data;

      if (!taskData) {
        // 304 Not Modified - status unchanged, continue polling
        return;
      }

      lastModifiedRef.current = taskData.updatedAt;

      if (mountedRef.current) {
        setStatus(taskData.status);
        setProgress(taskData.progress || 0);
        setMessage(taskData.message || '');
        onProgress?.(taskData);
      }

      if (taskData.status === 'COMPLETED') {
        stopPolling();
        if (mountedRef.current) {
          setResult(taskData.result);
          onComplete?.(taskData.result);
        }
      } else if (taskData.status === 'FAILED') {
        stopPolling();
        if (mountedRef.current) {
          onError?.(new Error(taskData.message || '任务执行失败'));
        }
      }
    } catch (err) {
      // Don't stop on connection errors, keep polling
      console.warn('Task polling error:', err.message);
    }
  }, [taskId, stopPolling, onProgress, onComplete, onError]);

  const startPolling = useCallback(() => {
    if (!taskId) return;
    stopPolling();
    // Initial poll immediately
    poll();
    // Then poll at interval
    pollingRef.current = setInterval(poll, interval);
  }, [taskId, interval, stopPolling, poll]);

  useEffect(() => {
    if (autoStart && taskId) {
      startPolling();
    }
    return () => {
      mountedRef.current = false;
      stopPolling();
    };
  }, [taskId, autoStart, startPolling, stopPolling]);

  return {
    status,
    progress,
    message,
    result,
    isProcessing: status === 'PENDING' || status === 'PROCESSING',
    isCompleted: status === 'COMPLETED',
    isFailed: status === 'FAILED',
    startPolling,
    stopPolling,
  };
}
