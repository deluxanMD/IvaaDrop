import { VerifyCodeView } from '@ivaadrop/ui-native';
import { parseUkMobile } from '@ivaadrop/utils';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';

export function VerifyScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ phone?: string }>();
  const phone = parseUkMobile(params.phone ?? '');

  if (phone === null) return <Redirect href="/sign-in" />;

  return (
    <VerifyCodeView
      phone={phone}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/sign-in'))}
      // No backend yet: any six digits are accepted and no new text is sent.
      onVerify={() => {
        if (router.canDismiss()) router.dismissAll();
        router.replace('/home');
      }}
      onResend={() => {}}
    />
  );
}
