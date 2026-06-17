import styled from "@emotion/styled";

export const RegisterPageDiv = styled.div({
  minHeight: "100vh",
  background: "#0d1117",
  color: "#f0f6fc",
});

export const RegisterWrapDiv = styled.div({
  width: "min(100%, 768px)",
  margin: "0 auto",
  padding: "72px 24px 48px",
});

export const RegisterHeroSection = styled.section({
  display: "grid",
  justifyItems: "center",
  gap: 12,
  marginBottom: 24,
  textAlign: "center",

  h1: {
    margin: 0,
    fontSize: 32,
    fontWeight: 600,
    lineHeight: 1.2,
  },

  p: {
    margin: 0,
    color: "#8b949e",
    fontSize: 16,
  },
});

export const RegisterCardSection = styled.section({
  display: "grid",
  justifyItems: "center",
});

export const RegisterPanelSection = styled.div({
  width: "min(100%, 480px)",
  border: "1px solid #30363d",
  borderRadius: 8,
  padding: 24,
  background: "#161b22",
});

export const RegisterFooterDiv = styled.div({
  display: "flex",
  justifyContent: "space-between",
  gap: 12,
  marginTop: 18,

  a: {
    color: "#58a6ff",
    textDecoration: "none",
    fontSize: 14,
  },
});
