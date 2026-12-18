/**
 * Unit tests for App detail-view interactions.
 *
 * Covers:
 *  - App.tsx lines 73-75 (handleAddComment success path)
 *  - App.tsx line 90 (selectedTicket resolves to a real ticket when
 *    selectedTicketId is set)
 *  - App.tsx line 116 (onClose clears selectedTicketId)
 */

import { describe, it, expect } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import App from '../App';

function openFirstTicketDetail(container: HTMLElement) {
  const titles = within(container).getAllByTestId('ticket-title');
  fireEvent.click(titles[0]);
}

describe('App - detail view flow', () => {
  it('clicking a ticket title opens the detail view and hides the list', () => {
    const { container } = render(<App />);
    expect(within(container).queryByTestId('ticket-detail')).toBeNull();

    openFirstTicketDetail(container);

    expect(within(container).getByTestId('ticket-detail')).toBeInTheDocument();
    expect(within(container).queryByTestId('ticket-list')).toBeNull();
  });

  it('clicking Back on the detail view returns to the list', () => {
    const { container } = render(<App />);
    openFirstTicketDetail(container);

    fireEvent.click(within(container).getByTestId('detail-close-button'));

    expect(within(container).queryByTestId('ticket-detail')).toBeNull();
    expect(within(container).getByTestId('ticket-list')).toBeInTheDocument();
  });

  it('adds a comment from the detail view and renders it', () => {
    const { container } = render(<App />);
    openFirstTicketDetail(container);
    const q = within(container);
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
    expect(q.getByTestId('comment-author').textContent).toBe('Reviewer');
    expect(q.getByTestId('comment-body').textContent).toBe('Looks good to me');
  });

  it('a newly-added comment is scoped to the ticket it was added on', () => {
    const { container } = render(<App />);
    const q = within(container);

    // Add a comment to the first ticket.
    const firstId = q.getAllByTestId('ticket-card')[0].getAttribute('data-ticket-id');
    openFirstTicketDetail(container);
    fireEvent.change(q.getByTestId('comment-author-input'), {
      target: { value: 'Alice' },
    });
    fireEvent.change(q.getByTestId('comment-body-input'), {
      target: { value: 'First comment' },
    });
    fireEvent.click(q.getByTestId('comment-submit-button'));
    expect(q.getAllByTestId('comment-item')).toHaveLength(1);

    // Close and open a different ticket — it should show no comments.
    fireEvent.click(q.getByTestId('detail-close-button'));
    const cards = q.getAllByTestId('ticket-card');
    const otherCard = cards.find(
      c => c.getAttribute('data-ticket-id') !== firstId
    )!;
    fireEvent.click(within(otherCard).getByTestId('ticket-title'));
    expect(q.queryAllByTestId('comment-item')).toHaveLength(0);
  });
});
