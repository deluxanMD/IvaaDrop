const UK_MOBILE = /^7\d{9}$/;

/**
 * Reads a UK mobile number typed with or without the leading 0 or +44.
 * Returns the ten digits after +44, or `null` if it is not a UK mobile number.
 */
export function parseUkMobile(input: string): string | null {
  const national = input.replace(/[\s()-]/g, '').replace(/^(\+44|0044)?0?/, '');
  return UK_MOBILE.test(national) ? national : null;
}

/** Formats the ten digits returned by `parseUkMobile` as `+44 7700 900123`. */
export function formatUkMobile(national: string): string {
  return `+44 ${national.slice(0, 4)} ${national.slice(4)}`;
}

/** Normalises a UK mobile number to E.164 (`+447700900123`), or `null` if it is not one. */
export function toUkE164(input: string): string | null {
  const national = parseUkMobile(input);
  return national ? `+44${national}` : null;
}
