import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import App from "./App";
import { isFramedElsewhere, protectPage } from "./protect";

// Shown inside another site's frame, the portfolio links out to itself instead of rendering.
if (isFramedElsewhere()) {
  const root = document.getElementById("root")!;
  root.innerHTML = `<p style="font:16px system-ui;padding:24px">View this portfolio at <a href="${window.location.href}" target="_top">${window.location.host}${window.location.pathname}</a>.</p>`;
} else {
  protectPage();
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
