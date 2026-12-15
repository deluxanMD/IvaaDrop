import { formatUkMobile } from '@ivaadrop/utils';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BackButton } from '../controls/back-button';
import { Button } from '../controls/button';
import { CodeInput } from '../controls/code-input';
import { ErrorMessage } from '../controls/error-message';
import { Screen } from '../layout/screen';
import { fonts } from '../theme/fonts';
import { usePalette } from '../theme/use-palette';
import { ResendCode } from './resend-code';

const CODE_LENGTH = 6;

type VerifyCodeViewProps = {
  /** The ten digits after +44. */
  phone: string;
  onBack: () => void;
  onVerify: (code: string) => void;
  onResend: () => void;
};

export function VerifyCodeView({ phone, onBack, onVerify, onResend }: VerifyCodeViewProps) {
  const palette = usePalette();
  const [code, setCode] = useState('');
  const [incomplete, setIncomplete] = useState(false);

  const verify = () => {
    const complete = code.length === CODE_LENGTH;
    setIncomplete(!complete);
    if (complete) onVerify(code);
  };

  return (
    <Screen>
      <View style={styles.back}>
        <BackButton onPress={onBack} />
      </View>
      <Text accessibilityRole="header" style={[styles.title, { color: palette.text }]}>
        Check your texts
      </Text>
      <Text style={[styles.subtitle, { color: palette.textMuted }]}>
        {`We sent a ${CODE_LENGTH}-digit code to ${formatUkMobile(phone)}.`}
      </Text>
      <View style={styles.form}>
        <CodeInput
          value={code}
          length={CODE_LENGTH}
          onChange={(next) => {
            setCode(next);
            setIncomplete(false);
          }}
        />
        {incomplete ? <ErrorMessage message={`Enter all ${CODE_LENGTH} digits.`} /> : null}
        <Button label="Verify and continue" onPress={verify} />
      </View>
      <ResendCode onResend={onResend} />
      <Text style={[styles.footer, { color: palette.textMuted }]}>
        Wrong number? Go back and change it.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { alignItems: 'flex-start', marginTop: 8, marginBottom: 24 },
  title: { fontFamily: fonts.display, fontSize: 32, letterSpacing: -0.6, marginBottom: 8 },
  subtitle: { fontFamily: fonts.body, fontSize: 16, lineHeight: 22, marginBottom: 24 },
  form: { gap: 24, marginBottom: 24 },
  footer: { fontFamily: fonts.body, fontSize: 13, marginTop: 'auto', paddingTop: 24 },
});
