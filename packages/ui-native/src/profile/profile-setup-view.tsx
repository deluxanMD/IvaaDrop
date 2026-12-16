import { emailMaxLength, nameMaxLength, type UserProfile } from '@ivaadrop/contracts';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../controls/button';
import { ErrorMessage } from '../controls/error-message';
import { LinkButton } from '../controls/link-button';
import { TextField } from '../controls/text-field';
import { Screen } from '../layout/screen';
import { fonts } from '../theme/fonts';
import { usePalette } from '../theme/use-palette';
import { useProfileForm } from './use-profile-form';

type ProfileSetupViewProps = {
  /** A request is in flight; the button is disabled until it finishes. */
  pending?: boolean;
  /** A problem from the server, shown above the button. */
  error?: string | null;
  onSubmit: (profile: UserProfile) => void;
  onSignOut: () => void;
};

export function ProfileSetupView({
  pending = false,
  error = null,
  onSubmit,
  onSignOut,
}: ProfileSetupViewProps) {
  const palette = usePalette();
  const { values, errors, setValue, submit } = useProfileForm(onSubmit);

  return (
    <Screen>
      <Text accessibilityRole="header" style={[styles.title, { color: palette.text }]}>
        About you
      </Text>
      <Text style={[styles.subtitle, { color: palette.textMuted }]}>
        Tell us your name and email to finish setting up your account.
      </Text>
      <View style={styles.form}>
        <TextField
          label="First name"
          value={values.firstName}
          error={errors.firstName}
          onChangeText={(text) => setValue('firstName', text)}
          autoComplete="given-name"
          textContentType="givenName"
          autoCapitalize="words"
          maxLength={nameMaxLength}
        />
        <TextField
          label="Last name"
          value={values.lastName}
          error={errors.lastName}
          onChangeText={(text) => setValue('lastName', text)}
          autoComplete="family-name"
          textContentType="familyName"
          autoCapitalize="words"
          maxLength={nameMaxLength}
        />
        <TextField
          label="Email"
          value={values.email}
          error={errors.email}
          onChangeText={(text) => setValue('email', text)}
          onSubmitEditing={pending ? undefined : submit}
          autoComplete="email"
          textContentType="emailAddress"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={emailMaxLength}
        />
        {error ? <ErrorMessage message={error} /> : null}
        <Button label="Continue" onPress={submit} disabled={pending} />
      </View>
      <LinkButton label="Use a different number" onPress={onSignOut} disabled={pending} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: fonts.display,
    fontSize: 32,
    letterSpacing: -0.6,
    marginTop: 32,
    marginBottom: 8,
  },
  subtitle: { fontFamily: fonts.body, fontSize: 16, lineHeight: 22, marginBottom: 24 },
  form: { gap: 16, marginBottom: 16 },
});
