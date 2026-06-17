import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import {
  loginApi,
  permissionsApi,
  profileApi,
  type ILoginRequestType,
} from "../../api/auth";
import type { ApiError } from "../../api/http";
import type { IAuthStateType } from "../../types/auth";
import type { RootStateType } from "..";

const storageKey = "lowcode.auth";

function persistAuthState(state: IAuthStateType) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(
    storageKey,
    JSON.stringify({
      accessToken: state.accessToken,
      tokenType: state.tokenType,
      expiresIn: state.expiresIn,
      user: state.user,
      permissions: state.permissions,
      initialized: state.initialized,
    }),
  );
}

function loadAuthState(): Pick<
  IAuthStateType,
  "accessToken" | "tokenType" | "expiresIn" | "user" | "permissions" | "initialized"
> {
  if (typeof window === "undefined") {
    return {
      accessToken: null,
      tokenType: null,
      expiresIn: null,
      user: null,
      permissions: [],
      initialized: true,
    };
  }

  const raw = window.localStorage.getItem(storageKey);

  if (!raw) {
    return {
      accessToken: null,
      tokenType: null,
      expiresIn: null,
      user: null,
      permissions: [],
      initialized: true,
    };
  }

  try {
    return JSON.parse(raw) as ReturnType<typeof loadAuthState>;
  } catch {
    window.localStorage.removeItem(storageKey);
    return {
      accessToken: null,
      tokenType: null,
      expiresIn: null,
      user: null,
      permissions: [],
      initialized: true,
    };
  }
}

const initialState: IAuthStateType = loadAuthState();

type LoginRejectedValueType = {
  code: string;
  message: string;
};

function toLoginRejectedValue(error: unknown): LoginRejectedValueType {
  if (typeof error === "object" && error !== null) {
    const apiError = error as Partial<ApiError> & {
      code?: unknown;
      message?: unknown;
    };

    return {
      code: typeof apiError.code === "string" ? apiError.code : "REQUEST_FAILED",
      message:
        typeof apiError.message === "string"
          ? apiError.message
          : "Login failed",
    };
  }

  return {
    code: "REQUEST_FAILED",
    message: "Login failed",
  };
}

export const loginThunk = createAsyncThunk<
  Awaited<ReturnType<typeof loginApi>>,
  ILoginRequestType,
  { rejectValue: LoginRejectedValueType }
>("auth/login", async (payload, thunkApi) => {
  try {
    return await loginApi(payload);
  } catch (error) {
    return thunkApi.rejectWithValue(toLoginRejectedValue(error));
  }
});

export const syncAuthThunk = createAsyncThunk(
  "auth/sync",
  async (_, thunkApi) => {
    const state = thunkApi.getState() as RootStateType;
    const token = state.auth.accessToken;

    if (!token) {
      throw new Error("Missing access token");
    }

    const [user, permissions] = await Promise.all([
      profileApi(token),
      permissionsApi(token),
    ]);

    return { user, permissions };
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuthFromStorage(state, action: PayloadAction<IAuthStateType>) {
      state.accessToken = action.payload.accessToken;
      state.tokenType = action.payload.tokenType;
      state.expiresIn = action.payload.expiresIn;
      state.user = action.payload.user;
      state.permissions = action.payload.permissions;
      state.initialized = true;
    },
    logout(state) {
      state.accessToken = null;
      state.tokenType = null;
      state.expiresIn = null;
      state.user = null;
      state.permissions = [];
      state.initialized = true;
      window.localStorage.removeItem(storageKey);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(loginThunk.fulfilled, (state, action) => {
      state.accessToken = action.payload.accessToken;
      state.tokenType = action.payload.tokenType;
      state.expiresIn = action.payload.expiresIn;
      state.user = action.payload.user;
      state.permissions = [];
      state.initialized = true;
      persistAuthState(state);
    });

    builder.addCase(syncAuthThunk.fulfilled, (state, action) => {
      state.user = action.payload.user;
      state.permissions = action.payload.permissions;
      state.initialized = true;
      persistAuthState(state);
    });
  },
});

export const { logout, setAuthFromStorage } = authSlice.actions;

export const selectAuthState = (state: RootStateType) => state.auth;

export const selectIsAuthenticated = (state: RootStateType) =>
  Boolean(state.auth.accessToken && state.auth.user);

export const selectHasAdminAccess = (state: RootStateType) =>
  state.auth.permissions.some(
    (item) => item.code.startsWith("admin:") || item.code.startsWith("system:"),
  ) ||
  Boolean(
    state.auth.user?.roles.some((role) => {
      const normalized = role.toLowerCase();
      return normalized.includes("admin") || normalized.includes("super");
    }),
  );

export const selectIsAuthReady = (state: RootStateType) => state.auth.initialized;

export default authSlice.reducer;
