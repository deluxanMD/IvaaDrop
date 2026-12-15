import { StyleSheet, Text } from 'react-native';
import { fonts } from '../theme/fonts';
import { usePalette } from '../theme/use-palette';

/** Two-line screen heading with the second line in the accent colour. */
export function Headline({ lead, accent }: { lead: string; accent: string }) {
  const palette = usePalette();

  return (
    <Text accessibilityRole="header" style={[styles.headline, { color: palette.text }]}>
      {`${lead}\n`}
      <Text style={{ color: palette.accentText }}>{accent}</Text>
    </Text>
  );
}

const styles = StyleSheet.create({
  headline: { fontFamily: fonts.display, fontSize: 40, lineHeight: 42, letterSpacing: -0.8 },
});
