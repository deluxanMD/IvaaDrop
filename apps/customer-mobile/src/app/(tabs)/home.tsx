import { useAuth } from '@ivaadrop/auth-native';
import { ScreenTitle } from '@ivaadrop/ui-native';
import { Redirect } from 'expo-router';

export default function HomeScreen() {
  const { session } = useAuth();

  // Guests can browse; someone who has signed in gives their details first.
  if (session && !session.user.profile) return <Redirect href="/profile" />;
  return <ScreenTitle title="Ivaa Drop" />;
}
