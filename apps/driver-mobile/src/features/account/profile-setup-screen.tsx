import { useAuth, useProfileSetup } from '@ivaadrop/auth-native';
import { ProfileSetupView } from '@ivaadrop/ui-native';
import { Redirect } from 'expo-router';

export function ProfileSetupScreen() {
  const { status, session, signOut } = useAuth();
  const { pending, error, saveProfile } = useProfileSetup();

  if (status === 'loading') return null;
  if (status === 'signedOut') return <Redirect href="/sign-in" />;
  if (session?.user.profile) return <Redirect href="/home" />;

  return (
    <ProfileSetupView
      pending={pending}
      error={error}
      onSubmit={(profile) => void saveProfile(profile)}
      onSignOut={() => void signOut()}
    />
  );
}
