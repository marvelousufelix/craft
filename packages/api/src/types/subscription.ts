/**
 * Shared subscription domain types used across API routes and services.
 */

export type SubscriptionTier = 'free' | 'pro' | 'enterprise';
export type BillingCycle = 'monthly' | 'yearly';
export type SubscriptionStatus = 'active' | 'cancelled' | 'expired' | 'past_due';

export interface TierLimits {
  apiCalls: number | null;   // null = unlimited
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
  nextPaymentDate: string | null; // ISO 8601
  priceUsdCents: number;
  limits: TierLimits;
  usage: UsageMetrics;
  createdAt: string;
  updatedAt: string;
}

export interface UpgradeDowngradeRequest {
  targetTier: SubscriptionTier;
  billingCycle?: BillingCycle;
}

export interface CancelRequest {
  reason?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
