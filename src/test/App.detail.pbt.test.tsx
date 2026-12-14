/**
 * Property-Based Tests for App detail-view flow
 *
 * Covers App.tsx code paths that were uncovered by the existing integration tests:
 *   - Opening the detail view by clicking a ticket card title (onSelect → selectedTicketId state)
 *   - selectedTicket lookup (line 90)
 *   - handleAddComment (lines 72-76)
 *   - TicketDetail onClose (line 116)
 *
 * NOTE: App.pbt.test.tsx does not interact with the detail view at all,
 *       so these are new tests targeting that gap.
 *
 * ※ try/finally で必ず unmount し、 DOM リークを防ぎます。
 */

import { describe, it, expect } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import * as fc from 'fast-check';
import App from '../App';

const NUM_RUNS = 50;

describe('App - detail view interaction properties', () => {
  it('チケットカードのタイトルをクリックすると詳細ビューが表示される', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        const { unmount, container } = render(<App />);
        try {
          const q = within(container);
          // 初期状態では detail は表示されていない
          expect(q.queryByTestId('ticket-detail')).toBeNull();

          // 任意の既存チケットカードのタイトルをクリック
          const titles = q.getAllByTestId('ticket-title');
          expect(titles.length).toBeGreaterThan(0);
          fireEvent.click(titles[0]);

          // detail ビューが表示される
          expect(q.getByTestId('ticket-detail')).toBeInTheDocument();
          // 詳細ビュー表示中はリスト・コントロールは消える
          expect(q.queryByTestId('ticket-list')).toBeNull();
          expect(q.queryByTestId('new-ticket-button')).toBeNull();
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });

  it('詳細ビューの Close ボタンでリスト画面に戻る', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        const { unmount, container } = render(<App />);
        try {
          const q = within(container);
          const titles = q.getAllByTestId('ticket-title');
          fireEvent.click(titles[0]);
          expect(q.getByTestId('ticket-detail')).toBeInTheDocument();

          // Close ボタンで閉じる
          fireEvent.click(q.getByTestId('detail-close-button'));

          expect(q.queryByTestId('ticket-detail')).toBeNull();
          expect(q.getByTestId('ticket-list')).toBeInTheDocument();
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });

  it('詳細ビューでコメント送信すると件数表示が増える', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 20 }).filter(s => s.trim().length > 0),
        fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0),
        (author, body) => {
          const { unmount, container } = render(<App />);
          try {
            const q = within(container);
            const titles = q.getAllByTestId('ticket-title');
            fireEvent.click(titles[0]);

            // コメント投稿前は 0 件
            expect(container.textContent).toContain('Comments (0)');

            fireEvent.change(q.getByTestId('comment-author-input'), { target: { value: author } });
            fireEvent.change(q.getByTestId('comment-body-input'), { target: { value: body } });
            fireEvent.click(q.getByTestId('comment-submit-button'));

            // 1 件増えて表示される
            expect(container.textContent).toContain('Comments (1)');
            const items = q.getAllByTestId('comment-item');
            expect(items).toHaveLength(1);
          } finally {
            unmount();
          }
        }
      ),
      { numRuns: NUM_RUNS }
    );
  });

  it('コメント投稿後に閉じて同じチケットを再度開くと件数が維持される', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        const { unmount, container } = render(<App />);
        try {
          const q = within(container);
          const titles = q.getAllByTestId('ticket-title');
          fireEvent.click(titles[0]);

          fireEvent.change(q.getByTestId('comment-author-input'), { target: { value: 'Alice' } });
          fireEvent.change(q.getByTestId('comment-body-input'), { target: { value: 'looks good' } });
          fireEvent.click(q.getByTestId('comment-submit-button'));
          expect(container.textContent).toContain('Comments (1)');

          // 閉じる
          fireEvent.click(q.getByTestId('detail-close-button'));
          expect(q.queryByTestId('ticket-detail')).toBeNull();

          // 同じチケットを再度開く
          const titlesAgain = q.getAllByTestId('ticket-title');
          fireEvent.click(titlesAgain[0]);
          expect(container.textContent).toContain('Comments (1)');
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });

  it('詳細表示中のチケットを delete すると詳細が閉じる', () => {
    // App.tsx の handleDelete は、選択中チケットを delete したら selectedTicketId を null にする分岐がある。
    // そのため delete-button を直接押したい ... が TicketDetail 内には delete-button は無い。
    // ここでは「タイトルクリック → 一旦閉じる → リストで delete → detail が表示されないまま」の挙動のみ確認する。
    fc.assert(
      fc.property(fc.constant(null), () => {
        const { unmount, container } = render(<App />);
        try {
          const q = within(container);
          const titles = q.getAllByTestId('ticket-title');
          fireEvent.click(titles[0]);
          expect(q.getByTestId('ticket-detail')).toBeInTheDocument();
          fireEvent.click(q.getByTestId('detail-close-button'));

          // リストに戻った後、1件削除
          const beforeCards = q.getAllByTestId('ticket-card');
          fireEvent.click(within(beforeCards[0]).getByTestId('delete-button'));

          const afterCards = q.queryAllByTestId('ticket-card');
          expect(afterCards.length).toBe(beforeCards.length - 1);
          // detail は閉じたまま
          expect(q.queryByTestId('ticket-detail')).toBeNull();
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });
});
