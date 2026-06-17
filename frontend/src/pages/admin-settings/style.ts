import styled from "@emotion/styled";

export const AdminSettingsPageDiv = styled.div({
  display: "grid",
  gap: 16,
});

export const AdminSettingsHeaderSection = styled.section(({ theme }) => ({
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

export const AdminSettingsPanelSection = styled.section(({ theme }) => ({
  maxWidth: 640,
  padding: 20,
  border: `1px solid ${theme.colors.border}`,
  borderRadius: 8,
  background: theme.colors.panelBg,
}));
