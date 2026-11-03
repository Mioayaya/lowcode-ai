import { requestJson } from "./http";

export interface IAppItemType {
  id: number;
  folderId?: number;
  name: string;
  icon: string;
  isPublished: boolean;
  sortOrder: number;
}

export interface IAppFolderItemType {
  id: number;
  name: string;
  sortOrder: number;
  apps: IAppItemType[];
}

export interface IAppWorkspaceType {
  folders: IAppFolderItemType[];
  unfiledApps: IAppItemType[];
}

export interface IAppDirectoryItemType {
  id: number;
  appId: number;
  parentId?: number;
  formId?: number;
  name: string;
  sortOrder: number;
  children: IAppDirectoryItemType[];
}

export interface IFormItemType {
  id: number;
  appId: number;
  groupId?: number;
  name: string;
  formKey: string;
  dbKey: string;
  description: string;
  status: string;
}

export interface IFormFieldItemType {
  id: number;
  formFieldId: number;
  formId: number;
  diyTableId: number;
  name: string;
  fieldKey: string;
  dbKey: string;
  type: string;
  isRequired: boolean;
  config?: unknown;
  sortOrder: number;
  layoutProps: IFieldLayoutPropType[];
  createdAt?: string;
  updatedAt?: string;
}

export type FormLayoutType = "default" | "view" | "new" | "edit";

