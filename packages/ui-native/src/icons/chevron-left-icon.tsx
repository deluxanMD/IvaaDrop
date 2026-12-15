import { Path } from 'react-native-svg';
import { LineIcon, type IconProps } from './line-icon';

export function ChevronLeftIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <Path d="M15 5l-7 7 7 7" />
    </LineIcon>
  );
}
