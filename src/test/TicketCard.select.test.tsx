/**
 * Unit tests for TicketCard's optional onSelect prop.
 *
 * Covers line not reached by the existing PBT suite:
 *   - TicketCard.tsx:79  onClick={() => onSelect?.(ticket.id)}
 *
 * Existing PBT tests never pass onSelect, so the truthy branch of the
 * optional call is never exercised.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import { TicketCard } from '../components/TicketCard';
import type { Ticket } from '../types/ticket';

const baseTicket: Ticket = {
  id: 'TICKET-0042',
  title: 'Fix login bug',
  description: 'Login fails on bad credentials',
  priority: 'high',
  status: 'open',
  createdAt: new Date('2024-03-01'),
  updatedAt: new Date('2024-03-01'),
  tags: ['auth'],
};

describe('TicketCard - onSelect', () => {
  it('タイトルクリックで onSelect がチケットIDとともに呼ばれる', () => {
    const onSelect = vi.fn();
    const { container, unmount } = render(
      <TicketCard
        ticket={baseTicket}
        onStatusChange={vi.fn()}
        onDelete={vi.fn()}
        onSelect={onSelect}
      />
    );
    try {
      fireEvent.click(within(container).getByTestId('ticket-title'));
      expect(onSelect).toHaveBeenCalledOnce();
      expect(onSelect).toHaveBeenCalledWith(baseTicket.id);
    } finally {
      unmount();
    }
  });

  it('onSelect が未提供の場合はタイトルクリックしてもエラーにならない', () => {
    const { container, unmount } = render(
      <TicketCard
        ticket={baseTicket}
        onStatusChange={vi.fn()}
        onDelete={vi.fn()}
      />
    );
    try {
      expect(() => {
        fireEvent.click(within(container).getByTestId('ticket-title'));
      }).not.toThrow();
    } finally {
      unmount();
    }
  });
});
