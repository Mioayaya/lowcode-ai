import { Global, ThemeProvider } from "@emotion/react";
import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { Provider } from "react-redux";
import {
  darkTheme,
  lightTheme,
  type ColorSchemeType,
} from "../constants/theme";
import { store } from "../store";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  authStorageKey,
  loadPersistedAuthState,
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

type AppProvidersPropsType = {
  children: ReactNode;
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
  const [systemScheme, setSystemScheme] = useState<ColorSchemeType>(
    getSystemColorScheme,
  );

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
