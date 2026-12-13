import expo from 'eslint-config-expo/flat.js';
import { defineConfig } from 'eslint/config';

// The base config already registers typescript-eslint; registering it twice is an error.
const withoutTypescriptPlugin = expo.map(({ plugins, rules, ...config }) => {
  const otherPlugins = Object.entries(plugins ?? {}).filter(
    ([name]) => name !== '@typescript-eslint',
  );
  const otherRules = Object.entries(rules ?? {}).filter(
    ([name]) => !name.startsWith('@typescript-eslint/'),
  );
  return {
    ...config,
    plugins: Object.fromEntries(otherPlugins),
    rules: Object.fromEntries(otherRules),
  };
});

export default defineConfig(withoutTypescriptPlugin, {
  // TypeScript already reports unresolved imports, and resolves path aliases from any directory.
  rules: { 'import/no-unresolved': 'off' },
});
