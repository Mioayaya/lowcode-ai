import styled from "@emotion/styled";

export const AppAdminPageDiv = styled.div(({ theme }) => ({
  display: "grid",
  gridTemplateRows: "56px minmax(0, 1fr)",
  minHeight: "100vh",
  background: theme.colors.appBg,
  color: theme.colors.textPrimary,
}));

export const AppAdminTopbarHeader = styled.header(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "minmax(180px, 1fr) auto minmax(120px, 1fr)",
  alignItems: "center",
  gap: 16,
  minWidth: 760,
  padding: "0 16px",
  borderBottom: `1px solid ${theme.colors.border}`,
  background: theme.colors.panelBg,

  ".app-admin-topbar__brand": {
    display: "flex",
    alignItems: "center",
    gap: 10,
    minWidth: 0,
  },

  ".app-admin-topbar__brand > span": {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: 32,
    height: 32,
    borderRadius: 6,
    background: theme.colors.primarySoft,
    color: theme.colors.primary,
    flex: "0 0 auto",
  },

  ".app-admin-topbar__brand strong": {
    overflow: "hidden",
    fontSize: 16,
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },

  nav: {
    display: "inline-flex",
    alignItems: "center",
    height: 34,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: 6,
    background: theme.scheme === "dark" ? "#111827" : "#f8fafc",
    overflow: "hidden",
  },

  "nav button": {
    minWidth: 72,
    height: "100%",
    padding: "0 18px",
    border: 0,
    borderRight: `1px solid ${theme.colors.border}`,
    background: "transparent",
    color: theme.colors.textSecondary,
    cursor: "pointer",
  },

  "nav button:last-of-type": {
    borderRight: 0,
  },

  "nav button:hover": {
    color: theme.colors.primary,
  },

  'nav button[data-active="true"]': {
    background: theme.colors.primarySoft,
    color: theme.colors.primary,
    fontWeight: 600,
  },

  "> .arco-btn": {
    justifySelf: "end",
  },
}));

export const AppAdminWorkspaceSection = styled.section(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "160px 160px minmax(420px, 1fr)",
  minWidth: 760,
  minHeight: 0,
  overflow: "hidden",
  borderTop: `1px solid ${theme.scheme === "dark" ? "#1f2937" : "#eef2f7"}`,
}));

export const AppAdminPanelHeaderDiv = styled.div(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 8,
  minHeight: 44,
  padding: "0 12px",
  borderBottom: `1px solid ${theme.colors.border}`,

  strong: {
    overflow: "hidden",
    fontSize: 14,
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },

  ".arco-btn": {
    width: 26,
    height: 26,
    padding: 0,
  },
}));

export const AppAdminGroupListAside = styled.aside(({ theme }) => ({
  minHeight: 0,
  borderRight: `1px solid ${theme.colors.border}`,
  background: theme.colors.panelBg,
  overflow: "hidden",

  ".app-admin-group-list": {
    display: "flex",
    flexDirection: "column",
    gap: 6,
    padding: 10,
  },

  ".app-admin-group-list button": {
    display: "grid",
    gridTemplateColumns: "16px minmax(0, 1fr) 20px",
    alignItems: "center",
    gap: 6,
    minHeight: 34,
    padding: "0 6px",
    border: "1px solid transparent",
    borderRadius: 6,
    background: "transparent",
    color: theme.colors.textSecondary,
    cursor: "pointer",
    textAlign: "left",
  },

  ".app-admin-group-list button:hover": {
    background: theme.colors.primarySoft,
  },

  '.app-admin-group-list button[data-active="true"]': {
    borderColor: theme.colors.primary,
    background: theme.colors.primarySoft,
    color: theme.colors.textPrimary,
  },

  ".app-admin-group-list button > span": {
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },

  ".app-admin-group-list__edit": {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    color: theme.colors.textTertiary,
  },

  ".app-admin-group-list__edit:hover": {
    color: theme.colors.primary,
  },

  svg: {
    flex: "0 0 auto",
  },
}));

