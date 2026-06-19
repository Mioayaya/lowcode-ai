import { Global, ThemeProvider } from "@emotion/react";
import type { ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Provider } from "react-redux";
import {
  darkTheme,
  lightTheme,
  type ColorSchemeType,
} from "../constants/theme";
import { store } from "../store";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  authBroadcastChannelName,
  authStorageKey,
  completeAuthInitialization,
  isAuthStateExpired,
  loadPersistedAuthState,
  logout,
  selectAuthState,
  setAuthFromStorage,
  syncAuthThunk,
} from "../store/slices/authSlice";
import {
  loadPersistedThemeMode,
  selectThemeMode,
  setThemeMode,
  themeStorageKey,
} from "../store/slices/themeSlice";
import { createGlobalStyle } from "../shared/styles/globalStyle";
import type { IAuthStateType } from "../types/auth";

type AppProvidersPropsType = {
  children: ReactNode;
};

type AuthBroadcastMessageType =
  | {
      type: "auth:request";
      sourceId: string;
    }
  | {
      type: "auth:state";
      sourceId: string;
      payload: IAuthStateType;
    }
  | {
      type: "auth:logout";
      sourceId: string;
    };

const createAuthBroadcastSourceId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random()}`;
};

const getSystemColorScheme = (): ColorSchemeType => {
  if (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  ) {
    return "dark";
  }

  return "light";
};

const ThemeRuntimeProvider = ({ children }: AppProvidersPropsType) => {
  const dispatch = useAppDispatch();
  const auth = useAppSelector(selectAuthState);
  const mode = useAppSelector(selectThemeMode);
  const authBroadcastSourceId = useRef(createAuthBroadcastSourceId());
  const authRef = useRef(auth);
  const [systemScheme, setSystemScheme] = useState<ColorSchemeType>(
    getSystemColorScheme,
  );

  useEffect(() => {
    authRef.current = auth;
  }, [auth]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => setSystemScheme(getSystemColorScheme());

    mediaQuery.addEventListener("change", handleChange);

    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  useEffect(() => {
    if (auth.accessToken && !auth.permissionsLoaded) {
      void dispatch(syncAuthThunk());
    }
  }, [auth.accessToken, auth.permissionsLoaded, dispatch]);

  useEffect(() => {
    if (!auth.accessToken || !auth.expiresAt) {
      return undefined;
    }

    const timeout = window.setTimeout(
      () => dispatch(logout()),
      Math.max(auth.expiresAt - Date.now(), 0),
    );

    return () => window.clearTimeout(timeout);
  }, [auth.accessToken, auth.expiresAt, dispatch]);

  useEffect(() => {
    if (!("BroadcastChannel" in window)) {
      dispatch(completeAuthInitialization());
      return undefined;
    }

    const channel = new BroadcastChannel(authBroadcastChannelName);
    let authStateReceived = false;
    const handleMessage = (event: MessageEvent<AuthBroadcastMessageType>) => {
      if (event.data.sourceId === authBroadcastSourceId.current) {
        return;
      }

      if (event.data.type === "auth:request") {
        const currentState = authRef.current;
        if (currentState.accessToken && !isAuthStateExpired(currentState)) {
          channel.postMessage({
            type: "auth:state",
            sourceId: authBroadcastSourceId.current,
            payload: currentState,
          } satisfies AuthBroadcastMessageType);
        }
        return;
      }

      if (event.data.type === "auth:state") {
        if (!isAuthStateExpired(event.data.payload)) {
          authStateReceived = true;
          dispatch(setAuthFromStorage(event.data.payload));
        }
        return;
      }

      if (event.data.type === "auth:logout") {
        dispatch(logout());
      }
    };

    channel.addEventListener("message", handleMessage);
    channel.postMessage({
      type: "auth:request",
      sourceId: authBroadcastSourceId.current,
    } satisfies AuthBroadcastMessageType);

    const timeout = window.setTimeout(() => {
      if (!authStateReceived) {
        dispatch(completeAuthInitialization());
      }
    }, 250);

    return () => {
      window.clearTimeout(timeout);
      channel.removeEventListener("message", handleMessage);
      channel.close();
    };
  }, [dispatch]);

  useEffect(() => {
    if (!("BroadcastChannel" in window)) {
      return undefined;
    }

    const channel = new BroadcastChannel(authBroadcastChannelName);
    if (auth.accessToken && !isAuthStateExpired(auth)) {
      channel.postMessage({
        type: "auth:state",
        sourceId: authBroadcastSourceId.current,
        payload: auth,
      } satisfies AuthBroadcastMessageType);
    }

    channel.close();
    return undefined;
  }, [auth, auth.accessToken, auth.initialized]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== authStorageKey) {
        return;
      }

      dispatch(setAuthFromStorage(loadPersistedAuthState()));
    };

    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("storage", handleStorage);
    };
  }, [dispatch]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== themeStorageKey) {
        return;
      }

      dispatch(setThemeMode(loadPersistedThemeMode()));
    };

    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("storage", handleStorage);
    };
  }, [dispatch]);

  const activeScheme = mode === "system" ? systemScheme : mode;
  const theme = useMemo(
    () => (activeScheme === "dark" ? darkTheme : lightTheme),
    [activeScheme],
  );

  useEffect(() => {
    document.body.setAttribute(
      "arco-theme",
      activeScheme === "dark" ? "dark" : "light",
    );
  }, [activeScheme]);

  return (
    <ThemeProvider theme={theme}>
      <Global styles={createGlobalStyle(theme)} />
      {children}
    </ThemeProvider>
  );
};

export const AppProviders = ({ children }: AppProvidersPropsType) => {
  return (
    <Provider store={store}>
      <ThemeRuntimeProvider>{children}</ThemeRuntimeProvider>
    </Provider>
  );
};
