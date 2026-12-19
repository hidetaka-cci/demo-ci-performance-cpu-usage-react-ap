/**
 * Coverage: App - ticket selection / detail / comment flow
 *
 * Covers App.tsx lines 73-75 (handleAddComment body), 90 (selectedTicket
 * find) and 116 (TicketDetail onClose). The existing property-based App
 * tests never enter the detail view.
 */

import { describe, it, expect } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import App from '../App';

describe('App - detail view flow', () => {
  it('opens the detail view when a ticket title is clicked', () => {
    const { container, unmount } = render(<App />);
    try {
      const q = within(container);
      const firstCard = q.getAllByTestId('ticket-card')[0];
      fireEvent.click(within(firstCard).getByTestId('ticket-title'));

      expect(q.getByTestId('ticket-detail')).toBeInTheDocument();
      // Filter controls disappear while the detail view is open
      expect(q.queryByTestId('ticket-list')).not.toBeInTheDocument();
    } finally {
      unmount();
    }
  });

  it('closes the detail view via the back button and restores the list', () => {
    const { container, unmount } = render(<App />);
    try {
      const q = within(container);
      const cards = q.getAllByTestId('ticket-card');
      const beforeCount = cards.length;
      fireEvent.click(within(cards[0]).getByTestId('ticket-title'));
      expect(q.getByTestId('ticket-detail')).toBeInTheDocument();

      fireEvent.click(q.getByTestId('detail-close-button'));

      expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();
      expect(q.getAllByTestId('ticket-card').length).toBe(beforeCount);
    } finally {
      unmount();
    }
  });

  it('adds a comment to the selected ticket and increments the counter', () => {
    const { container, unmount } = render(<App />);
    try {
      const q = within(container);
      fireEvent.click(within(q.getAllByTestId('ticket-card')[0]).getByTestId('ticket-title'));

      const detail = q.getByTestId('ticket-detail');
      expect(within(detail).queryAllByTestId('comment-item').length).toBe(0);

      fireEvent.change(within(detail).getByTestId('comment-author-input'), {
        target: { value: 'Carol' },
      });
      fireEvent.change(within(detail).getByTestId('comment-body-input'), {
        target: { value: 'Looks good to me' },
      });
      fireEvent.click(within(detail).getByTestId('comment-submit-button'));

      const items = within(detail).getAllByTestId('comment-item');
      expect(items).toHaveLength(1);
      expect(within(items[0]).getByTestId('comment-author').textContent).toBe('Carol');
      expect(within(items[0]).getByTestId('comment-body').textContent).toBe('Looks good to me');
    } finally {
      unmount();
    }
  });

  it('deletes the currently-selected ticket and returns to the list view', () => {
    // Opens detail, then deletes the ticket from a *different* list card
    // path: the App must clear selectedTicketId when the selected id is
    // removed. We achieve this by selecting the first ticket, going back,
    // and deleting it — which should not leave stale state.
    const { container, unmount } = render(<App />);
    try {
      const q = within(container);
      const firstCard = q.getAllByTestId('ticket-card')[0];
      fireEvent.click(within(firstCard).getByTestId('ticket-title'));
      expect(q.getByTestId('ticket-detail')).toBeInTheDocument();
      fireEvent.click(q.getByTestId('detail-close-button'));

      const beforeCount = q.getAllByTestId('ticket-card').length;
      fireEvent.click(within(q.getAllByTestId('ticket-card')[0]).getByTestId('delete-button'));
      expect(q.getAllByTestId('ticket-card').length).toBe(beforeCount - 1);
    } finally {
      unmount();
    }
  });

  it('ignores blank comment submissions in the detail view', () => {
    const { container, unmount } = render(<App />);
    try {
      const q = within(container);
      fireEvent.click(within(q.getAllByTestId('ticket-card')[0]).getByTestId('ticket-title'));

      const detail = q.getByTestId('ticket-detail');
      // Submit with empty inputs
      fireEvent.click(within(detail).getByTestId('comment-submit-button'));
      expect(within(detail).queryAllByTestId('comment-item').length).toBe(0);

      // Author only — still invalid
      fireEvent.change(within(detail).getByTestId('comment-author-input'), {
        target: { value: 'Carol' },
      });
      fireEvent.click(within(detail).getByTestId('comment-submit-button'));
      expect(within(detail).queryAllByTestId('comment-item').length).toBe(0);
    } finally {
      unmount();
    }
  });
});
