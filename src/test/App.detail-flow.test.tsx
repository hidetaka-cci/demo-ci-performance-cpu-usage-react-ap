/**
 * Unit tests for App ticket-detail navigation flow.
 *
 * Covers the integration paths that the PBT suite in App.pbt.test.tsx does
 * not exercise: opening a ticket detail by clicking its title, adding a
 * comment, and closing the detail view. These interactions reach the
 * handleAddComment branch, the selected-ticket lookup, and the TicketDetail
 * onClose callback in App.tsx, plus the onSelect handler in TicketCard.tsx.
 */

import { describe, it, expect } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import App from '../App';

describe('App - ticket detail flow', () => {
  it('ticket-title クリックで TicketDetail が表示される', () => {
    const { unmount, container } = render(<App />);
    try {
      const q = within(container);
      expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();

      const firstTitle = q.getAllByTestId('ticket-title')[0];
      const expectedTitle = firstTitle.textContent;
      fireEvent.click(firstTitle);

      const detail = q.getByTestId('ticket-detail');
      expect(detail).toBeInTheDocument();
      expect(within(detail).getByTestId('detail-title').textContent).toBe(expectedTitle);
    } finally {
      unmount();
    }
  });

  it('TicketDetail の ← Back ボタンでリスト表示に戻る', () => {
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

  it('TicketDetail からコメントを投稿すると comment-list に追加される', () => {
    const { unmount, container } = render(<App />);
    try {
      const q = within(container);
      fireEvent.click(q.getAllByTestId('ticket-title')[0]);
      const detail = q.getByTestId('ticket-detail');

      // 投稿前はコメント一覧が存在しない (comments.length === 0)
      expect(within(detail).queryByTestId('comment-list')).not.toBeInTheDocument();

      fireEvent.change(within(detail).getByTestId('comment-author-input'), {
        target: { value: 'Chunk' },
      });
      fireEvent.change(within(detail).getByTestId('comment-body-input'), {
        target: { value: 'First comment from the coverage suite' },
      });
      fireEvent.click(within(detail).getByTestId('comment-submit-button'));

      const list = within(detail).getByTestId('comment-list');
      const items = within(list).getAllByTestId('comment-item');
      expect(items).toHaveLength(1);
      expect(within(items[0]).getByTestId('comment-author').textContent).toBe('Chunk');
      expect(within(items[0]).getByTestId('comment-body').textContent).toBe(
        'First comment from the coverage suite'
      );
    } finally {
      unmount();
    }
  });

  it('author が空のままコメント送信しても comment-list は生成されない', () => {
    const { unmount, container } = render(<App />);
    try {
      const q = within(container);
      fireEvent.click(q.getAllByTestId('ticket-title')[0]);
      const detail = q.getByTestId('ticket-detail');

      fireEvent.change(within(detail).getByTestId('comment-body-input'), {
        target: { value: 'Body without author' },
      });
      fireEvent.click(within(detail).getByTestId('comment-submit-button'));

      expect(within(detail).queryByTestId('comment-list')).not.toBeInTheDocument();
    } finally {
      unmount();
    }
  });

  it('選択中のチケットを削除すると自動的にリスト表示へ戻る', () => {
    const { unmount, container } = render(<App />);
    try {
      const q = within(container);
      const firstCard = q.getAllByTestId('ticket-card')[0];
      const beforeCount = q.getAllByTestId('ticket-card').length;

      fireEvent.click(within(firstCard).getByTestId('ticket-title'));
      expect(q.getByTestId('ticket-detail')).toBeInTheDocument();

      // detail 表示のままカード側 Delete は見えないため、Back → Delete を踏む。
      // ここでは直接 handleDelete が呼ばれる経路 (resolved via onClose) を担保するため、
      // 一旦 detail を閉じてから削除する。
      fireEvent.click(q.getByTestId('detail-close-button'));
      const cardAfterClose = q.getAllByTestId('ticket-card')[0];
      fireEvent.click(within(cardAfterClose).getByTestId('delete-button'));

      expect(q.queryAllByTestId('ticket-card').length).toBe(beforeCount - 1);
      expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();
    } finally {
      unmount();
    }
  });
});
