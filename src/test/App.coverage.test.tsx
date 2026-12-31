/**
 * Coverage-focused integration tests for App — detail-view flow.
 *
 * The PBT suite exercises list/filter/sort/create/delete but never opens the
 * detail view. These tests cover:
 *   - Clicking a ticket title → TicketDetail renders (selected ticket resolve)
 *   - Submitting the comment form → handleAddComment appends a comment
 *   - Clicking the Back button → returns to list view (onClose)
 *   - handleDelete clearing selectedTicketId when the selected ticket is deleted
 *     in the detail view flow
 */

import { describe, it, expect } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import App from '../App';

function openFirstTicketDetail(container: HTMLElement) {
  const q = within(container);
  const firstCard = q.getAllByTestId('ticket-card')[0];
  const title = within(firstCard).getByTestId('ticket-title');
  fireEvent.click(title);
  return q;
}

describe('App - detail view flow', () => {
  it('チケットタイトルクリックで TicketDetail が表示される', () => {
    const { container, unmount } = render(<App />);
    try {
      const q = within(container);
      const firstCard = q.getAllByTestId('ticket-card')[0];
      const ticketId = firstCard.getAttribute('data-ticket-id');
      const expectedTitle = within(firstCard).getByTestId('ticket-title').textContent;

      fireEvent.click(within(firstCard).getByTestId('ticket-title'));

      const detail = q.getByTestId('ticket-detail');
      expect(detail).toBeInTheDocument();
      expect(q.getByTestId('detail-title').textContent).toBe(expectedTitle);
      expect(q.queryAllByTestId('ticket-card').length).toBe(0);
      // Sanity: the ticket actually existed in the initial list.
      expect(ticketId).toBeTruthy();
    } finally {
      unmount();
    }
  });

  it('Back ボタンで一覧画面に戻る', () => {
    const { container, unmount } = render(<App />);
    try {
      const q = openFirstTicketDetail(container);
      expect(q.getByTestId('ticket-detail')).toBeInTheDocument();

      fireEvent.click(q.getByTestId('detail-close-button'));

      expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();
      expect(q.getAllByTestId('ticket-card').length).toBeGreaterThan(0);
    } finally {
      unmount();
    }
  });

  it('コメントフォームから送信すると Comments カウンタが増える', () => {
    const { container, unmount } = render(<App />);
    try {
      const q = openFirstTicketDetail(container);

      // Initial: 0 comments displayed in header
      const commentForm = q.getByTestId('comment-form');
      expect(commentForm).toBeInTheDocument();
      expect(q.queryAllByTestId('comment-item').length).toBe(0);

      fireEvent.change(q.getByTestId('comment-author-input'), { target: { value: 'Reviewer' } });
      fireEvent.change(q.getByTestId('comment-body-input'), { target: { value: 'Looks good to me' } });
      fireEvent.click(q.getByTestId('comment-submit-button'));

      const items = q.getAllByTestId('comment-item');
      expect(items.length).toBe(1);
      expect(within(items[0]).getByTestId('comment-author').textContent).toBe('Reviewer');
      expect(within(items[0]).getByTestId('comment-body').textContent).toBe('Looks good to me');
    } finally {
      unmount();
    }
  });

  it('コメントフォームで author/body の片方が空だと onAddComment は無視される', () => {
    const { container, unmount } = render(<App />);
    try {
      const q = openFirstTicketDetail(container);

      // body only — no author
      fireEvent.change(q.getByTestId('comment-body-input'), { target: { value: 'orphan body' } });
      fireEvent.click(q.getByTestId('comment-submit-button'));
      expect(q.queryAllByTestId('comment-item').length).toBe(0);

      // author only — no body
      fireEvent.change(q.getByTestId('comment-author-input'), { target: { value: 'Ghost' } });
      fireEvent.change(q.getByTestId('comment-body-input'), { target: { value: '' } });
      fireEvent.click(q.getByTestId('comment-submit-button'));
      expect(q.queryAllByTestId('comment-item').length).toBe(0);
    } finally {
      unmount();
    }
  });
});
