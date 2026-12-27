export type ThemeId = 'oscuro' | 'claro';

export interface MersTheme {
  id: ThemeId;
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  borderStrong: string;
  text: string;
  textSoft: string;
  textMuted: string;
  primary: string;
  primaryText: string;
  secondary: string;
  secondarySoft: string;
  accentGlow: string;
  heroGradient: readonly [string, string, string];
  verseGradient: readonly [string, string];
  profileGradient: readonly [string, string, string];
  tabBarBg: string;
  live: string;
  liveSoft: string;
  offline: string;
  swatches: readonly [string, string, string];
}

export const DEFAULT_THEME_ID: ThemeId = 'oscuro';

export const MERS_THEMES: Record<ThemeId, MersTheme> = {
  oscuro: {
    id: 'oscuro',
    bg: '#0C0C0D',
    surface: '#161618',
    surfaceAlt: '#222225',
    border: '#2A2A2E',
    borderStrong: '#444449',
    text: '#F5F5F6',
    textSoft: '#D1D1D6',
    textMuted: '#8E8E93',
    primary: '#F4F4F5',
    primaryText: '#0C0C0D',
    secondary: '#A1A1AA',
    secondarySoft: 'rgba(255, 255, 255, 0.08)',
    accentGlow: 'rgba(255, 255, 255, 0.06)',
    heroGradient: ['#202023', '#151517', '#0C0C0D'],
    verseGradient: ['#1C1C1F', '#121214'],
    profileGradient: ['#242428', '#171719', '#0E0E10'],
    tabBarBg: '#101012',
    live: '#EF4444',
    liveSoft: 'rgba(239, 68, 68, 0.16)',
    offline: '#71717A',
    swatches: ['#0C0C0D', '#52525B', '#F4F4F5'],
  },
  claro: {
    id: 'claro',
    bg: '#F2F2F4',
    surface: '#FFFFFF',
    surfaceAlt: '#E4E4E7',
    border: '#D4D4D8',
    borderStrong: '#A1A1AA',
    text: '#111113',
    textSoft: '#3A3A3E',
    textMuted: '#6C6C72',
    primary: '#18181B',
    primaryText: '#FAFAFA',
    secondary: '#52525B',
    secondarySoft: 'rgba(24, 24, 27, 0.07)',
    accentGlow: 'rgba(0, 0, 0, 0.04)',
    heroGradient: ['#FFFFFF', '#F3F3F5', '#E8E8EB'],
    verseGradient: ['#FFFFFF', '#EFEFF2'],
    profileGradient: ['#F4F4F6', '#E8E8EC', '#DCDCE1'],
    tabBarBg: '#FFFFFF',
    live: '#DC2626',
    liveSoft: 'rgba(220, 38, 38, 0.12)',
    offline: '#71717A',
    swatches: ['#FFFFFF', '#71717A', '#18181B'],
  },
};

export const THEME_LIST: ThemeId[] = ['oscuro', 'claro'];