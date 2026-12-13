import { describe, expect, it } from 'vitest';
import { canTransition } from './order-status.js';

describe('canTransition', () => {
  it('allows the next step', () => {
    expect(canTransition('placed', 'preparing')).toBe(true);
  });

  it('rejects changes to a delivered order', () => {
    expect(canTransition('delivered', 'cancelled')).toBe(false);
  });
});
