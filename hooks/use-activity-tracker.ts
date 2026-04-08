'use client';

import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

/** Consider user inactive after 30 seconds without interaction */
const INACTIVITY_THRESHOLD_MS = 30 * 1000;
/** Check activity status every 5 seconds */
const CHECK_INTERVAL_MS = 5 * 1000;

const ACTIVITY_EVENTS: (keyof WindowEventMap)[] = [
  'mousedown',
  'keydown',
  'scroll',
  'touchstart',
];

interface UseActivityTrackerResult {
  isActive: boolean;
  resetActivity: () => void;
}

export function useActivityTracker(): UseActivityTrackerResult {
  const lastActivityRef = useRef(Date.now());
  const [isActive, setIsActive] = useState(true);
  const pathname = usePathname();

  const resetActivity = useCallback(() => {
    lastActivityRef.current = Date.now();
    setIsActive(true);
  }, []);

  // Track DOM events
  useEffect(() => {
    const handleActivity = () => {
      lastActivityRef.current = Date.now();
      console.log('User activity detected');
    };

    for (const event of ACTIVITY_EVENTS) {
      window.addEventListener(event, handleActivity, { passive: true });
    }

    return () => {
      for (const event of ACTIVITY_EVENTS) {
        window.removeEventListener(event, handleActivity);
      }
    };
  }, []);

  // Track navigation
  useEffect(() => {
    lastActivityRef.current = Date.now();
  }, [pathname]);

  // Periodically check if user is still active
  useEffect(() => {
    const interval = setInterval(() => {
      const elapsed = Date.now() - lastActivityRef.current;
      setIsActive(elapsed < INACTIVITY_THRESHOLD_MS);
    }, CHECK_INTERVAL_MS);

    return () => clearInterval(interval);
  }, []);

  return { isActive, resetActivity };
}
