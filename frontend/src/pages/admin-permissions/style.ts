import styled from "@emotion/styled";

export const AdminPermissionsPageDiv = styled.div({
  display: "grid",
  gap: 16,
});

export const AdminPermissionsHeaderSection = styled.section(({ theme }) => ({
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

export const AdminPermissionsPanelSection = styled.section(({ theme }) => ({
  border: `1px solid ${theme.colors.border}`,
  borderRadius: 8,
  overflow: "hidden",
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

  ".arco-table-tr:hover .arco-table-td": {
    background: theme.colors.primarySoft,
  },

  ".arco-table-body, .arco-table-content-scroll": {
    background: theme.colors.panelBg,
  },
}));

export const AdminPermissionsTitleSpan = styled.span({
  position: "relative",
  display: "flex",
  alignItems: "center",
  width: "100%",
  minHeight: 24,
});

export const AdminPermissionsResizeHandleSpan = styled.span({
  position: "absolute",
  top: -8,
  right: -12,
  bottom: -8,
  width: 16,
  cursor: "col-resize",
  userSelect: "none",
});
