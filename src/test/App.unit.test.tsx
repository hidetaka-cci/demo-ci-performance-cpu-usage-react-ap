/**
 * Unit tests for App - covers the TicketDetail flow that PBT tests miss:
 *   - Lines 73-75: handleAddComment (only reachable when selectedTicketId is set)
 *   - Line 90:     selectedTicket lookup (requires selectedTicketId to be set)
 *   - Line 116:    onClose callback passed to TicketDetail
 */

import { describe, it, expect } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import App from '../App';

function renderApp() {
  const result = render(<App />);
  const q = within(result.container);
  return { ...result, q };
}

describe('App - ticket detail view', () => {
  it('shows TicketDetail and hides list when a ticket title is clicked', () => {
    const { q, unmount } = renderApp();
    try {
      const cards = q.getAllByTestId('ticket-card');
      fireEvent.click(within(cards[0]).getByTestId('ticket-title'));
      expect(q.getByTestId('ticket-detail')).toBeInTheDocument();
      expect(q.queryByTestId('ticket-list')).not.toBeInTheDocument();
    } finally {
      unmount();
    }
  });

  it('returns to list view when the Close button in TicketDetail is clicked', () => {
    const { q, unmount } = renderApp();
    try {
      // Open detail
      const cards = q.getAllByTestId('ticket-card');
      fireEvent.click(within(cards[0]).getByTestId('ticket-title'));
      expect(q.getByTestId('ticket-detail')).toBeInTheDocument();

      // Close detail
      fireEvent.click(q.getByTestId('detail-close-button'));
      expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();
      expect(q.getByTestId('ticket-list')).toBeInTheDocument();
    } finally {
      unmount();
    }
  });

  it('adds a comment when a valid comment is submitted in TicketDetail', () => {
    const { q, unmount } = renderApp();
    try {
      // Open detail view
      const cards = q.getAllByTestId('ticket-card');
      fireEvent.click(within(cards[0]).getByTestId('ticket-title'));

      const detail = q.getByTestId('ticket-detail');
      const dq = within(detail);

      // Submit a comment
      fireEvent.change(dq.getByTestId('comment-author-input'), { target: { value: 'Alice' } });
      fireEvent.change(dq.getByTestId('comment-body-input'), { target: { value: 'Looks good to me!' } });
      fireEvent.click(dq.getByTestId('comment-submit-button'));

      expect(dq.getByTestId('comment-item')).toBeInTheDocument();
      expect(dq.getByTestId('comment-author').textContent).toBe('Alice');
      expect(dq.getByTestId('comment-body').textContent).toBe('Looks good to me!');
    } finally {
      unmount();
    }
  });

  it('detail view title matches the clicked ticket', () => {
    const { q, unmount } = renderApp();
    try {
      const cards = q.getAllByTestId('ticket-card');
      const expectedTitle = within(cards[0]).getByTestId('ticket-title').textContent;
      fireEvent.click(within(cards[0]).getByTestId('ticket-title'));

      expect(q.getByTestId('detail-title').textContent).toBe(expectedTitle);
    } finally {
      unmount();
    }
  });

  it('does not add a comment when author is empty', () => {
    const { q, unmount } = renderApp();
    try {
      const cards = q.getAllByTestId('ticket-card');
      fireEvent.click(within(cards[0]).getByTestId('ticket-title'));

      const detail = q.getByTestId('ticket-detail');
      const dq = within(detail);

      // Submit with empty author
      fireEvent.change(dq.getByTestId('comment-body-input'), { target: { value: 'Some comment' } });
      fireEvent.click(dq.getByTestId('comment-submit-button'));

      expect(dq.queryByTestId('comment-item')).not.toBeInTheDocument();
    } finally {
      unmount();
    }
  });
});
