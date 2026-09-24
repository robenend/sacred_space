export const theme = {
  colors: {
    background: '#F7F3EE',
    surface: '#FFFFFF',
    primary: '#5C2E2E',
    primaryLight: '#8B4A4A',
    accent: '#C9A962',
    text: '#2C2420',
    textMuted: '#6B5E56',
    border: '#E8DFD4',
    success: '#4A7C59',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 20,
    full: 999,
  },
  font: {
    serif: 'Georgia',
    sans: 'System',
  },
} as const;

export const COLORS = theme.colors;
