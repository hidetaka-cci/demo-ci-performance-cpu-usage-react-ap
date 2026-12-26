import { describe, it, expect, vi } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import { TicketForm } from '../components/TicketForm';

function fillRequired(container: HTMLElement) {
  const q = within(container);
  fireEvent.change(q.getByTestId('title-input'), { target: { value: 'A valid title' } });
  fireEvent.change(q.getByTestId('description-input'), { target: { value: 'A valid description' } });
}

describe('TicketForm - assignee field', () => {
  it('typing into assignee updates the input value', () => {
    const { container } = render(<TicketForm onSubmit={vi.fn()} onCancel={vi.fn()} />);
    const input = within(container).getByTestId('assignee-input') as HTMLInputElement;

    fireEvent.change(input, { target: { value: 'Alice' } });

    expect(input.value).toBe('Alice');
  });

  it('submitted payload includes the trimmed assignee when provided', () => {
    const onSubmit = vi.fn();
    const { container } = render(<TicketForm onSubmit={onSubmit} onCancel={vi.fn()} />);
    fillRequired(container);

    fireEvent.change(within(container).getByTestId('assignee-input'), {
      target: { value: '  Bob  ' },
    });
    fireEvent.submit(within(container).getByTestId('ticket-form'));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ assignee: 'Bob' });
  });

  it('submitted payload has undefined assignee when field is blank or whitespace', () => {
    const onSubmit = vi.fn();
    const { container } = render(<TicketForm onSubmit={onSubmit} onCancel={vi.fn()} />);
    fillRequired(container);

    fireEvent.change(within(container).getByTestId('assignee-input'), {
      target: { value: '   ' },
    });
    fireEvent.submit(within(container).getByTestId('ticket-form'));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0].assignee).toBeUndefined();
  });

  it('assignee field is optional — submit succeeds without touching it', () => {
    const onSubmit = vi.fn();
    const { container } = render(<TicketForm onSubmit={onSubmit} onCancel={vi.fn()} />);
    fillRequired(container);

    fireEvent.submit(within(container).getByTestId('ticket-form'));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0].assignee).toBeUndefined();
  });
});
