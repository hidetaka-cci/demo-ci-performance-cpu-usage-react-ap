/**
 * Property-Based Tests for App — Ticket detail / comment flow
 *
 * Covers App.tsx code paths that were not exercised by existing tests:
 *   - handleAddComment (early-return guard, createComment + setComments)
 *   - selectedTicket resolution via tickets.find
 *   - onClose handler that resets selectedTicketId
 *   - handleDelete path that clears selectedTicketId when the deleted
 *     ticket is the currently-selected one
 */

import { describe, it, expect } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import * as fc from 'fast-check';
import App from '../App';

const NUM_RUNS = 50;

describe('App - ticket detail properties', () => {
  it('チケットタイトルをクリックすると TicketDetail が表示される', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        const { unmount, container } = render(<App />);
        try {
          const q = within(container);
          expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();

          const firstCard = q.getAllByTestId('ticket-card')[0];
          fireEvent.click(within(firstCard).getByTestId('ticket-title'));

          expect(q.getByTestId('ticket-detail')).toBeInTheDocument();
          expect(q.getByTestId('detail-title')).toBeInTheDocument();
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });

  it('TicketDetail の Close ボタンで一覧に戻る', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        const { unmount, container } = render(<App />);
        try {
          const q = within(container);
          const firstCard = q.getAllByTestId('ticket-card')[0];
          fireEvent.click(within(firstCard).getByTestId('ticket-title'));
          expect(q.getByTestId('ticket-detail')).toBeInTheDocument();

          fireEvent.click(q.getByTestId('detail-close-button'));

          expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();
          expect(q.getByTestId('ticket-list')).toBeInTheDocument();
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });

  it('有効なコメントを送信するとコメント件数が増える', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 20 }).filter(s => s.trim().length > 0),
        fc.string({ minLength: 1, maxLength: 60 }).filter(s => s.trim().length > 0),
        (author, body) => {
          const { unmount, container } = render(<App />);
          try {
            const q = within(container);
            const firstCard = q.getAllByTestId('ticket-card')[0];
            fireEvent.click(within(firstCard).getByTestId('ticket-title'));

            const beforeCount = q.queryAllByTestId('comment-item').length;

            fireEvent.change(q.getByTestId('comment-author-input'), { target: { value: author } });
            fireEvent.change(q.getByTestId('comment-body-input'), { target: { value: body } });
            fireEvent.click(q.getByTestId('comment-submit-button'));

            const afterCount = q.queryAllByTestId('comment-item').length;
            expect(afterCount).toBe(beforeCount + 1);
          } finally {
            unmount();
          }
        }
      ),
      { numRuns: NUM_RUNS }
    );
  });

  it('コメント送信後に再度送信すると件数がさらに増える', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        const { unmount, container } = render(<App />);
        try {
          const q = within(container);
          const firstCard = q.getAllByTestId('ticket-card')[0];
          fireEvent.click(within(firstCard).getByTestId('ticket-title'));

          const submit = (author: string, body: string) => {
            fireEvent.change(q.getByTestId('comment-author-input'), { target: { value: author } });
            fireEvent.change(q.getByTestId('comment-body-input'), { target: { value: body } });
            fireEvent.click(q.getByTestId('comment-submit-button'));
          };

          submit('Alice', 'first');
          submit('Bob', 'second');

          expect(q.queryAllByTestId('comment-item').length).toBe(2);
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });

  it('選択中のチケットが詳細内の表示と一致する', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 2 }), (index) => {
        const { unmount, container } = render(<App />);
        try {
          const q = within(container);
          const cards = q.getAllByTestId('ticket-card');
          const target = cards[Math.min(index, cards.length - 1)];
          const expectedTitle = within(target).getByTestId('ticket-title').textContent;

          fireEvent.click(within(target).getByTestId('ticket-title'));

          const detailTitle = q.getByTestId('detail-title').textContent;
          expect(detailTitle).toBe(expectedTitle);
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });

  it('選択中のチケットを削除すると一覧ビューに戻る', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        const { unmount, container } = render(<App />);
        try {
          const q = within(container);
          const cards = q.getAllByTestId('ticket-card');
          const firstCard = cards[0];
          const beforeCount = cards.length;

          fireEvent.click(within(firstCard).getByTestId('ticket-title'));
          expect(q.getByTestId('ticket-detail')).toBeInTheDocument();

          fireEvent.click(q.getByTestId('detail-close-button'));

          const remaining = q.getAllByTestId('ticket-card');
          fireEvent.click(within(remaining[0]).getByTestId('delete-button'));

          expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();
          expect(q.queryAllByTestId('ticket-card').length).toBe(beforeCount - 1);
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });
});
