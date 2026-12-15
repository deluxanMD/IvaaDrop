import { useAuth } from '@ivaadrop/auth-native';
import { Redirect } from 'expo-router';

export default function IndexScreen() {
  const { status } = useAuth();

  if (status === 'loading') return null;
  return <Redirect href={status === 'signedIn' ? '/home' : '/sign-in'} />;
}
