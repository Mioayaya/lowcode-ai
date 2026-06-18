import { css } from "@emotion/react";
import type { ThemeTokenType } from "../../constants/theme";

export const createGlobalStyle = (theme: ThemeTokenType) => {
  return css`
    :root {
      color-scheme: ${theme.scheme};
      font-family:
        Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont,
        "Segoe UI", sans-serif;
      color: ${theme.colors.textPrimary};
      background: ${theme.colors.appBg};
      font-synthesis: none;
      text-rendering: optimizeLegibility;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }

    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      background: ${theme.colors.appBg};
    }

    h1,
    h2,
    p {
      margin-top: 0;
    }

    h1 {
      margin-bottom: 0;
      color: ${theme.colors.textPrimary};
      font-size: 28px;
      line-height: 1.25;
    }
  `;
};
