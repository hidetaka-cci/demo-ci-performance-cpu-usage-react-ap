import { describe, it, expect } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import App from '../App';

describe('App - ticket detail view', () => {
  it('clicking a ticket title shows the detail view and hides the ticket list', () => {
    const { container } = render(<App />);
    const q = within(container);

    expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();
    expect(q.getByTestId('ticket-list')).toBeInTheDocument();

    fireEvent.click(q.getAllByTestId('ticket-title')[0]);

    expect(q.getByTestId('ticket-detail')).toBeInTheDocument();
    expect(q.queryByTestId('ticket-list')).not.toBeInTheDocument();
  });

  it('clicking the Back button closes the detail view and restores the ticket list', () => {
    const { container } = render(<App />);
    const q = within(container);

    fireEvent.click(q.getAllByTestId('ticket-title')[0]);
    expect(q.getByTestId('ticket-detail')).toBeInTheDocument();

    fireEvent.click(q.getByTestId('detail-close-button'));

    expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();
    expect(q.getByTestId('ticket-list')).toBeInTheDocument();
  });

  it('adding a valid comment through the detail view renders the new comment', () => {
    const { container } = render(<App />);
    const q = within(container);

    fireEvent.click(q.getAllByTestId('ticket-title')[0]);

    fireEvent.change(q.getByTestId('comment-author-input'), { target: { value: 'Alice' } });
    fireEvent.change(q.getByTestId('comment-body-input'), { target: { value: 'Looking into this now.' } });
    fireEvent.click(q.getByTestId('comment-submit-button'));

    expect(q.getByTestId('comment-author')).toHaveTextContent('Alice');
    expect(q.getByTestId('comment-body')).toHaveTextContent('Looking into this now.');
  });
});
