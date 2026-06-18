import { requestJson } from "./http";

export interface IAdminPermissionType {
  id: number;
  code: string;
  name: string;
  status: string;
}

export interface IAdminRoleType {
  id: number;
  code: string;
  name: string;
  description: string;
  status: string;
  systemManaged: boolean;
  permissions?: string[];
}

export interface IAdminUserType {
  id: number;
  username: string;
  displayName: string;
  email?: string;
  phone?: string;
  status: string;
  roles?: string[];
}

export interface ISystemSettingType {
  key: string;
  value: string;
  description: string;
}

export interface ICreateAdminRoleRequestType {
  code: string;
  name: string;
  description?: string;
  status?: string;
}

export interface ICreateAdminUserRequestType {
  username: string;
  displayName: string;
  email: string;
  phone?: string;
  status?: string;
}

export const listAdminPermissionsApi = async (token: string) => {
  return requestJson<IAdminPermissionType[]>("/api/admin/auth/permissions", {
    token,
  });
};

export const listAdminRolesApi = async (token: string) => {
  return requestJson<IAdminRoleType[]>("/api/admin/auth/roles", {
    token,
  });
};

export const createAdminRoleApi = async (
  token: string,
  payload: ICreateAdminRoleRequestType,
) => {
  return requestJson<IAdminRoleType>("/api/admin/auth/roles", {
    method: "POST",
    token,
    body: payload,
  });
};

export const listAdminUsersApi = async (token: string) => {
  return requestJson<IAdminUserType[]>("/api/admin/auth/users", {
    token,
  });
};

export const createAdminUserApi = async (
  token: string,
  payload: ICreateAdminUserRequestType,
) => {
  return requestJson<IAdminUserType>("/api/admin/auth/users", {
    method: "POST",
    token,
    body: payload,
  });
};

export const deleteAdminUserApi = async (token: string, userId: number) => {
  return requestJson<{ deleted: boolean }>(`/api/admin/auth/users/${userId}`, {
    method: "DELETE",
    token,
  });
};

export const resetAdminUserPasswordApi = async (token: string, userId: number) => {
  return requestJson<{ updated: boolean }>(
    `/api/admin/auth/users/${userId}/reset-password`,
    {
      method: "POST",
      token,
    },
  );
};

export const assignAdminUserRolesApi = async (
  token: string,
  userId: number,
  roleIds: number[],
) => {
  return requestJson<{ updated: boolean }>(
    `/api/admin/auth/users/${userId}/roles`,
    {
      method: "PUT",
      token,
      body: {
        roleIds,
      },
    },
  );
};

export const deleteAdminRoleApi = async (token: string, roleId: number) => {
  return requestJson<{ deleted: boolean }>(`/api/admin/auth/roles/${roleId}`, {
    method: "DELETE",
    token,
  });
};

export const listSystemSettingsApi = async (token: string) => {
  return requestJson<ISystemSettingType[]>("/api/admin/settings", {
    token,
  });
};

export const updateSystemSettingApi = async (
  token: string,
  key: string,
  value: string,
) => {
  return requestJson<ISystemSettingType>(
    `/api/admin/settings/${encodeURIComponent(key)}`,
    {
      method: "PUT",
      token,
      body: {
        value,
      },
    },
  );
};

export const assignAdminRolePermissionsApi = async (
  token: string,
  roleId: number,
  permissionIds: number[],
) => {
  return requestJson<{ updated: boolean }>(
    `/api/admin/auth/roles/${roleId}/permissions`,
    {
      method: "PUT",
      token,
      body: {
        permissionIds,
      },
    },
  );
};

export const deleteAdminPermissionApi = async (
  token: string,
  permissionId: number,
) => {
  return requestJson<{ deleted: boolean }>(
    `/api/admin/auth/permissions/${permissionId}`,
    {
      method: "DELETE",
      token,
    },
  );
};
