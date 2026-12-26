export type ThemeId = 'zafiro' | 'roca' | 'cielo' | 'vino';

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

export const DEFAULT_THEME_ID: ThemeId = 'zafiro';

export const MERS_THEMES: Record<ThemeId, MersTheme> = {
  zafiro: {
    id: 'zafiro',
    bg: '#050B16',
    surface: '#0C1628',
    surfaceAlt: '#13223D',
    border: '#1E3152',
    borderStrong: '#345285',
    text: '#F8FAFC',
    textSoft: '#CBD5E1',
    textMuted: '#8193B2',
    primary: '#E5B654',
    primaryText: '#09101D',
    secondary: '#3B82F6',
    secondarySoft: 'rgba(59, 130, 246, 0.16)',
    accentGlow: 'rgba(59, 130, 246, 0.30)',
    heroGradient: ['#0D2144', '#0A162B', '#050B16'],
    verseGradient: ['#162441', '#0D1729'],
    profileGradient: ['#1D3E78', '#112447', '#0A1221'],
    tabBarBg: '#08101E',
    live: '#EF4444',
    liveSoft: 'rgba(239, 68, 68, 0.16)',
    offline: '#64748B',
    swatches: ['#0D2144', '#3B82F6', '#E5B654'],
  },
  roca: {
    id: 'roca',
    bg: '#08090C',
    surface: '#111319',
    surfaceAlt: '#1B1F29',
    border: '#272C3A',
    borderStrong: '#4A3F2B',
    text: '#FAFAFA',
    textSoft: '#D4D4D8',
    textMuted: '#8A8F9E',
    primary: '#D4A853',
    primaryText: '#09090B',
    secondary: '#F59E0B',
    secondarySoft: 'rgba(245, 158, 11, 0.15)',
    accentGlow: 'rgba(212, 168, 83, 0.28)',
    heroGradient: ['#231D12', '#13141A', '#08090C'],
    verseGradient: ['#1D1912', '#111319'],
    profileGradient: ['#2E2514', '#171921', '#0B0D12'],
    tabBarBg: '#0A0B0F',
    live: '#EF4444',
    liveSoft: 'rgba(239, 68, 68, 0.16)',
    offline: '#71717A',
    swatches: ['#1B1F29', '#D4A853', '#F59E0B'],
  },
  cielo: {
    id: 'cielo',
    bg: '#041117',
    surface: '#0A1E26',
    surfaceAlt: '#102C37',
    border: '#19404F',
    borderStrong: '#246075',
    text: '#F0FDFA',
    textSoft: '#BAE6FD',
    textMuted: '#729FB0',
    primary: '#E6BA5C',
    primaryText: '#05151C',
    secondary: '#22B8CF',
    secondarySoft: 'rgba(34, 184, 207, 0.16)',
    accentGlow: 'rgba(34, 184, 207, 0.28)',
    heroGradient: ['#0B3442', '#082029', '#041117'],
    verseGradient: ['#0F2E3A', '#0A1E26'],
    profileGradient: ['#0E4557', '#0A2833', '#05151B'],
    tabBarBg: '#06151C',
    live: '#F43F5E',
    liveSoft: 'rgba(244, 63, 94, 0.16)',
    offline: '#64748B',
    swatches: ['#0B3442', '#22B8CF', '#E6BA5C'],
  },
  vino: {
    id: 'vino',
    bg: '#10070D',
    surface: '#1A0E16',
    surfaceAlt: '#261420',
    border: '#3D2034',
    borderStrong: '#5E2E4E',
    text: '#FFF7FA',
    textSoft: '#E9D5E1',
    textMuted: '#A8899C',
    primary: '#E8B85C',
    primaryText: '#14080F',
    secondary: '#E15370',
    secondarySoft: 'rgba(225, 83, 112, 0.16)',
    accentGlow: 'rgba(225, 83, 112, 0.26)',
    heroGradient: ['#331125', '#1C0C16', '#10070D'],
    verseGradient: ['#2B1222', '#1A0E16'],
    profileGradient: ['#471732', '#240E1C', '#12080E'],
    tabBarBg: '#12080F',
    live: '#FB7185',
    liveSoft: 'rgba(251, 113, 133, 0.18)',
    offline: '#8C7484',
    swatches: ['#331125', '#E15370', '#E8B85C'],
  },
};

export const THEME_LIST: ThemeId[] = ['zafiro', 'roca', 'cielo', 'vino'];