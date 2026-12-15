import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { fonts } from '../theme/fonts';
import { usePalette } from '../theme/use-palette';

type CodeInputProps = { value: string; length: number; onChange: (code: string) => void };

/** One-time code shown as a circle per digit, typed into a single invisible input. */
export function CodeInput({ value, length, onChange }: CodeInputProps) {
  const palette = usePalette();
  const [focused, setFocused] = useState(false);
  const activeIndex = Math.min(value.length, length - 1);

  return (
    <View>
      <View
        style={styles.row}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {Array.from({ length }, (_, index) => (
          <View
            key={index}
            style={[
              styles.cell,
              {
                backgroundColor: palette.surface,
                borderColor: focused && index === activeIndex ? palette.primary : palette.border,
              },
            ]}
          >
            <Text style={[styles.digit, { color: palette.text }]}>{value.charAt(index)}</Text>
          </View>
        ))}
      </View>
      <TextInput
        accessibilityLabel={`${length}-digit code`}
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        keyboardType="number-pad"
        autoFocus
        caretHidden
        value={value}
        // Trimmed here rather than with maxLength, which would cut pasted codes with spaces.
        onChangeText={(text) => onChange(text.replace(/\D/g, '').slice(0, length))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  cell: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 999,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digit: { fontFamily: fonts.display, fontSize: 24 },
  input: { ...StyleSheet.absoluteFill, color: 'transparent', fontSize: 1 },
});
