import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import type * as ReactNative from 'react-native';
import TabsLayout from '@/app/(tabs)/_layout';
import AccountRoute from '@/app/(tabs)/account';
import OrdersRoute from '@/app/(tabs)/orders';
import WalletRoute from '@/app/(tabs)/wallet';

const HomeStub = () => {
  const { Text } = jest.requireActual<typeof ReactNative>('react-native');
  return <Text>Home screen</Text>;
};

const renderTabs = () =>
  renderRouter(
    {
      '(tabs)/_layout': TabsLayout,
      '(tabs)/home': HomeStub,
      '(tabs)/orders': OrdersRoute,
      '(tabs)/wallet': WalletRoute,
      '(tabs)/account': AccountRoute,
    },
    { initialUrl: '/home' },
  );

describe('customer bottom navigation', () => {
  it('shows the four menus with Home selected', async () => {
    await renderTabs();

    for (const name of ['Home', 'Orders', 'Wallet', 'Account']) {
      expect(screen.getByRole('button', { name: new RegExp(name) })).toBeTruthy();
    }
    expect(screen.getByRole('button', { name: /Home/ })).toBeSelected();
  });

  it.each(['Orders', 'Wallet', 'Account'])('opens %s from the tab bar', async (name) => {
    await renderTabs();
    await fireEvent.press(screen.getByRole('button', { name: new RegExp(name) }));

    expect(screen.getByRole('header', { name })).toBeTruthy();
    expect(screen.getByRole('button', { name: new RegExp(name) })).toBeSelected();
  });
});
