import styled from "@emotion/styled";
import { Link } from "react-router-dom";
import { APP_HEADER_HEIGHT } from "../../constants/layout";
import type { ThemeTokenType } from "../../constants/theme";

const sidebarWidth = 240;
const subHeaderHeight = 48;

const fixedPanelBase = (theme: ThemeTokenType) => ({
  background: theme.colors.panelBg,
  borderColor: theme.colors.border,
});

export const FrontOfficeLayoutDiv = styled.div(({ theme }) => ({
  minHeight: "100vh",
  display: "grid",
  gridTemplateColumns: `${sidebarWidth}px minmax(0, 1fr)`,
  gridTemplateRows: `${APP_HEADER_HEIGHT}px minmax(0, 1fr)`,
  color: theme.colors.textPrimary,
  background: theme.colors.appBg,
}));

export const FrontOfficeBrandSection = styled.section(({ theme }) => ({
  ...fixedPanelBase(theme),
  gridColumn: "1",
  gridRow: "1",
  zIndex: 3,
  display: "flex",
  alignItems: "center",
  gap: 12,
  padding: "0 18px",
  borderRight: `1px solid ${theme.colors.border}`,
  borderBottom: `1px solid ${theme.colors.border}`,
  position: "sticky",
  top: 0,
}));

export const FrontOfficeLogoLink = styled(Link)(({ theme }) => ({
  display: "grid",
  width: 40,
  height: 40,
  placeItems: "center",
  borderRadius: 8,
  color: theme.colors.onPrimary,
  background: theme.colors.primary,
  fontWeight: 700,
  textDecoration: "none",
}));

export const FrontOfficeBrandTextDiv = styled.div(({ theme }) => ({
  minWidth: 0,

  strong: {
    display: "block",
    lineHeight: 1.2,
  },

  span: {
    display: "block",
    color: theme.colors.textTertiary,
    fontSize: 12,
    lineHeight: 1.4,
  },
}));

export const FrontOfficeTopHeader = styled.header(({ theme }) => ({
  ...fixedPanelBase(theme),
  gridColumn: "2",
  gridRow: "1",
  zIndex: 2,
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-end",
  padding: "0 20px",
  borderBottom: `1px solid ${theme.colors.border}`,
  position: "sticky",
  top: 0,
}));

export const FrontOfficeToolbarSection = styled.section(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: 10,

  a: {
    minHeight: 36,
    display: "inline-flex",
    alignItems: "center",
    border: `1px solid ${theme.colors.primary}`,
    borderRadius: 6,
    padding: "0 12px",
    color: theme.colors.onPrimary,
    background: theme.colors.primary,
    textDecoration: "none",
  },

  button: {
    minHeight: 36,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: 6,
    padding: "0 12px",
    color: theme.colors.textSecondary,
    background: theme.colors.panelBg,
    font: "inherit",
    cursor: "pointer",
  },
}));

export const FrontOfficeUserButton = styled.button(({ theme }) => ({
  width: 36,
  padding: "0 !important",
  borderRadius: "50% !important",
  color: `${theme.colors.textPrimary} !important`,
}));

export const FrontOfficeNavAside = styled.aside(({ theme }) => ({
  ...fixedPanelBase(theme),
  gridColumn: "1",
  gridRow: "2",
  display: "grid",
  alignContent: "start",
  gap: 12,
  padding: 18,
  borderRight: `1px solid ${theme.colors.border}`,
  position: "sticky",
  top: APP_HEADER_HEIGHT,
  height: `calc(100vh - ${APP_HEADER_HEIGHT}px)`,
  overflow: "auto",
}));

export const FrontOfficeQuadrantLabelSpan = styled.span(({ theme }) => ({
  color: theme.colors.textTertiary,
  fontSize: 12,
  fontWeight: 700,
  textTransform: "uppercase",
}));

export const FrontOfficeNavList = styled.nav(({ theme }) => ({
  display: "grid",
  gap: 6,

  a: {
    borderRadius: 6,
    padding: "10px 12px",
    color: theme.colors.textSecondary,
    textDecoration: "none",
  },

  "a:hover": {
    color: theme.colors.primary,
    background: theme.colors.primarySoft,
  },

  "a.active": {
    color: theme.colors.primary,
    background: theme.colors.primarySoft,
  },
}));

export const FrontOfficeViewportSection = styled.section({
  gridColumn: "2",
  gridRow: "2",
  minWidth: 0,
  minHeight: 0,
  display: "grid",
  gridTemplateRows: `${subHeaderHeight}px minmax(0, 1fr)`,
});

export const FrontOfficeActionBarSection = styled.section(({ theme }) => ({
  ...fixedPanelBase(theme),
  display: "flex",
  alignItems: "center",
  padding: "0 20px",
  borderBottom: `1px solid ${theme.colors.border}`,

  span: {
    color: theme.colors.textTertiary,
    fontSize: 13,
    fontWeight: 700,
    textTransform: "uppercase",
  },
}));

export const FrontOfficeContentMain = styled.main({
  minWidth: 0,
  minHeight: 0,
  overflow: "auto",
  padding: 24,
});
