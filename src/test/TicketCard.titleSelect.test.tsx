/**
 * Coverage tests for TicketCard.tsx title onClick / onSelect handling.
 *
 * Target: src/components/TicketCard.tsx line 79
 *   onClick={() => onSelect?.(ticket.id)}
 *
 * Complements the existing property-based tests which never click the title.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import { TicketCard } from '../components/TicketCard';
import type { Ticket } from '../types/ticket';

function makeTicket(overrides: Partial<Ticket> = {}): Ticket {
  return {
    id: 'TICKET-1234',
    title: 'Sample title',
    description: 'Sample description',
    priority: 'medium',
    status: 'open',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-02'),
    tags: [],
    ...overrides,
  };
}

describe('TicketCard - title onSelect', () => {
  it('タイトルをクリックすると onSelect にチケット ID が渡される', () => {
    const ticket = makeTicket({ id: 'TICKET-5678' });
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
      const title = within(container).getByTestId('ticket-title');
      fireEvent.click(title);
      expect(onSelect).toHaveBeenCalledTimes(1);
      expect(onSelect).toHaveBeenCalledWith('TICKET-5678');
    } finally {
      unmount();
    }
  });

  it('onSelect 未指定時でもタイトルクリックでクラッシュしない', () => {
    const ticket = makeTicket();
    const { container, unmount } = render(
      <TicketCard
        ticket={ticket}
        onStatusChange={vi.fn()}
        onDelete={vi.fn()}
      />
    );
    try {
      const title = within(container).getByTestId('ticket-title');
      expect(() => fireEvent.click(title)).not.toThrow();
      // Title still present post-click.
      expect(title).toBeInTheDocument();
    } finally {
      unmount();
    }
  });

  it('onSelect 未指定時、タイトルのカーソルは default になる', () => {
    const ticket = makeTicket();
    const { container, unmount } = render(
      <TicketCard
        ticket={ticket}
        onStatusChange={vi.fn()}
        onDelete={vi.fn()}
      />
    );
    try {
      const title = within(container).getByTestId('ticket-title') as HTMLElement;
      expect(title.style.cursor).toBe('default');
      expect(title.style.textDecoration).toBe('none');
    } finally {
      unmount();
    }
  });

  it('onSelect 指定時、タイトルのカーソルは pointer になる', () => {
    const ticket = makeTicket();
    const { container, unmount } = render(
      <TicketCard
        ticket={ticket}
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
});
