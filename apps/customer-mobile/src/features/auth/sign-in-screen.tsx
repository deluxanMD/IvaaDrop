import { usePhoneSignIn } from '@ivaadrop/auth-native';
import {
  BagIcon,
  fonts,
  Headline,
  IconTile,
  LinkButton,
  PhoneSignInForm,
  Screen,
  TileRow,
  TruckIcon,
  usePalette,
  Wordmark,
} from '@ivaadrop/ui-native';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SocialButtons } from './social-buttons';

export function SignInScreen() {
  const palette = usePalette();
  const router = useRouter();
  const { pending, error, requestCode } = usePhoneSignIn();

  return (
    <Screen>
      <View style={styles.brand}>
        <Wordmark />
      </View>
      <TileRow>
        <IconTile size={104} color={palette.primary}>
          <BagIcon size={38} color={palette.onPrimary} />
        </IconTile>
        <IconTile size={64} color={palette.accent}>
          <TruckIcon size={28} color={palette.onAccent} />
        </IconTile>
        <IconTile size={44} color={palette.primarySoft} />
      </TileRow>
      <View style={styles.headline}>
        <Headline lead="Your local shop," accent="delivered." />
      </View>
      <PhoneSignInForm
        submitLabel="Continue"
        hint="We will text you a code to sign in."
        pending={pending}
        error={error}
        onSubmit={(phone) => {
          void requestCode(phone).then((sent) => {
            if (sent) {
              router.push({
                pathname: '/verify',
                params: { phone: phone.national, country: phone.country },
              });
            }
          });
        }}
      />
      <View style={styles.social}>
        {/* Apple and Google sign-in arrive with the backend. */}
        <SocialButtons onApple={() => {}} onGoogle={() => {}} />
      </View>
      <View style={styles.guest}>
        <LinkButton label="Browse as a guest" onPress={() => router.replace('/home')} />
      </View>
      <Text style={[styles.footer, { color: palette.textMuted }]}>
        By continuing you agree to our terms and privacy notice.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: { marginTop: 12, marginBottom: 28 },
  headline: { marginTop: 24, marginBottom: 24 },
  social: { marginTop: 20 },
  guest: { marginTop: 16 },
  footer: {
    marginTop: 'auto',
    paddingTop: 24,
    textAlign: 'center',
    fontFamily: fonts.body,
    fontSize: 13,
  },
});
