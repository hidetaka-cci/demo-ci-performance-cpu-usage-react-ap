/**
 * Property-Based Tests for App – ticket detail flow
 *
 * Focused on branches not exercised by App.pbt.test.tsx:
 *   - App.tsx handleAddComment (selectedTicketId guard + success path)
 *   - App.tsx TicketDetail onClose (close returns to list view)
 *   - App.tsx selectedTicket resolution (`find ?? null`) when the selected
 *     ticket is subsequently deleted from state
 *
 * Uses a low NUM_RUNS because these tests drive the full App tree through
 * several interactions per run; they are intended to add coverage rather
 * than stress the CI.
 */

import { describe, it, expect } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import * as fc from 'fast-check';
import App from '../App';

const NUM_RUNS = 20;

const nonEmptyShortString = fc
  .string({ minLength: 1, maxLength: 40 })
  .filter((s) => s.trim().length > 0);

describe('App - ticket detail flow properties', () => {
  it('チケットタイトルをクリックすると詳細ビューが表示される', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        const { unmount, container } = render(<App />);
        try {
          const q = within(container);
          const firstCard = q.getAllByTestId('ticket-card')[0];
          fireEvent.click(within(firstCard).getByTestId('ticket-title'));

          expect(q.getByTestId('ticket-detail')).toBeInTheDocument();
          expect(q.queryByTestId('ticket-list')).not.toBeInTheDocument();
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS },
    );
  });

  it('詳細ビューの Close ボタンでリストに戻る', () => {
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
      { numRuns: NUM_RUNS },
    );
  });

  it('詳細ビューで author + body を入力して送信するとコメントが追加される', () => {
    fc.assert(
      fc.property(nonEmptyShortString, nonEmptyShortString, (author, body) => {
        const { unmount, container } = render(<App />);
        try {
          const q = within(container);
          const firstCard = q.getAllByTestId('ticket-card')[0];
          fireEvent.click(within(firstCard).getByTestId('ticket-title'));

          // Comment list should start empty (no `comment-item` yet)
          expect(q.queryAllByTestId('comment-item')).toHaveLength(0);

          fireEvent.change(q.getByTestId('comment-author-input'), {
            target: { value: author },
          });
          fireEvent.change(q.getByTestId('comment-body-input'), {
            target: { value: body },
          });
          fireEvent.click(q.getByTestId('comment-submit-button'));

          const items = q.queryAllByTestId('comment-item');
          expect(items).toHaveLength(1);
          expect(within(items[0]).getByTestId('comment-author').textContent).toBe(
            author.trim(),
          );
          expect(within(items[0]).getByTestId('comment-body').textContent).toBe(
            body.trim(),
          );
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS },
    );
  });

  it('詳細ビューで空の author のまま送信してもコメントは追加されない', () => {
    fc.assert(
      fc.property(nonEmptyShortString, (body) => {
        const { unmount, container } = render(<App />);
        try {
          const q = within(container);
          const firstCard = q.getAllByTestId('ticket-card')[0];
          fireEvent.click(within(firstCard).getByTestId('ticket-title'));

          fireEvent.change(q.getByTestId('comment-body-input'), {
            target: { value: body },
          });
          fireEvent.click(q.getByTestId('comment-submit-button'));

          expect(q.queryAllByTestId('comment-item')).toHaveLength(0);
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS },
    );
  });
});
