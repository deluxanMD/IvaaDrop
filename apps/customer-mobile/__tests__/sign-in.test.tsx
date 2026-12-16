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
        params: { phone: '7700900123', country: 'GB' },
      }),
    );
    expect(mockSignIn.requestCode).toHaveBeenCalledWith({ country: 'GB', national: '7700900123' });
  });

  it('explains an invalid number and stays on the screen', async () => {
    await render(<SignInRoute />);

    await fireEvent.changeText(screen.getByLabelText('Mobile number'), '123');
    await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid UK mobile number.');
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

  it('lets the user pick Sri Lanka and sign in with a Sri Lankan number', async () => {
    await render(<SignInRoute />);

    expect(screen.getByRole('button', { name: /Country code, United Kingdom \+44/ })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: /Country code/ }));
    expect(screen.getByRole('radio', { name: 'United Kingdom +44' })).toBeChecked();
    await fireEvent.press(screen.getByRole('radio', { name: 'Sri Lanka +94' }));

    expect(screen.getByRole('button', { name: /Country code, Sri Lanka \+94/ })).toBeTruthy();
    expect(screen.getByPlaceholderText('77 123 4567')).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText('Mobile number'), '077 123 4567');
    await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));

    await waitFor(() =>
      expect(mockRouter.push).toHaveBeenCalledWith({
        pathname: '/verify',
        params: { phone: '771234567', country: 'LK' },
      }),
    );
    expect(mockSignIn.requestCode).toHaveBeenCalledWith({ country: 'LK', national: '771234567' });
  });

  it('checks the number against the chosen country', async () => {
    await render(<SignInRoute />);

    await fireEvent.press(screen.getByRole('button', { name: /Country code/ }));
    await fireEvent.press(screen.getByRole('radio', { name: 'Sri Lanka +94' }));
    await fireEvent.changeText(screen.getByLabelText('Mobile number'), '07700 900123');
    await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid Sri Lankan mobile number.');
    expect(mockRouter.push).not.toHaveBeenCalled();
  });
});
