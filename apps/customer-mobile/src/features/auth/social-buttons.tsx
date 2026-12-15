import { Button, usePalette } from '@ivaadrop/ui-native';
import { Image, StyleSheet, View } from 'react-native';
import appleLogo from '../../../assets/images/apple-logo.png';
import googleLogo from '../../../assets/images/google-logo.png';

type SocialButtonsProps = { onApple: () => void; onGoogle: () => void };

export function SocialButtons({ onApple, onGoogle }: SocialButtonsProps) {
  const palette = usePalette();

  return (
    <View style={styles.group}>
      <Button
        variant="outline"
        label="Continue with Apple"
        onPress={onApple}
        icon={<Image source={appleLogo} style={styles.logo} tintColor={palette.socialMark} />}
      />
      <Button
        variant="outline"
        label="Continue with Google"
        onPress={onGoogle}
        icon={<Image source={googleLogo} style={styles.logo} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 12 },
  logo: { width: 20, height: 20 },
});
