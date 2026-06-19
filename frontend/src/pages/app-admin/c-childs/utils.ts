import type { IFormGroupItemType } from "../../../shared/api/appForm";
import { fieldTypes } from "./constants";
import type { FormGroupViewType } from "./types";

export const moveItem = <T,>(items: T[], fromIndex: number, toIndex: number) => {
  if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) {
    return items;
  }

  const nextItems = [...items];
  const [item] = nextItems.splice(fromIndex, 1);
  nextItems.splice(toIndex, 0, item);
  return nextItems;
};

export const normalizeDIYKey = (value: string) => {
  const key = value.trim();
  if (!key) {
    return "";
  }
  return key.startsWith("diy_") ? key : `diy_${key}`;
};

export const formatTime = (value?: string) => {
  if (!value) {
    return "-";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString();
};

export const getFieldTypeLabel = (value: string) =>
  fieldTypes.find((item) => item.value === value)?.label ?? value;

export const toGroupView = (group: IFormGroupItemType): FormGroupViewType => ({
  id: String(group.id),
  backendId: group.id,
  name: group.name,
});

export const stopActionEvent = (event: { stopPropagation: () => void }) => {
  event.stopPropagation();
};
