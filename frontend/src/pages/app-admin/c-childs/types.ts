import type { FormInstance, TableColumnProps } from "@arco-design/web-react";
import type {
  IDIYTableItemType,
  IFieldLayoutPropType,
  IFormFieldItemType,
  IFormItemType,
} from "../../../shared/api/appForm";

export type AdminModuleKeyType = "forms" | "workflow" | "actionFlow";
export type FormConfigTabKeyType = "info" | "fields" | "layout" | "views";
export type FieldLayoutType = IFieldLayoutPropType["layoutType"];

export type FormGroupViewType = {
  id: string;
  backendId: number | null;
  name: string;
};

export type CreateFormValuesType = {
  name: string;
  key: string;
  description?: string;
};

export type FormInfoValuesType = {
  name: string;
  description?: string;
};

export type CreateFieldValuesType = {
  name: string;
  key: string;
  type: string;
  isRequired?: boolean;
};

export type GroupFormValuesType = {
  name: string;
};

export type DetailTableValuesType = {
  name: string;
  key: string;
};

export type BatchFieldRowType = {
  rowKey: string;
  id?: number;
  name: string;
  key: string;
  type: string;
  isRequired: boolean;
};

export type FieldPropertyValuesType = {
  name: string;
  layoutProps: Record<FieldLayoutType, Omit<IFieldLayoutPropType, "layoutType">>;
};

export type FormConfigPanelProps = {
  activeConfigTab: FormConfigTabKeyType;
  activeDIYTableId: number | null;
  activeForm: IFormItemType | null;
  detailTables: IDIYTableItemType[];
  fieldColumns: TableColumnProps<IFormFieldItemType>[];
  fields: IFormFieldItemType[];
  formSaving: boolean;
  infoForm: FormInstance<
    FormInfoValuesType,
    FormInfoValuesType[keyof FormInfoValuesType],
    keyof FormInfoValuesType
  >;
  mainDIYTable: IDIYTableItemType | null;
  setActiveConfigTab: (tab: FormConfigTabKeyType) => void;
  setActiveDIYTableId: (tableId: number) => void;
  submitInfoForm: () => void;
  openBatchModal: () => void;
  openCreateFieldModal: () => void;
  openDetailModal: () => void;
  onSaveFormInfo: (values: FormInfoValuesType) => void;
};
