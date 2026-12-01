/**
 * Integration tests for App ticket detail navigation
 *
 * Covers code paths not exercised by App.pbt.test.tsx:
 *   - App.tsx lines 73-75  : handleAddComment body
 *   - App.tsx line 90      : selectedTicket truthy branch
 *   - App.tsx line 116     : onClose arrow function inside TicketDetail JSX
 *   - TicketCard.tsx line 79: onSelect?.() title click handler
 */

import { describe, it, expect } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import App from '../App';

describe('App - ticket detail navigation', () => {
  it('clicking a ticket title shows the TicketDetail view and hides the list', () => {
    const { container, unmount } = render(<App />);
    try {
      const q = within(container);
      expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();

      const cards = q.getAllByTestId('ticket-card');
      fireEvent.click(within(cards[0]).getByTestId('ticket-title'));

      expect(q.getByTestId('ticket-detail')).toBeInTheDocument();
      expect(q.queryByTestId('ticket-list')).not.toBeInTheDocument();
    } finally {
      unmount();
    }
  });

  it('detail view displays the correct ticket title and description', () => {
    const { container, unmount } = render(<App />);
    try {
      const q = within(container);
      const cards = q.getAllByTestId('ticket-card');
      const expectedTitle = within(cards[0]).getByTestId('ticket-title').textContent;
      const expectedDesc = within(cards[0]).getByTestId('ticket-description').textContent;

      fireEvent.click(within(cards[0]).getByTestId('ticket-title'));

      expect(q.getByTestId('detail-title').textContent).toBe(expectedTitle);
      expect(q.getByTestId('detail-description').textContent).toBe(expectedDesc);
    } finally {
      unmount();
    }
  });

  it('clicking the back button in detail view returns to the ticket list', () => {
    const { container, unmount } = render(<App />);
    try {
      const q = within(container);
      fireEvent.click(within(q.getAllByTestId('ticket-card')[0]).getByTestId('ticket-title'));
      expect(q.getByTestId('ticket-detail')).toBeInTheDocument();

      fireEvent.click(q.getByTestId('detail-close-button'));

      expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();
      expect(q.getByTestId('ticket-list')).toBeInTheDocument();
    } finally {
      unmount();
    }
  });

  it('adding a comment in detail view persists the comment in the list', () => {
    const { container, unmount } = render(<App />);
    try {
      const q = within(container);
      fireEvent.click(within(q.getAllByTestId('ticket-card')[0]).getByTestId('ticket-title'));

      const form = q.getByTestId('comment-form');
      fireEvent.change(within(form).getByTestId('comment-author-input'), {
        target: { value: 'Alice' },
      });
      fireEvent.change(within(form).getByTestId('comment-body-input'), {
        target: { value: 'Looks good to me' },
      });
      fireEvent.click(within(form).getByTestId('comment-submit-button'));

      const items = q.getAllByTestId('comment-item');
      expect(items).toHaveLength(1);
      expect(within(items[0]).getByTestId('comment-author').textContent).toBe('Alice');
      expect(within(items[0]).getByTestId('comment-body').textContent).toBe('Looks good to me');
    } finally {
      unmount();
    }
  });

  it('adding multiple comments accumulates them in the detail view', () => {
    const { container, unmount } = render(<App />);
    try {
      const q = within(container);
      fireEvent.click(within(q.getAllByTestId('ticket-card')[0]).getByTestId('ticket-title'));

      const submitComment = (author: string, body: string) => {
        const form = q.getByTestId('comment-form');
        fireEvent.change(within(form).getByTestId('comment-author-input'), {
          target: { value: author },
        });
        fireEvent.change(within(form).getByTestId('comment-body-input'), {
          target: { value: body },
        });
        fireEvent.click(within(form).getByTestId('comment-submit-button'));
      };

      submitComment('Alice', 'First comment');
      submitComment('Bob', 'Second comment');

      expect(q.getAllByTestId('comment-item')).toHaveLength(2);
    } finally {
      unmount();
    }
  });

  it('submitting comment with empty author field does not add a comment', () => {
    const { container, unmount } = render(<App />);
    try {
      const q = within(container);
      fireEvent.click(within(q.getAllByTestId('ticket-card')[0]).getByTestId('ticket-title'));

      const form = q.getByTestId('comment-form');
      // Leave author empty, fill only body
      fireEvent.change(within(form).getByTestId('comment-body-input'), {
        target: { value: 'Some body' },
      });
      fireEvent.click(within(form).getByTestId('comment-submit-button'));

      expect(q.queryAllByTestId('comment-item')).toHaveLength(0);
    } finally {
      unmount();
    }
  });

  it('each ticket navigates to its own detail view', () => {
    const { container, unmount } = render(<App />);
    try {
      const q = within(container);
      const cards = q.getAllByTestId('ticket-card');
      expect(cards.length).toBeGreaterThanOrEqual(2);

      // Click first ticket
      const firstTitle = within(cards[0]).getByTestId('ticket-title').textContent;
      fireEvent.click(within(cards[0]).getByTestId('ticket-title'));
      expect(q.getByTestId('detail-title').textContent).toBe(firstTitle);

      // Go back and click second ticket
      fireEvent.click(q.getByTestId('detail-close-button'));
      const updatedCards = q.getAllByTestId('ticket-card');
      const secondTitle = within(updatedCards[1]).getByTestId('ticket-title').textContent;
      fireEvent.click(within(updatedCards[1]).getByTestId('ticket-title'));
      expect(q.getByTestId('detail-title').textContent).toBe(secondTitle);
    } finally {
      unmount();
    }
  });
});
