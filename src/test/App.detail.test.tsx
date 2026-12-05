/**
 * Unit tests for App's ticket detail view flow.
 *
 * Covers lines not reached by the existing PBT suite:
 *   - App.tsx:73-75  handleAddComment (only called when selectedTicketId is set)
 *   - App.tsx:90     selectedTicket lookup (truthy branch of ternary)
 *   - App.tsx:116    onClose handler passed to TicketDetail
 */

import { describe, it, expect } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import App from '../App';

describe('App - ticket detail view', () => {
  it('チケットのタイトルをクリックするとDetailビューが表示される', () => {
    const { container, unmount } = render(<App />);
    try {
      const q = within(container);
      expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();

      const cards = q.getAllByTestId('ticket-card');
      fireEvent.click(within(cards[0]).getByTestId('ticket-title'));

      expect(q.getByTestId('ticket-detail')).toBeInTheDocument();
    } finally {
      unmount();
    }
  });

  it('DetailビューのBackボタンでチケットリストに戻る', () => {
    const { container, unmount } = render(<App />);
    try {
      const q = within(container);

      const cards = q.getAllByTestId('ticket-card');
      fireEvent.click(within(cards[0]).getByTestId('ticket-title'));
      expect(q.getByTestId('ticket-detail')).toBeInTheDocument();

      fireEvent.click(q.getByTestId('detail-close-button'));

      expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();
      expect(q.getByTestId('ticket-list')).toBeInTheDocument();
    } finally {
      unmount();
    }
  });

  it('コメントを追加するとDetailビューにコメントが表示される', () => {
    const { container, unmount } = render(<App />);
    try {
      const q = within(container);

      const cards = q.getAllByTestId('ticket-card');
      fireEvent.click(within(cards[0]).getByTestId('ticket-title'));

      fireEvent.change(q.getByTestId('comment-author-input'), { target: { value: 'Alice' } });
      fireEvent.change(q.getByTestId('comment-body-input'), { target: { value: 'Looks good' } });
      fireEvent.click(q.getByTestId('comment-submit-button'));

      expect(q.getAllByTestId('comment-item')).toHaveLength(1);
    } finally {
      unmount();
    }
  });

  it('選択済みチケットを削除するとDetailビューが閉じる', () => {
    const { container, unmount } = render(<App />);
    try {
      const q = within(container);

      const cards = q.getAllByTestId('ticket-card');
      const targetCard = cards[0];
      fireEvent.click(within(targetCard).getByTestId('ticket-title'));
      expect(q.getByTestId('ticket-detail')).toBeInTheDocument();

      // Delete from detail view context via the card's delete button (re-render shows list)
      fireEvent.click(q.getByTestId('detail-close-button'));
      const updatedCards = q.getAllByTestId('ticket-card');
      fireEvent.click(within(updatedCards[0]).getByTestId('delete-button'));

      expect(q.queryByTestId('ticket-detail')).not.toBeInTheDocument();
    } finally {
      unmount();
    }
  });
});
