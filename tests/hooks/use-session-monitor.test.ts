import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Mock auth actions
vi.mock('@/lib/actions/auth', () => ({
  getTokenExpiry: vi.fn(),
  refreshAccessToken: vi.fn(),
}));

import { useSessionMonitor } from '@/hooks/use-session-monitor';
import { getTokenExpiry, refreshAccessToken } from '@/lib/actions/auth';

const mockGetTokenExpiry = vi.mocked(getTokenExpiry);
const mockRefreshAccessToken = vi.mocked(refreshAccessToken);

describe('useSessionMonitor', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    // Default: token expires in 5 minutes
    mockGetTokenExpiry.mockResolvedValue({
      success: true,
      data: Date.now() + 5 * 60 * 1000,
    });
    mockRefreshAccessToken.mockResolvedValue({
      success: true,
      data: 'new-token',
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should not show warning when token has plenty of time', async () => {
    const { result } = renderHook(() => useSessionMonitor(true));

    // Let the initial fetchExpiry resolve
    await act(async () => {
      await vi.runOnlyPendingTimersAsync();
    });

    expect(result.current.showWarning).toBe(false);
    expect(result.current.isExpired).toBe(false);
  });

  it('should perform silent refresh when within warning threshold and user is active', async () => {
    // Token expires in 50 seconds (within 1 min warning threshold)
    mockGetTokenExpiry.mockResolvedValue({
      success: true,
      data: Date.now() + 50 * 1000,
    });

    const { result } = renderHook(() => useSessionMonitor(true));

    // Let initial fetchExpiry resolve
    await act(async () => {
      await vi.runOnlyPendingTimersAsync();
    });

    // Advance to trigger checkExpiry (10s interval)
    await act(async () => {
      vi.advanceTimersByTime(10_000);
      await vi.runOnlyPendingTimersAsync();
    });

    expect(mockRefreshAccessToken).toHaveBeenCalled();
    expect(result.current.showWarning).toBe(false);
  });

  it('should show warning when user is inactive and within threshold', async () => {
    // Token expires in 30 seconds
    mockGetTokenExpiry.mockResolvedValue({
      success: true,
      data: Date.now() + 30 * 1000,
    });

    const { result } = renderHook(() => useSessionMonitor(false));

    await act(async () => {
      await vi.runOnlyPendingTimersAsync();
    });

    // Trigger check
    await act(async () => {
      vi.advanceTimersByTime(10_000);
      await vi.runOnlyPendingTimersAsync();
    });

    expect(result.current.showWarning).toBe(true);
  });

  it('should report silentRefreshCount after silent refresh', async () => {
    // Token expires in 50 seconds (within 1 min warning threshold)
    mockGetTokenExpiry.mockResolvedValue({
      success: true,
      data: Date.now() + 50 * 1000,
    });

    const { result } = renderHook(() => useSessionMonitor(true));

    // Let initial fetchExpiry resolve
    await act(async () => {
      await vi.runOnlyPendingTimersAsync();
    });

    // Trigger check that causes silent refresh
    await act(async () => {
      vi.advanceTimersByTime(10_000);
      await vi.runOnlyPendingTimersAsync();
    });

    expect(mockRefreshAccessToken).toHaveBeenCalled();
    expect(result.current.silentRefreshCount).toBeGreaterThanOrEqual(1);
  });

  it('should mark as expired when token time reaches 0', async () => {
    // Token expires in 5 seconds
    mockGetTokenExpiry.mockResolvedValue({
      success: true,
      data: Date.now() + 5 * 1000,
    });

    // User inactive so no silent refresh happens
    const { result } = renderHook(() => useSessionMonitor(false));

    await act(async () => {
      await vi.runOnlyPendingTimersAsync();
    });

    // Advance past expiry
    await act(async () => {
      vi.advanceTimersByTime(10_000);
      await vi.runOnlyPendingTimersAsync();
    });

    expect(result.current.isExpired).toBe(true);
  });

  it('should extend session via onExtend', async () => {
    // Token expires in 30 seconds
    mockGetTokenExpiry.mockResolvedValue({
      success: true,
      data: Date.now() + 30 * 1000,
    });

    const { result } = renderHook(() => useSessionMonitor(false));

    await act(async () => {
      await vi.runOnlyPendingTimersAsync();
    });

    // Trigger warning
    await act(async () => {
      vi.advanceTimersByTime(10_000);
      await vi.runOnlyPendingTimersAsync();
    });

    // Extend session
    let extended = false;
    await act(async () => {
      extended = await result.current.onExtend();
    });

    expect(extended).toBe(true);
    expect(result.current.showWarning).toBe(false);
    expect(result.current.isExpired).toBe(false);
  });

  it('should return false from onExtend when refresh fails', async () => {
    mockRefreshAccessToken.mockResolvedValue({
      success: false,
      error: { type: 'TOKEN_EXPIRED', message: 'Token expirado' },
    });

    const { result } = renderHook(() => useSessionMonitor(true));

    await act(async () => {
      await vi.runOnlyPendingTimersAsync();
    });

    let extended = false;
    await act(async () => {
      extended = await result.current.onExtend();
    });

    expect(extended).toBe(false);
  });

  it('should report willAutoRenew correctly', async () => {
    const { result } = renderHook(() => useSessionMonitor(true));

    await act(async () => {
      await vi.runOnlyPendingTimersAsync();
    });

    // Active and no silent refreshes done yet
    expect(result.current.willAutoRenew).toBe(true);
  });

  it('should not willAutoRenew when inactive', async () => {
    const { result } = renderHook(() => useSessionMonitor(false));

    await act(async () => {
      await vi.runOnlyPendingTimersAsync();
    });

    expect(result.current.willAutoRenew).toBe(false);
  });

  it('should show warning when silent refresh fails', async () => {
    mockGetTokenExpiry.mockResolvedValue({
      success: true,
      data: Date.now() + 30 * 1000,
    });

    mockRefreshAccessToken.mockResolvedValue({
      success: false,
      error: { type: 'TOKEN_EXPIRED', message: 'Token expirado' },
    });

    const { result } = renderHook(() => useSessionMonitor(true));

    await act(async () => {
      await vi.runOnlyPendingTimersAsync();
    });

    await act(async () => {
      vi.advanceTimersByTime(10_000);
      await vi.runOnlyPendingTimersAsync();
    });

    expect(result.current.showWarning).toBe(true);
  });
});
