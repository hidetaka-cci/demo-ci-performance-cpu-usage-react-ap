/**
 * Direct unit tests for getPriorityLabel and getStatusLabel
 *
 * These functions are only called through component rendering in other test files,
 * giving them 0% coverage in utility-only test runs (ticketUtils.ts lines 60-76).
 * Direct tests here ensure they are always explicitly covered.
 */

import { describe, it, expect } from 'vitest';
import { getPriorityLabel, getStatusLabel } from '../utils/ticketUtils';
import type { Priority, Status } from '../types/ticket';

describe('getPriorityLabel', () => {
  it('returns "Low" for low priority', () => {
    expect(getPriorityLabel('low')).toBe('Low');
  });

  it('returns "Medium" for medium priority', () => {
    expect(getPriorityLabel('medium')).toBe('Medium');
  });

  it('returns "High" for high priority', () => {
    expect(getPriorityLabel('high')).toBe('High');
  });

  it('returns "Critical" for critical priority', () => {
    expect(getPriorityLabel('critical')).toBe('Critical');
  });

  it('covers all Priority enum values', () => {
    const priorities: Priority[] = ['low', 'medium', 'high', 'critical'];
    const labels = priorities.map(getPriorityLabel);
    expect(labels).toEqual(['Low', 'Medium', 'High', 'Critical']);
  });

  it('each label is a non-empty string', () => {
    const priorities: Priority[] = ['low', 'medium', 'high', 'critical'];
    priorities.forEach(p => {
      expect(typeof getPriorityLabel(p)).toBe('string');
      expect(getPriorityLabel(p).length).toBeGreaterThan(0);
    });
  });
});

describe('getStatusLabel', () => {
  it('returns "Open" for open status', () => {
    expect(getStatusLabel('open')).toBe('Open');
  });

  it('returns "In Progress" for in_progress status', () => {
    expect(getStatusLabel('in_progress')).toBe('In Progress');
  });

  it('returns "Resolved" for resolved status', () => {
    expect(getStatusLabel('resolved')).toBe('Resolved');
  });

  it('returns "Closed" for closed status', () => {
    expect(getStatusLabel('closed')).toBe('Closed');
  });

  it('covers all Status enum values', () => {
    const statuses: Status[] = ['open', 'in_progress', 'resolved', 'closed'];
    const labels = statuses.map(getStatusLabel);
    expect(labels).toEqual(['Open', 'In Progress', 'Resolved', 'Closed']);
  });

  it('each label is a non-empty string', () => {
    const statuses: Status[] = ['open', 'in_progress', 'resolved', 'closed'];
    statuses.forEach(s => {
      expect(typeof getStatusLabel(s)).toBe('string');
      expect(getStatusLabel(s).length).toBeGreaterThan(0);
    });
  });
});
