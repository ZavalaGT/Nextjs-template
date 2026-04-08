'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { getTokenExpiry, refreshAccessToken } from '@/lib/actions/auth';

/** Show warning when 1 minute remains */
const WARNING_THRESHOLD_MS = 1 * 60 * 1000;
/** Check every 10 seconds */
const CHECK_INTERVAL_MS = 10 * 1000;
/** Maximum silent refreshes before showing the modal */
const MAX_SILENT_REFRESHES = 3;

interface UseSessionMonitorResult {
  showWarning: boolean;
  timeRemaining: number;
  isExpired: boolean;
  silentRefreshCount: number;
  willAutoRenew: boolean;
  onExtend: () => Promise<boolean>;
}

export function useSessionMonitor(isActive: boolean): UseSessionMonitorResult {
  const [showWarning, setShowWarning] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isExpired, setIsExpired] = useState(false);
  const expiryRef = useRef<number | null>(null);
  const silentRefreshCountRef = useRef(0);
  const isRefreshingRef = useRef(false);

  const fetchExpiry = useCallback(async () => {
    const result = await getTokenExpiry();
    if (result.success) {
      expiryRef.current = result.data;
    }
  }, []);

  const performSilentRefresh = useCallback(async () => {
    if (isRefreshingRef.current) return;
    isRefreshingRef.current = true;

    try {
      const result = await refreshAccessToken();
      if (result.success) {
        silentRefreshCountRef.current += 1;
        await fetchExpiry();
      } else {
        setShowWarning(true);
      }
    } catch {
      setShowWarning(true);
    } finally {
      isRefreshingRef.current = false;
    }
  }, [fetchExpiry]);

  const checkExpiry = useCallback(() => {
    if (!expiryRef.current) return;

    const remaining = expiryRef.current - Date.now();

    if (remaining <= 0) {
      setShowWarning(false);
      setIsExpired(true);
      return;
    }

    setTimeRemaining(remaining);

    if (remaining <= WARNING_THRESHOLD_MS) {
      if (isActive && silentRefreshCountRef.current < MAX_SILENT_REFRESHES) {
        performSilentRefresh();
      } else {
        setShowWarning(true);
      }
    }
  }, [isActive, performSilentRefresh]);

  const onExtend = useCallback(async () => {
    const result = await refreshAccessToken();
    if (result.success) {
      silentRefreshCountRef.current = 0;
      setShowWarning(false);
      setIsExpired(false);
      await fetchExpiry();
      return true;
    }
    return false;
  }, [fetchExpiry]);

  useEffect(() => {
    fetchExpiry();
  }, [fetchExpiry]);

  useEffect(() => {
    const interval = setInterval(checkExpiry, showWarning ? 1000 : CHECK_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [checkExpiry, showWarning]);

  const willAutoRenew = isActive && silentRefreshCountRef.current < MAX_SILENT_REFRESHES;

  return {
    showWarning,
    timeRemaining,
    isExpired,
    silentRefreshCount: silentRefreshCountRef.current,
    willAutoRenew,
    onExtend,
  };
}
