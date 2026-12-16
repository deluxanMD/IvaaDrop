import { fireEvent, render, screen } from '@testing-library/react-native';
import type * as ReactNative from 'react-native';
import ProfileRoute from '@/app/profile';

const mockAuth = {
  status: 'signedIn' as 'signedIn' | 'signedOut',
  session: null as { user: { profile: object | null } } | null,
  signOut: jest.fn(),
};
const mockSetup = { pending: false, error: null as string | null, saveProfile: jest.fn() };
jest.mock('@ivaadrop/auth-native', () => ({
  useAuth: () => mockAuth,
  useProfileSetup: () => mockSetup,
}));
jest.mock('expo-router', () => {
  const { Text } = jest.requireActual<typeof ReactNative>('react-native');
  return { Redirect: ({ href }: { href: string }) => <Text>{`Redirect to ${href}`}</Text> };
});

const fill = async (label: string, value: string) =>
  fireEvent.changeText(screen.getByLabelText(label), value);
const submit = () => fireEvent.press(screen.getByRole('button', { name: 'Continue' }));

describe('customer profile setup', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAuth.status = 'signedIn';
    mockAuth.session = { user: { profile: null } };
    mockSetup.pending = false;
    mockSetup.error = null;
  });

  it('saves the trimmed details', async () => {
    await render(<ProfileRoute />);
    expect(screen.getByRole('header', { name: 'About you' })).toBeTruthy();

    await fill('First name', ' Priya ');
    await fill('Last name', 'Shah');
    await fill('Email', 'priya@example.com');
    await submit();

    expect(mockSetup.saveProfile).toHaveBeenCalledWith({
      firstName: 'Priya',
      lastName: 'Shah',
      email: 'priya@example.com',
    });
  });

  it('asks for every detail before saving', async () => {
    await render(<ProfileRoute />);
    await submit();

    expect(screen.getByText('Enter your first name.')).toBeTruthy();
    expect(screen.getByText('Enter your last name.')).toBeTruthy();
    expect(screen.getByText('Enter a valid email address.')).toBeTruthy();
    expect(mockSetup.saveProfile).not.toHaveBeenCalled();
  });

  it('shows a failed save and blocks a second one while pending', async () => {
    mockSetup.error = 'We could not save your details. Please try again.';
    mockSetup.pending = true;
    await render(<ProfileRoute />);

    expect(screen.getByRole('alert')).toHaveTextContent(mockSetup.error);
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
  });

  it('lets the user sign out to change number', async () => {
    await render(<ProfileRoute />);
    await fireEvent.press(screen.getByRole('button', { name: 'Use a different number' }));

    expect(mockAuth.signOut).toHaveBeenCalled();
  });

  it('moves on once the details are saved', async () => {
    mockAuth.session = { user: { profile: {} } };
    await render(<ProfileRoute />);

    expect(screen.getByText('Redirect to /home')).toBeTruthy();
  });

  it('returns to sign in when signed out', async () => {
    mockAuth.status = 'signedOut';
    mockAuth.session = null;
    await render(<ProfileRoute />);

    expect(screen.getByText('Redirect to /sign-in')).toBeTruthy();
  });
});
