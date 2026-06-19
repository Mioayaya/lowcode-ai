export type PermissionCodeType = string;

export interface IUserType {
  id: number;
  username: string;
  displayName: string;
  email?: string;
  phone?: string;
  roles: string[];
}

export interface IPermissionType {
  code: PermissionCodeType;
  name: string;
  module: string;
  resource: string;
  action: string;
}

export interface IAuthStateType {
  accessToken: string | null;
  tokenType: string | null;
  expiresIn: number | null;
  expiresAt: number | null;
  user: IUserType | null;
  permissions: IPermissionType[];
  initialized: boolean;
  permissionsLoaded: boolean;
}
