/**
 * Unit tests for TicketForm's title length validation.
 *
 * Covers TicketForm.tsx line 20's truthy branch (title.trim().length > 200),
 * the only user-reachable validation path not exercised by the PBT suite.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import { TicketForm } from '../components/TicketForm';

describe('TicketForm title length validation', () => {
  it('shows "200 characters or less" error when the title exceeds 200 characters', () => {
    const onSubmit = vi.fn();
    const { container, unmount } = render(
      <TicketForm onSubmit={onSubmit} onCancel={vi.fn()} />,
    );
    try {
      const q = within(container);
      fireEvent.change(q.getByTestId('title-input'), {
        target: { value: 'a'.repeat(201) },
      });
      fireEvent.change(q.getByTestId('description-input'), {
        target: { value: 'Valid description' },
      });
      fireEvent.click(q.getByTestId('submit-button'));

      const error = q.getByTestId('title-error');
      expect(error.textContent).toBe('Title must be 200 characters or less');
      expect(onSubmit).not.toHaveBeenCalled();
    } finally {
      unmount();
    }
  });

  it('accepts a title of exactly 200 characters after trimming', () => {
    const onSubmit = vi.fn();
    const { container, unmount } = render(
      <TicketForm onSubmit={onSubmit} onCancel={vi.fn()} />,
    );
    try {
      const q = within(container);
      const title = 'x'.repeat(200);
      fireEvent.change(q.getByTestId('title-input'), { target: { value: title } });
      fireEvent.change(q.getByTestId('description-input'), {
        target: { value: 'desc' },
      });
      fireEvent.click(q.getByTestId('submit-button'));

      expect(q.queryByTestId('title-error')).not.toBeInTheDocument();
      expect(onSubmit).toHaveBeenCalledTimes(1);
      expect(onSubmit.mock.calls[0][0].title).toBe(title);
    } finally {
      unmount();
    }
  });

  it('ignores leading/trailing whitespace when checking the 200-char limit', () => {
    const onSubmit = vi.fn();
    const { container, unmount } = render(
      <TicketForm onSubmit={onSubmit} onCancel={vi.fn()} />,
    );
    try {
      const q = within(container);
      // 200 content chars + whitespace on both sides → trimmed length == 200, should pass.
      const padded = '   ' + 'y'.repeat(200) + '   ';
      fireEvent.change(q.getByTestId('title-input'), { target: { value: padded } });
      fireEvent.change(q.getByTestId('description-input'), {
        target: { value: 'desc' },
      });
      fireEvent.click(q.getByTestId('submit-button'));

      expect(q.queryByTestId('title-error')).not.toBeInTheDocument();
      expect(onSubmit).toHaveBeenCalledTimes(1);
      expect(onSubmit.mock.calls[0][0].title).toBe('y'.repeat(200));
    } finally {
      unmount();
    }
  });
});
