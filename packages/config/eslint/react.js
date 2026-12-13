import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig } from 'eslint/config';
import globals from 'globals';

export default defineConfig(reactHooks.configs.flat.recommended, {
  languageOptions: { globals: globals.browser },
  plugins: { 'react-refresh': reactRefresh },
  rules: { 'react-refresh/only-export-components': 'warn' },
});
