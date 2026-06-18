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
  name: string;
  formKey: string;
  dbKey: string;
  description: string;
  status: string;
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
