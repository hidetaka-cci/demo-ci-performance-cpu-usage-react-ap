/**
 * Focused tests for TicketCard's onSelect interaction.
 *
 * Covers previously uncovered line:
 *   - TicketCard.tsx:79  onClick={() => onSelect?.(ticket.id)}
 */

import { describe, it, expect, vi } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import { TicketCard } from '../components/TicketCard';
import type { Ticket } from '../types/ticket';

const baseTicket: Ticket = {
  id: 'TICKET-0001',
  title: 'Sample ticket',
  description: 'Sample description',
  priority: 'medium',
  status: 'open',
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  assignee: undefined,
  tags: [],
};

describe('TicketCard - onSelect callback', () => {
  it('clicking the title calls onSelect with the ticket id', () => {
    const onSelect = vi.fn();
    const { container } = render(
      <TicketCard
        ticket={baseTicket}
        onStatusChange={vi.fn()}
        onDelete={vi.fn()}
        onSelect={onSelect}
      />
    );
    fireEvent.click(within(container).getByTestId('ticket-title'));
    expect(onSelect).toHaveBeenCalledOnce();
    expect(onSelect).toHaveBeenCalledWith(baseTicket.id);
  });

  it('clicking the title without onSelect does not throw', () => {
    const { container } = render(
      <TicketCard
        ticket={baseTicket}
        onStatusChange={vi.fn()}
        onDelete={vi.fn()}
      />
    );
    expect(() => {
      fireEvent.click(within(container).getByTestId('ticket-title'));
    }).not.toThrow();
  });

  it('title cursor is pointer when onSelect is provided', () => {
    const { container } = render(
      <TicketCard
        ticket={baseTicket}
        onStatusChange={vi.fn()}
        onDelete={vi.fn()}
        onSelect={vi.fn()}
      />
    );
    const titleEl = within(container).getByTestId('ticket-title') as HTMLElement;
    expect(titleEl.style.cursor).toBe('pointer');
  });

  it('title cursor is default when onSelect is not provided', () => {
    const { container } = render(
      <TicketCard
        ticket={baseTicket}
        onStatusChange={vi.fn()}
        onDelete={vi.fn()}
      />
    );
    const titleEl = within(container).getByTestId('ticket-title') as HTMLElement;
    expect(titleEl.style.cursor).toBe('default');
  });

  it('each click calls onSelect exactly once', () => {
    const onSelect = vi.fn();
    const { container } = render(
      <TicketCard
        ticket={baseTicket}
        onStatusChange={vi.fn()}
        onDelete={vi.fn()}
        onSelect={onSelect}
      />
    );
    const titleEl = within(container).getByTestId('ticket-title');
    fireEvent.click(titleEl);
    fireEvent.click(titleEl);
    fireEvent.click(titleEl);
    expect(onSelect).toHaveBeenCalledTimes(3);
  });
});
