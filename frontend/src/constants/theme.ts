export type ColorSchemeType = "light" | "dark";

export type ThemeModeType = ColorSchemeType | "system";

type ThemeColorTokenType = {
  appBg: string;
  panelBg: string;
  surfaceMuted: string;
  border: string;
  divider: string;
  primary: string;
  primarySoft: string;
  onPrimary: string;
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  danger: string;
  link: string;
};

export type ThemeTokenType = {
  scheme: ColorSchemeType;
  colors: ThemeColorTokenType;
  radius: typeof radius;
  fontSize: typeof fontSize;
  space: typeof space;
};

const radius = {
  sm: 4,
  md: 6,
  lg: 8,
} as const;

const fontSize = {
  xs: 12,
  sm: 13,
  md: 14,
  lg: 16,
  xl: 18,
  title: 24,
} as const;

const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const lightTheme = {
  scheme: "light",
  colors: {
    appBg: "#f5f7fb",
    panelBg: "#ffffff",
    surfaceMuted: "#f8fafc",
    border: "#d9e0ec",
    divider: "#eef2f7",
    primary: "#1457d9",
    primarySoft: "#eaf1ff",
    onPrimary: "#ffffff",
    textPrimary: "#172033",
    textSecondary: "#344054",
    textTertiary: "#667085",
    danger: "#c03535",
    link: "#1457d9",
  },
  radius,
  fontSize,
  space,
} satisfies ThemeTokenType;

export const darkTheme = {
  scheme: "dark",
  colors: {
    appBg: "#111827",
    panelBg: "#182230",
    surfaceMuted: "#151f2d",
    border: "#2d3a4f",
    divider: "#1f2937",
    primary: "#6ea8ff",
    primarySoft: "#183457",
    onPrimary: "#07111f",
    textPrimary: "#f4f7fb",
    textSecondary: "#d6deea",
    textTertiary: "#9aa8bc",
    danger: "#ff8a8a",
    link: "#6ea8ff",
  },
  radius,
  fontSize,
  space,
} satisfies ThemeTokenType;
