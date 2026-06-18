import styled from "@emotion/styled";

export const AdminSettingsPageDiv = styled.div({
  display: "grid",
  gap: 16,
});

export const AdminSettingsPanelSection = styled.section(({ theme }) => ({
  maxWidth: 640,
  padding: 20,
  border: `1px solid ${theme.colors.border}`,
  borderRadius: 8,
  background: theme.colors.panelBg,
}));
