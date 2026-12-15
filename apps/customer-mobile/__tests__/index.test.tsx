import { render, screen } from '@testing-library/react-native';
import type * as ReactNative from 'react-native';
import IndexRoute from '@/app/index';

let mockStatus: 'loading' | 'signedOut' | 'signedIn' = 'loading';
jest.mock('@ivaadrop/auth-native', () => ({ useAuth: () => ({ status: mockStatus }) }));
jest.mock('expo-router', () => {
  const { Text } = jest.requireActual<typeof ReactNative>('react-native');
  return { Redirect: ({ href }: { href: string }) => <Text>{`Redirect to ${href}`}</Text> };
});

describe('customer start screen', () => {
  it('waits while the saved session is read', async () => {
    mockStatus = 'loading';
    await render(<IndexRoute />);

    expect(screen.queryByText(/Redirect/)).toBeNull();
  });

  it('opens sign in when signed out', async () => {
    mockStatus = 'signedOut';
    await render(<IndexRoute />);

    expect(screen.getByText('Redirect to /sign-in')).toBeTruthy();
  });

  it('opens home when signed in', async () => {
    mockStatus = 'signedIn';
    await render(<IndexRoute />);

    expect(screen.getByText('Redirect to /home')).toBeTruthy();
  });
});
