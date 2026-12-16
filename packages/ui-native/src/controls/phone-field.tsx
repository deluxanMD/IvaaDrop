import type { CountryCode } from '@ivaadrop/contracts';
import { radius } from '@ivaadrop/design-tokens';
import { phoneCountries } from '@ivaadrop/utils';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { CountryPicker } from './country-picker';
import { fonts } from '../theme/fonts';
import { usePalette } from '../theme/use-palette';

type PhoneFieldProps = {
  country: CountryCode;
  onCountryChange: (country: CountryCode) => void;
  value: string;
  onChangeText: (value: string) => void;
  onSubmit: () => void;
  invalid?: boolean;
};

/** Mobile number input with a country code dropdown. */
export function PhoneField({
  country,
  onCountryChange,
  value,
  onChangeText,
  onSubmit,
  invalid = false,
}: PhoneFieldProps) {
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
        <CountryPicker value={country} onChange={onCountryChange} />
        <View style={[styles.divider, { backgroundColor: palette.divider }]} />
        <TextInput
          accessibilityLabel="Mobile number"
          autoComplete="tel"
          textContentType="telephoneNumber"
          keyboardType="phone-pad"
          placeholder={phoneCountries[country].placeholder}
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
