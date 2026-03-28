/**
 * Component tests for SubscriptionManagementPage.
 * API calls are mocked via jest.mock.
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { SubscriptionManagementPage } from '@/components/subscription/SubscriptionManagementPage';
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

beforeEach(() => {
  jest.clearAllMocks();
});

describe('SubscriptionManagementPage', () => {
  it('shows loading state initially', () => {
    (api.fetchSubscription as jest.Mock).mockReturnValue(new Promise(() => {}));
    render(<SubscriptionManagementPage />);
    expect(screen.getByLabelText('Loading subscription')).toBeInTheDocument();
  });

  it('renders subscription overview after successful fetch', async () => {
    (api.fetchSubscription as jest.Mock).mockResolvedValue(mockSub);
    render(<SubscriptionManagementPage />);

    await waitFor(() => expect(screen.getByText('Pro')).toBeInTheDocument());
    expect(screen.getByText(/\$29\.00/)).toBeInTheDocument();
    expect(screen.getByText(/monthly/i)).toBeInTheDocument();
  });

  it('shows error banner when fetch fails', async () => {
    (api.fetchSubscription as jest.Mock).mockRejectedValue(new Error('Network error'));
    render(<SubscriptionManagementPage />);

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent('Network error'),
    );
  });

  it('shows usage bars', async () => {
    (api.fetchSubscription as jest.Mock).mockResolvedValue(mockSub);
    render(<SubscriptionManagementPage />);

    await waitFor(() => screen.getByText('API Calls'));
    expect(screen.getByText('Storage')).toBeInTheDocument();
    expect(screen.getByText('Seats')).toBeInTheDocument();
  });

  it('opens confirm dialog when upgrade button is clicked', async () => {
    (api.fetchSubscription as jest.Mock).mockResolvedValue(mockSub);
    render(<SubscriptionManagementPage />);

    await waitFor(() => screen.getByText('Upgrade to Enterprise'));
    fireEvent.click(screen.getByText('Upgrade to Enterprise'));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/Switch to Enterprise plan/i)).toBeInTheDocument();
  });

  it('opens confirm dialog when cancel button is clicked', async () => {
    (api.fetchSubscription as jest.Mock).mockResolvedValue(mockSub);
    render(<SubscriptionManagementPage />);

    await waitFor(() => screen.getByText('Cancel Subscription'));
    fireEvent.click(screen.getByText('Cancel Subscription'));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/Cancel Subscription\?/i)).toBeInTheDocument();
  });

  it('dismisses dialog on cancel', async () => {
    (api.fetchSubscription as jest.Mock).mockResolvedValue(mockSub);
    render(<SubscriptionManagementPage />);

    await waitFor(() => screen.getByText('Cancel Subscription'));
    fireEvent.click(screen.getByText('Cancel Subscription'));
    fireEvent.click(screen.getByText('Cancel'));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('calls cancel API and shows success message', async () => {
    const cancelled = { ...mockSub, status: 'cancelled' as const, nextPaymentDate: null };
    (api.fetchSubscription as jest.Mock).mockResolvedValue(mockSub);
    (api.cancelSubscription as jest.Mock).mockResolvedValue({
      subscription: cancelled,
      message: 'Subscription cancelled.',
    });

    render(<SubscriptionManagementPage />);
    await waitFor(() => screen.getByText('Cancel Subscription'));
    fireEvent.click(screen.getByText('Cancel Subscription'));
    fireEvent.click(screen.getByText('Yes, Cancel'));

    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('Subscription cancelled.'),
    );
  });

  it('shows action error when API call fails', async () => {
    (api.fetchSubscription as jest.Mock).mockResolvedValue(mockSub);
    (api.changePlan as jest.Mock).mockRejectedValue(new Error('Usage exceeds limit'));

    render(<SubscriptionManagementPage />);
    await waitFor(() => screen.getByText('Downgrade to Free'));
    fireEvent.click(screen.getByText('Downgrade to Free'));
    fireEvent.click(screen.getByText('Confirm'));

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent('Usage exceeds limit'),
    );
  });

  it('hides manage section when subscription is cancelled', async () => {
    const cancelled = { ...mockSub, status: 'cancelled' as const };
    (api.fetchSubscription as jest.Mock).mockResolvedValue(cancelled);
    render(<SubscriptionManagementPage />);

    await waitFor(() => screen.getByText('Pro'));
    expect(screen.queryByText('Cancel Subscription')).not.toBeInTheDocument();
  });
});
