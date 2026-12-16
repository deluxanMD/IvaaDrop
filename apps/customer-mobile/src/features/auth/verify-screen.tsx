import { usePhoneSignIn } from '@ivaadrop/auth-native';
import { VerifyCodeView } from '@ivaadrop/ui-native';
import { readPhoneNumber } from '@ivaadrop/utils';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';

export function VerifyScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ phone?: string; country?: string }>();
  const phone = readPhoneNumber(params.country, params.phone);
  const { pending, error, requestCode, verifyCode } = usePhoneSignIn();

  if (phone === null) return <Redirect href="/sign-in" />;

  return (
    <VerifyCodeView
      phone={phone}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/sign-in'))}
      pending={pending}
      error={error}
      onVerify={(code) => {
        void verifyCode(phone, code).then((signedIn) => {
          if (!signedIn) return;
          if (router.canDismiss()) router.dismissAll();
          router.replace('/home');
        });
      }}
      onResend={() => void requestCode(phone)}
    />
  );
}
