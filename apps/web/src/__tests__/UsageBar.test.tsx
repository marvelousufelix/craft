import React from 'react';
import { render, screen } from '@testing-library/react';
import { UsageBar } from '@/components/subscription/UsageBar';

describe('UsageBar', () => {
  it('renders label and usage text', () => {
    render(<UsageBar label="API Calls" used={500} limit={1000} />);
    expect(screen.getByText('API Calls')).toBeInTheDocument();
    expect(screen.getByText(/500/)).toBeInTheDocument();
    expect(screen.getByText(/1,000/)).toBeInTheDocument();
  });

  it('shows percentage when limit is set', () => {
    render(<UsageBar label="Storage" used={50} limit={100} />);
    expect(screen.getByText(/50%/)).toBeInTheDocument();
  });

  it('shows Unlimited when limit is null', () => {
    render(<UsageBar label="Seats" used={5} limit={null} />);
    expect(screen.getByText(/Unlimited/)).toBeInTheDocument();
  });

  it('has correct progressbar role and aria attributes', () => {
    render(<UsageBar label="API Calls" used={300} limit={1000} />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '30');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
  });

  it('uses custom formatUsed when provided', () => {
    render(<UsageBar label="Storage" used={2048} limit={10240} formatUsed={(n) => `${n} MB`} />);
    expect(screen.getByText(/2048 MB/)).toBeInTheDocument();
  });
});
