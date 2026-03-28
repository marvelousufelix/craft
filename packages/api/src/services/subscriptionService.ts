/**
 * SubscriptionService encapsulates all subscription business logic.
 * In production this would integrate with a billing provider (e.g. Stripe).
 */

import {
  Subscription,
  SubscriptionTier,
  BillingCycle,
  TierLimits,
} from '../types/subscription';

// ---------------------------------------------------------------------------
// Tier configuration
// ---------------------------------------------------------------------------

export const TIER_LIMITS: Record<SubscriptionTier, TierLimits> = {
  free: { apiCalls: 1_000, storageMb: 500, seats: 1 },
  pro: { apiCalls: 100_000, storageMb: 50_000, seats: 10 },
  enterprise: { apiCalls: null, storageMb: null, seats: null },
};

export const TIER_PRICE_CENTS: Record<SubscriptionTier, Record<BillingCycle, number>> = {
  free: { monthly: 0, yearly: 0 },
  pro: { monthly: 2900, yearly: 29000 },
  enterprise: { monthly: 29900, yearly: 299000 },
};

const TIER_ORDER: SubscriptionTier[] = ['free', 'pro', 'enterprise'];

// ---------------------------------------------------------------------------
// In-memory store (replace with DB layer in production)
// ---------------------------------------------------------------------------

const store = new Map<string, Subscription>();

function seedUser(userId: string): Subscription {
  const sub: Subscription = {
    id: `sub_${userId}`,
    userId,
    tier: 'pro',
    status: 'active',
    billingCycle: 'monthly',
    nextPaymentDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    priceUsdCents: TIER_PRICE_CENTS.pro.monthly,
    limits: TIER_LIMITS.pro,
    usage: { apiCalls: 42_300, storageMb: 12_800, seats: 4 },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  store.set(userId, sub);
  return sub;
}

// ---------------------------------------------------------------------------
// Service methods
// ---------------------------------------------------------------------------

export class SubscriptionService {
  getByUserId(userId: string): Subscription {
    return store.get(userId) ?? seedUser(userId);
  }

  /**
   * Upgrade or downgrade a subscription.
   * Throws if downgrade would exceed new tier limits.
   */
  changeTier(
    userId: string,
    targetTier: SubscriptionTier,
    billingCycle?: BillingCycle,
  ): Subscription {
    const sub = this.getByUserId(userId);
    const newLimits = TIER_LIMITS[targetTier];
    const cycle = billingCycle ?? sub.billingCycle;

    // Guard: usage must fit within new tier limits
    if (newLimits.apiCalls !== null && sub.usage.apiCalls > newLimits.apiCalls) {
      throw new Error(
        `Current API call usage (${sub.usage.apiCalls}) exceeds the ${targetTier} tier limit (${newLimits.apiCalls}). Please reduce usage before downgrading.`,
      );
    }
    if (newLimits.storageMb !== null && sub.usage.storageMb > newLimits.storageMb) {
      throw new Error(
        `Current storage usage (${sub.usage.storageMb} MB) exceeds the ${targetTier} tier limit (${newLimits.storageMb} MB). Please free up storage before downgrading.`,
      );
    }
    if (newLimits.seats !== null && sub.usage.seats > newLimits.seats) {
      throw new Error(
        `Current seat count (${sub.usage.seats}) exceeds the ${targetTier} tier limit (${newLimits.seats}). Please remove members before downgrading.`,
      );
    }

    const updated: Subscription = {
      ...sub,
      tier: targetTier,
      billingCycle: cycle,
      limits: newLimits,
      priceUsdCents: TIER_PRICE_CENTS[targetTier][cycle],
      updatedAt: new Date().toISOString(),
    };
    store.set(userId, updated);
    return updated;
  }

  cancel(userId: string): Subscription {
    const sub = this.getByUserId(userId);
    const updated: Subscription = {
      ...sub,
      status: 'cancelled',
      nextPaymentDate: null,
      updatedAt: new Date().toISOString(),
    };
    store.set(userId, updated);
    return updated;
  }

  isUpgrade(current: SubscriptionTier, target: SubscriptionTier): boolean {
    return TIER_ORDER.indexOf(target) > TIER_ORDER.indexOf(current);
  }
}

export const subscriptionService = new SubscriptionService();
