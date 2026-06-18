import styled from "@emotion/styled";

export const AppRuntimePageDiv = styled.div(({ theme }) => ({
  display: "grid",
  gridTemplateRows: "56px minmax(0, 1fr)",
  minHeight: "100vh",
  background: theme.colors.appBg,

  ".app-runtime-layout": {
    display: "grid",
    gridTemplateColumns: "280px minmax(0, 1fr)",
    minHeight: 0,
  },
}));

export const AppRuntimeTopbarHeader = styled.header(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "0 18px",
  borderBottom: `1px solid ${theme.colors.border}`,
  background: theme.colors.panelBg,

  "> div": {
    display: "flex",
    alignItems: "center",
    gap: 10,
    minWidth: 0,
  },

  "> div > span": {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: 32,
    height: 32,
    borderRadius: 8,
    background: theme.colors.primarySoft,
    color: theme.colors.primary,
  },

  strong: {
    overflow: "hidden",
    color: theme.colors.textPrimary,
    fontSize: 16,
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
}));

export const AppRuntimeDirectoryListAside = styled.aside(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  minHeight: 0,
  borderRight: `1px solid ${theme.colors.border}`,
  background: theme.colors.panelBg,

  ".app-runtime-sidebar__header": {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 52,
    padding: "0 12px 0 16px",
    borderBottom: `1px solid ${theme.colors.border}`,
  },

  ".app-runtime-sidebar__header strong": {
    color: theme.colors.textPrimary,
    fontSize: 14,
  },
}));

export const AppRuntimeSidebarDropDiv = styled.div(({ theme }) => ({
  flex: 1,
  minHeight: 0,
  overflow: "auto",
  padding: 10,

  "> span": {
    display: "grid",
    placeItems: "center",
    minHeight: 120,
    border: `1px dashed ${theme.colors.border}`,
    borderRadius: 8,
    color: theme.colors.textTertiary,
    fontSize: 13,
  },
}));

export const AppRuntimeDirectoryItemDiv = styled.div({
  "--level": 0,
});

export const AppRuntimeDirectoryButton = styled.button(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "16px 18px minmax(0, 1fr) 24px 24px",
  alignItems: "center",
  gap: 7,
  width: "100%",
  minHeight: 36,
  marginBottom: 4,
  padding: "0 6px",
  paddingLeft: "calc(6px + var(--level) * 18px)",
  border: "1px solid transparent",
  borderRadius: 6,
  background: "transparent",
  color: theme.colors.textSecondary,
  cursor: "pointer",
  textAlign: "left",

  "&:hover": {
    background: theme.colors.primarySoft,
  },

  '&[data-active="true"]': {
    borderColor: theme.colors.primary,
    background: theme.colors.primarySoft,
    color: theme.colors.textPrimary,
  },

  ".app-runtime-directory__drag": {
    color: theme.colors.textTertiary,
  },

  "> svg": {
    color: theme.colors.primary,
  },

  "> span": {
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },

  "> button": {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: 24,
    height: 24,
    border: 0,
    borderRadius: 6,
    background: "transparent",
    color: theme.colors.textTertiary,
    cursor: "pointer",
  },

  "> button:hover": {
    background: theme.colors.panelBg,
    color: theme.colors.primary,
  },
}));

export const AppRuntimeContentMain = styled.main(({ theme }) => ({
  minWidth: 0,
  minHeight: 0,
  overflow: "auto",
  padding: 18,

  ".app-runtime-content__title": {
    display: "flex",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },

  ".app-runtime-content__title > span": {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: 40,
    height: 40,
    borderRadius: 8,
    background: theme.colors.primarySoft,
    color: theme.colors.primary,
  },

  ".app-runtime-content__title div": {
    display: "flex",
    flexDirection: "column",
    gap: 4,
  },

  ".app-runtime-content__title strong": {
    color: theme.colors.textPrimary,
    fontSize: 18,
  },

  ".app-runtime-content__title small": {
    color: theme.colors.textTertiary,
    fontSize: 13,
  },

  section: {
    minHeight: 320,
    padding: 18,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: 8,
    background: theme.colors.panelBg,
  },

  h2: {
    margin: "0 0 8px",
    color: theme.colors.textPrimary,
    fontSize: 16,
  },

  p: {
    margin: 0,
    color: theme.colors.textTertiary,
  },

  ".app-runtime-content__empty": {
    display: "grid",
    placeItems: "center",
    gap: 8,
    minHeight: 360,
    color: theme.colors.textTertiary,
  },

  ".app-runtime-content__empty svg": {
    color: theme.colors.primary,
    fontSize: 28,
  },

  ".app-runtime-content__empty strong": {
    color: theme.colors.textPrimary,
  },
}));
