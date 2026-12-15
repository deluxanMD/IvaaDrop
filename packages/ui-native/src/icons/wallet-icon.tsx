import { Path } from 'react-native-svg';
import { LineIcon, type IconProps } from './line-icon';

export function WalletIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <Path d="M3 7h18v14H3zM3 7l13-3.5V7" />
      <Path d="M16 14h1" />
    </LineIcon>
  );
}
