import { describe, it, expect, vi } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import { TicketForm } from '../components/TicketForm';

describe('TicketForm - assignee field', () => {
  it('passes the typed assignee value to onSubmit', () => {
    const onSubmit = vi.fn();
    const { container } = render(<TicketForm onSubmit={onSubmit} onCancel={vi.fn()} />);
    const q = within(container);

    fireEvent.change(q.getByTestId('title-input'), { target: { value: 'Fix bug' } });
    fireEvent.change(q.getByTestId('description-input'), { target: { value: 'Bug description' } });
    fireEvent.change(q.getByTestId('assignee-input'), { target: { value: 'Alice' } });
    fireEvent.click(q.getByTestId('submit-button'));

    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onSubmit.mock.calls[0][0].assignee).toBe('Alice');
  });

  it('shows a title error when the title exceeds 200 characters', () => {
    const onSubmit = vi.fn();
    const { container } = render(<TicketForm onSubmit={onSubmit} onCancel={vi.fn()} />);
    const q = within(container);

    fireEvent.change(q.getByTestId('title-input'), { target: { value: 'a'.repeat(201) } });
    fireEvent.change(q.getByTestId('description-input'), { target: { value: 'Some description' } });
    fireEvent.click(q.getByTestId('submit-button'));

    expect(q.getByTestId('title-error')).toHaveTextContent('Title must be 200 characters or less');
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
