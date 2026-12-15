/** Colours sampled from the screens in Design/. */
export const colors = {
  light: {
    background: '#fcfbf7',
    surface: '#ffffff',
    surfaceMuted: '#f4f0ea',
    primary: '#50238a',
    primarySoft: '#f0e9fb',
    onPrimary: '#ffffff',
    text: '#2b0f57',
    textMuted: '#5e5575',
    success: '#eaf6e1',
    danger: '#fde8ec',
    warning: '#fff3df',
    border: '#8e83a6',
    divider: '#e4ddee',
    accent: '#6bb83d',
    onAccent: '#1b3a08',
    accentText: '#3d7a1c',
    dangerText: '#a3163a',
    socialMark: '#000000',
  },
  dark: {
    background: '#150e24',
    surface: '#1f1635',
    surfaceMuted: '#0f0919',
    primary: '#b79bf0',
    primarySoft: '#2a1b4a',
    onPrimary: '#1e0b3d',
    text: '#f4effc',
    textMuted: '#b9aed1',
    success: '#1e3017',
    danger: '#3a1220',
    warning: '#3a2a10',
    border: '#7c6f99',
    divider: '#34294d',
    accent: '#8bd15e',
    onAccent: '#12290a',
    accentText: '#a5e07c',
    dangerText: '#ff9fb2',
    socialMark: '#ffffff',
  },
} as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

export const radius = { md: 12, lg: 20, pill: 999 } as const;

export type ColorScheme = keyof typeof colors;
