import { useAuth } from '@ivaadrop/auth-native';
import { ScreenTitle } from '@ivaadrop/ui-native';
import { Redirect } from 'expo-router';

export default function HomeScreen() {
  const { status, session } = useAuth();

  // Drivers must sign in; the customer app lets guests browse.
  if (status === 'signedOut') return <Redirect href="/sign-in" />;
  if (session && !session.user.profile) return <Redirect href="/profile" />;
  return <ScreenTitle title="Ivaa Drop Driver" />;
}
