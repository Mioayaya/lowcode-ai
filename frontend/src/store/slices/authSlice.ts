import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import {
  loginApi,
  permissionsApi,
  profileApi,
  type ILoginRequestType,
} from "../../shared/api/auth";
import type { ApiError } from "../../shared/api/http";
import type { IAuthStateType } from "../../types/auth";
import type { RootStateType } from "..";

export const authStorageKey = "lowcode.auth";
export const authBroadcastChannelName = "lowcode.auth.session";
const adminPermissionCodes = new Set(["admin:console:view", "system:admin:all"]);

export type PersistedAuthStateType = Pick<
  IAuthStateType,
  | "accessToken"
  | "tokenType"
  | "expiresIn"
  | "expiresAt"
  | "user"
  | "permissions"
  | "initialized"
  | "permissionsLoaded"
>;

const getStorage = () => {
  if (typeof window === "undefined") {
    return null;
  }

  return window.sessionStorage;
};

const getLegacyStorage = () => {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage;
};

const createEmptyAuthState = (): PersistedAuthStateType => ({
  accessToken: null,
  tokenType: null,
  expiresIn: null,
  expiresAt: null,
  user: null,
  permissions: [],
  initialized: true,
  permissionsLoaded: true,
});

const createPendingAuthState = (): PersistedAuthStateType => ({
  ...createEmptyAuthState(),
  initialized: false,
});

export const isAuthStateExpired = (
  state: Pick<IAuthStateType, "accessToken" | "expiresAt">,
) => Boolean(state.accessToken && (!state.expiresAt || Date.now() >= state.expiresAt));

const clearPersistedAuthState = () => {
  getStorage()?.removeItem(authStorageKey);
  getLegacyStorage()?.removeItem(authStorageKey);
};

export const loadPersistedAuthState = (): PersistedAuthStateType => {
  const storage = getStorage();
  if (!storage) {
    return createEmptyAuthState();
  }

  const raw = storage.getItem(authStorageKey);
  getLegacyStorage()?.removeItem(authStorageKey);

  if (!raw) {
    return createPendingAuthState();
  }

  try {
    const parsed = JSON.parse(raw) as Partial<IAuthStateType>;
    const nextState = {
      accessToken: parsed.accessToken ?? null,
      tokenType: parsed.tokenType ?? null,
      expiresIn: parsed.expiresIn ?? null,
      expiresAt: parsed.expiresAt ?? null,
      user: parsed.user ?? null,
      permissions: parsed.permissions ?? [],
      initialized: true,
      permissionsLoaded:
        typeof parsed.permissionsLoaded === "boolean"
          ? parsed.permissionsLoaded
          : !parsed.accessToken,
    };

    if (isAuthStateExpired(nextState)) {
      clearPersistedAuthState();
      return createPendingAuthState();
    }

    return nextState;
  } catch {
    clearPersistedAuthState();
    return createPendingAuthState();
  }
};

const persistAuthState = (state: IAuthStateType) => {
  const storage = getStorage();
  if (!storage) {
    return;
  }

  storage.setItem(
    authStorageKey,
    JSON.stringify({
      accessToken: state.accessToken,
      tokenType: state.tokenType,
      expiresIn: state.expiresIn,
      expiresAt: state.expiresAt,
      user: state.user,
      permissions: state.permissions,
      initialized: state.initialized,
      permissionsLoaded: state.permissionsLoaded,
    } satisfies PersistedAuthStateType),
  );
};

const initialState: IAuthStateType = loadPersistedAuthState();

type LoginRejectedValueType = {
  code: string;
  message: string;
};

const toLoginRejectedValue = (error: unknown): LoginRejectedValueType => {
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
};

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

    if (!token || isAuthStateExpired(state.auth)) {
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
      if (isAuthStateExpired(action.payload)) {
        state.accessToken = null;
        state.tokenType = null;
        state.expiresIn = null;
        state.expiresAt = null;
        state.user = null;
        state.permissions = [];
        state.initialized = true;
        state.permissionsLoaded = true;
        clearPersistedAuthState();
        return;
      }

      state.accessToken = action.payload.accessToken;
      state.tokenType = action.payload.tokenType;
      state.expiresIn = action.payload.expiresIn;
      state.expiresAt = action.payload.expiresAt;
      state.user = action.payload.user;
      state.permissions = action.payload.permissions;
      state.initialized = true;
      state.permissionsLoaded = action.payload.permissionsLoaded;
      if (state.accessToken) {
        persistAuthState(state);
      } else {
        clearPersistedAuthState();
      }
    },
    completeAuthInitialization(state) {
      if (!state.accessToken || isAuthStateExpired(state)) {
        state.accessToken = null;
        state.tokenType = null;
        state.expiresIn = null;
        state.expiresAt = null;
        state.user = null;
        state.permissions = [];
        state.permissionsLoaded = true;
        clearPersistedAuthState();
      }
      state.initialized = true;
    },
    logout(state) {
      state.accessToken = null;
      state.tokenType = null;
      state.expiresIn = null;
      state.expiresAt = null;
      state.user = null;
      state.permissions = [];
      state.initialized = true;
      state.permissionsLoaded = true;
      clearPersistedAuthState();
    },
  },
  extraReducers: (builder) => {
    builder.addCase(loginThunk.fulfilled, (state, action) => {
      state.accessToken = action.payload.accessToken;
      state.tokenType = action.payload.tokenType;
      state.expiresIn = action.payload.expiresIn;
      state.expiresAt = Date.now() + action.payload.expiresIn * 1000;
      state.user = action.payload.user;
      state.permissions = [];
      state.initialized = true;
      state.permissionsLoaded = false;
      persistAuthState(state);
    });

    builder.addCase(syncAuthThunk.fulfilled, (state, action) => {
      state.user = action.payload.user;
      state.permissions = action.payload.permissions;
      state.initialized = true;
      state.permissionsLoaded = true;
      persistAuthState(state);
    });

    builder.addCase(syncAuthThunk.rejected, (state) => {
      state.accessToken = null;
      state.tokenType = null;
      state.expiresIn = null;
      state.expiresAt = null;
      state.user = null;
      state.permissions = [];
      state.initialized = true;
      state.permissionsLoaded = true;
      clearPersistedAuthState();
    });
  },
});

export const { completeAuthInitialization, logout, setAuthFromStorage } =
  authSlice.actions;

export const selectAuthState = (state: RootStateType) => state.auth;

export const selectIsAuthenticated = (state: RootStateType) =>
  Boolean(
    state.auth.accessToken &&
      state.auth.user &&
      !isAuthStateExpired(state.auth),
  );

export const selectHasAdminAccess = (state: RootStateType) =>
  state.auth.permissions.some((item) => adminPermissionCodes.has(item.code));

export const selectArePermissionsLoaded = (state: RootStateType) =>
  state.auth.permissionsLoaded;

export const selectIsAuthReady = (state: RootStateType) =>
  state.auth.initialized &&
  (!state.auth.accessToken ||
    isAuthStateExpired(state.auth) ||
    state.auth.permissionsLoaded);

export default authSlice.reducer;
