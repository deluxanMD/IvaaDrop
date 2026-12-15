import { Path } from 'react-native-svg';
import { LineIcon, type IconProps } from './line-icon';

export function BagIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <Path d="M5 8h14l-1 13H6z" />
      <Path d="M8.5 8V6.5a3.5 3.5 0 0 1 7 0V8" />
    </LineIcon>
  );
}
