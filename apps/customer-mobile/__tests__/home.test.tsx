import { render, screen } from '@testing-library/react-native';
import type * as ReactNative from 'react-native';
import HomeRoute from '@/app/(tabs)/home';

let mockSession: { user: { profile: object | null } } | null = null;
jest.mock('@ivaadrop/auth-native', () => ({ useAuth: () => ({ session: mockSession }) }));
jest.mock('expo-router', () => {
  const { Text } = jest.requireActual<typeof ReactNative>('react-native');
  return { Redirect: ({ href }: { href: string }) => <Text>{`Redirect to ${href}`}</Text> };
});

describe('customer home', () => {
  it('is open to guests', async () => {
    mockSession = null;
    await render(<HomeRoute />);

    expect(screen.getByRole('header', { name: 'Ivaa Drop' })).toBeTruthy();
  });

  it('asks a new user for their details first', async () => {
    mockSession = { user: { profile: null } };
    await render(<HomeRoute />);

    expect(screen.getByText('Redirect to /profile')).toBeTruthy();
  });
});
