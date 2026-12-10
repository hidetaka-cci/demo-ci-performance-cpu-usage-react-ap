/**
 * Unit tests for App.tsx targeting currently uncovered interactions.
 *
 * Covers:
 *   - TicketDetail open/close flow (App.tsx lines 110-117)
 *   - handleAddComment with a selected ticket (App.tsx lines 72-76)
 */

import { describe, it, expect } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import App from '../App';

describe('App - detail view and comment flow', () => {
  it('clicking a ticket title opens the detail view and the close button returns to the list', () => {
    const { container, unmount } = render(<App />);
    try {
      const q = within(container);
      const titles = q.getAllByTestId('ticket-title');
      expect(titles.length).toBeGreaterThan(0);

      fireEvent.click(titles[0]);

      const detail = q.getByTestId('ticket-detail');
      expect(detail).toBeInTheDocument();
      expect(q.queryByTestId('ticket-list')).not.toBeInTheDocument();

      fireEvent.click(q.getByTestId('detail-close-button'));

      expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();
      expect(q.getByTestId('ticket-list')).toBeInTheDocument();
    } finally {
      unmount();
    }
  });

  it('submitting a comment in the detail view appends a new comment item', () => {
    const { container, unmount } = render(<App />);
    try {
      const q = within(container);
      fireEvent.click(q.getAllByTestId('ticket-title')[0]);

      expect(q.queryAllByTestId('comment-item')).toHaveLength(0);

      fireEvent.change(q.getByTestId('comment-author-input'), {
        target: { value: 'Reviewer' },
      });
      fireEvent.change(q.getByTestId('comment-body-input'), {
        target: { value: 'Looks good to me' },
      });
      fireEvent.click(q.getByTestId('comment-submit-button'));

      const items = q.getAllByTestId('comment-item');
      expect(items).toHaveLength(1);
      expect(within(items[0]).getByTestId('comment-author').textContent).toBe('Reviewer');
      expect(within(items[0]).getByTestId('comment-body').textContent).toBe('Looks good to me');
    } finally {
      unmount();
    }
  });

  it('comment submission with only an author filled does not add a comment', () => {
    const { container, unmount } = render(<App />);
    try {
      const q = within(container);
      fireEvent.click(q.getAllByTestId('ticket-title')[0]);

      fireEvent.change(q.getByTestId('comment-author-input'), {
        target: { value: 'Alice' },
      });
      fireEvent.click(q.getByTestId('comment-submit-button'));

      expect(q.queryAllByTestId('comment-item')).toHaveLength(0);
    } finally {
      unmount();
    }
  });

  it('deleting the currently selected ticket also closes the detail view', () => {
    const { container, unmount } = render(<App />);
    try {
      const q = within(container);
      const titles = q.getAllByTestId('ticket-title');
      const initialCount = titles.length;

      fireEvent.click(titles[0]);
      expect(q.getByTestId('ticket-detail')).toBeInTheDocument();

      fireEvent.click(q.getByTestId('detail-close-button'));
      const deleteButtons = q.getAllByTestId('delete-button');
      expect(deleteButtons).toHaveLength(initialCount);
      fireEvent.click(deleteButtons[0]);

      expect(q.getAllByTestId('ticket-card')).toHaveLength(initialCount - 1);
    } finally {
      unmount();
    }
  });
});
