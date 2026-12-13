import base from '@ivaadrop/config/eslint/base';
import expo from '@ivaadrop/config/eslint/expo';
import node from '@ivaadrop/config/eslint/node';
import react from '@ivaadrop/config/eslint/react';
import { defineConfig } from 'eslint/config';

const mobile = ['apps/customer-mobile/**', 'apps/driver-mobile/**', 'packages/ui-native/**'];
const web = ['apps/shop-web/**', 'packages/ui-web/**'];

export default defineConfig(
  base(import.meta.dirname),
  { files: ['apps/api/**/*.ts'], extends: [node] },
  { files: web.map((dir) => `${dir}/*.{ts,tsx}`), extends: [react] },
  { files: mobile.map((dir) => `${dir}/*.{ts,tsx}`), extends: [expo] },
);
