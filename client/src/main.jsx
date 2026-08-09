import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "sonner";
import App from "./App";
import "./index.css";
import { useThemeStore } from "./context/themeStore";
import ErrorBoundary from "./components/ErrorBoundary";

// Suppress errors coming from browser extensions (chrome-extension://)
// These external scripts can inject failures that crash the React tree.
if (typeof window !== "undefined") {
  window.addEventListener("error", (e) => {
    try {
      const src = e?.filename || "";
      if (src.startsWith("chrome-extension://") || src.includes("contentscript.js")) {
        e.preventDefault();
        // eslint-disable-next-line no-console
        console.warn("Suppressed extension error:", e.message, src);
      }
    } catch (err) {
      // ignore
    }
  });

  window.addEventListener("unhandledrejection", (e) => {
    try {
      const reason = e?.reason;
      const text = typeof reason === "string" ? reason : reason?.stack || "";
      if (text && text.includes("chrome-extension://")) {
        e.preventDefault();
        // eslint-disable-next-line no-console
        console.warn("Suppressed extension unhandled rejection:", text);
      }
    } catch (err) {
      // ignore
    }
  });
}

function Root() {
  const theme = useThemeStore((s) => s.resolvedTheme());
  React.useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <BrowserRouter>
      <App />
      <Toaster
        position="top-center"
        richColors
        theme={theme}
        toastOptions={{ style: { borderRadius: "14px" } }}
      />
    </BrowserRouter>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <Root />
    </ErrorBoundary>
  </React.StrictMode>
);
