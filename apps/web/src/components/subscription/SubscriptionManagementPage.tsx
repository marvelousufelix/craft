/**
 * SubscriptionManagementPage
 *
 * Displays the current subscription overview, usage metrics, and
 * provides actions to upgrade, downgrade, or cancel the plan.
 */

'use client';

import React, { useState } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { UsageBar } from './UsageBar';
import { ConfirmDialog } from './ConfirmDialog';
import { formatCurrency, formatDate, formatStorage } from '@/utils/format';
import { SubscriptionTier, BillingCycle } from '@/types/subscription';

// ---------------------------------------------------------------------------
// Tier badge colours
// ---------------------------------------------------------------------------
const TIER_COLORS: Record<string, string> = {
  free: '#6b7280',
  pro: '#6366f1',
  enterprise: '#0ea5e9',
};

const TIER_LABELS: Record<string, string> = {
  free: 'Free',
  pro: 'Pro',
  enterprise: 'Enterprise',
};

// Mirrors TIER_PRICE_CENTS from the API service — used for display only
const TIER_PRICE_CENTS: Record<string, Record<string, number>> = {
  free: { monthly: 0, yearly: 0 },
  pro: { monthly: 2900, yearly: 29000 },
  enterprise: { monthly: 29900, yearly: 299000 },
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function SubscriptionManagementPage() {
  const { subscription, loading, actionLoading, error, successMessage, upgrade, downgrade, cancel, clearMessages } =
    useSubscription();

  const [confirmAction, setConfirmAction] = useState<
    | { type: 'cancel' }
    | { type: 'change'; tier: SubscriptionTier; cycle: BillingCycle }
    | null
  >(null);

  const [cancelReason, setCancelReason] = useState('');

  // -------------------------------------------------------------------------
  // Loading skeleton
  // -------------------------------------------------------------------------
  if (loading) {
    return (
      <main style={styles.page} aria-busy="true" aria-label="Loading subscription">
        <div style={styles.skeleton} />
        <div style={{ ...styles.skeleton, width: '60%', marginTop: '1rem' }} />
        <div style={{ ...styles.skeleton, width: '80%', marginTop: '1rem' }} />
      </main>
    );
  }

  // -------------------------------------------------------------------------
  // Error state (fetch failed)
  // -------------------------------------------------------------------------
  if (error && !subscription) {
    return (
      <main style={styles.page}>
        <div role="alert" style={styles.errorBanner}>
          <strong>Failed to load subscription:</strong> {error}
        </div>
      </main>
    );
  }

  // -------------------------------------------------------------------------
  // No subscription
  // -------------------------------------------------------------------------
  if (!subscription) {
    return (
      <main style={styles.page}>
        <p>No active subscription found.</p>
      </main>
    );
  }

  const { tier, status, billingCycle, nextPaymentDate, priceUsdCents, limits, usage } =
    subscription;

  const tierColor = TIER_COLORS[tier] ?? '#6b7280';

  // -------------------------------------------------------------------------
  // Confirm dialog handlers
  // -------------------------------------------------------------------------
  function handleConfirm() {
    if (!confirmAction) return;
    if (confirmAction.type === 'cancel') {
      cancel(cancelReason || undefined);
    } else {
      const isUp = ['free', 'pro', 'enterprise'].indexOf(confirmAction.tier) >
        ['free', 'pro', 'enterprise'].indexOf(tier);
      if (isUp) upgrade(confirmAction.tier, confirmAction.cycle);
      else downgrade(confirmAction.tier, confirmAction.cycle);
    }
    setConfirmAction(null);
    setCancelReason('');
  }

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------
  return (
    <main style={styles.page}>
      <h1 style={styles.heading}>Subscription</h1>

      {/* Inline action error */}
      {error && subscription && (
        <div role="alert" style={styles.errorBanner}>
          {error}
          <button onClick={clearMessages} style={styles.dismissBtn} aria-label="Dismiss error">
            ✕
          </button>
        </div>
      )}

      {/* Success message */}
      {successMessage && (
        <div role="status" style={styles.successBanner}>
          {successMessage}
          <button onClick={clearMessages} style={styles.dismissBtn} aria-label="Dismiss message">
            ✕
          </button>
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* Overview card                                                        */}
      {/* ------------------------------------------------------------------ */}
      <section aria-labelledby="overview-heading" style={styles.card}>
        <h2 id="overview-heading" style={styles.cardHeading}>
          Current Plan
        </h2>

        <dl style={styles.overviewGrid}>
          <div>
            <dt style={styles.label}>Plan</dt>
            <dd style={{ margin: 0 }}>
              <span style={{ ...styles.badge, background: tierColor }}>
                {TIER_LABELS[tier] ?? tier}
              </span>
            </dd>
          </div>

          <div>
            <dt style={styles.label}>Status</dt>
            <dd style={{ margin: 0, textTransform: 'capitalize' }}>{status.replace('_', ' ')}</dd>
          </div>

          <div>
            <dt style={styles.label}>Billing Cycle</dt>
            <dd style={{ margin: 0, textTransform: 'capitalize' }}>{billingCycle}</dd>
          </div>

          <div>
            <dt style={styles.label}>Next Payment</dt>
            <dd style={{ margin: 0 }}>{formatDate(nextPaymentDate)}</dd>
          </div>

          <div>
            <dt style={styles.label}>Amount</dt>
            <dd style={{ margin: 0 }}>
              {priceUsdCents === 0 ? 'Free' : `${formatCurrency(priceUsdCents)} / ${billingCycle}`}
            </dd>
          </div>
        </dl>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Usage metrics                                                        */}
      {/* ------------------------------------------------------------------ */}
      <section aria-labelledby="usage-heading" style={styles.card}>
        <h2 id="usage-heading" style={styles.cardHeading}>
          Usage
        </h2>

        <UsageBar label="API Calls" used={usage.apiCalls} limit={limits.apiCalls} />
        <UsageBar
          label="Storage"
          used={usage.storageMb}
          limit={limits.storageMb}
          formatUsed={formatStorage}
        />
        <UsageBar label="Seats" used={usage.seats} limit={limits.seats} />
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Actions                                                              */}
      {/* ------------------------------------------------------------------ */}
      {status !== 'cancelled' && (
        <section aria-labelledby="actions-heading" style={styles.card}>
          <h2 id="actions-heading" style={styles.cardHeading}>
            Manage Plan
          </h2>

          <div style={styles.actionGrid}>
            {tier !== 'pro' && (
              <button
                disabled={actionLoading}
                onClick={() =>
                  setConfirmAction({ type: 'change', tier: 'pro', cycle: billingCycle })
                }
                style={{ ...styles.btn, background: '#6366f1' }}
              >
                {tier === 'free' ? 'Upgrade to Pro' : 'Switch to Pro'}
              </button>
            )}

            {tier !== 'enterprise' && (
              <button
                disabled={actionLoading}
                onClick={() =>
                  setConfirmAction({ type: 'change', tier: 'enterprise', cycle: billingCycle })
                }
                style={{ ...styles.btn, background: '#0ea5e9' }}
              >
                Upgrade to Enterprise
              </button>
            )}

            {tier !== 'free' && (
              <button
                disabled={actionLoading}
                onClick={() =>
                  setConfirmAction({ type: 'change', tier: 'free', cycle: billingCycle })
                }
                style={{ ...styles.btn, background: '#6b7280' }}
              >
                Downgrade to Free
              </button>
            )}

            <button
              disabled={actionLoading}
              onClick={() => setConfirmAction({ type: 'cancel' })}
              style={{ ...styles.btn, background: '#ef4444' }}
            >
              Cancel Subscription
            </button>
          </div>

          {actionLoading && (
            <p role="status" aria-live="polite" style={{ marginTop: '1rem', color: '#6b7280' }}>
              Processing…
            </p>
          )}
        </section>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* Confirm dialog                                                       */}
      {/* ------------------------------------------------------------------ */}
      {confirmAction && (
        <ConfirmDialog
          title={
            confirmAction.type === 'cancel'
              ? 'Cancel Subscription?'
              : `Switch to ${TIER_LABELS[confirmAction.tier]} plan?`
          }
          message={
            confirmAction.type === 'cancel'
              ? 'Your subscription will be cancelled at the end of the current billing period. This action cannot be undone.'
              : confirmAction.tier === 'free'
              ? 'Downgrading will reduce your limits. Make sure your usage fits within the Free tier before proceeding.'
              : `You will be charged ${formatCurrency(TIER_PRICE_CENTS[confirmAction.tier]?.[billingCycle] ?? 0)} / ${billingCycle} for the ${TIER_LABELS[confirmAction.tier]} plan.`
          }
          confirmLabel={confirmAction.type === 'cancel' ? 'Yes, Cancel' : 'Confirm'}
          dangerous={confirmAction.type === 'cancel' || confirmAction.tier === 'free'}
          onConfirm={handleConfirm}
          onCancel={() => setConfirmAction(null)}
        >
          {confirmAction.type === 'cancel' && (
            <label style={{ display: 'block', marginTop: '1rem' }}>
              <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                Reason (optional)
              </span>
              <textarea
                value={cancelReason}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setCancelReason(e.target.value)}
                maxLength={500}
                rows={3}
                style={{ display: 'block', width: '100%', marginTop: '0.25rem', padding: '0.5rem', borderRadius: '4px', border: '1px solid #d1d5db' }}
                placeholder="Tell us why you're leaving…"
              />
            </label>
          )}
        </ConfirmDialog>
      )}
    </main>
  );
}

