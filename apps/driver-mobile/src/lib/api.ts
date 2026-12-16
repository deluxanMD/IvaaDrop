import { createApiClient } from '@ivaadrop/api-client';

/**
 * `EXPO_PUBLIC_API_URL` is visible to users, so it holds only the address. On an Android
 * emulator `localhost` is the emulator itself: use `http://10.0.2.2:4000` to reach your computer.
 */
const configured: unknown = process.env.EXPO_PUBLIC_API_URL;

export const api = createApiClient({
  baseUrl: typeof configured === 'string' && configured ? configured : 'http://localhost:4000',
});
