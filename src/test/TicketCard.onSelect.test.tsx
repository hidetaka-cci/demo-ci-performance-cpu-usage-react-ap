/**
 * Tests for TicketCard onSelect callback behavior
 *
 * The PBT suite renders TicketCard without an onSelect prop,
 * leaving the click-to-select path and the cursor/decoration
 * style branches uncovered.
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
  tags: [],
};

describe('TicketCard - onSelect behavior', () => {
  it('clicking the ticket title calls onSelect with the ticket id', () => {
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
    expect(onSelect).toHaveBeenCalledWith('TICKET-0001');
  });

  it('clicking title without onSelect prop does not throw', () => {
    const { container } = render(
      <TicketCard
        ticket={baseTicket}
        onStatusChange={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(() =>
      fireEvent.click(within(container).getByTestId('ticket-title'))
    ).not.toThrow();
  });

  it('delete button calls onDelete with ticket id', () => {
    const onDelete = vi.fn();
    const { container } = render(
      <TicketCard
        ticket={baseTicket}
        onStatusChange={vi.fn()}
        onDelete={onDelete}
      />
    );

    fireEvent.click(within(container).getByTestId('delete-button'));
    expect(onDelete).toHaveBeenCalledOnce();
    expect(onDelete).toHaveBeenCalledWith('TICKET-0001');
  });

  it('advance status button calls onStatusChange with next status', () => {
    const onStatusChange = vi.fn();
    const { container } = render(
      <TicketCard
        ticket={baseTicket}
        onStatusChange={onStatusChange}
        onDelete={vi.fn()}
      />
    );

    // open → in_progress
    fireEvent.click(within(container).getByTestId('advance-status-button'));
    expect(onStatusChange).toHaveBeenCalledOnce();
    expect(onStatusChange).toHaveBeenCalledWith('TICKET-0001', 'in_progress');
  });

  it('status cycles correctly through all states', () => {
    const statuses: Array<{ current: Ticket['status']; next: Ticket['status'] }> = [
      { current: 'open', next: 'in_progress' },
      { current: 'in_progress', next: 'resolved' },
      { current: 'resolved', next: 'closed' },
      { current: 'closed', next: 'open' },
    ];

    statuses.forEach(({ current, next }) => {
      const onStatusChange = vi.fn();
      const { container, unmount } = render(
        <TicketCard
          ticket={{ ...baseTicket, status: current }}
          onStatusChange={onStatusChange}
          onDelete={vi.fn()}
        />
      );
      fireEvent.click(within(container).getByTestId('advance-status-button'));
      expect(onStatusChange).toHaveBeenCalledWith('TICKET-0001', next);
      unmount();
    });
  });
});
