import styled from "@emotion/styled";

export const AdminPageDiv = styled.div(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: 18,
  minHeight: "100%",
  background: theme.colors.appBg,

  ".admin-folder-name-field--invalid .arco-input-inner-wrapper": {
    animation: "admin-folder-name-invalid 0.18s ease-in-out 0s 3",
  },

  "@keyframes admin-folder-name-invalid": {
    "0%, 100%": {
      transform: "translateX(0)",
    },
    "25%": {
      transform: "translateX(-3px)",
    },
    "75%": {
      transform: "translateX(3px)",
    },
  },
}));

export const AdminAppListSection = styled.section({
  display: "flex",
  flexDirection: "column",
  gap: 14,
});

export const AdminAppFolderSection = styled.section(({ theme }) => ({
  border: `1px solid ${theme.colors.border}`,
  borderRadius: 8,
  background: theme.colors.panelBg,
  overflow: "hidden",

  ".admin-app-folder__header": {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 48,
    padding: "0 14px",
    borderBottom: `1px solid ${theme.colors.border}`,
  },

  ".admin-app-folder__header > div": {
    display: "flex",
    alignItems: "center",
    gap: 8,
    minWidth: 0,
  },

  ".admin-app-folder__header svg": {
    color: theme.colors.primary,
  },

  ".admin-app-folder__header strong": {
    color: theme.colors.textPrimary,
    fontSize: 14,
  },

  ".admin-app-folder__header span": {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 22,
    height: 20,
    padding: "0 6px",
    borderRadius: 10,
    background: theme.colors.primarySoft,
    color: theme.colors.primary,
    fontSize: 12,
  },
}));

export const AdminAppGridSection = styled.section({
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
  gap: 12,
  padding: 14,
});

export const AdminAppCardArticle = styled.article(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "20px 40px minmax(0, 1fr) 28px",
  alignItems: "center",
  gap: 10,
  minHeight: 72,
  padding: "12px 14px",
  border: `1px solid ${theme.colors.border}`,
  borderRadius: 8,
  background: theme.colors.panelBg,

  ".admin-app-card__drag": {
    display: "inline-flex",
    color: theme.colors.textTertiary,
  },

  ".admin-app-card__icon": {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: 40,
    height: 40,
    borderRadius: 8,
    background: theme.colors.primarySoft,
    color: theme.colors.primary,
    fontSize: 20,
  },

  ".admin-app-card__body": {
    display: "flex",
    flexDirection: "column",
    gap: 4,
    minWidth: 0,
  },

  ".admin-app-card__body strong": {
    overflow: "hidden",
    color: theme.colors.textPrimary,
    fontSize: 14,
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },

  ".admin-app-card__body small": {
    color: theme.colors.textTertiary,
    fontSize: 12,
  },

  ".admin-app-card__actions": {
    display: "inline-flex",
    justifyContent: "center",
    cursor: "default",
  },

  ".admin-app-card__more": {
    color: theme.colors.textTertiary,
  },

  ".admin-app-card__more:hover": {
    color: theme.colors.primary,
  },
}));

export const AdminEmptyStateDiv = styled.div(({ theme }) => ({
  display: "grid",
  placeItems: "center",
  gap: 8,
  minHeight: 220,
  border: `1px dashed ${theme.colors.border}`,
  borderRadius: 8,
  color: theme.colors.textTertiary,

  svg: {
    color: theme.colors.primary,
    fontSize: 28,
  },

  strong: {
    color: theme.colors.textPrimary,
  },
}));