// ---------------------------------------------------------------------------
// Inline styles (no external CSS dependency)
// ---------------------------------------------------------------------------
const styles: Record<string, React.CSSProperties> = {
  page: {
    maxWidth: '720px',
    margin: '0 auto',
    padding: '2rem 1rem',
    fontFamily: 'system-ui, sans-serif',
    color: '#111827',
  },
  heading: { fontSize: '1.75rem', fontWeight: 700, marginBottom: '1.5rem' },
  card: {
    background: '#fff',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    padding: '1.5rem',
    marginBottom: '1.5rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
  },
  cardHeading: { fontSize: '1rem', fontWeight: 600, marginTop: 0, marginBottom: '1rem' },
  overviewGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
    gap: '1rem',
  },
  label: { fontSize: '0.75rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' },
  badge: {
    display: 'inline-block',
    padding: '0.2rem 0.6rem',
    borderRadius: '9999px',
    color: '#fff',
    fontSize: '0.8rem',
    fontWeight: 600,
  },
  actionGrid: { display: 'flex', flexWrap: 'wrap', gap: '0.75rem' },
  btn: {
    padding: '0.6rem 1.2rem',
    borderRadius: '6px',
    border: 'none',
    color: '#fff',
    fontWeight: 600,
    cursor: 'pointer',
    fontSize: '0.875rem',
    opacity: 1,
    transition: 'opacity 0.2s',
  },
  errorBanner: {
    background: '#fef2f2',
    border: '1px solid #fecaca',
    color: '#b91c1c',
    borderRadius: '6px',
    padding: '0.75rem 1rem',
    marginBottom: '1rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  successBanner: {
    background: '#f0fdf4',
    border: '1px solid #bbf7d0',
    color: '#15803d',
    borderRadius: '6px',
    padding: '0.75rem 1rem',
    marginBottom: '1rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dismissBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '1rem',
    lineHeight: 1,
    padding: '0 0.25rem',
  },
  skeleton: {
    height: '1.5rem',
    background: '#e5e7eb',
    borderRadius: '4px',
    animation: 'pulse 1.5s ease-in-out infinite',
  },
};
