import styled from "@emotion/styled";

export const AppAdminPageDiv = styled.div(({ theme }) => ({
  display: "grid",
  gridTemplateRows: "56px minmax(0, 1fr)",
  minHeight: "100vh",
  background: theme.colors.appBg,

  ".app-admin-layout": {
    display: "grid",
    gridTemplateColumns: "220px minmax(0, 1fr)",
    minHeight: 0,
  },
}));

export const AppAdminTopbarHeader = styled.header(({ theme }) => ({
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

export const AppAdminSidebarAside = styled.aside(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: 6,
  minHeight: 0,
  padding: 12,
  borderRight: `1px solid ${theme.colors.border}`,
  background: theme.colors.panelBg,

  button: {
    display: "grid",
    gridTemplateColumns: "18px minmax(0, 1fr)",
    alignItems: "center",
    gap: 8,
    minHeight: 36,
    border: "1px solid transparent",
    borderRadius: 6,
    background: "transparent",
    color: theme.colors.textSecondary,
    cursor: "pointer",
    textAlign: "left",
  },

  "button:hover": {
    background: theme.colors.primarySoft,
  },

  'button[data-active="true"]': {
    borderColor: theme.colors.primary,
    background: theme.colors.primarySoft,
    color: theme.colors.textPrimary,
  },

  svg: {
    color: theme.colors.primary,
  },
}));

export const AppAdminContentMain = styled.main(({ theme }) => ({
  minWidth: 0,
  minHeight: 0,
  overflow: "auto",
  padding: 18,

  "> div": {
    display: "flex",
    flexDirection: "column",
    gap: 18,
    minHeight: 320,
    padding: 18,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: 8,
    background: theme.colors.panelBg,
  },

  ".app-admin-content__header": {
    display: "flex",
    flexDirection: "column",
    gap: 6,
  },

  strong: {
    color: theme.colors.textPrimary,
    fontSize: 18,
  },

  span: {
    color: theme.colors.textTertiary,
  },

  ".arco-form": {
    maxWidth: 420,
  },
}));
