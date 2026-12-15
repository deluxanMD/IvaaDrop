import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import SignInRoute from '@/app/sign-in';

const mockRouter = { push: jest.fn(), replace: jest.fn() };
jest.mock('expo-router', () => ({ useRouter: () => mockRouter }));

const mockSignIn = {
  pending: false,
  error: null as string | null,
  requestCode: jest.fn(),
  verifyCode: jest.fn(),
};
jest.mock('@ivaadrop/auth-native', () => ({ usePhoneSignIn: () => mockSignIn }));

describe('customer sign in', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSignIn.pending = false;
    mockSignIn.error = null;
    mockSignIn.requestCode.mockResolvedValue(true);
  });

  it('shows the heading and every way in', async () => {
    await render(<SignInRoute />);

    expect(screen.getByRole('header', { name: /Your local shop,/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Continue with Apple' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Continue with Google' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Browse as a guest' })).toBeTruthy();
  });

  it('goes to verification with a valid number', async () => {
    await render(<SignInRoute />);

    await fireEvent.changeText(screen.getByLabelText('Mobile number'), '07700 900123');
    await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));

    await waitFor(() =>
      expect(mockRouter.push).toHaveBeenCalledWith({
        pathname: '/verify',
        params: { phone: '7700900123' },
      }),
    );
    expect(mockSignIn.requestCode).toHaveBeenCalledWith('7700900123');
  });

  it('explains an invalid number and stays on the screen', async () => {
    await render(<SignInRoute />);

    await fireEvent.changeText(screen.getByLabelText('Mobile number'), '123');
    await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Enter a UK mobile number.');
    expect(mockRouter.push).not.toHaveBeenCalled();
  });

  it('lets a guest skip signing in', async () => {
    await render(<SignInRoute />);

    await fireEvent.press(screen.getByRole('button', { name: 'Browse as a guest' }));

    expect(mockRouter.replace).toHaveBeenCalledWith('/home');
  });

  it('stays on the screen when the code could not be sent', async () => {
    mockSignIn.requestCode.mockResolvedValue(false);
    mockSignIn.error = 'Too many tries. Please wait a few minutes.';
    await render(<SignInRoute />);

    await fireEvent.changeText(screen.getByLabelText('Mobile number'), '07700 900123');
    await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Too many tries. Please wait a few minutes.',
    );
    await waitFor(() => expect(mockSignIn.requestCode).toHaveBeenCalled());
    expect(mockRouter.push).not.toHaveBeenCalled();
  });

  it('disables the button while a code is being sent', async () => {
    mockSignIn.pending = true;
    await render(<SignInRoute />);

    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
  });
});