export const AppAdminFormListAside = styled.aside(({ theme }) => ({
  minHeight: 0,
  borderRight: `1px solid ${theme.colors.border}`,
  background: theme.scheme === "dark" ? "#151f2d" : "#fbfcff",
  overflow: "hidden",

  ".app-admin-form-list": {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    padding: 10,
  },

  ".app-admin-form-list button": {
    display: "grid",
    gridTemplateColumns: "18px minmax(0, 1fr) 24px",
    alignItems: "center",
    gap: 8,
    minHeight: 40,
    padding: "6px 8px",
    border: `1px solid ${theme.colors.border}`,
    borderRadius: 6,
    background: theme.colors.panelBg,
    color: theme.colors.textSecondary,
    cursor: "pointer",
    textAlign: "left",
  },

  ".app-admin-form-list button:hover": {
    borderColor: theme.colors.primary,
  },

  '.app-admin-form-list button[data-active="true"]': {
    borderColor: theme.colors.primary,
    background: theme.colors.primarySoft,
    color: theme.colors.textPrimary,
  },

  '.app-admin-form-list button[data-empty="true"]': {
    justifyContent: "center",
    borderStyle: "dashed",
    background: "transparent",
  },

  ".app-admin-form-list button span": {
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },

  ".app-admin-form-list button small": {
    gridColumn: "2 / 3",
    overflow: "hidden",
    color: theme.colors.textTertiary,
    fontSize: 12,
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },

  ".app-admin-form-list__actions": {
    gridColumn: "3 / 4",
    gridRow: "1 / 3",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: 24,
    height: 24,
    color: theme.colors.textTertiary,
  },

  ".app-admin-form-list__actions:hover": {
    color: theme.colors.primary,
  },
}));

