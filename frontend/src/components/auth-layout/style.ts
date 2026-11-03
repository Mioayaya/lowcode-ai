import styled from "@emotion/styled";

export const MioAuthLayoutDiv = styled.div(({ theme }) => ({
  display: "grid",
  placeItems: "center",
  minHeight: "100vh",
  padding: `${theme.space.xxl}px ${theme.space.xl}px`,
  background: theme.colors.appBg,
  color: theme.colors.textPrimary,

  ".auth-layout__panel": {
    width: "min(100%, var(--auth-panel-width))",
    padding: theme.space.xl,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: theme.radius.lg,
    background: theme.colors.panelBg,
  },

  ".auth-layout__brand": {
    display: "flex",
    alignItems: "center",
    gap: theme.space.sm,
    marginBottom: theme.space.xl,
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.sm,
    fontWeight: 600,
  },

  ".auth-layout__mark": {
    display: "grid",
    placeItems: "center",
    width: 28,
    height: 28,
    borderRadius: theme.radius.md,
    background: theme.colors.primary,
    color: theme.colors.onPrimary,
    fontSize: theme.fontSize.xs,
    fontWeight: 700,
  },

  ".auth-layout__title": {
    margin: `0 0 ${theme.space.xs}px`,
    fontSize: theme.fontSize.title,
    fontWeight: 600,
    lineHeight: 1.3,
  },

  ".auth-layout__description": {
    margin: `0 0 ${theme.space.xl}px`,
    color: theme.colors.textTertiary,
    fontSize: theme.fontSize.md,
  },

  ".auth-layout__footer": {
    display: "flex",
    justifyContent: "space-between",
    gap: theme.space.md,
    marginTop: theme.space.lg,
    fontSize: theme.fontSize.md,
  },

  ".auth-layout__footer a": {
    color: theme.colors.link,
    textDecoration: "none",
  },

  ".auth-layout__footer a:hover": {
    textDecoration: "underline",
  },
}));
