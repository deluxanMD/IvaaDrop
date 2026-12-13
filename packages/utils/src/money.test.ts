import { describe, expect, it } from 'vitest';
import { formatPence } from './money.js';

describe('formatPence', () => {
  it('formats pence as pounds', () => {
    expect(formatPence(160)).toBe('£1.60');
  });
});
