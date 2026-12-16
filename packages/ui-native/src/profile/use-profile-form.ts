import { userProfileSchema, type UserProfile } from '@ivaadrop/contracts';
import { useState } from 'react';

type Field = keyof UserProfile;
type Errors = Partial<Record<Field, string | undefined>>;

const messages: Record<Field, string> = {
  firstName: 'Enter your first name.',
  lastName: 'Enter your last name.',
  email: 'Enter a valid email address.',
};

/** Field values and validation for the profile form, checked against the contract. */
export function useProfileForm(onSubmit: (profile: UserProfile) => void) {
  const [values, setValues] = useState<UserProfile>({ firstName: '', lastName: '', email: '' });
  const [errors, setErrors] = useState<Errors>({});

  const setValue = (field: Field, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const submit = () => {
    const result = userProfileSchema.safeParse(values);
    if (result.success) {
      setErrors({});
      onSubmit(result.data);
      return;
    }
    const next: Errors = {};
    for (const issue of result.error.issues) {
      const field = userProfileSchema.keyof().safeParse(issue.path[0]);
      if (field.success) next[field.data] = messages[field.data];
    }
    setErrors(next);
  };

  return { values, errors, setValue, submit };
}
