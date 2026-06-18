import styled from "@emotion/styled";

export const MioAdminPageHeaderDiv = styled.section(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 16,

  ".admin-page-header__eyebrow": {
    margin: "0 0 6px",
    color: theme.colors.textTertiary,
    fontSize: 13,
    textTransform: "uppercase",
  },

  ".admin-page-header__title": {
    margin: 0,
  },

  ".admin-page-header__actions": {
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
}));
