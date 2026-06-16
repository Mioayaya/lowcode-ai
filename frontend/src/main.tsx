import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MioApp } from "./app/App";
import { AppProviders } from "./app/AppProviders";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppProviders>
      <MioApp />
    </AppProviders>
  </StrictMode>,
);
