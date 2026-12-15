import { spacing } from '@ivaadrop/design-tokens';
import { StyleSheet, Text, View } from 'react-native';
import { usePalette } from '../theme/use-palette';

export function ScreenTitle({ title }: { title: string }) {
  const palette = usePalette();

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: palette.primary }]}>
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  title: { fontSize: 28, fontWeight: '700' },
});