export const AppAdminConfigMain = styled.main(({ theme }) => ({
  display: "grid",
  gridTemplateRows: "44px minmax(0, 1fr)",
  minWidth: 0,
  minHeight: 0,
  overflow: "hidden",
  background: theme.colors.panelBg,

  '&[data-mode="single"]': {
    gridTemplateRows: "minmax(0, 1fr)",
    minWidth: 760,
  },

  ".arco-tabs": {
    minHeight: 0,
  },

  ".arco-tabs-header": {
    marginBottom: 0,
    padding: "0 16px",
    borderBottom: `1px solid ${theme.colors.border}`,
  },

  ".arco-tabs-content": {
    display: "none",
  },

  "> section": {
    minHeight: 0,
    overflow: "auto",
    padding: 18,
  },

  ".app-admin-config__title": {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 18,
  },

  ".app-admin-config__title > div": {
    display: "flex",
    flexDirection: "column",
    gap: 4,
    minWidth: 0,
  },

  ".app-admin-config__title strong": {
    fontSize: 18,
  },

  ".app-admin-config__title span": {
    color: theme.colors.textTertiary,
  },

  ".app-admin-config__actions": {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    flex: "0 0 auto",
  },

  ".app-admin-info-form": {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(220px, 360px))",
    gap: "0 18px",
    maxWidth: 780,
  },

  ".app-admin-info-form .arco-form-item:nth-of-type(2)": {
    gridColumn: "1 / 3",
  },

  ".app-admin-config__grid": {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(140px, 1fr))",
    gap: 12,
    maxWidth: 760,
  },

  ".app-admin-config__grid > div": {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    minHeight: 84,
    padding: 14,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: 6,
    background: theme.scheme === "dark" ? "#151f2d" : "#f8fafc",
  },

  ".app-admin-config__grid span": {
    color: theme.colors.textTertiary,
    fontSize: 12,
  },

  ".app-admin-config__grid strong": {
    overflowWrap: "anywhere",
    fontSize: 15,
  },

  ".app-admin-fields": {
    display: "grid",
    gap: 12,
  },

  ".app-admin-fields__nav, .app-admin-fields__tabs": {
    display: "flex",
    alignItems: "center",
    height: 34,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: 6,
    background: theme.scheme === "dark" ? "#111827" : "#f8fafc",
  },

  ".app-admin-fields__tabs": {
    maxWidth: "100%",
    overflowX: "auto",
    overflowY: "hidden",
  },

  ".app-admin-fields__nav button, .app-admin-fields__tabs button": {
    flex: "0 0 auto",
    minWidth: 72,
    height: "100%",
    padding: "0 16px",
    border: 0,
    borderRight: `1px solid ${theme.colors.border}`,
    background: "transparent",
    color: theme.colors.textSecondary,
    cursor: "pointer",
  },

  ".app-admin-fields__nav button:last-of-type": {
    borderRight: 0,
  },

  ".app-admin-fields__tabs button:last-of-type": {
    borderRight: 0,
  },

  '.app-admin-fields__nav button[data-active="true"], .app-admin-fields__tabs button[data-active="true"]': {
    background: theme.colors.primarySoft,
    color: theme.colors.primary,
    fontWeight: 600,
  },

  ".app-admin-field-table": {
    border: `1px solid ${theme.colors.border}`,
    borderRadius: 8,
    overflow: "hidden",
    background: theme.colors.panelBg,
  },

  ".app-admin-field-table .arco-table": {
    color: theme.colors.textSecondary,
    background: theme.colors.panelBg,
  },

  ".app-admin-field-table .arco-table-container": {
    borderColor: theme.colors.border,
  },

  ".app-admin-field-table .arco-table-th": {
    color: theme.colors.textPrimary,
    background: theme.colors.panelBg,
    borderColor: theme.colors.border,
  },

  ".app-admin-field-table .arco-table-td": {
    color: theme.colors.textSecondary,
    background: theme.colors.panelBg,
    borderColor: theme.colors.border,
  },

  ".app-admin-field-table .arco-table-tr:hover .arco-table-td": {
    background: theme.colors.primarySoft,
  },

  ".app-admin-field-table .arco-table-tr[draggable='true']": {
    cursor: "grab",
  },

  ".app-admin-field-drag-handle": {
    color: theme.colors.textTertiary,
    fontSize: 18,
  },

  ".app-admin-field-table .arco-table-body, .app-admin-field-table .arco-table-content-scroll": {
    background: theme.colors.panelBg,
  },

  ".app-admin-field-props": {
    display: "grid",
    gridTemplateColumns: "minmax(120px, 180px) repeat(3, minmax(88px, 1fr))",
    alignItems: "center",
    gap: 12,
    paddingTop: 12,
  },

  ".app-admin-field-props .arco-form-item": {
    marginBottom: 0,
  },

  ".app-admin-detail-panel": {
    display: "grid",
    gap: 12,
    maxWidth: 760,
  },

  ".app-admin-layouts": {
    display: "grid",
    gap: 12,
    maxWidth: 1120,
  },

  ".app-admin-layouts__toolbar": {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 32,
    color: theme.colors.textTertiary,
  },

  ".app-admin-detail-panel__toolbar": {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },

  ".app-admin-detail-list": {
    display: "grid",
    gap: 10,
  },

  ".app-admin-detail-list article, .app-admin-detail-empty": {
    display: "grid",
    gap: 6,
    padding: 12,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: 8,
    background: theme.scheme === "dark" ? "#151f2d" : "#f8fafc",
  },

  ".app-admin-detail-list small, .app-admin-detail-list span, .app-admin-detail-empty": {
    color: theme.colors.textTertiary,
  },

  ".app-admin-config__empty": {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    minHeight: 280,
    color: theme.colors.textTertiary,
    textAlign: "center",
  },

  ".app-admin-config__empty svg": {
    color: theme.colors.primary,
    fontSize: 28,
  },

  ".app-admin-config__empty strong": {
    color: theme.colors.textPrimary,
    fontSize: 16,
  },

  ".app-admin-config__empty span": {
    maxWidth: 360,
  },
}));
