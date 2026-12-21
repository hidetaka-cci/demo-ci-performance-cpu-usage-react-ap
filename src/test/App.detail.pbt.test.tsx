/**
 * Property-Based Integration Tests for App ticket-detail navigation.
 *
 * Covers:
 *   - Clicking a TicketCard title opens TicketDetail (App.tsx branches:
 *     selectedTicketId truthy path, tickets.find() hit).
 *   - Clicking the Back button inside TicketDetail closes the detail view
 *     and restores the ticket list (App.tsx onClose callback).
 *   - Adding a comment through TicketDetail invokes the handleAddComment
 *     path with a resolved selectedTicketId and appears in the list.
 */

import { describe, it, expect } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import * as fc from 'fast-check';
import App from '../App';

const NUM_RUNS = 30;

describe('App - ticket detail navigation properties', () => {
  it('TicketCard title クリックで TicketDetail が表示される', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 2 }), (cardIndex) => {
        const { unmount, container } = render(<App />);
        try {
          const q = within(container);
          const cards = q.getAllByTestId('ticket-card');
          const idx = cardIndex % cards.length;
          const target = cards[idx];
          const expectedTitle = within(target).getByTestId('ticket-title').textContent;

          fireEvent.click(within(target).getByTestId('ticket-title'));

          const detail = q.getByTestId('ticket-detail');
          expect(detail).toBeInTheDocument();
          // Detail view replaces the ticket list — list root should be gone
          expect(q.queryByTestId('ticket-list')).not.toBeInTheDocument();
          expect(within(detail).getByTestId('detail-title').textContent).toBe(expectedTitle);
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });

  it('TicketDetail の Back ボタンでリスト表示に戻る', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 2 }), (cardIndex) => {
        const { unmount, container } = render(<App />);
        try {
          const q = within(container);
          const cards = q.getAllByTestId('ticket-card');
          const idx = cardIndex % cards.length;
          const beforeCount = cards.length;

          fireEvent.click(within(cards[idx]).getByTestId('ticket-title'));
          expect(q.getByTestId('ticket-detail')).toBeInTheDocument();

          fireEvent.click(q.getByTestId('detail-close-button'));

          // Detail is gone and list is restored with the same cards
          expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();
          expect(q.getByTestId('ticket-list')).toBeInTheDocument();
          expect(q.getAllByTestId('ticket-card')).toHaveLength(beforeCount);
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });

  it('詳細表示中にコメントを追加するとコメント数が1増えてカウント表示に反映される', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 20 }).filter(s => s.trim().length > 0),
        fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0),
        (author, body) => {
          const { unmount, container } = render(<App />);
          try {
            const q = within(container);
            // Open the first ticket's detail
            const firstCard = q.getAllByTestId('ticket-card')[0];
            fireEvent.click(within(firstCard).getByTestId('ticket-title'));

            const detail = q.getByTestId('ticket-detail');
            // Comments start at zero for this ticket
            expect(within(detail).queryAllByTestId('comment-item')).toHaveLength(0);

            fireEvent.change(within(detail).getByTestId('comment-author-input'), {
              target: { value: author },
            });
            fireEvent.change(within(detail).getByTestId('comment-body-input'), {
              target: { value: body },
            });
            fireEvent.click(within(detail).getByTestId('comment-submit-button'));

            const items = within(q.getByTestId('ticket-detail')).getAllByTestId('comment-item');
            expect(items).toHaveLength(1);
            expect(within(items[0]).getByTestId('comment-author').textContent).toBe(author.trim());
            expect(within(items[0]).getByTestId('comment-body').textContent).toBe(body.trim());
          } finally {
            unmount();
          }
        }
      ),
      { numRuns: NUM_RUNS }
    );
  });

  it('異なるチケットを選ぶと詳細に表示される title が切り替わる', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        const { unmount, container } = render(<App />);
        try {
          const q = within(container);
          const cards = q.getAllByTestId('ticket-card');
          if (cards.length < 2) return;

          const firstTitle = within(cards[0]).getByTestId('ticket-title').textContent;
          const secondTitle = within(cards[1]).getByTestId('ticket-title').textContent;
          expect(firstTitle).not.toBe(secondTitle);

          // Open first, close, then open second
          fireEvent.click(within(cards[0]).getByTestId('ticket-title'));
          expect(within(q.getByTestId('ticket-detail')).getByTestId('detail-title').textContent)
            .toBe(firstTitle);
          fireEvent.click(q.getByTestId('detail-close-button'));

          const cardsAgain = q.getAllByTestId('ticket-card');
          fireEvent.click(within(cardsAgain[1]).getByTestId('ticket-title'));
          expect(within(q.getByTestId('ticket-detail')).getByTestId('detail-title').textContent)
            .toBe(secondTitle);
        } finally {
          unmount();
        }
      }),
      { numRuns: 5 }
    );
  });
});
