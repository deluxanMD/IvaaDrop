import {
  fonts,
  HomeIcon,
  ReceiptIcon,
  usePalette,
  UserIcon,
  WalletIcon,
} from '@ivaadrop/ui-native';
import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TabIcon, tabIconSize } from './tab-icon';

const tabs = [
  { name: 'home', title: 'Home', icon: HomeIcon },
  { name: 'orders', title: 'Orders', icon: ReceiptIcon },
  { name: 'wallet', title: 'Wallet', icon: WalletIcon },
  { name: 'account', title: 'Account', icon: UserIcon },
] as const;

/** Height of the tab bar above the device's bottom inset. */
const barHeight = 64;

export function CustomerTabs() {
  const palette = usePalette();
  const { bottom } = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: palette.background },
        tabBarActiveTintColor: palette.primary,
        tabBarInactiveTintColor: palette.textMuted,
        tabBarStyle: {
          height: barHeight + bottom,
          paddingTop: 6,
          backgroundColor: palette.surface,
          borderTopColor: palette.divider,
        },
        tabBarIconStyle: tabIconSize,
        tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 12, marginTop: 4 },
      }}
    >
      {tabs.map(({ name, title, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ focused }) => <TabIcon icon={icon} focused={focused} />,
          }}
        />
      ))}
    </Tabs>
  );
}
