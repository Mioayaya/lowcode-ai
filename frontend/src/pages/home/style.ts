import styled from "@emotion/styled";

export const HomeWorkspaceSection = styled.section({
  display: "grid",
  gap: 20,
});

export const HomeHeroSection = styled.section(({ theme }) => ({
  padding: 20,
  border: `1px solid ${theme.colors.border}`,
  borderRadius: 8,
  background: theme.colors.panelBg,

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

export const HomeSummaryGridSection = styled.section({
  display: "grid",
  gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
  gap: 16,

  "@media (max-width: 1100px)": {
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  },

  "@media (max-width: 640px)": {
    gridTemplateColumns: "1fr",
  },
});

export const HomeSummaryCardArticle = styled.article(({ theme }) => ({
  minHeight: 148,
  border: `1px solid ${theme.colors.border}`,
  borderRadius: 8,
  padding: 18,
  background: theme.colors.panelBg,

  h2: {
    margin: "0 0 10px",
    fontSize: 17,
  },

  p: {
    margin: 0,
    color: theme.colors.textTertiary,
    fontSize: 14,
    lineHeight: 1.65,
  },
}));
