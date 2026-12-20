/**
 * Coverage tests for TicketForm component.
 *
 * Covers the assignee input onChange handler (TicketForm.tsx line 113)
 * that existing PBT tests do not exercise.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import { TicketForm } from '../components/TicketForm';

describe('TicketForm - assignee field', () => {
  it('passes a trimmed assignee value to onSubmit', () => {
    const onSubmit = vi.fn();
    const { container } = render(<TicketForm onSubmit={onSubmit} onCancel={vi.fn()} />);
    const q = within(container);

    fireEvent.change(q.getByTestId('title-input'), { target: { value: 'Bug report' } });
    fireEvent.change(q.getByTestId('description-input'), { target: { value: 'Something is broken' } });
    fireEvent.change(q.getByTestId('assignee-input'), { target: { value: '  Carol  ' } });

    fireEvent.submit(q.getByTestId('ticket-form'));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      title: 'Bug report',
      description: 'Something is broken',
      assignee: 'Carol',
    });
  });

  it('omits assignee (undefined) when the input is blank or whitespace only', () => {
    const onSubmit = vi.fn();
    const { container } = render(<TicketForm onSubmit={onSubmit} onCancel={vi.fn()} />);
    const q = within(container);

    fireEvent.change(q.getByTestId('title-input'), { target: { value: 'Another bug' } });
    fireEvent.change(q.getByTestId('description-input'), { target: { value: 'Details' } });
    fireEvent.change(q.getByTestId('assignee-input'), { target: { value: '   ' } });

    fireEvent.submit(q.getByTestId('ticket-form'));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0].assignee).toBeUndefined();
  });

  it('shows the too-long title error when title exceeds 200 characters', () => {
    const onSubmit = vi.fn();
    const { container } = render(<TicketForm onSubmit={onSubmit} onCancel={vi.fn()} />);
    const q = within(container);

    fireEvent.change(q.getByTestId('title-input'), { target: { value: 'a'.repeat(201) } });
    fireEvent.change(q.getByTestId('description-input'), { target: { value: 'ok' } });

    fireEvent.submit(q.getByTestId('ticket-form'));

    expect(onSubmit).not.toHaveBeenCalled();
    const err = q.getByTestId('title-error');
    expect(err.textContent).toBe('Title must be 200 characters or less');
  });
});
