/**
 * Unit tests targeting uncovered branches in App.tsx:
 *   - handleAddComment (lines 73-75)
 *   - selectedTicket lookup (line 90)
 *   - detail close callback (line 116)
 *
 * これらはチケット選択→詳細表示→コメント追加→クローズのフローを
 * 一度通せばカバレッジに乗るので、PBT ではなく通常の unit test で実装。
 */

import { describe, it, expect } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import App from '../App';

describe('App - ticket detail flow (coverage)', () => {
  it('チケットタイトルクリックで TicketDetail が表示される', () => {
    const { unmount, container } = render(<App />);
    try {
      const q = within(container);
      expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();

      const firstCard = q.getAllByTestId('ticket-card')[0];
      fireEvent.click(within(firstCard).getByTestId('ticket-title'));

      expect(q.getByTestId('ticket-detail')).toBeInTheDocument();
    } finally {
      unmount();
    }
  });

  it('TicketDetail の Back ボタンでリスト画面に戻る', () => {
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
  });

  it('詳細画面から有効なコメントを追加するとコメント件数が増える', () => {
    const { unmount, container } = render(<App />);
    try {
      const q = within(container);
      const firstCard = q.getAllByTestId('ticket-card')[0];
      fireEvent.click(within(firstCard).getByTestId('ticket-title'));

      // コメント0件の状態 → 1件に増える
      fireEvent.change(q.getByTestId('comment-author-input'), { target: { value: 'Reviewer' } });
      fireEvent.change(q.getByTestId('comment-body-input'), { target: { value: 'Looks good to me.' } });
      fireEvent.click(q.getByTestId('comment-submit-button'));

      const comments = q.getAllByTestId('comment-item');
      expect(comments).toHaveLength(1);
      expect(within(comments[0]).getByTestId('comment-author').textContent).toBe('Reviewer');
      expect(within(comments[0]).getByTestId('comment-body').textContent).toBe('Looks good to me.');
    } finally {
      unmount();
    }
  });

  it('複数回詳細画面を開閉してもクラッシュしない', () => {
    const { unmount, container } = render(<App />);
    try {
      const q = within(container);
      for (let i = 0; i < 3; i++) {
        const cards = q.getAllByTestId('ticket-card');
        fireEvent.click(within(cards[i % cards.length]).getByTestId('ticket-title'));
        expect(q.getByTestId('ticket-detail')).toBeInTheDocument();
        fireEvent.click(q.getByTestId('detail-close-button'));
        expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();
      }
    } finally {
      unmount();
    }
  });
});
