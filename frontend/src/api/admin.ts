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

export async function listAdminPermissionsApi(token: string) {
  return requestJson<IAdminPermissionType[]>("/api/admin/auth/permissions", {
    token,
  });
}

export async function listAdminRolesApi(token: string) {
  return requestJson<IAdminRoleType[]>("/api/admin/auth/roles", {
    token,
  });
}

export async function createAdminRoleApi(
  token: string,
  payload: ICreateAdminRoleRequestType,
) {
  return requestJson<IAdminRoleType>("/api/admin/auth/roles", {
    method: "POST",
    token,
    body: payload,
  });
}

export async function listAdminUsersApi(token: string) {
  return requestJson<IAdminUserType[]>("/api/admin/auth/users", {
    token,
  });
}

export async function createAdminUserApi(
  token: string,
  payload: ICreateAdminUserRequestType,
) {
  return requestJson<IAdminUserType>("/api/admin/auth/users", {
    method: "POST",
    token,
    body: payload,
  });
}

export async function deleteAdminUserApi(token: string, userId: number) {
  return requestJson<{ deleted: boolean }>(`/api/admin/auth/users/${userId}`, {
    method: "DELETE",
    token,
  });
}

export async function resetAdminUserPasswordApi(token: string, userId: number) {
  return requestJson<{ updated: boolean }>(
    `/api/admin/auth/users/${userId}/reset-password`,
    {
      method: "POST",
      token,
    },
  );
}

export async function assignAdminUserRolesApi(
  token: string,
  userId: number,
  roleIds: number[],
) {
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
}

export async function listSystemSettingsApi(token: string) {
  return requestJson<ISystemSettingType[]>("/api/admin/settings", {
    token,
  });
}

export async function updateSystemSettingApi(
  token: string,
  key: string,
  value: string,
) {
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
}

export async function assignAdminRolePermissionsApi(
  token: string,
  roleId: number,
  permissionIds: number[],
) {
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
}
