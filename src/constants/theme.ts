import { Platform } from "react-native";

export type AppThemeMode = "light" | "dark";

export interface AppColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  surfacePressed: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentSoft: string;
  accentText: string;
  danger: string;
  success: string;
}

export const COLORS: Record<AppThemeMode, AppColors> = {
  dark: {
    background: "#111112",
    surface: "#18181A",
    surfaceElevated: "#202023",
    surfacePressed: "#27272A",
    border: "#2E2E32",
    textPrimary: "#F0EFEA",
    textSecondary: "#B0AEA8",
    textMuted: "#8A8883",
    accent: "#C4AA72",
    accentSoft: "rgba(196, 170, 114, 0.12)",
    accentText: "#141415",
    danger: "#B86060",
    success: "#6D9C7E",
  },
  light: {
    background: "#F4F3EF",
    surface: "#FFFFFF",
    surfaceElevated: "#ECEAE4",
    surfacePressed: "#E3E1DA",
    border: "#DCD9D0",
    textPrimary: "#171718",
    textSecondary: "#52514E",
    textMuted: "#6E6C67",
    accent: "#7D6534",
    accentSoft: "rgba(125, 101, 52, 0.10)",
    accentText: "#FAF9F6",
    danger: "#993E3E",
    success: "#3B6B4F",
  },
};

export const Colors = {
  light: {
    text: COLORS.light.textPrimary,
    textSecondary: COLORS.light.textSecondary,
    background: COLORS.light.background,
    backgroundElement: COLORS.light.surfaceElevated,
    backgroundSelected: COLORS.light.accentSoft,
    tint: COLORS.light.accent,
    icon: COLORS.light.textSecondary,
    tabIconDefault: COLORS.light.textMuted,
    tabIconSelected: COLORS.light.accent,
  },
  dark: {
    text: COLORS.dark.textPrimary,
    textSecondary: COLORS.dark.textSecondary,
    background: COLORS.dark.background,
    backgroundElement: COLORS.dark.surfaceElevated,
    backgroundSelected: COLORS.dark.accentSoft,
    tint: COLORS.dark.accent,
    icon: COLORS.dark.textSecondary,
    tabIconDefault: COLORS.dark.textMuted,
    tabIconSelected: COLORS.dark.accent,
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  twoXl: 32,
  half: 2,
  one: 4,
  two: 8,
  three: 12,
  four: 16,
  five: 20,
} as const;

export const MaxContentWidth = 960;

export const Fonts = Platform.select({
  ios: {
    sans: "System",
    serif: "Georgia",
    rounded: "System",
    mono: "Menlo",
  },
  android: {
    sans: "sans-serif",
    serif: "serif",
    rounded: "sans-serif",
    mono: "monospace",
  },
  default: {
    sans: "System",
    serif: "serif",
    rounded: "System",
    mono: "monospace",
  },
});