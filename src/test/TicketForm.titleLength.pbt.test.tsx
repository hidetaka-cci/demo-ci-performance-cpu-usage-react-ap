/**
 * Property-Based Tests for TicketForm title length validation.
 *
 * Covers TicketForm.validate() branch for titles whose trimmed length
 * exceeds 200 characters (TicketForm.tsx line 20). The existing
 * TicketForm.pbt.test.tsx only generates titles up to 200 chars and
 * therefore never exercises this error path.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, within, fireEvent } from '@testing-library/react';
import * as fc from 'fast-check';
import { TicketForm } from '../components/TicketForm';

const NUM_RUNS = 100;

const validDescArb = fc.string({ minLength: 1, maxLength: 500 }).filter(s => s.trim().length > 0);
// Titles strictly longer than 200 trimmed characters.
const overLongTitleArb = fc
  .integer({ min: 201, max: 500 })
  .map(len => 'a'.repeat(len));
// Titles exactly at the 200 character boundary — must still be accepted.
const boundaryTitleArb = fc.constant('a'.repeat(200));

function renderForm(onSubmit = vi.fn(), onCancel = vi.fn()) {
  const result = render(<TicketForm onSubmit={onSubmit} onCancel={onCancel} />);
  return { ...result, q: within(result.container), onSubmit, onCancel };
}

describe('TicketForm - title length validation', () => {
  it('200 文字を超える title で submit するとエラーが表示され onSubmit は呼ばれない', () => {
    fc.assert(
      fc.property(overLongTitleArb, validDescArb, (title, desc) => {
        const { unmount, q, onSubmit } = renderForm();
        try {
          fireEvent.change(q.getByTestId('title-input'), { target: { value: title } });
          fireEvent.change(q.getByTestId('description-input'), { target: { value: desc } });
          fireEvent.click(q.getByTestId('submit-button'));

          const errorEl = q.getByTestId('title-error');
          expect(errorEl).toBeInTheDocument();
          expect(errorEl.textContent).toContain('200');
          expect(onSubmit).not.toHaveBeenCalled();
        } finally {
          unmount();
        }
      }),
      { numRuns: NUM_RUNS }
    );
  });

  it('前後の空白を trim した長さが 200 を超える title もエラーになる', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 201, max: 400 }),
        fc.integer({ min: 1, max: 10 }),
        fc.integer({ min: 1, max: 10 }),
        validDescArb,
        (contentLen, leadingSpaces, trailingSpaces, desc) => {
          const title = ' '.repeat(leadingSpaces) + 'a'.repeat(contentLen) + ' '.repeat(trailingSpaces);
          const { unmount, q, onSubmit } = renderForm();
          try {
            fireEvent.change(q.getByTestId('title-input'), { target: { value: title } });
            fireEvent.change(q.getByTestId('description-input'), { target: { value: desc } });
            fireEvent.click(q.getByTestId('submit-button'));

            expect(q.getByTestId('title-error')).toBeInTheDocument();
            expect(onSubmit).not.toHaveBeenCalled();
          } finally {
            unmount();
          }
        }
      ),
      { numRuns: NUM_RUNS }
    );
  });

  it('ちょうど 200 文字の title は受理され onSubmit が呼ばれる', () => {
    fc.assert(
      fc.property(boundaryTitleArb, validDescArb, (title, desc) => {
        const { unmount, q, onSubmit } = renderForm();
        try {
          fireEvent.change(q.getByTestId('title-input'), { target: { value: title } });
          fireEvent.change(q.getByTestId('description-input'), { target: { value: desc } });
          fireEvent.click(q.getByTestId('submit-button'));

          expect(q.queryByTestId('title-error')).not.toBeInTheDocument();
          expect(onSubmit).toHaveBeenCalledOnce();
          expect(onSubmit.mock.calls[0][0].title).toBe(title);
          expect(onSubmit.mock.calls[0][0].title.length).toBe(200);
        } finally {
          unmount();
        }
      }),
      { numRuns: 10 }
    );
  });

  it('長すぎる title をエラー表示後に短くし直すと onSubmit が成功する', () => {
    fc.assert(
      fc.property(overLongTitleArb, validDescArb, (longTitle, desc) => {
        const { unmount, q, onSubmit } = renderForm();
        try {
          fireEvent.change(q.getByTestId('title-input'), { target: { value: longTitle } });
          fireEvent.change(q.getByTestId('description-input'), { target: { value: desc } });
          fireEvent.click(q.getByTestId('submit-button'));
          expect(q.getByTestId('title-error')).toBeInTheDocument();

          // タイトルを 200 文字以下に短縮して再送信
          fireEvent.change(q.getByTestId('title-input'), { target: { value: 'short title' } });
          fireEvent.click(q.getByTestId('submit-button'));

          expect(onSubmit).toHaveBeenCalledOnce();
          expect(onSubmit.mock.calls[0][0].title).toBe('short title');
        } finally {
          unmount();
        }
      }),
      { numRuns: 20 }
    );
  });
});
