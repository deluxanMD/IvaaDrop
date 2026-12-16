import { Path } from 'react-native-svg';
import { LineIcon, type IconProps } from './line-icon';

export function HomeIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <Path d="M3 11l9-8 9 8M5 9.5V21h14V9.5" />
      <Path d="M9.5 21v-6h5v6" />
    </LineIcon>
  );
}
