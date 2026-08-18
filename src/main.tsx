import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";

import App from "./web/App";
import "./web/styles/index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/*
      GitHub Pages serves project sites from a subpath (/noah-web/), so the
      router has to be told where the app is mounted. BASE_URL is "/" for local
      dev and any root deployment, and whatever `vite build --base` was given
      otherwise — so this works in both without a config switch.
    */}
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
