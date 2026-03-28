/**
 * Unit tests for useSubscription hook.
 * Tests the reducer logic directly and the hook's async actions via mocked API.
 */

import { renderHook, act, waitFor } from '@testing-library/react';
import { useSubscription } from '@/hooks/useSubscription';
import * as api from '@/services/subscriptionApi';
import { Subscription } from '@/types/subscription';

jest.mock('@/services/subscriptionApi');

const mockSub: Subscription = {
  id: 'sub_1',
  userId: 'user_1',
  tier: 'pro',
  status: 'active',
  billingCycle: 'monthly',
  nextPaymentDate: '2025-07-01T00:00:00.000Z',
  priceUsdCents: 2900,
  limits: { apiCalls: 100_000, storageMb: 50_000, seats: 10 },
  usage: { apiCalls: 42_300, storageMb: 12_800, seats: 4 },
  createdAt: '2025-01-01T00:00:00.000Z',
  updatedAt: '2025-01-01T00:00:00.000Z',
};

beforeEach(() => jest.clearAllMocks());

describe('useSubscription', () => {
  it('starts with loading=true and fetches subscription on mount', async () => {
    (api.fetchSubscription as jest.Mock).mockResolvedValue(mockSub);
    const { result } = renderHook(() => useSubscription());

    expect(result.current.loading).toBe(true);

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.subscription).toEqual(mockSub);
    expect(result.current.error).toBeNull();
  });

  it('sets error when fetch fails', async () => {
    (api.fetchSubscription as jest.Mock).mockRejectedValue(new Error('Network error'));
    const { result } = renderHook(() => useSubscription());

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe('Network error');
    expect(result.current.subscription).toBeNull();
  });

  it('upgrade sets actionLoading then updates subscription on success', async () => {
    (api.fetchSubscription as jest.Mock).mockResolvedValue(mockSub);
    const upgraded = { ...mockSub, tier: 'enterprise' as const };
    (api.changePlan as jest.Mock).mockResolvedValue({
      subscription: upgraded,
      message: 'Plan upgraded successfully.',
    });

    const { result } = renderHook(() => useSubscription());
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => { result.current.upgrade('enterprise'); });
    expect(result.current.actionLoading).toBe(true);

    await waitFor(() => expect(result.current.actionLoading).toBe(false));
    expect(result.current.subscription?.tier).toBe('enterprise');
    expect(result.current.successMessage).toBe('Plan upgraded successfully.');
  });

  it('downgrade sets error on failure', async () => {
    (api.fetchSubscription as jest.Mock).mockResolvedValue(mockSub);
    (api.changePlan as jest.Mock).mockRejectedValue(new Error('Usage exceeds limit'));

    const { result } = renderHook(() => useSubscription());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => { await result.current.downgrade('free'); });

    expect(result.current.error).toBe('Usage exceeds limit');
    expect(result.current.actionLoading).toBe(false);
  });

  it('cancel updates subscription status to cancelled', async () => {
    (api.fetchSubscription as jest.Mock).mockResolvedValue(mockSub);
    const cancelled = { ...mockSub, status: 'cancelled' as const, nextPaymentDate: null };
    (api.cancelSubscription as jest.Mock).mockResolvedValue({
      subscription: cancelled,
      message: 'Subscription cancelled.',
    });

    const { result } = renderHook(() => useSubscription());
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => { await result.current.cancel('Too expensive'); });

    expect(result.current.subscription?.status).toBe('cancelled');
    expect(result.current.successMessage).toBe('Subscription cancelled.');
  });

  it('clearMessages resets error and successMessage', async () => {
    (api.fetchSubscription as jest.Mock).mockRejectedValue(new Error('Oops'));
    const { result } = renderHook(() => useSubscription());

    await waitFor(() => expect(result.current.error).toBe('Oops'));

    act(() => result.current.clearMessages());
    expect(result.current.error).toBeNull();
    expect(result.current.successMessage).toBeNull();
  });
});
