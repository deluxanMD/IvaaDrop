import { Path } from 'react-native-svg';
import { LineIcon, type IconProps } from './line-icon';

export function ReceiptIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <Path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" />
      <Path d="M9 8h6M9 12h6" />
    </LineIcon>
  );
}
