import { type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

type IconTileProps = { size: number; color: string; children?: ReactNode };

/** Decorative rounded tile with a sharp bottom-left corner. */
export function IconTile({ size, color, children }: IconTileProps) {
  const corner = Math.round(size * 0.35);

  return (
    <View
      style={[
        styles.tile,
        {
          width: size,
          height: size,
          backgroundColor: color,
          borderRadius: corner,
          borderBottomLeftRadius: Math.round(size * 0.06),
        },
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: 'center', justifyContent: 'center' },
});
