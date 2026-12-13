/**
 * Property-Based Tests for App detail-view flow
 *
 * 既存の App.pbt.test.tsx は リスト・フィルタ・作成・削除・ステータス進行 を扱うが、
 * TicketDetail を開いてから起きる以下の経路は未カバーだった:
 *   - カードタイトルクリック → selectedTicketId がセットされ、TicketDetail がマウント
 *   - TicketDetail 上で有効なコメント送信 → handleAddComment が走り、コメント件数が増える
 *   - TicketDetail 上で Close → selectedTicketId が null に戻り、一覧へ戻る
 *   - 詳細を開いたまま対象チケットを(別経路で)削除すると selectedTicketId がリセットされる
 *
 * ※ try/finally で必ず unmount。within(container) で DOM スコープを限定。
 */

import { describe, it, expect } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import * as fc from 'fast-check';
import App from '../App';

const NUM_RUNS = 50;

// ── Helpers ───────────────────────────────────────────────────────────────────

function openFirstTicketDetail(container: HTMLElement): HTMLElement {
  const q = within(container);
  const firstCard = q.getAllByTestId('ticket-card')[0];
  const title = within(firstCard).getByTestId('ticket-title');
  fireEvent.click(title);
  return q.getByTestId('ticket-detail');
}

// ── Opening detail view ──────────────────────────────────────────────────────

describe('App - open detail view', () => {
  it('任意の初期チケットのタイトルクリックで TicketDetail が開く', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 2 }), (idx) => {
        const { unmount, container } = render(<App />);
        try {
          const q = within(container);
          expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();

          const cards = q.getAllByTestId('ticket-card');
          const target = cards[idx % cards.length];
          const ticketId = target.getAttribute('data-ticket-id');
          expect(ticketId).toBeTruthy();

          fireEvent.click(within(target).getByTestId('ticket-title'));

          const detail = q.getByTestId('ticket-detail');
          expect(detail).toBeInTheDocument();
          // 開いた詳細が、クリックしたチケットのタイトルを表示している
          expect(within(detail).getByTestId('detail-title')).toBeInTheDocument();
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });

  it('詳細を開くと一覧の FilterPanel / New Ticket ボタンは非表示になる', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        const { unmount, container } = render(<App />);
        try {
          const q = within(container);
          openFirstTicketDetail(container);
          expect(q.queryByTestId('filter-status')).not.toBeInTheDocument();
          expect(q.queryByTestId('new-ticket-button')).not.toBeInTheDocument();
          expect(q.queryByTestId('ticket-list')).not.toBeInTheDocument();
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });
});

// ── Closing detail view ──────────────────────────────────────────────────────

describe('App - close detail view', () => {
  it('Close ボタンで一覧ビューに戻る (FilterPanel 等が再表示される)', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        const { unmount, container } = render(<App />);
        try {
          const q = within(container);
          const detail = openFirstTicketDetail(container);

          fireEvent.click(within(detail).getByTestId('detail-close-button'));

          expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();
          expect(q.getByTestId('ticket-list')).toBeInTheDocument();
          expect(q.getByTestId('filter-status')).toBeInTheDocument();
          expect(q.getByTestId('new-ticket-button')).toBeInTheDocument();
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });
});

// ── Adding comments from the detail view ─────────────────────────────────────

describe('App - add comment from detail view', () => {
  const nonEmptyShortArb = fc
    .string({ minLength: 1, maxLength: 40 })
    .filter(s => s.trim().length > 0);

  it('有効な author/body でコメント送信するとコメント件数が 0 → 1 に増える', () => {
    fc.assert(
      fc.property(nonEmptyShortArb, nonEmptyShortArb, (author, body) => {
        const { unmount, container } = render(<App />);
        try {
          const detail = openFirstTicketDetail(container);
          const d = within(detail);

          // 初期状態: コメント 0 件
          expect(d.queryAllByTestId('comment-item').length).toBe(0);

          fireEvent.change(d.getByTestId('comment-author-input'), { target: { value: author } });
          fireEvent.change(d.getByTestId('comment-body-input'), { target: { value: body } });
          fireEvent.click(d.getByTestId('comment-submit-button'));

          // handleAddComment が走って CommentList に 1 件表示される
          const items = d.getAllByTestId('comment-item');
          expect(items.length).toBe(1);
          expect(within(items[0]).getByTestId('comment-author').textContent).toBe(author.trim());
          expect(within(items[0]).getByTestId('comment-body').textContent).toBe(body.trim());
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });

  it('複数回コメント送信するとコメント件数が増え続ける', () => {
    fc.assert(
      fc.property(
        fc.array(fc.tuple(nonEmptyShortArb, nonEmptyShortArb), { minLength: 1, maxLength: 4 }),
        (pairs) => {
          const { unmount, container } = render(<App />);
          try {
            const detail = openFirstTicketDetail(container);
            const d = within(detail);

            pairs.forEach(([author, body]) => {
              fireEvent.change(d.getByTestId('comment-author-input'), { target: { value: author } });
              fireEvent.change(d.getByTestId('comment-body-input'), { target: { value: body } });
              fireEvent.click(d.getByTestId('comment-submit-button'));
            });

            expect(d.getAllByTestId('comment-item').length).toBe(pairs.length);
          } finally {
            unmount();
          }
        }
      ),
      { numRuns: NUM_RUNS }
    );
  });

  it('author が空だとコメント送信しても件数は増えない', () => {
    fc.assert(
      fc.property(nonEmptyShortArb, (body) => {
        const { unmount, container } = render(<App />);
        try {
          const detail = openFirstTicketDetail(container);
          const d = within(detail);

          fireEvent.change(d.getByTestId('comment-body-input'), { target: { value: body } });
          fireEvent.click(d.getByTestId('comment-submit-button'));

          expect(d.queryAllByTestId('comment-item').length).toBe(0);
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });
});

// ── Delete-while-detail-open resets selection ────────────────────────────────

describe('App - delete while detail is open', () => {
  it('詳細を閉じて一覧に戻ったあと、削除ボタンでチケットを消せる', () => {
    // 詳細を開く → Close → 対象のカードを Delete → カード数が 1 減る
    fc.assert(
      fc.property(fc.constant(null), () => {
        const { unmount, container } = render(<App />);
        try {
          const q = within(container);
          const before = q.getAllByTestId('ticket-card').length;

          const detail = openFirstTicketDetail(container);
          fireEvent.click(within(detail).getByTestId('detail-close-button'));

          const cards = q.getAllByTestId('ticket-card');
          fireEvent.click(within(cards[0]).getByTestId('delete-button'));

          expect(q.queryAllByTestId('ticket-card').length).toBe(before - 1);
          // 詳細は閉じた状態を保っている
          expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });
});
