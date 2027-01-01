/**
 * Coverage tests for App.tsx detail / comment / close flow.
 *
 * Targets uncovered branches in src/App.tsx:
 *   - handleAddComment body (lines 73-75)
 *   - selectedTicket lookup branch (line 90)
 *   - TicketDetail onClose callback (line 116)
 *
 * These are example-based tests (no fast-check) so the flows run once and
 * exercise the specific state transitions deterministically.
 */

import { describe, it, expect } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import App from '../App';

describe('App - ticket detail and comment flow', () => {
  it('チケットタイトルをクリックすると TicketDetail が表示される', () => {
    const { unmount, container } = render(<App />);
    try {
      const q = within(container);
      const firstTitle = q.getAllByTestId('ticket-title')[0];
      fireEvent.click(firstTitle);
      expect(q.getByTestId('ticket-detail')).toBeInTheDocument();
      expect(q.queryByTestId('ticket-list')).not.toBeInTheDocument();
    } finally {
      unmount();
    }
  });

  it('TicketDetail の Close ボタンでリスト表示に戻る', () => {
    const { unmount, container } = render(<App />);
    try {
      const q = within(container);
      fireEvent.click(q.getAllByTestId('ticket-title')[0]);
      expect(q.getByTestId('ticket-detail')).toBeInTheDocument();

      fireEvent.click(q.getByTestId('detail-close-button'));
      expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();
      expect(q.getByTestId('ticket-list')).toBeInTheDocument();
    } finally {
      unmount();
    }
  });

  it('有効な author/body でコメントを投稿すると一覧に追加される', () => {
    const { unmount, container } = render(<App />);
    try {
      const q = within(container);
      fireEvent.click(q.getAllByTestId('ticket-title')[0]);

      const author = q.getByTestId('comment-author-input');
      const body = q.getByTestId('comment-body-input');
      fireEvent.change(author, { target: { value: 'Reviewer' } });
      fireEvent.change(body, { target: { value: 'Looks good to me' } });
      fireEvent.click(q.getByTestId('comment-submit-button'));

      const items = q.getAllByTestId('comment-item');
      expect(items).toHaveLength(1);
      expect(q.getByTestId('comment-author')).toHaveTextContent('Reviewer');
      expect(q.getByTestId('comment-body')).toHaveTextContent('Looks good to me');
    } finally {
      unmount();
    }
  });

  it('選択中のチケットを削除するとリストに戻り、そのチケットは消える', () => {
    const { unmount, container } = render(<App />);
    try {
      const q = within(container);
      const firstCard = q.getAllByTestId('ticket-card')[0];
      const targetId = firstCard.getAttribute('data-ticket-id');
      expect(targetId).toBeTruthy();

      const firstTitle = within(firstCard).getByTestId('ticket-title');
      fireEvent.click(firstTitle);
      expect(q.getByTestId('ticket-detail')).toBeInTheDocument();

      // Close detail, then delete that ticket from the list.
      fireEvent.click(q.getByTestId('detail-close-button'));
      const cardAfterClose = container.querySelector(
        `[data-testid="ticket-card"][data-ticket-id="${targetId}"]`
      );
      expect(cardAfterClose).not.toBeNull();
      const deleteBtn = within(cardAfterClose as HTMLElement).getByTestId('delete-button');
      fireEvent.click(deleteBtn);

      const remaining = container.querySelector(
        `[data-testid="ticket-card"][data-ticket-id="${targetId}"]`
      );
      expect(remaining).toBeNull();
    } finally {
      unmount();
    }
  });
});
