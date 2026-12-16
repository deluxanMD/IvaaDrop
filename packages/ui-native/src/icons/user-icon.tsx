import { Circle, Path } from 'react-native-svg';
import { LineIcon, type IconProps } from './line-icon';

export function UserIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <Circle cx={12} cy={8} r={4} />
      <Path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
    </LineIcon>
  );
}
