import { colors, spacing } from '@ivaadrop/design-tokens';
import { StyleSheet, Text, useColorScheme, View } from 'react-native';

export function ScreenTitle({ title }: { title: string }) {
  const palette = colors[useColorScheme() === 'dark' ? 'dark' : 'light'];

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
