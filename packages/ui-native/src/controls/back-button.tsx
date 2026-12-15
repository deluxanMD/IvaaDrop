import { Pressable, StyleSheet } from 'react-native';
import { ChevronLeftIcon } from '../icons/chevron-left-icon';
import { usePalette } from '../theme/use-palette';

export function BackButton({ onPress }: { onPress: () => void }) {
  const palette = usePalette();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Go back"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
          opacity: pressed ? 0.6 : 1,
        },
      ]}
    >
      <ChevronLeftIcon size={20} color={palette.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
