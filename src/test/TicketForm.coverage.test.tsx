/**
 * Unit tests for TicketForm's assignee input and max-length title validation.
 *
 * Covers:
 *  - TicketForm.tsx line 113 (setAssignee onChange), including the
 *    `assignee?.trim() || undefined` branch at line 33.
 *  - The `title.trim().length > 200` validation branch at line 20.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import { TicketForm } from '../components/TicketForm';
import type { TicketFormData } from '../types/ticket';

function fillValidTitleAndDescription(container: HTMLElement) {
  const q = within(container);
  fireEvent.change(q.getByTestId('title-input'), {
    target: { value: 'A valid title' },
  });
  fireEvent.change(q.getByTestId('description-input'), {
    target: { value: 'A valid description' },
  });
}

describe('TicketForm - assignee field', () => {
  it('typing into assignee-input updates the value', () => {
    const { container } = render(
      <TicketForm onSubmit={vi.fn()} onCancel={vi.fn()} />
    );
    const assigneeInput = within(container).getByTestId(
      'assignee-input'
    ) as HTMLInputElement;
    fireEvent.change(assigneeInput, { target: { value: 'Carol' } });
    expect(assigneeInput.value).toBe('Carol');
  });

  it('submitting with a non-empty assignee passes a trimmed string', () => {
    const onSubmit = vi.fn<(data: TicketFormData) => void>();
    const { container } = render(
      <TicketForm onSubmit={onSubmit} onCancel={vi.fn()} />
    );
    fillValidTitleAndDescription(container);
    fireEvent.change(within(container).getByTestId('assignee-input'), {
      target: { value: '  Dave  ' },
    });
    fireEvent.submit(within(container).getByTestId('ticket-form'));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0].assignee).toBe('Dave');
  });

  it('submitting with a whitespace-only assignee passes undefined', () => {
    const onSubmit = vi.fn<(data: TicketFormData) => void>();
    const { container } = render(
      <TicketForm onSubmit={onSubmit} onCancel={vi.fn()} />
    );
    fillValidTitleAndDescription(container);
    fireEvent.change(within(container).getByTestId('assignee-input'), {
      target: { value: '   ' },
    });
    fireEvent.submit(within(container).getByTestId('ticket-form'));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0].assignee).toBeUndefined();
  });

  it('submitting with assignee left empty passes undefined', () => {
    const onSubmit = vi.fn<(data: TicketFormData) => void>();
    const { container } = render(
      <TicketForm onSubmit={onSubmit} onCancel={vi.fn()} />
    );
    fillValidTitleAndDescription(container);
    fireEvent.submit(within(container).getByTestId('ticket-form'));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0].assignee).toBeUndefined();
  });
});

describe('TicketForm - title max-length validation', () => {
  it('shows a max-length error when the title exceeds 200 characters', () => {
    const onSubmit = vi.fn();
    const { container } = render(
      <TicketForm onSubmit={onSubmit} onCancel={vi.fn()} />
    );
    const tooLong = 'x'.repeat(201);
    fireEvent.change(within(container).getByTestId('title-input'), {
      target: { value: tooLong },
    });
    fireEvent.change(within(container).getByTestId('description-input'), {
      target: { value: 'Non-empty description' },
    });
    fireEvent.submit(within(container).getByTestId('ticket-form'));

    const err = within(container).getByTestId('title-error');
    expect(err.textContent).toBe('Title must be 200 characters or less');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('accepts a title of exactly 200 characters', () => {
    const onSubmit = vi.fn<(data: TicketFormData) => void>();
    const { container } = render(
      <TicketForm onSubmit={onSubmit} onCancel={vi.fn()} />
    );
    const exact = 'y'.repeat(200);
    fireEvent.change(within(container).getByTestId('title-input'), {
      target: { value: exact },
    });
    fireEvent.change(within(container).getByTestId('description-input'), {
      target: { value: 'Non-empty description' },
    });
    fireEvent.submit(within(container).getByTestId('ticket-form'));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0].title).toBe(exact);
  });
});
