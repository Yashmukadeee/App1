// Soft Sage & Ivory — shared design tokens matching ODP brand styling.

export const colors = {
  primary: '#013024',
  primaryPressed: '#024635',
  secondary: '#78947A',
  background: '#FAF9F4',
  card: '#FFFFFF',
  accent: '#E3FA1C',
  text: '#252A26',
  textMuted: '#5F6B62',
  border: '#D9DED3',
  error: '#B3261E',
  success: '#1B6E43',
  successBg: '#EBF7F0',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 18,
  pill: 999,
} as const;

export const typography = {
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700' as const },
  subtitle: { fontSize: 20, lineHeight: 26, fontWeight: '600' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '600' as const },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' as const },
  button: { fontSize: 16, lineHeight: 22, fontWeight: '600' as const },
};

export const shadows = {
  subtle: {
    shadowColor: colors.primary,
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
};

export const layout = {
  minTouchTarget: 48,
  maxContentWidth: 420,
} as const;
