import { describe, expect, it } from 'vitest';
import { formatUkMobile, parseUkMobile, toUkE164 } from './phone.js';

describe('parseUkMobile', () => {
  it.each(['7700 900123', '07700900123', '+44 7700 900123', '0044 (0)7700-900123'])(
    'reads %s',
    (input) => {
      expect(parseUkMobile(input)).toBe('7700900123');
    },
  );

  it.each(['', '7700 90012', '7700 9001234', '020 7946 0958', '7700 90012a'])(
    'rejects "%s"',
    (input) => {
      expect(parseUkMobile(input)).toBeNull();
    },
  );
});

describe('formatUkMobile', () => {
  it('adds the country code and spacing', () => {
    expect(formatUkMobile('7700900123')).toBe('+44 7700 900123');
  });
});

describe('toUkE164', () => {
  it.each(['07700 900123', '+44 7700 900123', '7700900123'])('normalises %s', (input) => {
    expect(toUkE164(input)).toBe('+447700900123');
  });

  it('rejects numbers that are not UK mobiles', () => {
    expect(toUkE164('020 7946 0958')).toBeNull();
  });
});
