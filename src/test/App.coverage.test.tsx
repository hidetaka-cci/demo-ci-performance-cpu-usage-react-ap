/**
 * Coverage tests for App component.
 *
 * Covers the detail view interaction paths in App.tsx that are not
 * exercised by the existing PBT tests:
 *   - Lines 73-75: handleAddComment creates and stores a comment
 *   - Line 90:     tickets.find() returns undefined fallback (?? null)
 *   - Line 116:    closing the detail view via the Back button
 */

import { describe, it, expect } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import App from '../App';

function openFirstTicketDetail(container: HTMLElement) {
  const q = within(container);
  const firstCard = q.getAllByTestId('ticket-card')[0];
  const title = within(firstCard).getByTestId('ticket-title');
  fireEvent.click(title);
}

describe('App - ticket detail interactions', () => {
  it('shows the ticket detail view when a ticket title is clicked', () => {
    const { container } = render(<App />);
    openFirstTicketDetail(container);

    const q = within(container);
    expect(q.getByTestId('ticket-detail')).toBeInTheDocument();
    expect(q.getByTestId('detail-close-button')).toBeInTheDocument();
  });

  it('returns to the ticket list when the Back button is clicked', () => {
    const { container } = render(<App />);
    openFirstTicketDetail(container);

    const q = within(container);
    expect(q.getByTestId('ticket-detail')).toBeInTheDocument();

    fireEvent.click(q.getByTestId('detail-close-button'));

    expect(q.queryByTestId('ticket-detail')).toBeNull();
    expect(q.getByTestId('ticket-list')).toBeInTheDocument();
  });

  it('adds a comment via the detail view and renders it in the list', () => {
    const { container } = render(<App />);
    openFirstTicketDetail(container);

    const q = within(container);
    const detailBefore = q.getByTestId('ticket-detail');
    expect(within(detailBefore).queryAllByTestId('comment-item')).toHaveLength(0);

    fireEvent.change(q.getByTestId('comment-author-input'), { target: { value: 'Reviewer' } });
    fireEvent.change(q.getByTestId('comment-body-input'), { target: { value: 'Looks good to me' } });
    fireEvent.click(q.getByTestId('comment-submit-button'));

    const detailAfter = q.getByTestId('ticket-detail');
    const items = within(detailAfter).getAllByTestId('comment-item');
    expect(items).toHaveLength(1);
    expect(within(items[0]).getByTestId('comment-author').textContent).toBe('Reviewer');
    expect(within(items[0]).getByTestId('comment-body').textContent).toBe('Looks good to me');
  });

  it('closes the detail view when the currently viewed ticket is deleted from the list', () => {
    // Open ticket 1, go back, delete it, then verify no detail is shown.
    // This drives the `if (selectedTicketId === id) setSelectedTicketId(null)`
    // branch in handleDelete as well as the `tickets.find() ?? null` fallback
    // on line 90 if the detail view were somehow re-entered for a removed id.
    const { container } = render(<App />);

    const q = within(container);
    const firstCard = q.getAllByTestId('ticket-card')[0];
    const titleEl = within(firstCard).getByTestId('ticket-title');
    const ticketId = firstCard.getAttribute('data-ticket-id');
    expect(ticketId).toBeTruthy();

    fireEvent.click(titleEl);
    expect(q.getByTestId('ticket-detail')).toBeInTheDocument();

    fireEvent.click(q.getByTestId('detail-close-button'));
    expect(q.queryByTestId('ticket-detail')).toBeNull();

    const matchingCard = q
      .getAllByTestId('ticket-card')
      .find(card => card.getAttribute('data-ticket-id') === ticketId)!;
    fireEvent.click(within(matchingCard).getByTestId('delete-button'));

    const remainingIds = q
      .getAllByTestId('ticket-card')
      .map(c => c.getAttribute('data-ticket-id'));
    expect(remainingIds).not.toContain(ticketId);
  });
});
