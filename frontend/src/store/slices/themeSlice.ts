import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootStateType } from "..";
import type { ColorSchemeType, ThemeModeType } from "../../constants/theme";

interface IThemeState {
  mode: ThemeModeType;
}

const initialState: IThemeState = {
  mode: "system",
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
    },
    toggleThemeMode(state) {
      if (state.mode === "system") {
        state.mode = getSystemColorScheme() === "dark" ? "light" : "dark";
        return;
      }

      state.mode = state.mode === "dark" ? "light" : "dark";
    },
  },
});

export const { setThemeMode, toggleThemeMode } = themeSlice.actions;

export const selectThemeMode = (state: RootStateType) => state.theme.mode;

export const selectActiveThemeMode = (state: RootStateType): ColorSchemeType =>
  state.theme.mode === "system" ? getSystemColorScheme() : state.theme.mode;

export default themeSlice.reducer;
