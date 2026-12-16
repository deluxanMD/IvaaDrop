import { usePhoneSignIn } from '@ivaadrop/auth-native';
import {
  fonts,
  Headline,
  IconTile,
  PhoneSignInForm,
  Screen,
  TileRow,
  TruckIcon,
  usePalette,
  WalletIcon,
  Wordmark,
} from '@ivaadrop/ui-native';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

export function SignInScreen() {
  const palette = usePalette();
  const router = useRouter();
  const { pending, error, requestCode } = usePhoneSignIn();

  return (
    <Screen>
      <View style={styles.brand}>
        <Wordmark subtitle="Driver" />
      </View>
      <TileRow>
        <IconTile size={96} color={palette.primary}>
          <TruckIcon size={42} color={palette.onPrimary} />
        </IconTile>
        <IconTile size={56} color={palette.accent}>
          <WalletIcon size={24} color={palette.onAccent} />
        </IconTile>
      </TileRow>
      <View style={styles.headline}>
        <Headline lead="Deliver for your" accent="neighbours." />
      </View>
      <PhoneSignInForm
        submitLabel="Send me a code"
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
      <Text style={[styles.footer, { color: palette.textMuted }]}>
        New driver? Ask the shop to add you, then sign in here.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: { marginTop: 12, marginBottom: 28 },
  headline: { marginTop: 24, marginBottom: 24 },
  footer: {
    marginTop: 'auto',
    paddingTop: 24,
    paddingHorizontal: 12,
    textAlign: 'center',
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
  },
});
