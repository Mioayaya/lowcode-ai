import "@emotion/react";
import type { ThemeTokenType } from "../../constants/theme";

declare module "@emotion/react" {
  export interface Theme extends ThemeTokenType {}
}
