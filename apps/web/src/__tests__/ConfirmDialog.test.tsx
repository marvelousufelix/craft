/**
 * Unit tests for ConfirmDialog component.
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ConfirmDialog } from '@/components/subscription/ConfirmDialog';

const baseProps = {
  title: 'Are you sure?',
  message: 'This cannot be undone.',
  onConfirm: jest.fn(),
  onCancel: jest.fn(),
};

beforeEach(() => jest.clearAllMocks());

describe('ConfirmDialog', () => {
  it('renders title and message', () => {
    render(<ConfirmDialog {...baseProps} />);
    expect(screen.getByText('Are you sure?')).toBeInTheDocument();
    expect(screen.getByText('This cannot be undone.')).toBeInTheDocument();
  });

  it('has correct dialog role and aria attributes', () => {
    render(<ConfirmDialog {...baseProps} />);
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('aria-labelledby', 'dialog-title');
    expect(dialog).toHaveAttribute('aria-describedby', 'dialog-desc');
  });

  it('calls onConfirm when confirm button is clicked', () => {
    render(<ConfirmDialog {...baseProps} />);
    fireEvent.click(screen.getByText('Confirm'));
    expect(baseProps.onConfirm).toHaveBeenCalledTimes(1);
  });

  it('calls onCancel when cancel button is clicked', () => {
    render(<ConfirmDialog {...baseProps} />);
    fireEvent.click(screen.getByText('Cancel'));
    expect(baseProps.onCancel).toHaveBeenCalledTimes(1);
  });

  it('calls onCancel when Escape key is pressed', () => {
    render(<ConfirmDialog {...baseProps} />);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(baseProps.onCancel).toHaveBeenCalledTimes(1);
  });

  it('uses custom confirmLabel and cancelLabel', () => {
    render(
      <ConfirmDialog {...baseProps} confirmLabel="Yes, Delete" cancelLabel="Go Back" />,
    );
    expect(screen.getByText('Yes, Delete')).toBeInTheDocument();
    expect(screen.getByText('Go Back')).toBeInTheDocument();
  });

  it('renders children inside the dialog', () => {
    render(
      <ConfirmDialog {...baseProps}>
        <p>Extra content</p>
      </ConfirmDialog>,
    );
    expect(screen.getByText('Extra content')).toBeInTheDocument();
  });

  it('applies red background to confirm button when dangerous=true', () => {
    render(<ConfirmDialog {...baseProps} dangerous />);
    const confirmBtn = screen.getByText('Confirm');
    expect(confirmBtn).toHaveStyle({ background: '#ef4444' });
  });

  it('applies indigo background to confirm button when dangerous=false', () => {
    render(<ConfirmDialog {...baseProps} dangerous={false} />);
    const confirmBtn = screen.getByText('Confirm');
    expect(confirmBtn).toHaveStyle({ background: '#6366f1' });
  });
});
