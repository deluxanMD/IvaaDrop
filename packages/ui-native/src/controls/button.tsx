import { radius } from '@ivaadrop/design-tokens';
import { type ReactNode } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { fonts } from '../theme/fonts';
import { usePalette } from '../theme/use-palette';

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'outline';
  icon?: ReactNode;
  disabled?: boolean;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
}: ButtonProps) {
  const palette = usePalette();
  const isPrimary = variant === 'primary';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: isPrimary ? palette.primary : palette.surface,
          borderColor: isPrimary ? palette.primary : palette.border,
          opacity: disabled ? 0.5 : pressed ? 0.8 : 1,
        },
      ]}
    >
      {icon}
      <Text style={[styles.label, { color: isPrimary ? palette.onPrimary : palette.text }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    borderWidth: 1.5,
    borderRadius: radius.pill,
  },
  label: { fontFamily: fonts.bold, fontSize: 15 },
});
