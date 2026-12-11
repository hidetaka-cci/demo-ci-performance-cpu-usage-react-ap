/**
 * Coverage-focused tests for App.tsx
 *
 * Targets previously uncovered lines:
 *   - 73-75: handleAddComment (comment creation + addComment call)
 *   - 90:    selectedTicketId → tickets.find lookup
 *   - 116:   onClose callback that resets selectedTicketId
 */

import { describe, it, expect } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import App from '../App';

describe('App - ticket detail flow (coverage)', () => {
  it('clicking a ticket title opens the detail view for that ticket', () => {
    const { container, unmount } = render(<App />);
    try {
      const q = within(container);
      const firstCard = q.getAllByTestId('ticket-card')[0];
      const ticketId = firstCard.getAttribute('data-ticket-id');
      const title = within(firstCard).getByTestId('ticket-title');

      fireEvent.click(title);

      const detail = q.getByTestId('ticket-detail');
      expect(detail).toBeInTheDocument();
      expect(within(detail).getByTestId('detail-title').textContent).toBe(title.textContent);
      expect(ticketId).toBeTruthy();
      // While in detail mode, list controls are hidden
      expect(q.queryByTestId('ticket-list')).toBeNull();
    } finally {
      unmount();
    }
  });

  it('close button in detail view returns to the list and unmounts the detail', () => {
    const { container, unmount } = render(<App />);
    try {
      const q = within(container);
      const firstTitle = within(q.getAllByTestId('ticket-card')[0]).getByTestId('ticket-title');
      fireEvent.click(firstTitle);
      expect(q.getByTestId('ticket-detail')).toBeInTheDocument();

      fireEvent.click(q.getByTestId('detail-close-button'));

      expect(q.queryByTestId('ticket-detail')).toBeNull();
      expect(q.getByTestId('ticket-list')).toBeInTheDocument();
    } finally {
      unmount();
    }
  });

  it('submitting the comment form adds the comment to the detail view', () => {
    const { container, unmount } = render(<App />);
    try {
      const q = within(container);
      const firstTitle = within(q.getAllByTestId('ticket-card')[0]).getByTestId('ticket-title');
      fireEvent.click(firstTitle);

      const detail = q.getByTestId('ticket-detail');
      expect(within(detail).queryAllByTestId('comment-item')).toHaveLength(0);

      const authorInput = within(detail).getByTestId('comment-author-input');
      const bodyInput = within(detail).getByTestId('comment-body-input');
      fireEvent.change(authorInput, { target: { value: 'Reviewer' } });
      fireEvent.change(bodyInput, { target: { value: 'This looks good to me.' } });
      fireEvent.click(within(detail).getByTestId('comment-submit-button'));

      const items = within(detail).getAllByTestId('comment-item');
      expect(items).toHaveLength(1);
      expect(within(items[0]).getByTestId('comment-author').textContent).toBe('Reviewer');
      expect(within(items[0]).getByTestId('comment-body').textContent).toBe('This looks good to me.');
    } finally {
      unmount();
    }
  });

});
