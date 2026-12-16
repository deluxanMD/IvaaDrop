import { ApiError } from '@ivaadrop/api-client';

/** Plain-language text for a failed sign-in call. */
export function signInErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 400) return 'Enter a valid mobile number.';
    if (error.status === 401) return 'That code is wrong or has expired.';
    if (error.status === 429) return 'Too many tries. Please wait a few minutes.';
    if (error.status === 503) return 'We could not send the code. Please try again shortly.';
    return 'Something went wrong. Please try again.';
  }
  return 'We could not reach Ivaa Drop. Check your connection and try again.';
}
