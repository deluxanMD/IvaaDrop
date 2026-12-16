import { render, screen } from '@testing-library/react-native';
import type * as ReactNative from 'react-native';
import HomeRoute from '@/app/home';

let mockStatus: 'loading' | 'signedOut' | 'signedIn' = 'signedIn';
let mockSession: { user: { profile: object | null } } | null = null;
jest.mock('@ivaadrop/auth-native', () => ({
  useAuth: () => ({ status: mockStatus, session: mockSession }),
}));
jest.mock('expo-router', () => {
  const { Text } = jest.requireActual<typeof ReactNative>('react-native');
  return { Redirect: ({ href }: { href: string }) => <Text>{`Redirect to ${href}`}</Text> };
});

describe('driver home', () => {
  it('shows the home screen when signed in', async () => {
    mockStatus = 'signedIn';
    await render(<HomeRoute />);

    expect(screen.getByRole('header', { name: 'Ivaa Drop Driver' })).toBeTruthy();
  });

  it('asks a new driver for their details first', async () => {
    mockStatus = 'signedIn';
    mockSession = { user: { profile: null } };
    await render(<HomeRoute />);

    expect(screen.getByText('Redirect to /profile')).toBeTruthy();
  });

  it('sends a signed out driver to sign in', async () => {
    mockStatus = 'signedOut';
    await render(<HomeRoute />);

    expect(screen.getByText('Redirect to /sign-in')).toBeTruthy();
  });
});