export interface IFormLayoutItemType {
  id: number;
  formId: number;
  name: string;
  layoutType?: FormLayoutType | "";
  schema: unknown;
  isDefault: boolean;
  isView: boolean;
  isCreate: boolean;
  isEdit: boolean;
  isInitialized: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface IFieldLayoutPropType {
  layoutType: "new" | "edit" | "view";
  visible: boolean;
  editable: boolean;
  required: boolean;
  sortOrder: number;
}

export interface IFormGroupItemType {
  id: number;
  appId: number;
  name: string;
  sortOrder: number;
}

export interface IDIYTableItemType {
  id: number;
  formId: number;
  tableKey: string;
  tableType: "main" | "detail";
  parentTableId?: number;
  name: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ICreateAppRequestType {
  name: string;
  icon?: string;
  isPublished?: boolean;
  folderId?: number | null;
}

export interface ICreateDirectoryRequestType {
  name: string;
  parentId?: number | null;
  formId?: number | null;
}

export interface ICreateFormRequestType {
  name: string;
  formKey: string;
  description?: string;
  groupId?: number | null;
}

export interface IUpdateFormInfoRequestType {
  name: string;
  description?: string;
}

export interface ICreateFormFieldRequestType {
  name: string;
  diyTableId?: number;
  fieldKey: string;
  type: string;
  isRequired?: boolean;
  config?: unknown;
}

export interface ICreateDetailTableRequestType {
  name: string;
  tableKey: string;
}

export interface IUpdateFormFieldRequestType {
  name: string;
  type: string;
  sortOrder: number;
  layoutProps?: IFieldLayoutPropType[];
}

export const getAppWorkspaceApi = async (token: string) => {
  return requestJson<IAppWorkspaceType>("/api/apps/workspace", {
    token,
  });
};

export const getAppsApi = async (token: string) => {
  return requestJson<IAppItemType[]>("/api/apps", {
    token,
  });
};

export const createAppApi = async (
  token: string,
  payload: ICreateAppRequestType,
) => {
  return requestJson<IAppItemType>("/api/apps", {
    method: "POST",
    token,
    body: payload,
  });
};

export const updateAppApi = async (
  token: string,
  appId: number,
  payload: { name: string },
) => {
  return requestJson<IAppItemType>(`/api/apps/${appId}/info`, {
    method: "PUT",
    token,
    body: payload,
  });
};

export const createAppFolderApi = async (token: string, name: string) => {
  return requestJson<IAppFolderItemType>("/api/app-folders", {
    method: "POST",
    token,
    body: {
      name,
    },
  });
};

export const reorderAppsApi = async (
  token: string,
  items: Array<{ id: number; folderId?: number | null }>,
) => {
  return requestJson<{ updated: boolean }>("/api/apps/reorder", {
    method: "PUT",
    token,
    body: {
      items,
    },
  });
};

export const reorderAppFoldersApi = async (
  token: string,
  folderIds: number[],
) => {
  return requestJson<{ updated: boolean }>("/api/app-folders/reorder", {
    method: "PUT",
    token,
    body: {
      folderIds,
    },
  });
};

export const getAppDirectoriesApi = async (token: string, appId: number) => {
  return requestJson<IAppDirectoryItemType[]>(`/api/apps/${appId}/directories`, {
    token,
  });
};

export const createAppDirectoryApi = async (
  token: string,
  appId: number,
  payload: ICreateDirectoryRequestType,
) => {
  return requestJson<IAppDirectoryItemType>(`/api/apps/${appId}/directories`, {
    method: "POST",
    token,
    body: payload,
  });
};

export const moveAppDirectoryApi = async (
  token: string,
  directoryId: number,
  parentId: number | null,
) => {
  return requestJson<IAppDirectoryItemType>(`/api/directories/${directoryId}/move`, {
    method: "PUT",
    token,
    body: {
      parentId,
    },
  });
};

export const getAppFormsApi = async (token: string, appId: number) => {
  return requestJson<IFormItemType[]>(`/api/apps/${appId}/forms`, {
    token,
  });
};

export const getFormGroupsApi = async (token: string, appId: number) => {
  return requestJson<IFormGroupItemType[]>(`/api/apps/${appId}/form-groups`, {
    token,
  });
};

export const createFormGroupApi = async (
  token: string,
  appId: number,
  name: string,
) => {
  return requestJson<IFormGroupItemType>(`/api/apps/${appId}/form-groups`, {
    method: "POST",
    token,
    body: { name },
  });
};

export const updateFormGroupApi = async (
  token: string,
  groupId: number,
  name: string,
) => {
  return requestJson<IFormGroupItemType>(`/api/form-groups/${groupId}`, {
    method: "PUT",
    token,
    body: { name },
  });
};

export const reorderFormGroupsApi = async (
  token: string,
  appId: number,
  groupIds: number[],
) => {
  return requestJson<{ updated: boolean }>(
    `/api/apps/${appId}/form-groups/reorder`,
    {
      method: "PUT",
      token,
      body: { groupIds },
    },
  );
};

export const createFormApi = async (
  token: string,
  appId: number,
  payload: ICreateFormRequestType,
) => {
  return requestJson<IFormItemType>(`/api/apps/${appId}/forms`, {
    method: "POST",
    token,
    body: payload,
  });
};

export const updateFormInfoApi = async (
  token: string,
  formId: number,
  payload: IUpdateFormInfoRequestType,
) => {
  return requestJson<IFormItemType>(`/api/forms/${formId}/info`, {
    method: "PUT",
    token,
    body: payload,
  });
};

export const moveFormApi = async (
  token: string,
  formId: number,
  groupId: number | null,
) => {
  return requestJson<IFormItemType>(`/api/forms/${formId}/move`, {
    method: "PUT",
    token,
    body: { groupId },
  });
};

export const getFormFieldsApi = async (token: string, formId: number) => {
  return requestJson<IFormFieldItemType[]>(`/api/forms/${formId}/fields`, {
    token,
  });
};

export const getFormLayoutsApi = async (token: string, formId: number) => {
  return requestJson<IFormLayoutItemType[]>(`/api/forms/${formId}/layouts`, {
    token,
  });
};

export const createFormLayoutApi = async (
  token: string,
  formId: number,
  payload: { name?: string } = {},
) => {
  return requestJson<IFormLayoutItemType>(`/api/forms/${formId}/layouts`, {
    method: "POST",
    token,
    body: payload,
  });
};

export const initializeFormLayoutApi = async (
  token: string,
  layoutId: number,
) => {
  return requestJson<IFormLayoutItemType>(`/api/layouts/${layoutId}/initialize`, {
    method: "PUT",
    token,
  });
};

export const setFormLayoutRoleApi = async (
  token: string,
  layoutId: number,
  layoutType: FormLayoutType,
) => {
  return requestJson<IFormLayoutItemType>(
    `/api/layouts/${layoutId}/roles/${layoutType}`,
    {
      method: "PUT",
      token,
    },
  );
};

export const updateFormLayoutSchemaApi = async (
  token: string,
  layoutId: number,
  schema: unknown,
) => {
  return requestJson<IFormLayoutItemType>(`/api/layouts/${layoutId}`, {
    method: "PUT",
    token,
    body: { schema },
  });
};

export const getDIYTablesApi = async (token: string, formId: number) => {
  return requestJson<IDIYTableItemType[]>(`/api/forms/${formId}/diy-tables`, {
    token,
  });
};

export const createDetailTableApi = async (
  token: string,
  formId: number,
  payload: ICreateDetailTableRequestType,
) => {
  return requestJson<IDIYTableItemType>(`/api/forms/${formId}/detail-tables`, {
    method: "POST",
    token,
    body: payload,
  });
};

export const getDIYTableFieldsApi = async (
  token: string,
  diyTableId: number,
) => {
  return requestJson<IFormFieldItemType[]>(
    `/api/diy-tables/${diyTableId}/fields`,
    {
      token,
    },
  );
};

export const createFormFieldApi = async (
  token: string,
  formId: number,
  payload: ICreateFormFieldRequestType,
) => {
  return requestJson<IFormFieldItemType>(`/api/forms/${formId}/fields`, {
    method: "POST",
    token,
    body: payload,
  });
};

export const createDIYTableFieldApi = async (
  token: string,
  diyTableId: number,
  payload: ICreateFormFieldRequestType,
) => {
  return requestJson<IFormFieldItemType>(
    `/api/diy-tables/${diyTableId}/fields`,
    {
      method: "POST",
      token,
      body: payload,
    },
  );
};

export const reorderDIYTableFieldsApi = async (
  token: string,
  diyTableId: number,
  fieldIds: number[],
) => {
  return requestJson<IFormFieldItemType[]>(
    `/api/diy-tables/${diyTableId}/fields/reorder`,
    {
      method: "PUT",
      token,
      body: { fieldIds },
    },
  );
};

export const updateFormFieldApi = async (
  token: string,
  fieldId: number,
  payload: IUpdateFormFieldRequestType,
) => {
  return requestJson<IFormFieldItemType>(`/api/fields/${fieldId}`, {
    method: "PUT",
    token,
    body: payload,
  });
};
