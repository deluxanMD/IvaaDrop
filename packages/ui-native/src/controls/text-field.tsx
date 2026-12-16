import { radius } from '@ivaadrop/design-tokens';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { fonts } from '../theme/fonts';
import { usePalette } from '../theme/use-palette';
import { ErrorMessage } from './error-message';

type TextFieldProps = Omit<TextInputProps, 'style'> & {
  label: string;
  error?: string | undefined;
};

/** A labelled single-line input with its own error message. */
export function TextField({ label, error, ...input }: TextFieldProps) {
  const palette = usePalette();

  return (
    <View style={styles.group}>
      <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={palette.textMuted}
        {...input}
        style={[
          styles.input,
          {
            color: palette.text,
            backgroundColor: palette.surface,
            borderColor: error ? palette.dangerText : palette.border,
          },
        ]}
      />
      {error ? <ErrorMessage message={error} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 8 },
  label: { fontFamily: fonts.bold, fontSize: 14 },
  input: {
    height: 52,
    paddingHorizontal: 20,
    paddingVertical: 0,
    borderWidth: 1.5,
    borderRadius: radius.pill,
    fontFamily: fonts.body,
    fontSize: 17,
  },
});
