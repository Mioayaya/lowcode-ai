import type { FormInstance, TableColumnProps } from "@arco-design/web-react";
import type {
  IDIYTableItemType,
  IFormFieldItemType,
  IFormItemType,
  IFormLayoutItemType,
  FormLayoutType,
} from "../../../shared/api/appForm";

export type AdminModuleKeyType = "forms" | "workflow" | "actionFlow";
export type FormConfigTabKeyType = "info" | "fields" | "layout" | "views";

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
  type: string;
  sortOrder: number;
};

export type FormConfigPanelProps = {
  activeConfigTab: FormConfigTabKeyType;
  activeDIYTableId: number | null;
  activeForm: IFormItemType | null;
  appId: number;
  detailTables: IDIYTableItemType[];
  fieldColumns: TableColumnProps<IFormFieldItemType>[];
  fields: IFormFieldItemType[];
  formSaving: boolean;
  infoForm: FormInstance<
    FormInfoValuesType,
    FormInfoValuesType[keyof FormInfoValuesType],
    keyof FormInfoValuesType
  >;
  layoutActionKey: string | null;
  layoutCreating: boolean;
  layouts: IFormLayoutItemType[];
  layoutsLoading: boolean;
  mainDIYTable: IDIYTableItemType | null;
  setActiveConfigTab: (tab: FormConfigTabKeyType) => void;
  setActiveDIYTableId: (tableId: number) => void;
  submitInfoForm: () => void;
  openBatchModal: () => void;
  openCreateFieldModal: () => void;
  openDetailModal: () => void;
  onCreateLayout: () => void;
  onInitializeLayout: (layout: IFormLayoutItemType) => void;
  onOpenLayoutDesigner: (layout: IFormLayoutItemType) => void;
  onReorderFields: (draggedFieldId: number, targetFieldId: number) => void;
  onSaveFormInfo: (values: FormInfoValuesType) => void;
  onSetLayoutRole: (layout: IFormLayoutItemType, layoutType: FormLayoutType) => void;
};
