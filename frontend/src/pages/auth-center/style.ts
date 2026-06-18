import styled from "@emotion/styled";

export const AuthCenterPageDiv = styled.div(({ theme }) => ({
  minHeight: "100vh",
  display: "grid",
  placeItems: "center",
  padding: 20,
  background: theme.colors.appBg,
}));

export const AuthCenterPanelSection = styled.section(({ theme }) => ({
  width: "min(420px, 100%)",
  border: `1px solid ${theme.colors.border}`,
  borderRadius: 8,
  padding: 28,
  background: theme.colors.panelBg,

  p: {
    margin: "0 0 6px",
    color: theme.colors.textTertiary,
    fontSize: 13,
  },

  div: {
    display: "flex",
    gap: 12,
  },

  a: {
    color: theme.colors.link,
  },
}));
