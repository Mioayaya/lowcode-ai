import styled from "@emotion/styled";

export const MioSortableTreeDiv = styled.div({
  display: "contents",
});

export const MioSortableDropZoneDiv = styled.div(({ theme }) => ({
  minHeight: 72,
  transition: "border-color 0.16s ease, background 0.16s ease",

  '&[data-empty="true"]': {
    display: "grid",
    placeItems: "center",
    border: `1px dashed ${theme.colors.border}`,
    borderRadius: 8,
    color: theme.colors.textTertiary,
  },

  '&[data-over="true"]': {
    background: theme.colors.primarySoft,
  },
}));

export const MioSortableItemDiv = styled.div({
  cursor: "grab",
  transition: "opacity 0.16s ease, transform 0.16s ease",

  '&[data-dragging="true"]': {
    opacity: 0.5,
    transform: "scale(0.99)",
  },

  '&[data-over="true"]': {
    transform: "translateY(2px)",
  },

  "&:active": {
    cursor: "grabbing",
  },
});
