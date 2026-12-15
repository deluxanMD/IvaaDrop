import { type ReactNode } from 'react';
import Svg from 'react-native-svg';

export type IconProps = { size: number; color: string };

/** Shared frame for the outline icons, drawn on a 24 x 24 grid. */
export function LineIcon({ size, color, children }: IconProps & { children: ReactNode }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </Svg>
  );
}
