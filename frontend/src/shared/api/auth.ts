import { requestJson } from "./http";
import type { IAuthStateType, IPermissionType, IUserType } from "../../types/auth";

export interface ILoginRequestType {
  account: string;
  password: string;
}

export interface IResetPasswordRequestType {
  account: string;
  password: string;
}

export interface IRegisterRequestType {
  username: string;
  displayName: string;
  email: string;
  password: string;
}

interface IAuthResponseType {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: IUserType;
}

export const loginApi = async (payload: ILoginRequestType) => {
  return requestJson<IAuthResponseType>("/api/auth/login", {
    method: "POST",
    body: payload,
  });
};

export const registerApi = async (payload: IRegisterRequestType) => {
  return requestJson<{ created: boolean }>("/api/auth/register", {
    method: "POST",
    body: payload,
  });
};

export const profileApi = async (token: string) => {
  return requestJson<IUserType>("/api/auth/profile", {
    token,
  });
};

export const permissionsApi = async (token: string) => {
  return requestJson<IPermissionType[]>("/api/auth/permissions", {
    token,
  });
};

export const resetPasswordApi = async (payload: IResetPasswordRequestType) => {
  return requestJson<{ updated: boolean }>("/api/auth/reset-password", {
    method: "POST",
    body: payload,
  });
};

export const toAuthState = (payload: IAuthResponseType): IAuthStateType => {
  return {
    accessToken: payload.accessToken,
    tokenType: payload.tokenType,
    expiresIn: payload.expiresIn,
    expiresAt: Date.now() + payload.expiresIn * 1000,
    user: payload.user,
    permissions: [],
    initialized: true,
    permissionsLoaded: false,
  };
};
