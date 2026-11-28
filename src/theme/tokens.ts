/**
 * Material Design 3 Expressive tokens — ERANITOR
 * Paleta extraída das telas de referência (Telas/).
 */
export const colors = {
  // Primary / brand
  primary: '#101A2B',
  onPrimary: '#FFF5E8',
  primaryContainer: '#1B2A44',
  onPrimaryContainer: '#FFF5E8',

  // Secondary / accent
  secondary: '#95C5EB',
  onSecondary: '#101A2B',
  secondaryContainer: '#D6E9F8',
  onSecondaryContainer: '#101A2B',

  // Tertiary / neutral warm
  tertiary: '#C6C0BB',
  onTertiary: '#101A2B',
  tertiaryContainer: '#F0E7DB',
  onTertiaryContainer: '#101A2B',

  // Surfaces
  background: '#FFF5E8',
  onBackground: '#101A2B',
  surface: '#FFF5E8',
  onSurface: '#101A2B',
  surfaceVariant: '#FEF4E7',
  onSurfaceVariant: '#4A4A4A',
  surfaceContainerLowest: '#FFFFFF',
  surfaceContainerLow: '#FDF8F0',
  surfaceContainer: '#F7F2FA',
  surfaceContainerHigh: '#F0E7DB',
  surfaceContainerHighest: '#E8DED1',
  inverseSurface: '#2F3743',
  inverseOnSurface: '#FFF5E8',

  // Outlines
  outline: '#79747E',
  outlineVariant: '#CAC4D0',

  // States
  error: '#B3261E',
  onError: '#FFFFFF',
  errorContainer: '#F9DEDC',
  onErrorContainer: '#410E0B',
  success: '#2E7D32',
  onSuccess: '#FFFFFF',
  warning: '#ED6C02',
  info: '#0288D1',

  // Utility
  scrim: 'rgba(16, 26, 43, 0.45)',
  shadow: 'rgba(16, 26, 43, 0.18)',
  transparent: 'transparent',
  white: '#FFFFFF',
  black: '#000000',
  textMuted: '#5F6368',
  textSubtle: '#8A8A8A',

  // Semantic signals (agents.md §8.4)
  signal: {
    overdue: '#B3261E',
    today: '#E8710A',
    week: '#A15C00',
    difficulty: '#6A4C93',
    lowProgress: '#1A73E8',
    done: '#2E7D32',
    info: '#1A73E8',
    muted: '#79747E',
  },
} as const;

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
  giant: 48,
  massive: 64,
} as const;

/** M3 Expressive shape scale */
export const radius = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 28,
  huge: 32,
  full: 999,
} as const;

export const elevation = {
  level0: {},
  level1: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 2,
    elevation: 1,
  },
  level2: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  level3: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 4,
  },
  level4: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.24,
    shadowRadius: 12,
    elevation: 6,
  },
} as const;

export const breakpoints = {
  compact: 0,
  medium: 600,
  expanded: 840,
} as const;

export const layout = {
  screenPadding: spacing.xxl,
  maxContentWidth: 960,
  formMaxWidth: 520,
  headerHeight: 56,
  tabBarHeight: 72,
  touchTarget: 48,
} as const;

export const motion = {
  short: 150,
  medium: 250,
  long: 400,
  spring: { damping: 18, stiffness: 180, mass: 0.9 },
} as const;

export type AppColors = typeof colors;
export type AppSpacing = typeof spacing;
export type AppRadius = typeof radius;
