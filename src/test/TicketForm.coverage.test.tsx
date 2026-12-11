/**
 * Coverage-focused tests for TicketForm.tsx
 *
 * Targets previously uncovered line:
 *   - 113: onChange handler on the assignee input (setAssignee)
 */

import { describe, it, expect, vi } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import { TicketForm } from '../components/TicketForm';

describe('TicketForm - assignee input (coverage)', () => {
  it('updates the assignee input value when the user types', () => {
    const { container, unmount } = render(
      <TicketForm onSubmit={vi.fn()} onCancel={vi.fn()} />
    );
    try {
      const assignee = within(container).getByTestId('assignee-input') as HTMLInputElement;
      expect(assignee.value).toBe('');

      fireEvent.change(assignee, { target: { value: 'Dana' } });
      expect(assignee.value).toBe('Dana');

      fireEvent.change(assignee, { target: { value: 'Elena' } });
      expect(assignee.value).toBe('Elena');
    } finally {
      unmount();
    }
  });

  it('submits the trimmed assignee alongside the other form fields', () => {
    const onSubmit = vi.fn();
    const { container, unmount } = render(
      <TicketForm onSubmit={onSubmit} onCancel={vi.fn()} />
    );
    try {
      const q = within(container);
      fireEvent.change(q.getByTestId('title-input'), { target: { value: 'New bug' } });
      fireEvent.change(q.getByTestId('description-input'), { target: { value: 'Repro steps' } });
      fireEvent.change(q.getByTestId('assignee-input'), { target: { value: '  Frank  ' } });
      fireEvent.click(q.getByTestId('submit-button'));

      expect(onSubmit).toHaveBeenCalledTimes(1);
      const submitted = onSubmit.mock.calls[0][0];
      expect(submitted.title).toBe('New bug');
      expect(submitted.description).toBe('Repro steps');
      expect(submitted.assignee).toBe('Frank');
    } finally {
      unmount();
    }
  });

  it('omits assignee (undefined) when the field is blank after trim', () => {
    const onSubmit = vi.fn();
    const { container, unmount } = render(
      <TicketForm onSubmit={onSubmit} onCancel={vi.fn()} />
    );
    try {
      const q = within(container);
      fireEvent.change(q.getByTestId('title-input'), { target: { value: 'Title' } });
      fireEvent.change(q.getByTestId('description-input'), { target: { value: 'Desc' } });
      fireEvent.change(q.getByTestId('assignee-input'), { target: { value: '   ' } });
      fireEvent.click(q.getByTestId('submit-button'));

      expect(onSubmit).toHaveBeenCalledTimes(1);
      expect(onSubmit.mock.calls[0][0].assignee).toBeUndefined();
    } finally {
      unmount();
    }
  });
});
