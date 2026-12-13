import { defineConfig } from 'eslint/config';
import globals from 'globals';

export default defineConfig({
  languageOptions: { globals: globals.node },
  rules: {
    // NestJS needs runtime imports for constructor injection metadata.
    '@typescript-eslint/consistent-type-imports': 'off',
    // NestJS modules are decorated classes with no members.
    '@typescript-eslint/no-extraneous-class': 'off',
  },
});
