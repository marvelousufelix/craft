/**
 * Frontend subscription types — mirrors the API contract.
 */

export type SubscriptionTier = 'free' | 'pro' | 'enterprise';
export type BillingCycle = 'monthly' | 'yearly';
export type SubscriptionStatus = 'active' | 'cancelled' | 'expired' | 'past_due';

export interface TierLimits {
  apiCalls: number | null;
  storageMb: number | null;
  seats: number | null;
}

export interface UsageMetrics {
  apiCalls: number;
  storageMb: number;
  seats: number;
}

export interface Subscription {
  id: string;
  userId: string;
  tier: SubscriptionTier;
  status: SubscriptionStatus;
  billingCycle: BillingCycle;
  nextPaymentDate: string | null;
  priceUsdCents: number;
  limits: TierLimits;
  usage: UsageMetrics;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
