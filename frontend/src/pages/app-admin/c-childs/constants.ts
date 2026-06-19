import type { AdminModuleKeyType, FormConfigTabKeyType, FormGroupViewType } from "./types";

export const ungroupedGroupId = "ungrouped";
export const groupDragType = "application/x-lowcode-form-group";
export const formDragType = "application/x-lowcode-form";
export const keyPattern = /^[A-Za-z][A-Za-z0-9_]*$/;

export const adminModules: Array<{ key: AdminModuleKeyType; label: string }> = [
  { key: "forms", label: "表单" },
  { key: "workflow", label: "流程" },
  { key: "actionFlow", label: "动作流" },
];

export const configTabs: Array<{ key: FormConfigTabKeyType; label: string }> = [
  { key: "info", label: "信息" },
  { key: "fields", label: "字段" },
  { key: "layout", label: "布局" },
  { key: "views", label: "视图" },
];

export const fieldLayoutTabs = [
  { key: "new", label: "新建布局" },
  { key: "edit", label: "编辑布局" },
  { key: "view", label: "查看布局" },
] as const;

export const fieldTypes = [
  { label: "单行文本", value: "text" },
  { label: "多行文本", value: "textarea" },
  { label: "数字", value: "number" },
  { label: "单选按钮", value: "select" },
  { label: "日期", value: "date" },
  { label: "人员", value: "user" },
];

export const ungroupedGroup: FormGroupViewType = {
  id: ungroupedGroupId,
  backendId: null,
  name: "未分组",
};
