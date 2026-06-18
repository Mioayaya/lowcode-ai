export type ColorSchemeType = "light" | "dark";

export type ThemeModeType = ColorSchemeType | "system";

type ThemeColorTokenType = {
  appBg: string;
  panelBg: string;
  border: string;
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
};

export const lightTheme = {
  scheme: "light",
  colors: {
    appBg: "#f5f7fb",
    panelBg: "#ffffff",
    border: "#d9e0ec",
    primary: "#1457d9",
    primarySoft: "#eaf1ff",
    onPrimary: "#ffffff",
    textPrimary: "#172033",
    textSecondary: "#344054",
    textTertiary: "#667085",
    danger: "#c03535",
    link: "#58a6ff",
  },
} satisfies ThemeTokenType;

export const darkTheme = {
  scheme: "dark",
  colors: {
    appBg: "#111827",
    panelBg: "#182230",
    border: "#2d3a4f",
    primary: "#6ea8ff",
    primarySoft: "#183457",
    onPrimary: "#07111f",
    textPrimary: "#f4f7fb",
    textSecondary: "#d6deea",
    textTertiary: "#9aa8bc",
    danger: "#ff8a8a",
    link: "#6ea8ff",
  },
} satisfies ThemeTokenType;
