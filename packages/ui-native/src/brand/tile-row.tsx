import { type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

/** Lines up `IconTile`s along their bottom edges. Hidden from screen readers. */
export function TileRow({ children }: { children: ReactNode }) {
  return (
    <View
      style={styles.row}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
});
