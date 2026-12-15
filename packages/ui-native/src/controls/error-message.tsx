import { StyleSheet, Text } from 'react-native';
import { fonts } from '../theme/fonts';
import { usePalette } from '../theme/use-palette';

export function ErrorMessage({ message }: { message: string }) {
  const palette = usePalette();

  return (
    <Text
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[styles.message, { color: palette.dangerText }]}
    >
      {message}
    </Text>
  );
}

const styles = StyleSheet.create({
  message: { fontFamily: fonts.semibold, fontSize: 13 },
});
