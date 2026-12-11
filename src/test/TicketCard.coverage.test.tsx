/**
 * Coverage-focused tests for TicketCard.tsx
 *
 * Targets previously uncovered line:
 *   - 79: onClick handler on the title that invokes onSelect?.(ticket.id)
 */

import { describe, it, expect, vi } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import { TicketCard } from '../components/TicketCard';
import type { Ticket } from '../types/ticket';

const baseTicket: Ticket = {
  id: 'TICKET-0099',
  title: 'Reproducible bug in search',
  description: 'Steps to reproduce attached.',
  priority: 'high',
  status: 'open',
  createdAt: new Date('2024-02-01'),
  updatedAt: new Date('2024-02-01'),
  assignee: 'Chris',
  tags: ['bug', 'search'],
};

describe('TicketCard - title selection (coverage)', () => {
  it('invokes onSelect with the ticket id when the title is clicked', () => {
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
      const title = within(container).getByTestId('ticket-title');
      fireEvent.click(title);
      expect(onSelect).toHaveBeenCalledTimes(1);
      expect(onSelect).toHaveBeenCalledWith(baseTicket.id);
    } finally {
      unmount();
    }
  });

  it('does not throw when onSelect is omitted and the title is clicked', () => {
    // The onClick wrapper still fires; the optional-chained call is a no-op.
    const { container, unmount } = render(
      <TicketCard
        ticket={baseTicket}
        onStatusChange={vi.fn()}
        onDelete={vi.fn()}
      />
    );
    try {
      const title = within(container).getByTestId('ticket-title');
      expect(() => fireEvent.click(title)).not.toThrow();
    } finally {
      unmount();
    }
  });

  it('renders the title with pointer/underline styling only when onSelect is provided', () => {
    const { container: withSelect, unmount: unmount1 } = render(
      <TicketCard
        ticket={baseTicket}
        onStatusChange={vi.fn()}
        onDelete={vi.fn()}
        onSelect={vi.fn()}
      />
    );
    const selectableTitle = within(withSelect).getByTestId('ticket-title');
    expect(selectableTitle.style.cursor).toBe('pointer');
    expect(selectableTitle.style.textDecoration).toBe('underline');
    unmount1();

    const { container: withoutSelect, unmount: unmount2 } = render(
      <TicketCard
        ticket={baseTicket}
        onStatusChange={vi.fn()}
        onDelete={vi.fn()}
      />
    );
    const plainTitle = within(withoutSelect).getByTestId('ticket-title');
    expect(plainTitle.style.cursor).toBe('default');
    expect(plainTitle.style.textDecoration).toBe('none');
    unmount2();
  });
});
