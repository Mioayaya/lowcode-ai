import styled from "@emotion/styled";

export const AdminRolesPageDiv = styled.div({
  display: "grid",
  gap: 16,
});

export const AdminRolesHeaderSection = styled.section(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 16,

  p: {
    margin: "0 0 6px",
    color: theme.colors.textTertiary,
    fontSize: 13,
    textTransform: "uppercase",
  },

  h1: {
    margin: 0,
  },
}));

export const AdminRolesToolbarSection = styled.div({
  display: "flex",
  alignItems: "center",
  gap: 8,
});

export const AdminRolesPanelSection = styled.section(({ theme }) => ({
  border: `1px solid ${theme.colors.border}`,
  borderRadius: 8,
  overflow: "visible",
  background: theme.colors.panelBg,

  ".arco-table": {
    color: theme.colors.textSecondary,
    background: theme.colors.panelBg,
  },

  ".arco-table-container": {
    borderColor: theme.colors.border,
  },

  ".arco-table-th": {
    color: theme.colors.textPrimary,
    background: theme.colors.panelBg,
    borderColor: theme.colors.border,
  },

  ".arco-table-td": {
    color: theme.colors.textSecondary,
    background: theme.colors.panelBg,
    borderColor: theme.colors.border,
  },

  ".arco-table-tr": {
    cursor: "pointer",
  },

  ".arco-table-tr:hover .arco-table-td": {
    background: theme.colors.primarySoft,
  },

  ".arco-table-body, .arco-table-content-scroll": {
    background: theme.colors.panelBg,
  },

  ".arco-table-pagination, .arco-pagination": {
    padding: "0 16px 16px",
  },
}));

export const AdminRolesPermissionSummaryDiv = styled.div({
  maxWidth: 520,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

export const AdminRolesDrawerSection = styled.section(({ theme }) => ({
  display: "grid",
  gap: 18,

  dl: {
    display: "grid",
    gridTemplateColumns: "120px minmax(0, 1fr)",
    gap: "10px 14px",
    margin: 0,
    padding: 16,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: 8,
    background: theme.colors.appBg,
  },

  dt: {
    color: theme.colors.textTertiary,
  },

  dd: {
    margin: 0,
    color: theme.colors.textPrimary,
    wordBreak: "break-word",
  },

  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },

  h2: {
    margin: 0,
    fontSize: 18,
  },

  ".arco-table": {
    color: theme.colors.textSecondary,
    background: theme.colors.panelBg,
  },

  ".arco-table-container": {
    borderColor: theme.colors.border,
  },

  ".arco-table-th": {
    color: theme.colors.textPrimary,
    background: theme.colors.panelBg,
    borderColor: theme.colors.border,
  },

  ".arco-table-td": {
    color: theme.colors.textSecondary,
    background: theme.colors.panelBg,
    borderColor: theme.colors.border,
  },

  ".arco-table-tr:hover .arco-table-td": {
    background: theme.colors.primarySoft,
  },
}));
