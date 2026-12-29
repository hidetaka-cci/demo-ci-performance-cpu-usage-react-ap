/**
 * Tests for TicketForm's assignee input field.
 *
 * Covers the previously-uncovered onChange handler on TicketForm.tsx line 113
 * and the branch where the trimmed assignee is forwarded in onSubmit payload.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import { TicketForm } from '../components/TicketForm';

describe('TicketForm - assignee input', () => {
  it('updates the assignee input value as the user types', () => {
    const { container } = render(
      <TicketForm onSubmit={vi.fn()} onCancel={vi.fn()} />,
    );
    const input = within(container).getByTestId('assignee-input') as HTMLInputElement;
    expect(input.value).toBe('');

    fireEvent.change(input, { target: { value: 'Dana' } });
    expect(input.value).toBe('Dana');
  });

  it('forwards a trimmed assignee value in onSubmit payload', () => {
    const onSubmit = vi.fn();
    const { container } = render(
      <TicketForm onSubmit={onSubmit} onCancel={vi.fn()} />,
    );
    const q = within(container);
    fireEvent.change(q.getByTestId('title-input'), { target: { value: 'A title' } });
    fireEvent.change(q.getByTestId('description-input'), { target: { value: 'A description' } });
    fireEvent.change(q.getByTestId('assignee-input'), { target: { value: '  Dana  ' } });
    fireEvent.click(q.getByTestId('submit-button'));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      title: 'A title',
      description: 'A description',
      assignee: 'Dana',
    });
  });

  it('submits assignee as undefined when the input is only whitespace', () => {
    const onSubmit = vi.fn();
    const { container } = render(
      <TicketForm onSubmit={onSubmit} onCancel={vi.fn()} />,
    );
    const q = within(container);
    fireEvent.change(q.getByTestId('title-input'), { target: { value: 'A title' } });
    fireEvent.change(q.getByTestId('description-input'), { target: { value: 'A description' } });
    fireEvent.change(q.getByTestId('assignee-input'), { target: { value: '   ' } });
    fireEvent.click(q.getByTestId('submit-button'));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0].assignee).toBeUndefined();
  });

  it('submits assignee as undefined when the input is left empty', () => {
    const onSubmit = vi.fn();
    const { container } = render(
      <TicketForm onSubmit={onSubmit} onCancel={vi.fn()} />,
    );
    const q = within(container);
    fireEvent.change(q.getByTestId('title-input'), { target: { value: 'A title' } });
    fireEvent.change(q.getByTestId('description-input'), { target: { value: 'A description' } });
    fireEvent.click(q.getByTestId('submit-button'));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0].assignee).toBeUndefined();
  });
});
