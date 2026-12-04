/**
 * Integration tests for App - ticket detail view flow
 *
 * These tests cover the branch in App.tsx where a ticket is selected
 * and the TicketDetail component is shown instead of the list view.
 * This includes: ticket selection, detail rendering, close, and comment adding.
 */

import { describe, it, expect } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import App from '../App';

describe('App - ticket detail view', () => {
  it('clicking a ticket title shows detail view and hides list view', () => {
    const { container } = render(<App />);
    const q = within(container);

    expect(q.getByTestId('ticket-list')).toBeInTheDocument();
    expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();

    const cards = q.getAllByTestId('ticket-card');
    fireEvent.click(within(cards[0]).getByTestId('ticket-title'));

    expect(q.getByTestId('ticket-detail')).toBeInTheDocument();
    expect(q.queryByTestId('ticket-list')).not.toBeInTheDocument();
  });

  it('detail view displays the correct ticket title and description', () => {
    const { container } = render(<App />);
    const q = within(container);

    const cards = q.getAllByTestId('ticket-card');
    const expectedTitle = within(cards[0]).getByTestId('ticket-title').textContent;
    const expectedDesc = within(cards[0]).getByTestId('ticket-description').textContent;

    fireEvent.click(within(cards[0]).getByTestId('ticket-title'));

    expect(q.getByTestId('detail-title').textContent).toBe(expectedTitle);
    expect(q.getByTestId('detail-description').textContent).toBe(expectedDesc);
  });

  it('close button returns to list view from detail view', () => {
    const { container } = render(<App />);
    const q = within(container);

    const cards = q.getAllByTestId('ticket-card');
    fireEvent.click(within(cards[0]).getByTestId('ticket-title'));
    expect(q.getByTestId('ticket-detail')).toBeInTheDocument();

    fireEvent.click(q.getByTestId('detail-close-button'));

    expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();
    expect(q.getByTestId('ticket-list')).toBeInTheDocument();
  });

  it('adding a comment through App increases comment count in detail view', () => {
    const { container } = render(<App />);
    const q = within(container);

    const cards = q.getAllByTestId('ticket-card');
    fireEvent.click(within(cards[0]).getByTestId('ticket-title'));

    const detail = q.getByTestId('ticket-detail');
    expect(within(detail).queryAllByTestId('comment-item')).toHaveLength(0);

    const form = within(detail).getByTestId('comment-form');
    fireEvent.change(within(form).getByTestId('comment-author-input'), {
      target: { value: 'Alice' },
    });
    fireEvent.change(within(form).getByTestId('comment-body-input'), {
      target: { value: 'This is a test comment.' },
    });
    fireEvent.click(within(form).getByTestId('comment-submit-button'));

    expect(within(detail).getAllByTestId('comment-item')).toHaveLength(1);
    expect(within(detail).getByTestId('comment-author').textContent).toBe('Alice');
    expect(within(detail).getByTestId('comment-body').textContent).toBe(
      'This is a test comment.'
    );
  });

  it('comments are scoped to the selected ticket and not shared across tickets', () => {
    const { container } = render(<App />);
    const q = within(container);

    const cards = q.getAllByTestId('ticket-card');

    // Open first ticket and add a comment
    fireEvent.click(within(cards[0]).getByTestId('ticket-title'));
    const form1 = within(q.getByTestId('comment-form')).getByTestId('comment-author-input');
    fireEvent.change(form1, { target: { value: 'Bob' } });
    fireEvent.change(
      within(q.getByTestId('comment-form')).getByTestId('comment-body-input'),
      { target: { value: 'Comment on first ticket' } }
    );
    fireEvent.click(
      within(q.getByTestId('comment-form')).getByTestId('comment-submit-button')
    );
    expect(within(q.getByTestId('ticket-detail')).getAllByTestId('comment-item')).toHaveLength(1);

    // Close and open second ticket
    fireEvent.click(q.getByTestId('detail-close-button'));
    const refreshedCards = q.getAllByTestId('ticket-card');
    fireEvent.click(within(refreshedCards[1]).getByTestId('ticket-title'));

    // Second ticket should have no comments
    expect(within(q.getByTestId('ticket-detail')).queryAllByTestId('comment-item')).toHaveLength(0);
  });

  it('detail view shows comment form with submit button', () => {
    const { container } = render(<App />);
    const q = within(container);

    const cards = q.getAllByTestId('ticket-card');
    fireEvent.click(within(cards[0]).getByTestId('ticket-title'));

    const detail = q.getByTestId('ticket-detail');
    expect(within(detail).getByTestId('comment-form')).toBeInTheDocument();
    expect(within(detail).getByTestId('comment-submit-button')).toBeInTheDocument();
  });

  it('submitting comment with empty author does not add a comment', () => {
    const { container } = render(<App />);
    const q = within(container);

    const cards = q.getAllByTestId('ticket-card');
    fireEvent.click(within(cards[0]).getByTestId('ticket-title'));

    const detail = q.getByTestId('ticket-detail');
    const form = within(detail).getByTestId('comment-form');
    // Only fill body, leave author empty
    fireEvent.change(within(form).getByTestId('comment-body-input'), {
      target: { value: 'Some comment body' },
    });
    fireEvent.click(within(form).getByTestId('comment-submit-button'));

    expect(within(detail).queryAllByTestId('comment-item')).toHaveLength(0);
  });
});
