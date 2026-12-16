import { countryCodeSchema, type CountryCode } from '@ivaadrop/contracts';

type CountryRule = {
  name: string;
  /** Used in messages: "Enter a valid UK mobile number". */
  adjective: string;
  /** Digits after the +, such as `44`. */
  dialCode: string;
  /** The national number without its leading 0, as ten or nine digits. */
  mobile: RegExp;
  /** How many digits go in each group when the number is shown. */
  groups: readonly number[];
  /** An example that fits the rule, for an input hint. */
  placeholder: string;
};

/** Number rules for each supported country. Keep the keys in step with `countryCodeSchema`. */
export const phoneCountries: Record<CountryCode, CountryRule> = {
  GB: {
    name: 'United Kingdom',
    adjective: 'UK',
    dialCode: '44',
    mobile: /^7\d{9}$/,
    groups: [4, 6],
    placeholder: '7700 900123',
  },
  LK: {
    name: 'Sri Lanka',
    adjective: 'Sri Lankan',
    dialCode: '94',
    mobile: /^7[0-8]\d{7}$/,
    groups: [2, 3, 4],
    placeholder: '77 123 4567',
  },
};

/** A mobile number split into its country and the digits after the country code. */
export type PhoneNumber = { country: CountryCode; national: string };

/**
 * Reads a number from untrusted values such as route parameters. Returns `null` unless the
 * country is supported and the digits are a valid mobile number for it.
 */
export function readPhoneNumber(
  country: string | undefined,
  national: string | undefined,
): PhoneNumber | null {
  const parsedCountry = countryCodeSchema.safeParse(country);
  if (!parsedCountry.success) return null;
  const digits = parseMobile(parsedCountry.data, national ?? '');
  return digits === null ? null : { country: parsedCountry.data, national: digits };
}

/**
 * Reads a mobile number typed with or without the leading 0 or the country code.
 * Returns the digits after the country code and trunk 0, or `null` if it is not a mobile
 * number for that country.
 */
export function parseMobile(country: CountryCode, input: string): string | null {
  const { dialCode, mobile } = phoneCountries[country];
  const prefix = new RegExp(`^(\\+${dialCode}|00${dialCode})?0?`);
  const national = input.replace(/[\s()-]/g, '').replace(prefix, '');
  return mobile.test(national) ? national : null;
}

/** Normalises a mobile number to E.164 (`+447700900123`), or `null` if it is not valid. */
export function toE164(country: CountryCode, input: string): string | null {
  const national = parseMobile(country, input);
  return national ? `+${phoneCountries[country].dialCode}${national}` : null;
}

/** Formats the digits returned by `parseMobile` as `+44 7700 900123`. */
export function formatMobile(country: CountryCode, national: string): string {
  const { dialCode, groups } = phoneCountries[country];
  const parts: string[] = [];
  let start = 0;
  for (const size of groups) {
    parts.push(national.slice(start, start + size));
    start += size;
  }
  return `+${dialCode} ${parts.join(' ')}`;
}
