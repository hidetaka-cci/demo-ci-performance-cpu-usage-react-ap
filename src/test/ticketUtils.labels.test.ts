/**
 * Unit tests for getPriorityLabel and getStatusLabel
 *
 * These two functions are exported from ticketUtils but are not imported
 * in the existing PBT suite. They are exercised indirectly by component
 * renders, but adding direct tests documents the expected mapping and
 * ensures all label branches are explicitly covered.
 */

import { describe, it, expect } from 'vitest';
import { getPriorityLabel, getStatusLabel } from '../utils/ticketUtils';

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
});
