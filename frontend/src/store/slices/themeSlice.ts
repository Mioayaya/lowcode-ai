import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootStateType } from "..";
import type { ThemeModeType } from "../../constants/theme";

interface IThemeState {
  mode: ThemeModeType;
}

const initialState: IThemeState = {
  mode: "system",
};

const themeSlice = createSlice({
  name: "theme",
  initialState,
  reducers: {
    setThemeMode(state, action: PayloadAction<ThemeModeType>) {
      state.mode = action.payload;
    },
  },
});

export const { setThemeMode } = themeSlice.actions;

export const selectThemeMode = (state: RootStateType) => state.theme.mode;

export default themeSlice.reducer;
