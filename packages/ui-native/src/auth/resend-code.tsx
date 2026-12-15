import { StyleSheet, Text, View } from 'react-native';
import { LinkButton } from '../controls/link-button';
import { fonts } from '../theme/fonts';
import { usePalette } from '../theme/use-palette';
import { useCountdown } from './use-countdown';

const RESEND_SECONDS = 30;

export function ResendCode({ onResend }: { onResend: () => void }) {
  const palette = usePalette();
  const { remaining, restart } = useCountdown(RESEND_SECONDS);
  const waiting = remaining > 0;
  const clock = `0:${String(remaining).padStart(2, '0')}`;

  return (
    <View style={styles.row}>
      <Text style={[styles.prompt, { color: palette.textMuted }]}>Did not get it?</Text>
      <LinkButton
        label={waiting ? `Send again in ${clock}` : 'Send again'}
        disabled={waiting}
        onPress={() => {
          onResend();
          restart();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 24 },
  prompt: { fontFamily: fonts.body, fontSize: 15 },
});
