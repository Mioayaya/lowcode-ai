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

  ".layout-designer__panel label": {
    display: "grid",
    gap: 6,
  },

  ".layout-designer__panel strong": {
    fontSize: 14,
  },

  ".layout-designer__panel span, .layout-designer__panel code": {
    color: theme.colors.textTertiary,
  },

  ".layout-designer__panel pre": {
    maxHeight: 280,
    margin: 0,
    padding: 10,
    overflow: "auto",
    border: `1px solid ${theme.colors.border}`,
    borderRadius: 6,
    background: theme.scheme === "dark" ? "#111827" : "#f8fafc",
    color: theme.colors.textSecondary,
    fontSize: 12,
    lineHeight: 1.6,
  },

  ".layout-designer__field-list": {
    display: "grid",
    gap: 8,
  },

  ".layout-designer__field-list button": {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) 16px",
    alignItems: "center",
    gap: 6,
    minHeight: 42,
    padding: "6px 8px",
    border: `1px solid ${theme.colors.border}`,
    borderRadius: 6,
    background: theme.scheme === "dark" ? "#151f2d" : "#f8fafc",
    color: theme.colors.textSecondary,
    cursor: "pointer",
    textAlign: "left",
  },

  ".layout-designer__field-list button:hover": {
    borderColor: theme.colors.primary,
    color: theme.colors.primary,
  },

  ".layout-designer__field-list button:disabled": {
    cursor: "not-allowed",
    opacity: 0.52,
  },

  ".layout-designer__field-list button span, .layout-designer__field-list button small": {
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },

  ".layout-designer__field-list button small": {
    gridColumn: "1 / 2",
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
    alignContent: "start",
    gap: 12,
    maxWidth: 860,
    minHeight: 420,
    padding: 18,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: 8,
    background: theme.colors.panelBg,
  },

  ".layout-designer__widget": {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) auto",
    alignItems: "center",
    gap: 12,
    minHeight: 54,
    padding: "10px 12px",
    border: `1px solid ${theme.colors.border}`,
    borderRadius: 8,
    background: theme.scheme === "dark" ? "#151f2d" : "#ffffff",
    cursor: "pointer",
  },

  ".layout-designer__widget:hover": {
    borderColor: theme.colors.primary,
  },

  '.layout-designer__widget[data-active="true"]': {
    borderColor: theme.colors.primary,
    background: theme.colors.primarySoft,
  },

  ".layout-designer__widget > div": {
    display: "grid",
    gap: 4,
    minWidth: 0,
  },

  ".layout-designer__widget strong, .layout-designer__widget span": {
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },

  ".layout-designer__widget span": {
    color: theme.colors.textTertiary,
    fontSize: 12,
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
