/**
 * Interaction tests for TicketCard focused on the title click (onSelect).
 *
 * Covers the previously-uncovered onClick handler on TicketCard.tsx line 79
 * which invokes the optional onSelect callback with the ticket id.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import { TicketCard } from '../components/TicketCard';
import type { Ticket } from '../types/ticket';

const baseTicket: Ticket = {
  id: 'TICKET-9999',
  title: 'Sample title',
  description: 'Sample description',
  priority: 'high',
  status: 'open',
  createdAt: new Date('2024-02-01'),
  updatedAt: new Date('2024-02-02'),
  assignee: 'Carol',
  tags: ['tag1'],
};

describe('TicketCard - title click (onSelect)', () => {
  it('invokes onSelect with the ticket id when title is clicked', () => {
    const onSelect = vi.fn();
    const { container } = render(
      <TicketCard
        ticket={baseTicket}
        onStatusChange={vi.fn()}
        onDelete={vi.fn()}
        onSelect={onSelect}
      />,
    );
    const title = within(container).getByTestId('ticket-title');
    fireEvent.click(title);

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith(baseTicket.id);
  });

  it('does not throw when title is clicked without an onSelect prop', () => {
    const { container } = render(
      <TicketCard
        ticket={baseTicket}
        onStatusChange={vi.fn()}
        onDelete={vi.fn()}
      />,
    );
    const title = within(container).getByTestId('ticket-title');
    // The onClick uses optional chaining — this must be a no-op, not a throw.
    expect(() => fireEvent.click(title)).not.toThrow();
  });

  it('renders the title with pointer cursor when onSelect is provided', () => {
    const { container } = render(
      <TicketCard
        ticket={baseTicket}
        onStatusChange={vi.fn()}
        onDelete={vi.fn()}
        onSelect={vi.fn()}
      />,
    );
    const title = within(container).getByTestId('ticket-title');
    expect(title.style.cursor).toBe('pointer');
    expect(title.style.textDecoration).toBe('underline');
  });

  it('renders the title with default cursor when onSelect is omitted', () => {
    const { container } = render(
      <TicketCard
        ticket={baseTicket}
        onStatusChange={vi.fn()}
        onDelete={vi.fn()}
      />,
    );
    const title = within(container).getByTestId('ticket-title');
    expect(title.style.cursor).toBe('default');
    expect(title.style.textDecoration).toBe('none');
  });
});
