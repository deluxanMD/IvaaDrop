import { radius } from '@ivaadrop/design-tokens';
import { usePalette, type IconProps } from '@ivaadrop/ui-native';
import { type ComponentType } from 'react';
import { StyleSheet, View } from 'react-native';

type TabIconProps = { icon: ComponentType<IconProps>; focused: boolean };

/** Tab bar icon, with a soft pill behind it on the selected tab. */
export function TabIcon({ icon: Icon, focused }: TabIconProps) {
  const palette = usePalette();

  return (
    <View style={[styles.pill, focused && { backgroundColor: palette.primarySoft }]}>
      <Icon size={22} color={focused ? palette.primary : palette.textMuted} />
    </View>
  );
}

export const tabIconSize = { width: 56, height: 30 } as const;

const styles = StyleSheet.create({
  pill: {
    ...tabIconSize,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
