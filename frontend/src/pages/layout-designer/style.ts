import styled from "@emotion/styled";

export const LayoutDesignerPageDiv = styled.div(({ theme }) => ({
  display: "grid",
  gridTemplateRows: "56px minmax(0, 1fr)",
  minHeight: "100vh",
  background: theme.colors.appBg,
  color: theme.colors.textPrimary,

  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    minWidth: 720,
    padding: "0 18px",
    borderBottom: `1px solid ${theme.colors.border}`,
    background: theme.colors.panelBg,
  },

  ".layout-designer__title": {
    display: "flex",
    flexDirection: "column",
    gap: 2,
    minWidth: 0,
  },

  ".layout-designer__title strong": {
    overflow: "hidden",
    fontSize: 16,
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },

  ".layout-designer__title span": {
    color: theme.colors.textTertiary,
    fontSize: 12,
  },

  main: {
    display: "grid",
    gridTemplateColumns: "260px minmax(420px, 1fr) 300px",
    minWidth: 720,
    minHeight: 0,
    overflow: "hidden",
  },

  aside: {
    minHeight: 0,
    padding: 16,
    borderRight: `1px solid ${theme.colors.border}`,
    background: theme.colors.panelBg,
    overflow: "auto",
  },

  "aside:last-of-type": {
    borderRight: 0,
    borderLeft: `1px solid ${theme.colors.border}`,
  },

  ".layout-designer__panel": {
    display: "grid",
    gap: 12,
  },

  ".layout-designer__panel strong": {
    fontSize: 14,
  },

  ".layout-designer__panel span, .layout-designer__panel code": {
    color: theme.colors.textTertiary,
  },

  ".layout-designer__canvas": {
    minHeight: 0,
    padding: 18,
    overflow: "auto",
    background: theme.scheme === "dark" ? "#0f172a" : "#f8fafc",
  },

  ".layout-designer__surface": {
    display: "grid",
    gap: 12,
    maxWidth: 860,
    minHeight: 420,
    padding: 18,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: 8,
    background: theme.colors.panelBg,
  },

  ".layout-designer__empty": {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: 300,
    color: theme.colors.textTertiary,
    textAlign: "center",
  },

  ".layout-designer__empty strong": {
    color: theme.colors.textPrimary,
    fontSize: 16,
  },
}));
