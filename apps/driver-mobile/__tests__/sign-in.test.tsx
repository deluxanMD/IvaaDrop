import { fireEvent, render, screen } from '@testing-library/react-native';
import SignInRoute from '@/app/sign-in';

const mockRouter = { push: jest.fn() };
jest.mock('expo-router', () => ({ useRouter: () => mockRouter }));

describe('driver sign in', () => {
  beforeEach(() => jest.clearAllMocks());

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

    expect(mockRouter.push).toHaveBeenCalledWith({
      pathname: '/verify',
      params: { phone: '7700900123' },
    });
  });

  it('explains an invalid number', async () => {
    await render(<SignInRoute />);

    await fireEvent.press(screen.getByRole('button', { name: 'Send me a code' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Enter a UK mobile number.');
    expect(mockRouter.push).not.toHaveBeenCalled();
  });
});
