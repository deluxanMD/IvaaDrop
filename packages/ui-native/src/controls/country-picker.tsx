import { countryCodes, type CountryCode } from '@ivaadrop/contracts';
import { radius } from '@ivaadrop/design-tokens';
import { phoneCountries } from '@ivaadrop/utils';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronLeftIcon } from '../icons/chevron-left-icon';
import { fonts } from '../theme/fonts';
import { usePalette } from '../theme/use-palette';

type CountryPickerProps = { value: CountryCode; onChange: (country: CountryCode) => void };

const dialCode = (country: CountryCode) => `+${phoneCountries[country].dialCode}`;

/** The country code in a phone field. Tapping it lists the supported countries. */
export function CountryPicker({ value, onChange }: CountryPickerProps) {
  const palette = usePalette();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Country code, ${phoneCountries[value].name} ${dialCode(value)}`}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [styles.trigger, { opacity: pressed ? 0.6 : 1 }]}
      >
        <Text style={[styles.dial, { color: palette.text }]}>{dialCode(value)}</Text>
        {/* The left chevron turned a quarter turn points down. */}
        <View style={styles.chevron}>
          <ChevronLeftIcon size={14} color={palette.textMuted} />
        </View>
      </Pressable>
      <Modal transparent animationType="fade" visible={open} onRequestClose={() => setOpen(false)}>
        <View style={styles.overlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close country list"
            onPress={() => setOpen(false)}
            style={StyleSheet.absoluteFill}
          />
          <View style={[styles.sheet, { backgroundColor: palette.surface }]}>
            <Text accessibilityRole="header" style={[styles.title, { color: palette.text }]}>
              Choose a country
            </Text>
            {countryCodes.map((country) => {
              const selected = country === value;
              return (
                <Pressable
                  key={country}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  accessibilityLabel={`${phoneCountries[country].name} ${dialCode(country)}`}
                  onPress={() => {
                    onChange(country);
                    setOpen(false);
                  }}
                  style={[
                    styles.option,
                    {
                      borderColor: selected ? palette.primary : palette.border,
                      backgroundColor: selected ? palette.primarySoft : 'transparent',
                    },
                  ]}
                >
                  <Text style={[styles.optionName, { color: palette.text }]}>
                    {phoneCountries[country].name}
                  </Text>
                  <Text style={[styles.optionDial, { color: palette.textMuted }]}>
                    {dialCode(country)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44 },
  dial: { fontFamily: fonts.bold, fontSize: 15 },
  chevron: { transform: [{ rotate: '-90deg' }] },
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
  sheet: { padding: 24, gap: 12, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg },
  title: { fontFamily: fonts.display, fontSize: 22, marginBottom: 4 },
  option: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderWidth: 1.5,
    borderRadius: radius.md,
  },
  optionName: { fontFamily: fonts.bold, fontSize: 16 },
  optionDial: { fontFamily: fonts.body, fontSize: 16 },
});
