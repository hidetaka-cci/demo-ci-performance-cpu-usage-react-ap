import { describe, it, expect, vi } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import { TicketForm } from '../components/TicketForm';

describe('TicketForm - assignee field', () => {
  it('typing in the assignee input updates the displayed value', () => {
    const { container, unmount } = render(<TicketForm onSubmit={vi.fn()} onCancel={vi.fn()} />);
    try {
      const input = within(container).getByTestId('assignee-input') as HTMLInputElement;
      fireEvent.change(input, { target: { value: 'Bob' } });
      expect(input.value).toBe('Bob');
    } finally {
      unmount();
    }
  });

  it('submitted data includes the trimmed assignee value when provided', () => {
    const onSubmit = vi.fn();
    const { container, unmount } = render(<TicketForm onSubmit={onSubmit} onCancel={vi.fn()} />);
    try {
      const q = within(container);
      fireEvent.change(q.getByTestId('title-input'), { target: { value: 'My Title' } });
      fireEvent.change(q.getByTestId('description-input'), { target: { value: 'My Description' } });
      fireEvent.change(q.getByTestId('assignee-input'), { target: { value: '  Alice  ' } });
      fireEvent.click(q.getByTestId('submit-button'));
      expect(onSubmit).toHaveBeenCalledOnce();
      expect(onSubmit.mock.calls[0][0].assignee).toBe('Alice');
    } finally {
      unmount();
    }
  });

  it('submitted data has undefined assignee when the field is empty', () => {
    const onSubmit = vi.fn();
    const { container, unmount } = render(<TicketForm onSubmit={onSubmit} onCancel={vi.fn()} />);
    try {
      const q = within(container);
      fireEvent.change(q.getByTestId('title-input'), { target: { value: 'My Title' } });
      fireEvent.change(q.getByTestId('description-input'), { target: { value: 'My Description' } });
      fireEvent.click(q.getByTestId('submit-button'));
      expect(onSubmit).toHaveBeenCalledOnce();
      expect(onSubmit.mock.calls[0][0].assignee).toBeUndefined();
    } finally {
      unmount();
    }
  });
});
