/**
 * Coverage tests for TicketCard component.
 *
 * Covers the title onClick → onSelect path (TicketCard.tsx line 79)
 * that existing PBT tests do not exercise.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import { TicketCard } from '../components/TicketCard';
import type { Ticket } from '../types/ticket';

const baseTicket: Ticket = {
  id: 'TICKET-9999',
  title: 'Sample ticket title',
  description: 'Sample description',
  priority: 'high',
  status: 'open',
  createdAt: new Date('2024-05-01'),
  updatedAt: new Date('2024-05-01'),
  assignee: 'Alice',
  tags: ['bug'],
};

describe('TicketCard - title click behavior', () => {
  it('invokes onSelect with ticket id when the title is clicked', () => {
    const onSelect = vi.fn();
    const { container } = render(
      <TicketCard
        ticket={baseTicket}
        onStatusChange={vi.fn()}
        onDelete={vi.fn()}
        onSelect={onSelect}
      />
    );

    const title = within(container).getByTestId('ticket-title');
    fireEvent.click(title);

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith(baseTicket.id);
  });

  it('does not throw when onSelect is omitted and title is clicked', () => {
    const { container } = render(
      <TicketCard
        ticket={baseTicket}
        onStatusChange={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    const title = within(container).getByTestId('ticket-title');
    expect(() => fireEvent.click(title)).not.toThrow();
  });

  it('hides the assignee block when assignee is undefined', () => {
    const { container } = render(
      <TicketCard
        ticket={{ ...baseTicket, assignee: undefined }}
        onStatusChange={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(within(container).queryByTestId('ticket-assignee')).toBeNull();
  });

  it('renders no tag elements when tags array is empty', () => {
    const { container } = render(
      <TicketCard
        ticket={{ ...baseTicket, tags: [] }}
        onStatusChange={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(within(container).queryAllByTestId('ticket-tag')).toHaveLength(0);
  });
});
