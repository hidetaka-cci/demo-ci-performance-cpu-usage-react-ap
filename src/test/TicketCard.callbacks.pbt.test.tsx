/**
 * Property-Based Tests for TicketCard callback behavior
 *
 * 既存の TicketCard.pbt.test.tsx がレンダリング確認を担当しているのに対し、
 * こちらはクリックハンドラの呼び出し / 引数 / nextStatus 遷移ロジックを検証する。
 *
 * ※ try/finally で必ず unmount。within(container) で DOM スコープを限定。
 */

import { describe, it, expect, vi } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import * as fc from 'fast-check';
import { TicketCard } from '../components/TicketCard';
import type { Ticket, Priority, Status } from '../types/ticket';

// ── Arbitraries ───────────────────────────────────────────────────────────────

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
  ).map(tags => [...new Set(tags)]),
});

const NUM_RUNS = 200;

// ── onDelete callback ─────────────────────────────────────────────────────────

describe('TicketCard - onDelete callback', () => {
  it('Delete ボタンクリックで onDelete が呼ばれる', () => {
    fc.assert(
      fc.property(ticketArb, (ticket) => {
        const onDelete = vi.fn();
        const { unmount, container } = render(
          <TicketCard
            ticket={ticket}
            onStatusChange={vi.fn()}
            onDelete={onDelete}
          />
        );
        try {
          fireEvent.click(within(container).getByTestId('delete-button'));
          expect(onDelete).toHaveBeenCalledOnce();
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });

  it('onDelete には対象チケットの id が渡される', () => {
    fc.assert(
      fc.property(ticketArb, (ticket) => {
        const onDelete = vi.fn();
        const { unmount, container } = render(
          <TicketCard
            ticket={ticket}
            onStatusChange={vi.fn()}
            onDelete={onDelete}
          />
        );
        try {
          fireEvent.click(within(container).getByTestId('delete-button'));
          expect(onDelete).toHaveBeenCalledWith(ticket.id);
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });

  it('クリックしない限り onDelete は呼ばれない', () => {
    fc.assert(
      fc.property(ticketArb, (ticket) => {
        const onDelete = vi.fn();
        const { unmount } = render(
          <TicketCard
            ticket={ticket}
            onStatusChange={vi.fn()}
            onDelete={onDelete}
          />
        );
        try {
          expect(onDelete).not.toHaveBeenCalled();
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });
});

// ── onStatusChange callback / nextStatus mapping ──────────────────────────────

const expectedNextStatus: Record<Status, Status> = {
  open: 'in_progress',
  in_progress: 'resolved',
  resolved: 'closed',
  closed: 'open',
};

describe('TicketCard - onStatusChange callback & nextStatus', () => {
  it('ステータス進行ボタンのクリックで onStatusChange が呼ばれる', () => {
    fc.assert(
      fc.property(ticketArb, (ticket) => {
        const onStatusChange = vi.fn();
        const { unmount, container } = render(
          <TicketCard
            ticket={ticket}
            onStatusChange={onStatusChange}
            onDelete={vi.fn()}
          />
        );
        try {
          fireEvent.click(within(container).getByTestId('advance-status-button'));
          expect(onStatusChange).toHaveBeenCalledOnce();
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });

  it('onStatusChange には対象 id と nextStatus[status] が渡される', () => {
    fc.assert(
      fc.property(ticketArb, (ticket) => {
        const onStatusChange = vi.fn();
        const { unmount, container } = render(
          <TicketCard
            ticket={ticket}
            onStatusChange={onStatusChange}
            onDelete={vi.fn()}
          />
        );
        try {
          fireEvent.click(within(container).getByTestId('advance-status-button'));
          expect(onStatusChange).toHaveBeenCalledWith(
            ticket.id,
            expectedNextStatus[ticket.status]
          );
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });

  it('進行ボタンのラベルは nextStatus のラベルを含む', () => {
    const statusLabel: Record<Status, string> = {
      open: 'Open',
      in_progress: 'In Progress',
      resolved: 'Resolved',
      closed: 'Closed',
    };
    fc.assert(
      fc.property(ticketArb, (ticket) => {
        const { unmount, container } = render(
          <TicketCard
            ticket={ticket}
            onStatusChange={vi.fn()}
            onDelete={vi.fn()}
          />
        );
        try {
          const btn = within(container).getByTestId('advance-status-button');
          expect(btn.textContent).toContain(statusLabel[expectedNextStatus[ticket.status]]);
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });
});

// ── onSelect callback (optional) ──────────────────────────────────────────────

describe('TicketCard - onSelect callback (optional)', () => {
  it('onSelect が渡されている場合、タイトルクリックで呼ばれる', () => {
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
          expect(onSelect).toHaveBeenCalledWith(ticket.id);
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });

  it('onSelect が省略されていても、タイトルクリックでクラッシュしない', () => {
    fc.assert(
      fc.property(ticketArb, (ticket) => {
        const { unmount, container } = render(
          <TicketCard
            ticket={ticket}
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
      }),
      { numRuns: NUM_RUNS }
    );
  });

  it('onSelect が渡されるとタイトルの cursor は pointer', () => {
    fc.assert(
      fc.property(ticketArb, (ticket) => {
        const { unmount, container } = render(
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
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });

  it('onSelect が省略されるとタイトルの cursor は default', () => {
    fc.assert(
      fc.property(ticketArb, (ticket) => {
        const { unmount, container } = render(
          <TicketCard
            ticket={ticket}
            onStatusChange={vi.fn()}
            onDelete={vi.fn()}
          />
        );
        try {
          const title = within(container).getByTestId('ticket-title') as HTMLElement;
          expect(title.style.cursor).toBe('default');
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });
});
