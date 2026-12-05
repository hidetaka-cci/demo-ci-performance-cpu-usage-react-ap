/**
 * Unit tests for TicketForm's assignee input field.
 *
 * Covers line not reached by the existing PBT suite:
 *   - TicketForm.tsx:113  onChange={e => setAssignee(e.target.value)}
 *
 * Existing PBT tests never interact with the assignee-input element.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import { TicketForm } from '../components/TicketForm';

describe('TicketForm - assignee field', () => {
  it('assignee入力値がsubmit時にそのまま渡される', () => {
    const onSubmit = vi.fn();
    const { container, unmount } = render(
      <TicketForm onSubmit={onSubmit} onCancel={vi.fn()} />
    );
    try {
      const q = within(container);
      fireEvent.change(q.getByTestId('title-input'), { target: { value: 'Bug report' } });
      fireEvent.change(q.getByTestId('description-input'), { target: { value: 'Something went wrong' } });
      fireEvent.change(q.getByTestId('assignee-input'), { target: { value: 'Alice' } });
      fireEvent.click(q.getByTestId('submit-button'));

      expect(onSubmit).toHaveBeenCalledOnce();
      expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ assignee: 'Alice' }));
    } finally {
      unmount();
    }
  });

  it('assignee を空白のままにすると undefined としてsubmitされる', () => {
    const onSubmit = vi.fn();
    const { container, unmount } = render(
      <TicketForm onSubmit={onSubmit} onCancel={vi.fn()} />
    );
    try {
      const q = within(container);
      fireEvent.change(q.getByTestId('title-input'), { target: { value: 'Bug report' } });
      fireEvent.change(q.getByTestId('description-input'), { target: { value: 'Something went wrong' } });
      fireEvent.click(q.getByTestId('submit-button'));

      expect(onSubmit).toHaveBeenCalledOnce();
      expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ assignee: undefined }));
    } finally {
      unmount();
    }
  });

  it('assignee にスペースのみ入力すると undefined としてsubmitされる', () => {
    const onSubmit = vi.fn();
    const { container, unmount } = render(
      <TicketForm onSubmit={onSubmit} onCancel={vi.fn()} />
    );
    try {
      const q = within(container);
      fireEvent.change(q.getByTestId('title-input'), { target: { value: 'Bug report' } });
      fireEvent.change(q.getByTestId('description-input'), { target: { value: 'Something went wrong' } });
      fireEvent.change(q.getByTestId('assignee-input'), { target: { value: '   ' } });
      fireEvent.click(q.getByTestId('submit-button'));

      expect(onSubmit).toHaveBeenCalledOnce();
      expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ assignee: undefined }));
    } finally {
      unmount();
    }
  });
});
