import styled from "@emotion/styled";

export const MioAppDiv = styled.main(({ theme }) => ({
  minHeight: "100vh",
  display: "grid",
  gridTemplateColumns: "240px 1fr",
  color: theme.colors.textPrimary,
  background: theme.colors.appBg,

  "@media (max-width: 900px)": {
    gridTemplateColumns: "1fr",
  },
}));

export const SidebarDiv = styled.aside(({ theme }) => ({
  borderRight: `1px solid ${theme.colors.border}`,
  padding: "24px 18px",
  background: theme.colors.panelBg,

  "@media (max-width: 900px)": {
    borderRight: 0,
    borderBottom: `1px solid ${theme.colors.border}`,
  },
}));

export const BrandDiv = styled.div({
  display: "flex",
  alignItems: "center",
  gap: 12,
  marginBottom: 28,
});

export const BrandMarkSpan = styled.span(({ theme }) => ({
  display: "grid",
  width: 40,
  height: 40,
  placeItems: "center",
  borderRadius: 8,
  color: theme.colors.onPrimary,
  background: theme.colors.primary,
  fontWeight: 700,
}));

export const BrandInfoDiv = styled.div(({ theme }) => ({
  strong: {
    display: "block",
  },

  span: {
    display: "block",
    color: theme.colors.textTertiary,
    fontSize: 12,
  },
}));

export const NavList = styled.nav({
  display: "grid",
  gap: 6,

  "@media (max-width: 900px)": {
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  },

  "@media (max-width: 640px)": {
    gridTemplateColumns: "1fr",
  },
});

export const NavLink = styled.a<{ $active?: boolean }>(
  ({ $active, theme }) => ({
    borderRadius: 6,
    padding: "10px 12px",
    color: $active ? theme.colors.primary : theme.colors.textSecondary,
    background: $active ? theme.colors.primarySoft : "transparent",
    textDecoration: "none",

    "&:hover": {
      color: theme.colors.primary,
      background: theme.colors.primarySoft,
    },
  }),
);

export const WorkspaceDiv = styled.section({
  padding: 28,

  "@media (max-width: 640px)": {
    padding: 20,
  },
});

export const TopbarHeader = styled.header({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 20,
  marginBottom: 24,

  "@media (max-width: 640px)": {
    alignItems: "flex-start",
    flexDirection: "column",
  },
});

export const EyebrowP = styled.p(({ theme }) => ({
  margin: "0 0 4px",
  color: theme.colors.primary,
  fontSize: 13,
  fontWeight: 700,
  textTransform: "uppercase",
}));

export const PrimaryButton = styled.button(({ theme }) => ({
  minHeight: 36,
  border: `1px solid ${theme.colors.primary}`,
  borderRadius: 6,
  padding: "0 14px",
  color: theme.colors.onPrimary,
  background: theme.colors.primary,
  font: "inherit",
  cursor: "pointer",
}));

export const SummaryGridSection = styled.section({
  display: "grid",
  gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
  gap: 16,

  "@media (max-width: 900px)": {
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  },

  "@media (max-width: 640px)": {
    gridTemplateColumns: "1fr",
  },
});

export const SummaryCardArticle = styled.article(({ theme }) => ({
  minHeight: 148,
  border: `1px solid ${theme.colors.border}`,
  borderRadius: 8,
  padding: 18,
  background: theme.colors.panelBg,

  h2: {
    margin: "0 0 10px",
    color: theme.colors.textPrimary,
    fontSize: 17,
  },

  p: {
    margin: 0,
    color: theme.colors.textTertiary,
    fontSize: 14,
    lineHeight: 1.65,
  },
}));
