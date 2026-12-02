/**
 * Focused integration tests for App's ticket detail view flow.
 *
 * Covers previously uncovered lines:
 *   - App.tsx:73-75  handleAddComment body (selected ticket exists)
 *   - App.tsx:90     selectedTicket ternary true branch
 *   - App.tsx:116    onClose callback passed to TicketDetail
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, within, fireEvent, cleanup } from '@testing-library/react';
import App from '../App';

beforeEach(() => {
  cleanup();
});

describe('App - ticket detail view', () => {
  it('clicking a ticket title opens the detail view', () => {
    const { container } = render(<App />);
    const q = within(container);

    const titleEl = q.getAllByTestId('ticket-title')[0];
    fireEvent.click(titleEl);

    expect(q.getByTestId('ticket-detail')).toBeInTheDocument();
    expect(q.queryByTestId('ticket-list')).not.toBeInTheDocument();
  });

  it('detail view shows the correct ticket title', () => {
    const { container } = render(<App />);
    const q = within(container);

    const cards = q.getAllByTestId('ticket-card');
    const firstTitle = within(cards[0]).getByTestId('ticket-title').textContent;
    fireEvent.click(within(cards[0]).getByTestId('ticket-title'));

    expect(q.getByTestId('detail-title').textContent).toBe(firstTitle);
  });

  it('close button in detail view returns to ticket list', () => {
    const { container } = render(<App />);
    const q = within(container);

    fireEvent.click(q.getAllByTestId('ticket-title')[0]);
    expect(q.getByTestId('ticket-detail')).toBeInTheDocument();

    fireEvent.click(q.getByTestId('detail-close-button'));

    expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();
    expect(q.getByTestId('ticket-list')).toBeInTheDocument();
  });

  it('submitting a comment in detail view adds it to the list', () => {
    const { container } = render(<App />);
    const q = within(container);

    fireEvent.click(q.getAllByTestId('ticket-title')[0]);

    const form = q.getByTestId('comment-form');
    fireEvent.change(within(form).getByTestId('comment-author-input'), {
      target: { value: 'Alice' },
    });
    fireEvent.change(within(form).getByTestId('comment-body-input'), {
      target: { value: 'Test comment body' },
    });
    fireEvent.click(within(form).getByTestId('comment-submit-button'));

    expect(q.getAllByTestId('comment-item')).toHaveLength(1);
    expect(q.getByTestId('comment-author').textContent).toBe('Alice');
    expect(q.getByTestId('comment-body').textContent).toBe('Test comment body');
  });

  it('deleting the selected ticket returns to the ticket list', () => {
    const { container } = render(<App />);
    const q = within(container);

    const cards = q.getAllByTestId('ticket-card');
    const firstCard = cards[0];
    const firstTicketId = firstCard.getAttribute('data-ticket-id')!;

    fireEvent.click(within(firstCard).getByTestId('ticket-title'));
    expect(q.getByTestId('ticket-detail')).toBeInTheDocument();

    // Go back and delete via delete button
    fireEvent.click(q.getByTestId('detail-close-button'));
    const updatedCards = q.getAllByTestId('ticket-card');
    const targetCard = updatedCards.find(c => c.getAttribute('data-ticket-id') === firstTicketId)!;
    fireEvent.click(within(targetCard).getByTestId('delete-button'));

    expect(q.getByTestId('ticket-list')).toBeInTheDocument();
    expect(q.queryAllByTestId('ticket-card').find(c => c.getAttribute('data-ticket-id') === firstTicketId)).toBeUndefined();
  });

  it('comments are scoped to their ticket — switching tickets shows different comments', () => {
    const { container } = render(<App />);
    const q = within(container);

    // Add comment to first ticket
    fireEvent.click(q.getAllByTestId('ticket-title')[0]);
    const form1 = q.getByTestId('comment-form');
    fireEvent.change(within(form1).getByTestId('comment-author-input'), { target: { value: 'Bob' } });
    fireEvent.change(within(form1).getByTestId('comment-body-input'), { target: { value: 'First ticket comment' } });
    fireEvent.click(within(form1).getByTestId('comment-submit-button'));
    expect(q.getAllByTestId('comment-item')).toHaveLength(1);

    // Close and open second ticket
    fireEvent.click(q.getByTestId('detail-close-button'));
    fireEvent.click(q.getAllByTestId('ticket-title')[1]);

    // Second ticket should have no comments
    expect(q.queryAllByTestId('comment-item')).toHaveLength(0);
  });
});
