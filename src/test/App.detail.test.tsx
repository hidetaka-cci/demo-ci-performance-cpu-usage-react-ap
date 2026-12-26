import { describe, it, expect } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import App from '../App';

describe('App - detail view and comment flow', () => {
  it('clicking a ticket title opens the detail view', () => {
    const { container } = render(<App />);
    const q = within(container);

    const firstTitle = q.getAllByTestId('ticket-title')[0];
    fireEvent.click(firstTitle);

    expect(q.getByTestId('ticket-detail')).toBeInTheDocument();
    expect(q.getByTestId('detail-title')).toBeInTheDocument();
    expect(q.queryByTestId('ticket-list')).toBeNull();
  });

  it('clicking Back on the detail view returns to the list and clears selection', () => {
    const { container } = render(<App />);
    const q = within(container);

    fireEvent.click(q.getAllByTestId('ticket-title')[0]);
    expect(q.getByTestId('ticket-detail')).toBeInTheDocument();

    fireEvent.click(q.getByTestId('detail-close-button'));

    expect(q.queryByTestId('ticket-detail')).toBeNull();
    expect(q.getByTestId('ticket-list')).toBeInTheDocument();
  });

  it('submitting a comment adds it to the detail view', () => {
    const { container } = render(<App />);
    const q = within(container);

    fireEvent.click(q.getAllByTestId('ticket-title')[0]);
    expect(q.getByTestId('ticket-detail')).toBeInTheDocument();

    fireEvent.change(q.getByTestId('comment-author-input'), { target: { value: 'Carol' } });
    fireEvent.change(q.getByTestId('comment-body-input'), { target: { value: 'Looking into this.' } });
    fireEvent.click(q.getByTestId('comment-submit-button'));

    const items = q.getAllByTestId('comment-item');
    expect(items).toHaveLength(1);
    expect(q.getByTestId('comment-author').textContent).toBe('Carol');
    expect(q.getByTestId('comment-body').textContent).toBe('Looking into this.');
  });

  it('deleting the currently selected ticket clears the selection and returns to the list', () => {
    const { container } = render(<App />);
    const q = within(container);

    const firstCard = q.getAllByTestId('ticket-card')[0];
    const ticketId = firstCard.getAttribute('data-ticket-id');
    expect(ticketId).toBeTruthy();

    fireEvent.click(within(firstCard).getByTestId('ticket-title'));
    expect(q.getByTestId('ticket-detail')).toBeInTheDocument();

    fireEvent.click(q.getByTestId('detail-close-button'));

    const stillThere = q.getAllByTestId('ticket-card').find(
      (el) => el.getAttribute('data-ticket-id') === ticketId,
    );
    expect(stillThere).toBeTruthy();
    fireEvent.click(within(stillThere!).getByTestId('delete-button'));

    const remaining = q.getAllByTestId('ticket-card').find(
      (el) => el.getAttribute('data-ticket-id') === ticketId,
    );
    expect(remaining).toBeUndefined();
  });
});
