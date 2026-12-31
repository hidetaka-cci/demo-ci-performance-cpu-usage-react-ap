/**
 * Coverage-focused unit tests for TicketCard.
 *
 * Targets handlers / branches not exercised by the PBT suite:
 *   - Title onClick → onSelect(ticket.id)
 *   - Title cursor/textDecoration styles when onSelect is provided vs. omitted
 */

import { describe, it, expect, vi } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import { TicketCard } from '../components/TicketCard';
import type { Ticket } from '../types/ticket';

const baseTicket: Ticket = {
  id: 'TICKET-9999',
  title: 'Sample ticket for coverage',
  description: 'A ticket used to exercise onSelect behavior.',
  priority: 'medium',
  status: 'open',
  createdAt: new Date('2024-02-01'),
  updatedAt: new Date('2024-02-01'),
  assignee: 'Coverage Bot',
  tags: ['coverage'],
};

describe('TicketCard - onSelect handler', () => {
  it('onSelect が渡されている場合、タイトルクリックで onSelect(ticket.id) が呼ばれる', () => {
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

  it('onSelect が渡されている場合、タイトルは pointer + underline で表示される', () => {
    const { container, unmount } = render(
      <TicketCard
        ticket={baseTicket}
        onStatusChange={vi.fn()}
        onDelete={vi.fn()}
        onSelect={vi.fn()}
      />
    );
    try {
      const title = within(container).getByTestId('ticket-title') as HTMLElement;
      expect(title.style.cursor).toBe('pointer');
      expect(title.style.textDecoration).toBe('underline');
    } finally {
      unmount();
    }
  });

  it('onSelect が未指定でもタイトルクリックは安全に no-op となる', () => {
    const { container, unmount } = render(
      <TicketCard
        ticket={baseTicket}
        onStatusChange={vi.fn()}
        onDelete={vi.fn()}
      />
    );
    try {
      const title = within(container).getByTestId('ticket-title') as HTMLElement;
      expect(title.style.cursor).toBe('default');
      expect(title.style.textDecoration).toBe('none');
      expect(() => fireEvent.click(title)).not.toThrow();
    } finally {
      unmount();
    }
  });
});
