/**
 * Property-Based Tests for TicketCard onSelect interaction.
 *
 * Covers the title click handler which invokes the optional onSelect callback.
 * Also covers the visual affordances applied when onSelect is provided
 * (cursor: pointer + underline on the title) vs. when it is omitted.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import * as fc from 'fast-check';
import { TicketCard } from '../components/TicketCard';
import type { Ticket, Priority, Status } from '../types/ticket';

const priorityArb = fc.constantFrom<Priority>('low', 'medium', 'high', 'critical');
const statusArb = fc.constantFrom<Status>('open', 'in_progress', 'resolved', 'closed');

const ticketArb: fc.Arbitrary<Ticket> = fc.record({
  id: fc.stringMatching(/^TICKET-\d{4}$/),
  title: fc.string({ minLength: 1, maxLength: 100 }).filter(s => s.trim().length > 0),
  description: fc.string({ minLength: 1, maxLength: 200 }).filter(s => s.trim().length > 0),
  priority: priorityArb,
  status: statusArb,
  createdAt: fc.date({ min: new Date('2020-01-01'), max: new Date('2025-12-31') }),
  updatedAt: fc.date({ min: new Date('2020-01-01'), max: new Date('2025-12-31') }),
  assignee: fc.option(
    fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0),
    { nil: undefined }
  ),
  tags: fc.array(
    fc.string({ minLength: 1, maxLength: 20 }).filter(s => s.trim().length > 0),
    { maxLength: 5 }
  ),
});

// Keep runs modest — the existing suite has already covered rendering heavily.
const NUM_RUNS = 100;

describe('TicketCard - onSelect interaction', () => {
  it('title クリックで onSelect がチケット ID 付きで呼ばれる', () => {
    fc.assert(
      fc.property(ticketArb, (ticket) => {
        const onSelect = vi.fn();
        const { unmount, container } = render(
          <TicketCard
            ticket={ticket}
            onStatusChange={vi.fn()}
            onDelete={vi.fn()}
            onSelect={onSelect}
          />
        );
        try {
          fireEvent.click(within(container).getByTestId('ticket-title'));
          expect(onSelect).toHaveBeenCalledOnce();
          expect(onSelect).toHaveBeenCalledWith(ticket.id);
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });

  it('onSelect が未指定でも title クリックはクラッシュしない', () => {
    fc.assert(
      fc.property(ticketArb, (ticket) => {
        const { unmount, container } = render(
          <TicketCard ticket={ticket} onStatusChange={vi.fn()} onDelete={vi.fn()} />
        );
        try {
          const title = within(container).getByTestId('ticket-title');
          expect(() => fireEvent.click(title)).not.toThrow();
          // タイトルは依然として表示されている (再レンダリング後も存在する)
          expect(within(container).getByTestId('ticket-title')).toBeInTheDocument();
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });

  it('onSelect が指定されたときのみ title は clickable スタイルになる', () => {
    fc.assert(
      fc.property(ticketArb, fc.boolean(), (ticket, hasOnSelect) => {
        const { unmount, container } = render(
          <TicketCard
            ticket={ticket}
            onStatusChange={vi.fn()}
            onDelete={vi.fn()}
            onSelect={hasOnSelect ? vi.fn() : undefined}
          />
        );
        try {
          const title = within(container).getByTestId('ticket-title') as HTMLElement;
          if (hasOnSelect) {
            expect(title.style.cursor).toBe('pointer');
            expect(title.style.textDecoration).toBe('underline');
          } else {
            expect(title.style.cursor).toBe('default');
            expect(title.style.textDecoration).toBe('none');
          }
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });

  it('複数回クリックすると onSelect は同じ ID で複数回呼ばれる', () => {
    fc.assert(
      fc.property(ticketArb, fc.integer({ min: 1, max: 5 }), (ticket, clicks) => {
        const onSelect = vi.fn();
        const { unmount, container } = render(
          <TicketCard
            ticket={ticket}
            onStatusChange={vi.fn()}
            onDelete={vi.fn()}
            onSelect={onSelect}
          />
        );
        try {
          const title = within(container).getByTestId('ticket-title');
          for (let i = 0; i < clicks; i++) fireEvent.click(title);
          expect(onSelect).toHaveBeenCalledTimes(clicks);
          onSelect.mock.calls.forEach(call => expect(call[0]).toBe(ticket.id));
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });
});
