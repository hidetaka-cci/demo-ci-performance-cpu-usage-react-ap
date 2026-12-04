/**
 * Edge case tests for TicketForm validation
 *
 * Covers validation branches not exercised by the PBT suite:
 * - Title longer than 200 characters
 * - Whitespace-only assignee submitted as undefined
 * - Non-empty assignee included in form data
 */

import { describe, it, expect, vi } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import { TicketForm } from '../components/TicketForm';

function renderForm() {
  const onSubmit = vi.fn();
  const onCancel = vi.fn();
  const result = render(<TicketForm onSubmit={onSubmit} onCancel={onCancel} />);
  return { ...result, q: within(result.container), onSubmit, onCancel };
}

describe('TicketForm - title length validation', () => {
  it('title longer than 200 characters shows length error', () => {
    const { q, onSubmit } = renderForm();

    fireEvent.change(q.getByTestId('title-input'), {
      target: { value: 'a'.repeat(201) },
    });
    fireEvent.change(q.getByTestId('description-input'), {
      target: { value: 'Valid description' },
    });
    fireEvent.click(q.getByTestId('submit-button'));

    expect(q.getByTestId('title-error').textContent).toBe(
      'Title must be 200 characters or less'
    );
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('title exactly 200 characters is accepted', () => {
    const { q, onSubmit } = renderForm();

    fireEvent.change(q.getByTestId('title-input'), {
      target: { value: 'a'.repeat(200) },
    });
    fireEvent.change(q.getByTestId('description-input'), {
      target: { value: 'Valid description' },
    });
    fireEvent.click(q.getByTestId('submit-button'));

    expect(q.queryByTestId('title-error')).not.toBeInTheDocument();
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('title of 199 characters is accepted', () => {
    const { q, onSubmit } = renderForm();

    fireEvent.change(q.getByTestId('title-input'), {
      target: { value: 'b'.repeat(199) },
    });
    fireEvent.change(q.getByTestId('description-input'), {
      target: { value: 'Valid description' },
    });
    fireEvent.click(q.getByTestId('submit-button'));

    expect(q.queryByTestId('title-error')).not.toBeInTheDocument();
    expect(onSubmit).toHaveBeenCalledOnce();
  });
});

describe('TicketForm - assignee field handling', () => {
  it('whitespace-only assignee is submitted as undefined', () => {
    const { q, onSubmit } = renderForm();

    fireEvent.change(q.getByTestId('title-input'), {
      target: { value: 'Valid title' },
    });
    fireEvent.change(q.getByTestId('description-input'), {
      target: { value: 'Valid description' },
    });
    fireEvent.change(q.getByTestId('assignee-input'), {
      target: { value: '   ' },
    });
    fireEvent.click(q.getByTestId('submit-button'));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ assignee: undefined })
    );
  });

  it('non-empty assignee value is trimmed and included in submitted data', () => {
    const { q, onSubmit } = renderForm();

    fireEvent.change(q.getByTestId('title-input'), {
      target: { value: 'Valid title' },
    });
    fireEvent.change(q.getByTestId('description-input'), {
      target: { value: 'Valid description' },
    });
    fireEvent.change(q.getByTestId('assignee-input'), {
      target: { value: '  Alice  ' },
    });
    fireEvent.click(q.getByTestId('submit-button'));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ assignee: 'Alice' })
    );
  });

  it('empty assignee field submits undefined', () => {
    const { q, onSubmit } = renderForm();

    fireEvent.change(q.getByTestId('title-input'), {
      target: { value: 'Valid title' },
    });
    fireEvent.change(q.getByTestId('description-input'), {
      target: { value: 'Valid description' },
    });
    // Leave assignee empty (default)
    fireEvent.click(q.getByTestId('submit-button'));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ assignee: undefined })
    );
  });
});

describe('TicketForm - tags parsing', () => {
  it('empty tags input submits empty array', () => {
    const { q, onSubmit } = renderForm();

    fireEvent.change(q.getByTestId('title-input'), {
      target: { value: 'Valid title' },
    });
    fireEvent.change(q.getByTestId('description-input'), {
      target: { value: 'Valid description' },
    });
    fireEvent.click(q.getByTestId('submit-button'));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ tags: [] })
    );
  });

  it('comma-separated tags are split and trimmed', () => {
    const { q, onSubmit } = renderForm();

    fireEvent.change(q.getByTestId('title-input'), {
      target: { value: 'Valid title' },
    });
    fireEvent.change(q.getByTestId('description-input'), {
      target: { value: 'Valid description' },
    });
    fireEvent.change(q.getByTestId('tags-input'), {
      target: { value: 'bug , frontend , urgent' },
    });
    fireEvent.click(q.getByTestId('submit-button'));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ tags: ['bug', 'frontend', 'urgent'] })
    );
  });
});
