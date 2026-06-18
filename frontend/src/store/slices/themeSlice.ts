import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootStateType } from "..";
import type { ColorSchemeType, ThemeModeType } from "../../constants/theme";

interface IThemeState {
  mode: ThemeModeType;
}

export const themeStorageKey = "lowcode.theme.mode";

const isThemeMode = (value: unknown): value is ThemeModeType => {
  return value === "light" || value === "dark" || value === "system";
};

export const loadPersistedThemeMode = (): ThemeModeType => {
  if (typeof window === "undefined") {
    return "system";
  }

  const value = window.localStorage.getItem(themeStorageKey);
  return isThemeMode(value) ? value : "system";
};

const persistThemeMode = (mode: ThemeModeType) => {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(themeStorageKey, mode);
};

const initialState: IThemeState = {
  mode: loadPersistedThemeMode(),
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

const themeSlice = createSlice({
  name: "theme",
  initialState,
  reducers: {
    setThemeMode(state, action: PayloadAction<ThemeModeType>) {
      state.mode = action.payload;
      persistThemeMode(state.mode);
    },
    toggleThemeMode(state) {
      if (state.mode === "system") {
        state.mode = getSystemColorScheme() === "dark" ? "light" : "dark";
        persistThemeMode(state.mode);
        return;
      }

      state.mode = state.mode === "dark" ? "light" : "dark";
      persistThemeMode(state.mode);
    },
  },
});

export const { setThemeMode, toggleThemeMode } = themeSlice.actions;

export const selectThemeMode = (state: RootStateType) => state.theme.mode;

export const selectActiveThemeMode = (state: RootStateType): ColorSchemeType =>
  state.theme.mode === "system" ? getSystemColorScheme() : state.theme.mode;

export default themeSlice.reducer;
