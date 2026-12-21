/**
 * Property-Based Tests for TicketForm assignee field.
 *
 * Covers the assignee input onChange handler and the trim/undefined
 * behavior that TicketForm.handleSubmit applies to the assignee value
 * before invoking onSubmit.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import * as fc from 'fast-check';
import { TicketForm } from '../components/TicketForm';

const NUM_RUNS = 100;

const validTitleArb = fc.string({ minLength: 1, maxLength: 200 }).filter(s => s.trim().length > 0);
const validDescArb = fc.string({ minLength: 1, maxLength: 500 }).filter(s => s.trim().length > 0);
// Non-empty after trim — e.g. real assignee names
const nonEmptyAssigneeArb = fc
  .string({ minLength: 1, maxLength: 50 })
  .filter(s => s.trim().length > 0);
// Whitespace-only strings (including empty) — should collapse to undefined
const blankAssigneeArb = fc.string({ maxLength: 10 }).filter(s => s.trim().length === 0);

function renderForm(onSubmit = vi.fn(), onCancel = vi.fn()) {
  const result = render(<TicketForm onSubmit={onSubmit} onCancel={onCancel} />);
  return { ...result, q: within(result.container), onSubmit, onCancel };
}

describe('TicketForm - assignee field', () => {
  it('assignee input の入力値が DOM の value に反映される', () => {
    fc.assert(
      fc.property(nonEmptyAssigneeArb, (name) => {
        const { unmount, q } = renderForm();
        try {
          const input = q.getByTestId('assignee-input') as HTMLInputElement;
          fireEvent.change(input, { target: { value: name } });
          expect(input.value).toBe(name);
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });

  it('非空の assignee を入力して submit すると trim された値が渡る', () => {
    fc.assert(
      fc.property(validTitleArb, validDescArb, nonEmptyAssigneeArb, (title, desc, assignee) => {
        const { unmount, q, onSubmit } = renderForm();
        try {
          fireEvent.change(q.getByTestId('title-input'), { target: { value: title } });
          fireEvent.change(q.getByTestId('description-input'), { target: { value: desc } });
          fireEvent.change(q.getByTestId('assignee-input'), { target: { value: assignee } });
          fireEvent.click(q.getByTestId('submit-button'));

          expect(onSubmit).toHaveBeenCalledOnce();
          expect(onSubmit.mock.calls[0][0].assignee).toBe(assignee.trim());
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });

  it('空または空白のみの assignee を入力すると undefined になる', () => {
    fc.assert(
      fc.property(validTitleArb, validDescArb, blankAssigneeArb, (title, desc, blank) => {
        const { unmount, q, onSubmit } = renderForm();
        try {
          fireEvent.change(q.getByTestId('title-input'), { target: { value: title } });
          fireEvent.change(q.getByTestId('description-input'), { target: { value: desc } });
          fireEvent.change(q.getByTestId('assignee-input'), { target: { value: blank } });
          fireEvent.click(q.getByTestId('submit-button'));

          expect(onSubmit).toHaveBeenCalledOnce();
          expect(onSubmit.mock.calls[0][0].assignee).toBeUndefined();
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });

  it('assignee 入力を変更すると最新の値だけが submit に渡る', () => {
    fc.assert(
      fc.property(
        validTitleArb,
        validDescArb,
        nonEmptyAssigneeArb,
        nonEmptyAssigneeArb,
        (title, desc, first, second) => {
          const { unmount, q, onSubmit } = renderForm();
          try {
            fireEvent.change(q.getByTestId('title-input'), { target: { value: title } });
            fireEvent.change(q.getByTestId('description-input'), { target: { value: desc } });
            fireEvent.change(q.getByTestId('assignee-input'), { target: { value: first } });
            fireEvent.change(q.getByTestId('assignee-input'), { target: { value: second } });
            fireEvent.click(q.getByTestId('submit-button'));

            expect(onSubmit).toHaveBeenCalledOnce();
            expect(onSubmit.mock.calls[0][0].assignee).toBe(second.trim());
          } finally {
            unmount();
          }
        }
      ),
      { numRuns: NUM_RUNS }
    );
  });
});
