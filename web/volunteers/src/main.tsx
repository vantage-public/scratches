import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { VantageProvider } from "@vantage-ui/client/react";
import { db } from "./db";
import { App } from "./App";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <VantageProvider db={db} fallback={<p className="loading">Herding cats…</p>}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </VantageProvider>
  </StrictMode>,
);
