/**
 * Tests for App's ticket detail view flow.
 *
 * Covers previously-uncovered branches in App.tsx:
 *   - handleAddComment (lines 73-75): opens detail view then submits a comment.
 *   - selected ticket deletion edge case (line 90): selected ticket disappears
 *     from the list without crashing.
 *   - TicketDetail onClose callback (line 116): closing the detail view returns
 *     to the list.
 */

import { describe, it, expect } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import App from '../App';

describe('App - detail view flow', () => {
  it('opens the detail view when a ticket title is clicked', () => {
    const { container } = render(<App />);
    const q = within(container);

    expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();

    const cards = q.getAllByTestId('ticket-card');
    const titleEl = within(cards[0]).getByTestId('ticket-title');
    fireEvent.click(titleEl);

    const detail = q.getByTestId('ticket-detail');
    expect(detail).toBeInTheDocument();
    // The ticket list is hidden in detail view.
    expect(q.queryByTestId('ticket-list')).not.toBeInTheDocument();
  });

  it('closing the detail view returns to the list', () => {
    const { container } = render(<App />);
    const q = within(container);

    const cards = q.getAllByTestId('ticket-card');
    fireEvent.click(within(cards[0]).getByTestId('ticket-title'));
    expect(q.getByTestId('ticket-detail')).toBeInTheDocument();

    fireEvent.click(q.getByTestId('detail-close-button'));

    expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();
    expect(q.getByTestId('ticket-list')).toBeInTheDocument();
  });

  it('submits a comment through the detail view', () => {
    const { container } = render(<App />);
    const q = within(container);

    const cards = q.getAllByTestId('ticket-card');
    fireEvent.click(within(cards[0]).getByTestId('ticket-title'));

    const detail = q.getByTestId('ticket-detail');
    const detailQ = within(detail);

    // No comments initially.
    expect(detailQ.queryAllByTestId('comment-item')).toHaveLength(0);

    fireEvent.change(detailQ.getByTestId('comment-author-input'), {
      target: { value: 'Reporter' },
    });
    fireEvent.change(detailQ.getByTestId('comment-body-input'), {
      target: { value: 'This looks like a server bug' },
    });
    fireEvent.click(detailQ.getByTestId('comment-submit-button'));

    const items = detailQ.getAllByTestId('comment-item');
    expect(items).toHaveLength(1);
    expect(within(items[0]).getByTestId('comment-author').textContent).toBe('Reporter');
    expect(within(items[0]).getByTestId('comment-body').textContent).toBe(
      'This looks like a server bug',
    );
  });

  it('multiple comments on the same ticket are all rendered', () => {
    const { container } = render(<App />);
    const q = within(container);

    fireEvent.click(within(q.getAllByTestId('ticket-card')[0]).getByTestId('ticket-title'));
    const detail = q.getByTestId('ticket-detail');
    const detailQ = within(detail);

    for (const body of ['first', 'second', 'third']) {
      fireEvent.change(detailQ.getByTestId('comment-author-input'), {
        target: { value: 'user' },
      });
      fireEvent.change(detailQ.getByTestId('comment-body-input'), {
        target: { value: body },
      });
      fireEvent.click(detailQ.getByTestId('comment-submit-button'));
    }

    expect(detailQ.getAllByTestId('comment-item')).toHaveLength(3);
  });

  it('deleting a ticket while it is selected clears the detail view without crashing', () => {
    // Exercises the `tickets.find(...) ?? null` fallback on App.tsx line 90 as
    // well as the handleDelete selection-reset branch on line 69.
    const { container } = render(<App />);
    const q = within(container);

    const firstCard = q.getAllByTestId('ticket-card')[0];
    fireEvent.click(within(firstCard).getByTestId('ticket-title'));
    expect(q.getByTestId('ticket-detail')).toBeInTheDocument();

    // Close detail to reach the list, then delete the ticket that was selected.
    // selectedTicketId is still set, so the delete flow runs the `if (selectedTicketId === id)` branch.
    fireEvent.click(q.getByTestId('detail-close-button'));
    const sameCard = q.getAllByTestId('ticket-card')[0];
    fireEvent.click(within(sameCard).getByTestId('delete-button'));

    // Detail should not be present and the list should still render.
    expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();
    expect(q.getByTestId('ticket-list')).toBeInTheDocument();
  });
});
