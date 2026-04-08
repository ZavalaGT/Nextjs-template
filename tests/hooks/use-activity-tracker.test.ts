import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Mock next/navigation
vi.mock('next/navigation', () => ({
  usePathname: vi.fn(() => '/dashboard'),
}));

import { useActivityTracker } from '@/hooks/use-activity-tracker';

describe('useActivityTracker', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should start as active', () => {
    const { result } = renderHook(() => useActivityTracker());
    expect(result.current.isActive).toBe(true);
  });

  it('should become inactive after 30 seconds of no activity', () => {
    const { result } = renderHook(() => useActivityTracker());

    expect(result.current.isActive).toBe(true);

    // Advance past inactivity threshold (30s) + check interval (5s)
    act(() => {
      vi.advanceTimersByTime(35_000);
    });

    expect(result.current.isActive).toBe(false);
  });

  it('should stay active when DOM events occur', () => {
    const { result } = renderHook(() => useActivityTracker());

    // Advance 20 seconds
    act(() => {
      vi.advanceTimersByTime(20_000);
    });

    // Simulate user activity
    act(() => {
      window.dispatchEvent(new Event('mousedown'));
    });

    // Advance another 20 seconds (total 40s, but activity reset at 20s)
    act(() => {
      vi.advanceTimersByTime(20_000);
    });

    // Should still be active because last activity was 20s ago (< 30s threshold)
    expect(result.current.isActive).toBe(true);
  });

  it('should reset activity when resetActivity is called', () => {
    const { result } = renderHook(() => useActivityTracker());

    // Become inactive
    act(() => {
      vi.advanceTimersByTime(35_000);
    });
    expect(result.current.isActive).toBe(false);

    // Reset activity
    act(() => {
      result.current.resetActivity();
    });

    expect(result.current.isActive).toBe(true);
  });

  it('should detect keydown events', () => {
    const { result } = renderHook(() => useActivityTracker());

    act(() => {
      vi.advanceTimersByTime(25_000);
    });

    act(() => {
      window.dispatchEvent(new Event('keydown'));
    });

    act(() => {
      vi.advanceTimersByTime(10_000);
    });

    // 10s since last activity, still active
    expect(result.current.isActive).toBe(true);
  });

  it('should detect scroll events', () => {
    const { result } = renderHook(() => useActivityTracker());

    act(() => {
      vi.advanceTimersByTime(25_000);
    });

    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });

    act(() => {
      vi.advanceTimersByTime(10_000);
    });

    expect(result.current.isActive).toBe(true);
  });

  it('should detect touchstart events', () => {
    const { result } = renderHook(() => useActivityTracker());

    act(() => {
      vi.advanceTimersByTime(25_000);
    });

    act(() => {
      window.dispatchEvent(new Event('touchstart'));
    });

    act(() => {
      vi.advanceTimersByTime(10_000);
    });

    expect(result.current.isActive).toBe(true);
  });

  it('should clean up event listeners on unmount', () => {
    const removeEventListenerSpy = vi.spyOn(window, 'removeEventListener');

    const { unmount } = renderHook(() => useActivityTracker());
    unmount();

    expect(removeEventListenerSpy).toHaveBeenCalledWith(
      'mousedown',
      expect.any(Function),
    );
    expect(removeEventListenerSpy).toHaveBeenCalledWith('keydown', expect.any(Function));
    expect(removeEventListenerSpy).toHaveBeenCalledWith('scroll', expect.any(Function));
    expect(removeEventListenerSpy).toHaveBeenCalledWith(
      'touchstart',
      expect.any(Function),
    );

    removeEventListenerSpy.mockRestore();
  });
});
