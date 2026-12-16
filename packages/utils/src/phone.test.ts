import { describe, expect, it } from 'vitest';
import { formatMobile, parseMobile, readPhoneNumber, toE164 } from './phone.js';

describe('parseMobile for the United Kingdom', () => {
  it.each(['7700 900123', '07700900123', '+44 7700 900123', '0044 (0)7700-900123'])(
    'reads %s',
    (input) => {
      expect(parseMobile('GB', input)).toBe('7700900123');
    },
  );

  it.each(['', '7700 90012', '7700 9001234', '020 7946 0958', '7700 90012a', '+94 77 123 4567'])(
    'rejects "%s"',
    (input) => {
      expect(parseMobile('GB', input)).toBeNull();
    },
  );
});

describe('parseMobile for Sri Lanka', () => {
  it.each(['77 123 4567', '077 123 4567', '0771234567', '+94 77 123 4567', '0094 (0)77-123-4567'])(
    'reads %s',
    (input) => {
      expect(parseMobile('LK', input)).toBe('771234567');
    },
  );

  it.each([
    '',
    '77 123 456',
    '77 123 45678',
    '011 234 5678',
    '79 123 4567',
    '77 123 456a',
    '07700 900123',
  ])('rejects "%s"', (input) => {
    expect(parseMobile('LK', input)).toBeNull();
  });
});

describe('toE164', () => {
  it('adds the dial code for each country', () => {
    expect(toE164('GB', '07700 900123')).toBe('+447700900123');
    expect(toE164('LK', '077 123 4567')).toBe('+94771234567');
  });

  it('rejects numbers that are not mobiles for the country', () => {
    expect(toE164('GB', '020 7946 0958')).toBeNull();
    expect(toE164('LK', '07700 900123')).toBeNull();
  });
});

describe('formatMobile', () => {
  it('adds the country code and spacing', () => {
    expect(formatMobile('GB', '7700900123')).toBe('+44 7700 900123');
    expect(formatMobile('LK', '771234567')).toBe('+94 77 123 4567');
  });
});

describe('readPhoneNumber', () => {
  it('reads a supported country with a valid number', () => {
    expect(readPhoneNumber('LK', '771234567')).toEqual({ country: 'LK', national: '771234567' });
    expect(readPhoneNumber('GB', '07700900123')).toEqual({ country: 'GB', national: '7700900123' });
  });

  it('rejects an unknown or missing country, or a number that does not fit it', () => {
    expect(readPhoneNumber('US', '7700900123')).toBeNull();
    expect(readPhoneNumber(undefined, '7700900123')).toBeNull();
    expect(readPhoneNumber('LK', '7700900123')).toBeNull();
    expect(readPhoneNumber('GB', undefined)).toBeNull();
  });
});
