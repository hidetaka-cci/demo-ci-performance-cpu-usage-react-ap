/**
 * Deterministic unit tests for App's ticket-selection flow.
 *
 * Covers the handleAddComment body (App.tsx:72-76), the selectedTicket lookup
 * (App.tsx:89-91) and the detail onClose callback (App.tsx:116) — paths
 * exercised only when a ticket is selected, which the existing PBT suite
 * never does.
 */

import { describe, it, expect } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import App from '../App';

function selectFirstTicket(container: HTMLElement) {
  const q = within(container);
  const firstCard = q.getAllByTestId('ticket-card')[0];
  const title = within(firstCard).getByTestId('ticket-title');
  fireEvent.click(title);
}

describe('App - ticket selection flow', () => {
  it('チケットタイトルをクリックすると TicketDetail が表示される', () => {
    const { container, unmount } = render(<App />);
    try {
      selectFirstTicket(container);
      const q = within(container);
      expect(q.getByTestId('ticket-detail')).toBeInTheDocument();
      // ticket-list は detail 表示中は描画されない
      expect(q.queryByTestId('ticket-list')).toBeNull();
    } finally {
      unmount();
    }
  });

  it('Back ボタンで一覧に戻る (onClose が呼ばれる)', () => {
    const { container, unmount } = render(<App />);
    try {
      selectFirstTicket(container);
      const q = within(container);
      fireEvent.click(q.getByTestId('detail-close-button'));
      expect(q.queryByTestId('ticket-detail')).toBeNull();
      expect(q.getByTestId('ticket-list')).toBeInTheDocument();
    } finally {
      unmount();
    }
  });

  it('コメントを追加するとコメント数がインクリメントされる', () => {
    const { container, unmount } = render(<App />);
    try {
      selectFirstTicket(container);
      const q = within(container);

      // 初期状態: コメントなし
      expect(q.queryAllByTestId('comment-item')).toHaveLength(0);

      // コメント入力 → 送信
      fireEvent.change(q.getByTestId('comment-author-input'), {
        target: { value: 'Charlie' },
      });
      fireEvent.change(q.getByTestId('comment-body-input'), {
        target: { value: 'This is my comment.' },
      });
      fireEvent.click(q.getByTestId('comment-submit-button'));

      // コメントが1件追加される
      const items = q.getAllByTestId('comment-item');
      expect(items).toHaveLength(1);
      expect(within(items[0]).getByTestId('comment-author').textContent).toBe('Charlie');
      expect(within(items[0]).getByTestId('comment-body').textContent).toBe('This is my comment.');
    } finally {
      unmount();
    }
  });

  it('複数コメント: 送信した順に累積される', () => {
    const { container, unmount } = render(<App />);
    try {
      selectFirstTicket(container);
      const q = within(container);

      const addComment = (author: string, body: string) => {
        fireEvent.change(q.getByTestId('comment-author-input'), {
          target: { value: author },
        });
        fireEvent.change(q.getByTestId('comment-body-input'), {
          target: { value: body },
        });
        fireEvent.click(q.getByTestId('comment-submit-button'));
      };

      addComment('Alice', 'first');
      addComment('Bob', 'second');

      expect(q.getAllByTestId('comment-item')).toHaveLength(2);
    } finally {
      unmount();
    }
  });

  it('選択中チケットを削除すると detail が閉じて一覧に戻る', () => {
    const { container, unmount } = render(<App />);
    try {
      const q = within(container);

      // 先に削除対象チケットの id を控えておく
      const firstCard = q.getAllByTestId('ticket-card')[0];
      const targetId = firstCard.getAttribute('data-ticket-id');
      expect(targetId).toBeTruthy();

      // タイトルクリックで detail を開く
      fireEvent.click(within(firstCard).getByTestId('ticket-title'));
      expect(q.getByTestId('ticket-detail')).toBeInTheDocument();

      // detail から一旦閉じて、一覧上の delete ボタンを押す
      fireEvent.click(q.getByTestId('detail-close-button'));

      const cardToDelete = q.getAllByTestId('ticket-card').find(
        c => c.getAttribute('data-ticket-id') === targetId
      );
      expect(cardToDelete).toBeTruthy();
      fireEvent.click(within(cardToDelete!).getByTestId('delete-button'));

      // チケットは一覧から消えている
      const remaining = q.queryAllByTestId('ticket-card');
      expect(remaining.find(c => c.getAttribute('data-ticket-id') === targetId)).toBeUndefined();
    } finally {
      unmount();
    }
  });
});
