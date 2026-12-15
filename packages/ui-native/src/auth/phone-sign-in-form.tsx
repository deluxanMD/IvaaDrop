import { parseUkMobile } from '@ivaadrop/utils';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../controls/button';
import { ErrorMessage } from '../controls/error-message';
import { PhoneField } from '../controls/phone-field';
import { fonts } from '../theme/fonts';
import { usePalette } from '../theme/use-palette';

type PhoneSignInFormProps = {
  submitLabel: string;
  hint?: string;
  /** A request is in flight; the button is disabled until it finishes. */
  pending?: boolean;
  /** A problem from the server, shown under the field. */
  error?: string | null;
  /** Receives the ten digits after +44. */
  onSubmit: (phone: string) => void;
};

export function PhoneSignInForm({
  submitLabel,
  hint,
  pending = false,
  error = null,
  onSubmit,
}: PhoneSignInFormProps) {
  const palette = usePalette();
  const [value, setValue] = useState('');
  const [invalid, setInvalid] = useState(false);

  const submit = () => {
    const phone = parseUkMobile(value);
    setInvalid(phone === null);
    if (phone !== null) onSubmit(phone);
  };

  return (
    <View style={styles.form}>
      <View style={styles.field}>
        <PhoneField
          value={value}
          invalid={invalid}
          onSubmit={submit}
          onChangeText={(text) => {
            setValue(text);
            setInvalid(false);
          }}
        />
        {invalid ? <ErrorMessage message="Enter a UK mobile number." /> : null}
        {error && !invalid ? <ErrorMessage message={error} /> : null}
        {hint && !invalid && !error ? (
          <Text style={[styles.hint, { color: palette.textMuted }]}>{hint}</Text>
        ) : null}
      </View>
      <Button label={submitLabel} onPress={submit} disabled={pending} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 16 },
  field: { gap: 8 },
  hint: { fontFamily: fonts.body, fontSize: 13 },
});
