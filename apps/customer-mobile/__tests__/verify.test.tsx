import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import type * as ReactNative from 'react-native';
import VerifyRoute from '@/app/verify';

const mockRouter = {
  back: jest.fn(),
  replace: jest.fn(),
  dismissAll: jest.fn(),
  canGoBack: () => true,
  canDismiss: () => true,
};
const mockSignIn = {
  pending: false,
  error: null as string | null,
  requestCode: jest.fn(),
  verifyCode: jest.fn(),
};
jest.mock('@ivaadrop/auth-native', () => ({ usePhoneSignIn: () => mockSignIn }));
let mockParams: { phone?: string; country?: string } = {};
jest.mock('expo-router', () => {
  const { Text } = jest.requireActual<typeof ReactNative>('react-native');
  return {
    useRouter: () => mockRouter,
    useLocalSearchParams: () => mockParams,
    Redirect: ({ href }: { href: string }) => <Text>{`Redirect to ${href}`}</Text>,
  };
});

describe('customer number verification', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockParams = { phone: '7700900123', country: 'GB' };
    mockSignIn.pending = false;
    mockSignIn.error = null;
    mockSignIn.requestCode.mockResolvedValue(true);
    mockSignIn.verifyCode.mockResolvedValue(true);
  });

  afterEach(() => jest.useRealTimers());

  it('shows where the code was sent', async () => {
    await render(<VerifyRoute />);

    expect(screen.getByRole('header', { name: 'Check your texts' })).toBeTruthy();
    expect(screen.getByText('We sent a 6-digit code to +44 7700 900123.')).toBeTruthy();
  });

  it('asks for all six digits', async () => {
    await render(<VerifyRoute />);

    await fireEvent.changeText(screen.getByLabelText('6-digit code'), '481');
    await fireEvent.press(screen.getByRole('button', { name: 'Verify and continue' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Enter all 6 digits.');
    expect(mockRouter.replace).not.toHaveBeenCalled();
  });

  it('continues with a pasted code', async () => {
    await render(<VerifyRoute />);

    await fireEvent.changeText(screen.getByLabelText('6-digit code'), '481 205');
    await fireEvent.press(screen.getByRole('button', { name: 'Verify and continue' }));

    await waitFor(() => expect(mockRouter.replace).toHaveBeenCalledWith('/home'));
    expect(mockSignIn.verifyCode).toHaveBeenCalledWith(
      { country: 'GB', national: '7700900123' },
      '481205',
    );
    expect(mockRouter.dismissAll).toHaveBeenCalled();
  });

  it('stays on the screen when the code is refused', async () => {
    mockSignIn.verifyCode.mockResolvedValue(false);
    mockSignIn.error = 'That code is wrong or has expired.';
    await render(<VerifyRoute />);

    await fireEvent.changeText(screen.getByLabelText('6-digit code'), '481205');
    await fireEvent.press(screen.getByRole('button', { name: 'Verify and continue' }));

    expect(screen.getByRole('alert')).toHaveTextContent('That code is wrong or has expired.');
    await waitFor(() => expect(mockSignIn.verifyCode).toHaveBeenCalled());
    expect(mockRouter.replace).not.toHaveBeenCalled();
  });

  it('disables verifying while a request is in flight', async () => {
    mockSignIn.pending = true;
    await render(<VerifyRoute />);

    expect(screen.getByRole('button', { name: 'Verify and continue' })).toBeDisabled();
  });

  it('sends a new code on request', async () => {
    jest.useFakeTimers();
    await render(<VerifyRoute />);
    for (let second = 0; second < 30; second += 1) {
      await act(() => jest.advanceTimersByTime(1000));
    }

    await fireEvent.press(screen.getByRole('button', { name: 'Send again' }));

    expect(mockSignIn.requestCode).toHaveBeenCalledWith({ country: 'GB', national: '7700900123' });
  });

  it('offers to send again only after the countdown', async () => {
    jest.useFakeTimers();
    await render(<VerifyRoute />);

    expect(screen.getByRole('button', { name: 'Send again in 0:30' })).toBeDisabled();
    for (let second = 0; second < 30; second += 1) {
      await act(() => jest.advanceTimersByTime(1000));
    }

    expect(screen.getByRole('button', { name: 'Send again' })).toBeEnabled();
  });

  it('goes back to change the number', async () => {
    await render(<VerifyRoute />);

    await fireEvent.press(screen.getByRole('button', { name: 'Go back' }));

    expect(mockRouter.back).toHaveBeenCalled();
  });

  it('returns to sign in without a usable number', async () => {
    mockParams = {};
    await render(<VerifyRoute />);

    expect(screen.getByText('Redirect to /sign-in')).toBeTruthy();
  });

  it('shows a Sri Lankan number with its own country code', async () => {
    mockParams = { phone: '771234567', country: 'LK' };
    await render(<VerifyRoute />);

    expect(screen.getByText('We sent a 6-digit code to +94 77 123 4567.')).toBeTruthy();
  });

  it('returns to sign in when the country is unknown', async () => {
    mockParams = { phone: '7700900123', country: 'US' };
    await render(<VerifyRoute />);

    expect(screen.getByText('Redirect to /sign-in')).toBeTruthy();
  });
});
