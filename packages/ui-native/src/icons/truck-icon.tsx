import { Circle, Path } from 'react-native-svg';
import { LineIcon, type IconProps } from './line-icon';

export function TruckIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <Path d="M5 17H2V5h13v12H9M15 9h4l3 3.5V17h-1" />
      <Circle cx={7} cy={17.5} r={2} />
      <Circle cx={18} cy={17.5} r={2} />
    </LineIcon>
  );
}
