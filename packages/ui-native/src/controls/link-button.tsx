import { Pressable, StyleSheet, Text } from 'react-native';
import { fonts } from '../theme/fonts';
import { usePalette } from '../theme/use-palette';

type LinkButtonProps = { label: string; onPress: () => void; disabled?: boolean };

export function LinkButton({ label, onPress, disabled = false }: LinkButtonProps) {
  const palette = usePalette();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.target, { opacity: pressed ? 0.6 : 1 }]}
    >
      <Text style={[styles.label, { color: palette.primary }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  target: { minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  label: { fontFamily: fonts.bold, fontSize: 15 },
});
