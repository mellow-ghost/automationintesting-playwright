import { test } from '@playwright/test';

/**
 * Stores what the application actually did, as an annotation on the running test.
 * The custom reporter copies it into reports/results.json and the Excel helper
 * writes it into the "Actual Result" column.
 */
export function recordActual(description: string): void {
  test.info().annotations.push({ type: 'actual-result', description });
}

/** Builds a RegExp from the pattern strings stored in /test-data (case-insensitive). */
export function rx(pattern: string): RegExp {
  return new RegExp(pattern, 'i');
}
