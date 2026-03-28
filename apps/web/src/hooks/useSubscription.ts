/**
 * useSubscription — manages subscription state, loading, and error handling.
 */

import { useCallback, useEffect, useReducer } from 'react';
import { Subscription, BillingCycle, SubscriptionTier } from '@/types/subscription';
import {
  fetchSubscription,
  changePlan,
  cancelSubscription,
} from '@/services/subscriptionApi';

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

interface State {
  subscription: Subscription | null;
  loading: boolean;
  actionLoading: boolean;
  error: string | null;
  successMessage: string | null;
}

type Action =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; payload: Subscription }
  | { type: 'FETCH_ERROR'; payload: string }
  | { type: 'ACTION_START' }
  | { type: 'ACTION_SUCCESS'; payload: { subscription: Subscription; message: string } }
  | { type: 'ACTION_ERROR'; payload: string }
  | { type: 'CLEAR_MESSAGES' };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, loading: true, error: null };
    case 'FETCH_SUCCESS':
      return { ...state, loading: false, subscription: action.payload };
    case 'FETCH_ERROR':
      return { ...state, loading: false, error: action.payload };
    case 'ACTION_START':
      return { ...state, actionLoading: true, error: null, successMessage: null };
    case 'ACTION_SUCCESS':
      return {
        ...state,
        actionLoading: false,
        subscription: action.payload.subscription,
        successMessage: action.payload.message,
      };
    case 'ACTION_ERROR':
      return { ...state, actionLoading: false, error: action.payload };
    case 'CLEAR_MESSAGES':
      return { ...state, error: null, successMessage: null };
    default:
      return state;
  }
}

const initialState: State = {
  subscription: null,
  loading: false,
  actionLoading: false,
  error: null,
  successMessage: null,
};

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useSubscription() {
  const [state, dispatch] = useReducer(reducer, initialState);

  const load = useCallback(async () => {
    dispatch({ type: 'FETCH_START' });
    try {
      const sub = await fetchSubscription();
      dispatch({ type: 'FETCH_SUCCESS', payload: sub });
    } catch (err: unknown) {
      dispatch({
        type: 'FETCH_ERROR',
        payload: err instanceof Error ? err.message : 'Failed to load subscription',
      });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const upgrade = useCallback(
    async (targetTier: SubscriptionTier, billingCycle?: BillingCycle) => {
      dispatch({ type: 'ACTION_START' });
      try {
        const result = await changePlan(targetTier, billingCycle);
        dispatch({ type: 'ACTION_SUCCESS', payload: result });
      } catch (err: unknown) {
        dispatch({
          type: 'ACTION_ERROR',
          payload: err instanceof Error ? err.message : 'Failed to upgrade plan',
        });
      }
    },
    [],
  );

  // Intentionally separate from upgrade — same API call but distinct UX intent
  const downgrade = useCallback(
    async (targetTier: SubscriptionTier, billingCycle?: BillingCycle) => {
      dispatch({ type: 'ACTION_START' });
      try {
        const result = await changePlan(targetTier, billingCycle);
        dispatch({ type: 'ACTION_SUCCESS', payload: result });
      } catch (err: unknown) {
        dispatch({
          type: 'ACTION_ERROR',
          payload: err instanceof Error ? err.message : 'Failed to downgrade plan',
        });
      }
    },
    [],
  );

  const cancel = useCallback(async (reason?: string) => {
    dispatch({ type: 'ACTION_START' });
    try {
      const result = await cancelSubscription(reason);
      dispatch({ type: 'ACTION_SUCCESS', payload: result });
    } catch (err: unknown) {
      dispatch({
        type: 'ACTION_ERROR',
        payload: err instanceof Error ? err.message : 'Failed to cancel subscription',
      });
    }
  }, []);

  const clearMessages = useCallback(() => dispatch({ type: 'CLEAR_MESSAGES' }), []);

  return { ...state, load, upgrade, downgrade, cancel, clearMessages };
}
