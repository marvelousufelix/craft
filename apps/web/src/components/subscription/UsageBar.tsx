/**
 * UsageBar — shows a labelled progress bar for a single usage metric.
 */

import React from 'react';
import { usagePercent, formatLimit } from '@/utils/format';

interface Props {
  label: string;
  used: number;
  limit: number | null;
  formatUsed?: (n: number) => string;
}

export function UsageBar({ label, used, limit, formatUsed }: Props) {
  const pct = usagePercent(used, limit);
  const displayUsed = formatUsed ? formatUsed(used) : used.toLocaleString();
  const displayLimit = formatLimit(limit);

  // Colour shifts red when usage is above 80%
  const barColor =
    pct === null ? '#6366f1' : pct >= 90 ? '#ef4444' : pct >= 75 ? '#f59e0b' : '#6366f1';

  return (
    <div style={{ marginBottom: '1rem' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '0.25rem',
          fontSize: '0.875rem',
        }}
      >
        <span>{label}</span>
        <span aria-label={`${displayUsed} of ${displayLimit}`}>
          {displayUsed} / {displayLimit}
          {pct !== null && (
            <span style={{ marginLeft: '0.5rem', color: barColor }}>({pct}%)</span>
          )}
        </span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={pct ?? 0}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${label} usage`}
        style={{
          height: '8px',
          borderRadius: '4px',
          background: '#e5e7eb',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: pct !== null ? `${pct}%` : '100%',
            background: pct !== null ? barColor : '#6366f1',
            borderRadius: '4px',
            transition: 'width 0.4s ease',
            // Striped pattern for unlimited
            backgroundImage:
              pct === null
                ? 'repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(255,255,255,0.3) 4px, rgba(255,255,255,0.3) 8px)'
                : undefined,
          }}
        />
      </div>
    </div>
  );
}
