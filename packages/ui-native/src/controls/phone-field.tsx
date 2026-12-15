import { radius } from '@ivaadrop/design-tokens';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { fonts } from '../theme/fonts';
import { usePalette } from '../theme/use-palette';

type PhoneFieldProps = {
  value: string;
  onChangeText: (value: string) => void;
  onSubmit: () => void;
  invalid?: boolean;
};

/** UK mobile number input with a fixed +44 prefix. */
export function PhoneField({ value, onChangeText, onSubmit, invalid = false }: PhoneFieldProps) {
  const palette = usePalette();

  return (
    <View style={styles.group}>
      <Text style={[styles.label, { color: palette.text }]}>Mobile number</Text>
      <View
        style={[
          styles.field,
          {
            backgroundColor: palette.surface,
            borderColor: invalid ? palette.dangerText : palette.border,
          },
        ]}
      >
        <Text style={[styles.prefix, { color: palette.text }]}>+44</Text>
        <View style={[styles.divider, { backgroundColor: palette.divider }]} />
        <TextInput
          accessibilityLabel="Mobile number"
          autoComplete="tel"
          textContentType="telephoneNumber"
          keyboardType="phone-pad"
          placeholder="7700 900123"
          placeholderTextColor={palette.textMuted}
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={onSubmit}
          style={[styles.input, { color: palette.text }]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 8 },
  label: { fontFamily: fonts.bold, fontSize: 14 },
  field: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 20,
    borderWidth: 1.5,
    borderRadius: radius.pill,
  },
  prefix: { fontFamily: fonts.bold, fontSize: 15 },
  divider: { width: 1.5, height: 18, marginHorizontal: 12 },
  input: {
    flex: 1,
    alignSelf: 'stretch',
    paddingRight: 20,
    paddingVertical: 0,
    fontFamily: fonts.body,
    fontSize: 17,
  },
});
