import { StyleSheet, Text, View } from 'react-native';
import { fonts } from '../theme/fonts';
import { usePalette } from '../theme/use-palette';

export function Wordmark({ subtitle }: { subtitle?: string }) {
  const palette = usePalette();

  return (
    <View>
      <Text style={[styles.name, { color: palette.primary }]}>IvaaDrop</Text>
      {subtitle ? (
        <Text style={[styles.subtitle, { color: palette.textMuted }]}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  name: { fontFamily: fonts.bold, fontSize: 22 },
  subtitle: { fontFamily: fonts.semibold, fontSize: 14 },
});
