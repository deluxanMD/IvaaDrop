import { fireEvent, render, screen } from '@testing-library/react-native';
import SignInRoute from '@/app/sign-in';

const mockRouter = { push: jest.fn(), replace: jest.fn() };
jest.mock('expo-router', () => ({ useRouter: () => mockRouter }));

describe('customer sign in', () => {
  beforeEach(() => jest.clearAllMocks());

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

    expect(mockRouter.push).toHaveBeenCalledWith({
      pathname: '/verify',
      params: { phone: '7700900123' },
    });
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
});
