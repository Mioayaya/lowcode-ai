import { requestJson } from "./http";
import type { IAuthStateType, IPermissionType, IUserType } from "../types/auth";

export interface ILoginRequestType {
  account: string;
  password: string;
}

export interface IResetPasswordRequestType {
  account: string;
  password: string;
}

interface IAuthResponseType {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: IUserType;
}

export async function loginApi(payload: ILoginRequestType) {
  return requestJson<IAuthResponseType>("/api/auth/login", {
    method: "POST",
    body: payload,
  });
}

export async function profileApi(token: string) {
  return requestJson<IUserType>("/api/auth/profile", {
    token,
  });
}

export async function permissionsApi(token: string) {
  return requestJson<IPermissionType[]>("/api/auth/permissions", {
    token,
  });
}

export async function resetPasswordApi(payload: IResetPasswordRequestType) {
  return requestJson<{ updated: boolean }>("/api/auth/reset-password", {
    method: "POST",
    body: payload,
  });
}

export function toAuthState(payload: IAuthResponseType): IAuthStateType {
  return {
    accessToken: payload.accessToken,
    tokenType: payload.tokenType,
    expiresIn: payload.expiresIn,
    user: payload.user,
    permissions: [],
    initialized: true,
    permissionsLoaded: false,
  };
}
