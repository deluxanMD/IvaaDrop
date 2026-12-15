import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import SignInRoute from '@/app/sign-in';

const mockRouter = { push: jest.fn() };
jest.mock('expo-router', () => ({ useRouter: () => mockRouter }));

const mockSignIn = {
  pending: false,
  error: null as string | null,
  requestCode: jest.fn(),
  verifyCode: jest.fn(),
};
jest.mock('@ivaadrop/auth-native', () => ({ usePhoneSignIn: () => mockSignIn }));

describe('driver sign in', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSignIn.pending = false;
    mockSignIn.error = null;
    mockSignIn.requestCode.mockResolvedValue(true);
  });

  it('shows the heading and how to join', async () => {
    await render(<SignInRoute />);

    expect(screen.getByRole('header', { name: /Deliver for your/ })).toBeTruthy();
    expect(screen.getByText(/New driver\? Ask the shop to add you/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Apple|Google|guest/ })).toBeNull();
  });

  it('goes to verification with a valid number', async () => {
    await render(<SignInRoute />);

    await fireEvent.changeText(screen.getByLabelText('Mobile number'), '7700 900123');
    await fireEvent.press(screen.getByRole('button', { name: 'Send me a code' }));

    await waitFor(() =>
      expect(mockRouter.push).toHaveBeenCalledWith({
        pathname: '/verify',
        params: { phone: '7700900123' },
      }),
    );
    expect(mockSignIn.requestCode).toHaveBeenCalledWith('7700900123');
  });

  it('explains an invalid number', async () => {
    await render(<SignInRoute />);

    await fireEvent.press(screen.getByRole('button', { name: 'Send me a code' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Enter a UK mobile number.');
    expect(mockRouter.push).not.toHaveBeenCalled();
  });

  it('stays on the screen when the code could not be sent', async () => {
    mockSignIn.requestCode.mockResolvedValue(false);
    mockSignIn.error = 'Too many tries. Please wait a few minutes.';
    await render(<SignInRoute />);

    await fireEvent.changeText(screen.getByLabelText('Mobile number'), '07700 900123');
    await fireEvent.press(screen.getByRole('button', { name: 'Send me a code' }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Too many tries. Please wait a few minutes.',
    );
    await waitFor(() => expect(mockSignIn.requestCode).toHaveBeenCalled());
    expect(mockRouter.push).not.toHaveBeenCalled();
  });

  it('disables the button while a code is being sent', async () => {
    mockSignIn.pending = true;
    await render(<SignInRoute />);

    expect(screen.getByRole('button', { name: 'Send me a code' })).toBeDisabled();
  });
});
