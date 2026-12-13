import type { ExpoConfig } from 'expo/config';

const config: ExpoConfig = {
  name: 'Ivaa Drop',
  slug: 'ivaadrop-customer',
  scheme: 'ivaadrop-customer',
  version: '0.1.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  userInterfaceStyle: 'automatic',
  ios: { bundleIdentifier: 'com.ivaadrop.customer' },
  android: {
    package: 'com.ivaadrop.customer',
    adaptiveIcon: {
      backgroundColor: '#f0e9fb',
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundImage: './assets/images/android-icon-background.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      { backgroundColor: '#50238a', image: './assets/images/splash-icon.png' },
    ],
  ],
  experiments: { typedRoutes: true, reactCompiler: true },
};

export default config;
