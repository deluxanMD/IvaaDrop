import { colors } from '@ivaadrop/design-tokens';
import { useColorScheme } from 'react-native';

export function usePalette() {
  return colors[useColorScheme() === 'dark' ? 'dark' : 'light'];
}
