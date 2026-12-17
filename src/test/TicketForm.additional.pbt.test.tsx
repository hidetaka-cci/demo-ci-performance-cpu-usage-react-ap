/**
 * Property-Based Tests for TicketForm – additional coverage
 *
 * Gaps left by TicketForm.pbt.test.tsx:
 *   - The assignee input's onChange handler is never fired (line 113 of
 *     TicketForm.tsx is reported uncovered).
 *   - The "Title must be 200 characters or less" validation branch
 *     (line 20) is never triggered.
 *
 * These deterministic + PBT tests exercise both.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import * as fc from 'fast-check';
import { TicketForm } from '../components/TicketForm';

const NUM_RUNS = 30;

const validDescArb = fc
  .string({ minLength: 1, maxLength: 200 })
  .filter((s) => s.trim().length > 0);

const assigneeArb = fc
  .string({ minLength: 1, maxLength: 40 })
  .filter((s) => s.trim().length > 0)
  .map((s) => s.trim());

// Title strings whose trimmed length exceeds 200 chars
const longTitleArb = fc
  .string({ minLength: 201, maxLength: 260 })
  .filter((s) => s.trim().length > 200);

function renderForm() {
  const onSubmit = vi.fn();
  const onCancel = vi.fn();
  const result = render(<TicketForm onSubmit={onSubmit} onCancel={onCancel} />);
  return { ...result, onSubmit, onCancel, q: within(result.container) };
}

describe('TicketForm - assignee input properties', () => {
  it('assignee input の value は入力に追従する', () => {
    fc.assert(
      fc.property(assigneeArb, (name) => {
        const { unmount, q } = renderForm();
        try {
          const input = q.getByTestId('assignee-input') as HTMLInputElement;
          fireEvent.change(input, { target: { value: name } });
          expect(input.value).toBe(name);
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS },
    );
  });

  it('assignee を入力して送信すると trim された値が onSubmit に渡る', () => {
    fc.assert(
      fc.property(assigneeArb, validDescArb, (name, desc) => {
        const { unmount, q, onSubmit } = renderForm();
        try {
          fireEvent.change(q.getByTestId('title-input'), {
            target: { value: 'Valid title' },
          });
          fireEvent.change(q.getByTestId('description-input'), {
            target: { value: desc },
          });
          fireEvent.change(q.getByTestId('assignee-input'), {
            target: { value: `  ${name}  ` },
          });
          fireEvent.click(q.getByTestId('submit-button'));

          expect(onSubmit).toHaveBeenCalledOnce();
          expect(onSubmit.mock.calls[0][0].assignee).toBe(name);
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS },
    );
  });

  it('assignee を空のまま送信すると undefined が渡る', () => {
    const { unmount, q, onSubmit } = renderForm();
    try {
      fireEvent.change(q.getByTestId('title-input'), {
        target: { value: 'Valid title' },
      });
      fireEvent.change(q.getByTestId('description-input'), {
        target: { value: 'Valid description' },
      });
      // assignee untouched
      fireEvent.click(q.getByTestId('submit-button'));

      expect(onSubmit).toHaveBeenCalledOnce();
      expect(onSubmit.mock.calls[0][0].assignee).toBeUndefined();
    } finally {
      unmount();
    }
  });
});

describe('TicketForm - title length validation', () => {
  it('201文字以上のタイトルで送信すると長さエラーが表示され onSubmit は呼ばれない', () => {
    fc.assert(
      fc.property(longTitleArb, validDescArb, (title, desc) => {
        const { unmount, q, onSubmit } = renderForm();
        try {
          fireEvent.change(q.getByTestId('title-input'), { target: { value: title } });
          fireEvent.change(q.getByTestId('description-input'), {
            target: { value: desc },
          });
          fireEvent.click(q.getByTestId('submit-button'));

          const err = q.getByTestId('title-error');
          expect(err).toBeInTheDocument();
          expect(err.textContent).toBe('Title must be 200 characters or less');
          expect(onSubmit).not.toHaveBeenCalled();
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS },
    );
  });
});
