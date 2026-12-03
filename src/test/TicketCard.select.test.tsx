/**
 * Tests for TicketCard onSelect prop.
 *
 * Covers line 79: `onClick={() => onSelect?.(ticket.id)}`
 * which is uncovered because existing PBT tests do not pass onSelect.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import { TicketCard } from '../components/TicketCard';
import type { Ticket } from '../types/ticket';

const baseTicket: Ticket = {
  id: 'TICKET-0042',
  title: 'Sample ticket title',
  description: 'A description for the sample ticket.',
  priority: 'medium',
  status: 'open',
  createdAt: new Date('2024-06-01'),
  updatedAt: new Date('2024-06-01'),
  tags: ['sample'],
};

describe('TicketCard - onSelect interaction', () => {
  it('clicking the ticket title calls onSelect with the ticket id', () => {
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

  it('clicking the ticket title without onSelect does not throw', () => {
    const { container, unmount } = render(
      <TicketCard
        ticket={baseTicket}
        onStatusChange={vi.fn()}
        onDelete={vi.fn()}
      />
    );
    try {
      expect(() =>
        fireEvent.click(within(container).getByTestId('ticket-title'))
      ).not.toThrow();
    } finally {
      unmount();
    }
  });

  it('clicking the ticket title with onSelect passes the correct id for different tickets', () => {
    const tickets: Ticket[] = [
      { ...baseTicket, id: 'TICKET-0001', title: 'First' },
      { ...baseTicket, id: 'TICKET-0002', title: 'Second' },
    ];

    tickets.forEach((ticket) => {
      const onSelect = vi.fn();
      const { container, unmount } = render(
        <TicketCard
          ticket={ticket}
          onStatusChange={vi.fn()}
          onDelete={vi.fn()}
          onSelect={onSelect}
        />
      );
      try {
        fireEvent.click(within(container).getByTestId('ticket-title'));
        expect(onSelect).toHaveBeenCalledWith(ticket.id);
      } finally {
        unmount();
      }
    });
  });
});
