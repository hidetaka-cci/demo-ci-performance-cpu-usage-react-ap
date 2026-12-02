/**
 * Focused tests for TicketForm's assignee input.
 *
 * Covers previously uncovered line:
 *   - TicketForm.tsx:113  onChange={e => setAssignee(e.target.value)}
 */

import { describe, it, expect, vi } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import { TicketForm } from '../components/TicketForm';

function renderForm() {
  const onSubmit = vi.fn();
  const onCancel = vi.fn();
  const result = render(<TicketForm onSubmit={onSubmit} onCancel={onCancel} />);
  const q = within(result.container);
  return { ...result, q, onSubmit, onCancel };
}

describe('TicketForm - assignee input', () => {
  it('typing in assignee input updates its value', () => {
    const { q } = renderForm();
    const assigneeInput = q.getByTestId('assignee-input') as HTMLInputElement;

    fireEvent.change(assigneeInput, { target: { value: 'Alice' } });

    expect(assigneeInput.value).toBe('Alice');
  });

  it('submitting with an assignee passes trimmed assignee to onSubmit', () => {
    const { q, onSubmit } = renderForm();

    fireEvent.change(q.getByTestId('title-input'), { target: { value: 'Test Title' } });
    fireEvent.change(q.getByTestId('description-input'), { target: { value: 'Test Description' } });
    fireEvent.change(q.getByTestId('assignee-input'), { target: { value: '  Bob  ' } });
    fireEvent.click(q.getByTestId('submit-button'));

    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onSubmit.mock.calls[0][0].assignee).toBe('Bob');
  });

  it('submitting with an empty assignee passes undefined to onSubmit', () => {
    const { q, onSubmit } = renderForm();

    fireEvent.change(q.getByTestId('title-input'), { target: { value: 'Test Title' } });
    fireEvent.change(q.getByTestId('description-input'), { target: { value: 'Test Description' } });
    // assignee left empty
    fireEvent.click(q.getByTestId('submit-button'));

    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onSubmit.mock.calls[0][0].assignee).toBeUndefined();
  });

  it('submitting with whitespace-only assignee passes undefined to onSubmit', () => {
    const { q, onSubmit } = renderForm();

    fireEvent.change(q.getByTestId('title-input'), { target: { value: 'Test Title' } });
    fireEvent.change(q.getByTestId('description-input'), { target: { value: 'Test Description' } });
    fireEvent.change(q.getByTestId('assignee-input'), { target: { value: '   ' } });
    fireEvent.click(q.getByTestId('submit-button'));

    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onSubmit.mock.calls[0][0].assignee).toBeUndefined();
  });

  it('changing assignee multiple times reflects the latest value', () => {
    const { q, onSubmit } = renderForm();

    const assigneeInput = q.getByTestId('assignee-input') as HTMLInputElement;
    fireEvent.change(assigneeInput, { target: { value: 'Alice' } });
    fireEvent.change(assigneeInput, { target: { value: 'Bob' } });
    fireEvent.change(assigneeInput, { target: { value: 'Charlie' } });

    fireEvent.change(q.getByTestId('title-input'), { target: { value: 'Test Title' } });
    fireEvent.change(q.getByTestId('description-input'), { target: { value: 'Test Description' } });
    fireEvent.click(q.getByTestId('submit-button'));

    expect(onSubmit.mock.calls[0][0].assignee).toBe('Charlie');
  });
});
