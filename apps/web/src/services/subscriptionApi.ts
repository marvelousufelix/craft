/**
 * Thin API client for subscription endpoints.
 * All requests attach the auth token from localStorage.
 */

import { ApiResponse, BillingCycle, Subscription, SubscriptionTier } from '@/types/subscription';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

function getAuthHeaders(): HeadersInit {
  const token =
    typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function handleResponse<T>(res: Response): Promise<ApiResponse<T>> {
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error ?? `Request failed with status ${res.status}`);
  }
  return json as ApiResponse<T>;
}

export async function fetchSubscription(): Promise<Subscription> {
  const res = await fetch(`${BASE_URL}/api/subscription`, {
    headers: getAuthHeaders(),
  });
  const body = await handleResponse<Subscription>(res);
  if (!body.data) throw new Error('No subscription data returned');
  return body.data;
}

export async function changePlan(
  targetTier: SubscriptionTier,
  billingCycle?: BillingCycle,
): Promise<{ subscription: Subscription; message: string }> {
  const res = await fetch(`${BASE_URL}/api/subscription/change-plan`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ targetTier, billingCycle }),
  });
  const body = await handleResponse<Subscription>(res);
  if (!body.data) throw new Error('No subscription data returned');
  return { subscription: body.data, message: body.message ?? '' };
}

export async function cancelSubscription(reason?: string): Promise<{ subscription: Subscription; message: string }> {
  const res = await fetch(`${BASE_URL}/api/subscription/cancel`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ reason }),
  });
  const body = await handleResponse<Subscription>(res);
  if (!body.data) throw new Error('No subscription data returned');
  return { subscription: body.data, message: body.message ?? '' };
}
