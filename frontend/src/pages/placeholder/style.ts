import styled from "@emotion/styled";

export const PlaceholderPageDiv = styled.div(({ theme }) => ({
  minHeight: "100%",
  background: theme.colors.appBg,
}));

export const PlaceholderPanelSection = styled.section(({ theme }) => ({
  border: `1px solid ${theme.colors.border}`,
  borderRadius: 8,
  padding: 24,
  background: theme.colors.panelBg,

  p: {
    margin: "0 0 6px",
    color: theme.colors.textTertiary,
    fontSize: 13,
    textTransform: "uppercase",
  },

  a: {
    color: theme.colors.primary,
  },
}));
